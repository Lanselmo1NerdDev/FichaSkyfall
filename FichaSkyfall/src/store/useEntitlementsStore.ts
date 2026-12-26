import { create } from 'zustand';
import type { ContentPackId, ExpansionPackId } from '@/types';
import { fetchMyUnlockedPacks } from '@/services/entitlementsService';

export const ALL_EXPANSION_PACK_IDS: readonly ExpansionPackId[] = [
  'sangue-macabro',
  'codinome-ampulheta',
];

export interface EntitlementsState {
  /** Expansões realmente desbloqueadas na conta do usuário (Supabase) */
  ownedPacks: ExpansionPackId[];
  loading: boolean;
  loaded: boolean;
  /** Apenas em modo Dev: permite simular a visão de um usuário normal sem expansões */
  devSimulateNormalUser: boolean;
  loadEntitlements: () => Promise<void>;
  clearEntitlements: () => void;
  setDevSimulateNormalUser: (simulate: boolean) => void;
}

/**
 * Resolve quais expansões o usuário atual tem acesso efetivo.
 * - Em modo Dev (`import.meta.env.DEV`), todas as expansões ficam liberadas automaticamente
 *   (a menos que `devSimulateNormalUser` esteja ativo para testes).
 * - Em produção (usuário normal), apenas as expansões presentes em `ownedPacks`.
 */
export function resolveUnlockedExpansionPacks(
  state: Pick<EntitlementsState, 'ownedPacks' | 'devSimulateNormalUser'>,
  isDev: boolean = import.meta.env.DEV
): ExpansionPackId[] {
  if (isDev && !state.devSimulateNormalUser) {
    return [...ALL_EXPANSION_PACK_IDS];
  }
  return [...state.ownedPacks];
}

export function resolveEnabledContentPacks(
  state: Pick<EntitlementsState, 'ownedPacks' | 'devSimulateNormalUser'>,
  isDev: boolean = import.meta.env.DEV
): ContentPackId[] {
  return ['core', ...resolveUnlockedExpansionPacks(state, isDev)];
}

export const useEntitlementsStore = create<EntitlementsState>((set) => ({
  ownedPacks: [],
  loading: false,
  loaded: false,
  devSimulateNormalUser: false,

  loadEntitlements: async () => {
    set({ loading: true });
    try {
      const packs = await fetchMyUnlockedPacks();
      set({ ownedPacks: packs, loading: false, loaded: true });
    } catch {
      set({ ownedPacks: [], loading: false, loaded: true });
    }
  },

  clearEntitlements: () => {
    set({ ownedPacks: [], loading: false, loaded: true });
  },

  setDevSimulateNormalUser: (simulate) => {
    set({ devSimulateNormalUser: simulate });
  },
}));
