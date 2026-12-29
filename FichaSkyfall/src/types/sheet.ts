import type {
  AttributeKey,
  AttributeRecord,
  AttributeGenerationMethod,
  SpellcastingAttributeKey,
} from './attributes';
import type { AptitudeEntry, ProficiencyRank, SkillId } from './skills';
import type {
  AbilityBlock,
  ClassId,
  ContentPackId,
  CreatureSize,
  DamageType,
  OccultistTraditionId,
} from './catalog';

export type BonusSource =
  | { type: 'legacy'; id: string; label: string }
  | { type: 'heritage'; id: string; label: string }
  | { type: 'curse'; id: string; label: string }
  | { type: 'background'; id: string; label: string }
  | { type: 'class'; id: string; label: string }
  | { type: 'path'; id: string; label: string }
  | { type: 'talent'; id: string; label: string }
  | { type: 'equipment'; id: string; label: string }
  | { type: 'condition'; id: string; label: string }
  | { type: 'active_effect'; id: string; label: string }
  | { type: 'manual'; label: string };

export type BonusConditionOp = 'gte' | 'lte' | 'eq';

export type BonusConditionClause = (
  | { kind: 'wearingArmor' }
  | { kind: 'wearingHeavyArmor' }
  | { kind: 'wieldingShield' }
  | { kind: 'wieldingOneHandedWithFreeOffHand' }
  | { kind: 'wieldingTwoWeapons' }
  | { kind: 'level'; op: BonusConditionOp; value: number }
  | { kind: 'attribute'; attribute: AttributeKey; op: BonusConditionOp; value: number }
  | { kind: 'hasClass'; classId: ClassId }
  | { kind: 'hasPath'; pathId: string }
  | { kind: 'hasTalent'; talentId: string }
  | { kind: 'hasLegacy'; legacyId: string }
  | { kind: 'hasHeritage'; heritageId: string }
  | { kind: 'hasCurse'; curseId: string }
  | { kind: 'hasProficiency'; proficiency: string }
) & { negate?: boolean };

export interface BonusCondition {
  combinator: 'AND' | 'OR';
  clauses: BonusConditionClause[];
}

export type StatModifierTarget =
  | { type: 'HP' }
  | { type: 'EP' }
  | { type: 'EPModLimit' }
  | { type: 'Protection'; attribute: AttributeKey }
  | { type: 'PhysicalProtections' }
  | { type: 'MentalProtections' }
  | { type: 'AllProtections' }
  | { type: 'DamageReduction' }
  | { type: 'DamageResistance'; damageType: DamageType }
  | { type: 'DamageImmunity'; damageType: DamageType }
  | { type: 'DamageVulnerability'; damageType: DamageType }
  | { type: 'Skill'; skillId: SkillId }
  | { type: 'Initiative' }
  | { type: 'Displacement' }
  | { type: 'MaxVolume' }
  | { type: 'Attribute'; attribute: AttributeKey }
  | { type: 'WeaponAttack'; rangedOnly?: boolean; meleeOnly?: boolean }
  | { type: 'WeaponDamage'; rangedOnly?: boolean; meleeOnly?: boolean }
  | { type: 'SpellAttack' }
  | { type: 'ArcaneFragmentLimit' };

export type StatModifierValue =
  | { type: 'Fixed'; value: number }
  | { type: 'PerLevel'; valuePerLevel: number }
  | { type: 'ProficiencyBonus'; multiplier?: number }
  | { type: 'Attribute'; attribute: AttributeKey }
  | { type: 'ShieldDR' };

export interface SheetBonus {
  source: BonusSource;
  target: StatModifierTarget;
  modifier: StatModifierValue;
  condition?: BonusCondition;
}

export type Requirement =
  | { type: 'level'; minLevel: number }
  | { type: 'classLevel'; classId: ClassId; minLevel: number }
  | { type: 'legacy'; legacyId: string }
  | { type: 'heritage'; heritageId: string }
  | { type: 'curse'; curseId: string }
  | { type: 'path'; pathId: string }
  | { type: 'talent'; talentId: string }
  | { type: 'attribute'; attribute: AttributeKey; minValue: number };

