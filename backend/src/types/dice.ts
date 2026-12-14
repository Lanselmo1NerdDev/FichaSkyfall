import type { AttributeKey } from './attributes';

export type RollAdvantageMode = 'normal' | 'advantage' | 'disadvantage';

export interface DiceRollSpec {
  label: string;
  kind: 'test' | 'attack' | 'damage' | 'catharsis' | 'custom';
  diceCount?: number;
  diceSides?: number;
  modifier: number;
  advantage?: RollAdvantageMode;
  attributeUsed?: AttributeKey;
  amplifyThreshold?: number;
  damageDiceFormula?: string; // Ex: "1d8+3" ou "2d6+4"
}

export interface CatharsisIntervention {
  dieRoll: number; // 1..6
  mode: 'add' | 'subtract';
}

export interface DiceRollResult {
  id: string;
  timestamp: string;
  label: string;
  kind: DiceRollSpec['kind'];
  diceCount?: number;
  diceSides?: number;
  rolls: number[];
  rollSets?: number[][];
  chosenRoll: number;
  modifier: number;
  catharsisInterventions: CatharsisIntervention[];
  total: number;
  naturalD20?: number;
  isCriticalHit: boolean;
  isCriticalMiss: boolean;
  triggeredAmplify: boolean;
  amplifyThreshold?: number;
  advantage: RollAdvantageMode;
}
