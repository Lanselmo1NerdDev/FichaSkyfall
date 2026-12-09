import type { ClassId, SkyfallSheet } from '@/types';
import {
  assertSafeToSave,
  rehydrateSheet,
  stripSheetForStorage,
  type StoredSkyfallSheet,
} from '@/engine';
import { dataRegistry } from '@/data/registry';
import { requireSupabaseClient } from './supabaseClient';

export interface CloudSheetSummary {
  id: string;
  ownerId: string;
  campaignId: string | null;
  name: string;
  status: 'draft' | 'complete';
  level: number;
  legacyName: string;
  classLabel: string;
  pathLabel: string;
  hpCurrent: number;
  hpMax: number;
  epCurrent: number;
  epMax: number;
  playerName?: string;
  updatedAt: string;
}

interface SheetRow {
  id: string;
  owner_id: string;
  campaign_id: string | null;
  name: string;
  status: 'draft' | 'complete';
  summary: Partial<CloudSheetSummary> | null;
  sheet_data: StoredSkyfallSheet;
  last_edited_by: string | null;
  last_edited_at: string;
  updated_at: string;
}

export function buildSheetSummaryPayload(sheet: SkyfallSheet): Omit<
  CloudSheetSummary,
  'id' | 'ownerId' | 'campaignId' | 'updatedAt'
> {
  const legacy = dataRegistry.getLegacyById(sheet.legacyId);
  const classLabel = (
    Object.entries(sheet.computed.classLevelsMap) as Array<[ClassId, number]>
  )
    .filter(([, lv]) => lv > 0)
    .map(([cid, lv]) => `${dataRegistry.getClassById(cid)?.name ?? cid} ${lv}`)
    .join(' / ');
  const pathLabel = sheet.pathIds
    .map((pid) => dataRegistry.getPathById(pid)?.name)
    .filter(Boolean)
    .join(', ');

  return {
    name: sheet.name,
    status: sheet.status,
    level: sheet.level,
    legacyName: legacy?.name ?? sheet.legacyId,
    classLabel,
    pathLabel,
    hpCurrent: sheet.session.currentHp,
    hpMax: sheet.computed.maxHp,
    epCurrent: sheet.session.currentEp,
    epMax: sheet.computed.maxEp,
    playerName: sheet.playerName,
  };
}

/**
 * Busca todas as fichas pertencentes ao usuário autenticado na nuvem e reidrata cada uma.
 */
export async function fetchMyCloudSheets(): Promise<SkyfallSheet[]> {
  const client = requireSupabaseClient();
  const { data: userData } = await client.auth.getUser();
  if (!userData.user) return [];

  const { data, error } = await client
    .from('sheets')
    .select('id, owner_id, campaign_id, name, status, summary, sheet_data, last_edited_by, last_edited_at, updated_at')
    .eq('owner_id', userData.user.id)
    .order('updated_at', { ascending: false });

  if (error) throw new Error(error.message);
  return ((data ?? []) as SheetRow[]).map((row) =>
    rehydrateSheet({
      ...row.sheet_data,
      id: row.id,
      campaignId: row.campaign_id ?? undefined,
      updatedAt: row.updated_at,
    })
  );
}

/**
 * Busca uma ficha individual na nuvem (permite ao Mestre abrir e editar fichas da sua campanha).
 */
export async function fetchCloudSheetById(
  sheetId: string
): Promise<{ sheet: SkyfallSheet; ownerId: string } | null> {
  const client = requireSupabaseClient();
  const { data, error } = await client
    .from('sheets')
    .select('id, owner_id, campaign_id, name, status, summary, sheet_data, last_edited_by, last_edited_at, updated_at')
    .eq('id', sheetId)
    .maybeSingle();

  if (error) throw new Error(error.message);
  if (!data) return null;
  const row = data as SheetRow;
  return {
    ownerId: row.owner_id,
    sheet: rehydrateSheet({
      ...row.sheet_data,
      id: row.id,
      campaignId: row.campaign_id ?? undefined,
      updatedAt: row.updated_at,
    }),
  };
}

/**
 * Lista resumos leves das fichas vinculadas a uma campanha (para o Dashboard da Campanha).
 */
export async function fetchCampaignSheets(
  campaignId: string
): Promise<CloudSheetSummary[]> {
  const client = requireSupabaseClient();
  const { data, error } = await client
    .from('sheets')
    .select('id, owner_id, campaign_id, name, status, summary, updated_at')
    .eq('campaign_id', campaignId)
    .order('updated_at', { ascending: false });

  if (error) throw new Error(error.message);
  return (data ?? []).map((row) => {
    const s = (row.summary ?? {}) as Partial<CloudSheetSummary>;
    return {
      id: row.id as string,
      ownerId: row.owner_id as string,
      campaignId: (row.campaign_id as string | null) ?? null,
      name: (row.name as string) ?? s.name ?? 'Personagem',
      status: (row.status as 'draft' | 'complete') ?? 'complete',
      level: s.level ?? 1,
      legacyName: s.legacyName ?? '—',
      classLabel: s.classLabel ?? '—',
      pathLabel: s.pathLabel ?? '',
      hpCurrent: s.hpCurrent ?? 0,
      hpMax: s.hpMax ?? 0,
      epCurrent: s.epCurrent ?? 0,
      epMax: s.epMax ?? 0,
      playerName: s.playerName,
      updatedAt: row.updated_at as string,
    };
  });
}

/**
 * Salva (upsert) uma ficha na nuvem com strip + guarda contra critical wipe.
 */
export async function upsertCloudSheet(
  sheet: SkyfallSheet,
  options?: { baseline?: StoredSkyfallSheet; preserveOwnerId?: string }
): Promise<void> {
  const client = requireSupabaseClient();
  const { data: userData } = await client.auth.getUser();
  if (!userData.user) {
    throw new Error('Faça login para sincronizar fichas na nuvem.');
  }

  const stripped = stripSheetForStorage(sheet);
  if (options?.baseline) {
    assertSafeToSave(options.baseline, stripped);
  }

  const now = new Date().toISOString();
  const summary = buildSheetSummaryPayload(sheet);

  // Se o Mestre está editando a ficha de um jogador, faz UPDATE sem trocar owner_id
  if (options?.preserveOwnerId && options.preserveOwnerId !== userData.user.id) {
    const { error } = await client
      .from('sheets')
      .update({
        name: sheet.name,
        status: sheet.status,
        summary,
        sheet_data: stripped,
        last_edited_by: userData.user.id,
        last_edited_at: now,
        updated_at: now,
      })
      .eq('id', sheet.id);
    if (error) throw new Error(error.message);
    return;
  }

  const { error } = await client.from('sheets').upsert(
    {
      id: sheet.id,
      owner_id: userData.user.id,
      campaign_id: sheet.campaignId ?? null,
      name: sheet.name,
      status: sheet.status,
      summary,
      sheet_data: stripped,
      last_edited_by: userData.user.id,
      last_edited_at: now,
      updated_at: now,
    },
    { onConflict: 'id' }
  );

  if (error) throw new Error(error.message);
}

export async function deleteCloudSheet(sheetId: string): Promise<void> {
  const client = requireSupabaseClient();
  const { error } = await client.from('sheets').delete().eq('id', sheetId);
  if (error) throw new Error(error.message);
}

export async function linkSheetToCampaign(
  sheet: SkyfallSheet,
  campaignId: string | null
): Promise<SkyfallSheet> {
  const updated: SkyfallSheet = {
    ...sheet,
    campaignId: campaignId ?? undefined,
    updatedAt: new Date().toISOString(),
  };
  await upsertCloudSheet(updated);
  return updated;
}
