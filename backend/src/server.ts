import 'dotenv/config';
import { serve } from '@hono/node-server';
import { createApp } from './http/app';

const port = Number(process.env.PORT ?? 3001);
const hostname = process.env.HOST ?? '0.0.0.0';
const app = createApp({ corsOrigins: process.env.CORS_ORIGINS });

serve(
  {
    fetch: app.fetch,
    port,
    hostname,
  },
  (info) => {
    console.log(
      `[ficha-skyfall-backend] Servidor de regras Skyfall RPG ativo em http://${info.address}:${info.port}`
    );
  }
);
