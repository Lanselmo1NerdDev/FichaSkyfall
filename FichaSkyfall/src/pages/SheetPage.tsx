import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowUpCircle,
  BedDouble,
  Check,
  CloudUpload,
  Edit3,
  FileDown,
  Loader2,
  Sparkles,
  Undo2,
} from 'lucide-react';
import type { CustomEffectTemplate, SkyfallSheet } from '@/types';
import {
  activateEffectOnSheet,
  buildEffectSpecFromCustomTemplate,
  clearAllActiveEffects,
  dataRegistry,
  deactivateEffectOnSheet,
  resolveActivationOptions,
  type CatalogActiveEffectSpec,
  type ResolvedActivationOption,
} from '@/data';
import {
  fetchCloudSheetById,
  isSupabaseConfigured,
  rulesApi,
  upsertCloudSheet,
} from '@/services';
import { useAuthStore } from '@/store/useAuthStore';
import { useSheetsStore } from '@/store/useSheetsStore';
import { AttributesProtectionsGrid } from '@/components/sheet/AttributesProtectionsGrid';
import { VitalsAndTrackers } from '@/components/sheet/VitalsAndTrackers';
import { SheetTabs } from '@/components/sheet/SheetTabs';
import { ActiveEffectsModal } from '@/components/sheet/ActiveEffectsModal';
import { ActivationOptionsModal } from '@/components/sheet/ActivationOptionsModal';
import { RestModal } from '@/components/sheet/RestModal';
import { EditOverridesDrawer } from '@/components/sheet/EditOverridesDrawer';
import { PdfExportModal } from '@/components/sheet/PdfExportModal';
import { LevelUpModal } from '@/components/level-up/LevelUpModal';
import {
  DiamondDivider,
  ShatteredBadge,
  ShatteredRibbon,
  SkyfallDisplayText,
} from '@/components/ui/SkyfallOrnaments';

