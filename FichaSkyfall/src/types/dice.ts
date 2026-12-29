import type { AttributeKey } from './attributes';

export type RollAdvantageMode = 'normal' | 'advantage' | 'disadvantage';

export interface BonusDieSpec {
  formula: string; // Ex: "1d4", "1d6", "+10"
  label?: string;
}

export interface BonusDieRollResult {
  label: string;
  formula: string;
  rolls: number[];
  subtotal: number;
}

export interface DiceRollSpec {
  label: string;
  kind: 'test' | 'attack' | 'damage' | 'catharsis' | 'custom';
  diceCount?: number;
  diceSides?: number;
  modifier: number;
  advantage?: RollAdvantageMode;
  /** Dado(s) extra(s) ao rolar com vantagem/desvantagem (ex.: Persistência Élfica -> 3d20) */
  extraAdvantageDice?: number;
  /** Dados ou bônus extras de efeitos ativos (ex.: Orientação +1d4, Rato de Biblioteca +1d6, Arma Elemental +1d4) */
  bonusDice?: BonusDieSpec[];
  /** Rótulos de efeitos ativos / condições aplicados automaticamente nesta rolagem */
  appliedEffectLabels?: string[];
  attributeUsed?: AttributeKey;
  amplifyThreshold?: number;
  damageDiceFormula?: string; // Ex: "1d8+3" ou "2d6+4"
  damageType?: string; // Ex: "Cortante"
  amplifyDamageFormula?: string; // Ex: "1d6", "1d8", "1d10"
  /** Dados extras de dano de efeitos ativos que acompanham o ataque para o botão Rolar Dano */
  extraDamageDice?: BonusDieSpec[];
  attackRollValue?: number; // Valor efetivo do dado de ataque (d20 + Catarse) para validar Ampliar
  attackNaturalD20?: number; // Valor natural do d20 de ataque (20 = crítico)
  includeAmplifyDamage?: boolean; // Fallback explícito caso não haja attackRollValue
  isCriticalDamage?: boolean; // Dobra dados de dano (exceto Catarse)
  /** Quando true, intervenções de Catarse nesta rolagem rolam 2d6 mantendo o maior (ex.: Adaptável do Elfe) */
  catharsisAdvantage?: boolean;
  catharsisAdvantageLabel?: string;
}

export interface DiceRollGroup {
  label?: string;
  diceCount: number;
  diceSides: number;
  rolls: number[];
  subtotal: number;
}

export interface CatharsisIntervention {
  dieRoll: number; // 1..6 (maior valor se rolado com vantagem)
  rolls?: number[]; // [r1, r2] quando rolado com vantagem (ex.: Adaptável)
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
  bonusDiceRolls?: BonusDieRollResult[];
  appliedEffectLabels?: string[];
  chosenRoll: number;
  modifier: number;
  catharsisInterventions: CatharsisIntervention[];
  catharsisAdvantage?: boolean;
  catharsisAdvantageLabel?: string;
  total: number;
  naturalD20?: number;
  isCriticalHit: boolean;
  isCriticalMiss: boolean;
  triggeredAmplify: boolean;
  amplifyThreshold?: number;
  amplifyDamageFormula?: string;
  damageDiceFormula?: string;
  damageType?: string;
  extraDamageDice?: BonusDieSpec[];
  attackRollValue?: number;
  advantage: RollAdvantageMode;
  /** Preenchido quando a rolagem foi enviada à ponte do Roll20 ('native' = Dados 3D no Roll20, 'mirror' = espelhada). */
  sentToRoll20Mode?: 'native' | 'mirror';
}
