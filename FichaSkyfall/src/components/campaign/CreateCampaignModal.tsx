import {
  useEffect,
  useMemo,
  useState,
  type ChangeEvent,
  type FormEvent,
} from 'react';
import {
  Check,
  Compass,
  ImagePlus,
  Link2,
  Loader2,
  Lock,
  Map as MapIcon,
  SlidersHorizontal,
  Sparkles,
  Upload,
  X,
} from 'lucide-react';
import type {
  Campaign,
  CampaignRestrictions,
  CampaignScenarioId,
  ClassId,
  ContentPackId,
  ExpansionPackId,
  MapDistanceUnit,
  OfficialScenarioId,
  PathCategory,
} from '@/types';
import { DEFAULT_CAMPAIGN_RESTRICTIONS } from '@/types';
import { dataRegistry } from '@/data/registry';
import {
  EXPANSION_PACKS_META,
  getExpansionPackMeta,
  getRequiredPackForScenario,
  getScenarioDefaultPacks,
} from '@/data/expansions';
import {
  CAMPAIGN_SCENARIOS,
  OFFICIAL_CAMPAIGN_SCENARIOS,
} from '@/data/maps';
import {
  createCampaign,
  probeImageUrlDimensions,
  uploadCampaignMapImage,
  upsertCampaignMap,
} from '@/services';
import {
  resolveUnlockedExpansionPacks,
  useEntitlementsStore,
} from '@/store/useEntitlementsStore';

interface CreateCampaignModalProps {
  onClose: () => void;
  onCreated: (campaign: Campaign) => void;
}

const PATH_CATEGORY_LABELS: Record<PathCategory, string> = {
  especializada: 'Especializadas',
  guerra: 'Guerra',
  mistica: 'Místicas',
};

const PATH_CATEGORY_ORDER: readonly PathCategory[] = [
  'especializada',
  'guerra',
  'mistica',
];

function toggleValue<T extends string>(list: T[], value: T): T[] {
  return list.includes(value)
    ? list.filter((item) => item !== value)
    : [...list, value];
}

