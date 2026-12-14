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
  Undo2,
} from 'lucide-react';
import type { SkyfallSheet } from '@/types';
import { dataRegistry } from '@/data/registry';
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

  const displayError = actionError ?? engineError;

  return (
    <div className="space-y-5">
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
      />

      {/* Abas */}
      <SheetTabs
        sheet={sheet}
        onUpdate={(next) => {
          void handlePersist(next);
        }}
      />

      {/* Modais */}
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
