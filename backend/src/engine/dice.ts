import type { DiceRollResult, DiceRollSpec } from '@/types';
import { convertRollTotalToAttribute } from '@/types';

export type RngFn = () => number;

function rollDie(sides: number, rng: RngFn = Math.random): number {
  return Math.floor(rng() * sides) + 1;
}

/**
 * Executa uma rolagem de Skyfall RPG (d20 com Vantagem/Desvantagem, Crítico 20,
 * Erro Crítico 1, verificação de Ampliar X+ ou rolagem customizada XdY).
 */
export function rollDice(
  spec: DiceRollSpec,
  rng: RngFn = Math.random
): DiceRollResult {
  const advantage = spec.advantage ?? 'normal';
  const isD20Roll = spec.kind === 'test' || spec.kind === 'attack';

  if (isD20Roll) {
    const rolls =
      advantage === 'normal'
        ? [rollDie(20, rng)]
        : [rollDie(20, rng), rollDie(20, rng)];

    const chosenRoll =
      advantage === 'advantage'
        ? Math.max(...rolls)
        : advantage === 'disadvantage'
          ? Math.min(...rolls)
          : rolls[0]!;

    const total = chosenRoll + spec.modifier;
    const isCriticalHit = chosenRoll === 20;
    const isCriticalMiss = chosenRoll === 1;
    const triggeredAmplify =
      typeof spec.amplifyThreshold === 'number'
        ? chosenRoll >= spec.amplifyThreshold
        : false;

    return {
      id: crypto.randomUUID(),
      timestamp: new Date().toISOString(),
      label: spec.label,
      kind: spec.kind,
      rolls,
      chosenRoll,
      modifier: spec.modifier,
      catharsisInterventions: [],
      total,
      naturalD20: chosenRoll,
      isCriticalHit,
      isCriticalMiss,
      triggeredAmplify,
      amplifyThreshold: spec.amplifyThreshold,
      advantage,
    };
  }

  const count = spec.diceCount ?? 1;
  const sides = spec.diceSides ?? 6;
  const rolls = Array.from({ length: count }, () => rollDie(sides, rng));
  const sum = rolls.reduce((a, b) => a + b, 0);

  return {
    id: crypto.randomUUID(),
    timestamp: new Date().toISOString(),
    label: spec.label,
    kind: spec.kind,
    rolls,
    chosenRoll: sum,
    modifier: spec.modifier,
    catharsisInterventions: [],
    total: sum + spec.modifier,
    isCriticalHit: false,
    isCriticalMiss: false,
    triggeredAmplify: false,
    advantage: 'normal',
  };
}

/**
 * Intervenção de Catarse (p. 21):
 * Lança 1d6 e soma ou subtrai do resultado final.
 * IMPORTANTE (p. 21): o dado de catarse também conta para efeitos de Ampliar X+
 * somado ao resultado do d20!
 */
export function applyCatharsisToRoll(
  result: DiceRollResult,
  mode: 'add' | 'subtract',
  rng: RngFn = Math.random
): DiceRollResult {
  const dieRoll = rollDie(6, rng);
  const delta = mode === 'add' ? dieRoll : -dieRoll;
  const nextInterventions = [...result.catharsisInterventions, { dieRoll, mode }];
  const catharsisSum = nextInterventions.reduce(
    (sum, item) => sum + (item.mode === 'add' ? item.dieRoll : -item.dieRoll),
    0
  );

  const effectiveD20ForAmplify =
    typeof result.naturalD20 === 'number'
      ? result.naturalD20 + catharsisSum
      : undefined;

  const triggeredAmplify =
    typeof result.amplifyThreshold === 'number' &&
    typeof effectiveD20ForAmplify === 'number'
      ? effectiveD20ForAmplify >= result.amplifyThreshold
      : result.triggeredAmplify;

  return {
    ...result,
    catharsisInterventions: nextInterventions,
    total: result.total + delta,
    triggeredAmplify,
  };
}

/**
 * Rolagem oficial de 6 atributos (4d6 descarta menor, p. 153–154):
 * - Convencional: rerrola o menor valor até soma >= +6.
 * - Em Ordem (Arriscado): rerrola o menor valor até soma >= +4.
 */
export function rollAttributePool(
  method: 'rolled' | 'in_order',
  rng: RngFn = Math.random
): { rawTotals: number[]; modifiers: number[]; rerollsPerformed: number } {
  const roll4d6kh3 = () => {
    const dice = [rollDie(6, rng), rollDie(6, rng), rollDie(6, rng), rollDie(6, rng)];
    dice.sort((a, b) => b - a);
    return dice[0]! + dice[1]! + dice[2]!;
  };

  const minSum = method === 'rolled' ? 6 : 4;
  const rawTotals = Array.from({ length: 6 }, roll4d6kh3);
  const modifiers = rawTotals.map(convertRollTotalToAttribute);
  let rerollsPerformed = 0;

  while (modifiers.reduce((a, b) => a + b, 0) < minSum && rerollsPerformed < 50) {
    let minIdx = 0;
    for (let i = 1; i < modifiers.length; i += 1) {
      if (modifiers[i]! < modifiers[minIdx]!) {
        minIdx = i;
      }
    }
    rawTotals[minIdx] = roll4d6kh3();
    modifiers[minIdx] = convertRollTotalToAttribute(rawTotals[minIdx]!);
    rerollsPerformed += 1;
  }

  return { rawTotals, modifiers, rerollsPerformed };
}
