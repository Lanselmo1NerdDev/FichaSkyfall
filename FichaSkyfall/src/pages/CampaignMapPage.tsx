import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { getCampaignDetail, type CampaignDetailData } from '@/services';
import { useAuthStore } from '@/store/useAuthStore';
import { InteractiveAtlasView } from '@/components/map';

export function CampaignMapPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuthStore();

  const [detail, setDetail] = useState<CampaignDetailData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    let cancelled = false;
    setLoading(true);
    setError(null);
    getCampaignDetail(id)
      .then((data) => {
        if (!cancelled) setDetail(data);
      })
      .catch((err) => {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : 'Não foi possível carregar o mapa da campanha.'
          );
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="py-20 flex items-center justify-center gap-2 text-sm text-muted">
        <Loader2 className="w-4 h-4 animate-spin text-primary dark:text-accent" />
        Carregando mapa da campanha...
      </div>
    );
  }

  if (error || !detail) {
    return (
      <div className="max-w-lg mx-auto my-12 rounded-xl border border-border bg-surface p-8 text-center space-y-4">
        <h1 className="font-display text-xl font-bold">
          Não foi possível abrir o mapa da campanha
        </h1>
        <p className="text-sm text-danger">{error ?? 'Campanha não encontrada.'}</p>
        <Link
          to="/campanhas"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-primary text-primary-foreground text-xs font-semibold"
        >
          <ArrowLeft className="w-4 h-4" /> Voltar às Campanhas
        </Link>
      </div>
    );
  }

  const isMaster = detail.myRole === 'master';

  return (
    <div className="flex flex-col w-full h-[calc(100vh-4.1rem-4rem)] md:h-[calc(100vh-4.1rem)]">
      {/* Faixa compacta de contexto da campanha */}
      <div className="shrink-0 bg-surface/95 border-b border-border px-4 py-2 flex items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-3 min-w-0">
          <Link
            to={`/campanhas/${detail.campaign.id}`}
            className="inline-flex items-center gap-1.5 text-muted hover:text-primary dark:hover:text-accent font-semibold shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Voltar à Campanha
          </Link>
          <span className="text-border">|</span>
          <span className="font-display font-bold text-foreground truncate">
            {detail.campaign.name}
          </span>
        </div>
        <span className="shrink-0 px-2.5 py-0.5 rounded-full bg-primary/15 text-primary dark:text-accent font-bold text-[11px]">
          {isMaster
            ? 'Mestre · Editor completo de mapas, regiões, rotas e marcadores'
            : 'Jogador · Criar e gerir marcadores de jogadores'}
        </span>
      </div>

      <div className="flex-1 min-h-0">
        <InteractiveAtlasView
          mode="campaign"
          campaignId={detail.campaign.id}
          myRole={detail.myRole}
          currentUserId={user?.id ?? null}
          worldScenario={detail.campaign.restrictions.worldScenario ?? 'padrao'}
          useOfficialMaps={detail.campaign.restrictions.useOfficialMaps ?? true}
          officialMapScenario={
            detail.campaign.restrictions.officialMapScenario ?? 'padrao'
          }
          heightClassName="h-full rounded-none border-0 shadow-none"
        />
      </div>
    </div>
  );
}
