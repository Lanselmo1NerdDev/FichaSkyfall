import type {
  AbilityBlock,
  DiceRollResult,
  DiceRollSpec,
  SkyfallSheet,
  SpellDefinition,
} from '@/types';
import {
  formatAbilityCardForRoll20,
  formatCharacteristicCardForRoll20,
  formatMirroredRollForRoll20,
  formatNativeRollForRoll20,
  formatSpellCardForRoll20,
} from './roll20RollFormatter';
import {
  exportSheetToRoll20Json,
  extractVitalsFromSheet,
  mapSheetToRoll20Official,
} from './roll20SheetMapper';
import {
  DEFAULT_ROLL20_MERGE_OPTIONS,
  SKYFALL_EXT_SOURCE,
  SKYFALL_WEB_SOURCE,
  type ExtToSkyfallMessage,
  type Roll20BridgeStatus,
  type Roll20CharacterSummary,
  type Roll20ExportResult,
  type Roll20FormatOptions,
  type Roll20MergeOptions,
  type Roll20RollContext,
  type Roll20RollMode,
  type Roll20VitalsPayload,
  type Roll20VitalsSyncSettings,
  type SkyfallToExtMessage,
} from './types';

type StatusListener = (status: Roll20BridgeStatus) => void;
type VitalsChangedListener = (event: {
  roll20CharId: string;
  characterName: string;
  vitals: Partial<Roll20VitalsPayload>;
}) => void;

interface PendingRequest<T> {
  resolve: (value: T) => void;
  timer: ReturnType<typeof setTimeout>;
}

const REQUEST_TIMEOUT_MS = 8000;

let statusState: Roll20BridgeStatus = {
  extensionDetected: false,
  roll20Tabs: [],
};

const statusListeners = new Set<StatusListener>();
const vitalsListeners = new Set<VitalsChangedListener>();
const pendingCharactersRequests = new Map<
  string,
  PendingRequest<{
    ok: boolean;
    isGm: boolean;
    characters: Roll20CharacterSummary[];
    error?: string;
  }>
>();
const pendingExportRequests = new Map<string, PendingRequest<Roll20ExportResult>>();

let initialized = false;

function emitStatus(): void {
  const snapshot: Roll20BridgeStatus = {
    ...statusState,
    roll20Tabs: [...statusState.roll20Tabs],
  };
  for (const listener of statusListeners) {
    listener(snapshot);
  }
}

function handleWindowMessage(event: MessageEvent): void {
  if (typeof window === 'undefined' || event.source !== window) return;
  const data = event.data as ExtToSkyfallMessage | undefined;
  if (!data || data.source !== SKYFALL_EXT_SOURCE) return;

  switch (data.type) {
    case 'SKYFALL_EXT_PONG': {
      statusState = {
        extensionDetected: true,
        extensionVersion: data.version,
        roll20Tabs: data.roll20Tabs ?? [],
        activeTabId:
          statusState.activeTabId &&
          data.roll20Tabs?.some((t) => t.tabId === statusState.activeTabId)
            ? statusState.activeTabId
            : data.roll20Tabs?.[0]?.tabId,
      };
      emitStatus();
      break;
    }

    case 'ROLL20_CHARACTERS_LIST': {
      const pending = pendingCharactersRequests.get(data.requestId);
      if (pending) {
        clearTimeout(pending.timer);
        pendingCharactersRequests.delete(data.requestId);
        pending.resolve({
          ok: data.ok,
          isGm: data.isGm,
          characters: data.characters,
          error: data.error,
        });
      }
      break;
    }

    case 'ROLL20_EXPORT_RESULT': {
      const pending = pendingExportRequests.get(data.requestId);
      if (pending) {
        clearTimeout(pending.timer);
        pendingExportRequests.delete(data.requestId);
        pending.resolve(data.result);
      }
      break;
    }

    case 'ROLL20_VITALS_CHANGED': {
      for (const listener of vitalsListeners) {
        listener({
          roll20CharId: data.roll20CharId,
          characterName: data.characterName,
          vitals: data.vitals,
        });
      }
      break;
    }
  }
}

function ensureInitialized(): void {
  if (initialized || typeof window === 'undefined') return;
  window.addEventListener('message', handleWindowMessage);
  initialized = true;
}

function postToExtension(message: SkyfallToExtMessage): void {
  if (typeof window === 'undefined') return;
  ensureInitialized();
  window.postMessage(message, '*');
}

