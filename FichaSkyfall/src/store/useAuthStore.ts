import { create } from 'zustand';
import {
  fetchUserProfile,
  getCurrentSession,
  isSupabaseConfigured,
  sendPasswordReset,
  signInWithGoogle as signInWithGoogleService,
  signInWithPassword,
  signOut,
  signUpWithEmail,
  subscribeAuthChanges,
  updateDisplayName,
  type AuthUserProfile,
} from '@/services';

interface AuthStoreState {
  configured: boolean;
  initialized: boolean;
  loading: boolean;
  user: AuthUserProfile | null;
  error: string | null;
  initAuth: () => Promise<void>;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (
    email: string,
    password: string,
    displayName: string
  ) => Promise<{ needsEmailConfirmation: boolean }>;
  signInWithGoogle: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  logout: () => Promise<void>;
  changeDisplayName: (displayName: string) => Promise<void>;
  clearError: () => void;
}

let unsubscribeAuth: (() => void) | null = null;

export const useAuthStore = create<AuthStoreState>()((set) => ({
  configured: isSupabaseConfigured(),
  initialized: false,
  loading: false,
  user: null,
  error: null,

  initAuth: async () => {
    const configured = isSupabaseConfigured();
    if (!configured) {
      set({ configured: false, initialized: true, user: null });
      return;
    }

    set({ configured: true, loading: true });
    try {
      const session = await getCurrentSession();
      const profile = session?.user
        ? await fetchUserProfile(session.user)
        : null;
      set({ user: profile, initialized: true, loading: false, error: null });

      if (!unsubscribeAuth) {
        unsubscribeAuth = subscribeAuthChanges((nextSession) => {
          if (!nextSession?.user) {
            set({ user: null });
            return;
          }
          void fetchUserProfile(nextSession.user).then((p) =>
            set({ user: p })
          );
        });
      }
    } catch (err) {
      set({
        initialized: true,
        loading: false,
        error: err instanceof Error ? err.message : 'Erro ao inicializar sessão.',
      });
    }
  },

  signIn: async (email, password) => {
    set({ loading: true, error: null });
    try {
      const user = await signInWithPassword(email, password);
      const profile = await fetchUserProfile(user);
      set({ user: profile, loading: false });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Erro ao entrar.';
      set({ loading: false, error: msg });
      throw err;
    }
  },

  signUp: async (email, password, displayName) => {
    set({ loading: true, error: null });
    try {
      const result = await signUpWithEmail(email, password, displayName);
      if (result.user && !result.needsEmailConfirmation) {
        const profile = await fetchUserProfile(result.user);
        set({ user: profile, loading: false });
      } else {
        set({ loading: false });
      }
      return { needsEmailConfirmation: result.needsEmailConfirmation };
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Erro ao criar conta.';
      set({ loading: false, error: msg });
      throw err;
    }
  },

  signInWithGoogle: async () => {
    set({ loading: true, error: null });
    try {
      await signInWithGoogleService();
      set({ loading: false });
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Erro ao entrar com Google.';
      set({ loading: false, error: msg });
      throw err;
    }
  },

  resetPassword: async (email) => {
    set({ loading: true, error: null });
    try {
      await sendPasswordReset(email);
      set({ loading: false });
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Erro ao enviar link de recuperação.';
      set({ loading: false, error: msg });
      throw err;
    }
  },

  logout: async () => {
    set({ loading: true, error: null });
    try {
      await signOut();
      set({ user: null, loading: false });
    } catch (err) {
      set({
        loading: false,
        error: err instanceof Error ? err.message : 'Erro ao sair.',
      });
    }
  },

  changeDisplayName: async (displayName) => {
    set({ loading: true, error: null });
    try {
      const updated = await updateDisplayName(displayName);
      set((state) => ({
        loading: false,
        user: state.user ? { ...state.user, displayName: updated } : null,
      }));
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Erro ao atualizar nome.';
      set({ loading: false, error: msg });
      throw err;
    }
  },

  clearError: () => set({ error: null }),
}));