export type SheetAction =
  | { type: 'grantSkill'; skillId: SkillId; originPhase?: boolean }
  | { type: 'grantProtection'; attribute: AttributeKey }
  | { type: 'grantProficiency'; proficiency: string }
  | { type: 'grantLanguage'; language: string }
  | { type: 'grantSpell'; spellId: string }
  | { type: 'grantTrick'; trickId: string }
  | { type: 'increaseAttribute'; attribute: AttributeKey; delta: number };

export type SheetActionReceipt =
  | { type: 'SkillGranted'; skillId: SkillId; previousRank: ProficiencyRank }
  | { type: 'ProtectionGranted'; attribute: AttributeKey }
  | { type: 'ProficiencyGranted'; proficiency: string }
  | { type: 'LanguageGranted'; language: string }
  | { type: 'SpellGranted'; spellId: string }
  | { type: 'TrickGranted'; trickId: string }
  | { type: 'AttributeIncreased'; attribute: AttributeKey; delta: number };

export interface SheetActionHistoryEntry {
  source: BonusSource;
  receipts: SheetActionReceipt[];
}

export interface ClassLevelRecord {
  characterLevel: number; // 1..12
  classId: ClassId;
  hpGainMethod: 'fixed' | 'roll';
  hpRollValue?: number;
  chosenPathId?: string;
  advancedPathId?: string;
  chosenTalentId?: string;
  chosenTalentAttribute?: AttributeKey;
  learnedSpellIds?: string[];
  learnedTrickIds?: string[];
  forgottenSpellId?: string;
  forgottenTrickId?: string;
  classFeatureChoices?: Record<string, string>;
}

export interface InventoryItem {
  instanceId: string;
  catalogId?: string; // ausente em item customizado
  name: string;
  category:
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
  quantity: number;
  volume: number;
  descriptors: string[];
  damage?: string;
  damageType?: DamageType;
  range?: string;
  isRanged?: boolean;
  hands?: 1 | 2;
  damageReduction?: number;
  arcaneFragments?: number;
  attuned?: boolean;
  description?: string;
  manualStats?: {
    attackBonus?: number;
    damage?: string;
    damageReduction?: number;
  };
}

export interface ManualOverrides {
  maxHp?: number;
  bonusHp?: number;
  maxEp?: number;
  bonusEp?: number;
  bonusProtection?: Partial<Record<AttributeKey, number>>;
  bonusRd?: number;
  displacement?: number;
  maxVolume?: number;
  bonusInitiative?: number;
  bonusSkills?: Partial<Record<SkillId, number>>;
  bonusSpellAttack?: number;
}

export interface BonusBreakdownEntry {
  label: string;
  value: number;
}

export type ActiveEffectSourceKind = 'ability' | 'talent' | 'spell' | 'custom';

export interface ActiveEffectBonus {
  target: StatModifierTarget;
  modifier: StatModifierValue;
}

export interface ActiveEffectSpecialMovement {
  kind: 'natacao' | 'escalada' | 'voo' | 'escavar';
  value?: number;
  matchTerrestrial?: boolean;
}

export type ActiveEffectRollScope =
  | { type: 'all_rolls' }
  | { type: 'all_tests' }
  | { type: 'initiative' }
  | {
      type: 'attacks';
      meleeOnly?: boolean;
      rangedOnly?: boolean;
      spellOnly?: boolean;
      weaponOnly?: boolean;
    }
  | { type: 'attributes'; attributes: AttributeKey[] }
  | { type: 'skills'; skillIds: SkillId[]; attribute?: AttributeKey };

export interface ActiveEffectRollModifier {
  mode: 'advantage' | 'disadvantage';
  scope: ActiveEffectRollScope;
  /** Dado(s) extra(s) de vantagem (ex.: Persistência Élfica: +1 dado -> 3d20) */
  extraDice?: number;
  label?: string;
}

export interface ActiveEffectRollBonus {
  /** Fórmula de dado ("1d4", "1d6", "specialized_die") ou valor fixo ("+10") */
  formula: string;
  scope: ActiveEffectRollScope;
  label?: string;
}

export interface ActiveEffectBonusDamage {
  formula: string;
  damageType?: DamageType;
  meleeOnly?: boolean;
  rangedOnly?: boolean;
  /** Quando true, também se aplica a ataques mágicos (não apenas armas) */
  includeSpells?: boolean;
  /** Quando true, consome apenas este dado de dano extra após o próximo ataque (mantendo os demais bônus do efeito, como resistências) */
  consumeOnAttack?: boolean;
  label?: string;
}

