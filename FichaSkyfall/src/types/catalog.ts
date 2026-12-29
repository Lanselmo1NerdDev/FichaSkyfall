import type { AttributeKey, SpellcastingAttributeKey } from './attributes';
import type { SkillId } from './skills';
import type { SheetAction, SheetBonus, Requirement } from './sheet';

export type ExpansionPackId = 'sangue-macabro' | 'codinome-ampulheta';
export type ContentPackId = 'core' | ExpansionPackId;

export type CreatureSize =
  | 'Minúsculo'
  | 'Pequeno'
  | 'Médio'
  | 'Grande'
  | 'Enorme'
  | 'Colossal';

export type ActionExecution =
  | 'acao'
  | 'acao_bonus'
  | 'reacao'
  | 'acao_livre'
  | 'especial'
  | 'passiva';

export type DamageType =
  | 'Ácido'
  | 'Contundente'
  | 'Cortante'
  | 'Elétrico'
  | 'Energético'
  | 'Especial'
  | 'Gélido'
  | 'Ígneo'
  | 'Necrótico'
  | 'Perfurante'
  | 'Psíquico'
  | 'Radiante'
  | 'Sônico'
  | 'Venenoso';

export interface AbilityModification {
  costLabel: string; // Ex: "+1 PE", "+0 PE", "1 Catarse"
  kind: 'ADICIONA' | 'MUDA' | 'REMOVE' | 'AMPLIAR';
  amplifyThreshold?: number;
  headerLabel?: string; // Rótulo exato da barra de modificação do livro (ex: "[RASA]", "+1 PC [MUDA]", "[AMPLIAR 15+]")
  text: string;
}

export interface AbilityBlock {
  id: string;
  name: string;
  execution: ActionExecution;
  epCost?: number;
  repeatableCost?: boolean; // Ícone T (1 PE, +1 por uso na cena)
  descriptors: string[];
  range?: string;
  target?: string;
  duration?: string;
  attack?: string;
  trigger?: string;
  hit?: string;
  miss?: string;
  effect?: string;
  special?: string;
  summary: string;
  modifications?: AbilityModification[];
  sheetBonuses?: SheetBonus[];
  sheetActions?: SheetAction[];
}

export interface TalentDefinition {
  id: string;
  name: string;
  sourceType: 'legacy' | 'curse' | 'class' | 'path' | 'general';
  sourceId: string;
  description: string;
  requirements?: Requirement[][];
  repeatable?: boolean;
  ability?: AbilityBlock;
  sheetBonuses?: SheetBonus[];
  sheetActions?: SheetAction[];
}

export interface HeritageSkillChoicesConfig {
  label: string;
  pick: number;
  from?: SkillId[];
}

export interface HeritageTrickChoicesConfig {
  label: string;
  pick: number;
}

export interface HeritageSpellChoicesConfig {
  label: string;
  layer: SpellLayer;
  pick: number;
}

export interface HeritageWeaponProficiencyChoicesConfig {
  label: string;
  category: 'arma_marcial';
  pick: number;
  fallbackIfProficientInCategory?: {
    proficiencyLabel: string;
    category: 'arma_regional';
    pick: number;
  };
}

export interface HeritageAptitudeChoicesConfig {
  label: string;
  pick: number;
}

export interface HeritageProficiencyChoiceConfig {
  label: string;
  fixedOption: {
    id: string;
    label: string;
    proficiency: string;
  };
  weaponOption: {
    label: string;
    category: 'arma_regional' | 'arma_marcial';
    pick: number;
  };
}

