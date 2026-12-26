import type { ExpansionPackId } from '@/types';
import { getSupabaseClient, isSupabaseConfigured } from './supabaseClient';

const VALID_EXPANSION_PACKS = new Set<ExpansionPackId>([
  'sangue-macabro',
  'codinome-ampulheta',
]);

function isMissingTableError(error: { code?: string; message?: string } | null): boolean {
  if (!error) return false;
  return (
    error.code === '42P01' ||
    error.code === 'PGRST205' ||
    Boolean(error.message?.includes('does not exist')) ||
    Boolean(error.message?.includes('Could not find the table'))
  );
}

/**
 * Busca os pacotes de expansão desbloqueados para o usuário autenticado
 * na tabela `public.user_entitlements` (RLS: usuário lê apenas os próprios registros).
 */
export async function fetchMyUnlockedPacks(): Promise<ExpansionPackId[]> {
  if (!isSupabaseConfigured()) return [];
  const client = getSupabaseClient();
  if (!client) return [];

  const { data: userData } = await client.auth.getUser();
  if (!userData.user) return [];

  const { data, error } = await client
    .from('user_entitlements')
    .select('pack_id')
    .eq('user_id', userData.user.id);

  if (error) {
    if (isMissingTableError(error)) return [];
    throw new Error(`Erro ao verificar expansões desbloqueadas: ${error.message}`);
  }

  const out: ExpansionPackId[] = [];
  for (const row of data ?? []) {
    const id = row.pack_id as ExpansionPackId;
    if (VALID_EXPANSION_PACKS.has(id) && !out.includes(id)) {
      out.push(id);
    }
  }
  return out;
}
