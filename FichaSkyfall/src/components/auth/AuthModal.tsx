import { useEffect, useState, type FormEvent } from 'react';
import {
  CheckCircle2,
  Cloud,
  CloudDownload,
  CloudOff,
  CloudUpload,
  Eye,
  EyeOff,
  Loader2,
  LogOut,
  X,
} from 'lucide-react';
import { useAuthStore } from '@/store/useAuthStore';
import { SkyfallLogoMark } from '@/components/ui/SkyfallOrnaments';
import { useSheetsStore } from '@/store/useSheetsStore';

interface AuthModalProps {
  onClose: () => void;
  onAuthenticated?: () => void;
}

type AuthMode = 'login' | 'signup' | 'reset';

function GoogleLogo() {
  return (
    <svg
      className="w-5 h-5 shrink-0"
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      />
    </svg>
  );
}

const MODE_COPY: Record<AuthMode, { title: string; subtitle: string; cta: string }> = {
  login: {
    title: 'Bem-vindo de volta',
    subtitle:
      'Sincronize suas fichas na nuvem e participe de Campanhas do Mestre.',
    cta: 'Entrar',
  },
  signup: {
    title: 'Crie sua conta',
    subtitle:
      'Salve suas fichas na nuvem e acesse suas mesas de qualquer dispositivo.',
    cta: 'Criar conta',
  },
  reset: {
    title: 'Recuperar senha',
    subtitle:
      'Informe seu e-mail para receber um link e criar uma nova senha.',
    cta: 'Enviar link de recuperação',
  },
};

