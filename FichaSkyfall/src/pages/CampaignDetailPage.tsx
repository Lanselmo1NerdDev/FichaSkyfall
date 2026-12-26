import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Check,
  Compass,
  Copy,
  Crown,
  FilePlus2,
  Link2,
  Loader2,
  Lock,
  Map as MapIcon,
  Maximize2,
  Radio,
  RefreshCw,
  Save,
  Shield,
  Sparkles,
  Trash2,
  UserMinus,
  Users,
} from 'lucide-react';
import type {
  CampaignRestrictions,
  CampaignScenarioId,
  ClassId,
  ContentPackId,
  ExpansionPackId,
  OfficialScenarioId,
  SkyfallSheet,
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
  getScenarioMeta,
} from '@/data/maps';
import {
  deleteCampaign,
  fetchCloudSheetById,
  getCampaignDetail,
  linkSheetToCampaign,
  regenerateInviteToken,
  removeCampaignMember,
  updateCampaign,
  type CampaignDetailData,
} from '@/services';
import { Roll20Modal } from '@/components/sheet/Roll20Modal';
import { InteractiveAtlasView } from '@/components/map';
import { useAuthStore } from '@/store/useAuthStore';
import {
  resolveUnlockedExpansionPacks,
  useEntitlementsStore,
} from '@/store/useEntitlementsStore';
import { useSheetsStore } from '@/store/useSheetsStore';

type DetailTab = 'sheets' | 'map' | 'restrictions' | 'members';

