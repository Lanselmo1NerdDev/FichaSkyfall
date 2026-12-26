import {
  DEFAULT_CAMPAIGN_RESTRICTIONS,
  type Campaign,
  type CampaignMember,
  type CampaignRestrictions,
  type CampaignScenarioId,
  type OfficialScenarioId,
} from '@/types';
import { requireSupabaseClient } from './supabaseClient';
import {
  fetchCampaignSheets,
  type CloudSheetSummary,
} from './cloudSheetsService';

interface CampaignRow {
  id: string;
  owner_id: string;
  name: string;
  starting_level: number;
  restrictions: Partial<CampaignRestrictions> | null;
  invite_token: string;
  status: 'active' | 'archived';
  created_at: string;
}

export interface CampaignWithRole extends Campaign {
  myRole: 'master' | 'player';
}

export interface CampaignDetailData {
  campaign: Campaign;
  members: CampaignMember[];
  sheets: CloudSheetSummary[];
  myRole: 'master' | 'player';
}

export interface CampaignInvitePreview {
  campaignId: string;
  campaignName: string;
  startingLevel: number;
  restrictions: CampaignRestrictions;
  masterName: string;
  status: 'active' | 'archived';
}

const OFFICIAL_SCENARIO_IDS = new Set<OfficialScenarioId>([
  'padrao',
  'codinome-ampulheta',
  'sinfonia-sangue-macabro',
]);

const VALID_SCENARIO_IDS = new Set<CampaignScenarioId>([
  'padrao',
  'codinome-ampulheta',
  'sinfonia-sangue-macabro',
  'proprio',
]);

export function resolveEffectiveMapScenario(
  restrictions?: Partial<CampaignRestrictions> | null
): OfficialScenarioId | null {
  const scenario =
    restrictions?.worldScenario &&
    VALID_SCENARIO_IDS.has(restrictions.worldScenario)
      ? restrictions.worldScenario
      : 'padrao';

  if (scenario === 'proprio') {
    if (restrictions?.useOfficialMaps === false) {
      return null;
    }
    const base = restrictions?.officialMapScenario;
    return base && OFFICIAL_SCENARIO_IDS.has(base) ? base : 'padrao';
  }

  return scenario;
}

export function normalizeRestrictions(
  raw?: Partial<CampaignRestrictions> | null
): CampaignRestrictions {
  const worldScenario: CampaignScenarioId =
    raw?.worldScenario && VALID_SCENARIO_IDS.has(raw.worldScenario)
      ? raw.worldScenario
      : 'padrao';

  const isCustomScenario = worldScenario === 'proprio';
  const useOfficialMaps = isCustomScenario
    ? raw?.useOfficialMaps ?? true
    : true;
  const officialMapScenario: OfficialScenarioId | undefined =
    isCustomScenario && useOfficialMaps
      ? raw?.officialMapScenario &&
        OFFICIAL_SCENARIO_IDS.has(raw.officialMapScenario)
        ? raw.officialMapScenario
        : 'padrao'
      : undefined;

  return {
    allowCurses: raw?.allowCurses ?? DEFAULT_CAMPAIGN_RESTRICTIONS.allowCurses,
    blockedLegacyIds: Array.isArray(raw?.blockedLegacyIds)
      ? raw.blockedLegacyIds
      : [],
    blockedCurseIds: Array.isArray(raw?.blockedCurseIds)
      ? raw.blockedCurseIds
      : [],
    blockedClassIds: Array.isArray(raw?.blockedClassIds)
      ? raw.blockedClassIds
      : [],
    blockedPathIds: Array.isArray(raw?.blockedPathIds) ? raw.blockedPathIds : [],
    enabledPacks:
      Array.isArray(raw?.enabledPacks) && raw.enabledPacks.length > 0
        ? raw.enabledPacks
        : ['core'],
    worldScenario,
    useOfficialMaps,
    ...(officialMapScenario ? { officialMapScenario } : {}),
  };
}

