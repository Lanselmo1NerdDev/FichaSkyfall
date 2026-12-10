export type AttributeKey = 'FOR' | 'DES' | 'CON' | 'INT' | 'SAB' | 'CAR';

export const ATTRIBUTE_KEYS: readonly AttributeKey[] = [
  'FOR',
  'DES',
  'CON',
  'INT',
  'SAB',
  'CAR',
] as const;

export const PHYSICAL_ATTRIBUTES: readonly AttributeKey[] = [
  'FOR',
  'DES',
  'CON',
] as const;

export const MENTAL_ATTRIBUTES: readonly AttributeKey[] = [
  'INT',
  'SAB',
  'CAR',
] as const;

export const ATTRIBUTE_LABELS: Record<AttributeKey, string> = {
  FOR: 'Força',
  DES: 'Destreza',
  CON: 'Constituição',
  INT: 'Inteligência',
  SAB: 'Sabedoria',
  CAR: 'Carisma',
};

export type SpellcastingAttributeKey = 'INT' | 'SAB' | 'CAR';

export type AttributeGenerationMethod = 'fixed' | 'rolled' | 'in_order';

/** Valores fixos oficiais (p. 153): +3, +2, +1, +1, +0, -1 (+1 livre, máx +3) */
export const FIXED_ATTRIBUTE_VALUES: readonly number[] = [
  3, 2, 1, 1, 0, -1,
] as const;

export const MAX_INITIAL_FIXED_ATTRIBUTE = 3;
export const MAX_ATTRIBUTE_VALUE = 5;

export type AttributeRecord = Record<AttributeKey, number>;
