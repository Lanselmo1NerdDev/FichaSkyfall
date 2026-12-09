import { useState, type FormEvent } from 'react';
import {
  CheckCircle2,
  Cloud,
  CloudDownload,
  CloudOff,
  CloudUpload,
  Loader2,
  LogOut,
  Mail,
  User,
  X,
} from 'lucide-react';
import { useAuthStore } from '@/store/useAuthStore';
import { useSheetsStore } from '@/store/useSheetsStore';

interface AuthModalProps {
  onClose: () => void;
  onAuthenticated?: () => void;
}

type AuthMode = 'login' | 'signup' | 'magic';

export function AuthModal({ onClose, onAuthenticated }: AuthModalProps) {
  const {
    configured,
    user,
    loading,
    error,
    signIn,
    signUp,
    sendMagicLink,
    logout,
    changeDisplayName,
    clearError,
  } = useAuthStore();
  const { listSheets, syncAllLocalToCloud, pullSheetsFromCloud, syncStatus } =
    useSheetsStore();

  const [mode, setMode] = useState<AuthMode>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState(user?.displayName ?? '');
  const [infoMessage, setInfoMessage] = useState<string | null>(null);

  const localCount = listSheets().length;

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
        await sendMagicLink(email);
        setInfoMessage(
          'Link mágico enviado! Verifique sua caixa de entrada para entrar sem senha.'
        );
      }
    } catch {
      // Erro já exibido via store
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

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-xl border border-border bg-surface shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-border">
          <div className="flex items-center gap-2">
            {configured ? (
              <Cloud className="w-5 h-5 text-accent" />
            ) : (
              <CloudOff className="w-5 h-5 text-muted" />
            )}
            <h2 className="font-display text-lg font-bold">
              {user ? 'Minha Conta & Nuvem' : 'Conta & Sincronização'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar"
            className="p-1 rounded text-muted hover:text-foreground cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          {!configured ? (
            <div className="space-y-3 text-xs">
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
            <div className="space-y-4">
              <div className="rounded-lg border border-border bg-surface-elevated p-3.5 flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-primary/30 border border-accent/50 flex items-center justify-center font-display font-bold text-accent">
                  {user.displayName.charAt(0).toUpperCase()}
                </div>
                <div className="min-w-0">
                  <div className="font-semibold text-sm text-foreground truncate">
                    {user.displayName}
                  </div>
                  <div className="text-xs text-muted truncate">{user.email}</div>
                </div>
              </div>

              <form onSubmit={handleSaveName} className="space-y-2">
                <label className="text-xs font-medium text-muted block">
                  Nome de exibição (visível nas campanhas)
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder={user.displayName}
                    className="flex-1 px-3 py-2 rounded-md border border-border bg-background text-xs text-foreground focus:outline-none focus:border-accent"
                  />
                  <button
                    type="submit"
                    disabled={loading}
                    className="px-3 py-2 rounded-md border border-border bg-surface-elevated hover:border-accent text-xs font-semibold cursor-pointer"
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
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-md bg-primary text-primary-foreground text-xs font-semibold hover:bg-primary/90 cursor-pointer disabled:opacity-50"
                  >
                    <CloudUpload className="w-3.5 h-3.5" />
                    Enviar ({localCount})
                  </button>
                  <button
                    type="button"
                    disabled={syncStatus === 'syncing'}
                    onClick={handlePull}
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-md border border-border bg-surface-elevated hover:border-accent text-xs font-semibold cursor-pointer disabled:opacity-50"
                  >
                    <CloudDownload className="w-3.5 h-3.5 text-accent" />
                    Baixar Nuvem
                  </button>
                </div>
              </div>

              {infoMessage && (
                <div className="rounded-md border border-accent/40 bg-accent/10 p-2.5 text-xs text-accent flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  {infoMessage}
                </div>
              )}

              {error && (
                <div className="rounded-md border border-danger/50 bg-danger/10 p-2.5 text-xs text-danger">
                  {error}
                </div>
              )}

              <button
                type="button"
                onClick={async () => {
                  await logout();
                  onClose();
                }}
                className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 rounded-md border border-border hover:border-danger text-xs font-semibold text-muted hover:text-danger transition cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                Sair da conta (mantém fichas locais)
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-1 p-1 rounded-lg bg-surface-elevated border border-border text-xs">
                {(
                  [
                    ['login', 'Entrar'],
                    ['signup', 'Criar Conta'],
                    ['magic', 'Link Mágico'],
                  ] as const
                ).map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => {
                      setMode(id);
                      clearError();
                      setInfoMessage(null);
                    }}
                    className={`py-1.5 rounded font-semibold transition cursor-pointer ${
                      mode === id
                        ? 'bg-primary text-primary-foreground'
                        : 'text-muted hover:text-foreground'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <form onSubmit={handleSubmit} className="space-y-3">
                {mode === 'signup' && (
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-muted flex items-center gap-1">
                      <User className="w-3.5 h-3.5" /> Nome de Exibição
                    </label>
                    <input
                      type="text"
                      required
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      placeholder="Como o grupo vai te ver"
                      className="w-full px-3 py-2 rounded-md border border-border bg-background text-sm text-foreground focus:outline-none focus:border-accent"
                    />
                  </div>
                )}

                <div className="space-y-1">
                  <label className="text-xs font-medium text-muted flex items-center gap-1">
                    <Mail className="w-3.5 h-3.5" /> E-mail
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="voce@exemplo.com"
                    className="w-full px-3 py-2 rounded-md border border-border bg-background text-sm text-foreground focus:outline-none focus:border-accent"
                  />
                </div>

                {mode !== 'magic' && (
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-muted block">
                      Senha
                    </label>
                    <input
                      type="password"
                      required
                      minLength={6}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Mínimo 6 caracteres"
                      className="w-full px-3 py-2 rounded-md border border-border bg-background text-sm text-foreground focus:outline-none focus:border-accent"
                    />
                  </div>
                )}

                {infoMessage && (
                  <div className="rounded-md border border-accent/40 bg-accent/10 p-2.5 text-xs text-accent">
                    {infoMessage}
                  </div>
                )}

                {error && (
                  <div className="rounded-md border border-danger/50 bg-danger/10 p-2.5 text-xs text-danger">
                    {error}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-md bg-primary hover:bg-primary/90 text-primary-foreground text-sm font-semibold cursor-pointer disabled:opacity-50"
                >
                  {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                  {mode === 'login'
                    ? 'Entrar'
                    : mode === 'signup'
                      ? 'Criar Conta Gratuita'
                      : 'Enviar Link de Acesso'}
                </button>
              </form>

              <p className="text-[11px] text-muted text-center">
                O login é opcional: você pode criar e exportar fichas localmente sem
                conta. A conta serve para nuvem e Campanhas do Mestre.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
