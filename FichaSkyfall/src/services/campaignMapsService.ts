import type {
  CampaignMapBundle,
  CampaignMapMarkerRecord,
  CampaignMapRecord,
  CampaignMapRegionRecord,
  CampaignMapRouteRecord,
  MapDistanceUnit,
  MapMarkerCategory,
  MapRouteKind,
} from '@/types';
import { requireSupabaseClient } from './supabaseClient';

const STORAGE_BUCKET = 'campaign-maps';
const MAX_UPLOAD_DIMENSION = 3200;

interface CampaignMapRow {
  id: string;
  campaign_id: string;
  map_key: string;
  replaces_official_map_id: string | null;
  parent_map_key: string | null;
  parent_marker_id: string | null;
  name: string;
  subtitle: string | null;
  description: string | null;
  image_url: string;
  storage_path: string | null;
  width: number;
  height: number;
  distance_unit: MapDistanceUnit;
  scale_width_units: number;
  hidden_from_players: boolean;
  created_by: string;
  created_at: string;
  updated_at: string;
}

interface CampaignMapMarkerRow {
  id: string;
  campaign_id: string;
  map_key: string;
  base_marker_id: string | null;
  name: string;
  category: MapMarkerCategory;
  x: number;
  y: number;
  region: string | null;
  summary: string | null;
  description: string | null;
  banner_url: string | null;
  color: string | null;
  linked_map_key: string | null;
  hidden_from_players: boolean;
  deleted_override: boolean;
  created_by: string;
  created_at: string;
  updated_at: string;
}

interface CampaignMapRegionRow {
  id: string;
  campaign_id: string;
  map_key: string;
  base_region_id: string | null;
  name: string;
  color: string;
  capital: string | null;
  trade_goods: string | null;
  population: string | null;
  summary: string | null;
  linked_map_key: string | null;
  points: unknown;
  deleted_override: boolean;
  created_by: string;
  created_at: string;
  updated_at: string;
}

interface CampaignMapRouteRow {
  id: string;
  campaign_id: string;
  map_key: string;
  base_route_id: string | null;
  name: string;
  from_marker_id: string;
  to_marker_id: string;
  kind: MapRouteKind;
  waypoints: unknown;
  hazard: string | null;
  speed_multiplier: number;
  deleted_override: boolean;
  created_by: string;
  created_at: string;
  updated_at: string;
}

function parsePointPairs(raw: unknown): Array<[number, number]> {
  if (!Array.isArray(raw)) return [];
  const out: Array<[number, number]> = [];
  for (const item of raw) {
    if (
      Array.isArray(item) &&
      item.length >= 2 &&
      Number.isFinite(Number(item[0])) &&
      Number.isFinite(Number(item[1]))
    ) {
      out.push([Number(item[0]), Number(item[1])]);
    }
  }
  return out;
}

function isMissingTableError(error: { code?: string; message?: string } | null): boolean {
  if (!error) return false;
  return (
    error.code === '42P01' ||
    error.code === 'PGRST205' ||
    Boolean(error.message?.includes('does not exist')) ||
    Boolean(error.message?.includes('Could not find the table'))
  );
}

