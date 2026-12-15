import type { DiceRollGroup, DiceRollResult, DiceRollSpec } from '@/types';
import { convertRollTotalToAttribute } from '@/types';

export type RngFn = () => number;

export interface ParsedDiceTerm {
  diceCount: number;
  diceSides: number;
  sign: 1 | -1;
}

export interface ParsedDamageFormula {
  terms: ParsedDiceTerm[];
  flatModifier: number;
}

function rollDie(sides: number, rng: RngFn = Math.random): number {
  return Math.floor(rng() * sides) + 1;
}

/**
 * Divide fórmulas alternativas de armas duplas/versáteis (ex: "1d6/1d8+2" -> ["1d6+2", "1d8+2"]).
 */
export function splitDamageFormulaAlternatives(formula: string): string[] {
  const trimmed = formula.trim();
  if (!trimmed) return [];
  if (!trimmed.includes('/')) return [trimmed];

  const sharedModMatch = trimmed.match(
    /^(\d+d\d+)\s*\/\s*(\d+d\d+)(\s*[+-]\s*\d+)?$/i
  );
  if (sharedModMatch) {
    const mod = sharedModMatch[3] ? sharedModMatch[3].replace(/\s+/g, '') : '';
    return [`${sharedModMatch[1]}${mod}`, `${sharedModMatch[2]}${mod}`];
  }

  return trimmed
    .split('/')
    .map((part) => part.trim())
    .filter(Boolean);
}

/**
 * Faz parse de fórmulas de dano como "1d8", "1d8+3", "2d6-1", "1d8+1d4+2" ou "+1d6".
 */
export function parseDamageFormula(formula: string): ParsedDamageFormula {
  const primary = splitDamageFormulaAlternatives(formula)[0] ?? '';
  const compact = primary.replace(/\s+/g, '');
  const terms: ParsedDiceTerm[] = [];
  let flatModifier = 0;

  const tokenRegex = /([+-]?)(?:(\d+)d(\d+)|(\d+))/gi;
  let match: RegExpExecArray | null;
  while ((match = tokenRegex.exec(compact)) !== null) {
    const sign: 1 | -1 = match[1] === '-' ? -1 : 1;
    if (match[2] && match[3]) {
      const diceCount = Math.max(1, Math.min(100, Number.parseInt(match[2], 10)));
      const diceSides = Math.max(2, Math.min(1000, Number.parseInt(match[3], 10)));
      terms.push({ diceCount, diceSides, sign });
    } else if (match[4]) {
      flatModifier += sign * Number.parseInt(match[4], 10);
    }
  }

  return { terms, flatModifier };
}

/**
 * Executa uma rolagem de Skyfall RPG (d20 com Vantagem/Desvantagem, Crítico 20,
 * Erro Crítico 1, verificação de Ampliar X+, dano de arma com Ampliar/Crítico
 * ou rolagem customizada XdY com soma ou Vantagem/Desvantagem em qualquer dado).
 */