function mapCampaignRow(row: CampaignRow): Campaign {
  return {
    id: row.id,
    ownerId: row.owner_id,
    name: row.name,
    startingLevel: row.starting_level,
    restrictions: normalizeRestrictions(row.restrictions),
    inviteToken: row.invite_token,
    status: row.status,
    createdAt: row.created_at,
  };
}

export async function listMyCampaigns(): Promise<CampaignWithRole[]> {
  const client = requireSupabaseClient();
  const { data: userData } = await client.auth.getUser();
  if (!userData.user) return [];

  const { data, error } = await client
    .from('campaigns')
    .select('id, owner_id, name, starting_level, restrictions, invite_token, status, created_at')
    .order('created_at', { ascending: false });

  if (error) throw new Error(error.message);

  return ((data ?? []) as CampaignRow[]).map((row) => ({
    ...mapCampaignRow(row),
    myRole: row.owner_id === userData.user!.id ? 'master' : 'player',
  }));
}

export async function createCampaign(input: {
  name: string;
  startingLevel: number;
  restrictions?: CampaignRestrictions;
}): Promise<Campaign> {
  const client = requireSupabaseClient();
  const { data: userData } = await client.auth.getUser();
  if (!userData.user) throw new Error('Faça login para criar uma campanha.');

  const trimmed = input.name.trim();
  if (!trimmed || trimmed.length > 100) {
    throw new Error('O nome da campanha deve ter entre 1 e 100 caracteres.');
  }
  const startingLevel = Math.max(1, Math.min(12, Math.floor(input.startingLevel)));
  const restrictions = normalizeRestrictions(input.restrictions);

  const { data, error } = await client
    .from('campaigns')
    .insert({
      owner_id: userData.user.id,
      name: trimmed,
      starting_level: startingLevel,
      restrictions,
    })
    .select('id, owner_id, name, starting_level, restrictions, invite_token, status, created_at')
    .single();

  if (error) throw new Error(error.message);
  const campaign = mapCampaignRow(data as CampaignRow);

  // Registra o Mestre em campaign_members
  await client.from('campaign_members').upsert(
    {
      campaign_id: campaign.id,
      user_id: userData.user.id,
      role: 'master',
    },
    { onConflict: 'campaign_id,user_id' }
  );

  return campaign;
}

export async function getCampaignById(campaignId: string): Promise<Campaign | null> {
  const client = requireSupabaseClient();
  const { data, error } = await client
    .from('campaigns')
    .select('id, owner_id, name, starting_level, restrictions, invite_token, status, created_at')
    .eq('id', campaignId)
    .maybeSingle();

  if (error) throw new Error(error.message);
  return data ? mapCampaignRow(data as CampaignRow) : null;
}

export async function getCampaignDetail(
  campaignId: string
): Promise<CampaignDetailData> {
  const client = requireSupabaseClient();
  const { data: userData } = await client.auth.getUser();
  if (!userData.user) throw new Error('Faça login para acessar esta campanha.');

  const campaign = await getCampaignById(campaignId);
  if (!campaign) {
    throw new Error('Campanha não encontrada ou você não tem acesso.');
  }

  const { data: membersRows, error: membersErr } = await client
    .from('campaign_members')
    .select('campaign_id, user_id, role, joined_at')
    .eq('campaign_id', campaignId)
    .order('joined_at', { ascending: true });

  if (membersErr) throw new Error(membersErr.message);

  const memberIds = (membersRows ?? []).map((m) => m.user_id as string);
  const profileMap = new Map<string, string>();
  if (memberIds.length > 0) {
    const { data: profiles } = await client
      .from('profiles')
      .select('id, display_name')
      .in('id', memberIds);
    for (const p of profiles ?? []) {
      profileMap.set(p.id as string, (p.display_name as string) || 'Aventureiro');
    }
  }

  const members: CampaignMember[] = (membersRows ?? []).map((m) => ({
    campaignId: m.campaign_id as string,
    userId: m.user_id as string,
    displayName: profileMap.get(m.user_id as string) ?? 'Aventureiro',
    role: m.role as 'master' | 'player',
    joinedAt: m.joined_at as string,
  }));

  const sheets = await fetchCampaignSheets(campaignId);

  return {
    campaign,
    members,
    sheets,
    myRole: campaign.ownerId === userData.user.id ? 'master' : 'player',
  };
}

