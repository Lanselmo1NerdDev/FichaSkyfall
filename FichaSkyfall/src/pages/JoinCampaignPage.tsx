import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowRight,
  CloudOff,
  Crown,
  Loader2,
  Shield,
  Users,
} from 'lucide-react';
import {
  getInvitePreview,
  joinCampaignByToken,
  type CampaignInvitePreview,
} from '@/services';
import { useAuthStore } from '@/store/useAuthStore';
import { AuthModal } from '@/components/auth/AuthModal';

export function JoinCampaignPage() {
  const { token } = useParams<{ token: string }>();
  const navigate = useNavigate();
  const { configured, user } = useAuthStore();

  const [preview, setPreview] = useState<CampaignInvitePreview | null>(null);
  const [loading, setLoading] = useState(true);
  const [joining, setJoining] = useState(false);
  const [previewError, setPreviewError] = useState<string | null>(null);
  const [joinError, setJoinError] = useState<string | null>(null);
  const [showAuth, setShowAuth] = useState(false);

  useEffect(() => {
    if (!configured || !token) {
      setLoading(false);
      return;
    }
    let active = true;
    setLoading(true);
    setPreviewError(null);
    setJoinError(null);
    getInvitePreview(token)
      .then((data) => {
        if (!active) return;
        setPreview(data);
        if (!data) setPreviewError('Convite inválido ou expirado.');
      })
      .catch((err) => {
        if (!active) return;
        setPreviewError(
          err instanceof Error ? err.message : 'Erro ao validar convite.'
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [configured, token]);

  const handleJoin = async () => {
    if (!token) return;
    const currentUser = useAuthStore.getState().user ?? user;
    if (!currentUser) {
      setShowAuth(true);
      return;
    }
    setJoining(true);
    setJoinError(null);
    try {
      const res = await joinCampaignByToken(token);
      navigate(`/campanhas/${res.campaignId}`);
    } catch (err) {
      setJoinError(
        err instanceof Error ? err.message : 'Erro ao entrar na campanha.'
      );
    } finally {
      setJoining(false);
    }
  };

  if (!configured) {
    return (
      <div className="max-w-lg mx-auto rounded-xl border border-border bg-surface p-8 text-center space-y-4">
        <CloudOff className="w-8 h-8 text-muted mx-auto" />
        <h1 className="font-display text-xl font-bold">
          Campanhas exigem Supabase configurado
        </h1>
        <p className="text-sm text-muted">
          Configure as variáveis de ambiente do Supabase para aceitar links de
          convite.
        </p>
        <Link
          to="/"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-primary text-primary-foreground text-xs font-semibold"
        >
          Voltar ao Início
        </Link>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="py-20 flex items-center justify-center gap-2 text-sm text-muted">
        <Loader2 className="w-4 h-4 animate-spin text-accent" />
        Verificando convite...
      </div>
    );
  }

  if (previewError || !preview) {
    return (
      <div className="max-w-lg mx-auto rounded-xl border border-border bg-surface p-8 text-center space-y-4">
        <h1 className="font-display text-xl font-bold text-danger">
          Convite indisponível
        </h1>
        <p className="text-sm text-muted">{previewError ?? 'Link inválido.'}</p>
        <Link
          to="/campanhas"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-primary text-primary-foreground text-xs font-semibold"
        >
          Ir para Campanhas
        </Link>
      </div>
    );
  }

  const restrictedCount =
    preview.restrictions.blockedLegacyIds.length +
    preview.restrictions.blockedCurseIds.length +
    preview.restrictions.blockedClassIds.length +
    preview.restrictions.blockedPathIds.length +
    (preview.restrictions.allowCurses ? 0 : 1);

  return (
    <div className="max-w-lg mx-auto rounded-xl border border-border bg-surface p-6 sm:p-8 shadow-xl space-y-5">
      <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-primary/20 border border-primary/40 text-accent text-xs font-semibold">
        <Users className="w-3.5 h-3.5" />
        Convite de Campanha · Skyfall RPG
      </div>

      <div className="space-y-1">
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-foreground">
          {preview.campaignName}
        </h1>
        <p className="text-xs text-muted flex items-center gap-1.5">
          <Crown className="w-3.5 h-3.5 text-accent" />
          Mestre: <strong className="text-foreground">{preview.masterName}</strong>
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 text-xs">
        <div className="rounded-lg border border-border bg-surface-elevated p-3">
          <div className="text-muted">Nível Inicial</div>
          <div className="font-display text-lg font-bold text-accent">
            Nível {preview.startingLevel}
          </div>
        </div>
        <div className="rounded-lg border border-border bg-surface-elevated p-3">
          <div className="text-muted flex items-center gap-1">
            <Shield className="w-3 h-3 text-accent" /> Restrições
          </div>
          <div className="font-display text-lg font-bold text-foreground">
            {restrictedCount === 0 ? 'Livre' : `${restrictedCount} ativa(s)`}
          </div>
        </div>
      </div>

      {preview.status !== 'active' ? (
        <div className="rounded-md border border-danger/50 bg-danger/10 p-3 text-xs text-danger">
          Esta campanha está arquivada e não aceita novos jogadores.
        </div>
      ) : (
        <div className="space-y-3">
          {joinError && (
            <div className="rounded-md border border-danger/50 bg-danger/10 p-3 text-xs text-danger">
              {joinError}
            </div>
          )}
          <button
            type="button"
            disabled={joining}
            onClick={() => void handleJoin()}
            className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-md bg-primary hover:bg-primary/90 text-primary-foreground text-sm font-semibold cursor-pointer disabled:opacity-50"
          >
            {joining && <Loader2 className="w-4 h-4 animate-spin" />}
            {user ? 'Entrar na Campanha' : 'Fazer Login e Entrar na Campanha'}
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {showAuth && (
        <AuthModal
          onClose={() => setShowAuth(false)}
          onAuthenticated={() => {
            void handleJoin();
          }}
        />
      )}
    </div>
  );
}
