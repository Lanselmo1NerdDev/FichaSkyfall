import { Hono } from 'hono';
import type { SkyfallSheet } from '@/types';
import { applyLongRest, applyShortRest } from '@/engine';
import { longRestRequestSchema, shortRestRequestSchema } from '../schemas';

export const restRoutes = new Hono();

/** POST /api/v1/rest/short — Aplica Descanso Curto (p. 60) */
restRoutes.post('/short', async (c) => {
  const body = shortRestRequestSchema.parse(await c.req.json());
  const result = applyShortRest(
    body.sheet as unknown as SkyfallSheet,
    body.hitDiceToSpend,
    body.rolledHitDiceValues
  );
  return c.json(result);
});

/** POST /api/v1/rest/long — Aplica Descanso Longo (p. 60) */
restRoutes.post('/long', async (c) => {
  const body = longRestRequestSchema.parse(await c.req.json());
  const result = applyLongRest(body.sheet as unknown as SkyfallSheet);
  return c.json(result);
});
