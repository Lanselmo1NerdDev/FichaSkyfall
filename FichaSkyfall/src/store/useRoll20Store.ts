import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  DEFAULT_ROLL20_VITALS_SETTINGS,
  getRoll20BridgeStatus,
  pingRoll20Extension,
  setRoll20ActiveTabId,
  subscribeToRoll20Status,
  type Roll20BridgeStatus,
  type Roll20RollMode,
  type Roll20VitalsSyncSettings,
} from '@/roll20';

export interface LinkedRoll20Character {
  roll20CharId: string;
  name: string;
}

interface Roll20StoreState {
  enabled: boolean;
  rollMode: Roll20RollMode;
  whisper: boolean;
  sendInitiativeToTracker: boolean;
  vitalsSettings: Roll20VitalsSyncSettings;
  linkedCharacters: Record<string, LinkedRoll20Character>;
  bridgeStatus: Roll20BridgeStatus;
  lastVitalsSyncAt: string | null;

  initBridge: () => void;
  setEnabled: (enabled: boolean) => void;
  setRollMode: (mode: Roll20RollMode) => void;
  setWhisper: (whisper: boolean) => void;
  setSendInitiativeToTracker: (enabled: boolean) => void;
  updateVitalsSettings: (patch: Partial<Roll20VitalsSyncSettings>) => void;
  linkCharacter: (sheetId: string, char: LinkedRoll20Character) => void;
  unlinkCharacter: (sheetId: string) => void;
  selectRoll20Tab: (tabId: number | undefined) => void;
  markVitalsSynced: () => void;
}

let bridgeSubscribed = false;

export const useRoll20Store = create<Roll20StoreState>()(
  persist(
    (set) => ({
      enabled: true,
      rollMode: 'native',
      whisper: false,
      sendInitiativeToTracker: true,
      vitalsSettings: { ...DEFAULT_ROLL20_VITALS_SETTINGS },
      linkedCharacters: {},
      bridgeStatus: getRoll20BridgeStatus(),
      lastVitalsSyncAt: null,

      initBridge: () => {
        if (typeof window === 'undefined') return;
        if (!bridgeSubscribed) {
          bridgeSubscribed = true;
          subscribeToRoll20Status((status) => {
            set({ bridgeStatus: status });
          });
        }
        pingRoll20Extension();
      },

      setEnabled: (enabled) => set({ enabled }),
      setRollMode: (rollMode) => set({ rollMode }),
      setWhisper: (whisper) => set({ whisper }),
      setSendInitiativeToTracker: (sendInitiativeToTracker) =>
        set({ sendInitiativeToTracker }),
      updateVitalsSettings: (patch) =>
        set((state) => ({
          vitalsSettings: { ...state.vitalsSettings, ...patch },
        })),
      linkCharacter: (sheetId, char) =>
        set((state) => ({
          linkedCharacters: { ...state.linkedCharacters, [sheetId]: char },
        })),
      unlinkCharacter: (sheetId) =>
        set((state) => {
          const next = { ...state.linkedCharacters };
          delete next[sheetId];
          return { linkedCharacters: next };
        }),
      selectRoll20Tab: (tabId) => {
        setRoll20ActiveTabId(tabId);
        set((state) => ({
          bridgeStatus: { ...state.bridgeStatus, activeTabId: tabId },
        }));
      },
      markVitalsSynced: () =>
        set({ lastVitalsSyncAt: new Date().toISOString() }),
    }),
    {
      name: 'ficha-skyfall:roll20-v1',
      partialize: (state) => ({
        enabled: state.enabled,
        rollMode: state.rollMode,
        whisper: state.whisper,
        sendInitiativeToTracker: state.sendInitiativeToTracker,
        vitalsSettings: state.vitalsSettings,
        linkedCharacters: state.linkedCharacters,
      }),
    }
  )
);
