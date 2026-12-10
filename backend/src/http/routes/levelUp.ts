import { Hono } from 'hono';
import type { CampaignRestrictions, SkyfallSheet } from '@/types';
import { DEFAULT_CAMPAIGN_RESTRICTIONS } from '@/types';
import {
  applyLevelUp,
  getLevelUpOptions,
  revertLastLevel,
  validateLevelUpSelection,
} from '@/engine';
import {
  levelUpApplyRequestSchema,
  levelUpRequirementsRequestSchema,
  recalculateRequestSchema,
} from '../schemas';

export const levelUpRoutes = new Hono();

/** POST /api/v1/level-up/requirements — Calcula requisitos, talentos elegíveis e trilhas disponíveis */
levelUpRoutes.post('/requirements', async (c) => {
  const body = levelUpRequirementsRequestSchema.parse(await c.req.json());
  const restrictions: CampaignRestrictions = {
    ...DEFAULT_CAMPAIGN_RESTRICTIONS,
    ...(body.restrictions as Partial<CampaignRestrictions> | undefined),
  };
  const result = getLevelUpOptions(
    body.sheet as unknown as SkyfallSheet,
    body.classId,
    restrictions
  );
  return c.json(result);
});

/** POST /api/v1/level-up/apply — Valida e aplica subida de nível */
levelUpRoutes.post('/apply', async (c) => {
  const body = levelUpApplyRequestSchema.parse(await c.req.json());
  const sheet = body.sheet as unknown as SkyfallSheet;
  const check = validateLevelUpSelection(sheet, body.selection);

  if (!check.valid) {
    return c.json(
      {
        error: {
          code: 'LEVEL_UP_VALIDATION_FAILED',
          message:
            check.issues[0]?.message ??
            'Seleção de subida de nível inválida pelas regras do sistema.',
          details: check.issues,
        },
      },
      422
    );
  }

  const nextSheet = applyLevelUp(sheet, body.selection);
  return c.json({ sheet: nextSheet });
});

/** POST /api/v1/level-up/revert — Reverte o último nível adicionado */
levelUpRoutes.post('/revert', async (c) => {
  const body = recalculateRequestSchema.parse(await c.req.json());
  const sheet = revertLastLevel(body.sheet as unknown as SkyfallSheet);
  return c.json({ sheet });
});
