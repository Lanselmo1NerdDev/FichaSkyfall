import type {
  AttributeGenerationMethod,
  AttributeKey,
  AttributeRecord,
  ClassId,
  ContentPackId,
  InventoryItem,
  OccultistTraditionId,
  SkillId,
  SkyfallSheet,
  SpellcastingAttributeKey,
  SpellLayer,
  TalentDefinition,
} from './index';

export type StoredSkyfallSheet = Omit<SkyfallSheet, 'computed' | 'appliedBonuses'> & {
  __stripped__: true;
};

export interface ValidationIssue {
  field: string;
  code: string;
  message: string;
  severity: 'error' | 'warning';
}

export interface SheetValidationResult {
  valid: boolean;
  errors: ValidationIssue[];
  warnings: ValidationIssue[];
}

export interface SheetSummaryPayload {
  name: string;
  status: 'draft' | 'complete';
  level: number;
  legacyName: string;
  classLabel: string;
  pathLabel: string;
  hpCurrent: number;
  hpMax: number;
  epCurrent: number;
  epMax: number;
  playerName?: string;
}

export type CreationStepId =
  | 'setup'
  | 'legacy'
  | 'background'
  | 'class'
  | 'attributes'
  | 'spells'
  | 'progression'
  | 'equipment'
  | 'details';

export type CurrencyChoiceMode = 'average' | 'roll';

export interface ClassEquipmentChoices {
  combatenteSet1?: 'a' | 'b';
  combatenteSet2?: 'a' | 'b';
  combatenteSet2Weapons?: string[];
  combatenteSet3?: 'a' | 'b';
  especialistaSimpleWeapons?: string[];
  ocultistaSimpleWeapon?: string;
}

export interface BackgroundEquipmentChoices {
  weaponId?: string;
  armorOrShieldId?: string;
}

export interface HeritageEquipmentChoices {
  /** Arma simples (ou marcial se proficiente em armas marciais) de Nácar (Presente Oceânico, Nv. 1+) */
  nacarWeaponId?: string;
  /** Armadura adicional de Nácar (Presente Oceânico, Nv. 5+) */
  nacarLv5ArmorId?: string;
  /** Arma adicional qualquer de Nácar (Presente Oceânico, Nv. 9+) */
  nacarLv9WeaponId?: string;
}

export interface InitialCurrencyRollState {
  classMode?: CurrencyChoiceMode;
  classRolledTotal?: number;
  classRolls?: number[];
  backgroundMode?: CurrencyChoiceMode;
  backgroundRolledTotal?: number;
  backgroundRolls?: number[];
}

export type WizardLevelUpDraft = Partial<LevelUpSelection>;

export interface CreationWizardState {
  campaignId?: string;
  enabledPacks?: ContentPackId[];
  targetLevel?: number;
  levelUpSelections?: WizardLevelUpDraft[];
  legacyId?: string;
  legacySkillChoices?: SkillId[];
  heritageId?: string;
  heritageSkillChoices?: SkillId[];
  heritageTrickChoices?: string[];
  heritageSpellChoices?: string[];
  heritageFightingStyleId?: string;
  heritageAptitudeChoices?: string[];
  heritageProficiencyMode?: 'fixed' | 'weapon';
  heritageWeaponProficiencyChoices?: string[];
  legacyTalentId?: string;
  curseId?: string;
  backgroundId?: string;
  backgroundSkillChoices?: SkillId[];
  backgroundAptitudeChoices?: string[];
  backgroundLanguages?: string[];
  classId?: ClassId;
  classProtectionChoices?: AttributeKey[];
  classSkillChoices?: SkillId[];
  fightingStyleId?: string;
  specialtyId?: string;
  occultistTradition?: OccultistTraditionId;
  spellcastingAttribute?: SpellcastingAttributeKey;
  attributeMethod: AttributeGenerationMethod;
  baseAttributes: AttributeRecord;
  fixedBonusAttribute?: AttributeKey;
  intBonusSkillChoices?: SkillId[];
  intBonusTrickChoices?: string[];
  initialTrickIds?: string[];
  initialSpellIds?: string[];
  initialInventory?: InventoryItem[];
  initialTrocados?: number;
  classEquipmentChoices?: ClassEquipmentChoices;
  backgroundEquipmentChoices?: BackgroundEquipmentChoices;
  heritageEquipmentChoices?: HeritageEquipmentChoices;
  currencyChoices?: InitialCurrencyRollState;
  name?: string;
  pronouns?: string;
  playerName?: string;
  motivation?: string;
  presentationPhrase?: string;
}

export interface WizardProgressionLevelEvaluation {
  characterLevel: number;
  selection: WizardLevelUpDraft;
  requirements: LevelUpRequirements;
  eligibleTalents: TalentDefinition[];
  availablePaths: Array<{
    id: string;
    name: string;
    category: string;
    summary: string;
  }>;
  existingPathIds: string[];
  existingSpellIds: string[];
  existingTrickIds: string[];
  baseAttributesBeforeLevel: AttributeRecord;
  effectiveConBeforeLevel: number;
  valid: boolean;
  issues: ValidationIssue[];
}

export interface WizardEvaluationResult {
  steps: CreationStepId[];
  stepStatuses: Record<CreationStepId, boolean>;
  canFinish: boolean;
  fixedAttributesValidation: { valid: boolean; reason?: string };
  intBonusAllowed: number;
  maxVolume: number;
  usedVolume: number;
  occultistSpellsExpected: { total: number; tricks: number } | null;
  progressionLevels?: WizardProgressionLevelEvaluation[];
  preview: SkyfallSheet;
}

export interface LevelUpRequirements {
  nextCharacterLevel: number;
  chosenClassId: ClassId;
  nextClassLevel: number;
  canMulticlass: boolean;
  isFirstLevelInMulticlass: boolean;
  needsPathSelection: boolean;
  grantsExpandedTalent: boolean;
  needsAdvancedOrSecondPath: boolean;
  needsTalentSelection: boolean;
  grantsHeroiAvancadoAttr: boolean;
  newSpellsCount: number;
  newTricksCount: number;
  maxSpellLayerAvailable?: SpellLayer;
  needsOccultistSetup: boolean;
}

export interface LevelUpSelection {
  classId: ClassId;
  hpGainMethod: 'fixed' | 'roll';
  hpRollValue?: number;
  chosenPathId?: string;
  advancedPathId?: string;
  heroiAvancadoAttribute?: AttributeKey;
  chosenTalentId?: string;
  talentAttributeIncrease?: AttributeKey;
  learnedSpellIds?: string[];
  learnedTrickIds?: string[];
  forgottenSpellId?: string;
  forgottenTrickId?: string;
  occultistTradition?: OccultistTraditionId;
  spellcastingAttribute?: SpellcastingAttributeKey;
  multiclassSkillChoice?: string;
}

export interface LevelUpOptionsResult {
  requirements: LevelUpRequirements;
  eligibleTalents: TalentDefinition[];
  availablePaths: Array<{
    id: string;
    name: string;
    category: string;
    summary: string;
  }>;
}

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

export interface AttributePoolResult {
  rawTotals: number[];
  modifiers: number[];
  rerollsPerformed: number;
}