function mapCampaignMapRow(row: CampaignMapRow): CampaignMapRecord {
  return {
    id: row.id,
    campaignId: row.campaign_id,
    mapKey: row.map_key,
    replacesOfficialMapId: row.replaces_official_map_id,
    parentMapKey: row.parent_map_key,
    parentMarkerId: row.parent_marker_id,
    name: row.name,
    subtitle: row.subtitle,
    description: row.description,
    imageUrl: row.image_url,
    storagePath: row.storage_path,
    width: Number(row.width),
    height: Number(row.height),
    distanceUnit: row.distance_unit,
    scaleWidthUnits: Number(row.scale_width_units),
    hiddenFromPlayers: Boolean(row.hidden_from_players),
    createdBy: row.created_by,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapCampaignMarkerRow(
  row: CampaignMapMarkerRow,
  profileMap: Map<string, string>,
  ownerId: string | null
): CampaignMapMarkerRecord {
  return {
    id: row.id,
    campaignId: row.campaign_id,
    mapKey: row.map_key,
    baseMarkerId: row.base_marker_id,
    name: row.name,
    category: row.category,
    x: Number(row.x),
    y: Number(row.y),
    region: row.region,
    summary: row.summary,
    description: row.description,
    bannerUrl: row.banner_url,
    color: row.color,
    linkedMapKey: row.linked_map_key,
    hiddenFromPlayers: Boolean(row.hidden_from_players),
    deletedOverride: Boolean(row.deleted_override),
    createdBy: row.created_by,
    createdByName: profileMap.get(row.created_by) ?? 'Aventureiro',
    createdByMaster: Boolean(ownerId && row.created_by === ownerId),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapCampaignRegionRow(row: CampaignMapRegionRow): CampaignMapRegionRecord {
  return {
    id: row.id,
    campaignId: row.campaign_id,
    mapKey: row.map_key,
    baseRegionId: row.base_region_id,
    name: row.name,
    color: row.color || '#7a9a36',
    capital: row.capital,
    tradeGoods: row.trade_goods,
    population: row.population,
    summary: row.summary,
    linkedMapKey: row.linked_map_key,
    points: parsePointPairs(row.points),
    deletedOverride: Boolean(row.deleted_override),
    createdBy: row.created_by,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapCampaignRouteRow(row: CampaignMapRouteRow): CampaignMapRouteRecord {
  return {
    id: row.id,
    campaignId: row.campaign_id,
    mapKey: row.map_key,
    baseRouteId: row.base_route_id,
    name: row.name,
    fromMarkerId: row.from_marker_id,
    toMarkerId: row.to_marker_id,
    kind: row.kind,
    waypoints: parsePointPairs(row.waypoints),
    hazard: row.hazard,
    speedMultiplier: Number(row.speed_multiplier) || 1,
    deletedOverride: Boolean(row.deleted_override),
    createdBy: row.created_by,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

/**
 * Carrega todos os mapas customizados/overrides, marcadores, regiões e rotas da campanha.
 */
export async function fetchCampaignMapBundle(
  campaignId: string
): Promise<CampaignMapBundle> {
  const client = requireSupabaseClient();

  const [campRes, mapsRes, markersRes, regionsRes, routesRes] = await Promise.all([
    client
      .from('campaigns')
      .select('owner_id')
      .eq('id', campaignId)
      .maybeSingle(),
    client
      .from('campaign_maps')
      .select('*')
      .eq('campaign_id', campaignId)
      .order('created_at', { ascending: true }),
    client
      .from('campaign_map_markers')
      .select('*')
      .eq('campaign_id', campaignId)
      .order('created_at', { ascending: true }),
    client
      .from('campaign_map_regions')
      .select('*')
      .eq('campaign_id', campaignId)
      .order('created_at', { ascending: true }),
    client
      .from('campaign_map_routes')
      .select('*')
      .eq('campaign_id', campaignId)
      .order('created_at', { ascending: true }),
  ]);

  if (mapsRes.error) {
    throw new Error(
      `Erro ao carregar mapas da campanha: ${mapsRes.error.message}`
    );
  }
  if (markersRes.error) {
    throw new Error(
      `Erro ao carregar marcadores da campanha: ${markersRes.error.message}`
    );
  }
  if (regionsRes.error && !isMissingTableError(regionsRes.error)) {
    throw new Error(
      `Erro ao carregar regiões da campanha: ${regionsRes.error.message}`
    );
  }
  if (routesRes.error && !isMissingTableError(routesRes.error)) {
    throw new Error(
      `Erro ao carregar rotas da campanha: ${routesRes.error.message}`
    );
  }

  const ownerId = (campRes.data?.owner_id as string | undefined) ?? null;
  const markerRows = (markersRes.data ?? []) as CampaignMapMarkerRow[];
  const authorIds = Array.from(new Set(markerRows.map((m) => m.created_by)));
  const profileMap = new Map<string, string>();

  if (authorIds.length > 0) {
    const { data: profiles } = await client
      .from('profiles')
      .select('id, display_name')
      .in('id', authorIds);
    for (const p of profiles ?? []) {
      profileMap.set(p.id as string, (p.display_name as string) || 'Aventureiro');
    }
  }

  return {
    maps: ((mapsRes.data ?? []) as CampaignMapRow[]).map(mapCampaignMapRow),
    markers: markerRows.map((row) =>
      mapCampaignMarkerRow(row, profileMap, ownerId)
    ),
    regions: (
      (regionsRes.error ? [] : regionsRes.data ?? []) as CampaignMapRegionRow[]
    ).map(mapCampaignRegionRow),
    routes: (
      (routesRes.error ? [] : routesRes.data ?? []) as CampaignMapRouteRow[]
    ).map(mapCampaignRouteRow),
  };
}

/**
 * Otimiza a imagem do mapa no navegador (redimensionando se exceder 3200px e
 * convertendo para WebP quando suportado) e retorna o Blob + dimensões naturais.
 */
export async function prepareMapImageFile(file: File): Promise<{
  blob: Blob;
  width: number;
  height: number;
  contentType: string;
  extension: string;
}> {
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () =>
        reject(new Error('Não foi possível ler o arquivo de imagem selecionado.'));
      el.src = objectUrl;
    });

    const scale = Math.min(
      1,
      MAX_UPLOAD_DIMENSION / Math.max(img.naturalWidth, img.naturalHeight)
    );
    const width = Math.max(100, Math.round(img.naturalWidth * scale));
    const height = Math.max(100, Math.round(img.naturalHeight * scale));

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      return {
        blob: file,
        width: img.naturalWidth,
        height: img.naturalHeight,
        contentType: file.type || 'image/jpeg',
        extension: file.name.split('.').pop()?.toLowerCase() || 'jpg',
      };
    }

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, 0, 0, width, height);

    const webpBlob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob((b) => resolve(b), 'image/webp', 0.88)
    );

    if (webpBlob && webpBlob.type === 'image/webp') {
      return {
        blob: webpBlob,
        width,
        height,
        contentType: 'image/webp',
        extension: 'webp',
      };
    }

    const jpegBlob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob((b) => resolve(b), 'image/jpeg', 0.88)
    );

    if (jpegBlob) {
      return {
        blob: jpegBlob,
        width,
        height,
        contentType: 'image/jpeg',
        extension: 'jpg',
      };
    }

    return {
      blob: file,
      width,
      height,
      contentType: file.type || 'image/png',
      extension: 'png',
    };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

/**
 * Lê dimensões naturais de uma imagem externa por URL.
 */
export async function probeImageUrlDimensions(
  url: string
): Promise<{ width: number; height: number }> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () =>
      resolve({
        width: img.naturalWidth || 1600,
        height: img.naturalHeight || 1200,
      });
    img.onerror = () => resolve({ width: 1600, height: 1200 });
    img.src = url;
  });
}

