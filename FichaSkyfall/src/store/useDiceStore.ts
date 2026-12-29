import { create } from 'zustand';
import type { DiceRollResult, DiceRollSpec, RollAdvantageMode } from '@/types';
import { rulesApi } from '@/services';
import { sendRollToRoll20 } from '@/roll20';
import { useRoll20Store } from './useRoll20Store';
import { useSheetsStore } from './useSheetsStore';

interface DiceStoreState {
  isOpen: boolean;
  advantageMode: RollAdvantageMode;
  history: DiceRollResult[];
  rolling: boolean;
  error: string | null;
  setOpen: (open: boolean) => void;
  toggleOpen: () => void;
  setAdvantageMode: (mode: RollAdvantageMode) => void;
  roll: (spec: DiceRollSpec) => Promise<DiceRollResult>;
  interveneWithCatharsis: (
    rollId: string,
    mode: 'add' | 'subtract'
  ) => Promise<DiceRollResult | undefined>;
  clearHistory: () => void;
}

function getActiveSheetContext(): { sheetId: string; characterName: string } {
  const sheetsState = useSheetsStore.getState();
  const activeSheet = sheetsState.activeSheetId
    ? sheetsState.getSheet(sheetsState.activeSheetId)
    : undefined;
  return {
    sheetId: activeSheet?.id ?? 'unknown',
    characterName: activeSheet?.name ?? 'Personagem',
  };
}

function isRoll20BridgeReady(): boolean {
  const r20 = useRoll20Store.getState();
  return (
    r20.enabled &&
    r20.bridgeStatus.extensionDetected &&
    r20.bridgeStatus.roll20Tabs.length > 0
  );
}