export interface ActiveEffect {
  id: string;
  sourceId?: string;
  sourceKind: ActiveEffectSourceKind;
  name: string;
  description?: string;
  duration?: string;
  epCostPaid?: number;
  bonuses: ActiveEffectBonus[];
  rollModifiers?: ActiveEffectRollModifier[];
  rollBonuses?: ActiveEffectRollBonus[];
  bonusDamageDice?: ActiveEffectBonusDamage[];
  grantedConditionIds?: string[];
  displacementMultiplier?: number;
  minPhysicalProtection?: number;
  specialMovements?: ActiveEffectSpecialMovement[];
  /** Bônus de alcance em metros em ataques corpo a corpo (ex.: Inflar +1,5 m) */
  meleeReachBonus?: number;
  /** Usa o atributo-chave de conjuração para ataque e dano de armas */
  useSpellcastingAttrForWeapons?: boolean;
  /** Reduz em N PE o custo de ativação de habilidades (mín. 1 PE) */
  abilityEpCostReduction?: number;
  /** Se true, desativa automaticamente após ser aplicado em uma rolagem */
  consumeOnRoll?: boolean;
  /** Tags informativas curtas para efeitos sem fórmula numérica */
  extraBadges?: string[];
  activatedAt: string;
}

export interface CustomEffectEnhancement {
  id: string;
  label: string;
  extraEpCost: number;
  description?: string;
  bonuses: ActiveEffectBonus[];
  rollModifiers?: ActiveEffectRollModifier[];
}

export interface CustomEffectTemplate {
  id: string;
  name: string;
  description?: string;
  duration?: string;
  epCost?: number;
  bonuses: ActiveEffectBonus[];
  rollModifiers?: ActiveEffectRollModifier[];
  enhancements?: CustomEffectEnhancement[];
}

export interface ComputedAttackExtraDamage {
  formula: string;
  damageType?: DamageType;
  sourceName: string;
}

export interface ComputedAttackDamageVariant {
  id: string;
  label: string;
  damageType: DamageType;
}

export interface ComputedAttack {
  itemInstanceId: string;
  name: string;
  attackBonus: number;
  attackAttribute: AttributeKey;
  /** Atributos selecionáveis diretamente no ataque (ex.: ['FOR', 'DES'] para Armas Dracônicas) */
  selectableAttributes?: AttributeKey[];
  isProficient: boolean;
  damageFormula: string;
  damageType?: DamageType;
  /** Variantes de tipo de dano selecionáveis diretamente no ataque (ex.: Garras, Presas, Cauda) */
  damageVariants?: ComputedAttackDamageVariant[];
  range?: string;
  rangeBoosted?: boolean;
  isRanged?: boolean;
  isNaturalWeapon?: boolean;
  extraDamageDice?: ComputedAttackExtraDamage[];
  descriptors: string[];
  amplifyNote?: string;
  amplifyThreshold?: number;
  amplifyBonusDice?: string;
}

export interface ComputedSheetValues {
  proficiencyBonus: number;
  effectiveAttributes: AttributeRecord;
  protections: Record<AttributeKey, { total: number; proficient: boolean; breakdown: BonusBreakdownEntry[] }>;
  maxHp: number;
  hpBreakdown: BonusBreakdownEntry[];
  hitDiceByClass: Record<ClassId, { die: 6 | 8 | 10; count: number }>;
  totalHitDice: number;
  maxEp: number;
  epBreakdown: BonusBreakdownEntry[];
  maxModificationEp: number;
  physicalDamageReduction: number;
  rdBreakdown: BonusBreakdownEntry[];
  armorArcanePenaltyEp: number;
  resistances: DamageType[];
  immunities: DamageType[];
  vulnerabilities: DamageType[];
  initiative: number;
  size: CreatureSize;
  baseDisplacement: number;
  effectiveDisplacement: number;
  displacementBreakdown?: BonusBreakdownEntry[];
  specialMovements: Partial<Record<'natacao' | 'escalada' | 'voo' | 'escavar', number>>;
  usedVolume: number;
  maxVolume: number;
  isOverloaded: boolean;
  isAboveHardVolumeLimit: boolean;
  usedArcaneFragments: number;
  arcaneFragmentLimit: number;
  isOverFragmentLimit: boolean;
  intBonusChoicesAllowed: number;
  skills: Record<
    SkillId,
    {
      rank: ProficiencyRank;
      defaultAttribute: AttributeKey;
      total: number;
      otherBonus: number;
      breakdown: BonusBreakdownEntry[];
    }
  >;
  spellAttackBonus: number;
  attacks: ComputedAttack[];
  classLevelsMap: Record<ClassId, number>;
  shadowHealingStatus: 'normal' | 'halved' | 'blocked';
}

