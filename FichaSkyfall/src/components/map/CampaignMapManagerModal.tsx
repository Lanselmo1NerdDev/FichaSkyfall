import { useState, type ChangeEvent, type FormEvent } from 'react';
import {
  EyeOff,
  ImagePlus,
  Link2,
  Loader2,
  Map as MapIcon,
  RefreshCw,
  RotateCcw,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import type {
  CampaignMapRecord,
  MapDefinition,
  MapDistanceUnit,
  MapMarker,
} from '@/types';
import {
  deleteCampaignMap,
  probeImageUrlDimensions,
  uploadCampaignMapImage,
  upsertCampaignMap,
} from '@/services';

type ManagerTab = 'attach' | 'replace' | 'list';

interface CampaignMapManagerModalProps {
  campaignId: string;
  activeMap: MapDefinition | null;
  activeMapMarkers: MapMarker[];
  allMaps: MapDefinition[];
  campaignMapRecords: CampaignMapRecord[];
  /** Pré-selecionado quando o Mestre clicou "Anexar Mapa" diretamente em um marcador */
  initialParentMarker?: MapMarker | null;
  initialTab?: ManagerTab;
  onClose: () => void;
  onSaved: (navigateToMapId?: string) => Promise<void>;
}

export function CampaignMapManagerModal({
  campaignId,
  activeMap,
  activeMapMarkers,
  campaignMapRecords,
  initialParentMarker = null,
  initialTab = 'attach',
  onClose,
  onSaved,
}: CampaignMapManagerModalProps) {
  const [tab, setTab] = useState<ManagerTab>(
    !activeMap && initialTab === 'replace' ? 'attach' : initialTab
  );
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Estado compartilhado de upload/URL
  const [sourceMode, setSourceMode] = useState<'upload' | 'url'>('upload');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>('');
  const [externalUrl, setExternalUrl] = useState('');

  // Campos de Novo Sub-mapa / Mapa
  const [attachAsSubmap, setAttachAsSubmap] = useState(
    Boolean(activeMap && (initialParentMarker || activeMapMarkers.length > 0))
  );
  const [parentMarkerId, setParentMarkerId] = useState(
    initialParentMarker?.id ?? activeMapMarkers[0]?.id ?? ''
  );
  const [newName, setNewName] = useState(
    initialParentMarker ? `Mapa de ${initialParentMarker.name}` : ''
  );
  const [newSubtitle, setNewSubtitle] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [newUnit, setNewUnit] = useState<MapDistanceUnit>(
    activeMap ? 'm' : 'km'
  );
  const [newScale, setNewScale] = useState<number>(activeMap ? 1200 : 1000);
  const [newHidden, setNewHidden] = useState(false);

  // Campos de Substituir Mapa Atual
  const [replaceName, setReplaceName] = useState(activeMap?.name ?? '');
  const [replaceSubtitle, setReplaceSubtitle] = useState(
    activeMap?.subtitle ?? ''
  );
  const [replaceUnit, setReplaceUnit] = useState<MapDistanceUnit>(
    activeMap?.distanceUnit ?? 'km'
  );
  const [replaceScale, setReplaceScale] = useState<number>(
    activeMap?.scaleWidthUnits ?? 1000
  );

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    setSelectedFile(file);
    if (file) {
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
    } else {
      setPreviewUrl('');
    }
  };

  const resolveImageSource = async (): Promise<{
    imageUrl: string;
    storagePath: string | null;
    width: number;
    height: number;
  }> => {
    if (sourceMode === 'upload') {
      if (!selectedFile) {
        throw new Error('Selecione um arquivo de imagem (.png, .jpg ou .webp).');
      }
      return uploadCampaignMapImage(campaignId, selectedFile);
    }
    const cleanUrl = externalUrl.trim();
    if (!cleanUrl || !/^https?:\/\//i.test(cleanUrl)) {
      throw new Error('Informe uma URL válida começando com http:// ou https://');
    }
    const dims = await probeImageUrlDimensions(cleanUrl);
    return {
      imageUrl: cleanUrl,
      storagePath: null,
      width: dims.width,
      height: dims.height,
    };
  };

  const handleAttachSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) {
      setError('Informe um nome para o novo mapa.');
      return;
    }
    if (attachAsSubmap && !parentMarkerId) {
      setError('Selecione o marcador ao qual este sub-mapa será vinculado.');
      return;
    }

    setBusy(true);
    setError(null);
    try {
      const img = await resolveImageSource();
      const mapKey = `custom-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

      await upsertCampaignMap({
        campaignId,
        mapKey,
        replacesOfficialMapId: null,
        parentMapKey: attachAsSubmap && activeMap ? activeMap.id : null,
        parentMarkerId: attachAsSubmap && activeMap ? parentMarkerId : null,
        name: newName.trim(),
        subtitle: newSubtitle.trim() || null,
        description: newDescription.trim() || null,
        imageUrl: img.imageUrl,
        storagePath: img.storagePath,
        width: img.width,
        height: img.height,
        distanceUnit: newUnit,
        scaleWidthUnits: Math.max(1, Number(newScale) || 500),
        hiddenFromPlayers: newHidden,
      });

      await onSaved(mapKey);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao anexar mapa.');
    } finally {
      setBusy(false);
    }
  };

  const handleReplaceSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!activeMap) return;
    setBusy(true);
    setError(null);
    try {
      let imageUrl = activeMap.imageUrl;
      let storagePath = activeMap.storagePath ?? null;
      let width = activeMap.width;
      let height = activeMap.height;

      if (
        (sourceMode === 'upload' && selectedFile) ||
        (sourceMode === 'url' && externalUrl.trim())
      ) {
        const img = await resolveImageSource();
        imageUrl = img.imageUrl;
        storagePath = img.storagePath;
        width = img.width;
        height = img.height;
      } else if (!activeMap.isOverridden && activeMap.isOfficial) {
        throw new Error(
          'Selecione uma nova imagem (upload ou URL) para substituir o mapa oficial.'
        );
      }

      await upsertCampaignMap({
        campaignId,
        mapKey: activeMap.id,
        replacesOfficialMapId: activeMap.isOfficial ? activeMap.id : null,
        parentMapKey: activeMap.parentMapId ?? null,
        parentMarkerId: activeMap.parentMarkerId ?? null,
        name: replaceName.trim() || activeMap.name,
        subtitle: replaceSubtitle.trim() || null,
        description: activeMap.description ?? null,
        imageUrl,
        storagePath,
        width,
        height,
        distanceUnit: replaceUnit,
        scaleWidthUnits: Math.max(1, Number(replaceScale) || activeMap.scaleWidthUnits),
        hiddenFromPlayers: Boolean(activeMap.hiddenFromPlayers),
      });

      await onSaved();
      onClose();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Erro ao substituir mapa.'
      );
    } finally {
      setBusy(false);
    }
  };

  const handleRestoreActiveOfficial = async () => {
    if (!activeMap?.campaignMapRecordId) return;
    if (
      !window.confirm(
        `Restaurar o mapa oficial padrão de "${activeMap.name}"? A imagem customizada será removida.`
      )
    ) {
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await deleteCampaignMap(
        activeMap.campaignMapRecordId,
        activeMap.storagePath
      );
      await onSaved();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao restaurar mapa.');
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteRecord = async (rec: CampaignMapRecord) => {
    if (
      !window.confirm(
        rec.replacesOfficialMapId
          ? `Restaurar o mapa oficial substituído por "${rec.name}"?`
          : `Excluir o mapa customizado "${rec.name}" da campanha?`
      )
    ) {
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await deleteCampaignMap(rec.id, rec.storagePath);
      await onSaved(undefined);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao excluir mapa.');
    } finally {
      setBusy(false);
    }
  };

  const renderImagePicker = () => (
    <div className="space-y-2.5">
      <div className="flex gap-1.5">
        <button
          type="button"
          onClick={() => setSourceMode('upload')}
          className={`flex-1 py-1.5 px-2.5 rounded-lg border text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer ${
            sourceMode === 'upload'
              ? 'bg-primary text-primary-foreground border-primary'
              : 'bg-surface-elevated border-border text-muted'
          }`}
        >
          <Upload className="w-3.5 h-3.5" />
          Upload de Imagem
        </button>
        <button
          type="button"
          onClick={() => setSourceMode('url')}
          className={`flex-1 py-1.5 px-2.5 rounded-lg border text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer ${
            sourceMode === 'url'
              ? 'bg-primary text-primary-foreground border-primary'
              : 'bg-surface-elevated border-border text-muted'
          }`}
        >
          <Link2 className="w-3.5 h-3.5" />
          URL Externa
        </button>
      </div>

      {sourceMode === 'upload' ? (
        <label className="block rounded-xl border-2 border-dashed border-border hover:border-primary bg-background/60 p-4 text-center cursor-pointer transition">
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp,image/gif"
            onChange={handleFileChange}
            className="hidden"
          />
          {previewUrl ? (
            <div className="space-y-2">
              <img
                src={previewUrl}
                alt="Prévia do mapa"
                className="max-h-36 mx-auto rounded-lg border border-border object-contain"
              />
              <div className="text-[11px] font-semibold text-foreground truncate">
                {selectedFile?.name} (otimizado automaticamente em WebP)
              </div>
            </div>
          ) : (
            <div className="space-y-1 text-muted">
              <ImagePlus className="w-6 h-6 mx-auto text-primary dark:text-accent" />
              <div className="text-xs font-semibold text-foreground">
                Clique para escolher a imagem do mapa
              </div>
              <div className="text-[10px]">
                PNG, JPG ou WebP · redimensionado automaticamente para WebP leve
              </div>
            </div>
          )}
        </label>
      ) : (
        <div className="space-y-1.5">
          <input
            type="url"
            value={externalUrl}
            onChange={(e) => setExternalUrl(e.target.value)}
            placeholder="https://exemplo.com/meu-mapa.webp"
            className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground text-xs"
          />
          {externalUrl && /^https?:\/\//i.test(externalUrl) && (
            <img
              src={externalUrl}
              alt="Prévia URL"
              className="max-h-32 rounded-lg border border-border object-contain"
            />
          )}
        </div>
      )}
    </div>
  );

  return (
    <div className="fixed inset-0 z-[1000] bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="w-full max-w-xl rounded-2xl border border-border bg-surface shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="px-5 py-3.5 border-b border-border flex items-center justify-between gap-2 bg-surface-elevated/60">
          <div>
            <h2 className="font-display text-base font-extrabold text-foreground">
              Gerenciar Mapas da Campanha (Mestre)
            </h2>
            <p className="text-[11px] text-muted">
              {activeMap ? (
                <>
                  Mapa atual:{' '}
                  <strong className="text-foreground">{activeMap.name}</strong>
                </>
              ) : (
                'Configure o mapa principal do seu Cenário Próprio'
              )}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-surface text-muted hover:text-foreground cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tabs */}
        <div className="px-5 pt-3 border-b border-border flex gap-1.5">
          {(
            [
              ['attach', activeMap ? 'Anexar Novo Mapa' : 'Novo Mapa Principal', MapIcon],
              ...(activeMap
                ? ([['replace', 'Substituir Mapa Atual', RefreshCw]] as const)
                : []),
              ['list', `Mapas da Mesa (${campaignMapRecords.length})`, ImagePlus],
            ] as const
          ).map(([key, label, Icon]) => (
            <button
              key={key}
              type="button"
              onClick={() => {
                setTab(key);
                setError(null);
              }}
              className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold border-b-2 transition cursor-pointer ${
                tab === key
                  ? 'border-primary text-primary dark:text-accent'
                  : 'border-transparent text-muted hover:text-foreground'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {label}
            </button>
          ))}
        </div>

        <div className="p-5 overflow-y-auto space-y-4 text-xs">
          {error && (
            <div className="skyfall-alert-danger rounded-lg px-3 py-2 text-xs font-medium">
              {error}
            </div>
          )}

          {/* TAB 1: ANEXAR NOVO MAPA / SUB-MAPA */}
          {tab === 'attach' && (
            <form onSubmit={(e) => void handleAttachSubmit(e)} className="space-y-4">
              {activeMap && (
                <div className="flex flex-wrap gap-3">
                  <label className="inline-flex items-center gap-1.5 cursor-pointer font-semibold">
                    <input
                      type="radio"
                      checked={attachAsSubmap}
                      onChange={() => setAttachAsSubmap(true)}
                      className="accent-primary"
                    />
                    Sub-mapa vinculado a um ponto deste mapa
                  </label>
                  <label className="inline-flex items-center gap-1.5 cursor-pointer font-semibold">
                    <input
                      type="radio"
                      checked={!attachAsSubmap}
                      onChange={() => setAttachAsSubmap(false)}
                      className="accent-primary"
                    />
                    Novo mapa independente no seletor principal
                  </label>
                </div>
              )}

              {activeMap && attachAsSubmap && (
                <label className="space-y-1 block">
                  <span className="font-semibold text-foreground">
                    Ponto / Cidade que abrirá este mapa *
                  </span>
                  <select
                    value={parentMarkerId}
                    onChange={(e) => {
                      setParentMarkerId(e.target.value);
                      const m = activeMapMarkers.find(
                        (item) => item.id === e.target.value
                      );
                      if (m && !newName.trim()) {
                        setNewName(`Mapa de ${m.name}`);
                      }
                    }}
                    className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground text-xs"
                  >
                    <option value="">Selecione um marcador...</option>
                    {activeMapMarkers.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.name} {m.linkedMapId ? '(já possui sub-mapa)' : ''}
                      </option>
                    ))}
                  </select>
                </label>
              )}

              {renderImagePicker()}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="space-y-1 sm:col-span-2">
                  <span className="font-semibold text-foreground">Nome do Mapa *</span>
                  <input
                    type="text"
                    required
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder="Ex.: Cidade de Maruma, Masmorra de Esh'El..."
                    className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground text-xs"
                  />
                </label>

                <label className="space-y-1 sm:col-span-2">
                  <span className="font-semibold text-foreground">Subtítulo</span>
                  <input
                    type="text"
                    value={newSubtitle}
                    onChange={(e) => setNewSubtitle(e.target.value)}
                    placeholder="Ex.: Mapa urbano · Bairro portuário"
                    className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground text-xs"
                  />
                </label>

                <label className="space-y-1">
                  <span className="font-semibold text-foreground">Unidade de distância</span>
                  <select
                    value={newUnit}
                    onChange={(e) => {
                      const u = e.target.value as MapDistanceUnit;
                      setNewUnit(u);
                      setNewScale(u === 'm' ? 1200 : 400);
                    }}
                    className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground text-xs"
                  >
                    <option value="m">Metros (Cidades / Prédios / Masmorras)</option>
                    <option value="km">Quilômetros (Regiões / Continentes)</option>
                  </select>
                </label>

                <label className="space-y-1">
                  <span className="font-semibold text-foreground">
                    Largura total da imagem ({newUnit}) *
                  </span>
                  <input
                    type="number"
                    step="any"
                    min={1}
                    required
                    value={newScale}
                    onChange={(e) => setNewScale(Number(e.target.value) || 100)}
                    className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground text-xs"
                  />
                  <span className="text-[10px] text-muted block">
                    Define a régua e as rotas deste mapa (ex.: se 600 m = ~10% da imagem, largura = 6000 m).
                  </span>
                </label>
              </div>

              <label className="space-y-1 block">
                <span className="font-semibold text-foreground">Descrição</span>
                <textarea
                  rows={2}
                  value={newDescription}
                  onChange={(e) => setNewDescription(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground text-xs"
                />
              </label>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={newHidden}
                  onChange={(e) => setNewHidden(e.target.checked)}
                  className="accent-primary"
                />
                <span className="inline-flex items-center gap-1 font-medium text-foreground">
                  <EyeOff className="w-3.5 h-3.5 text-danger" />
                  Manter oculto dos jogadores por enquanto
                </span>
              </label>

              <div className="flex justify-end gap-2 pt-2 border-t border-border">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-3.5 py-2 rounded-lg border border-border bg-surface-elevated text-xs font-semibold cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={busy}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-primary text-primary-foreground text-xs font-bold disabled:opacity-50 cursor-pointer"
                >
                  {busy && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  Anexar Mapa
                </button>
              </div>
            </form>
          )}

          {/* TAB 2: SUBSTITUIR MAPA ATUAL */}
          {tab === 'replace' && activeMap && (
            <form onSubmit={(e) => void handleReplaceSubmit(e)} className="space-y-4">
              <div className="rounded-lg border border-border bg-surface-elevated p-3 text-[11px] text-muted">
                Substitua a imagem de <strong className="text-foreground">{activeMap.name}</strong>{' '}
                por uma versão modificada da sua campanha (ex.: mapa global com territórios
                alterados ou névoa). Todos os marcadores e rotas em coordenadas proporcionais
                serão preservados automaticamente!
              </div>

              {renderImagePicker()}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="space-y-1 sm:col-span-2">
                  <span className="font-semibold text-foreground">Título na Campanha</span>
                  <input
                    type="text"
                    value={replaceName}
                    onChange={(e) => setReplaceName(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground text-xs"
                  />
                </label>

                <label className="space-y-1 sm:col-span-2">
                  <span className="font-semibold text-foreground">Subtítulo</span>
                  <input
                    type="text"
                    value={replaceSubtitle}
                    onChange={(e) => setReplaceSubtitle(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground text-xs"
                  />
                </label>

                <label className="space-y-1">
                  <span className="font-semibold text-foreground">Unidade</span>
                  <select
                    value={replaceUnit}
                    onChange={(e) =>
                      setReplaceUnit(e.target.value as MapDistanceUnit)
                    }
                    className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground text-xs"
                  >
                    <option value="km">Quilômetros (km)</option>
                    <option value="m">Metros (m)</option>
                  </select>
                </label>

                <label className="space-y-1">
                  <span className="font-semibold text-foreground">
                    Escala total ({replaceUnit})
                  </span>
                  <input
                    type="number"
                    step="any"
                    min={1}
                    value={replaceScale}
                    onChange={(e) =>
                      setReplaceScale(Number(e.target.value) || activeMap.scaleWidthUnits)
                    }
                    className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground text-xs"
                  />
                </label>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-border">
                {activeMap.isOverridden && activeMap.campaignMapRecordId ? (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void handleRestoreActiveOfficial()}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-danger/40 text-danger hover:bg-danger/10 text-xs font-semibold cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Restaurar Oficial Padrão
                  </button>
                ) : (
                  <span />
                )}

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-3.5 py-2 rounded-lg border border-border bg-surface-elevated text-xs font-semibold cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={busy}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-primary text-primary-foreground text-xs font-bold disabled:opacity-50 cursor-pointer"
                  >
                    {busy && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                    Salvar Substituição
                  </button>
                </div>
              </div>
            </form>
          )}

          {/* TAB 3: LISTA DE MAPAS CUSTOMIZADOS DA MESA */}
          {tab === 'list' && (
            <div className="space-y-2.5">
              {campaignMapRecords.length === 0 ? (
                <div className="rounded-xl border border-dashed border-border p-8 text-center text-muted">
                  Nenhum mapa customizado ou substituição cadastrada nesta campanha ainda.
                </div>
              ) : (
                campaignMapRecords.map((rec) => (
                  <div
                    key={rec.id}
                    className="rounded-xl border border-border bg-surface-elevated/60 p-3 flex items-center gap-3"
                  >
                    <img
                      src={rec.imageUrl}
                      alt={rec.name}
                      className="w-16 h-12 rounded-lg object-cover border border-border shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="font-semibold text-foreground truncate flex items-center gap-1.5">
                        <span>{rec.name}</span>
                        {rec.replacesOfficialMapId && (
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-primary/15 text-primary dark:text-accent">
                            Substituição
                          </span>
                        )}
                        {rec.hiddenFromPlayers && (
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-danger/15 text-danger">
                            Oculto
                          </span>
                        )}
                      </div>
                      <div className="text-[10px] text-muted truncate">
                        {rec.width}×{rec.height}px · Escala {rec.scaleWidthUnits} {rec.distanceUnit}
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          void onSaved(rec.mapKey);
                          onClose();
                        }}
                        className="px-2.5 py-1.5 rounded-md bg-primary text-primary-foreground text-[11px] font-semibold cursor-pointer"
                      >
                        Abrir
                      </button>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => void handleDeleteRecord(rec)}
                        title={
                          rec.replacesOfficialMapId
                            ? 'Restaurar mapa oficial'
                            : 'Excluir mapa'
                        }
                        className="p-1.5 rounded-md border border-border text-muted hover:text-danger hover:border-danger cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
