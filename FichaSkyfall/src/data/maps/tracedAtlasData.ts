import type { MapMarker, MapRegionOverlay } from '@/types';

/**
 * Marcadores e Regiões oficiais editados manualmente pelo Editor do Atlas (modo Dev).
 * Quando uma chave `mapId` está presente aqui, ela substitui os dados embutidos
 * daquele mapa no Atlas oficial (em desenvolvimento e no build de produção).
 *
 * Todas as edições consolidadas foram promovidas diretamente para `opathAtlas.ts`.
 */
export const TRACED_OFFICIAL_MARKERS: Record<string, readonly MapMarker[]> = {};

export const TRACED_OFFICIAL_REGIONS: Record<string, readonly MapRegionOverlay[]> = {};
