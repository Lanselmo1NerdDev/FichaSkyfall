import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Check,
  CloudOff,
  Copy,
  Crown,
  Loader2,
  Map as MapIcon,
  Plus,
  Shield,
  Users,
  X,
} from 'lucide-react';
import type { CampaignScenarioId } from '@/types';
import { CAMPAIGN_SCENARIOS, getScenarioMeta } from '@/data/maps';
import {
  createCampaign,
  listMyCampaigns,
  type CampaignWithRole,
} from '@/services';
import { useAuthStore } from '@/store/useAuthStore';
import { AuthModal } from '@/components/auth/AuthModal';
import { SkyfallSectionHeader } from '@/components/ui/SkyfallOrnaments';

export function CampaignsPage() {
  const navigate = useNavigate();
  const { configured, user } = useAuthStore();
  const [campaigns, setCampaigns] = useState<CampaignWithRole[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showAuth, setShowAuth] = useState(false);
  const [showCreate, setShowCreate] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Form criação
  const [name, setName] = useState('');
  const [startingLevel, setStartingLevel] = useState(1);
  const [allowCurses, setAllowCurses] = useState(true);
  const [worldScenario, setWorldScenario] = useState<CampaignScenarioId>('padrao');
  const [creating, setCreating] = useState(false);

  const loadCampaigns = useCallback(async () => {
    if (!configured || !user) {
      setCampaigns([]);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const list = await listMyCampaigns();
      setCampaigns(list);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Erro ao carregar campanhas.'
      );
    } finally {
      setLoading(false);
    }
  }, [configured, user]);

  useEffect(() => {
    void loadCampaigns();
  }, [loadCampaigns]);

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setCreating(true);
    setError(null);
    try {
      const created = await createCampaign({
        name,
        startingLevel,
        restrictions: {
          allowCurses,
          blockedLegacyIds: [],
          blockedCurseIds: [],
          blockedClassIds: [],
          blockedPathIds: [],
          enabledPacks: ['core'],
          worldScenario,
        },
      });
      setShowCreate(false);
      setName('');
      setStartingLevel(1);
      setWorldScenario('padrao');
      navigate(`/campanhas/${created.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao criar campanha.');
    } finally {
      setCreating(false);
    }
  };

  const copyInviteLink = async (campaign: CampaignWithRole) => {
    const url = `${window.location.origin}/join/${campaign.inviteToken}`;
    await navigator.clipboard.writeText(url);
    setCopiedId(campaign.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <SkyfallSectionHeader
          eyebrow="Mesas de Opath"
          title="Campanhas & Mesas"
          action={
            configured && user ? (
              <button
                type="button"
                onClick={() => setShowCreate(true)}
                className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-md bg-primary hover:brightness-110 text-primary-foreground text-xs sm:text-sm font-display uppercase tracking-wider font-bold shadow cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                Nova Campanha
              </button>
            ) : undefined
          }
        />
        <p className="text-sm text-muted">
          Crie mesas como Mestre com restrições granulares de Legados, Maldições,
          Classes e Trilhas, e convide jogadores por link.
        </p>
      </header>

      {!configured ? (
        <section className="rounded-xl border border-border bg-surface p-8 text-center space-y-4 max-w-2xl mx-auto">
          <div className="w-12 h-12 rounded-full bg-surface-elevated border border-border mx-auto flex items-center justify-center text-muted">
            <CloudOff className="w-6 h-6" />
          </div>
          <h2 className="font-display text-xl font-bold">
            Supabase não configurado neste ambiente
          </h2>
          <p className="text-sm text-muted leading-relaxed">
            Suas fichas continuam funcionando 100% offline. Para habilitar
            Campanhas do Mestre, links de convite{' '}
            <code className="text-accent">/join/:token</code> e sincronização na
            nuvem, configure <code className="text-accent">VITE_SUPABASE_URL</code> e{' '}
            <code className="text-accent">VITE_SUPABASE_ANON_KEY</code> usando o
            schema SQL em{' '}
            <code className="text-accent">
              supabase/migrations/20260603000001_initial_schema.sql
            </code>
            .
          </p>
        </section>
      ) : !user ? (
        <section className="rounded-xl border border-border bg-surface p-8 text-center space-y-4 max-w-xl mx-auto">
          <div className="w-12 h-12 rounded-full bg-primary/20 border border-accent/40 mx-auto flex items-center justify-center text-accent">
            <Users className="w-6 h-6" />
          </div>
          <h2 className="font-display text-xl font-bold">
            Entre para gerenciar suas Campanhas
          </h2>
          <p className="text-sm text-muted">
            Crie uma conta gratuita para mestrar campanhas, compartilhar links de
            convite com seu grupo e acompanhar as fichas dos jogadores em tempo
            real.
          </p>
          <button
            type="button"
            onClick={() => setShowAuth(true)}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-primary hover:bg-primary/90 text-primary-foreground text-sm font-semibold cursor-pointer"
          >
            Entrar ou Criar Conta
          </button>
        </section>
      ) : loading ? (
        <div className="py-16 flex items-center justify-center gap-2 text-sm text-muted">
          <Loader2 className="w-4 h-4 animate-spin text-accent" />
          Carregando campanhas...
        </div>
      ) : error ? (
        <div className="rounded-lg border border-danger/50 bg-danger/10 p-4 text-sm text-danger">
          {error}
        </div>
      ) : campaigns.length === 0 ? (
        <section className="rounded-xl border border-dashed border-border bg-surface p-10 text-center space-y-4">
          <div className="w-12 h-12 rounded-full bg-surface-elevated border border-border mx-auto flex items-center justify-center text-accent">
            <Crown className="w-6 h-6" />
          </div>
          <div className="space-y-1">
            <h2 className="font-display text-lg font-bold">
              Nenhuma campanha ainda
            </h2>
            <p className="text-sm text-muted max-w-md mx-auto">
              Crie sua primeira mesa como Mestre ou acesse um link de convite
              compartilhado pelo seu Mestre.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowCreate(true)}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-primary text-primary-foreground text-sm font-semibold hover:bg-primary/90 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Criar Primeira Campanha
          </button>
        </section>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {campaigns.map((camp) => {
            const blockedCount =
              camp.restrictions.blockedLegacyIds.length +
              camp.restrictions.blockedCurseIds.length +
              camp.restrictions.blockedClassIds.length +
              camp.restrictions.blockedPathIds.length +
              (camp.restrictions.allowCurses ? 0 : 1);

            return (
              <article
                key={camp.id}
                className="rounded-xl border border-border bg-surface hover:border-accent/50 transition flex flex-col justify-between overflow-hidden"
              >
                <div className="p-5 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <Link
                      to={`/campanhas/${camp.id}`}
                      className="font-display font-bold text-lg text-foreground hover:text-accent transition truncate"
                    >
                      {camp.name}
                    </Link>
                    <span
                      className={`shrink-0 text-[11px] font-bold px-2 py-0.5 rounded border ${
                        camp.myRole === 'master'
                          ? 'bg-primary/25 text-accent border-primary/50'
                          : 'bg-surface-elevated text-muted border-border'
                      }`}
                    >
                      {camp.myRole === 'master' ? 'Mestre' : 'Jogador'}
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-2 text-xs text-muted">
                    <span className="px-2 py-0.5 rounded bg-surface-elevated border border-border">
                      Nível inicial: <strong className="text-foreground">{camp.startingLevel}</strong>
                    </span>
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-surface-elevated border border-border">
                      <MapIcon className="w-3 h-3 text-accent" />
                      {getScenarioMeta(camp.restrictions.worldScenario).name}
                    </span>
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-surface-elevated border border-border">
                      <Shield className="w-3 h-3 text-accent" />
                      {blockedCount === 0
                        ? 'Sem restrições'
                        : `${blockedCount} restrição(ões)`}
                    </span>
                  </div>
                </div>

                <div className="px-5 py-3 bg-surface-elevated border-t border-border flex items-center justify-between gap-2">
                  <Link
                    to={`/campanhas/${camp.id}`}
                    className="px-3 py-1.5 rounded-md bg-primary hover:bg-primary/90 text-primary-foreground text-xs font-semibold transition"
                  >
                    Abrir Mesa
                  </Link>

                  {camp.myRole === 'master' && (
                    <button
                      type="button"
                      onClick={() => void copyInviteLink(camp)}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-border bg-surface hover:border-accent text-xs text-muted hover:text-foreground cursor-pointer"
                    >
                      {copiedId === camp.id ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-accent" />
                          Copiado!
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          Link Convite
                        </>
                      )}
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Modal Criar Campanha */}
      {showCreate && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-lg rounded-xl border border-border bg-surface shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            <div className="flex items-center justify-between px-5 py-4 border-b border-border shrink-0">
              <h2 className="font-display text-lg font-bold">Nova Campanha</h2>
              <button
                type="button"
                onClick={() => setShowCreate(false)}
                className="p-1 rounded text-muted hover:text-foreground cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreate} className="p-5 space-y-4 overflow-y-auto">
              <div className="space-y-1">
                <label className="text-xs font-medium text-muted block">
                  Nome da Campanha
                </label>
                <input
                  type="text"
                  required
                  maxLength={100}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ex: Crônicas da Queda em Sodori"
                  className="w-full px-3 py-2 rounded-md border border-border bg-background text-sm text-foreground focus:outline-none focus:border-accent"
                />
              </div>

              {/* Versão do Cenário / Mapa Base do Continente */}
              <div className="space-y-2">
                <label className="text-xs font-medium text-muted block">
                  Cenário de Skyfall (define o mapa geral do continente)
                </label>
                <div className="space-y-2">
                  {CAMPAIGN_SCENARIOS.map((sc) => {
                    const selected = worldScenario === sc.id;
                    return (
                      <button
                        key={sc.id}
                        type="button"
                        onClick={() => setWorldScenario(sc.id)}
                        className={`w-full text-left rounded-lg border p-2.5 flex items-center gap-3 transition cursor-pointer ${
                          selected
                            ? 'border-primary bg-primary/10 ring-1 ring-primary/40'
                            : 'border-border bg-surface-elevated/60 hover:border-primary/50'
                        }`}
                      >
                        <img
                          src={sc.previewImageUrl}
                          alt={sc.mapName}
                          className="w-16 h-12 rounded object-cover border border-border shrink-0"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="text-xs font-display font-bold text-foreground flex items-center gap-1.5">
                            <span>{sc.name}</span>
                            {sc.id === 'padrao' && (
                              <span className="text-[10px] px-1.5 py-0.5 rounded bg-primary/15 text-primary dark:text-accent font-semibold">
                                Padrão
                              </span>
                            )}
                          </div>
                          <div className="text-[11px] font-semibold text-primary dark:text-accent truncate">
                            {sc.mapName}
                          </div>
                          <p className="text-[10px] text-muted line-clamp-2 mt-0.5">
                            {sc.description}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-medium text-muted block">
                  Nível Inicial (1–12)
                </label>
                <input
                  type="number"
                  min={1}
                  max={12}
                  value={startingLevel}
                  onChange={(e) =>
                    setStartingLevel(Math.max(1, Math.min(12, Number(e.target.value) || 1)))
                  }
                  className="w-28 px-3 py-2 rounded-md border border-border bg-background text-sm text-foreground focus:outline-none focus:border-accent"
                />
              </div>

              <label className="flex items-center gap-2 text-xs cursor-pointer">
                <input
                  type="checkbox"
                  checked={allowCurses}
                  onChange={(e) => setAllowCurses(e.target.checked)}
                  className="accent-accent"
                />
                <span className="text-foreground">
                  Permitir Maldições na criação (você pode ajustar restrições
                  detalhadas depois)
                </span>
              </label>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCreate(false)}
                  className="px-3.5 py-2 rounded-md border border-border text-xs text-muted hover:text-foreground cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={creating}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-primary text-primary-foreground text-xs font-semibold hover:bg-primary/90 cursor-pointer disabled:opacity-50"
                >
                  {creating && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  Criar Campanha
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showAuth && <AuthModal onClose={() => setShowAuth(false)} />}
    </div>
  );
}
