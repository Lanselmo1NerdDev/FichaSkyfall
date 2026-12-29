import { z } from 'zod';

export const attributeKeySchema = z.enum(['FOR', 'DES', 'CON', 'INT', 'SAB', 'CAR']);
export const classIdSchema = z.enum(['combatente', 'especialista', 'ocultista']);
export const attributeMethodSchema = z.enum(['fixed', 'rolled', 'in_order']);
export const occultistTraditionSchema = z.enum(['foco', 'inata', 'invocacao']);
export const spellcastingAttributeSchema = z.enum(['INT', 'SAB', 'CAR']);

export const attributeRecordSchema = z.object({
  FOR: z.number(),
  DES: z.number(),
  CON: z.number(),
  INT: z.number(),
  SAB: z.number(),
  CAR: z.number(),
});

export const campaignRestrictionsSchema = z.object({
  enabledPacks: z.array(z.string()).default(['core']),
  allowCurses: z.boolean().default(true),
  allowMulticlass: z.boolean().default(true),
  blockedLegacyIds: z.array(z.string()).default([]),
  blockedCurseIds: z.array(z.string()).default([]),
  blockedClassIds: z.array(classIdSchema).default([]),
  blockedPathIds: z.array(z.string()).default([]),
});

export const sheetObjectSchema = z.record(z.unknown()).refine(
  (val) => typeof val === 'object' && val !== null && !Array.isArray(val),
  { message: 'O payload da ficha deve ser um objeto JSON válido.' }
);

export const recalculateRequestSchema = z.object({
  sheet: sheetObjectSchema,
});

export const validateAndSaveRequestSchema = z.object({
  sheet: sheetObjectSchema,
  baseline: sheetObjectSchema.optional(),
});

export const rehydrateBatchRequestSchema = z.object({
  sheets: z.array(sheetObjectSchema),
});

export const wizardStateSchema = z
  .object({
    attributeMethod: attributeMethodSchema,
    baseAttributes: attributeRecordSchema,
  })
  .passthrough();

export const wizardEvaluateRequestSchema = z.object({
  state: wizardStateSchema,
});

export const wizardBuildRequestSchema = z.object({
  state: wizardStateSchema,
  id: z.string().min(1).optional(),
  skipCompletenessCheck: z.boolean().optional(),
});

export const validateFixedAttributesRequestSchema = z.object({
  baseAttributes: attributeRecordSchema,
  bonusAttribute: attributeKeySchema.optional(),
});

export const levelUpRequirementsRequestSchema = z.object({
  sheet: sheetObjectSchema,
  classId: classIdSchema,
  restrictions: campaignRestrictionsSchema.partial().optional(),
});

export const levelUpSelectionSchema = z.object({
  classId: classIdSchema,
  hpGainMethod: z.enum(['fixed', 'roll']),
  hpRollValue: z.number().int().min(1).max(20).optional(),
  chosenPathId: z.string().optional(),
  advancedPathId: z.string().optional(),
  heroiAvancadoAttribute: attributeKeySchema.optional(),
  chosenTalentId: z.string().optional(),
  talentAttributeIncrease: attributeKeySchema.optional(),
  learnedSpellIds: z.array(z.string()).optional(),
  learnedTrickIds: z.array(z.string()).optional(),
  forgottenSpellId: z.string().optional(),
  forgottenTrickId: z.string().optional(),
  occultistTradition: occultistTraditionSchema.optional(),
  spellcastingAttribute: spellcastingAttributeSchema.optional(),
  multiclassSkillChoice: z.string().optional(),
});

export const levelUpApplyRequestSchema = z.object({
  sheet: sheetObjectSchema,
  selection: levelUpSelectionSchema,
});

export const shortRestRequestSchema = z.object({
  sheet: sheetObjectSchema,
  hitDiceToSpend: z.number().int().min(0).max(12),
  rolledHitDiceValues: z.array(z.number().int().min(1).max(20)).optional(),
});