export interface HeritageDefinition {
  id: string;
  legacyId: string;
  name: string;
  description: string;
  sizeOverride?: CreatureSize;
  displacementBonus?: number;
  specialMovements?: Partial<Record<'natacao' | 'escalada' | 'voo' | 'escavar', number>>;
  traits: AbilityBlock[];
  skillChoices?: HeritageSkillChoicesConfig;
  trickChoices?: HeritageTrickChoicesConfig;
  spellChoices?: HeritageSpellChoicesConfig;
  fightingStyleChoice?: { label: string };
  aptitudeChoices?: HeritageAptitudeChoicesConfig;
  proficiencyChoice?: HeritageProficiencyChoiceConfig;
  weaponProficiencyChoices?: HeritageWeaponProficiencyChoicesConfig;
  sheetBonuses?: SheetBonus[];
  sheetActions?: SheetAction[];
  packId?: ContentPackId;
}

export type ReferenceArtContext = 'wizard' | 'encyclopedia';

export interface ReferenceArt {
  src: string;
  alt: string;
  caption?: string;
  heritageId?: string;
  curseId?: string;
  legacyId?: string;
  classId?: ClassId;
  pathId?: string;
  backgroundId?: string;
  talentId?: string;
  contexts?: readonly ReferenceArtContext[];
  wizardOrder?: number;
  encyclopediaOrder?: number;
  onlyWhenMatched?: boolean;
  objectPosition?: string;
}

export interface LegacyDefinition {
  id: string;
  name: string;
  packId: ContentPackId;
  summary: string;
  ageText: string;
  size: CreatureSize | 'Pequeno ou Médio';
  displacement: number; // metros (ex: 9)
  melancholy: {
    name: string;
    quote: string;
    description: string;
  };
  traits: AbilityBlock[];
  skillChoices?: HeritageSkillChoicesConfig;
  heritages: HeritageDefinition[];
  talents: TalentDefinition[];
  referenceArt?: ReferenceArt[];
  sheetBonuses?: SheetBonus[];
  sheetActions?: SheetAction[];
}

export interface CurseDefinition {
  id: string;
  name: string;
  packId: ContentPackId;
  summary: string;
  curseDrawback: string;
  traits: AbilityBlock[];
  talents: TalentDefinition[];
  referenceArt?: ReferenceArt[];
  sheetBonuses?: SheetBonus[];
  sheetActions?: SheetAction[];
}

export type RecommendedKitItem =
  | {
      catalogId: string;
      quantity?: number;
    }
  | {
      name: string;
      category: EquipmentCategory;
      volume: number;
      quantity?: number;
      descriptors?: string[];
      description?: string;
    };

export interface BackgroundDefinition {
  id: string;
  name: string;
  packId: ContentPackId;
  summary: string;
  skillChoices: {
    pick: number;
    options: Array<SkillId | 'aptidao_any' | 'skill_any'>;
  };
  languagesFixed: string[];
  languagesPick: number;
  initialEquipmentText: string;
  initialCurrencyDice: string; // Ex: "3d6+10"
  currencyIsInItems?: boolean;
  recommendedEquipment?: RecommendedKitItem[];
  definingEvent: string;
  feature: AbilityBlock;
  sheetBonuses?: SheetBonus[];
  sheetActions?: SheetAction[];
}

export type ClassId = 'combatente' | 'especialista' | 'ocultista';

export type OccultistTraditionId = 'foco' | 'inata' | 'invocacao';

export interface ClassLevelProgression {
  level: number;
  abilities: string[];
  epTotal: number;
  tricksKnown?: number;
  maxSpellLayer?: SpellLayer;
  extraNotes?: string;
}

export interface ClassDefinition {
  id: ClassId;
  name: string;
  packId: ContentPackId;
  summary: string;
  hitDie: 6 | 8 | 10;
  initialHpBase: number; // 10, 8, 6
  hpPerLevelFixed: number; // 6, 5, 4
  epPerLevel: number; // 3
  armorProficiencies: string[];
  weaponProficiencies: string[];
  protectionProficiencies: {
    fixed: AttributeKey[];
    chooseFrom?: AttributeKey[];
    chooseCount: number;
    usesSpellcastingAttr?: boolean;
  };
  skillProficiencies: {
    fixed: SkillId[];
    mandatoryChooseFrom?: SkillId[];
    mandatoryCount?: number;
    chooseFrom: SkillId[] | 'all';
    chooseCount: number;
    canSwapForWeaponOrArmor: boolean;
  };
  aptitudesAndLanguagesText: string;
  initialEquipmentOptions: string[];
  initialCurrencyDice: string;
  multiclassFirstLevelBenefit: string;
  progression: ClassLevelProgression[];
  abilities: AbilityBlock[];
  talents: TalentDefinition[];
  subChoices?: {
    label: string;
    options: AbilityBlock[];
  };
}

