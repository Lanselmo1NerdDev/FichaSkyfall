import { Hono } from 'hono';
import {
  buildInitialSheet,
  evaluateWizardState,
  getIntBonusChoices,
  validateFixedAttributes,
  validateWizardForBuild,
  type CreationWizardState,
} from '@/engine';
import {
  validateFixedAttributesRequestSchema,
  wizardBuildRequestSchema,
  wizardEvaluateRequestSchema,
} from '../schemas';

export const wizardRoutes = new Hono();

/**
 * POST /api/v1/wizard/evaluate
 * Avalia em uma chamada: passos dinâmicos, completude, validação de atributos fixos,
 * escolhas de INT, limite de volume, magias esperadas e ficha de pré-visualização recalculada.
 */
wizardRoutes.post('/evaluate', async (c) => {
  const body = wizardEvaluateRequestSchema.parse(await c.req.json());
  const evaluation = evaluateWizardState(body.state as CreationWizardState);
  return c.json(evaluation);
});

/** POST /api/v1/wizard/validate-attributes — Valida distribuição de Valores Fixos + bônus de INT */
wizardRoutes.post('/validate-attributes', async (c) => {
  const body = validateFixedAttributesRequestSchema.parse(await c.req.json());
  const validation = validateFixedAttributes(
    body.baseAttributes,
    body.bonusAttribute
  );
  const intBonusAllowed = getIntBonusChoices(body.baseAttributes.INT);
  return c.json({ ...validation, intBonusAllowed });
});

/** POST /api/v1/wizard/build — Valida o wizard e constrói a SkyfallSheet inicial (nível 1) */
wizardRoutes.post('/build', async (c) => {
  const body = wizardBuildRequestSchema.parse(await c.req.json());
  const state = body.state as CreationWizardState;

  if (!body.skipCompletenessCheck) {
    const check = validateWizardForBuild(state);
    if (!check.valid) {
      return c.json(
        {
          error: {
            code: 'WIZARD_VALIDATION_FAILED',
            message: 'Existem etapas incompletas ou inválidas na criação da ficha.',
            details: check,
          },
        },
        422
      );
    }
  }

  const sheet = buildInitialSheet(state, body.id);
  return c.json({ sheet }, 201);
});
