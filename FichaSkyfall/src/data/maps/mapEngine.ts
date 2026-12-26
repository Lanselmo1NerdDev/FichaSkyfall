import type {
  CampaignMapBundle,
  CampaignScenarioId,
  MapDefinition,
  MapMarker,
  MapMarkerCategory,
  MapRegionOverlay,
  MapRouteEdge,
  MapRouteKind,
  TravelSpeedOption,
} from '@/types';
import {
  OFFICIAL_MAPS,
  OFFICIAL_MARKERS,
  OFFICIAL_REGIONS,
  OFFICIAL_ROUTES,
  OPATH_CAPITAL_TRANSIT_IDS,
  type ScenarioMapResolutionOptions,
} from './opathAtlas';
import { TRACED_OFFICIAL_ROUTES } from './tracedRoutes';
import {
  TRACED_OFFICIAL_MARKERS,
  TRACED_OFFICIAL_REGIONS,
} from './tracedAtlasData';

/**
 * Tabela oficial de deslocamento de Skyfall RPG (extraída da carta da Terceira Grande Queda:
 * 8 horas de viagem diária padrão).
 */
export const SKYFALL_TRAVEL_SPEEDS: readonly TravelSpeedOption[] = [
  { id: '4.5m', label: '4,5m · 18 km/dia', metersPerTurn: '4,5 m', kmPerHour: 2.25, kmPerDay: 18 },
  { id: '6m', label: '6m · 24 km/dia', metersPerTurn: '6 m', kmPerHour: 3.0, kmPerDay: 24 },
  { id: '7.5m', label: '7,5m · 30 km/dia', metersPerTurn: '7,5 m', kmPerHour: 3.75, kmPerDay: 30 },
  { id: '9m', label: '9m · 36 km/dia (Padrão)', metersPerTurn: '9 m', kmPerHour: 4.5, kmPerDay: 36 },
  { id: '12m', label: '12m · 48 km/dia', metersPerTurn: '12 m', kmPerHour: 6.0, kmPerDay: 48 },
  { id: '15m', label: '15m · 60 km/dia', metersPerTurn: '15 m', kmPerHour: 7.5, kmPerDay: 60 },
  { id: '18m', label: '18m · 72 km/dia (Montaria)', metersPerTurn: '18 m', kmPerHour: 9.0, kmPerDay: 72 },
];

export const MARKER_CATEGORY_META: Record<
  MapMarkerCategory,
  { label: string; plural: string; color: string; shortLabel: string }
> = {
  region: {
    label: 'Região',
    plural: 'Regiões',
    color: '#7a5c8f',
    shortLabel: 'Região',
  },
  capital: {
    label: 'Capital',
    plural: 'Capitais',
    color: '#d49a2a',
    shortLabel: 'Capital',
  },
  city: {
    label: 'Cidade / Vila',
    plural: 'Cidades e Vilas',
    color: '#2e7d6b',
    shortLabel: 'Cidade',
  },
  landmark: {
    label: 'Local Importante',
    plural: 'Locais Importantes',
    color: '#3b6ea5',
    shortLabel: 'Local',
  },
  fall: {
    label: 'Grande Queda',
    plural: 'Quedas e Aetherium',
    color: '#8f2d8b',
    shortLabel: 'Queda',
  },
  dungeon: {
    label: 'Ruína / Perigo',
    plural: 'Ruínas e Perigos',
    color: '#b42336',
    shortLabel: 'Perigo',
  },
  campaign: {
    label: 'Marcador da Mesa',
    plural: 'Marcadores da Campanha',
    color: '#d95d24',
    shortLabel: 'Mesa',
  },
};

export const ROUTE_KIND_META: Record<
  MapRouteKind,
  { label: string; color: string; dashArray?: string }
> = {
  road: { label: 'Estrada', color: '#d49a2a' },
  river: { label: 'Via Fluvial', color: '#2b8cbe', dashArray: '8 6' },
  sea: { label: 'Rota Marítima', color: '#1d6fa5', dashArray: '10 6' },
  airship: { label: 'Passarola (Aéreo)', color: '#06b6d4', dashArray: '12 5' },
  portal: { label: 'Portal Arcano', color: '#9c36b5', dashArray: '4 6' },
  wilderness: { label: 'Trilha / Ermos', color: '#6b7280', dashArray: '6 6' },
};

/**
 * Converte coordenadas em porcentagem [x, y] (origem topo-esquerda) para
 * coordenadas [lat, lng] do Leaflet CRS.Simple (origem base-esquerda).
 */
export function percentToLatLng(
  xPercent: number,
  yPercent: number,
  map: Pick<MapDefinition, 'width' | 'height'>
): [number, number] {
  const lng = (xPercent / 100) * map.width;
  const lat = ((100 - yPercent) / 100) * map.height;
  return [lat, lng];
}

