import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { ZodError } from 'zod';
import { dataRegistry } from '@/data/registry';
import { SheetIntegrityError } from '@/engine';
import { sheetsRoutes } from './routes/sheets';
import { wizardRoutes } from './routes/wizard';
import { levelUpRoutes } from './routes/levelUp';
import { restRoutes } from './routes/rest';
import { diceRoutes } from './routes/dice';
import { catalogRoutes } from './routes/catalog';

export interface AppBindings {
  CORS_ORIGINS?: string;
  NODE_ENV?: string;
}

export interface CreateAppOptions {
  corsOrigins?: string | string[];
}

function parseOrigins(raw?: string | string[]): string[] | '*' {
  if (!raw) return ['http://localhost:5173', 'http://127.0.0.1:5173'];
  if (Array.isArray(raw)) return raw;
  const trimmed = raw.trim();
  if (trimmed === '*') return '*';
  return trimmed
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}

function isOriginAllowed(origin: string, allowed: string[] | '*'): boolean {
  if (allowed === '*') return true;
  for (const entry of allowed) {
    if (entry === origin) return true;
    if (entry.includes('*')) {
      const escaped = entry
        .replace(/[.+?^${}()|[\]\\]/g, '\\$&')
        .replace(/\*/g, '[^/]+');
      if (new RegExp(`^${escaped}$`).test(origin)) {
        return true;
      }
    }
  }
  return false;
}

export function createApp(options: CreateAppOptions = {}) {
  const app = new Hono<{ Bindings: AppBindings }>();

  app.use('*', async (c, next) => {
    const envOrigins =
      options.corsOrigins ??
      c.env?.CORS_ORIGINS ??
      (typeof process !== 'undefined' ? process.env.CORS_ORIGINS : undefined);
    const allowed = parseOrigins(envOrigins);

    const corsMiddleware = cors({
      origin: (origin) => {
        if (allowed === '*') return origin || '*';
        if (!origin) return allowed[0] ?? '*';
        return isOriginAllowed(origin, allowed) ? origin : '';
      },
      allowMethods: ['GET', 'POST', 'OPTIONS'],
      allowHeaders: ['Content-Type', 'Authorization'],
      maxAge: 86400,
    });

    return corsMiddleware(c, next);
  });

  const healthPayload = () => ({
    status: 'ok',
    service: 'ficha-skyfall-backend',
    rulesVersion: 'skyfall-1.0',
    catalog: dataRegistry.getCatalogSummary(),
    timestamp: new Date().toISOString(),
  });

  app.get('/health', (c) => c.json(healthPayload()));
  app.get('/api/v1/health', (c) => c.json(healthPayload()));

  app.route('/api/v1/sheets', sheetsRoutes);
  app.route('/api/v1/wizard', wizardRoutes);
  app.route('/api/v1/level-up', levelUpRoutes);
  app.route('/api/v1/rest', restRoutes);
  app.route('/api/v1/dice', diceRoutes);
  app.route('/api/v1/catalog', catalogRoutes);

  app.notFound((c) =>
    c.json(
      {
        error: {
          code: 'NOT_FOUND',
          message: `Rota não encontrada: ${c.req.method} ${c.req.path}`,
        },
      },
      404
    )
  );

  app.onError((err, c) => {
    if (err instanceof ZodError) {
      return c.json(
        {
          error: {
            code: 'INVALID_PAYLOAD',
            message: 'Dados da requisição inválidos.',
            details: err.issues.map((issue) => ({
              path: issue.path.join('.'),
              message: issue.message,
            })),
          },
        },
        400
      );
    }

    if (err instanceof SheetIntegrityError) {
      return c.json(
        {
          error: {
            code: 'SHEET_INTEGRITY_ERROR',
            message: err.message,
            details: { wipedFields: err.wipedFields },
          },
        },
        409
      );
    }

    if (err instanceof SyntaxError) {
      return c.json(
        {
          error: {
            code: 'INVALID_JSON',
            message: 'Corpo JSON malformado.',
          },
        },
        400
      );
    }

    const message =
      err instanceof Error ? err.message : 'Erro interno no servidor de regras.';
    return c.json(
      {
        error: {
          code: 'INTERNAL_ERROR',
          message,
        },
      },
      500
    );
  });

  return app;
}

export const app = createApp();
