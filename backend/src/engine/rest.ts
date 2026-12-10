import type { SkyfallSheet } from '@/types';
import { recalculateSheet } from './recalculateSheet';
import type { RngFn } from './dice';

export interface ShortRestResult {
  sheet: SkyfallSheet;
  hpRecovered: number;
  epRecovered: number;
  hitDiceSpent: number;
  hitDiceRolls: number[];
  warning?: string;
}

export interface LongRestResult {
  sheet: SkyfallSheet;
  hpRecovered: number;
  epRecovered: number;
  hitDiceRecovered: number;
}

function getPrimaryHitDie(sheet: SkyfallSheet): number {
  if (sheet.computed.hitDiceByClass.combatente.count > 0) return 10;
  if (sheet.computed.hitDiceByClass.especialista.count > 0) return 8;
  return 6;
}

/**
 * Descanso Curto (p. 60):
 * - Máximo de 2 descansos curtos antes de um Descanso Longo.
 * - Pode gastar até `proficiência` Dados de Vida: recupera `dado + CON` PV por dado.
 * - Recupera `proficiência + (proficiência × dados gastos)` Pontos de Ênfase.
 * - Pontos temporários encerram no início do descanso (p. 22).
 */
export function applyShortRest(
  sheet: SkyfallSheet,
  hitDiceToSpend: number,
  rolledHitDiceValues?: readonly number[],
  rng: RngFn = Math.random
): ShortRestResult {
  const recalculated = recalculateSheet(sheet);
  if (recalculated.session.shortRestsSinceLong >= 2) {
    return {
      sheet: recalculated,
      hpRecovered: 0,
      epRecovered: 0,
      hitDiceSpent: 0,
      hitDiceRolls: [],
      warning:
        'Limite de 2 descansos curtos atingido. É necessário realizar um Descanso Longo.',
    };
  }

  const prof = recalculated.computed.proficiencyBonus;
  const availableHitDice = Math.max(
    0,
    recalculated.computed.totalHitDice - recalculated.session.hitDiceUsed
  );
  const actualSpent = Math.max(
    0,
    Math.min(hitDiceToSpend, prof, availableHitDice)
  );
  const con = recalculated.computed.effectiveAttributes.CON;
  const primaryDie = getPrimaryHitDie(recalculated);

  let hpGain = 0;
  const hitDiceRolls: number[] = [];
  for (let i = 0; i < actualSpent; i += 1) {
    const roll =
      rolledHitDiceValues?.[i] ?? Math.floor(rng() * primaryDie) + 1;
    hitDiceRolls.push(roll);
    hpGain += Math.max(1, roll + con);
  }

  const epGain = prof + prof * actualSpent;
  const newHp = Math.min(
    recalculated.computed.maxHp,
    recalculated.session.currentHp + hpGain
  );
  const newEp = Math.min(
    recalculated.computed.maxEp,
    recalculated.session.currentEp + epGain
  );

  const nextSheet: SkyfallSheet = {
    ...recalculated,
    updatedAt: new Date().toISOString(),
    session: {
      ...recalculated.session,
      currentHp: newHp,
      tempHp: 0,
      currentEp: newEp,
      tempEp: 0,
      hitDiceUsed: recalculated.session.hitDiceUsed + actualSpent,
      shortRestsSinceLong: recalculated.session.shortRestsSinceLong + 1,
    },
  };

  return {
    sheet: nextSheet,
    hpRecovered: newHp - recalculated.session.currentHp,
    epRecovered: newEp - recalculated.session.currentEp,
    hitDiceSpent: actualSpent,
    hitDiceRolls,
  };
}

/**
 * Descanso Longo (p. 60):
 * - Recupera todos os PV e todos os PE.
 * - Recupera Dados de Vida iguais ao bônus de proficiência.
 * - Zera contador de descansos curtos e pontos temporários.
 */
export function applyLongRest(sheet: SkyfallSheet): LongRestResult {
  const recalculated = recalculateSheet(sheet);
  const prof = recalculated.computed.proficiencyBonus;

  const hpRecovered = Math.max(
    0,
    recalculated.computed.maxHp - recalculated.session.currentHp
  );
  const epRecovered = Math.max(
    0,
    recalculated.computed.maxEp - recalculated.session.currentEp
  );
  const newHitDiceUsed = Math.max(0, recalculated.session.hitDiceUsed - prof);
  const hitDiceRecovered = recalculated.session.hitDiceUsed - newHitDiceUsed;

  const nextSheet: SkyfallSheet = {
    ...recalculated,
    updatedAt: new Date().toISOString(),
    session: {
      ...recalculated.session,
      currentHp: recalculated.computed.maxHp,
      tempHp: 0,
      currentEp: recalculated.computed.maxEp,
      tempEp: 0,
      hitDiceUsed: newHitDiceUsed,
      shortRestsSinceLong: 0,
    },
  };

  return {
    sheet: nextSheet,
    hpRecovered,
    epRecovered,
    hitDiceRecovered,
  };
}
