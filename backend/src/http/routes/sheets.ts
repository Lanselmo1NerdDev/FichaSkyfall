import { Hono } from 'hono';
import type { SkyfallSheet } from '@/types';
import {
  assertSafeToSave,
  buildSheetSummaryPayload,
  recalculateSheet,
  rehydrateSheet,
  SheetIntegrityError,
  stripSheetForStorage,
  validateSheet,
  type StoredSkyfallSheet,
} from '@/engine';
import {
  recalculateRequestSchema,
  rehydrateBatchRequestSchema,
  validateAndSaveRequestSchema,
} from '../schemas';

export const sheetsRoutes = new Hono();

/** POST /api/v1/sheets/recalculate — Recalcula a ficha inteira no backend */
sheetsRoutes.post('/recalculate', async (c) => {
  const body = recalculateRequestSchema.parse(await c.req.json());
  const sheet = recalculateSheet(body.sheet as unknown as SkyfallSheet);
  const validation = validateSheet(sheet);
  return c.json({ sheet, validation });
});

/** POST /api/v1/sheets/validate — Valida todas as regras de domínio da ficha */
sheetsRoutes.post('/validate', async (c) => {
  const body = recalculateRequestSchema.parse(await c.req.json());
  const validation = validateSheet(body.sheet as unknown as SkyfallSheet);
  return c.json(validation);
});

/**
 * POST /api/v1/sheets/validate-and-save
 * Recalcula, valida integridade contra baseline (anti-wipe), gera payload stripped e summary.
 */
sheetsRoutes.post('/validate-and-save', async (c) => {
  const body = validateAndSaveRequestSchema.parse(await c.req.json());
  const incoming = body.sheet as unknown as SkyfallSheet;

  const recalculated = recalculateSheet({
    ...incoming,
    updatedAt: incoming.updatedAt || new Date().toISOString(),
  });
  const stripped = stripSheetForStorage(recalculated);

  if (body.baseline) {
    assertSafeToSave(
      body.baseline as unknown as StoredSkyfallSheet,
      stripped
    );
  }

  const summary = buildSheetSummaryPayload(recalculated);
  const validation = validateSheet(recalculated);

  return c.json({
    sheet: recalculated,
    stored: stripped,
    summary,
    validation,
  });
});

/**
 * POST /api/v1/sheets/prepare-storage
 * Prepara payload enxuto + summary JSONB + verificação de integridade para persistência em nuvem.
 */
sheetsRoutes.post('/prepare-storage', async (c) => {
  const body = validateAndSaveRequestSchema.parse(await c.req.json());
  const incoming = body.sheet as unknown as SkyfallSheet;
  const recalculated = recalculateSheet(incoming);
  const stripped = stripSheetForStorage(recalculated);

  if (body.baseline) {
    assertSafeToSave(
      body.baseline as unknown as StoredSkyfallSheet,
      stripped
    );
  }

  const summary = buildSheetSummaryPayload(recalculated);
  return c.json({
    stored: stripped,
    summary,
    sheet: recalculated,
  });
});

/** POST /api/v1/sheets/rehydrate — Reidrata uma ficha salva rodando recalculateSheet */
sheetsRoutes.post('/rehydrate', async (c) => {
  const body = recalculateRequestSchema.parse(await c.req.json());
  const sheet = rehydrateSheet(
    body.sheet as unknown as StoredSkyfallSheet | SkyfallSheet
  );
  return c.json({ sheet });
});

/** POST /api/v1/sheets/rehydrate-batch — Reidrata um lote de fichas em uma única requisição */
sheetsRoutes.post('/rehydrate-batch', async (c) => {
  const body = rehydrateBatchRequestSchema.parse(await c.req.json());
  const sheets = body.sheets.map((raw) =>
    rehydrateSheet(raw as unknown as StoredSkyfallSheet | SkyfallSheet)
  );
  return c.json({ sheets });
});

export { SheetIntegrityError };