function createRequestId(): string {
  return `r20-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function getRoll20BridgeStatus(): Roll20BridgeStatus {
  return {
    ...statusState,
    roll20Tabs: [...statusState.roll20Tabs],
  };
}

export function setRoll20ActiveTabId(tabId: number | undefined): void {
  statusState = { ...statusState, activeTabId: tabId };
  emitStatus();
}

export function pingRoll20Extension(): void {
  postToExtension({
    source: SKYFALL_WEB_SOURCE,
    type: 'SKYFALL_EXT_PING',
    requestId: createRequestId(),
  });
}

export function subscribeToRoll20Status(listener: StatusListener): () => void {
  ensureInitialized();
  statusListeners.add(listener);
  listener(getRoll20BridgeStatus());
  return () => {
    statusListeners.delete(listener);
  };
}

export function subscribeToRoll20Vitals(
  listener: VitalsChangedListener
): () => void {
  ensureInitialized();
  vitalsListeners.add(listener);
  return () => {
    vitalsListeners.delete(listener);
  };
}

export function sendRollToRoll20(
  sheetId: string,
  context: Roll20RollContext,
  options: Roll20FormatOptions & {
    rollMode?: Roll20RollMode;
    spec?: DiceRollSpec;
    result?: DiceRollResult;
    targetTabId?: number;
  } = {}
): void {
  const mode: Roll20RollMode = options.rollMode ?? 'native';
  const useNative = mode === 'native' && Boolean(options.spec);

  const commandOfficial = useNative && options.spec
    ? formatNativeRollForRoll20(options.spec, context, {
        ...options,
        useOfficialTemplate: true,
      })
    : options.result
      ? formatMirroredRollForRoll20(options.result, context, {
          ...options,
          useOfficialTemplate: true,
        })
      : '';

  const commandDefault = useNative && options.spec
    ? formatNativeRollForRoll20(options.spec, context, {
        ...options,
        useOfficialTemplate: false,
      })
    : options.result
      ? formatMirroredRollForRoll20(options.result, context, {
          ...options,
          useOfficialTemplate: false,
        })
      : '';

  if (!commandOfficial && !commandDefault) return;

  postToExtension({
    source: SKYFALL_WEB_SOURCE,
    type: 'SKYFALL_ROLL_EVENT',
    sheetId,
    characterName: context.characterName,
    rollMode: mode,
    commandOfficial,
    commandDefault,
    spec: options.spec,
    result: options.result,
    targetTabId: options.targetTabId ?? statusState.activeTabId,
  });
}

export function sendMirroredRollToRoll20(
  sheetId: string,
  result: DiceRollResult,
  context: Roll20RollContext,
  options: Roll20FormatOptions & {
    rollMode?: Roll20RollMode;
    spec?: DiceRollSpec;
    targetTabId?: number;
  } = {}
): void {
  sendRollToRoll20(sheetId, context, {
    ...options,
    rollMode: options.rollMode ?? 'mirror',
    result,
  });
}

export function sendAbilityCardToRoll20(
  sheetId: string,
  characterName: string,
  ability: AbilityBlock,
  options: Roll20FormatOptions & { targetTabId?: number } = {}
): void {
  postToExtension({
    source: SKYFALL_WEB_SOURCE,
    type: 'SKYFALL_CARD_EVENT',
    sheetId,
    characterName,
    commandOfficial: formatAbilityCardForRoll20(characterName, ability, {
      ...options,
      useOfficialTemplate: true,
    }),
    commandDefault: formatAbilityCardForRoll20(characterName, ability, {
      ...options,
      useOfficialTemplate: false,
    }),
    targetTabId: options.targetTabId ?? statusState.activeTabId,
  });
}

export function sendSpellCardToRoll20(
  sheetId: string,
  characterName: string,
  spell: SpellDefinition,
  options: Roll20FormatOptions & { targetTabId?: number } = {}
): void {
  postToExtension({
    source: SKYFALL_WEB_SOURCE,
    type: 'SKYFALL_CARD_EVENT',
    sheetId,
    characterName,
    commandOfficial: formatSpellCardForRoll20(characterName, spell, {
      ...options,
      useOfficialTemplate: true,
    }),
    commandDefault: formatSpellCardForRoll20(characterName, spell, {
      ...options,
      useOfficialTemplate: false,
    }),
    targetTabId: options.targetTabId ?? statusState.activeTabId,
  });
}

export function sendCharacteristicCardToRoll20(
  sheetId: string,
  characterName: string,
  name: string,
  description: string,
  options: Roll20FormatOptions & { targetTabId?: number } = {}
): void {
  postToExtension({
    source: SKYFALL_WEB_SOURCE,
    type: 'SKYFALL_CARD_EVENT',
    sheetId,
    characterName,
    commandOfficial: formatCharacteristicCardForRoll20(
      characterName,
      name,
      description,
      { ...options, useOfficialTemplate: true }
    ),
    commandDefault: formatCharacteristicCardForRoll20(
      characterName,
      name,
      description,
      { ...options, useOfficialTemplate: false }
    ),
    targetTabId: options.targetTabId ?? statusState.activeTabId,
  });
}

export function syncSheetVitalsToRoll20(
  sheet: SkyfallSheet,
  options: {
    roll20CharId?: string;
    vitalsSettings?: Roll20VitalsSyncSettings;
    targetTabId?: number;
  } = {}
): void {
  postToExtension({
    source: SKYFALL_WEB_SOURCE,
    type: 'SKYFALL_VITALS_SYNC',
    sheetId: sheet.id,
    characterName: sheet.name,
    roll20CharId: options.roll20CharId,
    vitals: extractVitalsFromSheet(sheet),
    vitalsSettings: options.vitalsSettings,
    targetTabId: options.targetTabId ?? statusState.activeTabId,
  });
}

/**
 * Faz o download do arquivo `.roll20.skyfall.json` da ficha mapeada para backup/importação offline.
 */
export function downloadSheetRoll20Json(sheet: SkyfallSheet): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  const json = exportSheetToRoll20Json(sheet);
  const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const slug =
    sheet.name
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'personagem';
  const a = document.createElement('a');
  a.href = url;
  a.download = `${slug}.roll20.skyfall.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function requestRoll20Characters(
  targetTabId?: number
): Promise<{
  ok: boolean;
  isGm: boolean;
  characters: Roll20CharacterSummary[];
  error?: string;
}> {
  if (typeof window === 'undefined') {
    return Promise.resolve({
      ok: false,
      isGm: false,
      characters: [],
      error: 'Ambiente sem navegador.',
    });
  }

  ensureInitialized();
  const requestId = createRequestId();

  return new Promise((resolve) => {
    const timer = setTimeout(() => {
      pendingCharactersRequests.delete(requestId);
      resolve({
        ok: false,
        isGm: false,
        characters: [],
        error:
          'Tempo esgotado ao consultar o Roll20. Verifique se a extensão está instalada e se a mesa do Roll20 está aberta.',
      });
    }, REQUEST_TIMEOUT_MS);

    pendingCharactersRequests.set(requestId, { resolve, timer });
    postToExtension({
      source: SKYFALL_WEB_SOURCE,
      type: 'SKYFALL_LIST_CHARACTERS',
      requestId,
      targetTabId: targetTabId ?? statusState.activeTabId,
    });
  });
}

export function exportSheetToRoll20Extension(
  sheet: SkyfallSheet,
  options: {
    mode: 'create' | 'update';
    targetRoll20CharId?: string;
    mergeOptions?: Partial<Roll20MergeOptions>;
    targetTabId?: number;
  }
): Promise<Roll20ExportResult> {
  if (typeof window === 'undefined') {
    return Promise.resolve({
      ok: false,
      error: 'Ambiente sem navegador.',
    });
  }

  ensureInitialized();
  const requestId = createRequestId();
  const payload = mapSheetToRoll20Official(sheet);
  const mergeOptions: Roll20MergeOptions = {
    ...DEFAULT_ROLL20_MERGE_OPTIONS,
    ...options.mergeOptions,
  };

  return new Promise((resolve) => {
    const timer = setTimeout(() => {
      pendingExportRequests.delete(requestId);
      resolve({
        ok: false,
        error:
          'Tempo esgotado ao enviar a ficha para o Roll20. Verifique se a mesa do Roll20 está aberta.',
      });
    }, REQUEST_TIMEOUT_MS);

    pendingExportRequests.set(requestId, { resolve, timer });
    postToExtension({
      source: SKYFALL_WEB_SOURCE,
      type: 'SKYFALL_EXPORT_SHEET',
      requestId,
      mode: options.mode,
      targetRoll20CharId: options.targetRoll20CharId,
      mergeOptions,
      payload,
      targetTabId: options.targetTabId ?? statusState.activeTabId,
    });
  });
}
