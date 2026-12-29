import type {
  ActiveEffect,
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

export interface CampaignAllyTarget {
  sheetId: string;
  name: string;
  ownerId?: string;
  level: number;
  legacyName?: string;
  classLabel?: string;
  playerName?: string;
  hpCurrent: number;
  hpMax: number;
  activeConditionIds: string[];
  source: 'local' | 'cloud';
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

/**
 * Lista fichas aliadas da campanha disponíveis como alvos de habilidades/magias.
 * Usa a RPC `list_campaign_ally_targets` (permite que jogadores vejam colegas de mesa)
 * e faz fallback gracioso para `fetchCampaignSheets` caso a RPC ainda não esteja publicada.
 */
export async function fetchCampaignAllyTargets(
  campaignId: string
): Promise<CampaignAllyTarget[]> {
  const client = requireSupabaseClient();
  const { data, error } = await client.rpc('list_campaign_ally_targets', {
    p_campaign_id: campaignId,
  });

  if (!error && Array.isArray(data)) {
    return (
      data as Array<{
        sheet_id: string;
        owner_id: string;
        name: string;
        level: number;
        legacy_name: string;
        class_label: string;
        player_name: string | null;
        hp_current: number;
        hp_max: number;
        active_condition_ids: string[] | null;
      }>
    ).map((row) => ({
      sheetId: row.sheet_id,
      ownerId: row.owner_id,
      name: row.name,
      level: row.level ?? 1,
      legacyName: row.legacy_name ?? '—',
      classLabel: row.class_label ?? '—',
      playerName: row.player_name ?? undefined,
      hpCurrent: row.hp_current ?? 0,
      hpMax: row.hp_max ?? 0,
      activeConditionIds: Array.isArray(row.active_condition_ids)
        ? row.active_condition_ids
        : [],
      source: 'cloud' as const,
    }));
  }

  // Fallback para Mestres ou instâncias sem a RPC nova
  const summaries = await fetchCampaignSheets(campaignId);
  return summaries.map((s) => ({
    sheetId: s.id,
    ownerId: s.ownerId,
    name: s.name,
    level: s.level,
    legacyName: s.legacyName,
    classLabel: s.classLabel,
    playerName: s.playerName,
    hpCurrent: s.hpCurrent,
    hpMax: s.hpMax,
    activeConditionIds: [],
    source: 'cloud' as const,
  }));
}

/**
 * Aplica efeito ativo, cura de PV, PV/PE temporários e/ou remoção de condições
 * diretamente em uma ficha aliada da mesma campanha na nuvem.
 */
export async function applyEffectToCloudCampaignSheet(params: {
  campaignId: string;
  targetSheetId: string;
  effect?: ActiveEffect;
  healHp?: number;
  tempHp?: number;
  tempEp?: number;
  removeConditionIds?: string[];
}): Promise<void> {
  const client = requireSupabaseClient();
  const { error } = await client.rpc('apply_campaign_sheet_effect', {
    p_campaign_id: params.campaignId,
    p_target_sheet_id: params.targetSheetId,
    p_effect: params.effect ?? null,
    p_heal_hp: params.healHp ?? 0,
    p_temp_hp: params.tempHp ?? 0,
    p_temp_ep: params.tempEp ?? 0,
    p_remove_condition_ids: params.removeConditionIds ?? [],
  });

  if (!error) return;

  // Fallback para o Mestre ou dono da ficha caso a RPC ainda não tenha sido migrada no banco
  const remote = await fetchCloudSheetById(params.targetSheetId);
  if (!remote) {
    throw new Error(error.message);
  }

  let nextSession = { ...remote.sheet.session };
  if (params.healHp && params.healHp > 0) {
    nextSession.currentHp = Math.min(
      remote.sheet.computed.maxHp,
      nextSession.currentHp + params.healHp
    );
  }
  if (params.tempHp && params.tempHp > 0) {
    nextSession.tempHp = Math.max(nextSession.tempHp, params.tempHp);
  }
  if (params.tempEp && params.tempEp > 0) {
    nextSession.tempEp = Math.max(nextSession.tempEp, params.tempEp);
  }
  if (params.removeConditionIds && params.removeConditionIds.length > 0) {
    const rmSet = new Set(params.removeConditionIds);
    nextSession.activeConditionIds = (nextSession.activeConditionIds ?? []).filter(
      (cid) => !rmSet.has(cid)
    );
  }
  if (params.effect) {
    const currentEffects = nextSession.activeEffects ?? [];
    const filtered = params.effect.sourceId
      ? currentEffects.filter((e) => e.sourceId !== params.effect!.sourceId)
      : currentEffects;
    nextSession.activeEffects = [...filtered, params.effect];
  }

  const { sheet: recalculated } = await rulesApi.recalculateSheet({
    ...remote.sheet,
    session: nextSession,
    updatedAt: new Date().toISOString(),
  });
  await upsertCloudSheet(recalculated, { preserveOwnerId: remote.ownerId });
}