export type PathCategory = 'especializada' | 'guerra' | 'mistica';

export interface PathDefinition {
  id: string;
  name: string;
  category: PathCategory;
  packId: ContentPackId;
  summary: string;
  initialFeatures: AbilityBlock[];
  advancedFeatures: AbilityBlock[];
  talents: TalentDefinition[];
  sheetBonuses?: SheetBonus[];
  sheetActions?: SheetAction[];
}

export interface DeityDefinition {
  id: string;
  name: string;
  packId: ContentPackId;
  rites: string;
  holySymbol: string;
  dogmas: string[];
  atonement: string;
  blessings: string[];
  channelDivinity: string;
}

export type SpellLayer = 'truque' | 'superficial' | 'rasa' | 'profunda';
export type SpellType = 'ofensivo' | 'controle' | 'utilitario';

export interface SpellSubAbility {
  name: string;
  execution: ActionExecution;
  epCost?: number;
  descriptors: string[];
  range?: string;
  target?: string;
  duration?: string;
  trigger?: string;
  attack?: string;
  hit?: string;
  miss?: string;
  effect?: string;
  special?: string;
  summary: string;
  modifications?: AbilityModification[];
}

export interface SpellDefinition {
  id: string;
  name: string;
  layer: SpellLayer;
  type: SpellType;
  packId: ContentPackId;
  epCost: number;
  execution: ActionExecution;
  executionDetail?: string;
  range: string;
  target?: string;
  duration: string;
  components: string;
  trigger?: string;
  descriptors: string[];
  flavor?: string;
  attack?: string;
  hit?: string;
  miss?: string;
  effect?: string;
  special?: string;
  description: string;
  modifications?: AbilityModification[];
  subAbilities?: SpellSubAbility[];
  recommendedAttribute?: SpellcastingAttributeKey;
}

export type EquipmentCategory =
  | 'arma_simples'
  | 'arma_marcial'
  | 'arma_fogo'
  | 'arma_regional'
  | 'armadura_leve'
  | 'armadura_pesada'
  | 'escudo'
  | 'vestimenta'
  | 'item_geral'
  | 'consumivel'
  | 'magitec'
  | 'item_lendario';

export type ClothingSlot = 'cabeca' | 'torso' | 'maos' | 'pes' | 'joia';

export interface EquipmentItemDefinition {
  id: string;
  name: string;
  category: EquipmentCategory;
  packId: ContentPackId;
  priceTrocados: number;
  volume: number;
  descriptors: string[];
  // Armas
  hands?: 1 | 2;
  damage?: string;
  damageType?: DamageType;
  range?: string;
  isRanged?: boolean;
  // Armaduras e Escudos
  damageReduction?: number;
  // Vestimentas
  clothingSlot?: ClothingSlot;
  // Sigilos / Fragmentos / Cargas
  arcaneFragments?: number;
  chargesLabel?: string;
  imageUrl?: string;
  description?: string;
  sheetBonuses?: SheetBonus[];
}

export interface SpecialMaterialDefinition {
  id: string;
  name: string;
  packId: ContentPackId;
  summary: string;
  weaponEffect: string;
  armorShieldEffect: string;
}

export interface UniverseLoreDefinition {
  id: string;
  code: string; // Ex: '20:00', '37:34', '12:34'
  name: string;
  packId: ContentPackId;
  tagline: string;
  paragraphs: string[];
  highlights: string[];
}

export interface ConditionDefinition {
  id: string;
  name: string;
  description: string;
  sheetBonuses?: SheetBonus[];
}
