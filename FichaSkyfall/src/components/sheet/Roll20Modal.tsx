import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Check,
  ChevronRight,
  Download,
  ExternalLink,
  Heart,
  Link2,
  Loader2,
  Radio,
  RefreshCw,
  Send,
  Sparkles,
  Upload,
  X,
} from 'lucide-react';
import type { SkyfallSheet } from '@/types';
import {
  DEFAULT_ROLL20_MERGE_OPTIONS,
  DEFAULT_ROLL20_VITALS_SETTINGS,
  downloadSheetRoll20Json,
  exportSheetToRoll20Extension,
  mapSheetToRoll20Official,
  pingRoll20Extension,
  requestRoll20Characters,
  syncSheetVitalsToRoll20,
  type Roll20CharacterSummary,
  type Roll20ExportResult,
} from '@/roll20';
import { useRoll20Store } from '@/store/useRoll20Store';

interface Roll20ModalProps {
  sheet: SkyfallSheet;
  initialTab?: 'bridge' | 'export';
  onClose: () => void;
}

export function Roll20Modal({
  sheet,
  initialTab = 'bridge',
  onClose,
}: Roll20ModalProps) {
  const {
    enabled,
    rollMode,
    whisper,
    sendInitiativeToTracker,
    vitalsSettings,
    linkedCharacters,
    bridgeStatus,
    initBridge,
    setEnabled,
    setRollMode,
    setWhisper,
    setSendInitiativeToTracker,
    updateVitalsSettings,
    linkCharacter,
    unlinkCharacter,
    selectRoll20Tab,
    markVitalsSynced,
  } = useRoll20Store();

  const [tab, setTab] = useState<'bridge' | 'export'>(initialTab);
  const [characters, setCharacters] = useState<Roll20CharacterSummary[]>([]);
  const [isGm, setIsGm] = useState(false);
  const [loadingChars, setLoadingChars] = useState(false);
  const [charsError, setCharsError] = useState<string | null>(null);

  const [exportMode, setExportMode] = useState<'create' | 'update'>('update');
  const [targetCharId, setTargetCharId] = useState<string>(
    linkedCharacters[sheet.id]?.roll20CharId ?? ''
  );
  const [preserveSessionState, setPreserveSessionState] = useState(
    DEFAULT_ROLL20_MERGE_OPTIONS.preserveSessionState
  );
  const [inPlayerJournals, setInPlayerJournals] = useState<'all' | 'none'>(
    DEFAULT_ROLL20_MERGE_OPTIONS.inPlayerJournals
  );
  const [exporting, setExporting] = useState(false);
  const [exportResult, setExportResult] = useState<Roll20ExportResult | null>(
    null
  );
  const [vitalsFeedback, setVitalsFeedback] = useState<string | null>(null);
  const [showAdvancedVitals, setShowAdvancedVitals] = useState(false);
  const [checkingConnection, setCheckingConnection] = useState(false);
  const [connectHint, setConnectHint] = useState<string | null>(null);

  const handleCheckConnection = () => {
    setCheckingConnection(true);
    setConnectHint(null);
    if (!enabled) setEnabled(true);
    pingRoll20Extension();
    window.setTimeout(() => {
      setCheckingConnection(false);
      const latest = useRoll20Store.getState().bridgeStatus;
      if (!latest.extensionDetected) {
        setConnectHint(
          'Extensão ainda não detectada nesta aba. Após instalar/ativar no navegador, recarregue esta página (F5).'
        );
      } else if (latest.roll20Tabs.length === 0) {
        setConnectHint(
          'Extensão ativa! Agora abra sua mesa no Roll20 em outra aba e clique em Verificar novamente.'
        );
      } else {
        setConnectHint(null);
        void loadCharacters();
      }
    }, 600);
  };

  const mappedPreview = useMemo(() => mapSheetToRoll20Official(sheet), [sheet]);
  const linked = linkedCharacters[sheet.id];
  const hasRoll20Tab =
    bridgeStatus.extensionDetected && bridgeStatus.roll20Tabs.length > 0;
  const vitalsFlags = [
    vitalsSettings.syncHp,
    vitalsSettings.syncTempHp,
    vitalsSettings.syncEp,
    vitalsSettings.syncTempEp,
    vitalsSettings.syncShadow,
    vitalsSettings.bidirectional,
  ];
  const enabledVitalsCount = vitalsFlags.filter(Boolean).length;
  const allVitalsEnabled = enabledVitalsCount === vitalsFlags.length;
  const noVitalsEnabled = enabledVitalsCount === 0;

  useEffect(() => {
    initBridge();
  }, [initBridge]);

  const loadCharacters = async () => {
    if (!hasRoll20Tab) return;
    setLoadingChars(true);
    setCharsError(null);
    const res = await requestRoll20Characters(bridgeStatus.activeTabId);
    setLoadingChars(false);
    if (!res.ok) {
      setCharsError(res.error ?? 'Não foi possível listar personagens do Roll20.');
      return;
    }
    setIsGm(res.isGm);
    setCharacters(res.characters);

    // Auto-seleciona personagem vinculado ou com mesmo nome
    const byId = res.characters.find((c) => c.id === linked?.roll20CharId);
    const byName = res.characters.find(
      (c) => c.name.trim().toLowerCase() === sheet.name.trim().toLowerCase()
    );
    const matched = byId ?? byName;
    if (matched) {
      setTargetCharId(matched.id);
      setExportMode('update');
    } else if (res.isGm) {
      setExportMode('create');
    }
  };

  useEffect(() => {
    if (hasRoll20Tab) {
      void loadCharacters();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hasRoll20Tab, bridgeStatus.activeTabId]);

  const handleManualVitalsSync = () => {
    syncSheetVitalsToRoll20(sheet, {
      roll20CharId: linked?.roll20CharId,
      vitalsSettings,
      targetTabId: bridgeStatus.activeTabId,
    });
    markVitalsSynced();
    setVitalsFeedback('Barras (PV, PE e Sombra) enviadas para o Roll20!');
    window.setTimeout(() => setVitalsFeedback(null), 2500);
  };

  const handleExportToRoll20 = async () => {
    setExporting(true);
    setExportResult(null);
    const res = await exportSheetToRoll20Extension(sheet, {
      mode: exportMode,
      targetRoll20CharId: exportMode === 'update' ? targetCharId || undefined : undefined,
      mergeOptions: {
        preserveSessionState,
        inPlayerJournals,
      },
      targetTabId: bridgeStatus.activeTabId,
    });
    setExporting(false);
    setExportResult(res);

    if (res.ok && res.roll20CharId) {
      linkCharacter(sheet.id, {
        roll20CharId: res.roll20CharId,
        name: res.characterName ?? sheet.name,
      });
      setTargetCharId(res.roll20CharId);
      setExportMode('update');
      void loadCharacters();
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="w-full max-w-2xl max-h-[90vh] flex flex-col rounded-xl border border-border bg-surface shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-border">
          <div className="flex items-center gap-2.5 min-w-0">
            <Radio
              className={`w-5 h-5 shrink-0 ${
                hasRoll20Tab ? 'text-emerald-500' : 'text-accent'
              }`}
            />
            <div className="min-w-0">
              <h2 className="font-display text-lg font-bold truncate">
                Integração Roll20 — {sheet.name}
              </h2>
              <p className="text-[11px] text-muted">
                Compatível com a ficha oficial de Skyfall RPG (CapyCat Games)
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar"
            className="p-1.5 rounded text-muted hover:text-foreground cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Status Banner */}
        <div className="px-5 py-2.5 bg-surface-elevated border-b border-border flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2">
            <span
              className={`w-2.5 h-2.5 rounded-full ${
                hasRoll20Tab
                  ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.7)]'
                  : bridgeStatus.extensionDetected
                    ? 'bg-amber-500'
                    : 'bg-muted/50'
              }`}
            />
            {hasRoll20Tab ? (
              <span className="font-semibold text-foreground">
                Conectado ao Roll20
                {bridgeStatus.extensionVersion
                  ? ` (v${bridgeStatus.extensionVersion})`
                  : ''}
                {isGm ? ' · Modo Mestre (GM)' : ''}
              </span>
            ) : bridgeStatus.extensionDetected ? (
              <span className="text-amber-600 dark:text-amber-400 font-medium">
                Extensão ativa — abra uma mesa do Roll20 em outra aba
              </span>
            ) : (
              <span className="text-muted">
                Extensão não detectada (exportação JSON offline disponível)
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            {bridgeStatus.roll20Tabs.length > 1 && (
              <select
                value={bridgeStatus.activeTabId ?? ''}
                onChange={(e) =>
                  selectRoll20Tab(
                    e.target.value ? Number(e.target.value) : undefined
                  )
                }
                className="px-2 py-1 rounded border border-border bg-background text-xs text-foreground max-w-[190px]"
              >
                {bridgeStatus.roll20Tabs.map((t) => (
                  <option key={t.tabId} value={t.tabId}>
                    {t.title || `Mesa Roll20 #${t.tabId}`}
                  </option>
                ))}
              </select>
            )}
            <button
              type="button"
              onClick={() => {
                pingRoll20Extension();
                if (hasRoll20Tab) void loadCharacters();
              }}
              className="inline-flex items-center gap-1 px-2 py-1 rounded border border-border bg-surface text-muted hover:text-foreground cursor-pointer"
              title="Reverificar conexão com a extensão e abas do Roll20"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${loadingChars ? 'animate-spin' : ''}`}
              />
              Atualizar
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="px-5 pt-3 flex gap-2 border-b border-border bg-surface">
          <button
            type="button"
            onClick={() => setTab('bridge')}
            className={`px-3.5 py-2 text-xs font-bold border-b-2 transition cursor-pointer ${
              tab === 'bridge'
                ? 'border-primary dark:border-accent text-primary dark:text-accent'
                : 'border-transparent text-muted hover:text-foreground'
            }`}
          >
            Ponte ao Vivo & 3 Barras
          </button>
          <button
            type="button"
            onClick={() => setTab('export')}
            className={`px-3.5 py-2 text-xs font-bold border-b-2 transition cursor-pointer ${
              tab === 'export'
                ? 'border-primary dark:border-accent text-primary dark:text-accent'
                : 'border-transparent text-muted hover:text-foreground'
            }`}
          >
            Exportar Ficha (Mestre / Mobile)
          </button>
        </div>

        {/* Body */}
        <div className="p-5 overflow-y-auto space-y-5 flex-1">
          {tab === 'bridge' && (
            <>
              {/* Assistente rápido de conexão quando ainda não conectado */}
              {(!hasRoll20Tab || !enabled) && (
                <div className="rounded-lg border border-primary/40 dark:border-accent/45 bg-primary/8 dark:bg-accent/10 p-4 space-y-3 text-xs">
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1">
                      <h3 className="font-bold text-foreground flex items-center gap-1.5">
                        <Radio className="w-4 h-4 text-primary dark:text-accent shrink-0" />
                        {!bridgeStatus.extensionDetected
                          ? 'Conectar ao Roll20 em 3 passos'
                          : !hasRoll20Tab
                            ? 'Extensão pronta — abra sua mesa do Roll20'
                            : 'Ponte com o Roll20 está pausada'}
                      </h3>
                      <p className="text-[11px] text-muted leading-relaxed">
                        {!bridgeStatus.extensionDetected
                          ? 'Para rolar Dados 3D no chat e sincronizar PV, PE e Pontos de Sombra, instale a extensão gratuita FichaSkyfall Roll20 Bridge no seu navegador.'
                          : !hasRoll20Tab
                            ? 'A extensão já está ativa! Abra uma mesa no Roll20 em outra aba deste navegador para começar a jogar.'
                            : 'Sua mesa do Roll20 foi detectada. Clique abaixo para reativar o envio de rolagens e barras.'}
                      </p>
                    </div>
                  </div>

                  {!bridgeStatus.extensionDetected && (
                    <ol className="list-decimal list-inside space-y-1 text-[11px] text-foreground/90 pl-0.5">
                      <li>
                        Baixe a pasta <code>roll20-extension</code> no repositório do projeto.
                      </li>
                      <li>
                        Abra <code>chrome://extensions</code> (ou <code>edge://extensions</code>), ative o{' '}
                        <strong>Modo do desenvolvedor</strong> e clique em{' '}
                        <strong>Carregar sem compactação</strong> selecionando a pasta.
                      </li>
                      <li>
                        Recarregue esta página, abra sua mesa no Roll20 e clique em{' '}
                        <strong>Conectar / Verificar</strong>.
                      </li>
                    </ol>
                  )}

                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    {!bridgeStatus.extensionDetected && (
                      <a
                        href="https://github.com/Lanselmo1NerdDev/FichaSkyfall/tree/main/roll20-extension"
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-border bg-surface hover:border-primary dark:hover:border-accent text-xs font-semibold text-foreground"
                      >
                        <ExternalLink className="w-3.5 h-3.5 text-primary dark:text-accent" />
                        Baixar Extensão
                      </a>
                    )}

                    {!hasRoll20Tab && (
                      <a
                        href="https://app.roll20.net/campaigns/search"
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-border bg-surface hover:border-primary dark:hover:border-accent text-xs font-semibold text-foreground"
                      >
                        <ExternalLink className="w-3.5 h-3.5 text-primary dark:text-accent" />
                        Abrir Roll20
                      </a>
                    )}

                    <button
                      type="button"
                      disabled={checkingConnection}
                      onClick={handleCheckConnection}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md bg-primary hover:bg-primary/90 text-primary-foreground text-xs font-bold cursor-pointer disabled:opacity-50"
                    >
                      {checkingConnection ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Radio className="w-3.5 h-3.5" />
                      )}
                      {hasRoll20Tab && !enabled
                        ? 'Ativar Conexão Agora'
                        : 'Conectar / Verificar'}
                    </button>
                  </div>

                  {connectHint && (
                    <p className="text-[11px] text-amber-800 dark:text-amber-300 font-medium">
                      {connectHint}
                    </p>
                  )}
                </div>
              )}

              {/* Ativação & Modo de Rolagem */}
              <div className="rounded-lg border border-border bg-surface-elevated/60 p-4 space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h3 className="text-xs font-bold uppercase tracking-wider text-foreground">
                      Ponte de Rolagens no Chat
                    </h3>
                    <p className="text-[11px] text-muted">
                      Envia testes, ataques, dano, habilidades e magias nos Roll Templates oficiais da CapyCat.
                    </p>
                  </div>
                  <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer shrink-0">
                    <input
                      type="checkbox"
                      checked={enabled}
                      onChange={(e) => setEnabled(e.target.checked)}
                      className="accent-accent"
                    />
                    Ativar
                  </label>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() => setRollMode('native')}
                    className={`text-left rounded-lg border p-3 transition cursor-pointer ${
                      rollMode === 'native'
                        ? 'border-primary dark:border-accent bg-primary/10 dark:bg-accent/15'
                        : 'border-border bg-surface hover:border-border/80'
                    }`}
                  >
                    <p className="text-xs font-bold text-foreground flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-accent" />
                      Rolar no Roll20 (Dados 3D)
                    </p>
                    <p className="text-[11px] text-muted mt-1">
                      Padrão estilo Beyond20: envia a fórmula pronta para o Roll20 rolar os Dados 3D na mesa.
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setRollMode('mirror')}
                    className={`text-left rounded-lg border p-3 transition cursor-pointer ${
                      rollMode === 'mirror'
                        ? 'border-primary dark:border-accent bg-primary/10 dark:bg-accent/15'
                        : 'border-border bg-surface hover:border-border/80'
                    }`}
                  >
                    <p className="text-xs font-bold text-foreground flex items-center gap-1.5">
                      <Send className="w-3.5 h-3.5 text-accent" />
                      Espelhar Bandeja FichaSkyfall
                    </p>
                    <p className="text-[11px] text-muted mt-1">
                      Rola na bandeja local (Catarse e Ampliar somados) e espelha o cartão no chat do Roll20.
                    </p>
                  </button>
                </div>

                <div className="flex flex-wrap gap-4 pt-1 text-xs">
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={whisper}
                      onChange={(e) => setWhisper(e.target.checked)}
                      className="accent-accent"
                    />
                    <span>Sussurrar rolagens ao Mestre (`/w gm`)</span>
                  </label>
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={sendInitiativeToTracker}
                      onChange={(e) =>
                        setSendInitiativeToTracker(e.target.checked)
                      }
                      className="accent-accent"
                    />
                    <span>Enviar Iniciativa ao Turn Tracker (`&amp;&#123;tracker&#125;`)</span>
                  </label>
                </div>
              </div>

              {/* Sincronização das 3 Barras do Token */}
              <div className="rounded-lg border border-border bg-surface-elevated/60 p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <h3 className="text-xs font-bold uppercase tracking-wider text-foreground flex items-center gap-1.5">
                      <Heart className="w-3.5 h-3.5 text-danger" />
                      Sincronização das 3 Barras do Token
                    </h3>
                    <p className="text-[11px] text-muted">
                      Pontos temporários de PV e PE são somados automaticamente no atual (ex.: 12/10).
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={!hasRoll20Tab}
                    onClick={handleManualVitalsSync}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-border bg-surface hover:border-accent text-xs font-semibold disabled:opacity-40 cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5 text-accent" />
                    Sincronizar Agora
                  </button>
                </div>

                <div className="flex items-center justify-between gap-3 rounded-md border border-border/70 bg-surface px-3 py-2.5 text-xs">
                  <div>
                    <p className="font-semibold text-foreground">
                      Sincronização automática das barras
                    </p>
                    <p className="text-[11px] text-muted">
                      {allVitalsEnabled
                        ? 'PV, PE (com temporários), Sombra e Bidirecional ativos.'
                        : noVitalsEnabled
                          ? 'Sincronização automática das barras pausada.'
                          : `Personalizado (${enabledVitalsCount} de ${vitalsFlags.length} opções ativas).`}
                    </p>
                  </div>
                  <label className="inline-flex items-center gap-2 font-semibold cursor-pointer shrink-0">
                    <input
                      type="checkbox"
                      checked={allVitalsEnabled}
                      onChange={(e) => {
                        const checked = e.target.checked;
                        updateVitalsSettings({
                          syncHp: checked,
                          syncTempHp: checked,
                          syncEp: checked,
                          syncTempEp: checked,
                          syncShadow: checked,
                          bidirectional: checked,
                        });
                      }}
                      className="accent-accent"
                    />
                    {allVitalsEnabled ? 'Ativo' : noVitalsEnabled ? 'Inativo' : 'Ativar tudo'}
                  </label>
                </div>

                <div>
                  <button
                    type="button"
                    onClick={() => setShowAdvancedVitals((prev) => !prev)}
                    className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-md border border-border/70 bg-surface hover:border-accent/60 text-xs font-semibold text-foreground transition cursor-pointer"
                  >
                    <span className="inline-flex items-center gap-1.5">
                      <ChevronRight
                        className={`w-3.5 h-3.5 text-accent transition-transform ${
                          showAdvancedVitals ? 'rotate-90' : ''
                        }`}
                      />
                      Avançado
                    </span>
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full border border-border bg-surface-elevated text-muted">
                      {allVitalsEnabled
                        ? 'Padrão'
                        : noVitalsEnabled
                          ? 'Desativado'
                          : `${enabledVitalsCount}/${vitalsFlags.length} ativas`}
                    </span>
                  </button>

                  {showAdvancedVitals && (
                    <div className="mt-2 space-y-2">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                        <label className="flex items-center gap-2 p-2 rounded border border-border/70 bg-surface cursor-pointer">
                          <input
                            type="checkbox"
                            checked={vitalsSettings.syncHp}
                            onChange={(e) =>
                              updateVitalsSettings({ syncHp: e.target.checked })
                            }
                            className="accent-accent"
                          />
                          <span>
                            <strong className="text-foreground">Barra 1 — PV</strong>{' '}
                            <span className="text-muted">(`pvatuais`)</span>
                          </span>
                        </label>

                        <label className="flex items-center gap-2 p-2 rounded border border-border/70 bg-surface cursor-pointer">
                          <input
                            type="checkbox"
                            checked={vitalsSettings.syncTempHp}
                            onChange={(e) =>
                              updateVitalsSettings({ syncTempHp: e.target.checked })
                            }
                            className="accent-accent"
                          />
                          <span>
                            <strong className="text-foreground">PV Temporários</strong>{' '}
                            <span className="text-muted">(soma na Barra 1)</span>
                          </span>
                        </label>

                        <label className="flex items-center gap-2 p-2 rounded border border-border/70 bg-surface cursor-pointer">
                          <input
                            type="checkbox"
                            checked={vitalsSettings.syncEp}
                            onChange={(e) =>
                              updateVitalsSettings({ syncEp: e.target.checked })
                            }
                            className="accent-accent"
                          />
                          <span>
                            <strong className="text-foreground">Barra 2 — PE</strong>{' '}
                            <span className="text-muted">(`character_enfase_atual`)</span>
                          </span>
                        </label>

                        <label className="flex items-center gap-2 p-2 rounded border border-border/70 bg-surface cursor-pointer">
                          <input
                            type="checkbox"
                            checked={vitalsSettings.syncTempEp}
                            onChange={(e) =>
                              updateVitalsSettings({ syncTempEp: e.target.checked })
                            }
                            className="accent-accent"
                          />
                          <span>
                            <strong className="text-foreground">PE Temporários</strong>{' '}
                            <span className="text-muted">(soma na Barra 2)</span>
                          </span>
                        </label>

                        <label className="flex items-center gap-2 p-2 rounded border border-border/70 bg-surface cursor-pointer">
                          <input
                            type="checkbox"
                            checked={vitalsSettings.syncShadow}
                            onChange={(e) =>
                              updateVitalsSettings({ syncShadow: e.target.checked })
                            }
                            className="accent-accent"
                          />
                          <span>
                            <strong className="text-foreground">Barra 3 — Sombra</strong>{' '}
                            <span className="text-muted">(`pontos_de_sombra` + checkboxes)</span>
                          </span>
                        </label>

                        <label className="flex items-center gap-2 p-2 rounded border border-border/70 bg-surface cursor-pointer">
                          <input
                            type="checkbox"
                            checked={vitalsSettings.bidirectional}
                            onChange={(e) =>
                              updateVitalsSettings({ bidirectional: e.target.checked })
                            }
                            className="accent-accent"
                          />
                          <span>
                            <strong className="text-foreground">Bidirecional</strong>{' '}
                            <span className="text-muted">(Roll20 → FichaSkyfall)</span>
                          </span>
                        </label>
                      </div>

                      {!allVitalsEnabled && (
                        <button
                          type="button"
                          onClick={() =>
                            updateVitalsSettings({ ...DEFAULT_ROLL20_VITALS_SETTINGS })
                          }
                          className="text-[11px] font-semibold text-accent hover:underline cursor-pointer"
                        >
                          Restaurar padrão (ativar tudo)
                        </button>
                      )}
                    </div>
                  )}
                </div>

                {/* Vínculo explícito de personagem */}
                {hasRoll20Tab && (
                  <div className="pt-2 border-t border-border/60 flex flex-wrap items-center gap-2 text-xs">
                    <Link2 className="w-3.5 h-3.5 text-accent shrink-0" />
                    <span className="text-muted">Personagem vinculado:</span>
                    <select
                      value={linked?.roll20CharId ?? ''}
                      onChange={(e) => {
                        const chosen = characters.find(
                          (c) => c.id === e.target.value
                        );
                        if (chosen) {
                          linkCharacter(sheet.id, {
                            roll20CharId: chosen.id,
                            name: chosen.name,
                          });
                        } else {
                          unlinkCharacter(sheet.id);
                        }
                      }}
                      className="flex-1 min-w-[180px] px-2.5 py-1.5 rounded border border-border bg-background text-xs text-foreground"
                    >
                      <option value="">
                        Automático pelo nome ({sheet.name})
                      </option>
                      {characters.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                          {!c.canEdit ? ' (somente leitura)' : ''}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {vitalsFeedback && (
                  <div className="rounded-md border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-700 dark:text-emerald-300 flex items-center gap-1.5">
                    <Check className="w-3.5 h-3.5" />
                    {vitalsFeedback}
                  </div>
                )}

                {/* Guia rápido das 3 Barras */}
                <div className="rounded-md border border-border/70 bg-background/60 px-3 py-2.5 text-[11px] text-muted space-y-1">
                  <p className="font-bold text-foreground">
                    Configuração das 3 Barras do Token no Roll20:
                  </p>
                  <p>
                    • <strong>Barra 1 (PV):</strong> vincular ao atributo{' '}
                    <code className="text-accent">pvatuais</code> ·{' '}
                    <strong>Barra 2 (PE):</strong>{' '}
                    <code className="text-accent">character_enfase_atual</code> ·{' '}
                    <strong>Barra 3 (Sombra):</strong>{' '}
                    <code className="text-accent">pontos_de_sombra</code>
                  </p>
                </div>
              </div>
            </>
          )}

          {tab === 'export' && (
            <>
              <div className="rounded-lg border border-border bg-surface-elevated/60 p-4 space-y-3">
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-foreground">
                    Enviar Ficha Completa para a Ficha Oficial do Roll20
                  </h3>
                  <p className="text-xs text-muted mt-1 leading-relaxed">
                    Ideal para o Mestre exportar fichas de jogadores que jogam no
                    celular ou preferem usar apenas a aba do Roll20. Preenche
                    atributos, 6 proteções, 15 perícias + aptidões, ataques
                    prontos, habilidades, magias, inventário e as 3 barras do
                    token.
                  </p>
                </div>

                {/* Resumo do payload mapeado */}
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-center">
                  {[
                    ['Atributos', mappedPreview.attributes.length],
                    ['Ataques', mappedPreview.repeating.attacks.length],
                    ['Ações', mappedPreview.repeating.actions.length],
                    ['Magias', mappedPreview.repeating.spells.length],
                    ['Itens', mappedPreview.repeating.equipment.length],
                  ].map(([lbl, count]) => (
                    <div
                      key={String(lbl)}
                      className="rounded border border-border bg-surface px-2 py-2"
                    >
                      <div className="text-base font-display font-bold text-primary dark:text-accent">
                        {count}
                      </div>
                      <div className="text-[10px] uppercase tracking-wider text-muted font-semibold">
                        {lbl}
                      </div>
                    </div>
                  ))}
                </div>

                {mappedPreview.warnings.length > 0 && (
                  <div className="rounded-md border border-amber-500/40 bg-amber-500/10 p-3 space-y-1 text-[11px] text-amber-800 dark:text-amber-200">
                    <p className="font-bold flex items-center gap-1.5">
                      <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                      Avisos de compatibilidade com a ficha oficial:
                    </p>
                    {mappedPreview.warnings.map((w, i) => (
                      <p key={i}>• {w}</p>
                    ))}
                  </div>
                )}

                {/* Controles de envio direto pela extensão */}
                {hasRoll20Tab ? (
                  <div className="space-y-3 pt-2 border-t border-border/60">
                    <div className="flex flex-wrap gap-3 text-xs">
                      <label className="inline-flex items-center gap-2 cursor-pointer">
                        <input
                          type="radio"
                          name="r20-export-mode"
                          checked={exportMode === 'create'}
                          disabled={!isGm}
                          onChange={() => setExportMode('create')}
                          className="accent-accent"
                        />
                        <span className={!isGm ? 'text-muted' : 'font-semibold'}>
                          Criar novo personagem no Journal{' '}
                          {!isGm && '(apenas Mestre no Roll20)'}
                        </span>
                      </label>
                      <label className="inline-flex items-center gap-2 cursor-pointer">
                        <input
                          type="radio"
                          name="r20-export-mode"
                          checked={exportMode === 'update'}
                          onChange={() => setExportMode('update')}
                          className="accent-accent"
                        />
                        <span className="font-semibold">
                          Atualizar personagem existente
                        </span>
                      </label>
                    </div>

                    {exportMode === 'update' && (
                      <div className="space-y-2">
                        <select
                          value={targetCharId}
                          onChange={(e) => setTargetCharId(e.target.value)}
                          className="w-full px-3 py-2 rounded-md border border-border bg-background text-xs text-foreground"
                        >
                          <option value="">
                            Selecione um personagem da mesa do Roll20...
                          </option>
                          {characters
                            .filter((c) => c.canEdit)
                            .map((c) => (
                              <option key={c.id} value={c.id}>
                                {c.name}
                              </option>
                            ))}
                        </select>

                        <label className="flex items-start gap-2 text-xs cursor-pointer">
                          <input
                            type="checkbox"
                            checked={preserveSessionState}
                            onChange={(e) =>
                              setPreserveSessionState(e.target.checked)
                            }
                            className="mt-0.5 accent-accent"
                          />
                          <span>
                            <strong className="text-foreground block">
                              Merge Seguro (preservar estado de sessão)
                            </strong>
                            <span className="text-muted">
                              Mantém PV/PE atuais, Pontos de Sombra, Catarse e
                              moedas já alterados durante a partida no Roll20.
                            </span>
                          </span>
                        </label>
                      </div>
                    )}

                    {exportMode === 'create' && (
                      <label className="flex items-center gap-2 text-xs cursor-pointer">
                        <input
                          type="checkbox"
                          checked={inPlayerJournals === 'all'}
                          onChange={(e) =>
                            setInPlayerJournals(
                              e.target.checked ? 'all' : 'none'
                            )
                          }
                          className="accent-accent"
                        />
                        <span>
                          Visível no Journal de todos os jogadores da mesa
                        </span>
                      </label>
                    )}

                    {charsError && (
                      <p className="text-xs text-danger">{charsError}</p>
                    )}

                    {exportResult && (
                      <div
                        className={`rounded-md border p-3 text-xs ${
                          exportResult.ok
                            ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                            : 'border-danger/50 bg-danger/10 text-danger'
                        }`}
                      >
                        {exportResult.ok ? (
                          <span className="flex items-center gap-1.5 font-semibold">
                            <Check className="w-4 h-4 shrink-0" />
                            Ficha{' '}
                            {exportResult.action === 'created'
                              ? 'criada'
                              : 'atualizada'}{' '}
                            no Roll20 com sucesso! (
                            {exportResult.characterName ?? sheet.name})
                          </span>
                        ) : (
                          <span>
                            {exportResult.error ??
                              'Erro ao exportar ficha para o Roll20.'}
                          </span>
                        )}
                      </div>
                    )}

                    <button
                      type="button"
                      disabled={
                        exporting ||
                        (exportMode === 'update' && !targetCharId) ||
                        (exportMode === 'create' && !isGm)
                      }
                      onClick={() => void handleExportToRoll20()}
                      className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-md bg-primary hover:bg-primary/90 text-primary-foreground text-xs font-bold cursor-pointer disabled:opacity-45"
                    >
                      {exporting ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          Enviando ficha para o Roll20...
                        </>
                      ) : (
                        <>
                          <Upload className="w-4 h-4" />
                          {exportMode === 'create'
                            ? 'Criar Personagem Oficial no Roll20'
                            : 'Sincronizar Ficha Selecionada no Roll20'}
                        </>
                      )}
                    </button>
                  </div>
                ) : (
                  <p className="text-xs text-muted pt-2 border-t border-border/60">
                    Para enviar direto ao Journal do Roll20 em 1 clique, ative a
                    extensão <strong>FichaSkyfall Roll20 Bridge</strong> e abra
                    sua mesa do Roll20 em outra aba. Você também pode baixar o
                    JSON abaixo agora mesmo:
                  </p>
                )}
              </div>

              {/* Fallback JSON offline */}
              <div className="flex items-center justify-between gap-3 rounded-lg border border-border bg-surface p-3.5">
                <div className="text-xs">
                  <strong className="text-foreground block">
                    Exportar JSON Compatível (`.roll20.skyfall.json`)
                  </strong>
                  <span className="text-muted">
                    Backup completo no esquema da ficha oficial CapyCat para
                    compartilhar com o Mestre.
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => downloadSheetRoll20Json(sheet)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md border border-border bg-surface-elevated hover:border-accent text-xs font-semibold cursor-pointer shrink-0"
                >
                  <Download className="w-3.5 h-3.5 text-accent" />
                  Baixar JSON
                </button>
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-3 bg-surface-elevated border-t border-border flex items-center justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-md border border-border text-xs font-semibold text-muted hover:text-foreground cursor-pointer"
          >
            Fechar
          </button>
        </div>
      </div>
    </div>
  );
}