export interface SkyfallSheet {
  id: string;
  schemaVersion: number;
  campaignId?: string;
  enabledPacks: ContentPackId[];
  createdAt: string;
  updatedAt: string;
  lastEditedBy?: { userId: string; name: string; at: string };

  // Identidade
  name: string;
  pronouns?: string;
  playerName?: string;
  status: 'draft' | 'complete';
  colorScheme?: string;
  motivation?: string;
  appearance?: string;
  presentationPhrase?: string;
  notes?: string;

  // Escolhas estruturais
  legacyId: string;
  heritageId: string;
  /** Perícias escolhidas especificamente por traço de legado (ex.: Adaptável do Elfe -> Catarse com vantagem) */
  legacySkillChoices?: SkillId[];
  curseId?: string;
  backgroundId: string;
  deityId?: string;
  level: number; // 1..12
  classLevels: ClassLevelRecord[];
  pathIds: string[];
  advancedPathIds: string[];
  fightingStyleId?: string; // Combatente
  /** Estilo de Combate concedido por Herança (ex.: Corte do Inverno — acumula com o do Combatente) */
  heritageFightingStyleId?: string;
  specialtyId?: string; // Especialista
  occultistTradition?: OccultistTraditionId; // Ocultista
  spellcastingAttribute?: SpellcastingAttributeKey;

  // Atributos base + temporários
  attributeMethod: AttributeGenerationMethod;
  baseAttributes: AttributeRecord;
  tempAttributes?: Partial<AttributeRecord>;

  // Perícias, Aptidões, Idiomas & Proficiências
  originSkillGrants: SkillId[]; // rastreia fontes de Legado/Herança/Maldição/Antecedente para p.111
  originResistanceGrants: DamageType[]; // rastreia fontes de Legado/Herança/Maldição/Antecedente para p.111
  classSkillGrants: SkillId[];
  manualSkillRanks?: Partial<Record<SkillId, ProficiencyRank>>;
  aptitudes: AptitudeEntry[];
  languages: string[];
  equipmentProficiencies: string[];
  protectionProficiencies: AttributeKey[];

  // Poderes, Talentos, Magias e Customizados
  talentIds: string[];
  spellIds: string[];
  /** Magias aprendidas por Legado/Herança/Maldição (não sofrem penalidade arcana de armaduras e escudos) */
  legacySpellIds?: string[];
  trickIds: string[];
  customAbilities: AbilityBlock[];
  customEffects?: CustomEffectTemplate[];

  // Inventário & Moedas
  inventory: InventoryItem[];
  equippedArmorId?: string;
  equippedShieldId?: string;
  wieldedMainHandId?: string;
  wieldedOffHandId?: string;
  wornClothingSlots: Partial<
    Record<'cabeca' | 'torso' | 'maos' | 'pes' | 'joia1' | 'joia2', string>
  >;
  currency: {
    trocados: number;
    pilas: number;
    kurmacs: number;
  };

  // Recursos de Sessão
  session: {
    currentHp: number;
    tempHp: number;
    hitDiceUsed: number;
    currentEp: number;
    tempEp: number;
    catharsis: number; // 0..5
    shadowPointsSpent: number; // 0..5
    deathSavesFailed: number; // 0..3
    shortRestsSinceLong: number; // 0..2
    activeConditionIds: string[];
    activeEffects?: ActiveEffect[];
    /** Usos gastos de habilidades/talentos com contador (chave = sourceId, valor = usos gastos) */
    abilityUsesSpent?: Record<string, number>;
    melancholyTriggeredInScene?: boolean;
    eventTriggeredInScene?: boolean;
  };

  // Auditoria & Overrides
  actionHistory: SheetActionHistoryEntry[];
  appliedBonuses: SheetBonus[];
  manualOverrides?: ManualOverrides;

  // Valores derivados (recalculados deterministicamente)
  computed: ComputedSheetValues;
}
