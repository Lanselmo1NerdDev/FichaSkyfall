import { createClient, type SupabaseClient } from '@supabase/supabase-js';

function getSupabaseEnv(): { url?: string; anonKey?: string } {
  return {
    url: (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim(),
    anonKey: (
      import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined
    )?.trim(),
  };
}

export function isSupabaseConfigured(): boolean {
  const { url, anonKey } = getSupabaseEnv();
  return Boolean(url && anonKey);
}

let cachedClient: SupabaseClient | null = null;

export function getSupabaseClient(): SupabaseClient | null {
  const { url, anonKey } = getSupabaseEnv();
  if (!url || !anonKey) return null;
  if (!cachedClient) {
    cachedClient = createClient(url, anonKey, {
      auth: {
        flowType: 'pkce',
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    });
  }
  return cachedClient;
}

export function requireSupabaseClient(): SupabaseClient {
  const client = getSupabaseClient();
  if (!client) {
    throw new Error(
      'Supabase não configurado. Defina VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY para usar sincronização em nuvem e campanhas.'
    );
  }
  return client;
}