/**
 * Converte [lat, lng] do Leaflet CRS.Simple para porcentagem [x, y] (0..100).
 */
export function latLngToPercent(
  lat: number,
  lng: number,
  map: Pick<MapDefinition, 'width' | 'height'>
): { x: number; y: number } {
  const x = Math.max(0, Math.min(100, (lng / map.width) * 100));
  const y = Math.max(0, Math.min(100, (1 - lat / map.height) * 100));
  return {
    x: Number(x.toFixed(2)),
    y: Number(y.toFixed(2)),
  };
}

/**
 * Distância real entre dois pontos em porcentagem, respeitando o aspect ratio da imagem.
 */
export function distanceBetweenPercentPoints(
  a: [number, number],
  b: [number, number],
  map: Pick<MapDefinition, 'width' | 'height' | 'scaleWidthUnits'>
): number {
  const scaleHeightUnits = map.scaleWidthUnits * (map.height / map.width);
  const dx = ((b[0] - a[0]) / 100) * map.scaleWidthUnits;
  const dy = ((b[1] - a[1]) / 100) * scaleHeightUnits;
  return Math.hypot(dx, dy);
}

/**
 * Comprimento total de uma polilinha em porcentagem na unidade do mapa (km ou m).
 */
export function measurePolylineUnits(
  points: Array<[number, number]>,
  map: Pick<MapDefinition, 'width' | 'height' | 'scaleWidthUnits'>
): number {
  let total = 0;
  for (let i = 1; i < points.length; i++) {
    const prev = points[i - 1];
    const curr = points[i];
    if (prev && curr) {
      total += distanceBetweenPercentPoints(prev, curr, map);
    }
  }
  return total;
}

export function formatDistance(value: number, unit: 'km' | 'm'): string {
  if (unit === 'm') {
    if (value >= 1000) {
      return `${(value / 1000).toFixed(2).replace('.', ',')} km`;
    }
    return `${Math.round(value)} m`;
  }
  if (value < 10) {
    return `${value.toFixed(1).replace('.', ',')} km`;
  }
  return `${Math.round(value)} km`;
}

export function formatTravelDuration(hours: number): string {
  if (hours < 0.017) return '< 1 min';
  if (hours < 1) {
    const mins = Math.max(1, Math.round(hours * 60));
    return `~${mins} min`;
  }
  if (hours < 8) {
    return `${hours.toFixed(1).replace('.', ',')} h`;
  }
  const days = hours / 8;
  return `${days.toFixed(1).replace('.', ',')} ${days >= 1.95 ? 'dias' : 'dia'}`;
}

export interface RouteEndpoint {
  label: string;
  markerId?: string;
  x: number;
  y: number;
}

export interface ComputedRouteStep {
  id: string;
  name: string;
  fromLabel: string;
  toLabel: string;
  kind: MapRouteKind;
  distance: number;
  hours: number;
  hazard?: string;
  points: Array<[number, number]>;
}

export interface ComputedRouteResult {
  /** Assinatura única da sequência de trechos desta alternativa */
  signature: string;
  /** Rótulo resumido para distinguir alternativas (ex.: "Via Fluvial", "Por Estrada · Espinha de Vorax") */
  summaryLabel: string;
  totalDistance: number;
  onNetworkDistance: number;
  offNetworkDistance: number;
  totalHours: number;
  totalDays: number;
  usesAirship: boolean;
  usesPortal: boolean;
  hazards: string[];
  steps: ComputedRouteStep[];
}

interface GraphNeighbor {
  toId: string;
  edge: MapRouteEdge;
  distance: number;
  hours: number;
  points: Array<[number, number]>;
}

function buildRouteSummaryLabel(steps: ComputedRouteStep[]): string {
  if (steps.length === 0) return 'Trajeto direto';
  if (steps.length === 1) {
    return steps[0]!.name;
  }
  const kinds = Array.from(new Set(steps.map((s) => s.kind)));
  if (kinds.includes('portal')) return 'Via Portal Arcano';
  if (kinds.includes('airship')) return 'Via Passarola (Aéreo)';
  if (kinds.length === 1) {
    const onlyKind = kinds[0]!;
    return `${ROUTE_KIND_META[onlyKind].label} (${steps.length} trechos)`;
  }
  const labels = kinds
    .filter((k) => k !== 'wilderness' || kinds.length <= 2)
    .slice(0, 2)
    .map((k) => ROUTE_KIND_META[k].label);
  return labels.join(' + ');
}

export interface ComputeRouteParams {
  map: MapDefinition;
  markers: MapMarker[];
  routes: MapRouteEdge[];
  origin: RouteEndpoint;
  destination: RouteEndpoint;
  speed: TravelSpeedOption;
  difficultTerrain: boolean;
  allowAirships?: boolean;
  allowPortals?: boolean;
}

