import type {
  AbilityBlock,
  DiceRollResult,
  DiceRollSpec,
  SpellDefinition,
} from '@/types';

export type Roll20RollMode = 'native' | 'mirror';

export interface Roll20VitalsSyncSettings {
  /** Barra 1 do Token (`pvatuais` + `pontosdevida`). */
  syncHp: boolean;
  /** Soma PV Temporário em `pvatuais` (ex.: 12/10) e atualiza `pvtemporario`. */
  syncTempHp: boolean;
  /** Barra 2 do Token (`character_enfase_atual` + `character_enfase_final`). */
  syncEp: boolean;
  /** Soma PE Temporário em `character_enfase_atual` (ex.: 12/10) e grava `character_enfase_temporaria`. */
  syncTempEp: boolean;
  /** Barra 3 do Token (`pontos_de_sombra` 5..0 restantes) + checkboxes `shadowcheck_um..cinco` (gastos). */
  syncShadow: boolean;
  /** Escuta alterações feitas no Roll20 (ex.: Mestre editando barras do Token) e reflete no FichaSkyfall. */
  bidirectional: boolean;
}

export const DEFAULT_ROLL20_VITALS_SETTINGS: Roll20VitalsSyncSettings = {
  syncHp: true,
  syncTempHp: true,
  syncEp: true,
  syncTempEp: true,
  syncShadow: true,
  bidirectional: false,
};

export interface Roll20VitalsPayload {
  currentHp: number;
  maxHp: number;
  tempHp: number;
  currentEp: number;
  maxEp: number;
  tempEp: number;
  shadowPointsSpent: number;
}

export interface Roll20AttributeEntry {
  name: string;
  current: string;
  max?: string;
}

export type Roll20RepeatingRow = Record<string, string>;

export interface Roll20SkyfallCharacterPayload {
  schemaVersion: 1;
  targetSheet: 'skyfallofficial';
  exportedAt: string;
  sourceSheetId: string;
  characterName: string;
  attributes: Roll20AttributeEntry[];
  repeating: {
    attacks: Roll20RepeatingRow[];
    actions: Roll20RepeatingRow[];
    spells: Roll20RepeatingRow[];
    equipment: Roll20RepeatingRow[];
    characteristics: Roll20RepeatingRow[];
  };
  warnings: string[];
}

export interface Roll20MergeOptions {
  /** Preserva PV/PE atuais, Sombra, Morte, Catarse e moedas já alteradas na mesa do Roll20. */
  preserveSessionState: boolean;
  inPlayerJournals: 'all' | 'none';
}

export const DEFAULT_ROLL20_MERGE_OPTIONS: Roll20MergeOptions = {
  preserveSessionState: true,
  inPlayerJournals: 'all',
};

export interface Roll20FormatOptions {
  whisper?: boolean;
  useOfficialTemplate?: boolean;
  sendToTracker?: boolean;
}

export interface Roll20RollContext {
  characterName: string;
  range?: string;
  isInitiative?: boolean;
  isCriticalDamage?: boolean;
  catharsisNote?: string;
}

export interface Roll20TabInfo {
  tabId: number;
  title: string;
  url?: string;
  isGm: boolean;
  hasOfficialSheet: boolean;
}

export interface Roll20CharacterSummary {
  id: string;
  name: string;
  controlledBy: string;
  canEdit: boolean;
}

export interface Roll20BridgeStatus {
  extensionDetected: boolean;
  extensionVersion?: string;
  roll20Tabs: Roll20TabInfo[];
  activeTabId?: number;
}

export interface Roll20ExportResult {
  ok: boolean;
  action?: 'created' | 'updated';
  roll20CharId?: string;
  characterName?: string;
  warnings?: string[];
  error?: string;
}

export type Roll20CardPayload =
  | { kind: 'ability'; ability: AbilityBlock }
  | { kind: 'spell'; spell: SpellDefinition }
  | { kind: 'characteristic'; name: string; description: string };

export const SKYFALL_WEB_SOURCE = 'ficha-skyfall-web' as const;
export const SKYFALL_EXT_SOURCE = 'ficha-skyfall-ext' as const;

export type SkyfallToExtMessage =
  | {
      source: typeof SKYFALL_WEB_SOURCE;
      type: 'SKYFALL_EXT_PING';
      requestId?: string;
    }
  | {
      source: typeof SKYFALL_WEB_SOURCE;
      type: 'SKYFALL_ROLL_EVENT';
      sheetId: string;
      characterName: string;
      rollMode: Roll20RollMode;
      commandOfficial: string;
      commandDefault: string;
      spec?: DiceRollSpec;
      result?: DiceRollResult;
      targetTabId?: number;
    }
  | {
      source: typeof SKYFALL_WEB_SOURCE;
      type: 'SKYFALL_CARD_EVENT';
      sheetId: string;
      characterName: string;
      commandOfficial: string;
      commandDefault: string;
      targetTabId?: number;
    }
  | {
      source: typeof SKYFALL_WEB_SOURCE;
      type: 'SKYFALL_VITALS_SYNC';
      sheetId: string;
      characterName: string;
      roll20CharId?: string;
      vitals: Roll20VitalsPayload;
      vitalsSettings?: Roll20VitalsSyncSettings;
      targetTabId?: number;
    }
  | {
      source: typeof SKYFALL_WEB_SOURCE;
      type: 'SKYFALL_LIST_CHARACTERS';
      requestId: string;
      targetTabId?: number;
    }
  | {
      source: typeof SKYFALL_WEB_SOURCE;
      type: 'SKYFALL_EXPORT_SHEET';
      requestId: string;
      mode: 'create' | 'update';
      targetRoll20CharId?: string;
      mergeOptions: Roll20MergeOptions;
      payload: Roll20SkyfallCharacterPayload;
      targetTabId?: number;
    };

export type ExtToSkyfallMessage =
  | {
      source: typeof SKYFALL_EXT_SOURCE;
      type: 'SKYFALL_EXT_PONG';
      requestId?: string;
      version: string;
      roll20Tabs: Roll20TabInfo[];
    }
  | {
      source: typeof SKYFALL_EXT_SOURCE;
      type: 'ROLL20_CHARACTERS_LIST';
      requestId: string;
      ok: boolean;
      isGm: boolean;
      characters: Roll20CharacterSummary[];
      error?: string;
    }
  | {
      source: typeof SKYFALL_EXT_SOURCE;
      type: 'ROLL20_EXPORT_RESULT';
      requestId: string;
      result: Roll20ExportResult;
    }
  | {
      source: typeof SKYFALL_EXT_SOURCE;
      type: 'ROLL20_VITALS_CHANGED';
      roll20CharId: string;
      characterName: string;
      vitals: Partial<Roll20VitalsPayload>;
    };