/**
 * Envia arquivo de imagem de mapa para o Supabase Storage (somente Mestre).
 */
export async function uploadCampaignMapImage(
  campaignId: string,
  file: File
): Promise<{
  imageUrl: string;
  storagePath: string;
  width: number;
  height: number;
}> {
  const client = requireSupabaseClient();
  const prepared = await prepareMapImageFile(file);
  const slug = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const storagePath = `${campaignId}/${slug}.${prepared.extension}`;

  const { error } = await client.storage
    .from(STORAGE_BUCKET)
    .upload(storagePath, prepared.blob, {
      contentType: prepared.contentType,
      cacheControl: '3600',
      upsert: false,
    });

  if (error) {
    throw new Error(`Falha ao enviar imagem do mapa: ${error.message}`);
  }

  const { data } = client.storage.from(STORAGE_BUCKET).getPublicUrl(storagePath);

  return {
    imageUrl: data.publicUrl,
    storagePath,
    width: prepared.width,
    height: prepared.height,
  };
}

export async function removeCampaignMapStorageFile(
  storagePath: string | null | undefined
): Promise<void> {
  if (!storagePath) return;
  const client = requireSupabaseClient();
  await client.storage.from(STORAGE_BUCKET).remove([storagePath]);
}

export interface UpsertCampaignMapInput {
  campaignId: string;
  mapKey: string;
  replacesOfficialMapId?: string | null;
  parentMapKey?: string | null;
  parentMarkerId?: string | null;
  name: string;
  subtitle?: string | null;
  description?: string | null;
  imageUrl: string;
  storagePath?: string | null;
  width: number;
  height: number;
  distanceUnit: MapDistanceUnit;
  scaleWidthUnits: number;
  hiddenFromPlayers?: boolean;
}

/**
 * Cria ou atualiza um mapa customizado ou substituição de mapa oficial (somente Mestre).
 */
