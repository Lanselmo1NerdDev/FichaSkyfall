import type { AttributeKey } from './attributes';

/** 15 perícias fixas do Livro 1.0 (p. 27–28) — a 16ª é Aptidão (múltiplas instâncias). */
export type SkillId =
  | 'apresentacao'
  | 'arcanismo'
  | 'cultura'
  | 'diplomacia'
  | 'doutrinas'
  | 'furtividade'
  | 'intimidacao'
  | 'intuicao'
  | 'magitec'
  | 'malandragem'
  | 'manipulacao'
  | 'medicina'
  | 'natureza'
  | 'percepcao'
  | 'preparo_fisico';

export type ProficiencyRank = 'none' | 'proficient' | 'expert';

export interface SkillDefinition {
  id: SkillId;
  name: string;
  defaultAttribute: AttributeKey;
  alternateAttributes?: AttributeKey[];
  description: string;
}

export interface AptitudeEntry {
  id: string;
  name: string;
  rank: ProficiencyRank;
  defaultAttribute: AttributeKey;
  bonus?: number;
}
