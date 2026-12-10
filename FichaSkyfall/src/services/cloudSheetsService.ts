import type {
  SheetSummaryPayload,
  SkyfallSheet,
  StoredSkyfallSheet,
} from '@/types';
import { rulesApi } from './rulesApiClient';
import { requireSupabaseClient } from './supabaseClient';

export interface CloudSheetSummary extends SheetSummaryPayload {
  id: string;
  ownerId: string;
  campaignId: string | null;
  updatedAt: string;
}

export interface HydratedCloudSheetRecord {
  sheet: SkyfallSheet;
  stored: StoredSkyfallSheet;
  ownerId: string;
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

/**
 * Busca todas as fichas pertencentes ao usuário autenticado na nuvem
 * e reidrata em lote através do backend de regras.
 */
export async function fetchMyCloudSheets(): Promise<HydratedCloudSheetRecord[]> {
  const client = requireSupabaseClient();
  const { data: userData } = await client.auth.getUser();
  if (!userData.user) return [];

  const { data, error } = await client
    .from('sheets')
    .select(
      'id, owner_id, campaign_id, name, status, summary, sheet_data, last_edited_by, last_edited_at, updated_at'
    )
    .eq('owner_id', userData.user.id)
    .order('updated_at', { ascending: false });

  if (error) throw new Error(error.message);
  const rows = (data ?? []) as SheetRow[];
  if (rows.length === 0) return [];

  const mergedStored: StoredSkyfallSheet[] = rows.map((row) => ({
    ...row.sheet_data,
    id: row.id,
    campaignId: row.campaign_id ?? undefined,
    updatedAt: row.updated_at,
    __stripped__: true,
  }));

  const hydrated = await rulesApi.rehydrateBatch(mergedStored);
  return hydrated.map((sheet, idx) => ({
    sheet,
    stored: mergedStored[idx]!,
    ownerId: rows[idx]!.owner_id,
  }));
}

/**
 * Busca uma ficha individual na nuvem (permite ao Mestre abrir e editar fichas da sua campanha)
 * e reidrata usando o backend de regras.
 */
export async function fetchCloudSheetById(
  sheetId: string
): Promise<{ sheet: SkyfallSheet; ownerId: string } | null> {
  const client = requireSupabaseClient();
  const { data, error } = await client
    .from('sheets')
    .select(
      'id, owner_id, campaign_id, name, status, summary, sheet_data, last_edited_by, last_edited_at, updated_at'
    )
    .eq('id', sheetId)
    .maybeSingle();

  if (error) throw new Error(error.message);
  if (!data) return null;
  const row = data as SheetRow;
  const sheet = await rulesApi.rehydrateSheet({
    ...row.sheet_data,
    id: row.id,
    campaignId: row.campaign_id ?? undefined,
    updatedAt: row.updated_at,
  });

  return {
    ownerId: row.owner_id,
    sheet,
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
 * Salva (upsert) uma ficha na nuvem: validação anti-wipe, strip e geração de summary
 * são executados integralmente pelo backend de regras.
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

  const prepared = await rulesApi.prepareSheetStorage(sheet, options?.baseline);
  const now = new Date().toISOString();

  // Se o Mestre está editando a ficha de um jogador, faz UPDATE sem trocar owner_id
  if (options?.preserveOwnerId && options.preserveOwnerId !== userData.user.id) {
    const { error } = await client
      .from('sheets')
      .update({
        name: prepared.sheet.name,
        status: prepared.sheet.status,
        summary: prepared.summary,
        sheet_data: prepared.stored,
        last_edited_by: userData.user.id,
        last_edited_at: now,
        updated_at: now,
      })
      .eq('id', prepared.sheet.id);
    if (error) throw new Error(error.message);
    return;
  }

  const { error } = await client.from('sheets').upsert(
    {
      id: prepared.sheet.id,
      owner_id: userData.user.id,
      campaign_id: prepared.sheet.campaignId ?? null,
      name: prepared.sheet.name,
      status: prepared.sheet.status,
      summary: prepared.summary,
      sheet_data: prepared.stored,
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