export async function upsertCampaignMap(
  input: UpsertCampaignMapInput
): Promise<CampaignMapRecord> {
  const client = requireSupabaseClient();
  const { data: userData } = await client.auth.getUser();
  if (!userData.user) throw new Error('Faça login para salvar o mapa.');

  const payload = {
    campaign_id: input.campaignId,
    map_key: input.mapKey.trim(),
    replaces_official_map_id: input.replacesOfficialMapId ?? null,
    parent_map_key: input.parentMapKey ?? null,
    parent_marker_id: input.parentMarkerId ?? null,
    name: input.name.trim(),
    subtitle: input.subtitle?.trim() || null,
    description: input.description?.trim() || null,
    image_url: input.imageUrl.trim(),
    storage_path: input.storagePath ?? null,
    width: Math.max(100, Math.round(input.width)),
    height: Math.max(100, Math.round(input.height)),
    distance_unit: input.distanceUnit,
    scale_width_units: Math.max(1, Number(input.scaleWidthUnits)),
    hidden_from_players: Boolean(input.hiddenFromPlayers),
    created_by: userData.user.id,
    updated_at: new Date().toISOString(),
  };

  const { data, error } = await client
    .from('campaign_maps')
    .upsert(payload, { onConflict: 'campaign_id,map_key' })
    .select('*')
    .single();

  if (error) throw new Error(`Erro ao salvar mapa: ${error.message}`);
  return mapCampaignMapRow(data as CampaignMapRow);
}

/**
 * Remove um mapa customizado ou restaura um mapa oficial substituído (somente Mestre).
 */
export async function deleteCampaignMap(
  recordId: string,
  storagePath?: string | null
): Promise<void> {
  const client = requireSupabaseClient();
  const { error } = await client.from('campaign_maps').delete().eq('id', recordId);
  if (error) throw new Error(`Erro ao remover mapa: ${error.message}`);
  await removeCampaignMapStorageFile(storagePath);
}

export interface SaveCampaignMarkerInput {
  id?: string;
  campaignId: string;
  mapKey: string;
  baseMarkerId?: string | null;
  name: string;
  category: MapMarkerCategory;
  x: number;
  y: number;
  region?: string | null;
  summary?: string | null;
  description?: string | null;
  bannerUrl?: string | null;
  color?: string | null;
  linkedMapKey?: string | null;
  hiddenFromPlayers?: boolean;
  deletedOverride?: boolean;
}

/**
 * Cria ou atualiza um marcador da campanha (ou override de marcador oficial pelo Mestre).
 */
export async function saveCampaignMarker(
  input: SaveCampaignMarkerInput
): Promise<CampaignMapMarkerRecord> {
  const client = requireSupabaseClient();
  const { data: userData } = await client.auth.getUser();
  if (!userData.user) throw new Error('Faça login para salvar marcadores.');

  const clampedX = Math.max(0, Math.min(100, Number(input.x)));
  const clampedY = Math.max(0, Math.min(100, Number(input.y)));

  const basePayload = {
    campaign_id: input.campaignId,
    map_key: input.mapKey,
    base_marker_id: input.baseMarkerId ?? null,
    name: input.name.trim(),
    category: input.category,
    x: clampedX,
    y: clampedY,
    region: input.region?.trim() || null,
    summary: input.summary?.trim() || null,
    description: input.description?.trim() || null,
    banner_url: input.bannerUrl?.trim() || null,
    color: input.color || null,
    linked_map_key: input.linkedMapKey ?? null,
    hidden_from_players: Boolean(input.hiddenFromPlayers),
    deleted_override: Boolean(input.deletedOverride),
    updated_at: new Date().toISOString(),
  };

  let targetId = input.id;
  if (!targetId && input.baseMarkerId) {
    const { data: existingOv } = await client
      .from('campaign_map_markers')
      .select('id')
      .eq('campaign_id', input.campaignId)
      .eq('map_key', input.mapKey)
      .eq('base_marker_id', input.baseMarkerId)
      .maybeSingle();
    if (existingOv?.id) targetId = existingOv.id as string;
  }

  let row: CampaignMapMarkerRow;

  if (targetId) {
    const { data, error } = await client
      .from('campaign_map_markers')
      .update(basePayload)
      .eq('id', targetId)
      .select('*')
      .single();
    if (error) throw new Error(`Erro ao atualizar marcador: ${error.message}`);
    row = data as CampaignMapMarkerRow;
  } else {
    const { data, error } = await client
      .from('campaign_map_markers')
      .insert({
        ...basePayload,
        created_by: userData.user.id,
      })
      .select('*')
      .single();
    if (error) throw new Error(`Erro ao criar marcador: ${error.message}`);
    row = data as CampaignMapMarkerRow;
  }

  const [{ data: prof }, { data: camp }] = await Promise.all([
    client
      .from('profiles')
      .select('id, display_name')
      .eq('id', row.created_by)
      .maybeSingle(),
    client
      .from('campaigns')
      .select('owner_id')
      .eq('id', input.campaignId)
      .maybeSingle(),
  ]);
  const profileMap = new Map<string, string>();
  if (prof) {
    profileMap.set(prof.id as string, (prof.display_name as string) || 'Aventureiro');
  }
  const ownerId = (camp?.owner_id as string | undefined) ?? null;

  return mapCampaignMarkerRow(row, profileMap, ownerId);
}