function runSingleDijkstraRoute(
  params: ComputeRouteParams,
  bannedEdgeIds?: Set<string>,
  bannedKinds?: Set<MapRouteKind>,
  forcedDirectEdgeId?: string
): ComputedRouteResult | null {
  const {
    map,
    markers,
    routes,
    origin,
    destination,
    speed,
    difficultTerrain,
    allowAirships = false,
    allowPortals = false,
  } = params;

  const terrainFactor = difficultTerrain ? 0.5 : 1.0;
  const kmPerHourBase = speed.kmPerHour * terrainFactor;
  const toKm = (units: number) => (map.distanceUnit === 'm' ? units / 1000 : units);

  const markerById = new Map<string, MapMarker>();
  for (const m of markers) markerById.set(m.id, m);

  // Construção do grafo da malha viária do mapa ativo
  const adj = new Map<string, GraphNeighbor[]>();
  const networkNodeIds = new Set<string>();

  const pushEdge = (edge: MapRouteEdge) => {
    if (bannedEdgeIds?.has(edge.id)) return;
    if (bannedKinds?.has(edge.kind)) return;
    if (forcedDirectEdgeId && edge.id !== forcedDirectEdgeId) return;

    const fromM = markerById.get(edge.fromMarkerId);
    const toM = markerById.get(edge.toMarkerId);
    if (!fromM || !toM) return;

    networkNodeIds.add(fromM.id);
    networkNodeIds.add(toM.id);

    const forwardPoints: Array<[number, number]> = [
      [fromM.x, fromM.y],
      ...(edge.waypoints ?? []),
      [toM.x, toM.y],
    ];
    const backwardPoints = [...forwardPoints].reverse();
    const distance = measurePolylineUnits(forwardPoints, map);
    const mult = edge.speedMultiplier ?? 1.0;

    let hours: number;
    if (edge.kind === 'portal') {
      hours = 0.16; // ~10 min (quase instantâneo, com trâmite/embarque)
    } else if (edge.kind === 'airship') {
      // Passarola a Aetherium: ~28 km/h em linha aérea direta (sem penalidade de terreno terrestre)
      hours = toKm(distance) / 28;
    } else {
      hours = toKm(distance) / Math.max(0.25, kmPerHourBase * mult);
    }

    if (!adj.has(fromM.id)) adj.set(fromM.id, []);
    if (!adj.has(toM.id)) adj.set(toM.id, []);

    adj.get(fromM.id)!.push({
      toId: toM.id,
      edge,
      distance,
      hours,
      points: forwardPoints,
    });
    adj.get(toM.id)!.push({
      toId: fromM.id,
      edge,
      distance,
      hours,
      points: backwardPoints,
    });
  };

  for (const edge of routes) {
    if (edge.mapId !== map.id) continue;
    if (!allowPortals && edge.kind === 'portal') continue;
    if (!allowAirships && edge.kind === 'airship') continue;
    pushEdge(edge);
  }

  // Rede de Passarolas (Aéreo) e Portais Arcanos entre as 8 capitais ativas de Opath
  if (map.id === 'opath-continente' && (allowAirships || allowPortals)) {
    const activeCapitals = OPATH_CAPITAL_TRANSIT_IDS.filter((id) =>
      markerById.has(id)
    );
    for (let i = 0; i < activeCapitals.length; i++) {
      for (let j = i + 1; j < activeCapitals.length; j++) {
        const aId = activeCapitals[i]!;
        const bId = activeCapitals[j]!;
        const aName = markerById.get(aId)!.name;
        const bName = markerById.get(bId)!.name;

        if (allowAirships) {
          pushEdge({
            id: `airship-${aId}-${bId}`,
            mapId: map.id,
            name: `Passarola a Aetherium (${aName} ↔ ${bName})`,
            fromMarkerId: aId,
            toMarkerId: bId,
            kind: 'airship',
            hazard:
              'Passarola a Aetherium — viagem aérea direta entre capitais com custo elevado.',
          });
        }
        if (allowPortals) {
          pushEdge({
            id: `portal-${aId}-${bId}`,
            mapId: map.id,
            name: `Portal Arcano (${aName} ↔ ${bName})`,
            fromMarkerId: aId,
            toMarkerId: bId,
            kind: 'portal',
            hazard:
              'Viagem por Portal — quase instantânea (~10 min), porém altamente burocrática e restrita.',
          });
        }
      }
    }
  }

  // Função auxiliar para conectar um endpoint livre (ou marcador fora da malha) ao nó mais próximo
  const findNearestNetworkNode = (pt: RouteEndpoint): { node: MapMarker; dist: number } | null => {
    if (pt.markerId && networkNodeIds.has(pt.markerId)) {
      const m = markerById.get(pt.markerId);
      if (m) return { node: m, dist: 0 };
    }
    if (forcedDirectEdgeId) return null;
    let best: { node: MapMarker; dist: number } | null = null;
    for (const nodeId of networkNodeIds) {
      const m = markerById.get(nodeId);
      if (!m) continue;
      const dist = distanceBetweenPercentPoints([pt.x, pt.y], [m.x, m.y], map);
      if (!best || dist < best.dist) {
        best = { node: m, dist };
      }
    }
    return best;
  };

  // Distância direta (linha reta fora da malha) como fallback/comparação
  const directDist = distanceBetweenPercentPoints(
    [origin.x, origin.y],
    [destination.x, destination.y],
    map
  );
  const directHours = toKm(directDist) / Math.max(0.25, kmPerHourBase * 0.75);

  const directResult: ComputedRouteResult = {
    signature: 'direct-step',
    summaryLabel: 'Trajeto Direto (Fora da Malha)',
    totalDistance: directDist,
    onNetworkDistance: 0,
    offNetworkDistance: directDist,
    totalHours: directHours,
    totalDays: directHours / 8,
    usesAirship: false,
    usesPortal: false,
    hazards: ['Trecho em campo aberto (fora da malha de estradas)'],
    steps: [
      {
        id: 'direct-step',
        name: 'Trajeto Direto (Fora da Malha)',
        fromLabel: origin.label,
        toLabel: destination.label,
        kind: 'wilderness',
        distance: directDist,
        hours: directHours,
        points: [
          [origin.x, origin.y],
          [destination.x, destination.y],
        ],
      },
    ],
  };

  if (networkNodeIds.size === 0) {
    return bannedEdgeIds || bannedKinds || forcedDirectEdgeId ? null : directResult;
  }

  const startSnap = findNearestNetworkNode(origin);
  const endSnap = findNearestNetworkNode(destination);
  if (!startSnap || !endSnap) {
    return bannedEdgeIds || bannedKinds || forcedDirectEdgeId ? null : directResult;
  }

  // Dijkstra do startSnap.node até endSnap.node
  const distHours = new Map<string, number>();
  const prev = new Map<string, { fromId: string; via: GraphNeighbor }>();
  const visited = new Set<string>();

  for (const id of networkNodeIds) distHours.set(id, Infinity);
  distHours.set(startSnap.node.id, 0);

  while (visited.size < networkNodeIds.size) {
    let currentId: string | null = null;
    let bestH = Infinity;
    for (const [id, h] of distHours.entries()) {
      if (!visited.has(id) && h < bestH) {
        bestH = h;
        currentId = id;
      }
    }
    if (!currentId || bestH === Infinity) break;
    visited.add(currentId);
    if (currentId === endSnap.node.id) break;

    for (const neighbor of adj.get(currentId) ?? []) {
      if (visited.has(neighbor.toId)) continue;
      const alt = bestH + neighbor.hours;
      if (alt < (distHours.get(neighbor.toId) ?? Infinity)) {
        distHours.set(neighbor.toId, alt);
        prev.set(neighbor.toId, { fromId: currentId, via: neighbor });
      }
    }
  }

  if (
    startSnap.node.id !== endSnap.node.id &&
    !prev.has(endSnap.node.id)
  ) {
    return bannedEdgeIds || bannedKinds || forcedDirectEdgeId ? null : directResult;
  }

  // Reconstruir passos da malha
  const networkSteps: ComputedRouteStep[] = [];
  let cursor = endSnap.node.id;
  while (cursor !== startSnap.node.id) {
    const entry = prev.get(cursor);
    if (!entry) break;
    const fromM = markerById.get(entry.fromId);
    const toM = markerById.get(cursor);
    networkSteps.push({
      id: entry.via.edge.id,
      name: entry.via.edge.name,
      fromLabel: fromM?.name ?? entry.fromId,
      toLabel: toM?.name ?? cursor,
      kind: entry.via.edge.kind,
      distance: entry.via.distance,
      hours: entry.via.hours,
      hazard: entry.via.edge.hazard,
      points: entry.via.points,
    });
    cursor = entry.fromId;
  }
  networkSteps.reverse();

  const steps: ComputedRouteStep[] = [];
  let offNetworkDistance = 0;
  let onNetworkDistance = 0;

  if (startSnap.dist > 0.01) {
    const h = toKm(startSnap.dist) / Math.max(0.25, kmPerHourBase * 0.75);
    offNetworkDistance += startSnap.dist;
    steps.push({
      id: 'off-start',
      name: `Acesso até ${startSnap.node.name} (fora da malha)`,
      fromLabel: origin.label,
      toLabel: startSnap.node.name,
      kind: 'wilderness',
      distance: startSnap.dist,
      hours: h,
      points: [
        [origin.x, origin.y],
        [startSnap.node.x, startSnap.node.y],
      ],
    });
  }

  for (const s of networkSteps) {
    onNetworkDistance += s.distance;
    steps.push(s);
  }

  if (endSnap.dist > 0.01) {
    const h = toKm(endSnap.dist) / Math.max(0.25, kmPerHourBase * 0.75);
    offNetworkDistance += endSnap.dist;
    steps.push({
      id: 'off-end',
      name: `Acesso até ${destination.label} (fora da malha)`,
      fromLabel: endSnap.node.name,
      toLabel: destination.label,
      kind: 'wilderness',
      distance: endSnap.dist,
      hours: h,
      points: [
        [endSnap.node.x, endSnap.node.y],
        [destination.x, destination.y],
      ],
    });
  }

  const totalDistance = onNetworkDistance + offNetworkDistance;
  const totalHours = steps.reduce((acc, s) => acc + s.hours, 0);

  // Se o trajeto direto for mais rápido e muito mais curto (ex: dois pontos próximos fora da malha)
  if (
    steps.length === 0 ||
    (onNetworkDistance === 0 && directHours <= totalHours) ||
    (!forcedDirectEdgeId &&
      !steps.some((s) => s.kind === 'portal' || s.kind === 'airship') &&
      offNetworkDistance > 0 &&
      directHours < totalHours * 0.85)
  ) {
    return bannedEdgeIds || bannedKinds || forcedDirectEdgeId ? null : directResult;
  }

  const hazards = Array.from(
    new Set(steps.map((s) => s.hazard).filter((h): h is string => Boolean(h)))
  );

  return {
    signature: steps.map((s) => s.id).join('>>'),
    summaryLabel: buildRouteSummaryLabel(steps),
    totalDistance,
    onNetworkDistance,
    offNetworkDistance,
    totalHours,
    totalDays: totalHours / 8,
    usesAirship: steps.some((s) => s.kind === 'airship'),
    usesPortal: steps.some((s) => s.kind === 'portal'),
    hazards,
    steps,
  };
}

