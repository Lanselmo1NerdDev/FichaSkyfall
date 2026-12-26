import type { CampaignScenarioId } from './campaign';

export type MapMarkerCategory =
  | 'region'
  | 'capital'
  | 'city'
  | 'landmark'
  | 'fall'
  | 'dungeon'
  | 'campaign';

export type MapDistanceUnit = 'km' | 'm';

export type MapRouteKind =
  | 'road'
  | 'sea'
  | 'river'
  | 'airship'
  | 'portal'
  | 'wilderness';

export interface MapDefinition {
  id: string;
  name: string;
  subtitle?: string;
  description?: string;
  imageUrl: string;
  width: number;
  height: number;
  distanceUnit: MapDistanceUnit;
  /** Distância real equivalente à largura total da imagem (em distanceUnit) */
  scaleWidthUnits: number;
  /** Aparece no seletor principal de mapas no canto superior esquerdo */
  isRootAtlas?: boolean;
  /** Cenário ao qual este mapa pertence (undefined = disponível em todos os cenários) */
  scenarioId?: CampaignScenarioId;
  parentMapId?: string | null;
  parentMarkerId?: string | null;
  isOfficial: boolean;
  /** Campos de campanha quando o mapa é customizado ou substitui um oficial */
  campaignMapRecordId?: string;
  replacesOfficialMapId?: string | null;
  storagePath?: string | null;
  hiddenFromPlayers?: boolean;
  isOverridden?: boolean;
}

export interface MapMarker {
  id: string;
  mapId: string;
  name: string;
  category: MapMarkerCategory;
  /** Coordenada X em porcentagem da largura da imagem (0 = esquerda, 100 = direita) */
  x: number;
  /** Coordenada Y em porcentagem da altura da imagem (0 = topo, 100 = base) */
  y: number;
  region?: string;
  summary?: string;
  description?: string;
  bannerUrl?: string;
  tradeGoods?: string;
  population?: string;
  tags?: string[];
  color?: string;
  /** ID do sub-mapa vinculado (ex.: mapa de uma cidade ou prédio) */
  linkedMapId?: string | null;
  /** Metadados de origem / campanha */
  isOfficial: boolean;
  campaignMarkerRecordId?: string;
  baseMarkerId?: string | null;
  createdBy?: string | null;
  createdByName?: string | null;
  /** true quando o marcador customizado foi criado pelo Mestre da campanha */
  createdByMaster?: boolean;
  hiddenFromPlayers?: boolean;
  deletedOverride?: boolean;
}

export interface MapRegionOverlay {
  id: string;
  mapId: string;
  name: string;
  color: string;
  capital?: string;
  tradeGoods?: string;
  population?: string;
  summary: string;
  linkedMapId?: string | null;
  /** Vértices do polígono em porcentagem [x, y] */
  points: Array<[number, number]>;
  /** Metadados de origem / campanha */
  isOfficial?: boolean;
  campaignRegionRecordId?: string;
  baseRegionId?: string | null;
}

export interface MapRouteEdge {
  id: string;
  mapId: string;
  name: string;
  fromMarkerId: string;
  toMarkerId: string;
  kind: MapRouteKind;
  /** Pontos intermediários em porcentagem [x, y] (opcional — início e fim vêm dos marcadores) */
  waypoints?: Array<[number, number]>;
  hazard?: string;
  /** Multiplicador de velocidade (padrão 1; estradas = 1.15; difícil = 0.6; portal = instantâneo) */
  speedMultiplier?: number;
  /** Metadados de origem / campanha */
  isOfficial?: boolean;
  campaignRouteRecordId?: string;
  baseRouteId?: string | null;
}

/** Dados brutos persistidos no Supabase para sobreposição da campanha */
export interface CampaignMapRecord {
  id: string;
  campaignId: string;
  mapKey: string;
  replacesOfficialMapId: string | null;
  parentMapKey: string | null;
  parentMarkerId: string | null;
  name: string;
  subtitle: string | null;
  description: string | null;
  imageUrl: string;
  storagePath: string | null;
  width: number;
  height: number;
  distanceUnit: MapDistanceUnit;
  scaleWidthUnits: number;
  hiddenFromPlayers: boolean;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface CampaignMapMarkerRecord {
  id: string;
  campaignId: string;
  mapKey: string;
  baseMarkerId: string | null;
  name: string;
  category: MapMarkerCategory;
  x: number;
  y: number;
  region: string | null;
  summary: string | null;
  description: string | null;
  bannerUrl: string | null;
  color: string | null;
  linkedMapKey: string | null;
  hiddenFromPlayers: boolean;
  deletedOverride: boolean;
  createdBy: string;
  createdByName?: string;
  createdByMaster?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CampaignMapRegionRecord {
  id: string;
  campaignId: string;
  mapKey: string;
  baseRegionId: string | null;
  name: string;
  color: string;
  capital: string | null;
  tradeGoods: string | null;
  population: string | null;
  summary: string | null;
  linkedMapKey: string | null;
  points: Array<[number, number]>;
  deletedOverride: boolean;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface CampaignMapRouteRecord {
  id: string;
  campaignId: string;
  mapKey: string;
  baseRouteId: string | null;
  name: string;
  fromMarkerId: string;
  toMarkerId: string;
  kind: MapRouteKind;
  waypoints: Array<[number, number]>;
  hazard: string | null;
  speedMultiplier: number;
  deletedOverride: boolean;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface CampaignMapBundle {
  maps: CampaignMapRecord[];
  markers: CampaignMapMarkerRecord[];
  regions?: CampaignMapRegionRecord[];
  routes?: CampaignMapRouteRecord[];
}

export interface MapLayerVisibility {
  regions: boolean;
  capitals: boolean;
  cities: boolean;
  landmarks: boolean;
  falls: boolean;
  dungeons: boolean;
  campaign: boolean;
  routes: boolean;
}

export interface TravelSpeedOption {
  id: string;
  label: string;
  metersPerTurn: string;
  kmPerHour: number;
  kmPerDay: number;
}
