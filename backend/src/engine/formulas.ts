import type { ClassId, ClassLevelRecord, InventoryItem } from '@/types';

/** Tabela 1-1 (p. 20): Nível 1–4 = +2, 5–8 = +3, 9–12 = +4 */
export function getProficiencyBonus(level: number): number {
  const clamped = Math.max(1, Math.min(12, Math.floor(level)));
  if (clamped <= 4) return 2;
  if (clamped <= 8) return 3;
  return 4;
}

/** Tabela 3-1 (p. 219): Limite de Volume por FOR */
export function getMaxVolume(strength: number): number {
  if (strength <= 0) {
    return Math.max(0, 16 + strength * 2);
  }
  return 16 + strength * 3;
}

/** Limite de Fragmentação Arcana (p. 241): CAR + (proficiência × 2) */
export function getArcaneFragmentLimit(
  charisma: number,
  proficiencyBonus: number
): number {
  return Math.max(0, charisma + proficiencyBonus * 2);
}

/** Bônus de INT (p. 19, 155): 1 truque mágico ou 1 perícia para cada +2 positivos */
export function getIntBonusChoices(intelligence: number): number {
  if (intelligence <= 0) return 0;
  return Math.floor(intelligence / 2);
}

/** Reduzindo sua Sombra (p. 24): >=3 metade cura mágica, >=5 bloqueada */
export function getShadowHealingStatus(
  shadowPointsSpent: number
): 'normal' | 'halved' | 'blocked' {
  if (shadowPointsSpent >= 5) return 'blocked';
  if (shadowPointsSpent >= 3) return 'halved';
  return 'normal';
}

/** Progressão de Ataque Poderoso do Combatente (p. 131) */
export function getCombatentePowerfulAttack(
  combatenteLevel: number
): { threshold: number; bonusDice: string } | undefined {
  if (combatenteLevel <= 0) return undefined;
  if (combatenteLevel <= 2) return { threshold: 15, bonusDice: '1d6' };
  if (combatenteLevel <= 5) return { threshold: 15, bonusDice: '1d8' };
  if (combatenteLevel <= 8) return { threshold: 12, bonusDice: '1d8' };
  if (combatenteLevel <= 11) return { threshold: 12, bonusDice: '1d10' };
  return { threshold: 10, bonusDice: '1d10' };
}

export function getClassLevelsMap(
  classLevels: readonly ClassLevelRecord[]
): Record<ClassId, number> {
  const map: Record<ClassId, number> = {
    combatente: 0,
    especialista: 0,
    ocultista: 0,
  };
  for (const entry of classLevels) {
    map[entry.classId] += 1;
  }
  return map;
}

export function getItemByInstanceId(
  inventory: readonly InventoryItem[],
  instanceId?: string
): InventoryItem | undefined {
  if (!instanceId) return undefined;
  return inventory.find((it) => it.instanceId === instanceId);
}

export function isProficientWithEquipmentCategory(
  category: InventoryItem['category'],
  itemName: string,
  proficiencies: readonly string[]
): boolean {
  const norm = new Set(proficiencies.map((p) => p.toLowerCase()));
  if (category === 'arma_simples') return norm.has('armas simples');
  if (category === 'arma_marcial') return norm.has('armas marciais') || norm.has(itemName.toLowerCase());
  if (category === 'arma_fogo') return norm.has('armas de fogo') || norm.has(itemName.toLowerCase());
  if (category === 'arma_regional') return norm.has('armas regionais') || norm.has(itemName.toLowerCase());
  if (category === 'armadura_leve') return norm.has('armaduras leves');
  if (category === 'armadura_pesada') return norm.has('armaduras pesadas');
  if (category === 'escudo') return norm.has('escudos');
  return true;
}