/**
 * Calcula até `maxAlternatives` rotas distintas entre Origem e Destino
 * (ex.: Via Fluvial vs Estrada da Espinha de Vorax vs Estrada Austral vs Marítima),
 * ordenadas da mais rápida para a mais longa.
 */
export function computeMapRouteAlternatives(
  params: ComputeRouteParams,
  maxAlternatives = 5
): ComputedRouteResult[] {
  const best = runSingleDijkstraRoute(params);
  if (!best) return [];

  const bySignature = new Map<string, ComputedRouteResult>();
  bySignature.set(best.signature, best);

  const tryAdd = (candidate: ComputedRouteResult | null) => {
    if (!candidate) return;
    if (candidate.signature === 'direct-step' && bySignature.size > 0) return;
    if (!bySignature.has(candidate.signature)) {
      bySignature.set(candidate.signature, candidate);
    }
  };

  // 1. Se origem e destino possuem múltiplas ligações diretas (ex.: Alberich <-> Sodori),
  // inclui explicitamente cada ligação direta como alternativa selecionável!
  if (params.origin.markerId && params.destination.markerId) {
    const oId = params.origin.markerId;
    const dId = params.destination.markerId;
    for (const edge of params.routes) {
      if (edge.mapId !== params.map.id) continue;
      if (!params.allowPortals && edge.kind === 'portal') continue;
      if (!params.allowAirships && edge.kind === 'airship') continue;
      const isDirect =
        (edge.fromMarkerId === oId && edge.toMarkerId === dId) ||
        (edge.fromMarkerId === dId && edge.toMarkerId === oId);
      if (isDirect) {
        tryAdd(runSingleDijkstraRoute(params, undefined, undefined, edge.id));
      }
    }
  }

  // 2. Exclui individualmente cada trecho da rota ótima (e combinações de 2 trechos)
  // para descobrir caminhos alternativos reais
  const bestEdgeIds = best.steps
    .map((s) => s.id)
    .filter((id) => id !== 'off-start' && id !== 'off-end' && id !== 'direct-step');

  for (const edgeId of bestEdgeIds) {
    tryAdd(runSingleDijkstraRoute(params, new Set([edgeId])));
  }

  // 3. Explora modais alternativos (ex.: sem rios, sem estradas, sem mar)
  const modesToTryBanning: MapRouteKind[] = ['road', 'river', 'sea', 'wilderness'];
  for (const kind of modesToTryBanning) {
    if (best.steps.some((s) => s.kind === kind)) {
      tryAdd(runSingleDijkstraRoute(params, undefined, new Set([kind])));
    }
  }

  // 4. Se a melhor rota usa Portal ou Passarola, oferece também a melhor rota terrestre/marítima
  if (best.usesPortal || best.usesAirship) {
    tryAdd(
      runSingleDijkstraRoute({
        ...params,
        allowPortals: false,
        allowAirships: false,
      })
    );
    if (best.usesPortal && params.allowAirships) {
      tryAdd(
        runSingleDijkstraRoute({
          ...params,
          allowPortals: false,
          allowAirships: true,
        })
      );
    }
  }

  // Filtra desvios excessivos (> 2.6x a rota mais rápida do mesmo grupo não-portal)
  const nonInstantRoutes = Array.from(bySignature.values()).filter(
    (r) => !r.usesPortal && !r.usesAirship
  );
  const fastestConventionalHours =
    nonInstantRoutes.length > 0
      ? Math.min(...nonInstantRoutes.map((r) => r.totalHours))
      : best.totalHours;

  const filtered = Array.from(bySignature.values())
    .filter(
      (r) =>
        r.usesPortal ||
        r.usesAirship ||
        r.steps.length === 1 ||
        r.totalHours <= fastestConventionalHours * 2.4
    )
    .sort((a, b) => a.totalHours - b.totalHours);

  return filtered.slice(0, maxAlternatives);
}

