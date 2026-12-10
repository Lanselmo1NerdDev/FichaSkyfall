import { Hono } from 'hono';
import {
  applyCatharsisToRoll,
  rollAttributePool,
  rollDice,
} from '@/engine';
import {
  attributePoolRequestSchema,
  catharsisRequestSchema,
  diceRollRequestSchema,
} from '../schemas';

export const diceRoutes = new Hono();

/** POST /api/v1/dice/roll — Executa rolagem oficial de Skyfall RPG */
diceRoutes.post('/roll', async (c) => {
  const spec = diceRollRequestSchema.parse(await c.req.json());
  const result = rollDice(spec);
  return c.json({ result });
});

/** POST /api/v1/dice/catharsis — Aplica Intervenção de Catarse (+1d6 ou -1d6 + Ampliar+) */
diceRoutes.post('/catharsis', async (c) => {
  const body = catharsisRequestSchema.parse(await c.req.json());
  const result = applyCatharsisToRoll(body.result, body.mode);
  return c.json({ result });
});

/** POST /api/v1/dice/attribute-pool — Gera 6 atributos (4d6kh3 com rerrolagem mínima oficial) */
diceRoutes.post('/attribute-pool', async (c) => {
  const body = attributePoolRequestSchema.parse(await c.req.json());
  const pool = rollAttributePool(body.method);
  return c.json(pool);
});
