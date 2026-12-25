import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type {
  CreationWizardState,
  SkyfallSheet,
  StoredSkyfallSheet,
} from '@/types';
import {
  deleteCloudSheet,
  fetchMyCloudSheets,
  isSupabaseConfigured,
  rulesApi,
  upsertCloudSheet,
} from '@/services';

export type CloudSyncStatus = 'idle' | 'syncing' | 'synced' | 'error';

interface SheetsStoreState {
  sheets: Record<string, StoredSkyfallSheet>;
  computedCache: Record<string, SkyfallSheet>;
  cloudSyncedIds: Record<string, string>; // sheetId -> last synced updatedAt ISO
  syncStatus: CloudSyncStatus;
  syncError: string | null;
  engineLoading: boolean;
  engineError: string | null;
  activeSheetId: string | null;
  wizardDraft: CreationWizardState | null;
  wizardDraftStep: number;
  rehydrateAllSheets: () => Promise<void>;
  saveSheet: (sheet: SkyfallSheet) => Promise<SkyfallSheet>;
  setSheetColorScheme: (sheetId: string, colorScheme: string) => SkyfallSheet | undefined;
  getSheet: (id: string) => SkyfallSheet | undefined;
  listSheets: () => SkyfallSheet[];
  deleteSheet: (id: string, options?: { alsoDeleteCloud?: boolean }) => void;
  duplicateSheet: (id: string) => Promise<SkyfallSheet | undefined>;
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
      computedCache: {},
      cloudSyncedIds: {},
      syncStatus: 'idle',
      syncError: null,
      engineLoading: false,
      engineError: null,
      activeSheetId: null,
      wizardDraft: null,
      wizardDraftStep: 0,

      rehydrateAllSheets: async () => {
        const storedList = Object.values(get().sheets);
        if (storedList.length === 0) return;
        set({ engineLoading: true, engineError: null });
        try {
          const hydrated = await rulesApi.rehydrateBatch(storedList);
          const nextCache: Record<string, SkyfallSheet> = {};
          for (const sheet of hydrated) {
            nextCache[sheet.id] = sheet;
          }
          set({ computedCache: nextCache, engineLoading: false });
        } catch (err) {
          set({
            engineLoading: false,
            engineError:
              err instanceof Error
                ? err.message
                : 'Erro ao reidratar fichas no backend.',
          });
        }
      },

      saveSheet: async (sheet) => {
        const baseline = get().sheets[sheet.id];
        set({ engineLoading: true, engineError: null });
        try {
          const { sheet: recalculated, stored } =
            await rulesApi.validateAndSaveSheet(
              {
                ...sheet,
                updatedAt: new Date().toISOString(),
              },
              baseline
            );

          set((state) => ({
            sheets: {
              ...state.sheets,
              [recalculated.id]: stored,
            },
            computedCache: {
              ...state.computedCache,
              [recalculated.id]: recalculated,
            },
            activeSheetId: recalculated.id,
            engineLoading: false,
          }));
          return recalculated;
        } catch (err) {
          set({
            engineLoading: false,
            engineError:
              err instanceof Error
                ? err.message
                : 'Erro ao calcular e salvar a ficha no backend.',
          });
          throw err;
        }
      },

      setSheetColorScheme: (sheetId, colorScheme) => {
        const state = get();
        const existingStored = state.sheets[sheetId];
        const existingComputed = state.computedCache[sheetId];
        if (!existingStored && !existingComputed) return undefined;

        const updatedAt = new Date().toISOString();
        const nextStored: StoredSkyfallSheet | undefined = existingStored
          ? { ...existingStored, colorScheme, updatedAt }
          : undefined;
        const nextComputed: SkyfallSheet | undefined = existingComputed
          ? { ...existingComputed, colorScheme, updatedAt }
          : undefined;

        set((prev) => ({
          sheets: nextStored
            ? { ...prev.sheets, [sheetId]: nextStored }
            : prev.sheets,
          computedCache: nextComputed
            ? { ...prev.computedCache, [sheetId]: nextComputed }
            : prev.computedCache,
        }));
        return nextComputed;
      },

      getSheet: (id) => {
        return get().computedCache[id];
      },

      listSheets: () => {
        return Object.values(get().computedCache).sort((a, b) =>
          b.updatedAt.localeCompare(a.updatedAt)
        );
      },

      deleteSheet: (id, options) => {
        const wasCloud = Boolean(get().cloudSyncedIds[id]);
        set((state) => {
          const nextSheets = { ...state.sheets };
          delete nextSheets[id];
          const nextCache = { ...state.computedCache };
          delete nextCache[id];
          const nextSynced = { ...state.cloudSyncedIds };
          delete nextSynced[id];
          return {
            sheets: nextSheets,
            computedCache: nextCache,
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

      duplicateSheet: async (id) => {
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
          const remoteRecords = await fetchMyCloudSheets();
          set((state) => {
            const nextSheets = { ...state.sheets };
            const nextCache = { ...state.computedCache };
            const nextSynced = { ...state.cloudSyncedIds };
            for (const record of remoteRecords) {
              const local = nextSheets[record.sheet.id];
              if (!local || record.sheet.updatedAt >= local.updatedAt) {
                nextSheets[record.sheet.id] = record.stored;
                nextCache[record.sheet.id] = record.sheet;
              }
              nextSynced[record.sheet.id] = record.sheet.updatedAt;
            }
            return {
              sheets: nextSheets,
              computedCache: nextCache,
              cloudSyncedIds: nextSynced,
              syncStatus: 'synced',
            };
          });
          return remoteRecords.length;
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
        computedCache: state.computedCache,
        cloudSyncedIds: state.cloudSyncedIds,
        wizardDraft: state.wizardDraft,
        wizardDraftStep: state.wizardDraftStep,
      }),
    }
  )
);