export function AuthModal({ onClose, onAuthenticated }: AuthModalProps) {
  const {
    configured,
    user,
    loading,
    error,
    signIn,
    signUp,
    signInWithGoogle,
    resetPassword,
    logout,
    changeDisplayName,
    clearError,
  } = useAuthStore();
  const { listSheets, syncAllLocalToCloud, pullSheetsFromCloud, syncStatus } =
    useSheetsStore();

  const [mode, setMode] = useState<AuthMode>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [displayName, setDisplayName] = useState(user?.displayName ?? '');
  const [infoMessage, setInfoMessage] = useState<string | null>(null);

  const localCount = listSheets().length;

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const switchMode = (nextMode: AuthMode) => {
    setMode(nextMode);
    setShowPassword(false);
    clearError();
    setInfoMessage(null);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    clearError();
    setInfoMessage(null);
    try {
      if (mode === 'login') {
        await signIn(email, password);
        await pullSheetsFromCloud().catch(() => {});
        onAuthenticated?.();
        onClose();
      } else if (mode === 'signup') {
        const res = await signUp(email, password, displayName);
        if (res.needsEmailConfirmation) {
          setInfoMessage(
            'Conta criada! Verifique seu e-mail para confirmar o cadastro e depois faça login.'
          );
        } else {
          onAuthenticated?.();
          onClose();
        }
      } else {
        await resetPassword(email);
        setInfoMessage(
          'Enviamos um link de recuperação para o seu e-mail. Verifique sua caixa de entrada.'
        );
      }
    } catch {
      // Erro já exibido via store
    }
  };

  const handleGoogleSignIn = async () => {
    clearError();
    setInfoMessage(null);
    setGoogleLoading(true);
    try {
      await signInWithGoogle();
    } catch {
      setGoogleLoading(false);
    }
  };

  const handleUploadAll = async () => {
    setInfoMessage(null);
    const { uploaded, failed } = await syncAllLocalToCloud();
    setInfoMessage(
      failed === 0
        ? `${uploaded} ficha(s) sincronizada(s) com a nuvem.`
        : `${uploaded} enviada(s), ${failed} falha(s).`
    );
  };

  const handlePull = async () => {
    setInfoMessage(null);
    const count = await pullSheetsFromCloud();
    setInfoMessage(`${count} ficha(s) verificada(s) da nuvem.`);
  };

  const handleSaveName = async (e: FormEvent) => {
    e.preventDefault();
    if (!displayName.trim()) return;
    await changeDisplayName(displayName);
    setInfoMessage('Nome de exibição atualizado.');
  };

  const copy = MODE_COPY[mode];
  const isAuthFormView = configured && !user;
  const isBusy = loading || googleLoading;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs overflow-y-auto flex items-center justify-center p-4"
    >
      <div className="relative my-auto w-full max-w-[420px] rounded-2xl border border-border bg-surface shadow-2xl overflow-hidden">
        {!isAuthFormView ? (
          <div className="flex items-center justify-between px-6 py-4 border-b border-border">
            <div className="flex items-center gap-2">
              {configured ? (
                <Cloud className="w-5 h-5 text-accent" />
              ) : (
                <CloudOff className="w-5 h-5 text-muted" />
              )}
              <h2
                id="auth-modal-title"
                className="font-display text-lg font-bold"
              >
                {user ? 'Minha Conta & Nuvem' : 'Conta & Sincronização'}
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Fechar"
              className="p-1.5 rounded-lg text-muted hover:text-foreground hover:bg-surface-elevated transition cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar"
            className="absolute top-4 right-4 p-1.5 rounded-lg text-muted hover:text-foreground hover:bg-surface-elevated transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        )}

        {!configured ? (
          <div className="p-6 space-y-3 text-xs">
            <div className="rounded-lg border border-accent/40 bg-accent/10 p-3.5 text-foreground space-y-1.5">
              <p className="font-semibold text-accent">
                Modo 100% Local-First ativo
              </p>
              <p className="text-muted leading-relaxed">
                O FichaSkyfall funciona integralmente offline sem login. Para
                habilitar sincronização na nuvem e Campanhas do Mestre com
                Supabase, configure as variáveis de ambiente:
              </p>
              <pre className="mt-2 rounded bg-background p-2.5 text-[11px] font-mono text-foreground overflow-x-auto">
{`VITE_SUPABASE_URL=https://seu-projeto.supabase.co
VITE_SUPABASE_ANON_KEY=sua-chave-anon`}
              </pre>
              <p className="text-muted">
                Aplique a migração SQL em{' '}
                <code className="text-accent">
                  supabase/migrations/20260603000001_initial_schema.sql
                </code>{' '}
                no seu projeto Supabase e reinicie o servidor.
              </p>
            </div>
          </div>
        ) : user ? (
          <div className="p-6 space-y-4">
            <div className="rounded-xl border border-border bg-surface-elevated p-3.5 flex items-center gap-3">
              {user.avatarUrl ? (
                <img
                  src={user.avatarUrl}
                  alt={user.displayName}
                  referrerPolicy="no-referrer"
                  className="w-10 h-10 rounded-full border border-accent/50 object-cover shrink-0"
                />
              ) : (
                <div className="w-10 h-10 rounded-full bg-primary/30 border border-accent/50 flex items-center justify-center font-display font-bold text-accent shrink-0">
                  {user.displayName.charAt(0).toUpperCase()}
                </div>
              )}
              <div className="min-w-0">
                <div className="font-semibold text-sm text-foreground truncate">
                  {user.displayName}
                </div>
                <div className="text-xs text-muted truncate">{user.email}</div>
              </div>
            </div>

            <form onSubmit={handleSaveName} className="space-y-2">
              <label
                htmlFor="account-display-name"
                className="text-xs font-medium text-muted block"
              >
                Nome de exibição (visível nas campanhas)
              </label>
              <div className="flex gap-2">
                <input
                  id="account-display-name"
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder={user.displayName}
                  className="flex-1 px-3 py-2 rounded-lg border border-border bg-background text-xs text-foreground focus:outline-none focus:border-accent"
                />
                <button
                  type="submit"
                  disabled={loading}
                  className="px-3.5 py-2 rounded-lg border border-border bg-surface-elevated hover:border-accent text-xs font-semibold cursor-pointer"
                >
                  Salvar
                </button>
              </div>
            </form>

            <div className="space-y-2 pt-2 border-t border-border">
              <div className="text-xs font-semibold text-foreground">
                Sincronização Local ↔ Nuvem
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  disabled={syncStatus === 'syncing'}
                  onClick={handleUploadAll}
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-primary text-primary-foreground text-xs font-semibold hover:bg-primary/90 cursor-pointer disabled:opacity-50"
                >
                  <CloudUpload className="w-3.5 h-3.5" />
                  Enviar ({localCount})
                </button>
                <button
                  type="button"
                  disabled={syncStatus === 'syncing'}
                  onClick={handlePull}
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-border bg-surface-elevated hover:border-accent text-xs font-semibold cursor-pointer disabled:opacity-50"
                >
                  <CloudDownload className="w-3.5 h-3.5 text-accent" />
                  Baixar Nuvem
                </button>
              </div>
            </div>

            {infoMessage && (
              <div className="rounded-lg border border-accent/40 bg-accent/10 p-2.5 text-xs text-accent flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                {infoMessage}
              </div>
            )}

            {error && (
              <div className="rounded-lg border border-danger/50 bg-danger/10 p-2.5 text-xs text-danger">
                {error}
              </div>
            )}

            <button
              type="button"
              onClick={async () => {
                await logout();
                onClose();
              }}
              className="w-full inline-flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg border border-border hover:border-danger text-xs font-semibold text-muted hover:text-danger transition cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sair da conta (mantém fichas locais)
            </button>
          </div>
        ) : (
          <div className="px-6 pt-6 pb-5 sm:px-7">
            <div className="pr-7">
              <div className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-widest text-muted mb-1.5">
                <SkyfallLogoMark className="w-7 h-4" />
                <span>FichaSkyfall</span>
              </div>
              <h2
                id="auth-modal-title"
                className="font-display text-xl sm:text-2xl font-bold tracking-tight text-foreground"
              >
                {copy.title}
              </h2>
              <p className="mt-1 text-xs sm:text-sm text-muted leading-relaxed">
                {copy.subtitle}
              </p>
            </div>

            <form onSubmit={handleSubmit} className="mt-5 space-y-3.5">
              {mode === 'signup' && (
                <div className="space-y-1.5">
                  <label
                    htmlFor="auth-display-name"
                    className="text-xs font-medium text-foreground block"
                  >
                    Nome de exibição
                  </label>
                  <input
                    id="auth-display-name"
                    type="text"
                    required
                    autoComplete="name"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="Como o grupo vai te ver"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-border bg-background text-sm text-foreground placeholder:text-muted/70 focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/20 transition"
                  />
                </div>
              )}

              <div className="space-y-1.5">
                <label
                  htmlFor="auth-email"
                  className="text-xs font-medium text-foreground block"
                >
                  E-mail
                </label>
                <input
                  id="auth-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="voce@exemplo.com"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-border bg-background text-sm text-foreground placeholder:text-muted/70 focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/20 transition"
                />
              </div>

              {(mode === 'login' || mode === 'signup') && (
                <div className="space-y-1.5">
                  <label
                    htmlFor="auth-password"
                    className="text-xs font-medium text-foreground block"
                  >
                    Senha
                  </label>
                  <div className="relative">
                    <input
                      id="auth-password"
                      type={showPassword ? 'text' : 'password'}
                      required
                      minLength={6}
                      autoComplete={
                        mode === 'login' ? 'current-password' : 'new-password'
                      }
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Mínimo 6 caracteres"
                      className="w-full pl-3.5 pr-10 py-2.5 rounded-lg border border-border bg-background text-sm text-foreground placeholder:text-muted/70 focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/20 transition"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={
                        showPassword ? 'Ocultar senha' : 'Mostrar senha'
                      }
                      className="absolute inset-y-0 right-0 px-3 flex items-center text-muted hover:text-foreground transition cursor-pointer"
                    >
                      {showPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>

                  {mode === 'login' && (
                    <div className="flex justify-end pt-0.5">
                      <button
                        type="button"
                        onClick={() => switchMode('reset')}
                        className="text-xs font-medium text-link hover:underline cursor-pointer"
                      >
                        Esqueceu a senha?
                      </button>
                    </div>
                  )}
                </div>
              )}

              {infoMessage && (
                <div className="rounded-lg border border-accent/40 bg-accent/10 p-3 text-xs text-foreground flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-accent shrink-0 mt-0.5" />
                  <span>{infoMessage}</span>
                </div>
              )}

              {error && (
                <div className="rounded-lg border border-danger/50 bg-danger/10 p-3 text-xs text-danger">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={isBusy}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-primary hover:bg-primary/90 text-primary-foreground text-sm font-semibold shadow-sm transition cursor-pointer disabled:opacity-50"
              >
                {loading && !googleLoading && (
                  <Loader2 className="w-4 h-4 animate-spin" />
                )}
                {copy.cta}
              </button>
            </form>

            {mode !== 'reset' && (
              <>
                <div className="relative my-4 flex items-center">
                  <div className="flex-1 border-t border-border" />
                  <span className="px-3 text-xs font-medium text-muted">
                    Ou
                  </span>
                  <div className="flex-1 border-t border-border" />
                </div>

                <button
                  type="button"
                  disabled={isBusy}
                  onClick={() => void handleGoogleSignIn()}
                  className="w-full inline-flex items-center justify-center gap-3 py-2.5 px-4 rounded-lg border border-border bg-surface-elevated hover:border-accent/60 hover:bg-surface-elevated/80 text-sm font-medium text-foreground transition cursor-pointer disabled:opacity-50"
                >
                  {googleLoading ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <GoogleLogo />
                  )}
                  <span>
                    {mode === 'signup'
                      ? 'Cadastrar com Google'
                      : 'Entrar com Google'}
                  </span>
                </button>
              </>
            )}

            <div className="mt-5 text-center text-sm text-muted">
              {mode === 'login' ? (
                <>
                  Não tem uma conta?{' '}
                  <button
                    type="button"
                    onClick={() => switchMode('signup')}
                    className="font-semibold text-link hover:underline cursor-pointer"
                  >
                    Criar conta
                  </button>
                </>
              ) : mode === 'signup' ? (
                <>
                  Já tem uma conta?{' '}
                  <button
                    type="button"
                    onClick={() => switchMode('login')}
                    className="font-semibold text-link hover:underline cursor-pointer"
                  >
                    Entrar
                  </button>
                </>
              ) : (
                <>
                  Lembrou sua senha?{' '}
                  <button
                    type="button"
                    onClick={() => switchMode('login')}
                    className="font-semibold text-link hover:underline cursor-pointer"
                  >
                    Voltar ao login
                  </button>
                </>
              )}
            </div>

            <p className="mt-4 pt-3.5 border-t border-border/60 text-[11px] text-muted text-center leading-relaxed">
              O login é opcional: você pode criar e exportar fichas localmente
              sem conta.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