export const longRestRequestSchema = z.object({
  sheet: sheetObjectSchema,
});

export const diceKindSchema = z.enum([
  'test',
  'attack',
  'damage',
  'catharsis',
  'custom',
]);

export const diceRollGroupSchema = z.object({
  label: z.string().optional(),
  diceCount: z.number().int().min(1).max(100),
  diceSides: z.number().int().min(2).max(1000),
  rolls: z.array(z.number()),
  subtotal: z.number(),
});

export const bonusDieSpecSchema = z.object({
  formula: z.string().min(1),
  label: z.string().optional(),
});

export const bonusDieRollResultSchema = z.object({
  label: z.string(),
  formula: z.string(),
  rolls: z.array(z.number()),
  subtotal: z.number(),
});

export const diceRollRequestSchema = z.object({
  label: z.string().min(1),
  kind: diceKindSchema,
  modifier: z.number(),
  advantage: z.enum(['normal', 'advantage', 'disadvantage']).optional(),
  extraAdvantageDice: z.number().int().min(0).max(5).optional(),
  bonusDice: z.array(bonusDieSpecSchema).optional(),
  appliedEffectLabels: z.array(z.string()).optional(),
  attributeUsed: attributeKeySchema.optional(),
  amplifyThreshold: z.number().int().min(1).max(20).optional(),
  diceCount: z.number().int().min(1).max(100).optional(),
  diceSides: z.number().int().min(2).max(1000).optional(),
  damageDiceFormula: z.string().optional(),
  damageType: z.string().optional(),
  amplifyDamageFormula: z.string().optional(),
  extraDamageDice: z.array(bonusDieSpecSchema).optional(),
  attackRollValue: z.number().int().optional(),
  attackNaturalD20: z.number().int().min(1).max(20).optional(),
  includeAmplifyDamage: z.boolean().optional(),
  isCriticalDamage: z.boolean().optional(),
  catharsisAdvantage: z.boolean().optional(),
  catharsisAdvantageLabel: z.string().optional(),
});

export const catharsisRequestSchema = z.object({
  result: z.object({
    id: z.string(),
    timestamp: z.string(),
    label: z.string(),
    kind: diceKindSchema,
    diceCount: z.number().int().min(0).max(100).optional(),
    diceSides: z.number().int().min(2).max(1000).optional(),
    rolls: z.array(z.number()),
    rollSets: z.array(z.array(z.number())).optional(),
    diceGroups: z.array(diceRollGroupSchema).optional(),
    bonusDiceRolls: z.array(bonusDieRollResultSchema).optional(),
    appliedEffectLabels: z.array(z.string()).optional(),
    chosenRoll: z.number(),
    modifier: z.number(),
    catharsisInterventions: z.array(
      z.object({
        dieRoll: z.number(),
        rolls: z.array(z.number()).optional(),
        mode: z.enum(['add', 'subtract']),
      })
    ),
    catharsisAdvantage: z.boolean().optional(),
    catharsisAdvantageLabel: z.string().optional(),
    total: z.number(),
    naturalD20: z.number().optional(),
    isCriticalHit: z.boolean(),
    isCriticalMiss: z.boolean(),
    triggeredAmplify: z.boolean(),
    amplifyThreshold: z.number().optional(),
    amplifyDamageFormula: z.string().optional(),
    damageDiceFormula: z.string().optional(),
    damageType: z.string().optional(),
    extraDamageDice: z.array(bonusDieSpecSchema).optional(),
    attackRollValue: z.number().int().optional(),
    advantage: z.enum(['normal', 'advantage', 'disadvantage']),
  }),
  mode: z.enum(['add', 'subtract']),
});

export const attributePoolRequestSchema = z.object({
  method: z.enum(['rolled', 'in_order']),
});

export const catalogFilterRequestSchema = z.object({
  restrictions: campaignRestrictionsSchema.partial().optional(),
});