export async function deleteCampaignMarker(recordId: string): Promise<void> {
  const client = requireSupabaseClient();
  const { error } = await client
    .from('campaign_map_markers')
    .delete()
    .eq('id', recordId);
  if (error) throw new Error(`Erro ao excluir marcador: ${error.message}`);
}

/**
 * Restaura todos os marcadores oficiais sobrescritos/ocultados pelo Mestre em um mapa,
 * preservando os marcadores criados pelos jogadores.
 */
export async function resetCampaignOfficialMarkersForMap(
  campaignId: string,
  mapKey: string
): Promise<void> {
  const client = requireSupabaseClient();
  const { error } = await client
    .from('campaign_map_markers')
    .delete()
    .eq('campaign_id', campaignId)
    .eq('map_key', mapKey)
    .not('base_marker_id', 'is', null);
  if (error) {
    throw new Error(`Erro ao restaurar marcadores oficiais: ${error.message}`);
  }
}

export interface SaveCampaignRegionInput {
  id?: string;
  campaignId: string;
  mapKey: string;
  baseRegionId?: string | null;
  name: string;
  color: string;
  capital?: string | null;
  tradeGoods?: string | null;
  population?: string | null;
  summary?: string | null;
  linkedMapKey?: string | null;
  points: Array<[number, number]>;
  deletedOverride?: boolean;
}

/**
 * Cria ou atualiza uma região da campanha (ou override de região oficial — somente Mestre).
 */
export async function saveCampaignRegion(
  input: SaveCampaignRegionInput
): Promise<CampaignMapRegionRecord> {
  const client = requireSupabaseClient();
  const { data: userData } = await client.auth.getUser();
  if (!userData.user) throw new Error('Faça login para salvar regiões.');

  let targetId = input.id;
  if (!targetId && input.baseRegionId) {
    const { data: existingOv } = await client
      .from('campaign_map_regions')
      .select('id')
      .eq('campaign_id', input.campaignId)
      .eq('map_key', input.mapKey)
      .eq('base_region_id', input.baseRegionId)
      .maybeSingle();
    if (existingOv?.id) targetId = existingOv.id as string;
  }

  const basePayload = {
    campaign_id: input.campaignId,
    map_key: input.mapKey,
    base_region_id: input.baseRegionId ?? null,
    name: input.name.trim(),
    color: input.color || '#7a9a36',
    capital: input.capital?.trim() || null,
    trade_goods: input.tradeGoods?.trim() || null,
    population: input.population?.trim() || null,
    summary: input.summary?.trim() || null,
    linked_map_key: input.linkedMapKey || null,
    points: input.points,
    deleted_override: Boolean(input.deletedOverride),
    updated_at: new Date().toISOString(),
  };

  if (targetId) {
    const { data, error } = await client
      .from('campaign_map_regions')
      .update(basePayload)
      .eq('id', targetId)
      .select('*')
      .single();
    if (error) {
      if (isMissingTableError(error)) {
        throw new Error(
          'A tabela campaign_map_regions ainda não existe no Supabase. Execute a migration 20261226000002_campaign_map_studio.sql.'
        );
      }
      throw new Error(`Erro ao atualizar região: ${error.message}`);
    }
    return mapCampaignRegionRow(data as CampaignMapRegionRow);
  }

  const { data, error } = await client
    .from('campaign_map_regions')
    .insert({
      ...basePayload,
      created_by: userData.user.id,
    })
    .select('*')
    .single();

  if (error) {
    if (isMissingTableError(error)) {
      throw new Error(
        'A tabela campaign_map_regions ainda não existe no Supabase. Execute a migration 20261226000002_campaign_map_studio.sql.'
      );
    }
    throw new Error(`Erro ao criar região: ${error.message}`);
  }
  return mapCampaignRegionRow(data as CampaignMapRegionRow);
}