export function CreateCampaignModal({
  onClose,
  onCreated,
}: CreateCampaignModalProps) {
  const ownedPacks = useEntitlementsStore((s) => s.ownedPacks);
  const devSimulateNormalUser = useEntitlementsStore(
    (s) => s.devSimulateNormalUser
  );
  const unlockedExpansions = useMemo(
    () =>
      resolveUnlockedExpansionPacks({ ownedPacks, devSimulateNormalUser }),
    [ownedPacks, devSimulateNormalUser]
  );

  // Expansões habilitadas no Cenário Próprio
  const [customExpansionPacks, setCustomExpansionPacks] = useState<
    ExpansionPackId[]
  >([]);

  const customEnabledPacks = useMemo<ContentPackId[]>(
    () => ['core', ...customExpansionPacks],
    [customExpansionPacks]
  );

  const allLegacies = useMemo(
    () =>
      dataRegistry.getLegacies({
        ...DEFAULT_CAMPAIGN_RESTRICTIONS,
        enabledPacks: customEnabledPacks,
      }),
    [customEnabledPacks]
  );
  const allCurses = useMemo(() => dataRegistry.getCurses(), []);
  const allClasses = useMemo(() => dataRegistry.getClasses(), []);
  const allPaths = useMemo(() => dataRegistry.getPaths(), []);

  const pathsByCategory = useMemo(
    () =>
      PATH_CATEGORY_ORDER.map((category) => ({
        category,
        label: PATH_CATEGORY_LABELS[category],
        items: allPaths.filter((p) => p.category === category),
      })).filter((group) => group.items.length > 0),
    [allPaths]
  );

  // Campos gerais
  const [name, setName] = useState('');
  const [startingLevel, setStartingLevel] = useState(1);
  const [worldScenario, setWorldScenario] =
    useState<CampaignScenarioId>('padrao');

  // Campos exclusivos de Cenário Próprio — Mapa
  const [useOfficialMaps, setUseOfficialMaps] = useState(true);
  const [officialMapScenario, setOfficialMapScenario] =
    useState<OfficialScenarioId>('padrao');
  const [configureMapLater, setConfigureMapLater] = useState(false);
  const [mapSourceMode, setMapSourceMode] = useState<'upload' | 'url'>(
    'upload'
  );
  const [selectedMapFile, setSelectedMapFile] = useState<File | null>(null);
  const [mapPreviewUrl, setMapPreviewUrl] = useState('');
  const [mapExternalUrl, setMapExternalUrl] = useState('');
  const [customMapName, setCustomMapName] = useState('');
  const [customMapSubtitle, setCustomMapSubtitle] = useState('');
  const [customMapUnit, setCustomMapUnit] = useState<MapDistanceUnit>('km');
  const [customMapScale, setCustomMapScale] = useState<number>(1000);

  // Campos exclusivos de Cenário Próprio — Conteúdo disponível
  const [allowCurses, setAllowCurses] = useState(true);
  const [enabledLegacyIds, setEnabledLegacyIds] = useState<string[]>(() =>
    dataRegistry.getLegacies().map((l) => l.id)
  );
  const [enabledCurseIds, setEnabledCurseIds] = useState<string[]>(() =>
    allCurses.map((c) => c.id)
  );
  const [enabledClassIds, setEnabledClassIds] = useState<ClassId[]>(() =>
    allClasses.map((c) => c.id)
  );
  const [enabledPathIds, setEnabledPathIds] = useState<string[]>(() =>
    allPaths.map((p) => p.id)
  );

  const handleToggleCustomExpansion = (packId: ExpansionPackId) => {
    const enabling = !customExpansionPacks.includes(packId);
    const nextPacks = enabling
      ? [...customExpansionPacks, packId]
      : customExpansionPacks.filter((p) => p !== packId);
    setCustomExpansionPacks(nextPacks);

    const packLegacyIds = dataRegistry
      .getLegacies({
        ...DEFAULT_CAMPAIGN_RESTRICTIONS,
        enabledPacks: ['core', packId],
      })
      .filter((l) => l.packId === packId)
      .map((l) => l.id);

    setEnabledLegacyIds((prev) => {
      if (enabling) {
        return Array.from(new Set([...prev, ...packLegacyIds]));
      }
      const toRemove = new Set(packLegacyIds);
      return prev.filter((id) => !toRemove.has(id));
    });
  };

  const [creating, setCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (mapPreviewUrl) {
        URL.revokeObjectURL(mapPreviewUrl);
      }
    };
  }, [mapPreviewUrl]);

  const isCustomScenario = worldScenario === 'proprio';

  const handleMapFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    if (mapPreviewUrl) {
      URL.revokeObjectURL(mapPreviewUrl);
    }
    setSelectedMapFile(file);
    if (file) {
      setMapPreviewUrl(URL.createObjectURL(file));
      if (!customMapName.trim()) {
        const baseName = file.name.replace(/\.[^.]+$/, '').trim();
        if (baseName) setCustomMapName(baseName);
      }
    } else {
      setMapPreviewUrl('');
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!name.trim()) {
      setError('Informe o nome da campanha.');
      return;
    }

    if (isCustomScenario) {
      if (enabledLegacyIds.length === 0) {
        setError('Selecione pelo menos um Legado disponível para a campanha.');
        return;
      }
      if (enabledClassIds.length === 0) {
        setError('Selecione pelo menos uma Classe disponível para a campanha.');
        return;
      }

      if (!useOfficialMaps && !configureMapLater) {
        if (!customMapName.trim()) {
          setError(
            'Informe o nome do seu mapa próprio (ou marque "Configurar o mapa depois").'
          );
          return;
        }
        if (mapSourceMode === 'upload' && !selectedMapFile) {
          setError(
            'Selecione um arquivo de imagem para o seu mapa próprio (ou marque "Configurar o mapa depois").'
          );
          return;
        }
        if (
          mapSourceMode === 'url' &&
          (!mapExternalUrl.trim() || !/^https?:\/\//i.test(mapExternalUrl.trim()))
        ) {
          setError(
            'Informe uma URL válida (http:// ou https://) para o mapa próprio.'
          );
          return;
        }
        if (!Number.isFinite(customMapScale) || customMapScale <= 0) {
          setError('Informe uma escala válida maior que zero para o mapa.');
          return;
        }
      }
    }

    const requiredPack = getRequiredPackForScenario(worldScenario);
    if (requiredPack && !unlockedExpansions.includes(requiredPack)) {
      const meta = getExpansionPackMeta(requiredPack);
      setError(
        `A expansão "${meta?.name ?? requiredPack}" precisa estar desbloqueada para criar uma campanha neste cenário.`
      );
      return;
    }

    const restrictions: CampaignRestrictions = isCustomScenario
      ? {
          allowCurses: allowCurses && enabledCurseIds.length > 0,
          blockedLegacyIds: allLegacies
            .filter((l) => !enabledLegacyIds.includes(l.id))
            .map((l) => l.id),
          blockedCurseIds:
            allowCurses && enabledCurseIds.length > 0
              ? allCurses
                  .filter((c) => !enabledCurseIds.includes(c.id))
                  .map((c) => c.id)
              : [],
          blockedClassIds: allClasses
            .filter((c) => !enabledClassIds.includes(c.id))
            .map((c) => c.id),
          blockedPathIds: allPaths
            .filter((p) => !enabledPathIds.includes(p.id))
            .map((p) => p.id),
          enabledPacks: customEnabledPacks,
          worldScenario: 'proprio',
          useOfficialMaps,
          ...(useOfficialMaps ? { officialMapScenario } : {}),
        }
      : {
          allowCurses: true,
          blockedLegacyIds: [],
          blockedCurseIds: [],
          blockedClassIds: [],
          blockedPathIds: [],
          enabledPacks: getScenarioDefaultPacks(worldScenario),
          worldScenario,
          useOfficialMaps: true,
        };

    setCreating(true);
    try {
      const created = await createCampaign({
        name,
        startingLevel,
        restrictions,
      });

      if (isCustomScenario && !useOfficialMaps && !configureMapLater) {
        try {
          let imageUrl: string;
          let storagePath: string | null = null;
          let width: number;
          let height: number;

          if (mapSourceMode === 'upload' && selectedMapFile) {
            const uploaded = await uploadCampaignMapImage(
              created.id,
              selectedMapFile
            );
            imageUrl = uploaded.imageUrl;
            storagePath = uploaded.storagePath;
            width = uploaded.width;
            height = uploaded.height;
          } else {
            const cleanUrl = mapExternalUrl.trim();
            const dims = await probeImageUrlDimensions(cleanUrl);
            imageUrl = cleanUrl;
            width = dims.width;
            height = dims.height;
          }

          await upsertCampaignMap({
            campaignId: created.id,
            mapKey: `custom-root-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
            replacesOfficialMapId: null,
            parentMapKey: null,
            parentMarkerId: null,
            name: customMapName.trim(),
            subtitle: customMapSubtitle.trim() || null,
            description: null,
            imageUrl,
            storagePath,
            width,
            height,
            distanceUnit: customMapUnit,
            scaleWidthUnits: Math.max(1, Number(customMapScale) || 1000),
            hiddenFromPlayers: false,
          });
        } catch (mapErr) {
          // Campanha já foi criada — direciona o mestre, mas informa se o mapa falhou
          console.error('Falha ao configurar mapa próprio inicial:', mapErr);
        }
      }

      onCreated(created);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Erro ao criar campanha.'
      );
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
      <div
        className={`w-full ${
          isCustomScenario ? 'max-w-2xl' : 'max-w-lg'
        } rounded-xl border border-border bg-surface shadow-2xl overflow-hidden flex flex-col max-h-[92vh] transition-all`}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-border shrink-0">
          <h2 className="font-display text-lg font-bold">Nova Campanha</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar modal"
            className="p-1 rounded text-muted hover:text-foreground cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-5 overflow-y-auto">
          {error && (
            <div className="rounded-lg border border-danger/50 bg-danger/10 px-3.5 py-2.5 text-xs text-danger font-medium">
              {error}
            </div>
          )}

          {/* Nome da Campanha */}
          <div className="space-y-1">
            <label
              htmlFor="campaign-name-input"
              className="text-xs font-medium text-muted block"
            >
              Nome da Campanha
            </label>
            <input
              id="campaign-name-input"
              type="text"
              required
              maxLength={100}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ex: Crônicas da Queda em Sodori"
              className="w-full px-3 py-2 rounded-md border border-border bg-background text-sm text-foreground focus:outline-none focus:border-accent"
            />
          </div>

          {/* Cenário da Campanha */}
          <div className="space-y-2">
            <label className="text-xs font-medium text-muted block">
              Cenário da Campanha
            </label>
            <div className="space-y-2">
              {CAMPAIGN_SCENARIOS.map((sc) => {
                const selected = worldScenario === sc.id;
                const reqPack = getRequiredPackForScenario(sc.id);
                const locked = Boolean(
                  reqPack && !unlockedExpansions.includes(reqPack)
                );
                return (
                  <button
                    key={sc.id}
                    type="button"
                    disabled={locked}
                    onClick={() => {
                      if (locked) return;
                      setWorldScenario(sc.id);
                      setError(null);
                    }}
                    className={`w-full text-left rounded-lg border p-2.5 flex items-center gap-3 transition ${
                      locked
                        ? 'border-border bg-surface-elevated/30 opacity-60 cursor-not-allowed'
                        : selected
                          ? 'border-primary bg-primary/10 ring-1 ring-primary/40 cursor-pointer'
                          : 'border-border bg-surface-elevated/60 hover:border-primary/50 cursor-pointer'
                    }`}
                  >
                    {sc.isCustom ? (
                      <div className="w-16 h-12 rounded border border-primary/40 bg-primary/15 flex items-center justify-center text-primary dark:text-accent shrink-0">
                        <Compass className="w-6 h-6" />
                      </div>
                    ) : (
                      <img
                        src={sc.previewImageUrl}
                        alt={sc.mapName}
                        className="w-16 h-12 rounded object-cover border border-border shrink-0"
                      />
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-display font-bold text-foreground flex flex-wrap items-center gap-1.5">
                        <span>{sc.name}</span>
                        {sc.id === 'padrao' && (
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-primary/15 text-primary dark:text-accent font-semibold">
                            Padrão
                          </span>
                        )}
                        {sc.isCustom && (
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-accent/15 text-accent font-semibold">
                            Personalizável
                          </span>
                        )}
                        {locked && (
                          <span className="inline-flex items-center gap-1 text-[10px] px-1.5 py-0.5 rounded bg-surface border border-border text-muted font-semibold">
                            <Lock className="w-2.5 h-2.5" />
                            Expansão bloqueada
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] font-semibold text-primary dark:text-accent truncate">
                        {sc.mapName}
                      </div>
                      <p className="text-[10px] text-muted line-clamp-2 mt-0.5">
                        {locked
                          ? 'Adquira esta expansão para criar campanhas com seu cenário, legados e equipamentos.'
                          : sc.description}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Nível Inicial */}
          <div className="space-y-1">
            <label
              htmlFor="campaign-level-input"
              className="text-xs font-medium text-muted block"
            >
              Nível Inicial (1–12)
            </label>
            <input
              id="campaign-level-input"
              type="number"
              min={1}
              max={12}
              value={startingLevel}
              onChange={(e) =>
                setStartingLevel(
                  Math.max(1, Math.min(12, Number(e.target.value) || 1))
                )
              }
              className="w-28 px-3 py-2 rounded-md border border-border bg-background text-sm text-foreground focus:outline-none focus:border-accent"
            />
          </div>

          {/* Resumo rápido para cenários oficiais */}
          {!isCustomScenario && (
            <div className="rounded-lg border border-border bg-surface-elevated/60 p-3 flex items-start gap-2.5 text-xs text-muted">
              <Sparkles className="w-4 h-4 text-accent shrink-0 mt-0.5" />
              <p className="leading-relaxed">
                <strong className="text-foreground">Criação rápida:</strong>{' '}
                todos os legados, maldições, classes e trilhas do cenário base
                {getRequiredPackForScenario(worldScenario)
                  ? ` + expansão ${getExpansionPackMeta(getRequiredPackForScenario(worldScenario)!)?.name}`
                  : ''}{' '}
                já vêm habilitados por padrão para você e todos os jogadores da
                mesa. Você pode ajustar restrições depois em{' '}
                <strong className="text-foreground">Restrições da Mesa</strong>.
              </p>
            </div>
          )}

          {/* Configurações completas de Cenário Próprio */}
          {isCustomScenario && (
            <div className="space-y-5 pt-2 border-t border-border">
              {/* 1. Escolha de Mapa */}
              <div className="space-y-3">
                <div className="flex items-center gap-1.5 text-xs font-display font-bold uppercase tracking-wider text-foreground">
                  <MapIcon className="w-3.5 h-3.5 text-accent" />
                  Mapa do Cenário Próprio
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      setUseOfficialMaps(true);
                      setError(null);
                    }}
                    className={`text-left rounded-lg border p-3 transition cursor-pointer ${
                      useOfficialMaps
                        ? 'border-primary bg-primary/10 ring-1 ring-primary/40'
                        : 'border-border bg-surface-elevated/60 hover:border-primary/50'
                    }`}
                  >
                    <div className="text-xs font-bold text-foreground flex items-center justify-between gap-2">
                      <span>Usar mapa padrão</span>
                      {useOfficialMaps && (
                        <Check className="w-3.5 h-3.5 text-accent shrink-0" />
                      )}
                    </div>
                    <p className="text-[11px] text-muted mt-1">
                      Utiliza os mapas oficiais de Skyfall (Opath) já prontos na
                      campanha.
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setUseOfficialMaps(false);
                      setError(null);
                    }}
                    className={`text-left rounded-lg border p-3 transition cursor-pointer ${
                      !useOfficialMaps
                        ? 'border-primary bg-primary/10 ring-1 ring-primary/40'
                        : 'border-border bg-surface-elevated/60 hover:border-primary/50'
                    }`}
                  >
                    <div className="text-xs font-bold text-foreground flex items-center justify-between gap-2">
                      <span>Usar mapa próprio</span>
                      {!useOfficialMaps && (
                        <Check className="w-3.5 h-3.5 text-accent shrink-0" />
                      )}
                    </div>
                    <p className="text-[11px] text-muted mt-1">
                      Não carrega os mapas padrão de Opath; você configura o seu
                      próprio mapa.
                    </p>
                  </button>
                </div>

                {useOfficialMaps ? (
                  <div className="rounded-lg border border-border bg-surface-elevated/40 p-3 space-y-2">
                    <span className="text-[11px] font-medium text-muted block">
                      Qual mapa padrão deseja usar como base?
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      {OFFICIAL_CAMPAIGN_SCENARIOS.filter((sc) => {
                        const req = getRequiredPackForScenario(sc.id);
                        return !req || unlockedExpansions.includes(req);
                      }).map((sc) => {
                        const active = officialMapScenario === sc.id;
                        return (
                          <button
                            key={sc.id}
                            type="button"
                            onClick={() => setOfficialMapScenario(sc.id)}
                            className={`text-left rounded-md border p-2 flex items-center gap-2 transition cursor-pointer ${
                              active
                                ? 'border-primary bg-primary/15'
                                : 'border-border bg-surface hover:border-primary/50'
                            }`}
                          >
                            <img
                              src={sc.previewImageUrl}
                              alt={sc.mapName}
                              className="w-10 h-8 rounded object-cover border border-border shrink-0"
                            />
                            <span className="text-[11px] font-semibold text-foreground leading-tight">
                              {sc.name}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ) : (
                  <div className="rounded-lg border border-border bg-surface-elevated/40 p-3.5 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-foreground">
                        Configurar Mapa Principal
                      </span>
                      <label className="inline-flex items-center gap-1.5 text-[11px] text-muted cursor-pointer">
                        <input
                          type="checkbox"
                          checked={configureMapLater}
                          onChange={(e) => {
                            setConfigureMapLater(e.target.checked);
                            setError(null);
                          }}
                          className="accent-accent"
                        />
                        <span>Configurar o mapa depois</span>
                      </label>
                    </div>

                    {configureMapLater ? (
                      <p className="text-[11px] text-muted leading-relaxed">
                        A campanha será criada sem os mapas padrão de Opath. Ao
                        abrir a aba{' '}
                        <strong className="text-foreground">
                          Mapa da Campanha
                        </strong>
                        , você poderá enviar a imagem do seu mapa próprio e
                        criar seus marcadores, regiões e rotas.
                      </p>
                    ) : (
                      <div className="space-y-3">
                        <div className="flex gap-1.5">
                          <button
                            type="button"
                            onClick={() => setMapSourceMode('upload')}
                            className={`flex-1 py-1.5 px-2.5 rounded-lg border text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer ${
                              mapSourceMode === 'upload'
                                ? 'bg-primary text-primary-foreground border-primary'
                                : 'bg-surface border-border text-muted'
                            }`}
                          >
                            <Upload className="w-3.5 h-3.5" />
                            Upload de Imagem
                          </button>
                          <button
                            type="button"
                            onClick={() => setMapSourceMode('url')}
                            className={`flex-1 py-1.5 px-2.5 rounded-lg border text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer ${
                              mapSourceMode === 'url'
                                ? 'bg-primary text-primary-foreground border-primary'
                                : 'bg-surface border-border text-muted'
                            }`}
                          >
                            <Link2 className="w-3.5 h-3.5" />
                            URL Externa
                          </button>
                        </div>

                        {mapSourceMode === 'upload' ? (
                          <label className="block rounded-lg border-2 border-dashed border-border hover:border-primary bg-background/60 p-3 text-center cursor-pointer transition">
                            <input
                              type="file"
                              accept="image/png,image/jpeg,image/webp,image/gif"
                              onChange={handleMapFileChange}
                              className="hidden"
                            />
                            {mapPreviewUrl ? (
                              <div className="space-y-1.5">
                                <img
                                  src={mapPreviewUrl}
                                  alt="Prévia do mapa próprio"
                                  className="max-h-28 mx-auto rounded border border-border object-contain"
                                />
                                <div className="text-[11px] font-semibold text-foreground truncate">
                                  {selectedMapFile?.name}
                                </div>
                              </div>
                            ) : (
                              <div className="space-y-1 text-muted">
                                <ImagePlus className="w-5 h-5 mx-auto text-primary dark:text-accent" />
                                <div className="text-xs font-semibold text-foreground">
                                  Clique para escolher a imagem do mapa
                                </div>
                                <div className="text-[10px]">
                                  PNG, JPG ou WebP
                                </div>
                              </div>
                            )}
                          </label>
                        ) : (
                          <div className="space-y-1.5">
                            <input
                              type="url"
                              value={mapExternalUrl}
                              onChange={(e) => setMapExternalUrl(e.target.value)}
                              placeholder="https://exemplo.com/meu-continente.webp"
                              className="w-full px-3 py-2 rounded-md border border-border bg-background text-foreground text-xs focus:outline-none focus:border-accent"
                            />
                            {mapExternalUrl &&
                              /^https?:\/\//i.test(mapExternalUrl) && (
                                <img
                                  src={mapExternalUrl}
                                  alt="Prévia URL do mapa"
                                  className="max-h-28 rounded border border-border object-contain"
                                />
                              )}
                          </div>
                        )}

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          <label className="space-y-1 sm:col-span-2">
                            <span className="text-[11px] font-medium text-muted block">
                              Nome do Mapa *
                            </span>
                            <input
                              type="text"
                              value={customMapName}
                              onChange={(e) => setCustomMapName(e.target.value)}
                              placeholder="Ex: Continente de Aethelgard"
                              className="w-full px-3 py-1.5 rounded-md border border-border bg-background text-xs text-foreground focus:outline-none focus:border-accent"
                            />
                          </label>

                          <label className="space-y-1 sm:col-span-2">
                            <span className="text-[11px] font-medium text-muted block">
                              Subtítulo (opcional)
                            </span>
                            <input
                              type="text"
                              value={customMapSubtitle}
                              onChange={(e) =>
                                setCustomMapSubtitle(e.target.value)
                              }
                              placeholder="Ex: Mundo próprio · Era das Cinzas"
                              className="w-full px-3 py-1.5 rounded-md border border-border bg-background text-xs text-foreground focus:outline-none focus:border-accent"
                            />
                          </label>

                          <label className="space-y-1">
                            <span className="text-[11px] font-medium text-muted block">
                              Unidade de distância
                            </span>
                            <select
                              value={customMapUnit}
                              onChange={(e) => {
                                const unit = e.target.value as MapDistanceUnit;
                                setCustomMapUnit(unit);
                                setCustomMapScale(unit === 'm' ? 1200 : 1000);
                              }}
                              className="w-full px-3 py-1.5 rounded-md border border-border bg-background text-xs text-foreground"
                            >
                              <option value="km">
                                Quilômetros (Continentes / Regiões)
                              </option>
                              <option value="m">
                                Metros (Cidades / Masmorras)
                              </option>
                            </select>
                          </label>

                          <label className="space-y-1">
                            <span className="text-[11px] font-medium text-muted block">
                              Largura total ({customMapUnit}) *
                            </span>
                            <input
                              type="number"
                              step="any"
                              min={1}
                              value={customMapScale}
                              onChange={(e) =>
                                setCustomMapScale(Number(e.target.value) || 100)
                              }
                              className="w-full px-3 py-1.5 rounded-md border border-border bg-background text-xs text-foreground"
                            />
                          </label>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* 2. Expansões habilitadas no Cenário Próprio */}
              {unlockedExpansions.length > 0 && (
                <div className="space-y-2.5">
                  <div className="flex items-center gap-1.5 text-xs font-display font-bold uppercase tracking-wider text-foreground">
                    <Sparkles className="w-3.5 h-3.5 text-accent" />
                    Expansões Disponíveis nesta Campanha
                  </div>
                  <p className="text-[11px] text-muted">
                    Ao habilitar uma expansão, todos os jogadores da mesa
                    poderão usar seus legados, heranças e equipamentos.
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {EXPANSION_PACKS_META.filter((pack) =>
                      unlockedExpansions.includes(pack.id)
                    ).map((pack) => {
                      const active = customExpansionPacks.includes(pack.id);
                      return (
                        <label
                          key={pack.id}
                          className={`rounded-lg border p-2.5 flex items-start gap-2.5 cursor-pointer transition ${
                            active
                              ? 'border-primary bg-primary/10 ring-1 ring-primary/40'
                              : 'border-border bg-surface-elevated/60 hover:border-primary/50'
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={active}
                            onChange={() => handleToggleCustomExpansion(pack.id)}
                            className="accent-accent mt-0.5"
                          />
                          <div className="min-w-0">
                            <div className="text-xs font-bold text-foreground">
                              {pack.name}{' '}
                              <span className="text-[10px] font-semibold text-accent">
                                ({pack.universeCode})
                              </span>
                            </div>
                            <p className="text-[10px] text-muted mt-0.5 leading-snug">
                              {pack.summary}
                            </p>
                          </div>
                        </label>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* 3. Conteúdo Disponível */}
              <div className="space-y-4">
                <div className="flex items-center gap-1.5 text-xs font-display font-bold uppercase tracking-wider text-foreground">
                  <SlidersHorizontal className="w-3.5 h-3.5 text-accent" />
                  Opções Disponíveis para os Jogadores
                </div>

                {/* Legados */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-foreground">
                      Legados ({enabledLegacyIds.length}/{allLegacies.length})
                    </span>
                    <div className="flex items-center gap-2 text-[11px]">
                      <button
                        type="button"
                        onClick={() =>
                          setEnabledLegacyIds(allLegacies.map((l) => l.id))
                        }
                        className="text-accent hover:underline cursor-pointer"
                      >
                        Todos
                      </button>
                      <span className="text-border">·</span>
                      <button
                        type="button"
                        onClick={() => setEnabledLegacyIds([])}
                        className="text-muted hover:text-foreground hover:underline cursor-pointer"
                      >
                        Nenhum
                      </button>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {allLegacies.map((leg) => {
                      const enabled = enabledLegacyIds.includes(leg.id);
                      const packMeta = getExpansionPackMeta(leg.packId);
                      return (
                        <button
                          key={leg.id}
                          type="button"
                          aria-pressed={enabled}
                          onClick={() =>
                            setEnabledLegacyIds((prev) =>
                              toggleValue(prev, leg.id)
                            )
                          }
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md border text-xs font-medium transition cursor-pointer ${
                            enabled
                              ? 'border-primary bg-primary/15 text-foreground'
                              : 'border-border bg-background/40 text-muted line-through opacity-65 hover:opacity-90'
                          }`}
                        >
                          {enabled && (
                            <Check className="w-3 h-3 text-accent shrink-0" />
                          )}
                          <span>{leg.name}</span>
                          {packMeta && (
                            <span className="text-[9px] px-1 py-0.2 rounded bg-accent/15 text-accent font-semibold">
                              {packMeta.universeCode}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Maldições */}
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label className="inline-flex items-center gap-2 text-xs font-semibold text-foreground cursor-pointer">
                      <input
                        type="checkbox"
                        checked={allowCurses}
                        onChange={(e) => setAllowCurses(e.target.checked)}
                        className="accent-accent"
                      />
                      <span>
                        Permitir Maldições (
                        {allowCurses ? enabledCurseIds.length : 0}/
                        {allCurses.length})
                      </span>
                    </label>
                    {allowCurses && (
                      <div className="flex items-center gap-2 text-[11px]">
                        <button
                          type="button"
                          onClick={() =>
                            setEnabledCurseIds(allCurses.map((c) => c.id))
                          }
                          className="text-accent hover:underline cursor-pointer"
                        >
                          Todas
                        </button>
                        <span className="text-border">·</span>
                        <button
                          type="button"
                          onClick={() => setEnabledCurseIds([])}
                          className="text-muted hover:text-foreground hover:underline cursor-pointer"
                        >
                          Nenhuma
                        </button>
                      </div>
                    )}
                  </div>
                  {allowCurses && (
                    <div className="flex flex-wrap gap-1.5">
                      {allCurses.map((cur) => {
                        const enabled = enabledCurseIds.includes(cur.id);
                        return (
                          <button
                            key={cur.id}
                            type="button"
                            aria-pressed={enabled}
                            onClick={() =>
                              setEnabledCurseIds((prev) =>
                                toggleValue(prev, cur.id)
                              )
                            }
                            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md border text-xs font-medium transition cursor-pointer ${
                              enabled
                                ? 'border-primary bg-primary/15 text-foreground'
                                : 'border-border bg-background/40 text-muted line-through opacity-65 hover:opacity-90'
                            }`}
                          >
                            {enabled && (
                              <Check className="w-3 h-3 text-accent shrink-0" />
                            )}
                            {cur.name}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Classes */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-foreground">
                      Classes ({enabledClassIds.length}/{allClasses.length})
                    </span>
                    <div className="flex items-center gap-2 text-[11px]">
                      <button
                        type="button"
                        onClick={() =>
                          setEnabledClassIds(allClasses.map((c) => c.id))
                        }
                        className="text-accent hover:underline cursor-pointer"
                      >
                        Todas
                      </button>
                      <span className="text-border">·</span>
                      <button
                        type="button"
                        onClick={() => setEnabledClassIds([])}
                        className="text-muted hover:text-foreground hover:underline cursor-pointer"
                      >
                        Nenhuma
                      </button>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {allClasses.map((cls) => {
                      const enabled = enabledClassIds.includes(cls.id);
                      return (
                        <button
                          key={cls.id}
                          type="button"
                          aria-pressed={enabled}
                          onClick={() =>
                            setEnabledClassIds((prev) =>
                              toggleValue<ClassId>(prev, cls.id)
                            )
                          }
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md border text-xs font-medium transition cursor-pointer ${
                            enabled
                              ? 'border-primary bg-primary/15 text-foreground'
                              : 'border-border bg-background/40 text-muted line-through opacity-65 hover:opacity-90'
                          }`}
                        >
                          {enabled && (
                            <Check className="w-3 h-3 text-accent shrink-0" />
                          )}
                          {cls.name}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Trilhas */}
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-foreground">
                      Trilhas ({enabledPathIds.length}/{allPaths.length})
                    </span>
                    <div className="flex items-center gap-2 text-[11px]">
                      <button
                        type="button"
                        onClick={() =>
                          setEnabledPathIds(allPaths.map((p) => p.id))
                        }
                        className="text-accent hover:underline cursor-pointer"
                      >
                        Todas
                      </button>
                      <span className="text-border">·</span>
                      <button
                        type="button"
                        onClick={() => setEnabledPathIds([])}
                        className="text-muted hover:text-foreground hover:underline cursor-pointer"
                      >
                        Nenhuma
                      </button>
                    </div>
                  </div>

                  <div className="space-y-2.5">
                    {pathsByCategory.map((group) => (
                      <div key={group.category} className="space-y-1.5">
                        <div className="text-[10px] font-semibold uppercase tracking-wider text-muted">
                          {group.label}
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {group.items.map((path) => {
                            const enabled = enabledPathIds.includes(path.id);
                            return (
                              <button
                                key={path.id}
                                type="button"
                                aria-pressed={enabled}
                                onClick={() =>
                                  setEnabledPathIds((prev) =>
                                    toggleValue(prev, path.id)
                                  )
                                }
                                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md border text-xs font-medium transition cursor-pointer ${
                                  enabled
                                    ? 'border-primary bg-primary/15 text-foreground'
                                    : 'border-border bg-background/40 text-muted line-through opacity-65 hover:opacity-90'
                                }`}
                              >
                                {enabled && (
                                  <Check className="w-3 h-3 text-accent shrink-0" />
                                )}
                                {path.name}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Ações */}
          <div className="flex justify-end gap-2 pt-3 border-t border-border">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-2 rounded-md border border-border text-xs text-muted hover:text-foreground cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={creating}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-primary text-primary-foreground text-xs font-semibold hover:bg-primary/90 cursor-pointer disabled:opacity-50"
            >
              {creating && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              Criar Campanha
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