export function CampaignDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const ownedPacks = useEntitlementsStore((s) => s.ownedPacks);
  const devSimulateNormalUser = useEntitlementsStore(
    (s) => s.devSimulateNormalUser
  );
  const unlockedExpansions = resolveUnlockedExpansionPacks({
    ownedPacks,
    devSimulateNormalUser,
  });
  const { listSheets, saveSheet } = useSheetsStore();

  const [detail, setDetail] = useState<CampaignDetailData | null>(null);
  const [tab, setTab] = useState<DetailTab>('sheets');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [restrictionsDraft, setRestrictionsDraft] =
    useState<CampaignRestrictions | null>(null);
  const [startingLevelDraft, setStartingLevelDraft] = useState(1);
  const [selectedLocalSheetId, setSelectedLocalSheetId] = useState('');
  const [feedback, setFeedback] = useState<string | null>(null);
  const [roll20ExportSheet, setRoll20ExportSheet] =
    useState<SkyfallSheet | null>(null);
  const [loadingRoll20SheetId, setLoadingRoll20SheetId] = useState<
    string | null
  >(null);

  const handleOpenRoll20ForCampaignSheet = async (sheetId: string) => {
    setLoadingRoll20SheetId(sheetId);
    setError(null);
    try {
      const local = listSheets().find((item) => item.id === sheetId);
      if (local) {
        setRoll20ExportSheet(local);
        return;
      }
      const remote = await fetchCloudSheetById(sheetId);
      if (remote?.sheet) {
        setRoll20ExportSheet(remote.sheet);
      } else {
        setError('Não foi possível carregar os dados completos da ficha para exportar ao Roll20.');
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Erro ao carregar ficha para o Roll20.'
      );
    } finally {
      setLoadingRoll20SheetId(null);
    }
  };

  const load = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    setError(null);
    try {
      const data = await getCampaignDetail(id);
      setDetail(data);
      setRestrictionsDraft(data.campaign.restrictions);
      setStartingLevelDraft(data.campaign.startingLevel);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao carregar mesa.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    void load();
  }, [load]);

  if (loading) {
    return (
      <div className="py-16 flex items-center justify-center gap-2 text-sm text-muted">
        <Loader2 className="w-4 h-4 animate-spin text-accent" />
        Carregando campanha...
      </div>
    );
  }

  if (error || !detail || !restrictionsDraft) {
    return (
      <div className="rounded-xl border border-border bg-surface p-8 text-center space-y-4">
        <h1 className="font-display text-xl font-bold">
          Não foi possível abrir a campanha
        </h1>
        <p className="text-sm text-danger">{error ?? 'Campanha não encontrada.'}</p>
        <Link
          to="/campanhas"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-primary text-primary-foreground text-xs font-semibold"
        >
          <ArrowLeft className="w-4 h-4" /> Voltar às Campanhas
        </Link>
      </div>
    );
  }

  const { campaign, members, sheets, myRole } = detail;
  const isMaster = myRole === 'master';
  const inviteUrl = `${window.location.origin}/join/${campaign.inviteToken}`;

  const localUnlinkedSheets = listSheets().filter(
    (s) => s.campaignId !== campaign.id
  );

  const allLegacies = dataRegistry.getLegacies({
    ...DEFAULT_CAMPAIGN_RESTRICTIONS,
    enabledPacks: restrictionsDraft.enabledPacks,
  });
  const allCurses = dataRegistry.getCurses({
    ...DEFAULT_CAMPAIGN_RESTRICTIONS,
    enabledPacks: restrictionsDraft.enabledPacks,
  });
  const allClasses = dataRegistry.getClasses();
  const allPaths = dataRegistry.getPaths({
    ...DEFAULT_CAMPAIGN_RESTRICTIONS,
    enabledPacks: restrictionsDraft.enabledPacks,
  });

  const toggleInList = <T extends string>(list: T[], value: T): T[] =>
    list.includes(value) ? list.filter((x) => x !== value) : [...list, value];

  const handleSaveRestrictions = async () => {
    setSaving(true);
    setFeedback(null);
    try {
      const updated = await updateCampaign(campaign.id, {
        startingLevel: startingLevelDraft,
        restrictions: restrictionsDraft,
      });
      setDetail({ ...detail, campaign: updated });
      setFeedback('Restrições e configurações salvas.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao salvar restrições.');
    } finally {
      setSaving(false);
    }
  };

  const handleCopyInvite = async () => {
    await navigator.clipboard.writeText(inviteUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleRegenerateToken = async () => {
    setSaving(true);
    try {
      const newToken = await regenerateInviteToken(campaign.id);
      setDetail({
        ...detail,
        campaign: { ...campaign, inviteToken: newToken },
      });
      setFeedback('Novo link de convite gerado. O link anterior foi invalidado.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao rotacionar link.');
    } finally {
      setSaving(false);
    }
  };

  const handleLinkLocalSheet = async () => {
    if (!selectedLocalSheetId) return;
    const sheet = listSheets().find((s) => s.id === selectedLocalSheetId);
    if (!sheet) return;
    setSaving(true);
    setFeedback(null);
    try {
      const updated = await linkSheetToCampaign(sheet, campaign.id);
      await saveSheet(updated);
      setSelectedLocalSheetId('');
      await load();
      setFeedback(`"${sheet.name}" vinculada e sincronizada com esta mesa!`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao vincular ficha.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteCampaign = async () => {
    if (
      !window.confirm(
        `Excluir a campanha "${campaign.name}"? As fichas dos jogadores serão preservadas, apenas desvinculadas.`
      )
    ) {
      return;
    }
    await deleteCampaign(campaign.id);
    navigate('/campanhas');
  };

  return (
    <div className="space-y-6">
      <div>
        <Link
          to="/campanhas"
          className="inline-flex items-center gap-1.5 text-xs text-muted hover:text-accent mb-3"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Todas as Campanhas
        </Link>

        <header className="rounded-xl border border-border bg-surface p-5 space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-display text-2xl sm:text-3xl font-bold">
                  {campaign.name}
                </h1>
                <span className="text-xs px-2.5 py-0.5 rounded bg-primary/25 border border-primary/50 text-accent font-bold">
                  {isMaster ? 'Mestre' : 'Jogador'} · Nível inicial{' '}
                  {campaign.startingLevel}
                </span>
              </div>
              <p className="text-xs text-muted">
                {members.length} membro(s) · {sheets.length} ficha(s) vinculada(s) · Cenário:{' '}
                <strong className="text-foreground">
                  {getScenarioMeta(campaign.restrictions.worldScenario).name}
                  {campaign.restrictions.worldScenario === 'proprio' &&
                    campaign.restrictions.useOfficialMaps === false &&
                    ' (Mapa próprio)'}
                </strong>
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Link
                to={`/criar?campaignId=${campaign.id}`}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-primary hover:bg-primary/90 text-primary-foreground text-xs font-semibold"
              >
                <FilePlus2 className="w-4 h-4" />
                Criar Ficha para esta Mesa
              </Link>
              {isMaster && (
                <button
                  type="button"
                  onClick={handleDeleteCampaign}
                  className="inline-flex items-center gap-1 px-3 py-2 rounded-md border border-border bg-surface-elevated hover:border-danger text-xs text-muted hover:text-danger cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Excluir
                </button>
              )}
            </div>
          </div>

          {/* Link de Convite (Mestre) */}
          {isMaster && (
            <div className="rounded-lg border border-border bg-surface-elevated p-3 flex flex-col sm:flex-row sm:items-center gap-2">
              <div className="flex items-center gap-2 text-xs text-muted shrink-0">
                <Link2 className="w-4 h-4 text-accent" />
                <span className="font-semibold text-foreground">
                  Link de Convite:
                </span>
              </div>
              <code className="flex-1 text-xs text-accent truncate bg-background px-2.5 py-1.5 rounded border border-border">
                {inviteUrl}
              </code>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => void handleCopyInvite()}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded bg-accent text-background text-xs font-semibold cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5" /> Copiado
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" /> Copiar
                    </>
                  )}
                </button>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => void handleRegenerateToken()}
                  title="Gerar novo link (invalida o anterior)"
                  className="p-1.5 rounded border border-border bg-surface text-muted hover:text-foreground cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}

          {feedback && (
            <div className="rounded-md border border-accent/40 bg-accent/10 px-3 py-2 text-xs text-accent">
              {feedback}
            </div>
          )}
        </header>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-border pb-3">
        {(
          [
            ['sheets', `Personagens (${sheets.length})`, Users],
            ['map', 'Mapa da Campanha', MapIcon],
            ['restrictions', 'Restrições da Mesa', Shield],
            ['members', `Membros (${members.length})`, Crown],
          ] as const
        ).map(([key, label, Icon]) => (
          <button
            key={key}
            type="button"
            onClick={() => setTab(key)}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-xs font-semibold cursor-pointer transition ${
              tab === key
                ? 'bg-primary text-primary-foreground'
                : 'bg-surface border border-border text-muted hover:text-foreground'
            }`}
          >
            <Icon className="w-3.5 h-3.5" />
            {label}
          </button>
        ))}
      </div>

      {/* TAB: PERSONAGENS */}
      {tab === 'sheets' && (
        <div className="space-y-4">
          {localUnlinkedSheets.length > 0 && (
            <div className="rounded-lg border border-border bg-surface p-4 flex flex-col sm:flex-row sm:items-center gap-3">
              <span className="text-xs font-semibold text-foreground shrink-0">
                Vincular ficha existente:
              </span>
              <select
                value={selectedLocalSheetId}
                onChange={(e) => setSelectedLocalSheetId(e.target.value)}
                className="flex-1 px-3 py-2 rounded-md border border-border bg-background text-xs text-foreground"
              >
                <option value="">Selecione uma ficha local...</option>
                {localUnlinkedSheets.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} (Nv. {s.level})
                  </option>
                ))}
              </select>
              <button
                type="button"
                disabled={!selectedLocalSheetId || saving}
                onClick={() => void handleLinkLocalSheet()}
                className="px-4 py-2 rounded-md bg-accent text-background text-xs font-bold disabled:opacity-40 cursor-pointer"
              >
                Vincular e Enviar
              </button>
            </div>
          )}

          {sheets.length === 0 ? (
            <div className="rounded-xl border border-dashed border-border bg-surface p-8 text-center text-sm text-muted">
              Nenhuma ficha vinculada a esta campanha ainda. Crie uma nova ficha
              pelo botão acima ou vincule uma ficha existente.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {sheets.map((s) => (
                <div
                  key={s.id}
                  className="rounded-xl border border-border bg-surface hover:border-accent/60 p-4 space-y-2.5 transition flex flex-col justify-between"
                >
                  <Link to={`/ficha/${s.id}`} className="space-y-2.5 block">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h3 className="font-display font-bold text-base text-foreground truncate">
                          {s.name}
                        </h3>
                        {s.playerName && (
                          <p className="text-[11px] text-muted">
                            Jogador: {s.playerName}
                          </p>
                        )}
                      </div>
                      <span className="shrink-0 text-xs font-bold px-2 py-0.5 rounded bg-primary/20 text-accent border border-primary/40">
                        Nv. {s.level}
                      </span>
                    </div>
                    <p className="text-xs text-foreground/90">
                      {s.classLabel}
                      {s.pathLabel ? ` · ${s.pathLabel}` : ''}
                    </p>
                    <p className="text-xs text-muted">{s.legacyName}</p>
                  </Link>
                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-border text-xs text-muted">
                    <div className="flex items-center gap-4">
                      <span>
                        PV{' '}
                        <strong className="text-foreground">
                          {s.hpCurrent}/{s.hpMax}
                        </strong>
                      </span>
                      <span>
                        PE{' '}
                        <strong className="text-foreground">
                          {s.epCurrent}/{s.epMax}
                        </strong>
                      </span>
                    </div>
                    {isMaster && (
                      <button
                        type="button"
                        disabled={loadingRoll20SheetId === s.id}
                        onClick={() => void handleOpenRoll20ForCampaignSheet(s.id)}
                        title="Exportar esta ficha diretamente para o Roll20"
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-border bg-surface-elevated hover:border-accent text-[11px] font-semibold text-foreground cursor-pointer disabled:opacity-50"
                      >
                        {loadingRoll20SheetId === s.id ? (
                          <Loader2 className="w-3 h-3 animate-spin text-accent" />
                        ) : (
                          <Radio className="w-3 h-3 text-accent" />
                        )}
                        Roll20
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB: MAPA DA CAMPANHA */}
      {tab === 'map' && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-surface px-4 py-3 text-xs">
            <div className="text-muted">
              {isMaster ? (
                campaign.restrictions.worldScenario === 'proprio' &&
                campaign.restrictions.useOfficialMaps === false ? (
                  <>
                    <strong className="text-foreground">
                      Modo Mestre (Mapa Próprio):
                    </strong>{' '}
                    configure o mapa principal do seu cenário, anexe sub-mapas e
                    edite marcadores, regiões e rotas exclusivamente para esta
                    campanha.
                  </>
                ) : (
                  <>
                    <strong className="text-foreground">Modo Mestre:</strong> edite
                    marcadores, regiões (arrastando vértices), rotas, anexe sub-mapas
                    ou substitua mapas exclusivamente para esta campanha — herdando
                    sempre a versão mais recente do Atlas oficial.
                  </>
                )
              ) : (
                <>
                  <strong className="text-foreground">Modo Jogador:</strong> explore o
                  mapa da mesa, trace rotas, meça distâncias e crie ou gerencie
                  marcadores de jogadores para pontuar locais e eventos da campanha.
                </>
              )}
            </div>
            <Link
              to={`/campanhas/${campaign.id}/mapa`}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-primary text-primary-foreground font-semibold hover:bg-primary/90 shrink-0"
            >
              <Maximize2 className="w-3.5 h-3.5" />
              Abrir em Tela Cheia
            </Link>
          </div>

          <InteractiveAtlasView
            mode="campaign"
            campaignId={campaign.id}
            myRole={myRole}
            currentUserId={user?.id ?? null}
            worldScenario={campaign.restrictions.worldScenario ?? 'padrao'}
            useOfficialMaps={campaign.restrictions.useOfficialMaps ?? true}
            officialMapScenario={
              campaign.restrictions.officialMapScenario ?? 'padrao'
            }
            heightClassName="h-[72vh] min-h-[540px]"
          />
        </div>
      )}

      {/* TAB: RESTRIÇÕES GRANULARES */}
      {tab === 'restrictions' && (
        <div className="rounded-xl border border-border bg-surface p-5 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
            <div>
              <h2 className="font-display text-lg font-bold">
                Restrições Granulares da Mesa
              </h2>
              <p className="text-xs text-muted">
                {isMaster
                  ? 'Opções marcadas abaixo ficam bloqueadas automaticamente no Assistente de Criação dos jogadores.'
                  : 'Regras definidas pelo Mestre para criação de personagens nesta campanha.'}
              </p>
            </div>
            {isMaster && (
              <button
                type="button"
                disabled={saving}
                onClick={() => void handleSaveRestrictions()}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-primary text-primary-foreground text-xs font-semibold hover:bg-primary/90 cursor-pointer disabled:opacity-50"
              >
                {saving ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Save className="w-3.5 h-3.5" />
                )}
                Salvar Restrições
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="flex items-center gap-2 text-xs">
              <span className="text-muted">Nível Inicial:</span>
              <input
                type="number"
                min={1}
                max={12}
                disabled={!isMaster}
                value={startingLevelDraft}
                onChange={(e) =>
                  setStartingLevelDraft(
                    Math.max(1, Math.min(12, Number(e.target.value) || 1))
                  )
                }
                className="w-20 px-2.5 py-1.5 rounded border border-border bg-background text-foreground disabled:opacity-60"
              />
            </label>

            <label className="flex items-center gap-2 text-xs cursor-pointer">
              <input
                type="checkbox"
                disabled={!isMaster}
                checked={restrictionsDraft.allowCurses}
                onChange={(e) =>
                  setRestrictionsDraft({
                    ...restrictionsDraft,
                    allowCurses: e.target.checked,
                  })
                }
                className="accent-accent"
              />
              <span className="font-medium text-foreground">
                Permitir Maldições na criação
              </span>
            </label>
          </div>

          {/* Cenário / Mapa Geral do Continente */}
          <div className="space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-muted">
              Cenário da Campanha
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {CAMPAIGN_SCENARIOS.map((sc) => {
                const selected =
                  (restrictionsDraft.worldScenario ?? 'padrao') === sc.id;
                const reqPack = getRequiredPackForScenario(sc.id);
                const locked = Boolean(
                  reqPack && !unlockedExpansions.includes(reqPack) && !selected
                );
                return (
                  <button
                    key={sc.id}
                    type="button"
                    disabled={!isMaster || locked}
                    onClick={() =>
                      setRestrictionsDraft({
                        ...restrictionsDraft,
                        worldScenario: sc.id as CampaignScenarioId,
                        useOfficialMaps:
                          sc.id === 'proprio'
                            ? restrictionsDraft.useOfficialMaps ?? true
                            : true,
                        officialMapScenario:
                          sc.id === 'proprio'
                            ? restrictionsDraft.officialMapScenario ?? 'padrao'
                            : undefined,
                        enabledPacks:
                          sc.id === 'proprio'
                            ? restrictionsDraft.enabledPacks
                            : getScenarioDefaultPacks(sc.id),
                      })
                    }
                    className={`text-left rounded-lg border p-2.5 flex items-center gap-2.5 transition ${
                      selected
                        ? 'border-primary bg-primary/10 ring-1 ring-primary/40'
                        : 'border-border bg-surface-elevated/60'
                    } ${isMaster && !locked ? 'cursor-pointer hover:border-primary/60' : 'opacity-70'}`}
                  >
                    {sc.isCustom ? (
                      <div className="w-14 h-10 rounded border border-primary/40 bg-primary/15 flex items-center justify-center text-primary dark:text-accent shrink-0">
                        <Compass className="w-5 h-5" />
                      </div>
                    ) : (
                      <img
                        src={sc.previewImageUrl}
                        alt={sc.mapName}
                        className="w-14 h-10 rounded object-cover border border-border shrink-0"
                      />
                    )}
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-foreground truncate flex items-center gap-1.5">
                        <span>{sc.name}</span>
                        {locked && (
                          <Lock className="w-3 h-3 text-muted shrink-0" />
                        )}
                      </div>
                      <div className="text-[10px] text-muted truncate">
                        {locked ? 'Expansão bloqueada' : sc.mapName}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            {restrictionsDraft.worldScenario === 'proprio' &&
              (unlockedExpansions.length > 0 ||
                restrictionsDraft.enabledPacks.some((p) => p !== 'core')) && (
                <div className="rounded-lg border border-border bg-surface-elevated/50 p-3.5 space-y-2.5">
                  <div className="text-xs font-semibold text-foreground flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-accent" />
                    Expansões Habilitadas na Mesa
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {EXPANSION_PACKS_META.filter(
                      (pack) =>
                        unlockedExpansions.includes(pack.id) ||
                        restrictionsDraft.enabledPacks.includes(pack.id)
                    ).map((pack) => {
                      const active = restrictionsDraft.enabledPacks.includes(
                        pack.id
                      );
                      const canToggle =
                        isMaster &&
                        (unlockedExpansions.includes(pack.id) || active);
                      return (
                        <label
                          key={pack.id}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border text-xs transition ${
                            active
                              ? 'border-primary bg-primary/15 text-foreground font-semibold'
                              : 'border-border bg-surface text-muted'
                          } ${canToggle ? 'cursor-pointer' : 'opacity-70'}`}
                        >
                          <input
                            type="checkbox"
                            disabled={!canToggle}
                            checked={active}
                            onChange={(e) => {
                              const nextPacks: ContentPackId[] = e.target.checked
                                ? Array.from(
                                    new Set([
                                      ...restrictionsDraft.enabledPacks,
                                      pack.id as ExpansionPackId,
                                    ])
                                  )
                                : restrictionsDraft.enabledPacks.filter(
                                    (p) => p !== pack.id
                                  );
                              setRestrictionsDraft({
                                ...restrictionsDraft,
                                enabledPacks:
                                  nextPacks.length > 0 ? nextPacks : ['core'],
                              });
                            }}
                            className="accent-accent"
                          />
                          <span>
                            {pack.name} ({pack.universeCode})
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              )}

            {restrictionsDraft.worldScenario === 'proprio' && (
              <div className="rounded-lg border border-border bg-surface-elevated/50 p-3.5 space-y-3">
                <div className="text-xs font-semibold text-foreground">
                  Configuração de Mapa do Cenário Próprio
                </div>
                <div className="flex flex-wrap gap-3 text-xs">
                  <label className="inline-flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="radio"
                      name="detail-custom-map-mode"
                      disabled={!isMaster}
                      checked={restrictionsDraft.useOfficialMaps !== false}
                      onChange={() =>
                        setRestrictionsDraft({
                          ...restrictionsDraft,
                          useOfficialMaps: true,
                          officialMapScenario:
                            restrictionsDraft.officialMapScenario ?? 'padrao',
                        })
                      }
                      className="accent-accent"
                    />
                    <span className="text-foreground">
                      Usar mapa padrão de Skyfall
                    </span>
                  </label>
                  <label className="inline-flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="radio"
                      name="detail-custom-map-mode"
                      disabled={!isMaster}
                      checked={restrictionsDraft.useOfficialMaps === false}
                      onChange={() =>
                        setRestrictionsDraft({
                          ...restrictionsDraft,
                          useOfficialMaps: false,
                        })
                      }
                      className="accent-accent"
                    />
                    <span className="text-foreground">
                      Usar apenas mapas próprios (sem mapas padrão)
                    </span>
                  </label>
                </div>

                {restrictionsDraft.useOfficialMaps !== false && (
                  <div className="space-y-1.5">
                    <span className="text-[11px] text-muted block">
                      Mapa padrão base:
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {OFFICIAL_CAMPAIGN_SCENARIOS.map((sc) => {
                        const active =
                          (restrictionsDraft.officialMapScenario ?? 'padrao') ===
                          sc.id;
                        return (
                          <button
                            key={sc.id}
                            type="button"
                            disabled={!isMaster}
                            onClick={() =>
                              setRestrictionsDraft({
                                ...restrictionsDraft,
                                officialMapScenario: sc.id as OfficialScenarioId,
                              })
                            }
                            className={`px-2.5 py-1.5 rounded-md border text-xs font-medium transition ${
                              active
                                ? 'border-primary bg-primary/15 text-foreground'
                                : 'border-border bg-surface text-muted'
                            } ${isMaster ? 'cursor-pointer hover:border-primary/60' : 'opacity-80'}`}
                          >
                            {sc.name}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Bloqueio de Legados */}
          <div className="space-y-2">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-muted">
              Bloquear Legados ({restrictionsDraft.blockedLegacyIds.length} bloqueado(s))
            </h3>
            <div className="flex flex-wrap gap-2">
              {allLegacies.map((leg) => {
                const blocked = restrictionsDraft.blockedLegacyIds.includes(leg.id);
                return (
                  <button
                    key={leg.id}
                    type="button"
                    disabled={!isMaster}
                    onClick={() =>
                      setRestrictionsDraft({
                        ...restrictionsDraft,
                        blockedLegacyIds: toggleInList(
                          restrictionsDraft.blockedLegacyIds,
                          leg.id
                        ),
                      })
                    }
                    className={`px-3 py-1.5 rounded-md border text-xs font-medium transition ${
                      blocked
                        ? 'bg-danger/15 border-danger text-danger line-through'
                        : 'bg-surface-elevated border-border text-foreground'
                    } ${isMaster ? 'cursor-pointer hover:border-accent' : 'opacity-80'}`}
                  >
                    {leg.name}
                    {getExpansionPackMeta(leg.packId) && (
                      <span className="ml-1.5 text-[9px] text-accent">
                        ({getExpansionPackMeta(leg.packId)!.universeCode})
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Bloqueio de Maldições */}
          {restrictionsDraft.allowCurses && (
            <div className="space-y-2">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-muted">
                Bloquear Maldições Específicas ({restrictionsDraft.blockedCurseIds.length})
              </h3>
              <div className="flex flex-wrap gap-2">
                {allCurses.map((cur) => {
                  const blocked = restrictionsDraft.blockedCurseIds.includes(cur.id);
                  return (
                    <button
                      key={cur.id}
                      type="button"
                      disabled={!isMaster}
                      onClick={() =>
                        setRestrictionsDraft({
                          ...restrictionsDraft,
                          blockedCurseIds: toggleInList(
                            restrictionsDraft.blockedCurseIds,
                            cur.id
                          ),
                        })
                      }
                      className={`px-3 py-1.5 rounded-md border text-xs font-medium transition ${
                        blocked
                          ? 'bg-danger/15 border-danger text-danger line-through'
                          : 'bg-surface-elevated border-border text-foreground'
                      } ${isMaster ? 'cursor-pointer hover:border-accent' : 'opacity-80'}`}
                    >
                      {cur.name}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Bloqueio de Classes */}
          <div className="space-y-2">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-muted">
              Bloquear Classes ({restrictionsDraft.blockedClassIds.length})
            </h3>
            <div className="flex flex-wrap gap-2">
              {allClasses.map((cls) => {
                const blocked = restrictionsDraft.blockedClassIds.includes(cls.id);
                return (
                  <button
                    key={cls.id}
                    type="button"
                    disabled={!isMaster}
                    onClick={() =>
                      setRestrictionsDraft({
                        ...restrictionsDraft,
                        blockedClassIds: toggleInList<ClassId>(
                          restrictionsDraft.blockedClassIds,
                          cls.id
                        ),
                      })
                    }
                    className={`px-3 py-1.5 rounded-md border text-xs font-medium transition ${
                      blocked
                        ? 'bg-danger/15 border-danger text-danger line-through'
                        : 'bg-surface-elevated border-border text-foreground'
                    } ${isMaster ? 'cursor-pointer hover:border-accent' : 'opacity-80'}`}
                  >
                    {cls.name}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Bloqueio de Trilhas */}
          <div className="space-y-2">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-muted">
              Bloquear Trilhas ({restrictionsDraft.blockedPathIds.length})
            </h3>
            <div className="flex flex-wrap gap-2">
              {allPaths.map((path) => {
                const blocked = restrictionsDraft.blockedPathIds.includes(path.id);
                return (
                  <button
                    key={path.id}
                    type="button"
                    disabled={!isMaster}
                    onClick={() =>
                      setRestrictionsDraft({
                        ...restrictionsDraft,
                        blockedPathIds: toggleInList(
                          restrictionsDraft.blockedPathIds,
                          path.id
                        ),
                      })
                    }
                    className={`px-3 py-1.5 rounded-md border text-xs font-medium transition ${
                      blocked
                        ? 'bg-danger/15 border-danger text-danger line-through'
                        : 'bg-surface-elevated border-border text-foreground'
                    } ${isMaster ? 'cursor-pointer hover:border-accent' : 'opacity-80'}`}
                  >
                    {path.name}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* TAB: MEMBROS */}
      {tab === 'members' && (
        <div className="rounded-xl border border-border bg-surface divide-y divide-border">
          {members.map((m) => {
            const canRemove =
              (isMaster && m.userId !== user?.id) ||
              (!isMaster && m.userId === user?.id);
            return (
              <div
                key={m.userId}
                className="px-4 py-3 flex items-center justify-between gap-3"
              >
                <div>
                  <div className="text-sm font-semibold text-foreground">
                    {m.displayName}
                    {m.userId === user?.id && (
                      <span className="ml-2 text-[11px] text-accent">(você)</span>
                    )}
                  </div>
                  <div className="text-xs text-muted">
                    {m.role === 'master' ? 'Mestre da Campanha' : 'Jogador'}
                  </div>
                </div>

                {canRemove && (
                  <button
                    type="button"
                    onClick={async () => {
                      await removeCampaignMember(campaign.id, m.userId);
                      if (m.userId === user?.id) navigate('/campanhas');
                      else void load();
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border border-border text-xs text-muted hover:text-danger hover:border-danger cursor-pointer"
                  >
                    <UserMinus className="w-3.5 h-3.5" />
                    {m.userId === user?.id ? 'Sair' : 'Remover'}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}

      {roll20ExportSheet && (
        <Roll20Modal
          sheet={roll20ExportSheet}
          initialTab="export"
          onClose={() => setRoll20ExportSheet(null)}
        />
      )}
    </div>
  );
}
