import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { SkyfallSheet } from '@/types';
import {
  assertSafeToSave,
  recalculateSheet,
  rehydrateSheet,
  stripSheetForStorage,
  type CreationWizardState,
  type StoredSkyfallSheet,
} from '@/engine';
import {
  deleteCloudSheet,
  fetchMyCloudSheets,
  isSupabaseConfigured,
  upsertCloudSheet,
} from '@/services';

export type CloudSyncStatus = 'idle' | 'syncing' | 'synced' | 'error';

interface SheetsStoreState {
  sheets: Record<string, StoredSkyfallSheet>;
  cloudSyncedIds: Record<string, string>; // sheetId -> last synced updatedAt ISO
  syncStatus: CloudSyncStatus;
  syncError: string | null;
  activeSheetId: string | null;
  wizardDraft: CreationWizardState | null;
  wizardDraftStep: number;
  saveSheet: (sheet: SkyfallSheet) => SkyfallSheet;
  getSheet: (id: string) => SkyfallSheet | undefined;
  listSheets: () => SkyfallSheet[];
  deleteSheet: (id: string, options?: { alsoDeleteCloud?: boolean }) => void;
  duplicateSheet: (id: string) => SkyfallSheet | undefined;
  setActiveSheetId: (id: string | null) => void;
  setWizardDraft: (draft: CreationWizardState | null, step?: number) => void;
  clearWizardDraft: () => void;
  syncSheetToCloud: (
    sheetId: string,
    options?: { preserveOwnerId?: string }
  ) => Promise<void>;
  syncAllLocalToCloud: () => Promise<{ uploaded: number; failed: number }>;
  pullSheetsFromCloud: () => Promise<number>;
}

export const useSheetsStore = create<SheetsStoreState>()(
  persist(
    (set, get) => ({
      sheets: {},
      cloudSyncedIds: {},
      syncStatus: 'idle',
      syncError: null,
      activeSheetId: null,
      wizardDraft: null,
      wizardDraftStep: 0,

      saveSheet: (sheet) => {
        const recalculated = recalculateSheet({
          ...sheet,
          updatedAt: new Date().toISOString(),
        });
        const stripped = stripSheetForStorage(recalculated);
        const baseline = get().sheets[sheet.id];
        if (baseline) {
          assertSafeToSave(baseline, stripped);
        }
        set((state) => ({
          sheets: {
            ...state.sheets,
            [sheet.id]: stripped,
          },
          activeSheetId: sheet.id,
        }));
        return recalculated;
      },

      getSheet: (id) => {
        const stored = get().sheets[id];
        if (!stored) return undefined;
        return rehydrateSheet(stored);
      },

      listSheets: () => {
        return Object.values(get().sheets)
          .map((stored) => rehydrateSheet(stored))
          .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
      },

      deleteSheet: (id, options) => {
        const wasCloud = Boolean(get().cloudSyncedIds[id]);
        set((state) => {
          const next = { ...state.sheets };
          delete next[id];
          const nextSynced = { ...state.cloudSyncedIds };
          delete nextSynced[id];
          return {
            sheets: next,
            cloudSyncedIds: nextSynced,
            activeSheetId: state.activeSheetId === id ? null : state.activeSheetId,
          };
        });
        if (options?.alsoDeleteCloud && wasCloud && isSupabaseConfigured()) {
          void deleteCloudSheet(id).catch(() => {
            // Falha silenciosa caso esteja offline
          });
        }
      },

      duplicateSheet: (id) => {
        const original = get().getSheet(id);
        if (!original) return undefined;
        const now = new Date().toISOString();
        const copy: SkyfallSheet = {
          ...original,
          id: crypto.randomUUID(),
          campaignId: undefined,
          name: `${original.name} (Cópia)`,
          createdAt: now,
          updatedAt: now,
        };
        return get().saveSheet(copy);
      },

      setActiveSheetId: (id) => set({ activeSheetId: id }),

      setWizardDraft: (draft, step) =>
        set((state) => ({
          wizardDraft: draft,
          wizardDraftStep: step ?? state.wizardDraftStep,
        })),

      clearWizardDraft: () => set({ wizardDraft: null, wizardDraftStep: 0 }),

      syncSheetToCloud: async (sheetId, options) => {
        if (!isSupabaseConfigured()) return;
        const sheet = get().getSheet(sheetId);
        if (!sheet) return;
        const baseline = get().sheets[sheetId];
        set({ syncStatus: 'syncing', syncError: null });
        try {
          await upsertCloudSheet(sheet, {
            baseline,
            preserveOwnerId: options?.preserveOwnerId,
          });
          set((state) => ({
            syncStatus: 'synced',
            cloudSyncedIds: {
              ...state.cloudSyncedIds,
              [sheetId]: sheet.updatedAt,
            },
          }));
        } catch (err) {
          set({
            syncStatus: 'error',
            syncError:
              err instanceof Error
                ? err.message
                : 'Erro ao sincronizar ficha com a nuvem.',
          });
          throw err;
        }
      },

      syncAllLocalToCloud: async () => {
        if (!isSupabaseConfigured()) return { uploaded: 0, failed: 0 };
        const all = get().listSheets();
        set({ syncStatus: 'syncing', syncError: null });
        let uploaded = 0;
        let failed = 0;
        const nextSynced = { ...get().cloudSyncedIds };

        for (const sheet of all) {
          try {
            await upsertCloudSheet(sheet, { baseline: get().sheets[sheet.id] });
            nextSynced[sheet.id] = sheet.updatedAt;
            uploaded += 1;
          } catch {
            failed += 1;
          }
        }

        set({
          cloudSyncedIds: nextSynced,
          syncStatus: failed > 0 ? 'error' : 'synced',
          syncError:
            failed > 0
              ? `${failed} ficha(s) não puderam ser enviadas para a nuvem.`
              : null,
        });
        return { uploaded, failed };
      },

      pullSheetsFromCloud: async () => {
        if (!isSupabaseConfigured()) return 0;
        set({ syncStatus: 'syncing', syncError: null });
        try {
          const remoteSheets = await fetchMyCloudSheets();
          set((state) => {
            const nextSheets = { ...state.sheets };
            const nextSynced = { ...state.cloudSyncedIds };
            for (const remote of remoteSheets) {
              const local = nextSheets[remote.id];
              // Merge seguro: mantém a versão mais recente pelo timestamp updatedAt
              if (!local || remote.updatedAt >= local.updatedAt) {
                nextSheets[remote.id] = stripSheetForStorage(remote);
              }
              nextSynced[remote.id] = remote.updatedAt;
            }
            return {
              sheets: nextSheets,
              cloudSyncedIds: nextSynced,
              syncStatus: 'synced',
            };
          });
          return remoteSheets.length;
        } catch (err) {
          set({
            syncStatus: 'error',
            syncError:
              err instanceof Error
                ? err.message
                : 'Erro ao baixar fichas da nuvem.',
          });
          throw err;
        }
      },
    }),
    {
      name: 'ficha-skyfall-storage-v1',
      partialize: (state) => ({
        sheets: state.sheets,
        cloudSyncedIds: state.cloudSyncedIds,
        wizardDraft: state.wizardDraft,
        wizardDraftStep: state.wizardDraftStep,
      }),
    }
  )
);
