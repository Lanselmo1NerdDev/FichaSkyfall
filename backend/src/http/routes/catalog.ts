import { Hono } from 'hono';
import type { CampaignRestrictions } from '@/types';
import { DEFAULT_CAMPAIGN_RESTRICTIONS } from '@/types';
import { dataRegistry } from '@/data/registry';
import { catalogFilterRequestSchema } from '../schemas';

export const catalogRoutes = new Hono();

/** GET /api/v1/catalog/summary — Resumo do catálogo oficial carregado no backend */
catalogRoutes.get('/summary', (c) => {
  return c.json({ summary: dataRegistry.getCatalogSummary() });
});

/** POST /api/v1/catalog/filter — Retorna catálogo filtrado por restrições de campanha */
catalogRoutes.post('/filter', async (c) => {
  const body = catalogFilterRequestSchema.parse(await c.req.json());
  const restrictions: CampaignRestrictions = {
    ...DEFAULT_CAMPAIGN_RESTRICTIONS,
    ...(body.restrictions as Partial<CampaignRestrictions> | undefined),
  };

  return c.json({
    summary: dataRegistry.getCatalogSummary(restrictions),
    legacies: dataRegistry.getLegacies(restrictions),
    curses: dataRegistry.getCurses(restrictions),
    backgrounds: dataRegistry.getBackgrounds(restrictions),
    classes: dataRegistry.getClasses(restrictions),
    paths: dataRegistry.getPaths(restrictions),
    deities: dataRegistry.getDeities(),
    spells: dataRegistry.getSpells(undefined, restrictions),
    equipment: dataRegistry.getEquipment(restrictions),
    conditions: dataRegistry.getConditions(),
  });
});
