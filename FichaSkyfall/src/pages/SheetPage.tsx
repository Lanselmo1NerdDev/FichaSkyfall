import { useEffect, useRef, useState } from 'react';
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
  Palette,
  Radio,
  Settings,
  Sparkles,
  Undo2,
} from 'lucide-react';
import type { CustomEffectTemplate, SkyfallSheet } from '@/types';
import {
  activateEffectOnSheet,
  applySpecEffectToTargetSheet,
  buildActiveEffectFromSpec,
  buildEffectSpecFromCustomTemplate,
  clearAllActiveEffects,
  consumeBonusDamageOnSheet,
  dataRegistry,
  deactivateEffectOnSheet,
  deactivateEffectsByIdsOnSheet,
  getSheetColorScheme,
  getUnlockedAreaShapeChoices,
  isValidSheetColorScheme,
  resolveActivationOptions,
  resolveCombinedRollForSheet,
  resolveInstantAttackForSheet,
  spendActivationCostOnSheet,
  type CatalogActiveEffectSpec,
  type ResolvedActivationOption,
  type RollQueryContext,
  type SecondaryWeaponCandidate,
  type SheetColorSchemeId,
} from '@/data';
import {
  applyEffectToCloudCampaignSheet,
  fetchCampaignAllyTargets,
  fetchCloudSheetById,
  isSupabaseConfigured,
  rulesApi,
  upsertCloudSheet,
  type CampaignAllyTarget,
} from '@/services';
import {
  pingRoll20Extension,
  sendAbilityCardToRoll20,
  sendSpellCardToRoll20,
  subscribeToRoll20Vitals,
  syncSheetVitalsToRoll20,
} from '@/roll20';
import { useAuthStore } from '@/store/useAuthStore';
import { useDiceStore } from '@/store/useDiceStore';
import { useRoll20Store } from '@/store/useRoll20Store';
import { useSheetsStore } from '@/store/useSheetsStore';
import { AttributesProtectionsGrid } from '@/components/sheet/AttributesProtectionsGrid';
import { VitalsAndTrackers } from '@/components/sheet/VitalsAndTrackers';
import { SheetTabs } from '@/components/sheet/SheetTabs';
import { ActiveEffectsModal } from '@/components/sheet/ActiveEffectsModal';
import {
  ActivationOptionsModal,
  type ActivationTargetChoice,
} from '@/components/sheet/ActivationOptionsModal';
import { RestModal } from '@/components/sheet/RestModal';
import { EditOverridesDrawer } from '@/components/sheet/EditOverridesDrawer';
import { PdfExportModal } from '@/components/sheet/PdfExportModal';
import { Roll20Modal } from '@/components/sheet/Roll20Modal';
import { SheetColorSchemeModal } from '@/components/sheet/SheetColorSchemeModal';
import {
  ShadowConsumptionOverlay,
  clampShadowSpentLevel,
} from '@/components/sheet/ShadowConsumptionOverlay';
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
  const { roll, advantageMode } = useDiceStore();
  const {
    listSheets,
    getSheet,
    saveSheet,
    setSheetColorScheme,
    setActiveSheetId,
    cloudSyncedIds,
    syncSheetToCloud,
    engineError,
  } = useSheetsStore();

  const [showRest, setShowRest] = useState(false);
  const [showEdit, setShowEdit] = useState(false);
  const [showLevelUp, setShowLevelUp] = useState(false);
  const [showExportPdf, setShowExportPdf] = useState(false);
  const [showRoll20, setShowRoll20] = useState(false);
  const [showColorScheme, setShowColorScheme] = useState(false);
  const [showSettingsMenu, setShowSettingsMenu] = useState(false);
  const settingsMenuRef = useRef<HTMLDivElement | null>(null);
  const effectToastTimerRef = useRef<number | null>(null);
  const {
    enabled: roll20Enabled,
    whisper: roll20Whisper,
    vitalsSettings: roll20VitalsSettings,
    linkedCharacters: roll20LinkedChars,
    bridgeStatus: roll20Status,
    initBridge: initRoll20Bridge,
    setEnabled: setRoll20Enabled,
    markVitalsSynced,
  } = useRoll20Store();
  const suppressRoll20SyncUntilRef = useRef(0);
  const lastVitalsSignatureRef = useRef<string>('');
  const [activeEffectsModalTab, setActiveEffectsModalTab] = useState<
    'active' | 'add' | 'custom' | null
  >(null);
  const [pendingActivation, setPendingActivation] = useState<{
    spec: CatalogActiveEffectSpec;
    options: ResolvedActivationOption[];
    spendEp: boolean;
  } | null>(null);
  const [cloudCampaignAllies, setCloudCampaignAllies] = useState<
    CampaignAllyTarget[]
  >([]);
  const [loadingCampaignAllies, setLoadingCampaignAllies] = useState(false);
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

  // Carrega colegas de campanha na nuvem sempre que a ficha estiver vinculada a uma campanha
  const activeCampaignId = sheet?.campaignId;
  useEffect(() => {
    if (!activeCampaignId || !user || !isSupabaseConfigured()) {
      setCloudCampaignAllies([]);
      setLoadingCampaignAllies(false);
      return;
    }
    let active = true;
    setLoadingCampaignAllies(true);
    fetchCampaignAllyTargets(activeCampaignId)
      .then((list) => {
        if (active) setCloudCampaignAllies(list);
      })
      .catch(() => {
        if (active) setCloudCampaignAllies([]);
      })
      .finally(() => {
        if (active) setLoadingCampaignAllies(false);
      });
    return () => {
      active = false;
    };
  }, [activeCampaignId, user, pendingActivation?.spec.sourceId]);

  const campaignAllies: CampaignAllyTarget[] = (() => {
    if (!sheet?.campaignId) return [];
    const map = new Map<string, CampaignAllyTarget>();
    for (const cloudAlly of cloudCampaignAllies) {
      if (cloudAlly.sheetId === sheet.id) continue;
      map.set(cloudAlly.sheetId, cloudAlly);
    }
    for (const loc of listSheets()) {
      if (loc.id === sheet.id || loc.campaignId !== sheet.campaignId) continue;
      const locLegacy = dataRegistry.getLegacyById(loc.legacyId)?.name ?? '—';
      const locClasses = (
        Object.entries(loc.computed.classLevelsMap) as Array<[string, number]>
      )
        .filter(([, lvl]) => lvl > 0)
        .map(([cid, lvl]) => `${cid.charAt(0).toUpperCase() + cid.slice(1)} ${lvl}`)
        .join(' / ');
      map.set(loc.id, {
        sheetId: loc.id,
        name: loc.name,
        level: loc.level,
        legacyName: locLegacy,
        classLabel: locClasses || '—',
        playerName: loc.playerName,
        hpCurrent: loc.session.currentHp,
        hpMax: loc.computed.maxHp,
        activeConditionIds: [...(loc.session.activeConditionIds ?? [])],
        source: 'local',
      });
    }
    return Array.from(map.values()).sort((a, b) =>
      a.name.localeCompare(b.name, 'pt-BR')
    );
  })();
  const activeColorScheme: SheetColorSchemeId = isValidSheetColorScheme(
    sheet?.colorScheme
  )
    ? sheet.colorScheme
    : 'default';
  const activeColorSchemeMeta = getSheetColorScheme(activeColorScheme);
  const shadowSpentLevel = clampShadowSpentLevel(sheet?.session.shadowPointsSpent);

  // Aplica a paleta escolhida na página inteira (navbar, fundo, rolador de dados e modais)
  // enquanto esta ficha estiver aberta, e restaura automaticamente as cores padrão ao sair da ficha.
  useEffect(() => {
    if (typeof document === 'undefined') return;
    if (activeColorScheme === 'default') {
      document.documentElement.removeAttribute('data-sheet-palette');
    } else {
      document.documentElement.setAttribute(
        'data-sheet-palette',
        activeColorScheme
      );
    }
    return () => {
      document.documentElement.removeAttribute('data-sheet-palette');
    };
  }, [activeColorScheme]);

  // Aplica o consumo progressivo da Sombra na página inteira (1..5 pontos gastos),
  // independente da paleta da ficha ou do modo claro/escuro, restaurando ao sair da ficha.
  useEffect(() => {
    if (typeof document === 'undefined') return;
    if (shadowSpentLevel <= 0) {
      document.documentElement.removeAttribute('data-shadow-level');
    } else {
      document.documentElement.setAttribute(
        'data-shadow-level',
        String(shadowSpentLevel)
      );
    }
    return () => {
      document.documentElement.removeAttribute('data-shadow-level');
    };
  }, [shadowSpentLevel]);
  const isRoll20Connected =
    roll20Enabled &&
    roll20Status.extensionDetected &&
    roll20Status.roll20Tabs.length > 0;

  useEffect(() => {
    initRoll20Bridge();
    return () => {
      if (effectToastTimerRef.current !== null) {
        window.clearTimeout(effectToastTimerRef.current);
      }
    };
  }, [initRoll20Bridge]);

  useEffect(() => {
    if (!showSettingsMenu) return;
    const handleOutsideClick = (event: MouseEvent) => {
      if (
        settingsMenuRef.current &&
        !settingsMenuRef.current.contains(event.target as Node)
      ) {
        setShowSettingsMenu(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setShowSettingsMenu(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [showSettingsMenu]);

  // Sincronização automática das 3 Barras (PV+Temp, PE+Temp, Sombra) FichaSkyfall -> Roll20
  useEffect(() => {
    if (!sheet || !isRoll20Connected) return;
    const anyVitalEnabled =
      roll20VitalsSettings.syncHp ||
      roll20VitalsSettings.syncTempHp ||
      roll20VitalsSettings.syncEp ||
      roll20VitalsSettings.syncTempEp ||
      roll20VitalsSettings.syncShadow;
    if (!anyVitalEnabled) return;

    const signature = [
      sheet.id,
      sheet.session.currentHp,
      sheet.computed.maxHp,
      sheet.session.tempHp,
      sheet.session.currentEp,
      sheet.computed.maxEp,
      sheet.session.tempEp,
      sheet.session.shadowPointsSpent,
    ].join(':');

    if (signature === lastVitalsSignatureRef.current) return;
    if (Date.now() < suppressRoll20SyncUntilRef.current) {
      lastVitalsSignatureRef.current = signature;
      return;
    }

    const timer = window.setTimeout(() => {
      lastVitalsSignatureRef.current = signature;
      syncSheetVitalsToRoll20(sheet, {
        roll20CharId: roll20LinkedChars[sheet.id]?.roll20CharId,
        vitalsSettings: roll20VitalsSettings,
        targetTabId: roll20Status.activeTabId,
      });
      markVitalsSynced();
    }, 250);

    return () => window.clearTimeout(timer);
  }, [
    sheet,
    isRoll20Connected,
    roll20VitalsSettings,
    roll20LinkedChars,
    roll20Status.activeTabId,
    markVitalsSynced,
  ]);

  // Sincronização bidirecional opcional (Roll20 -> FichaSkyfall) com proteção anti-loop
  useEffect(() => {
    if (!sheet || !isRoll20Connected || !roll20VitalsSettings.bidirectional) {
      return;
    }
    const linked = roll20LinkedChars[sheet.id];
    const targetName = sheet.name.trim().toLowerCase();

    return subscribeToRoll20Vitals((evt) => {
      const idMatches = linked && evt.roll20CharId === linked.roll20CharId;
      const nameMatches = evt.characterName.trim().toLowerCase() === targetName;
      if (!idMatches && !nameMatches) return;

      const patch: Partial<SkyfallSheet['session']> = {};
      if (
        typeof evt.vitals.currentHp === 'number' &&
        evt.vitals.currentHp !== sheet.session.currentHp
      ) {
        patch.currentHp = Math.max(0, evt.vitals.currentHp);
      }
      if (
        typeof evt.vitals.tempHp === 'number' &&
        evt.vitals.tempHp !== sheet.session.tempHp
      ) {
        patch.tempHp = Math.max(0, evt.vitals.tempHp);
      }
      if (
        typeof evt.vitals.currentEp === 'number' &&
        evt.vitals.currentEp !== sheet.session.currentEp
      ) {
        patch.currentEp = Math.max(0, evt.vitals.currentEp);
      }
      if (
        typeof evt.vitals.tempEp === 'number' &&
        evt.vitals.tempEp !== sheet.session.tempEp
      ) {
        patch.tempEp = Math.max(0, evt.vitals.tempEp);
      }
      if (
        typeof evt.vitals.shadowPointsSpent === 'number' &&
        evt.vitals.shadowPointsSpent !== sheet.session.shadowPointsSpent
      ) {
        patch.shadowPointsSpent = Math.max(
          0,
          Math.min(5, evt.vitals.shadowPointsSpent)
        );
      }

      if (Object.keys(patch).length === 0) return;
      suppressRoll20SyncUntilRef.current = Date.now() + 900;
      void handlePersist({
        ...sheet,
        session: { ...sheet.session, ...patch },
      });
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    sheet,
    isRoll20Connected,
    roll20VitalsSettings.bidirectional,
    roll20LinkedChars,
  ]);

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
    if (effectToastTimerRef.current !== null) {
      window.clearTimeout(effectToastTimerRef.current);
    }
    effectToastTimerRef.current = window.setTimeout(() => {
      effectToastTimerRef.current = null;
      setEffectToast((prev) => (prev === message ? null : prev));
    }, 3000);
  };

  const rollHealFormula = async (
    label: string,
    formula: string
  ): Promise<number> => {
    const match = formula.replace(/\s+/g, '').match(/^(\d+)d(\d+)([+-]\d+)?$/i);
    if (!match) return 0;
    const diceCount = Math.max(1, Number.parseInt(match[1]!, 10));
    const diceSides = Math.max(2, Number.parseInt(match[2]!, 10));
    const modifier = match[3] ? Number.parseInt(match[3], 10) : 0;
    try {
      const res = await roll({
        label: `${label} (Cura ${formula})`,
        kind: 'custom',
        diceCount,
        diceSides,
        modifier,
      });
      return Math.max(0, res.total);
    } catch {
      let sum = modifier;
      for (let i = 0; i < diceCount; i += 1) {
        sum += Math.floor(Math.random() * diceSides) + 1;
      }
      return Math.max(0, sum);
    }
  };

  const sendCardToRoll20IfConnected = (spec: CatalogActiveEffectSpec) => {
    if (!isRoll20Connected || !spec.sourceId) return;
    if (spec.sourceKind === 'spell') {
      const spellDef = dataRegistry.getSpellById(spec.sourceId);
      if (spellDef) {
        sendSpellCardToRoll20(sheet.id, sheet.name, spellDef, {
          whisper: roll20Whisper,
          targetTabId: roll20Status.activeTabId,
        });
      }
    } else {
      const matchedAbility = sheet.customAbilities.find(
        (a) => a.id === spec.sourceId
      );
      if (matchedAbility) {
        sendAbilityCardToRoll20(sheet.id, sheet.name, matchedAbility, {
          whisper: roll20Whisper,
          targetTabId: roll20Status.activeTabId,
        });
      }
    }
  };

  const applyTargetedActivation = async (
    spec: CatalogActiveEffectSpec,
    target: ActivationTargetChoice,
    options?: { spendEp?: boolean }
  ): Promise<void> => {
    const spent = spendActivationCostOnSheet(sheet, spec, options);
    if (!spent.ok) {
      setActionError(spent.error ?? 'Não foi possível ativar a habilidade.');
      return;
    }

    setActionError(null);
    let rolledHealAmount: number | undefined;
    if (spec.healDiceFormula) {
      const targetSuffix =
        target.kind === 'ally'
          ? ` → ${target.ally.name}`
          : target.kind === 'self'
            ? ` → ${sheet.name}`
            : '';
      rolledHealAmount = await rollHealFormula(
        `${spec.name}${targetSuffix}`,
        spec.healDiceFormula
      );
    }

    sendCardToRoll20IfConnected(spec);

    if (target.kind === 'self') {
      const applied = applySpecEffectToTargetSheet(spent.sheet, spec, {
        casterSheet: spent.sheet,
        epCostPaid: spent.epSpent,
        rolledHealAmount,
      });
      await handlePersist(applied.sheet);

      const parts: string[] = [];
      if (spent.epSpent > 0) parts.push(`-${spent.epSpent} PE`);
      if (applied.instantSummary) parts.push(applied.instantSummary);
      const suffix = parts.length > 0 ? ` (${parts.join(' · ')})` : '';
      showEffectNotification(
        applied.addedEffect
          ? `✨ ${spec.name} ativado em ${sheet.name}${suffix}`
          : `✨ ${spec.name} aplicado em ${sheet.name}${suffix}`
      );
      return;
    }

    // Alvo externo ou aliado: salva apenas o gasto de PE do conjurador (não altera PV/condições/efeitos dele)
    await handlePersist(spent.sheet);

    if (target.kind === 'external') {
      const parts: string[] = [];
      if (spent.epSpent > 0) parts.push(`-${spent.epSpent} PE`);
      if (typeof rolledHealAmount === 'number' && rolledHealAmount > 0) {
        parts.push(`Cura rolada: ${rolledHealAmount} PV`);
      }
      const suffix = parts.length > 0 ? ` (${parts.join(' · ')})` : '';
      showEffectNotification(`✨ ${spec.name} usado em outro alvo${suffix}`);
      return;
    }

    // Alvo aliado da campanha: aplica na ficha local (se existir) e/ou na nuvem
    const ally = target.ally;
    const localAlly = getSheet(ally.sheetId);
    const parts: string[] = [];
    if (spent.epSpent > 0) parts.push(`-${spent.epSpent} PE`);

    try {
      if (localAlly) {
        const appliedAlly = applySpecEffectToTargetSheet(localAlly, spec, {
          casterSheet: spent.sheet,
          epCostPaid: 0,
          rolledHealAmount,
          casterName: sheet.name,
        });
        const savedAlly = await saveSheet(appliedAlly.sheet);
        if (user && isSupabaseConfigured() && (savedAlly.campaignId || cloudSyncedIds[savedAlly.id])) {
          void syncSheetToCloud(savedAlly.id).catch(() => {});
        }
        if (appliedAlly.instantSummary) parts.push(appliedAlly.instantSummary);
      } else if (sheet.campaignId && user && isSupabaseConfigured()) {
        const addedEffect = spec.instantOnly
          ? undefined
          : buildActiveEffectFromSpec(spent.sheet, spec, 0, sheet.name);
        let tempHp = spec.tempHpGranted ?? 0;
        if (spec.tempHpFromClassLevel) {
          const classLvl =
            spent.sheet.computed.classLevelsMap[spec.tempHpFromClassLevel] ??
            spent.sheet.level;
          tempHp = Math.max(tempHp, classLvl);
        }
        const tempEp = spec.tempEpFromProficiency
          ? spent.sheet.computed.proficiencyBonus
          : 0;

        await applyEffectToCloudCampaignSheet({
          campaignId: sheet.campaignId,
          targetSheetId: ally.sheetId,
          effect: addedEffect,
          healHp: rolledHealAmount ?? 0,
          tempHp,
          tempEp,
          removeConditionIds: spec.removeConditionIds ?? [],
        });

        if (typeof rolledHealAmount === 'number' && rolledHealAmount > 0) {
          parts.push(`+${rolledHealAmount} PV curados`);
        }
        if (spec.removeConditionIds && spec.removeConditionIds.length > 0) {
          const removedSet = new Set(spec.removeConditionIds);
          const matchedNames = ally.activeConditionIds
            .filter((cid) => removedSet.has(cid))
            .map((cid) => dataRegistry.getConditionById(cid)?.name ?? cid);
          if (matchedNames.length > 0) {
            parts.push(`${matchedNames.join(', ')} removido`);
          }
        }
        if (tempHp > 0) parts.push(`+${tempHp} PV temp`);
        if (tempEp > 0) parts.push(`+${tempEp} PE temp`);

        // Atualiza cache local dos aliados da campanha
        setCloudCampaignAllies((prev) =>
          prev.map((a) => {
            if (a.sheetId !== ally.sheetId) return a;
            const rmSet = new Set(spec.removeConditionIds ?? []);
            const nextHp =
              rolledHealAmount && rolledHealAmount > 0
                ? a.hpMax > 0
                  ? Math.min(a.hpMax, a.hpCurrent + rolledHealAmount)
                  : a.hpCurrent + rolledHealAmount
                : a.hpCurrent;
            return {
              ...a,
              hpCurrent: nextHp,
              activeConditionIds: a.activeConditionIds.filter(
                (cid) => !rmSet.has(cid)
              ),
            };
          })
        );
      }

      const suffix = parts.length > 0 ? ` (${parts.join(' · ')})` : '';
      showEffectNotification(`✨ ${spec.name} aplicado em ${ally.name}${suffix}`);
    } catch (err) {
      setActionError(
        err instanceof Error
          ? `PE gasto, mas não foi possível atualizar a ficha de ${ally.name}: ${err.message}`
          : `PE gasto, mas não foi possível atualizar a ficha de ${ally.name}.`
      );
    }
  };

  const executeInstantAttackSpec = (
    spec: CatalogActiveEffectSpec,
    options?: { spendEp?: boolean }
  ): { ok: boolean; error?: string } => {
    const resolved = resolveInstantAttackForSheet(sheet, spec);
    if (!resolved) return { ok: false, error: 'Ataque inválido.' };

    const spent = spendActivationCostOnSheet(sheet, spec, options);
    if (!spent.ok) {
      setActionError(spent.error ?? 'Não foi possível ativar a habilidade.');
      return { ok: false, error: spent.error };
    }

    setActionError(null);
    const isSpellAttack = resolved.kind === 'spell';
    const atkQuery: RollQueryContext = {
      kind: 'attack',
      attribute: resolved.attribute,
      isSpellAttack,
      isWeaponAttack: !isSpellAttack,
      ...(!isSpellAttack ? { isMelee: true, isRanged: false } : {}),
    };
    const combined = resolveCombinedRollForSheet(spent.sheet, atkQuery, advantageMode);

    let nextSheet = spent.sheet;
    if (combined.consumedEffectIds.length > 0) {
      nextSheet = deactivateEffectsByIdsOnSheet(nextSheet, combined.consumedEffectIds);
    }
    if (combined.consumedBonusDamageEffectIds.length > 0) {
      nextSheet = consumeBonusDamageOnSheet(
        nextSheet,
        combined.consumedBonusDamageEffectIds
      );
    }

    void handlePersist(nextSheet);
    sendCardToRoll20IfConnected(spec);

    const innateExtraDamage = (resolved.extraDamageDice ?? []).map((d) => ({
      formula: d.formula,
      label: d.damageType ? `${d.sourceName} (${d.damageType})` : d.sourceName,
    }));
    const extraDamageDice = isSpellAttack
      ? [...innateExtraDamage, ...combined.spellExtraDamageDice]
      : innateExtraDamage;
    const rollLabel = resolved.damageType
      ? `${spec.name} (${resolved.damageType})`
      : spec.name;

    void roll({
      label: rollLabel,
      kind: 'attack',
      modifier: resolved.attackBonus,
      attributeUsed: resolved.attribute,
      ...(typeof resolved.amplifyThreshold === 'number'
        ? { amplifyThreshold: resolved.amplifyThreshold }
        : {}),
      ...(resolved.amplifyBonusDice
        ? { amplifyDamageFormula: resolved.amplifyBonusDice }
        : {}),
      ...(resolved.damageFormula ? { damageDiceFormula: resolved.damageFormula } : {}),
      ...(resolved.damageType ? { damageType: resolved.damageType } : {}),
      advantage: combined.advantage,
      ...(combined.extraAdvantageDice > 0
        ? { extraAdvantageDice: combined.extraAdvantageDice }
        : {}),
      ...(combined.bonusDice.length > 0 ? { bonusDice: combined.bonusDice } : {}),
      ...(extraDamageDice.length > 0 ? { extraDamageDice } : {}),
      ...(combined.appliedEffectLabels.length > 0
        ? { appliedEffectLabels: combined.appliedEffectLabels }
        : {}),
    });

    const epSuffix = spent.epSpent > 0 ? ` (-${spent.epSpent} PE)` : '';
    showEffectNotification(`✨ ${rollLabel} rolado${epSuffix}`);
    return { ok: true };
  };

  const executeActivateSpec = (
    spec: CatalogActiveEffectSpec,
    options?: { spendEp?: boolean },
    target: ActivationTargetChoice = { kind: 'self' }
  ): { ok: boolean; error?: string } => {
    if (spec.instantAttack && target.kind === 'self') {
      return executeInstantAttackSpec(spec, options);
    }

    // Caminho síncrono rápido para efeitos próprios sem rolagem de cura
    if (target.kind === 'self' && !spec.healDiceFormula) {
      const res = activateEffectOnSheet(sheet, spec, options);
      if (!res.ok) {
        setActionError(res.error ?? 'Não foi possível ativar a habilidade.');
        return { ok: false, error: res.error };
      }
      setActionError(null);
      void handlePersist(res.sheet);
      sendCardToRoll20IfConnected(spec);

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
    }

    const previewSpend = spendActivationCostOnSheet(sheet, spec, options);
    if (!previewSpend.ok) {
      setActionError(previewSpend.error ?? 'Não foi possível ativar a habilidade.');
      return { ok: false, error: previewSpend.error };
    }

    void applyTargetedActivation(spec, target, options);
    return { ok: true };
  };

  const executeSecondaryWeaponAttack = (
    spec: CatalogActiveEffectSpec,
    weapon: SecondaryWeaponCandidate,
    options?: { spendEp?: boolean }
  ): { ok: boolean; error?: string } => {
    const spent = spendActivationCostOnSheet(sheet, spec, options);
    if (!spent.ok) {
      setActionError(spent.error ?? 'Não foi possível ativar a habilidade.');
      return { ok: false, error: spent.error };
    }

    setActionError(null);
    const { attack, secondaryDamageFormula } = weapon;
    const isRanged = Boolean(attack.isRanged);
    const atkQuery: RollQueryContext = {
      kind: 'attack',
      attribute: attack.attackAttribute,
      isWeaponAttack: true,
      isMelee: !isRanged,
      isRanged,
    };
    const combined = resolveCombinedRollForSheet(spent.sheet, atkQuery, advantageMode);

    let nextSheet = spent.sheet;
    if (combined.consumedEffectIds.length > 0) {
      nextSheet = deactivateEffectsByIdsOnSheet(nextSheet, combined.consumedEffectIds);
    }
    if (combined.consumedBonusDamageEffectIds.length > 0) {
      nextSheet = consumeBonusDamageOnSheet(
        nextSheet,
        combined.consumedBonusDamageEffectIds
      );
    }

    void handlePersist(nextSheet);
    sendCardToRoll20IfConnected(spec);

    const amplifyMatch = attack.amplifyNote?.match(
      /Ampliar (\d+)\+(?:\s*\(\+?([^)]+)\))?/i
    );
    const amplifyThreshold =
      attack.amplifyThreshold ??
      (amplifyMatch?.[1] ? Number(amplifyMatch[1]) : undefined);
    const amplifyBonusDice =
      attack.amplifyBonusDice ?? amplifyMatch?.[2]?.trim();
    const extraDmgSpecs = (attack.extraDamageDice ?? []).map((d) => ({
      formula: d.formula,
      label: d.damageType ? `${d.sourceName} (${d.damageType})` : d.sourceName,
    }));

    void roll({
      label: `${spec.name} (Arma Secundária): ${attack.name}`,
      kind: 'attack',
      modifier: attack.attackBonus,
      attributeUsed: attack.attackAttribute,
      amplifyThreshold,
      damageDiceFormula: secondaryDamageFormula,
      damageType: attack.damageType,
      amplifyDamageFormula: amplifyBonusDice,
      advantage: combined.advantage,
      ...(combined.extraAdvantageDice > 0
        ? { extraAdvantageDice: combined.extraAdvantageDice }
        : {}),
      ...(combined.bonusDice.length > 0 ? { bonusDice: combined.bonusDice } : {}),
      ...(extraDmgSpecs.length > 0 ? { extraDamageDice: extraDmgSpecs } : {}),
      ...(combined.appliedEffectLabels.length > 0
        ? { appliedEffectLabels: combined.appliedEffectLabels }
        : {}),
    });

    const epSuffix = spent.epSpent > 0 ? ` (-${spent.epSpent} PE)` : '';
    showEffectNotification(
      `✨ ${spec.name}: ataque secundário com ${attack.name}${epSuffix}`
    );
    return { ok: true };
  };

  const handleActivateSpec = (
    spec: CatalogActiveEffectSpec,
    options?: { spendEp?: boolean }
  ): { ok: boolean; error?: string; pendingSelection?: boolean } => {
    const spendEp = options?.spendEp !== false;
    const activationOptions = resolveActivationOptions(sheet, spec, { spendEp });

    if (
      activationOptions.length > 1 ||
      spec.targetMode === 'choose_target' ||
      Boolean(spec.secondaryWeaponAttackMode) ||
      getUnlockedAreaShapeChoices(sheet, spec).length > 1
    ) {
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

  const handleConsumeEffects = (effectIds: string[]) => {
    if (effectIds.length === 0) return;
    const consumedNames = (sheet.session.activeEffects ?? [])
      .filter((e) => effectIds.includes(e.id))
      .map((e) => e.name);
    const next = deactivateEffectsByIdsOnSheet(sheet, effectIds);
    void handlePersist(next);
    if (consumedNames.length > 0) {
      showEffectNotification(
        `✨ Efeito consumido na rolagem: ${consumedNames.join(', ')}`
      );
    }
  };

  const handleConsumeBonusDamage = (effectIds: string[]) => {
    if (effectIds.length === 0) return;
    const consumedNames = (sheet.session.activeEffects ?? [])
      .filter((e) => effectIds.includes(e.id))
      .map((e) => e.name);
    const next = consumeBonusDamageOnSheet(sheet, effectIds);
    void handlePersist(next);
    if (consumedNames.length > 0) {
      showEffectNotification(
        `✨ Dano bônus consumido no ataque: ${consumedNames.join(', ')}`
      );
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

  const displayError = actionError ?? engineError;

  const handleSelectColorScheme = (nextScheme: SheetColorSchemeId) => {
    if (isRemoteMasterView && remoteState) {
      const updatedSheet: SkyfallSheet = {
        ...remoteState.sheet,
        colorScheme: nextScheme,
        updatedAt: new Date().toISOString(),
      };
      setRemoteState({ ...remoteState, sheet: updatedSheet });
      void upsertCloudSheet(updatedSheet, {
        preserveOwnerId: remoteState.ownerId,
      }).catch(() => {});
      return;
    }

    const updated = setSheetColorScheme(sheet.id, nextScheme);
    if (
      updated &&
      user &&
      isSupabaseConfigured() &&
      (updated.campaignId || cloudSyncedIds[updated.id])
    ) {
      void syncSheetToCloud(updated.id).catch(() => {});
    }
  };

  return (
    <div
      data-testid="sheet-color-scope"
      data-sheet-palette={activeColorScheme}
      data-shadow-level={shadowSpentLevel}
      className="space-y-5 relative"
    >
      {/* Camada visual progressiva da Sombra (Livro Básico de Skyfall RPG) */}
      <ShadowConsumptionOverlay shadowPointsSpent={shadowSpentLevel} />

      {effectToast && (
        <div
          role="status"
          className="skyfall-card fixed right-4 top-20 z-30 max-w-xs rounded-lg border-primary/50 dark:border-accent/50 shadow-xl px-3.5 py-2 text-xs font-semibold text-foreground flex items-center gap-2"
        >
          <Sparkles className="w-3.5 h-3.5 text-primary dark:text-accent shrink-0" />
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
      <header className="skyfall-card relative z-20 rounded-xl p-4 sm:p-6 space-y-4">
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

            <button
              type="button"
              onClick={() => setShowRest(true)}
              className="inline-flex items-center gap-1.5 rounded-md border border-border bg-surface-elevated px-3 py-2 text-xs font-semibold hover:border-primary dark:hover:border-accent cursor-pointer"
            >
              <BedDouble className="w-4 h-4 text-primary dark:text-accent" /> Descanso
            </button>

            <div className="relative" ref={settingsMenuRef}>
              <button
                type="button"
                onClick={() => setShowSettingsMenu((prev) => !prev)}
                aria-label="Opções e configurações da ficha"
                aria-haspopup="menu"
                aria-expanded={showSettingsMenu}
                title={
                  isRoll20Connected
                    ? 'Opções da ficha (Roll20 conectado)'
                    : 'Opções da ficha'
                }
                className={`relative inline-flex items-center justify-center rounded-md border p-2 text-xs font-semibold cursor-pointer transition ${
                  showSettingsMenu
                    ? 'border-primary dark:border-accent bg-primary/10 dark:bg-accent/15 text-primary dark:text-accent'
                    : 'border-border bg-surface-elevated text-foreground hover:border-primary dark:hover:border-accent'
                }`}
              >
                <Settings className="w-4 h-4 text-primary dark:text-accent" />
                {isRoll20Connected && (
                  <span
                    aria-label="Roll20 conectado"
                    className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-surface"
                  />
                )}
              </button>

              {showSettingsMenu && (
                <div
                  role="menu"
                  aria-label="Menu de opções da ficha"
                  className="absolute right-0 mt-2 w-60 rounded-xl border border-border bg-surface shadow-2xl py-1.5 z-40"
                >
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setShowSettingsMenu(false);
                      setShowEdit(true);
                    }}
                    className="w-full px-3.5 py-2 text-left text-xs font-semibold text-foreground hover:bg-surface-elevated flex items-center gap-2.5 cursor-pointer"
                  >
                    <Edit3 className="w-4 h-4 text-primary dark:text-accent shrink-0" />
                    <span>Edição Livre</span>
                  </button>

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setShowSettingsMenu(false);
                      setShowColorScheme(true);
                    }}
                    className="w-full px-3.5 py-2 text-left text-xs font-semibold text-foreground hover:bg-surface-elevated flex items-center justify-between gap-2 cursor-pointer"
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <Palette className="w-4 h-4 text-primary dark:text-accent shrink-0" />
                      <span className="min-w-0">
                        <span className="block truncate">Cores da Ficha</span>
                        <span className="block text-[10px] font-normal text-muted truncate">
                          {activeColorSchemeMeta.name}
                        </span>
                      </span>
                    </span>
                    <span className="inline-flex items-center gap-1 shrink-0">
                      <span
                        className="w-3 h-3 rounded-full border border-black/20"
                        style={{
                          backgroundColor: activeColorSchemeMeta.lightPreview.primary,
                        }}
                      />
                      <span
                        className="w-3 h-3 rounded-full border border-black/20"
                        style={{
                          backgroundColor: activeColorSchemeMeta.darkPreview.accent,
                        }}
                      />
                    </span>
                  </button>

                  {sheet.level > 1 && (
                    <button
                      type="button"
                      role="menuitem"
                      disabled={reverting}
                      onClick={() => {
                        setShowSettingsMenu(false);
                        void handleRevertLevel();
                      }}
                      className="w-full px-3.5 py-2 text-left text-xs font-semibold text-foreground hover:bg-surface-elevated flex items-center gap-2.5 cursor-pointer disabled:opacity-45"
                    >
                      {reverting ? (
                        <Loader2 className="w-4 h-4 animate-spin text-muted shrink-0" />
                      ) : (
                        <Undo2 className="w-4 h-4 text-muted shrink-0" />
                      )}
                      <span>Reverter último nível</span>
                    </button>
                  )}

                  <div className="my-1.5 border-t border-border/70" />

                  {user && isSupabaseConfigured() && (
                    <button
                      type="button"
                      role="menuitem"
                      disabled={syncing}
                      onClick={() => {
                        void handleManualCloudSync();
                      }}
                      className="w-full px-3.5 py-2 text-left text-xs font-semibold text-foreground hover:bg-surface-elevated flex items-center justify-between gap-2 cursor-pointer disabled:opacity-50"
                    >
                      <span className="flex items-center gap-2.5">
                        {syncing ? (
                          <Loader2 className="w-4 h-4 animate-spin text-primary dark:text-accent shrink-0" />
                        ) : syncSavedToast ? (
                          <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                        ) : (
                          <CloudUpload className="w-4 h-4 text-primary dark:text-accent shrink-0" />
                        )}
                        <span>
                          {syncSavedToast
                            ? 'Sincronizado na Nuvem'
                            : 'Sincronizar na Nuvem'}
                        </span>
                      </span>
                    </button>
                  )}

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setShowSettingsMenu(false);
                      if (!isRoll20Connected) {
                        if (!roll20Enabled) setRoll20Enabled(true);
                        pingRoll20Extension();
                      }
                      setShowRoll20(true);
                    }}
                    className="w-full px-3.5 py-2 text-left text-xs font-semibold text-foreground hover:bg-surface-elevated flex items-center justify-between gap-2 cursor-pointer"
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <Radio
                        className={`w-4 h-4 shrink-0 ${
                          isRoll20Connected
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-primary dark:text-accent'
                        }`}
                      />
                      <span className="min-w-0">
                        <span className="block truncate">
                          {isRoll20Connected
                            ? 'Integração Roll20'
                            : 'Conectar ao Roll20'}
                        </span>
                        {!isRoll20Connected && (
                          <span className="block text-[10px] font-normal text-muted truncate">
                            {!roll20Status.extensionDetected
                              ? 'Instalar ou ativar extensão'
                              : roll20Status.roll20Tabs.length === 0
                                ? 'Abrir mesa do Roll20'
                                : 'Reativar ponte ao vivo'}
                          </span>
                        )}
                      </span>
                    </span>
                    {isRoll20Connected ? (
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-emerald-600/15 text-emerald-800 dark:text-emerald-300 border border-emerald-600/30 shrink-0">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                        Ativo
                      </span>
                    ) : (
                      <span className="inline-flex items-center text-[10px] font-bold px-2 py-0.5 rounded-full bg-primary/15 dark:bg-accent/20 text-primary dark:text-accent border border-primary/30 dark:border-accent/40 shrink-0">
                        Conectar
                      </span>
                    )}
                  </button>

                  <div className="my-1.5 border-t border-border/70" />

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setShowSettingsMenu(false);
                      setShowExportPdf(true);
                    }}
                    className="w-full px-3.5 py-2 text-left text-xs font-semibold text-foreground hover:bg-surface-elevated flex items-center gap-2.5 cursor-pointer"
                  >
                    <FileDown className="w-4 h-4 text-primary dark:text-accent shrink-0" />
                    <span>Exportar PDF Oficial</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
        <DiamondDivider className="opacity-70" />
      </header>

      {/* Atributos & 6 Proteções */}
      <AttributesProtectionsGrid
        sheet={sheet}
        onConsumeEffects={handleConsumeEffects}
      />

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
        onConsumeEffects={handleConsumeEffects}
        onConsumeBonusDamage={handleConsumeBonusDamage}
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
          campaignAllies={campaignAllies}
          loadingCampaignAllies={loadingCampaignAllies}
          onConfirm={(chosen, chosenTarget, chosenSecondaryWeapon) => {
            const spendEp = pendingActivation.spendEp;
            setPendingActivation(null);
            if (chosenSecondaryWeapon) {
              executeSecondaryWeaponAttack(
                chosen.resolvedSpec,
                chosenSecondaryWeapon,
                { spendEp }
              );
              return;
            }
            executeActivateSpec(chosen.resolvedSpec, { spendEp }, chosenTarget);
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
      {showRoll20 && (
        <Roll20Modal
          sheet={sheet}
          initialTab={isRemoteMasterView ? 'export' : 'bridge'}
          onClose={() => setShowRoll20(false)}
        />
      )}
      {showColorScheme && (
        <SheetColorSchemeModal
          sheetName={sheet.name}
          currentScheme={activeColorScheme}
          onSelect={handleSelectColorScheme}
          onClose={() => setShowColorScheme(false)}
        />
      )}
    </div>
  );
}
