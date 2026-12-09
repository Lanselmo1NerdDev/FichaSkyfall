import { create } from 'zustand';
import type { DiceRollResult, DiceRollSpec, RollAdvantageMode } from '@/types';
import { applyCatharsisToRoll, rollDice } from '@/engine';

interface DiceStoreState {
  isOpen: boolean;
  advantageMode: RollAdvantageMode;
  history: DiceRollResult[];
  setOpen: (open: boolean) => void;
  toggleOpen: () => void;
  setAdvantageMode: (mode: RollAdvantageMode) => void;
  roll: (spec: DiceRollSpec) => DiceRollResult;
  interveneWithCatharsis: (rollId: string, mode: 'add' | 'subtract') => DiceRollResult | undefined;
  clearHistory: () => void;
}

export const useDiceStore = create<DiceStoreState>()((set, get) => ({
  isOpen: false,
  advantageMode: 'normal',
  history: [],

  setOpen: (open) => set({ isOpen: open }),
  toggleOpen: () => set((state) => ({ isOpen: !state.isOpen })),
  setAdvantageMode: (mode) => set({ advantageMode: mode }),

  roll: (spec) => {
    const mode = spec.advantage ?? get().advantageMode;
    const result = rollDice({ ...spec, advantage: mode });
    set((state) => ({
      history: [result, ...state.history].slice(0, 40),
      isOpen: true,
      // Reseta vantagem/desvantagem para normal após rolar (evita esquecer ligado)
      advantageMode: 'normal',
    }));
    return result;
  },

  interveneWithCatharsis: (rollId, mode) => {
    let updatedRoll: DiceRollResult | undefined;
    set((state) => ({
      history: state.history.map((item) => {
        if (item.id !== rollId) return item;
        updatedRoll = applyCatharsisToRoll(item, mode);
        return updatedRoll;
      }),
    }));
    return updatedRoll;
  },

  clearHistory: () => set({ history: [] }),
}));
