import type { SkyfallSheet } from '@/types';
import { recalculateSheet } from './recalculateSheet';

export type StoredSkyfallSheet = Omit<SkyfallSheet, 'computed' | 'appliedBonuses'> & {
  __stripped__: true;
};

export class SheetIntegrityError extends Error {
  constructor(public readonly wipedFields: string[]) {
    super(
      `Salvamento bloqueado: a atualização apagaria dados críticos da ficha (${wipedFields.join(', ')}).`
    );
    this.name = 'SheetIntegrityError';
  }
}

/**
 * Remove campos 100% deriváveis antes de salvar no Supabase ou localStorage.
 * Garante payloads enxutos e faz erratas do catálogo atualizarem fichas antigas
 * automaticamente ao reidratar (padrão `sheetPayloadOptimizer.ts` do Fichas de Nimb).
 */
export function stripSheetForStorage(sheet: SkyfallSheet): StoredSkyfallSheet {
  const { computed: _computed, appliedBonuses: _bonuses, ...rest } = sheet;
  return {
    ...rest,
    __stripped__: true,
  };
}

/** Reidrata uma ficha salva rodando o pipeline determinístico `recalculateSheet`. */
export function rehydrateSheet(stored: StoredSkyfallSheet | SkyfallSheet): SkyfallSheet {
  const copy = { ...stored } as Record<string, unknown>;
  delete copy.__stripped__;

  const candidate: SkyfallSheet = {
    ...(copy as unknown as SkyfallSheet),
    appliedBonuses: [],
    computed: {} as SkyfallSheet['computed'],
  };

  return recalculateSheet(candidate);
}

function hasNonZeroAttributes(sheet: Pick<SkyfallSheet, 'baseAttributes'>): boolean {
  return Object.values(sheet.baseAttributes).some((v) => typeof v === 'number' && v !== 0);
}

function hasSkills(sheet: Pick<SkyfallSheet, 'originSkillGrants' | 'classSkillGrants'>): boolean {
  return sheet.originSkillGrants.length > 0 || sheet.classSkillGrants.length > 0;
}

function hasInventory(sheet: Pick<SkyfallSheet, 'inventory'>): boolean {
  return sheet.inventory.length > 0;
}

/**
 * Guarda de integridade contra corrupção em memória (inspirada no incidente
 * documentado em `sheetPayloadOptimizer.ts` do Fichas de Nimb):
 * bloqueia salvamentos que zerem >= 2 grupos críticos simultaneamente.
 */
export function detectCriticalWipe(
  baseline: Pick<
    SkyfallSheet,
    'baseAttributes' | 'originSkillGrants' | 'classSkillGrants' | 'inventory'
  > | undefined,
  updated: Pick<
    SkyfallSheet,
    'baseAttributes' | 'originSkillGrants' | 'classSkillGrants' | 'inventory'
  >
): string[] {
  if (!baseline) {
    if (!hasNonZeroAttributes(updated) && !hasSkills(updated)) {
      return ['baseAttributes', 'skills'];
    }
    return [];
  }

  const wiped: string[] = [];
  if (hasNonZeroAttributes(baseline) && !hasNonZeroAttributes(updated)) {
    wiped.push('baseAttributes');
  }
  if (hasSkills(baseline) && !hasSkills(updated)) {
    wiped.push('skills');
  }
  if (hasInventory(baseline) && !hasInventory(updated)) {
    wiped.push('inventory');
  }
  return wiped;
}

export function assertSafeToSave(
  baseline: StoredSkyfallSheet | SkyfallSheet | undefined,
  updated: StoredSkyfallSheet | SkyfallSheet
): void {
  const wiped = detectCriticalWipe(baseline, updated);
  if (wiped.length >= 2) {
    throw new SheetIntegrityError(wiped);
  }
}