export function SheetPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuthStore();
  const {
    getSheet,
    saveSheet,
    setActiveSheetId,
    cloudSyncedIds,
    syncSheetToCloud,
    engineError,
  } = useSheetsStore();

  const [showRest, setShowRest] = useState(false);
  const [showEdit, setShowEdit] = useState(false);
  const [showLevelUp, setShowLevelUp] = useState(false);
  const [showExportPdf, setShowExportPdf] = useState(false);
  const [activeEffectsModalTab, setActiveEffectsModalTab] = useState<
    'active' | 'add' | 'custom' | null
  >(null);
  const [pendingActivation, setPendingActivation] = useState<{
    spec: CatalogActiveEffectSpec;
    options: ResolvedActivationOption[];
    spendEp: boolean;
  } | null>(null);
  const [effectToast, setEffectToast] = useState<string | null>(null);
  const [syncing, setSyncing] = useState(false);
  const [syncSavedToast, setSyncSavedToast] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [reverting, setReverting] = useState(false);

  // Suporte ao Mestre abrir/editar ficha de um jogador diretamente da nuvem
  const localSheet = id ? getSheet(id) : undefined;
  const [remoteState, setRemoteState] = useState<{
    sheet: SkyfallSheet;
    ownerId: string;
  } | null>(null);
  const [loadingRemote, setLoadingRemote] = useState(false);

  useEffect(() => {
    if (id) setActiveSheetId(id);
    return () => setActiveSheetId(null);
  }, [id, setActiveSheetId]);

  useEffect(() => {
    if (!id || localSheet || !user || !isSupabaseConfigured()) {
      setRemoteState(null);
      return;
    }
    let active = true;
    setLoadingRemote(true);
    fetchCloudSheetById(id)
      .then((res) => {
        if (active) setRemoteState(res);
      })
      .catch(() => {
        if (active) setRemoteState(null);
      })
      .finally(() => {
        if (active) setLoadingRemote(false);
      });
    return () => {
      active = false;
    };
  }, [id, localSheet, user]);

  const sheet = localSheet ?? remoteState?.sheet;
  const isRemoteMasterView = Boolean(!localSheet && remoteState);

  if (loadingRemote) {
    return (
      <div className="py-20 flex items-center justify-center gap-2 text-sm text-muted">
        <Loader2 className="w-4 h-4 animate-spin text-accent" />
        Carregando ficha da nuvem...
      </div>
    );
  }

  if (!sheet) {
    return (
      <div className="rounded-lg border border-border bg-surface p-8 text-center space-y-4">
        <h1 className="font-display text-2xl font-bold">Ficha não encontrada</h1>
        <p className="text-sm text-muted">
          Esta ficha não existe no armazenamento local deste navegador (ou exige
          login para acesso em nuvem).
        </p>
        <Link
          to="/fichas"
          className="inline-flex items-center gap-2 rounded-md bg-primary text-primary-foreground px-4 py-2 text-sm font-semibold"
        >
          <ArrowLeft className="w-4 h-4" /> Voltar para Minhas Fichas
        </Link>
      </div>
    );
  }

  const handlePersist = async (next: SkyfallSheet) => {
    setActionError(null);
    try {
      if (isRemoteMasterView && remoteState) {
        const { sheet: recalculated } = await rulesApi.recalculateSheet({
          ...next,
          updatedAt: new Date().toISOString(),
        });
        setRemoteState({ ...remoteState, sheet: recalculated });
        void upsertCloudSheet(recalculated, {
          preserveOwnerId: remoteState.ownerId,
        }).catch(() => {});
        return;
      }

      const saved = await saveSheet(next);
      if (user && (saved.campaignId || cloudSyncedIds[saved.id])) {
        void syncSheetToCloud(saved.id).catch(() => {});
      }
    } catch (err) {
      setActionError(
        err instanceof Error
          ? err.message
          : 'Erro ao recalcular e salvar a ficha no backend.'
      );
    }
  };

  const handleRevertLevel = async () => {
    setReverting(true);
    setActionError(null);
    try {
      const reverted = await rulesApi.revertLastLevel(sheet);
      await handlePersist(reverted);
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : 'Erro ao reverter nível no backend.'
      );
    } finally {
      setReverting(false);
    }
  };

  const handleManualCloudSync = async () => {
    if (!user) return;
    setSyncing(true);
    try {
      if (isRemoteMasterView && remoteState) {
        await upsertCloudSheet(remoteState.sheet, {
          preserveOwnerId: remoteState.ownerId,
        });
      } else {
        await syncSheetToCloud(sheet.id);
      }
      setSyncSavedToast(true);
      setTimeout(() => setSyncSavedToast(false), 2000);
    } finally {
      setSyncing(false);
    }
  };

  const legacy = dataRegistry.getLegacyById(sheet.legacyId);
  const heritage = legacy?.heritages.find((h) => h.id === sheet.heritageId);
  const curse = sheet.curseId ? dataRegistry.getCurseById(sheet.curseId) : undefined;
  const bg = dataRegistry.getBackgroundById(sheet.backgroundId);
  const paths = sheet.pathIds
    .map((pid) => dataRegistry.getPathById(pid)?.name)
    .filter(Boolean);

  const classSummary = (
    Object.entries(sheet.computed.classLevelsMap) as Array<[string, number]>
  )
    .filter(([, lvl]) => lvl > 0)
    .map(([cid, lvl]) => `${cid.charAt(0).toUpperCase() + cid.slice(1)} ${lvl}`)
    .join(' / ');

  const showEffectNotification = (message: string) => {
    setEffectToast(message);
    window.setTimeout(() => {
      setEffectToast((prev) => (prev === message ? null : prev));
    }, 3000);
  };

  const executeActivateSpec = (
    spec: CatalogActiveEffectSpec,
    options?: { spendEp?: boolean }
  ): { ok: boolean; error?: string } => {
    const res = activateEffectOnSheet(sheet, spec, options);
    if (!res.ok) {
      setActionError(res.error ?? 'Não foi possível ativar a habilidade.');
      return { ok: false, error: res.error };
    }
    setActionError(null);
    void handlePersist(res.sheet);
    const parts: string[] = [];
    if (res.epSpent > 0) parts.push(`-${res.epSpent} PE`);
    if (res.instantSummary) parts.push(res.instantSummary);
    const suffix = parts.length > 0 ? ` (${parts.join(' · ')})` : '';
    showEffectNotification(
      res.addedEffect
        ? `✨ ${spec.name} ativado na ficha${suffix}`
        : `✨ ${spec.name} usado${suffix}`
    );
    return { ok: true };
  };

  const handleActivateSpec = (
    spec: CatalogActiveEffectSpec,
    options?: { spendEp?: boolean }
  ): { ok: boolean; error?: string; pendingSelection?: boolean } => {
    const spendEp = options?.spendEp !== false;
    const activationOptions = resolveActivationOptions(sheet, spec, { spendEp });

    if (activationOptions.length > 1) {
      setActionError(null);
      setPendingActivation({ spec, options: activationOptions, spendEp });
      return { ok: true, pendingSelection: true };
    }

    return executeActivateSpec(
      activationOptions[0]?.resolvedSpec ?? spec,
      options
    );
  };

  const handleDeactivateEffect = (idOrSourceId: string) => {
    const target = (sheet.session.activeEffects ?? []).find(
      (e) => e.id === idOrSourceId || e.sourceId === idOrSourceId
    );
    const next = deactivateEffectOnSheet(sheet, idOrSourceId);
    void handlePersist(next);
    if (target) {
      showEffectNotification(`Efeito "${target.name}" desativado.`);
    }
  };

  const handleClearAllEffects = () => {
    const next = clearAllActiveEffects(sheet);
    void handlePersist(next);
    showEffectNotification('Todos os efeitos ativos foram desativados.');
  };

  const handleSaveCustomEffects = (
    nextTemplates: CustomEffectTemplate[],
    activateTemplate?: CustomEffectTemplate,
    spendEp = true
  ): { ok: boolean; error?: string } => {
    let working: SkyfallSheet = {
      ...sheet,
      customEffects: nextTemplates,
    };

    if (activateTemplate) {
      const spec = buildEffectSpecFromCustomTemplate(activateTemplate);
      const res = activateEffectOnSheet(working, spec, { spendEp });
      if (!res.ok) {
        setActionError(res.error ?? 'PE insuficiente para ativar este efeito.');
        return { ok: false, error: res.error };
      }
      working = res.sheet;
      showEffectNotification(
        res.epSpent > 0
          ? `✨ ${activateTemplate.name} ativado (-${res.epSpent} PE)`
          : `✨ ${activateTemplate.name} ativado na ficha`
      );
    }

    setActionError(null);
    void handlePersist(working);
    return { ok: true };
  };

  const activeEffectsCount = sheet.session.activeEffects?.length ?? 0;

  const displayError = actionError ?? engineError;

  return (
    <div className="space-y-5 relative">
      {/* Botão flutuante de acesso rápido aos Efeitos Ativos (✨) */}
      <button
        type="button"
        onClick={() => setActiveEffectsModalTab('active')}
        aria-label={`Abrir Efeitos Ativos (${activeEffectsCount} ativos)`}
        title="Efeitos Ativos — gerenciar bônus e habilidades temporárias"
        className="fixed right-4 top-20 z-30 w-12 h-12 rounded-xl bg-danger text-white shadow-lg shadow-danger/30 border border-white/20 flex items-center justify-center hover:brightness-110 active:scale-95 transition cursor-pointer"
      >
        <Sparkles className="w-6 h-6" />
        {activeEffectsCount > 0 && (
          <span className="absolute -top-1.5 -right-1.5 min-w-5 h-5 px-1 rounded-full bg-surface text-danger border-2 border-danger text-[11px] font-display font-extrabold flex items-center justify-center tabular-nums shadow-xs">
            {activeEffectsCount}
          </span>
        )}
      </button>

      {effectToast && (
        <div
          role="status"
          className="fixed right-4 top-36 z-30 max-w-xs rounded-lg border border-primary/40 bg-surface shadow-xl px-3.5 py-2 text-xs font-semibold text-foreground flex items-center gap-2"
        >
          <Sparkles className="w-3.5 h-3.5 text-amber-500 shrink-0" />
          <span>{effectToast}</span>
        </div>
      )}
      {isRemoteMasterView && (
        <div className="rounded-lg border border-accent/40 bg-accent/10 px-4 py-2.5 text-xs text-accent flex items-center justify-between gap-2">
          <span>
            Visualizando ficha da campanha via nuvem (modo Mestre — alterações
            são salvas automaticamente na nuvem).
          </span>
          {sheet.campaignId && (
            <Link
              to={`/campanhas/${sheet.campaignId}`}
              className="font-semibold underline shrink-0"
            >
              Voltar à Mesa
            </Link>
          )}
        </div>
      )}

      {displayError && (
        <div className="rounded-lg skyfall-alert-danger px-4 py-2.5 text-xs flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{displayError}</span>
        </div>
      )}

      {/* Cabeçalho da Ficha */}
      <header className="skyfall-card rounded-xl p-4 sm:p-6 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5 min-w-0">
            <ShatteredBadge className="w-12 h-14 text-lg shrink-0">
              {sheet.level}
            </ShatteredBadge>
            <div className="space-y-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl sm:text-3xl font-extrabold text-primary dark:text-accent">
                  <SkyfallDisplayText text={sheet.name} />
                </h1>
                {sheet.pronouns && (
                  <span className="text-xs px-2 py-0.5 rounded bg-surface-elevated border border-border text-muted font-medium">
                    {sheet.pronouns}
                  </span>
                )}
                <ShatteredRibbon variant="plum" size="sm">
                  Nível {sheet.level} · Prof +{sheet.computed.proficiencyBonus}
                </ShatteredRibbon>
              </div>
              <p className="text-xs sm:text-sm text-muted">
                <strong className="text-foreground">{classSummary}</strong>
                {paths.length > 0 && ` · Trilha: ${paths.join(', ')}`}
                {' · '}
                {legacy?.name} ({heritage?.name})
                {curse && (
                  <span className="text-danger font-semibold"> · {curse.name}</span>
                )}
                {bg && ` · ${bg.name}`}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={sheet.level >= 12}
              onClick={() => setShowLevelUp(true)}
              className="inline-flex items-center gap-1.5 rounded-md bg-accent text-accent-foreground px-3.5 py-2 text-xs font-bold disabled:opacity-40 hover:brightness-110 cursor-pointer"
            >
              <ArrowUpCircle className="w-4 h-4" /> Subir Nível
            </button>

            {sheet.level > 1 && (
              <button
                type="button"
                disabled={reverting}
                onClick={() => void handleRevertLevel()}
                title="Reverter último nível"
                className="inline-flex items-center gap-1 rounded-md border border-border bg-surface-elevated px-3 py-2 text-xs font-semibold text-muted hover:text-foreground cursor-pointer disabled:opacity-40"
              >
                {reverting ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Undo2 className="w-3.5 h-3.5" />
                )}
                Reverter
              </button>
            )}

            <button
              type="button"
              onClick={() => setShowRest(true)}
              className="inline-flex items-center gap-1.5 rounded-md border border-border bg-surface-elevated px-3 py-2 text-xs font-semibold hover:border-primary dark:hover:border-accent cursor-pointer"
            >
              <BedDouble className="w-4 h-4 text-primary dark:text-accent" /> Descanso
            </button>

            <button
              type="button"
              onClick={() => setShowEdit(true)}
              className="inline-flex items-center gap-1.5 rounded-md border border-border bg-surface-elevated px-3 py-2 text-xs font-semibold hover:border-primary dark:hover:border-accent cursor-pointer"
            >
              <Edit3 className="w-4 h-4 text-primary dark:text-accent" /> Edição Livre
            </button>

            {user && isSupabaseConfigured() && (
              <button
                type="button"
                disabled={syncing}
                onClick={() => void handleManualCloudSync()}
                className="inline-flex items-center gap-1.5 rounded-md border border-border bg-surface-elevated px-3 py-2 text-xs font-semibold hover:border-primary dark:hover:border-accent cursor-pointer disabled:opacity-50"
              >
                {syncing ? (
                  <Loader2 className="w-4 h-4 animate-spin text-accent" />
                ) : syncSavedToast ? (
                  <Check className="w-4 h-4 text-accent" />
                ) : (
                  <CloudUpload className="w-4 h-4 text-accent" />
                )}
                {syncSavedToast ? 'Sincronizado' : 'Nuvem'}
              </button>
            )}

            <button
              type="button"
              onClick={() => setShowExportPdf(true)}
              className="inline-flex items-center gap-1.5 rounded-md bg-primary text-primary-foreground px-3.5 py-2 text-xs font-semibold hover:brightness-110 cursor-pointer"
            >
              <FileDown className="w-4 h-4" /> Exportar PDF
            </button>
          </div>
        </div>
        <DiamondDivider className="opacity-70" />
      </header>

      {/* Atributos & 6 Proteções */}
      <AttributesProtectionsGrid sheet={sheet} />

      {/* Trackers de Sessão */}
      <VitalsAndTrackers
        sheet={sheet}
        onUpdate={(next) => {
          void handlePersist(next);
        }}
        onOpenActiveEffects={(tab = 'active') => setActiveEffectsModalTab(tab)}
        onDeactivateEffect={handleDeactivateEffect}
      />

      {/* Abas */}
      <SheetTabs
        sheet={sheet}
        onUpdate={(next) => {
          void handlePersist(next);
        }}
        onActivateSpec={handleActivateSpec}
        onDeactivateEffect={handleDeactivateEffect}
        onOpenActiveEffects={(tab = 'active') => setActiveEffectsModalTab(tab)}
      />

      {/* Modais */}
      {activeEffectsModalTab && (
        <ActiveEffectsModal
          sheet={sheet}
          initialTab={activeEffectsModalTab}
          onActivateSpec={handleActivateSpec}
          onDeactivateEffect={handleDeactivateEffect}
          onClearAllEffects={handleClearAllEffects}
          onSaveCustomEffects={handleSaveCustomEffects}
          onClose={() => setActiveEffectsModalTab(null)}
        />
      )}
      {pendingActivation && (
        <ActivationOptionsModal
          sheet={sheet}
          spec={pendingActivation.spec}
          options={pendingActivation.options}
          spendEp={pendingActivation.spendEp}
          onConfirm={(chosen) => {
            const spendEp = pendingActivation.spendEp;
            setPendingActivation(null);
            executeActivateSpec(chosen.resolvedSpec, { spendEp });
          }}
          onClose={() => setPendingActivation(null)}
        />
      )}
      {showRest && (
        <RestModal
          sheet={sheet}
          onApply={handlePersist}
          onClose={() => setShowRest(false)}
        />
      )}
      {showEdit && (
        <EditOverridesDrawer
          sheet={sheet}
          onSave={(next) => {
            void handlePersist(next);
          }}
          onClose={() => setShowEdit(false)}
        />
      )}
      {showLevelUp && (
        <LevelUpModal
          sheet={sheet}
          onConfirm={handlePersist}
          onClose={() => setShowLevelUp(false)}
        />
      )}
      {showExportPdf && (
        <PdfExportModal
          sheet={sheet}
          onClose={() => setShowExportPdf(false)}
        />
      )}
    </div>
  );
}
