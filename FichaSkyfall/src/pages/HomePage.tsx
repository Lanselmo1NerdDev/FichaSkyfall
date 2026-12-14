import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  FilePlus2,
  RotateCcw,
  ScrollText,
  Trash2,
} from 'lucide-react';
import { dataRegistry } from '@/data/registry';
import { useSheetsStore } from '@/store/useSheetsStore';
import {
  DiamondDivider,
  ShatteredBadge,
  ShatteredRibbon,
  SkyfallCalloutBox,
  SkyfallDisplayText,
  SkyfallSectionHeader,
} from '@/components/ui/SkyfallOrnaments';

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
    <div className="space-y-9">
      {/* Hero editorial inspirado nas páginas de abertura do Livro Básico */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <section className="lg:col-span-8 skyfall-card relative rounded-xl p-6 sm:p-8 flex flex-col justify-between gap-6">
          {/* Topo: Faixa estilhaçada + Distintivo de edição */}
          <div className="space-y-5">
            <div className="flex items-start justify-between gap-3">
              <div className="-ml-7 sm:-ml-9">
                <ShatteredRibbon variant="plum" size="md">
                  <SkyfallDisplayText text="Introdução · Livro Básico 1.0" />
                </ShatteredRibbon>
              </div>
              <ShatteredBadge className="w-12 h-14 text-base hidden sm:inline-flex">
                1.0
              </ShatteredBadge>
            </div>

            <div className="space-y-2.5">
              <DiamondDivider />
              <h1 className="text-2xl sm:text-4xl font-extrabold text-primary dark:text-accent leading-tight py-1">
                <SkyfallDisplayText text="Forje sua personagem em Opath" />
              </h1>
              <DiamondDivider />
            </div>

            <p className="font-book text-lg sm:text-[19px] text-foreground/90 leading-relaxed">
              Assistente guiado de criação, ficha interativa completa com 6 Proteções,
              RD de armaduras, Pontos de Ênfase, Catarse, Sombra, evolução até o nível 12
              (Trilhas e Multiclasse) e enciclopédia pesquisável — fiel ao Livro Básico
              de Skyfall RPG.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link
              to="/criar"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-primary hover:brightness-110 text-primary-foreground font-display uppercase tracking-wider font-bold text-xs sm:text-sm shadow transition"
            >
              <FilePlus2 className="w-4 h-4" />
              Criar Nova Ficha
            </Link>
            <Link
              to="/fichas"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md border border-border bg-surface-elevated/80 hover:border-primary dark:hover:border-accent text-foreground font-semibold text-sm transition"
            >
              <ScrollText className="w-4 h-4 text-primary dark:text-accent" />
              Minhas Fichas ({sheets.length})
            </Link>
            <Link
              to="/enciclopedia"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md border border-border bg-surface-elevated/80 hover:border-primary dark:hover:border-accent text-foreground font-semibold text-sm transition"
            >
              <BookOpen className="w-4 h-4 text-primary dark:text-accent" />
              Enciclopédia
            </Link>
          </div>
        </section>

        {/* Caixa em ameixa inspirada diretamente na caixa "PRONOMES" do Livro Básico */}
        <div className="lg:col-span-4 flex">
          <SkyfallCalloutBox title="Em Opath" className="w-full flex flex-col">
            <p className="text-plum-box-muted text-sm mb-3">
              Tudo o que a mesa precisa para jogar Skyfall RPG 1.0 sem atrito:
            </p>
            <ul className="skyfall-triangle-list space-y-2.5 text-sm">
              <li>
                <strong className="text-white">Local-First e Offline:</strong>{' '}
                suas fichas ficam salvas no dispositivo e sincronizam na nuvem
                quando quiser.
              </li>
              <li>
                <strong className="text-white">Regras Automatizadas:</strong>{' '}
                6 Proteções, RD física, penalidade arcana, Limite de Volume,
                Fragmentos, Descansos e Sombra.
              </li>
              <li>
                <strong className="text-white">Catarse &amp; Ampliar:</strong>{' '}
                bandeja de dados flutuante com Vantagem/Desvantagem e
                intervenção de 1d6 de Catarse.
              </li>
            </ul>
          </SkyfallCalloutBox>
        </div>
      </div>

      {/* Banner de rascunho em andamento */}
      {wizardDraft && (
        <section className="skyfall-card rounded-xl border-primary/45 dark:border-accent/45 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-primary dark:text-accent font-display uppercase tracking-wider font-bold text-xs">
              <RotateCcw className="w-4 h-4" />
              Criação de personagem em andamento
            </div>
            <p className="text-sm text-muted">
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
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-primary text-primary-foreground font-semibold text-xs hover:brightness-110 transition"
            >
              Continuar Criação
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <button
              type="button"
              onClick={clearWizardDraft}
              title="Descartar rascunho"
              className="inline-flex items-center gap-1 px-3 py-2 rounded-md border border-border bg-surface-elevated hover:border-danger/60 text-muted hover:text-danger text-xs transition cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Descartar
            </button>
          </div>
        </section>
      )}

      {/* Fichas Recentes */}
      {recentSheets.length > 0 && (
        <section className="space-y-4">
          <SkyfallSectionHeader
            title="Fichas Recentes"
            italic
            action={
              <Link
                to="/fichas"
                className="text-xs font-semibold text-primary dark:text-accent hover:underline inline-flex items-center gap-1"
              >
                Ver todas ({sheets.length})
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            }
          />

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
                  className="group skyfall-card rounded-xl hover:border-primary dark:hover:border-accent p-4 transition flex flex-col justify-between gap-3"
                >
                  <div className="space-y-1">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-display font-bold text-base text-foreground group-hover:text-primary dark:group-hover:text-accent transition truncate">
                        {sheet.name}
                      </h3>
                      <ShatteredBadge className="w-9 h-10 text-xs">
                        {sheet.level}
                      </ShatteredBadge>
                    </div>
                    <p className="text-xs text-muted truncate">
                      {legacy?.name ?? sheet.legacyId}
                      {heritage ? ` (${heritage.name})` : ''}
                    </p>
                    <p className="text-xs text-foreground/85 font-medium truncate">
                      {classLabel}
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-2.5 border-t border-border text-xs">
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
                    <span className="text-primary dark:text-accent font-semibold inline-flex items-center gap-1">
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
      <section className="space-y-4">
        <SkyfallSectionHeader
          eyebrow="Regras do Jogo"
          title="Catálogo Oficial Integrado"
          action={
            <Link
              to="/enciclopedia"
              className="text-xs font-semibold text-primary dark:text-accent hover:underline inline-flex items-center gap-1"
            >
              Abrir Enciclopédia <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          }
        />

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
            <Link
              key={item.label}
              to="/enciclopedia"
              className="skyfall-card rounded-lg p-3 text-center hover:border-primary dark:hover:border-accent transition group"
            >
              <div className="font-display text-2xl font-extrabold text-primary dark:text-accent group-hover:scale-105 transition-transform">
                {item.value}
              </div>
              <div className="text-[11px] font-medium text-muted mt-0.5">
                {item.label}
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