export function rollDice(
  spec: DiceRollSpec,
  rng: RngFn = Math.random
): DiceRollResult {
  if (spec.kind === 'damage' && spec.damageDiceFormula) {
    const parsedBase = parseDamageFormula(spec.damageDiceFormula);
    const hasAmplifyFormula = Boolean(spec.amplifyDamageFormula?.trim());
    const amplifyTriggered =
      hasAmplifyFormula &&
      (typeof spec.amplifyThreshold === 'number' &&
      typeof spec.attackRollValue === 'number'
        ? spec.attackRollValue >= spec.amplifyThreshold
        : Boolean(spec.includeAmplifyDamage));

    const parsedAmplify =
      amplifyTriggered && spec.amplifyDamageFormula
        ? parseDamageFormula(spec.amplifyDamageFormula)
        : undefined;

    const isCriticalDamage = Boolean(
      spec.isCriticalDamage || spec.attackNaturalD20 === 20
    );
    const diceMultiplier = isCriticalDamage ? 2 : 1;

    const diceGroups: DiceRollGroup[] = [];

    for (const term of parsedBase.terms) {
      const count = Math.min(100, term.diceCount * diceMultiplier);
      const rolls = Array.from({ length: count }, () => rollDie(term.diceSides, rng));
      const rawSum = rolls.reduce((a, b) => a + b, 0);
      diceGroups.push({
        label: isCriticalDamage ? 'Crítico 2×' : undefined,
        diceCount: count,
        diceSides: term.diceSides,
        rolls,
        subtotal: term.sign * rawSum,
      });
    }

    if (parsedAmplify) {
      const amplifyBaseLabel =
        typeof spec.amplifyThreshold === 'number'
          ? `Ampliar ${spec.amplifyThreshold}+`
          : 'Ampliar';
      for (const term of parsedAmplify.terms) {
        const count = Math.min(100, term.diceCount * diceMultiplier);
        const rolls = Array.from({ length: count }, () => rollDie(term.diceSides, rng));
        const rawSum = rolls.reduce((a, b) => a + b, 0);
        diceGroups.push({
          label: isCriticalDamage
            ? `${amplifyBaseLabel} · Crítico 2×`
            : amplifyBaseLabel,
          diceCount: count,
          diceSides: term.diceSides,
          rolls,
          subtotal: term.sign * rawSum,
        });
      }
    }

    const allRolls = diceGroups.flatMap((g) => g.rolls);
    const diceSum = diceGroups.reduce((sum, g) => sum + g.subtotal, 0);
    const totalModifier =
      parsedBase.flatModifier +
      (parsedAmplify?.flatModifier ?? 0) +
      spec.modifier;
    const primaryGroup = diceGroups[0];

    return {
      id: crypto.randomUUID(),
      timestamp: new Date().toISOString(),
      label: spec.label,
      kind: 'damage',
      diceCount: primaryGroup?.diceCount ?? 0,
      diceSides: primaryGroup?.diceSides,
      rolls: allRolls,
      diceGroups,
      chosenRoll: diceSum,
      modifier: totalModifier,
      catharsisInterventions: [],
      total: diceSum + totalModifier,
      isCriticalHit: isCriticalDamage,
      isCriticalMiss: false,
      triggeredAmplify: amplifyTriggered,
      amplifyThreshold: spec.amplifyThreshold,
      ...(amplifyTriggered && spec.amplifyDamageFormula
        ? { amplifyDamageFormula: spec.amplifyDamageFormula }
        : {}),
      damageDiceFormula: spec.damageDiceFormula,
      ...(spec.damageType ? { damageType: spec.damageType } : {}),
      ...(typeof spec.attackRollValue === 'number'
        ? { attackRollValue: spec.attackRollValue }
        : {}),
      advantage: 'normal',
    };
  }

  const weaponMeta = {
    ...(spec.damageDiceFormula ? { damageDiceFormula: spec.damageDiceFormula } : {}),
    ...(spec.damageType ? { damageType: spec.damageType } : {}),
    ...(spec.amplifyDamageFormula
      ? { amplifyDamageFormula: spec.amplifyDamageFormula }
      : {}),
  };

  const isD20Kind = spec.kind === 'test' || spec.kind === 'attack';
  const count = spec.diceCount ?? 1;
  const sides = spec.diceSides ?? (isD20Kind ? 20 : 6);
  // Crítico (20 natural) e Falha Crítica (1 natural) avaliam apenas o dado base 1d20 antes do modificador
  const isSingleD20Roll = spec.kind !== 'catharsis' && count === 1 && sides === 20;

  // Catarse sempre rola 1d6 normal (p. 21-22)
  const advantage =
    spec.kind === 'catharsis' ? 'normal' : (spec.advantage ?? 'normal');

  if (advantage !== 'normal') {
    if (count === 1) {
      const rolls = [rollDie(sides, rng), rollDie(sides, rng)];
      const chosenRoll =
        advantage === 'advantage' ? Math.max(...rolls) : Math.min(...rolls);
      const total = chosenRoll + spec.modifier;

      return {
        id: crypto.randomUUID(),
        timestamp: new Date().toISOString(),
        label: spec.label,
        kind: spec.kind,
        diceCount: count,
        diceSides: sides,
        rolls,
        chosenRoll,
        modifier: spec.modifier,
        catharsisInterventions: [],
        total,
        naturalD20: isSingleD20Roll ? chosenRoll : undefined,
        isCriticalHit: isSingleD20Roll ? chosenRoll === 20 : false,
        isCriticalMiss: isSingleD20Roll ? chosenRoll === 1 : false,
        triggeredAmplify:
          isSingleD20Roll && typeof spec.amplifyThreshold === 'number'
            ? chosenRoll >= spec.amplifyThreshold
            : false,
        amplifyThreshold: isSingleD20Roll ? spec.amplifyThreshold : undefined,
        ...weaponMeta,
        advantage,
      };
    }

    // Múltiplos dados com Vantagem/Desvantagem: rola dois conjuntos de NdX e escolhe a maior/menor soma
    const setA = Array.from({ length: count }, () => rollDie(sides, rng));
    const setB = Array.from({ length: count }, () => rollDie(sides, rng));
    const sumA = setA.reduce((a, b) => a + b, 0);
    const sumB = setB.reduce((a, b) => a + b, 0);
    const pickA = advantage === 'advantage' ? sumA >= sumB : sumA <= sumB;
    const chosenSet = pickA ? setA : setB;
    const chosenRoll = pickA ? sumA : sumB;

    return {
      id: crypto.randomUUID(),
      timestamp: new Date().toISOString(),
      label: spec.label,
      kind: spec.kind,
      diceCount: count,
      diceSides: sides,
      rolls: chosenSet,
      rollSets: [setA, setB],
      chosenRoll,
      modifier: spec.modifier,
      catharsisInterventions: [],
      total: chosenRoll + spec.modifier,
      isCriticalHit: false,
      isCriticalMiss: false,
      triggeredAmplify: false,
      ...weaponMeta,
      advantage,
    };
  }

  const rolls = Array.from({ length: count }, () => rollDie(sides, rng));
  const sum = rolls.reduce((a, b) => a + b, 0);

  return {
    id: crypto.randomUUID(),
    timestamp: new Date().toISOString(),
    label: spec.label,
    kind: spec.kind,
    diceCount: count,
    diceSides: sides,
    rolls,
    chosenRoll: sum,
    modifier: spec.modifier,
    catharsisInterventions: [],
    total: sum + spec.modifier,
    naturalD20: isSingleD20Roll ? sum : undefined,
    isCriticalHit: isSingleD20Roll ? sum === 20 : false,
    isCriticalMiss: isSingleD20Roll ? sum === 1 : false,
    triggeredAmplify:
      isSingleD20Roll && typeof spec.amplifyThreshold === 'number'
        ? sum >= spec.amplifyThreshold
        : false,
    amplifyThreshold: isSingleD20Roll ? spec.amplifyThreshold : undefined,
    ...weaponMeta,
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
