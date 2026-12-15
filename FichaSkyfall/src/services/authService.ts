import type { Session, User } from '@supabase/supabase-js';
import { getSupabaseClient, requireSupabaseClient } from './supabaseClient';

export interface AuthUserProfile {
  id: string;
  email: string;
  displayName: string;
  avatarUrl?: string;
}

export async function fetchUserProfile(user: User): Promise<AuthUserProfile> {
  const client = getSupabaseClient();
  let displayName =
    (user.user_metadata?.display_name as string | undefined)?.trim() ||
    (user.user_metadata?.full_name as string | undefined)?.trim() ||
    (user.user_metadata?.name as string | undefined)?.trim() ||
    user.email?.split('@')[0] ||
    'Aventureiro';

  const avatarUrl =
    (user.user_metadata?.avatar_url as string | undefined)?.trim() ||
    (user.user_metadata?.picture as string | undefined)?.trim() ||
    undefined;

  if (client) {
    const { data } = await client
      .from('profiles')
      .select('display_name')
      .eq('id', user.id)
      .maybeSingle();
    if (data?.display_name) {
      displayName = data.display_name;
    }
  }

  return {
    id: user.id,
    email: user.email ?? '',
    displayName,
    avatarUrl,
  };
}

export async function getCurrentSession(): Promise<Session | null> {
  const client = getSupabaseClient();
  if (!client) return null;
  const { data } = await client.auth.getSession();
  return data.session;
}

export async function signInWithPassword(
  email: string,
  password: string
): Promise<User> {
  const client = requireSupabaseClient();
  const { data, error } = await client.auth.signInWithPassword({
    email: email.trim(),
    password,
  });
  if (error) throw new Error(error.message);
  if (!data.user) throw new Error('Não foi possível autenticar.');
  return data.user;
}

export async function signUpWithEmail(
  email: string,
  password: string,
  displayName: string
): Promise<{ user: User | null; needsEmailConfirmation: boolean }> {
  const client = requireSupabaseClient();
  const trimmedName = displayName.trim() || email.split('@')[0] || 'Aventureiro';
  const { data, error } = await client.auth.signUp({
    email: email.trim(),
    password,
    options: {
      data: { display_name: trimmedName },
      emailRedirectTo:
        typeof window !== 'undefined' ? window.location.origin : undefined,
    },
  });
  if (error) throw new Error(error.message);
  return {
    user: data.user,
    needsEmailConfirmation: !data.session,
  };
}

export async function signInWithGoogle(): Promise<void> {
  const client = requireSupabaseClient();
  const redirectTo =
    typeof window !== 'undefined'
      ? `${window.location.origin}${window.location.pathname === '/' ? '' : window.location.pathname}`
      : undefined;
  const { error } = await client.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo,
    },
  });
  if (error) throw new Error(error.message);
}

export async function sendPasswordReset(email: string): Promise<void> {
  const client = requireSupabaseClient();
  const { error } = await client.auth.resetPasswordForEmail(email.trim(), {
    redirectTo: typeof window !== 'undefined' ? window.location.origin : undefined,
  });
  if (error) throw new Error(error.message);
}

export async function signOut(): Promise<void> {
  const client = getSupabaseClient();
  if (!client) return;
  const { error } = await client.auth.signOut();
  if (error) throw new Error(error.message);
}

export async function updateDisplayName(displayName: string): Promise<string> {
  const client = requireSupabaseClient();
  const trimmed = displayName.trim();
  if (!trimmed) throw new Error('O nome de exibição não pode ficar vazio.');

  const { data: userData } = await client.auth.getUser();
  if (!userData.user) throw new Error('Sessão expirada.');

  const { error } = await client
    .from('profiles')
    .upsert({
      id: userData.user.id,
      display_name: trimmed,
      updated_at: new Date().toISOString(),
    });
  if (error) throw new Error(error.message);

  await client.auth.updateUser({ data: { display_name: trimmed } });
  return trimmed;
}

export function subscribeAuthChanges(
  callback: (session: Session | null) => void
): () => void {
  const client = getSupabaseClient();
  if (!client) return () => {};
  const { data } = client.auth.onAuthStateChange((_event, session) => {
    callback(session);
  });
  return () => data.subscription.unsubscribe();
}
