import { app } from './http/app';

/**
 * Entrypoint para Cloudflare Workers (`wrangler deploy`).
 * Compartilha exatamente as mesmas rotas, validações e motor de regras do servidor Node.js.
 */
export default app;