/**
 * Calcula a melhor rota única (atalho compatível com chamadas diretas).
 */
export function computeMapRoute(params: ComputeRouteParams): ComputedRouteResult {
  const alts = computeMapRouteAlternatives(params, 1);
  return alts[0] ?? runSingleDijkstraRoute(params)!;
}

export interface ResolvedAtlasData {
  maps: MapDefinition[];
  markers: MapMarker[];
  regions: MapRegionOverlay[];
  routes: MapRouteEdge[];
}

/**
 * Mescla o Atlas oficial estático com a camada de campanha (mapas anexados,
 * substituições de mapas oficiais e marcadores de Mestre/Jogadores),
 * respeitando o cenário escolhido (padrão, Codinome Ampulheta, Sinfonia do Sangue Macabro
 * ou Cenário Próprio com ou sem mapas oficiais).
 */
export function resolveAtlasData(
  campaignBundle: CampaignMapBundle | null,
  isMaster: boolean,
  scenario: CampaignScenarioId = 'padrao',
  options?: ScenarioMapResolutionOptions
): ResolvedAtlasData {
  const effectiveOfficialScenario =
    scenario === 'proprio'
      ? options?.useOfficialMaps === false
        ? null
        : options?.officialMapScenario ?? 'padrao'
      : scenario;

  const scenarioMaps =
    effectiveOfficialScenario === null
      ? []
      : OFFICIAL_MAPS.filter(
          (m) => !m.scenarioId || m.scenarioId === effectiveOfficialScenario
        );
  const allowedOfficialMapIds = new Set(scenarioMaps.map((m) => m.id));

  const resolvedRoutes: MapRouteEdge[] = [];
  const resolvedBaseMarkers: MapMarker[] = [];
  const resolvedBaseRegions: MapRegionOverlay[] = [];

  for (const mapId of allowedOfficialMapIds) {
    const customRoutes = TRACED_OFFICIAL_ROUTES[mapId];
    if (customRoutes !== undefined) {
      resolvedRoutes.push(...customRoutes);
    } else {
      resolvedRoutes.push(...OFFICIAL_ROUTES.filter((rt) => rt.mapId === mapId));
    }

    const customMarkers = TRACED_OFFICIAL_MARKERS[mapId];
    if (customMarkers !== undefined) {
      resolvedBaseMarkers.push(...customMarkers);
    } else {
      resolvedBaseMarkers.push(
        ...OFFICIAL_MARKERS.filter((mk) => mk.mapId === mapId)
      );
    }

    const customRegions = TRACED_OFFICIAL_REGIONS[mapId];
    if (customRegions !== undefined) {
      resolvedBaseRegions.push(...customRegions);
    } else {
      resolvedBaseRegions.push(
        ...OFFICIAL_REGIONS.filter((rg) => rg.mapId === mapId)
      );
    }
  }

  if (!campaignBundle) {
    return {
      maps: scenarioMaps.map((m) => ({ ...m })),
      markers: resolvedBaseMarkers,
      regions: resolvedBaseRegions,
      routes: resolvedRoutes,
    };
  }

  // 1. Resolver mapas (oficiais do cenário ativo + substituições + sub-mapas customizados)
  const mapById = new Map<string, MapDefinition>();
  for (const m of scenarioMaps) {
    mapById.set(m.id, { ...m });
  }

  // Índice de sub-mapas vinculados por parentMarkerId
  const customSubmapByParentMarker = new Map<string, string>();

  for (const rec of campaignBundle.maps) {
    if (!isMaster && rec.hiddenFromPlayers) continue;

    const targetOfficialId = rec.replacesOfficialMapId ?? rec.mapKey;
    const existingOfficial = mapById.get(targetOfficialId);

    if (existingOfficial && existingOfficial.isOfficial) {
      mapById.set(targetOfficialId, {
        ...existingOfficial,
        name: rec.name || existingOfficial.name,
        subtitle: rec.subtitle ?? existingOfficial.subtitle,
        description: rec.description ?? existingOfficial.description,
        imageUrl: rec.imageUrl,
        width: rec.width,
        height: rec.height,
        distanceUnit: rec.distanceUnit,
        scaleWidthUnits: rec.scaleWidthUnits,
        campaignMapRecordId: rec.id,
        replacesOfficialMapId: targetOfficialId,
        storagePath: rec.storagePath,
        hiddenFromPlayers: rec.hiddenFromPlayers,
        isOverridden: true,
      });
    } else {
      mapById.set(rec.mapKey, {
        id: rec.mapKey,
        name: rec.name,
        subtitle: rec.subtitle ?? 'Mapa da Campanha',
        description: rec.description ?? undefined,
        imageUrl: rec.imageUrl,
        width: rec.width,
        height: rec.height,
        distanceUnit: rec.distanceUnit,
        scaleWidthUnits: rec.scaleWidthUnits,
        isRootAtlas: !rec.parentMapKey,
        parentMapId: rec.parentMapKey,
        parentMarkerId: rec.parentMarkerId,
        isOfficial: false,
        campaignMapRecordId: rec.id,
        replacesOfficialMapId: null,
        storagePath: rec.storagePath,
        hiddenFromPlayers: rec.hiddenFromPlayers,
        isOverridden: false,
      });
    }

    if (rec.parentMarkerId) {
      customSubmapByParentMarker.set(rec.parentMarkerId, rec.mapKey);
    }
  }

  // 2. Resolver marcadores (oficiais + overrides + customizados)
  const overrideByBaseKey = new Map<string, (typeof campaignBundle.markers)[number]>();
  const customMarkers: MapMarker[] = [];

  for (const rec of campaignBundle.markers) {
    if (rec.baseMarkerId) {
      overrideByBaseKey.set(`${rec.mapKey}::${rec.baseMarkerId}`, rec);
    } else {
      if (!isMaster && rec.hiddenFromPlayers) continue;
      const linkedFromChild = customSubmapByParentMarker.get(rec.id) ?? null;
      const resolvedLinked = rec.linkedMapKey ?? linkedFromChild;
      customMarkers.push({
        id: rec.id,
        mapId: rec.mapKey,
        name: rec.name,
        category: rec.category,
        x: rec.x,
        y: rec.y,
        region: rec.region ?? undefined,
        summary: rec.summary ?? undefined,
        description: rec.description ?? undefined,
        bannerUrl: rec.bannerUrl ?? undefined,
        color: rec.color ?? undefined,
        linkedMapId:
          resolvedLinked && mapById.has(resolvedLinked) ? resolvedLinked : null,
        isOfficial: false,
        campaignMarkerRecordId: rec.id,
        baseMarkerId: null,
        createdBy: rec.createdBy,
        createdByName: rec.createdByName,
        createdByMaster: Boolean(rec.createdByMaster),
        hiddenFromPlayers: rec.hiddenFromPlayers,
      });
    }
  }

  const mergedOfficialMarkers: MapMarker[] = [];
  for (const base of resolvedBaseMarkers) {
    if (!allowedOfficialMapIds.has(base.mapId)) continue;
    const ov = overrideByBaseKey.get(`${base.mapId}::${base.id}`);
    const linkedFromChild = customSubmapByParentMarker.get(base.id) ?? null;

    if (ov) {
      if (ov.deletedOverride && !isMaster) {
        continue;
      }
      if (ov.hiddenFromPlayers && !isMaster) {
        continue;
      }
      const resolvedLinked =
        ov.linkedMapKey ?? linkedFromChild ?? base.linkedMapId ?? null;
      mergedOfficialMarkers.push({
        ...base,
        name: ov.name || base.name,
        category: ov.category || base.category,
        x: ov.x,
        y: ov.y,
        region: ov.region ?? base.region,
        summary: ov.summary ?? base.summary,
        description: ov.description ?? base.description,
        bannerUrl: ov.bannerUrl ?? base.bannerUrl,
        color: ov.color ?? base.color,
        linkedMapId:
          resolvedLinked && mapById.has(resolvedLinked) ? resolvedLinked : null,
        campaignMarkerRecordId: ov.id,
        baseMarkerId: base.id,
        createdBy: ov.createdBy,
        createdByName: ov.createdByName,
        createdByMaster: true,
        hiddenFromPlayers: ov.hiddenFromPlayers || ov.deletedOverride,
        deletedOverride: ov.deletedOverride,
      });
    } else {
      const resolvedLinked = linkedFromChild ?? base.linkedMapId ?? null;
      mergedOfficialMarkers.push({
        ...base,
        linkedMapId:
          resolvedLinked && mapById.has(resolvedLinked) ? resolvedLinked : null,
      });
    }
  }

  // 3. Resolver regiões (sempre herdando a versão mais recente do Atlas + overrides/customizações do Mestre)
  const regionOverrideByBaseKey = new Map<
    string,
    NonNullable<CampaignMapBundle['regions']>[number]
  >();
  const customRegions: MapRegionOverlay[] = [];

  for (const rec of campaignBundle.regions ?? []) {
    if (rec.baseRegionId) {
      regionOverrideByBaseKey.set(`${rec.mapKey}::${rec.baseRegionId}`, rec);
    } else if (!rec.deletedOverride) {
      customRegions.push({
        id: rec.id,
        mapId: rec.mapKey,
        name: rec.name,
        color: rec.color,
        capital: rec.capital ?? undefined,
        tradeGoods: rec.tradeGoods ?? undefined,
        population: rec.population ?? undefined,
        summary: rec.summary ?? rec.name,
        linkedMapId:
          rec.linkedMapKey && mapById.has(rec.linkedMapKey)
            ? rec.linkedMapKey
            : null,
        points: rec.points,
        isOfficial: false,
        campaignRegionRecordId: rec.id,
        baseRegionId: null,
      });
    }
  }

  const mergedOfficialRegions: MapRegionOverlay[] = [];
  for (const base of resolvedBaseRegions) {
    if (!allowedOfficialMapIds.has(base.mapId)) continue;
    const ov = regionOverrideByBaseKey.get(`${base.mapId}::${base.id}`);
    if (ov) {
      if (ov.deletedOverride) continue;
      const resolvedLinked = ov.linkedMapKey ?? base.linkedMapId ?? null;
      mergedOfficialRegions.push({
        ...base,
        name: ov.name || base.name,
        color: ov.color || base.color,
        capital: ov.capital ?? base.capital,
        tradeGoods: ov.tradeGoods ?? base.tradeGoods,
        population: ov.population ?? base.population,
        summary: ov.summary ?? base.summary,
        linkedMapId:
          resolvedLinked && mapById.has(resolvedLinked) ? resolvedLinked : null,
        points: ov.points.length >= 3 ? ov.points : base.points,
        isOfficial: true,
        campaignRegionRecordId: ov.id,
        baseRegionId: base.id,
      });
    } else {
      mergedOfficialRegions.push({
        ...base,
        isOfficial: true,
      });
    }
  }

  // 4. Resolver rotas (sempre herdando a versão mais recente do Atlas + overrides/customizações do Mestre)
  const routeOverrideByBaseKey = new Map<
    string,
    NonNullable<CampaignMapBundle['routes']>[number]
  >();
  const customRoutes: MapRouteEdge[] = [];

  for (const rec of campaignBundle.routes ?? []) {
    if (rec.baseRouteId) {
      routeOverrideByBaseKey.set(`${rec.mapKey}::${rec.baseRouteId}`, rec);
    } else if (!rec.deletedOverride) {
      customRoutes.push({
        id: rec.id,
        mapId: rec.mapKey,
        name: rec.name,
        fromMarkerId: rec.fromMarkerId,
        toMarkerId: rec.toMarkerId,
        kind: rec.kind,
        ...(rec.waypoints.length > 0 ? { waypoints: rec.waypoints } : {}),
        ...(rec.hazard ? { hazard: rec.hazard } : {}),
        speedMultiplier: rec.speedMultiplier,
        isOfficial: false,
        campaignRouteRecordId: rec.id,
        baseRouteId: null,
      });
    }
  }

  const mergedOfficialRoutes: MapRouteEdge[] = [];
  for (const base of resolvedRoutes) {
    if (!allowedOfficialMapIds.has(base.mapId)) continue;
    const ov = routeOverrideByBaseKey.get(`${base.mapId}::${base.id}`);
    if (ov) {
      if (ov.deletedOverride) continue;
      mergedOfficialRoutes.push({
        ...base,
        name: ov.name || base.name,
        fromMarkerId: ov.fromMarkerId || base.fromMarkerId,
        toMarkerId: ov.toMarkerId || base.toMarkerId,
        kind: ov.kind || base.kind,
        waypoints: ov.waypoints.length > 0 ? ov.waypoints : base.waypoints,
        hazard: ov.hazard ?? base.hazard,
        speedMultiplier: ov.speedMultiplier ?? base.speedMultiplier,
        isOfficial: true,
        campaignRouteRecordId: ov.id,
        baseRouteId: base.id,
      });
    } else {
      mergedOfficialRoutes.push({
        ...base,
        isOfficial: true,
      });
    }
  }

  return {
    maps: Array.from(mapById.values()),
    markers: [...mergedOfficialMarkers, ...customMarkers],
    regions: [...mergedOfficialRegions, ...customRegions],
    routes: [...mergedOfficialRoutes, ...customRoutes],
  };
}
