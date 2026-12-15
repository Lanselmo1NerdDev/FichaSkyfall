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
  damageType?: string; // Ex: "Cortante"
  amplifyDamageFormula?: string; // Ex: "1d6", "1d8", "1d10"
  attackRollValue?: number; // Valor efetivo do dado de ataque (d20 + Catarse) para validar Ampliar
  attackNaturalD20?: number; // Valor natural do d20 de ataque (20 = crítico)
  includeAmplifyDamage?: boolean; // Fallback explícito caso não haja attackRollValue
  isCriticalDamage?: boolean; // Dobra dados de dano (exceto Catarse)
}

export interface DiceRollGroup {
  label?: string;
  diceCount: number;
  diceSides: number;
  rolls: number[];
  subtotal: number;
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
  diceGroups?: DiceRollGroup[];
  chosenRoll: number;
  modifier: number;
  catharsisInterventions: CatharsisIntervention[];
  total: number;
  naturalD20?: number;
  isCriticalHit: boolean;
  isCriticalMiss: boolean;
  triggeredAmplify: boolean;
  amplifyThreshold?: number;
  amplifyDamageFormula?: string;
  damageDiceFormula?: string;
  damageType?: string;
  attackRollValue?: number;
  advantage: RollAdvantageMode;
}