export const useDiceStore = create<DiceStoreState>()((set, get) => ({
  isOpen: false,
  advantageMode: 'normal',
  history: [],
  rolling: false,
  error: null,

  setOpen: (open) => set({ isOpen: open }),
  toggleOpen: () => set((state) => ({ isOpen: !state.isOpen })),
  setAdvantageMode: (mode) => set({ advantageMode: mode }),

  roll: async (spec) => {
    const mode = spec.advantage ?? get().advantageMode;
    const effectiveSpec: DiceRollSpec = { ...spec, advantage: mode };
    const r20 = useRoll20Store.getState();
    const r20Ready = isRoll20BridgeReady();

    // Modo Nativo Roll20 (padrão com Dados 3D): envia a fórmula direto para o Roll20 rolar em 3D!
    if (r20Ready && r20.rollMode === 'native') {
      const { sheetId, characterName } = getActiveSheetContext();
      sendRollToRoll20(
        sheetId,
        {
          characterName,
          isInitiative: /iniciativa/i.test(effectiveSpec.label),
          isCriticalDamage: effectiveSpec.isCriticalDamage,
        },
        {
          rollMode: 'native',
          spec: effectiveSpec,
          whisper: r20.whisper,
          sendToTracker: r20.sendInitiativeToTracker,
          targetTabId: r20.bridgeStatus.activeTabId,
        }
      );

      const syntheticResult: DiceRollResult = {
        id: `r20-3d-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        timestamp: new Date().toISOString(),
        label: effectiveSpec.label,
        kind: effectiveSpec.kind,
        diceCount: effectiveSpec.diceCount,
        diceSides: effectiveSpec.diceSides,
        rolls: [],
        appliedEffectLabels: effectiveSpec.appliedEffectLabels,
        chosenRoll: 0,
        modifier: effectiveSpec.modifier,
        catharsisInterventions: [],
        total: 0,
        isCriticalHit: Boolean(effectiveSpec.isCriticalDamage),
        isCriticalMiss: false,
        triggeredAmplify: Boolean(effectiveSpec.includeAmplifyDamage),
        amplifyThreshold: effectiveSpec.amplifyThreshold,
        amplifyDamageFormula: effectiveSpec.amplifyDamageFormula,
        damageDiceFormula: effectiveSpec.damageDiceFormula,
        damageType: effectiveSpec.damageType,
        extraDamageDice: effectiveSpec.extraDamageDice,
        catharsisAdvantage: effectiveSpec.catharsisAdvantage,
        catharsisAdvantageLabel: effectiveSpec.catharsisAdvantageLabel,
        advantage: mode,
        sentToRoll20Mode: 'native',
      };

      set((state) => ({
        history: [syntheticResult, ...state.history].slice(0, 40),
        // Mantém a bandeja aberta apenas para ataques (para facilitar clicar em Rolar Dano / Ampliar / Crítico)
        isOpen: effectiveSpec.kind === 'attack' ? true : state.isOpen,
        rolling: false,
        error: null,
        advantageMode: 'normal',
      }));
      return syntheticResult;
    }

    set({ rolling: true, error: null });
    try {
      const result = await rulesApi.rollDice(effectiveSpec);
      const finalResult: DiceRollResult =
        r20Ready && r20.rollMode === 'mirror'
          ? { ...result, sentToRoll20Mode: 'mirror' }
          : result;

      if (r20Ready && r20.rollMode === 'mirror') {
        const { sheetId, characterName } = getActiveSheetContext();
        sendRollToRoll20(
          sheetId,
          {
            characterName,
            isInitiative: /iniciativa/i.test(effectiveSpec.label),
            isCriticalDamage: effectiveSpec.isCriticalDamage,
          },
          {
            rollMode: 'mirror',
            result: finalResult,
            whisper: r20.whisper,
            targetTabId: r20.bridgeStatus.activeTabId,
          }
        );
      }

      set((state) => ({
        history: [finalResult, ...state.history].slice(0, 40),
        isOpen: true,
        rolling: false,
        // Reseta vantagem/desvantagem para normal após rolar (evita esquecer ligado)
        advantageMode: 'normal',
      }));
      return finalResult;
    } catch (err) {
      set({
        rolling: false,
        error: err instanceof Error ? err.message : 'Erro ao rolar dados no backend.',
      });
      throw err;
    }
  },

  interveneWithCatharsis: async (rollId, mode) => {
    const target = get().history.find((item) => item.id === rollId);
    if (!target) return undefined;

    const r20 = useRoll20Store.getState();
    const r20Ready = isRoll20BridgeReady();

    // Em modo nativo Roll20 3D, dispara uma rolagem 1d6 (ou 2d6kh1 com vantagem) de Catarse direto no Roll20!
    if (r20Ready && target.sentToRoll20Mode === 'native') {
      const { sheetId, characterName } = getActiveSheetContext();
      const dieText = target.catharsisAdvantage ? '2d6kh1' : '1d6';
      const signLabel = mode === 'add' ? `+${dieText}` : `-${dieText}`;
      sendRollToRoll20(
        sheetId,
        {
          characterName,
          catharsisNote: `Intervenção (${signLabel}) em ${target.label}`,
        },
        {
          rollMode: 'native',
          spec: {
            label: `Catarse (${signLabel}) — ${target.label}`,
            kind: 'catharsis',
            diceCount: 1,
            diceSides: 6,
            advantage: target.catharsisAdvantage ? 'advantage' : 'normal',
            modifier: 0,
          },
          whisper: r20.whisper,
          targetTabId: r20.bridgeStatus.activeTabId,
        }
      );
      return target;
    }

    set({ rolling: true, error: null });
    try {
      const updatedRoll = await rulesApi.applyCatharsisToRoll(target, mode);
      const finalRoll: DiceRollResult =
        r20Ready && r20.rollMode === 'mirror'
          ? { ...updatedRoll, sentToRoll20Mode: 'mirror' }
          : updatedRoll;

      if (r20Ready && r20.rollMode === 'mirror') {
        const { sheetId, characterName } = getActiveSheetContext();
        sendRollToRoll20(
          sheetId,
          {
            characterName,
            catharsisNote: `Atualizado com Catarse (${mode === 'add' ? '+1d6' : '-1d6'})`,
          },
          {
            rollMode: 'mirror',
            result: finalRoll,
            whisper: r20.whisper,
            targetTabId: r20.bridgeStatus.activeTabId,
          }
        );
      }

      set((state) => ({
        rolling: false,
        history: state.history.map((item) =>
          item.id === rollId ? finalRoll : item
        ),
      }));
      return finalRoll;
    } catch (err) {
      set({
        rolling: false,
        error:
          err instanceof Error
            ? err.message
            : 'Erro ao aplicar Catarse no backend.',
      });
      throw err;
    }
  },

  clearHistory: () => set({ history: [], error: null }),
}));
