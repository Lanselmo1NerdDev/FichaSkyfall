import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  FilePlus2,
  HardDrive,
  RotateCcw,
  ScrollText,
  Sparkles,
  Swords,
  Trash2,
} from 'lucide-react';
import { dataRegistry } from '@/data/registry';
import { useSheetsStore } from '@/store/useSheetsStore';

export function HomePage() {
  const { listSheets, wizardDraft, clearWizardDraft } = useSheetsStore();
  const sheets = listSheets();
  const recentSheets = sheets.slice(0, 3);
  const counts = dataRegistry.getCatalogSummary();

  const draftLegacy = wizardDraft?.legacyId
    ? dataRegistry.getLegacyById(wizardDraft.legacyId)?.name
    : undefined;
  const draftClass = wizardDraft?.classId
    ? dataRegistry.getClassById(wizardDraft.classId)?.name
    : undefined;

  return (
    <div className="space-y-8">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-xl border border-border bg-surface p-6 sm:p-10 shadow-xl">
        <div className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-primary/20 blur-3xl pointer-events-none" />
        <div className="relative space-y-5 max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-accent/40 bg-accent/10 text-accent text-xs font-semibold uppercase tracking-widest">
            <Sparkles className="w-3.5 h-3.5" />
            Skyfall RPG · Livro Básico 1.0
          </div>

          <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-foreground leading-tight">
            Forje seu personagem em{' '}
            <span className="text-accent">Opath</span> com precisão mecânica.
          </h1>

          <p className="text-sm sm:text-base text-muted leading-relaxed">
            Assistente guiado de criação, ficha interativa completa com 6 Proteções,
            RD de armaduras, Pontos de Ênfase, Catarse, Sombra, evolução até o nível 12
            (Trilhas e Multiclasse) e enciclopédia pesquisável — funcionando 100% offline.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link
              to="/criar"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-primary hover:bg-primary/90 text-primary-foreground font-semibold text-sm shadow transition"
            >
              <FilePlus2 className="w-4 h-4" />
              Criar Nova Ficha
            </Link>
            <Link
              to="/fichas"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md border border-border bg-surface-elevated hover:border-accent/60 text-foreground font-medium text-sm transition"
            >
              <ScrollText className="w-4 h-4 text-accent" />
              Minhas Fichas ({sheets.length})
            </Link>
            <Link
              to="/enciclopedia"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md border border-border bg-surface-elevated hover:border-accent/60 text-foreground font-medium text-sm transition"
            >
              <BookOpen className="w-4 h-4 text-accent" />
              Explorar Enciclopédia
            </Link>
          </div>
        </div>
      </section>

      {/* Banner de rascunho em andamento */}
      {wizardDraft && (
        <section className="rounded-lg border border-accent/50 bg-accent/10 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-accent font-semibold text-sm">
              <RotateCcw className="w-4 h-4" />
              Criação de personagem em andamento
            </div>
            <p className="text-xs sm:text-sm text-muted">
              Rascunho salvo:{' '}
              <strong className="text-foreground">
                {wizardDraft.name?.trim() || 'Personagem sem nome'}
              </strong>
              {draftLegacy ? ` · ${draftLegacy}` : ''}
              {draftClass ? ` · ${draftClass}` : ''}
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Link
              to="/criar"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-accent text-background font-semibold text-xs hover:opacity-90 transition"
            >
              Continuar Criação
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <button
              type="button"
              onClick={clearWizardDraft}
              title="Descartar rascunho"
              className="inline-flex items-center gap-1 px-3 py-2 rounded-md border border-border bg-surface hover:border-danger/60 text-muted hover:text-danger text-xs transition cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Descartar
            </button>
          </div>
        </section>
      )}

      {/* Fichas Recentes */}
      {recentSheets.length > 0 && (
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-bold text-foreground">
              Fichas Recentes
            </h2>
            <Link
              to="/fichas"
              className="text-xs font-medium text-accent hover:underline inline-flex items-center gap-1"
            >
              Ver todas ({sheets.length})
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {recentSheets.map((sheet) => {
              const legacy = dataRegistry.getLegacyById(sheet.legacyId);
              const heritage = legacy?.heritages.find(
                (h) => h.id === sheet.heritageId
              );
              const classLabel = Object.entries(sheet.computed.classLevelsMap)
                .filter(([, lv]) => lv > 0)
                .map(([cid, lv]) => {
                  const def = dataRegistry.getClassById(
                    cid as 'combatente' | 'especialista' | 'ocultista'
                  );
                  return `${def?.name ?? cid} ${lv}`;
                })
                .join(' / ');

              return (
                <Link
                  key={sheet.id}
                  to={`/ficha/${sheet.id}`}
                  className="group rounded-lg border border-border bg-surface hover:border-accent/60 p-4 transition flex flex-col justify-between gap-3"
                >
                  <div className="space-y-1">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-display font-bold text-base text-foreground group-hover:text-accent transition truncate">
                        {sheet.name}
                      </h3>
                      <span className="shrink-0 text-[11px] font-semibold px-2 py-0.5 rounded bg-primary/20 text-accent border border-primary/40">
                        Nv. {sheet.level}
                      </span>
                    </div>
                    <p className="text-xs text-muted truncate">
                      {legacy?.name ?? sheet.legacyId}
                      {heritage ? ` (${heritage.name})` : ''}
                    </p>
                    <p className="text-xs text-foreground/80 truncate">
                      {classLabel}
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-border text-xs">
                    <div className="flex items-center gap-3 text-muted">
                      <span>
                        PV{' '}
                        <strong className="text-foreground">
                          {sheet.session.currentHp}/{sheet.computed.maxHp}
                        </strong>
                      </span>
                      <span>
                        PE{' '}
                        <strong className="text-foreground">
                          {sheet.session.currentEp}/{sheet.computed.maxEp}
                        </strong>
                      </span>
                    </div>
                    <span className="text-accent font-medium inline-flex items-center gap-1">
                      Abrir <ArrowRight className="w-3 h-3" />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {/* Resumo do Catálogo 1.0 */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl font-bold text-foreground">
            Catálogo Oficial Integrado (1.0)
          </h2>
          <Link
            to="/enciclopedia"
            className="text-xs font-medium text-accent hover:underline inline-flex items-center gap-1"
          >
            Abrir Enciclopédia <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-9 gap-2.5">
          {[
            { label: 'Legados', value: counts.legacies },
            { label: 'Maldições', value: counts.curses },
            { label: 'Antecedentes', value: counts.backgrounds },
            { label: 'Classes', value: counts.classes },
            { label: 'Trilhas', value: counts.paths },
            { label: 'Deusas', value: counts.deities },
            { label: 'Magias', value: counts.spells },
            { label: 'Itens', value: counts.equipment },
            { label: 'Condições', value: counts.conditions },
          ].map((item) => (
            <div
              key={item.label}
              className="rounded-lg border border-border bg-surface p-3 text-center"
            >
              <div className="font-display text-2xl font-bold text-accent">
                {item.value}
              </div>
              <div className="text-[11px] text-muted">{item.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Destaques de Arquitetura */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="rounded-lg border border-border bg-surface p-4 space-y-2">
          <div className="flex items-center gap-2 text-accent font-semibold text-sm">
            <HardDrive className="w-4 h-4" />
            100% Local-First e Offline
          </div>
          <p className="text-xs text-muted leading-relaxed">
            Todas as regras, magias e cálculos rodam localmente no seu navegador.
            Crie e jogue com suas fichas sem precisar de conta ou conexão estável.
          </p>
        </div>

        <div className="rounded-lg border border-border bg-surface p-4 space-y-2">
          <div className="flex items-center gap-2 text-accent font-semibold text-sm">
            <Swords className="w-4 h-4" />
            Regras Oficiais 1.0 Automatizadas
          </div>
          <p className="text-xs text-muted leading-relaxed">
            6 Proteções, RD física e penalidade arcana de armaduras, empilhamento de
            perícias para Expert, Limite de Volume, Fragmentos Arcanos, Descansos e
            Pontos de Sombra.
          </p>
        </div>

        <div className="rounded-lg border border-border bg-surface p-4 space-y-2">
          <div className="flex items-center gap-2 text-accent font-semibold text-sm">
            <Sparkles className="w-4 h-4" />
            Rolador com Catarse &amp; Ampliar
          </div>
          <p className="text-xs text-muted leading-relaxed">
            Use a bandeja de dados flutuante no canto inferior direito para rolar
            d20 com Vantagem/Desvantagem, intervir com 1d6 de Catarse e acompanhar o
            histórico da sessão.
          </p>
        </div>
      </section>
    </div>
  );
}