export async function updateCampaign(
  campaignId: string,
  patch: Partial<{
    name: string;
    startingLevel: number;
    restrictions: CampaignRestrictions;
    status: 'active' | 'archived';
  }>
): Promise<Campaign> {
  const client = requireSupabaseClient();
  const updateBody: Record<string, unknown> = {
    updated_at: new Date().toISOString(),
  };
  if (patch.name !== undefined) updateBody.name = patch.name.trim();
  if (patch.startingLevel !== undefined) {
    updateBody.starting_level = Math.max(1, Math.min(12, patch.startingLevel));
  }
  if (patch.restrictions !== undefined) {
    updateBody.restrictions = normalizeRestrictions(patch.restrictions);
  }
  if (patch.status !== undefined) updateBody.status = patch.status;

  const { data, error } = await client
    .from('campaigns')
    .update(updateBody)
    .eq('id', campaignId)
    .select('id, owner_id, name, starting_level, restrictions, invite_token, status, created_at')
    .single();

  if (error) throw new Error(error.message);
  return mapCampaignRow(data as CampaignRow);
}

export async function deleteCampaign(campaignId: string): Promise<void> {
  const client = requireSupabaseClient();
  const { error } = await client.from('campaigns').delete().eq('id', campaignId);
  if (error) throw new Error(error.message);
}

export async function regenerateInviteToken(campaignId: string): Promise<string> {
  const client = requireSupabaseClient();
  const { data, error } = await client.rpc('regenerate_campaign_invite_token', {
    p_campaign_id: campaignId,
  });
  if (error) throw new Error(error.message);
  return data as string;
}

export async function getInvitePreview(
  token: string
): Promise<CampaignInvitePreview | null> {
  const client = requireSupabaseClient();
  const { data, error } = await client.rpc('get_campaign_invite_preview', {
    p_token: token,
  });
  if (error) throw new Error(error.message);
  const rows = (data ?? []) as Array<{
    campaign_id: string;
    campaign_name: string;
    starting_level: number;
    restrictions: Partial<CampaignRestrictions> | null;
    master_name: string;
    status: 'active' | 'archived';
  }>;
  const first = rows[0];
  if (!first) return null;
  return {
    campaignId: first.campaign_id,
    campaignName: first.campaign_name,
    startingLevel: first.starting_level,
    restrictions: normalizeRestrictions(first.restrictions),
    masterName: first.master_name,
    status: first.status,
  };
}

export async function joinCampaignByToken(
  token: string
): Promise<{ campaignId: string; campaignName: string; role: 'master' | 'player' }> {
  const client = requireSupabaseClient();
  const { data, error } = await client.rpc('join_campaign_by_token', {
    p_token: token,
  });
  if (error) throw new Error(error.message);
  const rows = (data ?? []) as Array<{
    campaign_id: string;
    campaign_name: string;
    role: 'master' | 'player';
  }>;
  const first = rows[0];
  if (!first) throw new Error('Não foi possível entrar na campanha.');
  return {
    campaignId: first.campaign_id,
    campaignName: first.campaign_name,
    role: first.role,
  };
}

export async function removeCampaignMember(
  campaignId: string,
  userId: string
): Promise<void> {
  const client = requireSupabaseClient();
  const { error } = await client
    .from('campaign_members')
    .delete()
    .eq('campaign_id', campaignId)
    .eq('user_id', userId);
  if (error) throw new Error(error.message);
}