export async function deleteCampaignRegion(recordId: string): Promise<void> {
  const client = requireSupabaseClient();
  const { error } = await client
    .from('campaign_map_regions')
    .delete()
    .eq('id', recordId);
  if (error) throw new Error(`Erro ao excluir região: ${error.message}`);
}

export async function resetCampaignRegionsForMap(
  campaignId: string,
  mapKey: string
): Promise<void> {
  const client = requireSupabaseClient();
  const { error } = await client
    .from('campaign_map_regions')
    .delete()
    .eq('campaign_id', campaignId)
    .eq('map_key', mapKey);
  if (error && !isMissingTableError(error)) {
    throw new Error(`Erro ao restaurar regiões da campanha: ${error.message}`);
  }
}

export interface SaveCampaignRouteInput {
  id?: string;
  campaignId: string;
  mapKey: string;
  baseRouteId?: string | null;
  name: string;
  fromMarkerId: string;
  toMarkerId: string;
  kind: MapRouteKind;
  waypoints?: Array<[number, number]>;
  hazard?: string | null;
  speedMultiplier?: number;
  deletedOverride?: boolean;
}

/**
 * Cria ou atualiza uma rota da campanha (ou override de rota oficial — somente Mestre).
 */
export async function saveCampaignRoute(
  input: SaveCampaignRouteInput
): Promise<CampaignMapRouteRecord> {
  const client = requireSupabaseClient();
  const { data: userData } = await client.auth.getUser();
  if (!userData.user) throw new Error('Faça login para salvar rotas.');

  let targetId = input.id;
  if (!targetId && input.baseRouteId) {
    const { data: existingOv } = await client
      .from('campaign_map_routes')
      .select('id')
      .eq('campaign_id', input.campaignId)
      .eq('map_key', input.mapKey)
      .eq('base_route_id', input.baseRouteId)
      .maybeSingle();
    if (existingOv?.id) targetId = existingOv.id as string;
  }

  const basePayload = {
    campaign_id: input.campaignId,
    map_key: input.mapKey,
    base_route_id: input.baseRouteId ?? null,
    name: input.name.trim(),
    from_marker_id: input.fromMarkerId,
    to_marker_id: input.toMarkerId,
    kind: input.kind,
    waypoints: input.waypoints ?? [],
    hazard: input.hazard?.trim() || null,
    speed_multiplier: Number(input.speedMultiplier ?? 1) || 1,
    deleted_override: Boolean(input.deletedOverride),
    updated_at: new Date().toISOString(),
  };

  if (targetId) {
    const { data, error } = await client
      .from('campaign_map_routes')
      .update(basePayload)
      .eq('id', targetId)
      .select('*')
      .single();
    if (error) {
      if (isMissingTableError(error)) {
        throw new Error(
          'A tabela campaign_map_routes ainda não existe no Supabase. Execute a migration 20261226000002_campaign_map_studio.sql.'
        );
      }
      throw new Error(`Erro ao atualizar rota: ${error.message}`);
    }
    return mapCampaignRouteRow(data as CampaignMapRouteRow);
  }

  const { data, error } = await client
    .from('campaign_map_routes')
    .insert({
      ...basePayload,
      created_by: userData.user.id,
    })
    .select('*')
    .single();

  if (error) {
    if (isMissingTableError(error)) {
      throw new Error(
        'A tabela campaign_map_routes ainda não existe no Supabase. Execute a migration 20261226000002_campaign_map_studio.sql.'
      );
    }
    throw new Error(`Erro ao criar rota: ${error.message}`);
  }
  return mapCampaignRouteRow(data as CampaignMapRouteRow);
}

export async function deleteCampaignRoute(recordId: string): Promise<void> {
  const client = requireSupabaseClient();
  const { error } = await client
    .from('campaign_map_routes')
    .delete()
    .eq('id', recordId);
  if (error) throw new Error(`Erro ao excluir rota: ${error.message}`);
}

export async function resetCampaignRoutesForMap(
  campaignId: string,
  mapKey: string
): Promise<void> {
  const client = requireSupabaseClient();
  const { error } = await client
    .from('campaign_map_routes')
    .delete()
    .eq('campaign_id', campaignId)
    .eq('map_key', mapKey);
  if (error && !isMissingTableError(error)) {
    throw new Error(`Erro ao restaurar rotas da campanha: ${error.message}`);
  }
}
