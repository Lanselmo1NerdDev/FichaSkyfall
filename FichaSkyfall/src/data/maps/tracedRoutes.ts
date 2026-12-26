import type { MapRouteEdge } from '@/types';

/**
 * Rotas oficiais desenhadas manualmente pelo Editor de Rotas (modo Dev).
 * Quando uma chave `mapId` está presente aqui, ela substitui as rotas padrão
 * daquele mapa no Atlas oficial (em desenvolvimento e no build de produção).
 *
 * Todas as rotas consolidadas foram promovidas diretamente para `opathAtlas.ts`.
 */
export const TRACED_OFFICIAL_ROUTES: Record<string, readonly MapRouteEdge[]> = {};
