import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const createClientMock = vi.fn();
const signInWithOAuthMock = vi.fn();
const signUpMock = vi.fn();

vi.mock('@supabase/supabase-js', () => ({
  createClient: (...args: unknown[]) => createClientMock(...args),
}));

describe('Supabase Client & Auth Service (PKCE e redirectTo)', () => {
  beforeEach(() => {
    vi.resetModules();
    vi.clearAllMocks();
    vi.stubEnv('VITE_SUPABASE_URL', 'https://example.supabase.co');
    vi.stubEnv('VITE_SUPABASE_ANON_KEY', 'anon-test-key');

    signInWithOAuthMock.mockResolvedValue({ error: null });
    signUpMock.mockResolvedValue({
      data: { user: { id: 'user-1', email: 'jogador@skyfall.rpg' }, session: null },
      error: null,
    });
    createClientMock.mockReturnValue({
      auth: {
        signInWithOAuth: signInWithOAuthMock,
        signUp: signUpMock,
      },
    });
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    window.history.replaceState({}, '', '/');
  });

  it('inicializa o cliente Supabase com flowType pkce e detectSessionInUrl habilitado', async () => {
    const { getSupabaseClient } = await import('@/services/supabaseClient');

    const client = getSupabaseClient();

    expect(client).not.toBeNull();
    expect(createClientMock).toHaveBeenCalledWith(
      'https://example.supabase.co',
      'anon-test-key',
      {
        auth: {
          flowType: 'pkce',
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: true,
        },
      }
    );
  });

  it('usa window.location.origin e pathname atual no redirectTo do login com Google', async () => {
    const { signInWithGoogle } = await import('@/services/authService');

    window.history.replaceState({}, '', '/');
    await signInWithGoogle();
    expect(signInWithOAuthMock).toHaveBeenLastCalledWith({
      provider: 'google',
      options: {
        redirectTo: window.location.origin,
      },
    });

    window.history.replaceState({}, '', '/campanhas');
    await signInWithGoogle();
    expect(signInWithOAuthMock).toHaveBeenLastCalledWith({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/campanhas`,
      },
    });
  });

  it('envia emailRedirectTo com window.location.origin no cadastro por e-mail', async () => {
    const { signUpWithEmail } = await import('@/services/authService');

    const result = await signUpWithEmail(
      'jogador@skyfall.rpg',
      'segredo123',
      'Elara'
    );

    expect(result.needsEmailConfirmation).toBe(true);
    expect(signUpMock).toHaveBeenCalledWith({
      email: 'jogador@skyfall.rpg',
      password: 'segredo123',
      options: {
        data: { display_name: 'Elara' },
        emailRedirectTo: window.location.origin,
      },
    });
  });
});
