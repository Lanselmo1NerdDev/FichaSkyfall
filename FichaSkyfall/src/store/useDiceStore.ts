import { create } from 'zustand';
import type { DiceRollResult, DiceRollSpec, RollAdvantageMode } from '@/types';
import { rulesApi } from '@/services';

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
    set({ rolling: true, error: null });
    try {
      const result = await rulesApi.rollDice({ ...spec, advantage: mode });
      set((state) => ({
        history: [result, ...state.history].slice(0, 40),
        isOpen: true,
        rolling: false,
        // Reseta vantagem/desvantagem para normal após rolar (evita esquecer ligado)
        advantageMode: 'normal',
      }));
      return result;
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
    set({ rolling: true, error: null });
    try {
      const updatedRoll = await rulesApi.applyCatharsisToRoll(target, mode);
      set((state) => ({
        rolling: false,
        history: state.history.map((item) =>
          item.id === rollId ? updatedRoll : item
        ),
      }));
      return updatedRoll;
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
