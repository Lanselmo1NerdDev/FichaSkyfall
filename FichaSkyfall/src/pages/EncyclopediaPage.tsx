import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Backpack,
  BookOpen,
  Compass,
  Crown,
  Flame,
  Search,
  Skull,
  Sparkles,
  Swords,
  Users,
} from 'lucide-react';
import { dataRegistry } from '@/data/registry';
import { ReferenceArtViewer } from '@/components/shared/ReferenceArtViewer';
import {
  SkyfallCalloutBox,
  SkyfallSectionHeader,
} from '@/components/ui/SkyfallOrnaments';
import type {
  ActionExecution,
  EquipmentCategory,
  PathCategory,
  SpellLayer,
  SpellType,
} from '@/types';

type CompendiumTab =
  | 'legacies'
  | 'curses'
  | 'backgrounds'
  | 'classes'
  | 'paths'
  | 'deities'
  | 'spells'
  | 'equipment'
  | 'conditions';

const EXECUTION_LABELS: Record<ActionExecution, string> = {
  acao: 'Ação',
  acao_bonus: 'Ação Bônus',
  reacao: 'Reação',
  acao_livre: 'Ação Livre',
  especial: 'Especial',
  passiva: 'Passiva',
};

const SPELL_LAYER_LABELS: Record<SpellLayer, string> = {
  truque: 'Truque',
  superficial: 'Superficial',
  rasa: 'Rasa',
  profunda: 'Profunda',
};

const SPELL_TYPE_LABELS: Record<SpellType, string> = {
  ofensivo: 'Ofensivo',
  controle: 'Controle',
  utilitario: 'Utilitário',
};

const PATH_CATEGORY_LABELS: Record<PathCategory, string> = {
  especializada: 'Especializada',
  guerra: 'Guerra',
  mistica: 'Mística',
};

const EQUIPMENT_CATEGORY_LABELS: Record<EquipmentCategory, string> = {
  arma_simples: 'Arma Simples',
  arma_marcial: 'Arma Marcial',
  arma_fogo: 'Arma de Fogo',
  arma_regional: 'Arma Regional',
  armadura_leve: 'Armadura Leve',
  armadura_pesada: 'Armadura Pesada',
  escudo: 'Escudo',
  vestimenta: 'Vestimenta',
  item_geral: 'Item Geral',
  consumivel: 'Consumível',
  magitec: 'Magitec',
};

export function EncyclopediaPage() {
  const [tab, setTab] = useState<CompendiumTab>('legacies');
  const [query, setQuery] = useState('');
  const [pathCategory, setPathCategory] = useState<PathCategory | 'all'>('all');
  const [spellLayer, setSpellLayer] = useState<SpellLayer | 'all'>('all');
  const [spellType, setSpellType] = useState<SpellType | 'all'>('all');
  const [equipCategory, setEquipCategory] = useState<EquipmentCategory | 'all'>(
    'all'
  );

  const counts = dataRegistry.getCatalogSummary();
  const q = query.trim().toLowerCase();

  const tabs: Array<{
    id: CompendiumTab;
    label: string;
    count: number;
    icon: typeof BookOpen;
  }> = [
    { id: 'legacies', label: 'Legados', count: counts.legacies, icon: Users },
    { id: 'curses', label: 'Maldições', count: counts.curses, icon: Skull },
    {
      id: 'backgrounds',
      label: 'Antecedentes',
      count: counts.backgrounds,
      icon: Compass,
    },
    { id: 'classes', label: 'Classes', count: counts.classes, icon: Swords },
    { id: 'paths', label: 'Trilhas', count: counts.paths, icon: Flame },
    { id: 'deities', label: 'Deusas', count: counts.deities, icon: Crown },
    { id: 'spells', label: 'Magias', count: counts.spells, icon: Sparkles },
    {
      id: 'equipment',
      label: 'Equipamentos',
      count: counts.equipment,
      icon: Backpack,
    },
    {
      id: 'conditions',
      label: 'Condições',
      count: counts.conditions,
      icon: AlertTriangle,
    },
  ];

  const legacies = useMemo(
    () =>
      dataRegistry.getLegacies().filter((l) => {
        if (!q) return true;
        return (
          l.name.toLowerCase().includes(q) ||
          l.summary.toLowerCase().includes(q) ||
          l.melancholy.name.toLowerCase().includes(q) ||
          l.heritages.some((h) => h.name.toLowerCase().includes(q)) ||
          l.talents.some((t) => t.name.toLowerCase().includes(q))
        );
      }),
    [q]
  );

  const curses = useMemo(
    () =>
      dataRegistry.getCurses().filter((c) => {
        if (!q) return true;
        return (
          c.name.toLowerCase().includes(q) ||
          c.summary.toLowerCase().includes(q) ||
          c.curseDrawback.toLowerCase().includes(q) ||
          c.talents.some((t) => t.name.toLowerCase().includes(q))
        );
      }),
    [q]
  );

  const backgrounds = useMemo(
    () =>
      dataRegistry.getBackgrounds().filter((b) => {
        if (!q) return true;
        return (
          b.name.toLowerCase().includes(q) ||
          b.summary.toLowerCase().includes(q) ||
          b.feature.name.toLowerCase().includes(q)
        );
      }),
    [q]
  );

  const classes = useMemo(
    () =>
      dataRegistry.getClasses().filter((c) => {
        if (!q) return true;
        return (
          c.name.toLowerCase().includes(q) ||
          c.summary.toLowerCase().includes(q) ||
          c.talents.some((t) => t.name.toLowerCase().includes(q))
        );
      }),
    [q]
  );

  const paths = useMemo(
    () =>
      dataRegistry.getPaths().filter((p) => {
        if (pathCategory !== 'all' && p.category !== pathCategory) return false;
        if (!q) return true;
        return (
          p.name.toLowerCase().includes(q) ||
          p.summary.toLowerCase().includes(q) ||
          p.talents.some((t) => t.name.toLowerCase().includes(q))
        );
      }),
    [q, pathCategory]
  );

  const deities = useMemo(
    () =>
      dataRegistry.getDeities().filter((d) => {
        if (!q) return true;
        return (
          d.name.toLowerCase().includes(q) ||
          d.rites.toLowerCase().includes(q) ||
          d.dogmas.some((dg) => dg.toLowerCase().includes(q)) ||
          d.blessings.some((bl) => bl.toLowerCase().includes(q))
        );
      }),
    [q]
  );

  const spells = useMemo(
    () =>
      dataRegistry.getSpells().filter((s) => {
        if (spellLayer !== 'all' && s.layer !== spellLayer) return false;
        if (spellType !== 'all' && s.type !== spellType) return false;
        if (!q) return true;
        return (
          s.name.toLowerCase().includes(q) ||
          s.description.toLowerCase().includes(q) ||
          s.descriptors.some((d) => d.toLowerCase().includes(q))
        );
      }),
    [q, spellLayer, spellType]
  );

  const equipment = useMemo(
    () =>
      dataRegistry.getEquipment().filter((item) => {
        if (equipCategory !== 'all' && item.category !== equipCategory)
          return false;
        if (!q) return true;
        return (
          item.name.toLowerCase().includes(q) ||
          (item.description ?? '').toLowerCase().includes(q) ||
          item.descriptors.some((d) => d.toLowerCase().includes(q))
        );
      }),
    [q, equipCategory]
  );

  const conditions = useMemo(
    () =>
      dataRegistry.getConditions().filter((c) => {
        if (!q) return true;
        return (
          c.name.toLowerCase().includes(q) ||
          c.description.toLowerCase().includes(q)
        );
      }),
    [q]
  );

  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <SkyfallSectionHeader
          eyebrow="Regras do Jogo"
          title="Enciclopédia Skyfall 1.0"
        />
        <p className="font-book text-base sm:text-lg text-muted">
          Consulta rápida de todo o Livro Básico — Legados, Maldições, Antecedentes,
          Classes, Trilhas, Deusas, Magias, Equipamentos e Condições.
        </p>
      </header>

      {/* Tabs */}
      <div className="flex flex-wrap gap-1.5 border-b border-border pb-3">
        {tabs.map(({ id, label, count, icon: Icon }) => {
          const active = tab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition cursor-pointer ${
                active
                  ? 'bg-primary text-primary-foreground shadow-xs'
                  : 'bg-surface border border-border text-muted hover:text-foreground hover:border-primary/60 dark:hover:border-accent/60'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{label}</span>
              <span
                className={`text-[10px] px-1.5 py-0.2 rounded font-bold ${
                  active
                    ? 'bg-white/20 text-primary-foreground'
                    : 'bg-surface-elevated text-muted'
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Search & Contextual Filters */}
      <div className="flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-muted absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filtrar por nome, descritor, talento ou texto..."
            className="w-full pl-9 pr-4 py-2 rounded-lg border border-border bg-surface text-sm text-foreground placeholder:text-muted focus:outline-none focus:border-accent"
          />
        </div>

        {tab === 'paths' && (
          <div className="flex items-center gap-1.5 flex-wrap">
            {(['all', 'especializada', 'guerra', 'mistica'] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setPathCategory(cat)}
                className={`px-3 py-2 rounded-md text-xs font-medium border cursor-pointer transition ${
                  pathCategory === cat
                    ? 'bg-accent text-background border-accent font-semibold'
                    : 'bg-surface border-border text-muted hover:text-foreground'
                }`}
              >
                {cat === 'all' ? 'Todas' : PATH_CATEGORY_LABELS[cat]}
              </button>
            ))}
          </div>
        )}

        {tab === 'spells' && (
          <div className="flex flex-wrap gap-2">
            <select
              value={spellLayer}
              onChange={(e) =>
                setSpellLayer(e.target.value as SpellLayer | 'all')
              }
              aria-label="Filtrar camada"
              className="px-3 py-2 rounded-md border border-border bg-surface text-xs text-foreground focus:outline-none focus:border-accent"
            >
              <option value="all">Todas as Camadas</option>
              <option value="truque">Truque (0 PE)</option>
              <option value="superficial">Superficial</option>
              <option value="rasa">Rasa</option>
              <option value="profunda">Profunda</option>
            </select>
            <select
              value={spellType}
              onChange={(e) =>
                setSpellType(e.target.value as SpellType | 'all')
              }
              aria-label="Filtrar tipo de magia"
              className="px-3 py-2 rounded-md border border-border bg-surface text-xs text-foreground focus:outline-none focus:border-accent"
            >
              <option value="all">Todos os Tipos</option>
              <option value="ofensivo">Ofensivo</option>
              <option value="controle">Controle</option>
              <option value="utilitario">Utilitário</option>
            </select>
          </div>
        )}

        {tab === 'equipment' && (
          <select
            value={equipCategory}
            onChange={(e) =>
              setEquipCategory(e.target.value as EquipmentCategory | 'all')
            }
            aria-label="Filtrar categoria de equipamento"
            className="px-3 py-2 rounded-md border border-border bg-surface text-xs text-foreground focus:outline-none focus:border-accent"
          >
            <option value="all">Todas as Categorias</option>
            {(
              Object.entries(EQUIPMENT_CATEGORY_LABELS) as Array<
                [EquipmentCategory, string]
              >
            ).map(([key, label]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </select>
        )}
      </div>

      {/* Tab Content */}
      {tab === 'legacies' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {legacies.map((legacy) => (
            <article
              key={legacy.id}
              className="rounded-xl border border-border bg-surface p-5 space-y-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="font-display text-xl font-bold text-accent">
                    {legacy.name}
                  </h2>
                  <p className="text-xs text-muted mt-0.5">
                    Tamanho: {legacy.size} · Deslocamento: {legacy.displacement}m
                  </p>
                </div>
                <span className="text-[11px] px-2 py-0.5 rounded bg-surface-elevated border border-border text-muted">
                  {legacy.heritages.length} Heranças
                </span>
              </div>

              {legacy.referenceArt && legacy.referenceArt.length > 0 && (
                <ReferenceArtViewer
                  artworks={legacy.referenceArt}
                  title={legacy.name}
                  subtitle="Referência Visual"
                  variant="encyclopedia"
                />
              )}

              <p className="font-book text-[15px] text-foreground/90 leading-relaxed">
                {legacy.summary}
              </p>

              <SkyfallCalloutBox
                title={`Melancolia · ${legacy.melancholy.name}`}
                showGlyph={false}
              >
                <p className="font-book italic text-plum-ribbon text-base mb-1">
                  &ldquo;
                  {legacy.melancholy.quote.replace(/^[“”"']+|[“”"']+$/g, '')}
                  &rdquo;
                </p>
                <p className="text-xs text-plum-box-foreground/90 leading-relaxed">
                  {legacy.melancholy.description}
                </p>
              </SkyfallCalloutBox>

              {legacy.traits.length > 0 && (
                <div className="space-y-1.5">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-muted">
                    Traços do Legado
                  </h3>
                  {legacy.traits.map((trait) => (
                    <div
                      key={trait.id}
                      className="text-xs bg-surface-elevated rounded p-2.5 border border-border"
                    >
                      <strong className="text-foreground">{trait.name}:</strong>{' '}
                      <span className="text-muted">{trait.summary}</span>
                    </div>
                  ))}
                </div>
              )}

              <div className="space-y-1.5">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-muted">
                  Heranças
                </h3>
                <div className="space-y-1.5">
                  {legacy.heritages.map((h) => (
                    <div
                      key={h.id}
                      className="text-xs rounded p-2.5 border border-border bg-background/40"
                    >
                      <strong className="text-accent">{h.name}:</strong>{' '}
                      <span className="text-muted">{h.description}</span>
                    </div>
                  ))}
                </div>
              </div>

              {legacy.talents.length > 0 && (
                <div className="space-y-1">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-muted">
                    Talentos de Legado ({legacy.talents.length})
                  </h3>
                  <div className="flex flex-wrap gap-1.5">
                    {legacy.talents.map((t) => (
                      <span
                        key={t.id}
                        title={t.description}
                        className="text-[11px] px-2 py-0.5 rounded bg-surface-elevated border border-border text-foreground"
                      >
                        {t.name}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </article>
          ))}
        </div>
      )}

      {tab === 'curses' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {curses.map((curse) => (
            <article
              key={curse.id}
              className="rounded-xl border border-border bg-surface p-5 space-y-3"
            >
              <h2 className="font-display text-xl font-bold text-danger">
                {curse.name}
              </h2>

              {curse.referenceArt && curse.referenceArt.length > 0 && (
                <ReferenceArtViewer
                  artworks={curse.referenceArt}
                  title={curse.name}
                  subtitle="Referência Visual · Maldição"
                  variant="encyclopedia"
                  accentTone="danger"
                />
              )}

              <p className="text-sm text-foreground/90">{curse.summary}</p>
              <div className="rounded-md bg-danger/10 border border-danger/30 p-3 text-xs">
                <strong className="text-danger">Maldição: </strong>
                <span className="text-foreground/90">{curse.curseDrawback}</span>
              </div>
              {curse.traits.map((tr) => (
                <div
                  key={tr.id}
                  className="text-xs rounded p-2.5 border border-border bg-surface-elevated"
                >
                  <strong className="text-foreground">{tr.name}:</strong>{' '}
                  <span className="text-muted">{tr.summary}</span>
                </div>
              ))}
              {curse.talents.length > 0 && (
                <div className="space-y-1.5">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-muted">
                    Talentos de Maldição
                  </h3>
                  {curse.talents.map((t) => (
                    <div
                      key={t.id}
                      className="text-xs rounded p-2 border border-border bg-background/40"
                    >
                      <strong className="text-accent">{t.name}:</strong>{' '}
                      <span className="text-muted">{t.description}</span>
                    </div>
                  ))}
                </div>
              )}
            </article>
          ))}
        </div>
      )}

      {tab === 'backgrounds' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {backgrounds.map((bg) => (
            <article
              key={bg.id}
              className="rounded-xl border border-border bg-surface p-4 space-y-3"
            >
              <div className="flex items-start justify-between gap-2">
                <h2 className="font-display text-lg font-bold text-accent">
                  {bg.name}
                </h2>
                <span className="text-[11px] px-2 py-0.5 rounded bg-surface-elevated border border-border text-muted">
                  T$ {bg.initialCurrencyDice}
                </span>
              </div>
              <p className="text-xs text-foreground/90">{bg.summary}</p>
              <div className="rounded-md bg-surface-elevated border border-border p-3 text-xs space-y-1">
                <div className="font-semibold text-foreground">
                  Característica: {bg.feature.name}
                </div>
                <p className="text-muted">{bg.feature.summary}</p>
              </div>
              <div className="text-[11px] text-muted space-y-1">
                <p>
                  <strong className="text-foreground">Evento Marcante:</strong>{' '}
                  {bg.definingEvent}
                </p>
                <p>
                  <strong className="text-foreground">Equipamento:</strong>{' '}
                  {bg.initialEquipmentText}
                </p>
              </div>
            </article>
          ))}
        </div>
      )}

      {tab === 'classes' && (
        <div className="space-y-5">
          {classes.map((cls) => (
            <article
              key={cls.id}
              className="rounded-xl border border-border bg-surface p-5 space-y-4"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="font-display text-2xl font-bold text-accent">
                    {cls.name}
                  </h2>
                  <p className="text-sm text-muted mt-0.5">{cls.summary}</p>
                </div>
                <div className="flex flex-wrap gap-2 text-xs">
                  <span className="px-2.5 py-1 rounded bg-surface-elevated border border-border">
                    DV: <strong>d{cls.hitDie}</strong>
                  </span>
                  <span className="px-2.5 py-1 rounded bg-surface-elevated border border-border">
                    PV Inicial: <strong>{cls.initialHpBase} + CON</strong>
                  </span>
                  <span className="px-2.5 py-1 rounded bg-surface-elevated border border-border">
                    PV/Nível: <strong>+{cls.hpPerLevelFixed} + CON</strong>
                  </span>
                  <span className="px-2.5 py-1 rounded bg-surface-elevated border border-border">
                    PE/Nível: <strong>+{cls.epPerLevel}</strong>
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                <div className="rounded-md bg-surface-elevated border border-border p-3">
                  <div className="font-semibold text-foreground mb-1">
                    Armas &amp; Armaduras
                  </div>
                  <p className="text-muted">
                    Armaduras: {cls.armorProficiencies.join(', ') || 'Nenhuma'}
                  </p>
                  <p className="text-muted">
                    Armas: {cls.weaponProficiencies.join(', ') || 'Nenhuma'}
                  </p>
                </div>
                <div className="rounded-md bg-surface-elevated border border-border p-3">
                  <div className="font-semibold text-foreground mb-1">
                    Proteções
                  </div>
                  <p className="text-muted">
                    Fixas: {cls.protectionProficiencies.fixed.join(', ') || '—'}
                    {cls.protectionProficiencies.chooseCount > 0 &&
                      ` (+${cls.protectionProficiencies.chooseCount} à escolha)`}
                  </p>
                </div>
                <div className="rounded-md bg-surface-elevated border border-border p-3">
                  <div className="font-semibold text-foreground mb-1">
                    Multiclasse (1º Nível)
                  </div>
                  <p className="text-muted">{cls.multiclassFirstLevelBenefit}</p>
                </div>
              </div>

              {/* Progressão 1-12 */}
              <div className="overflow-x-auto">
                <table className="w-full text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-border text-left text-muted">
                      <th className="py-1.5 pr-3">Nv.</th>
                      <th className="py-1.5 pr-3">PE</th>
                      <th className="py-1.5">Habilidades</th>
                    </tr>
                  </thead>
                  <tbody>
                    {cls.progression.map((row) => (
                      <tr
                        key={row.level}
                        className="border-b border-border/50 last:border-0"
                      >
                        <td className="py-1.5 pr-3 font-bold text-accent">
                          {row.level}º
                        </td>
                        <td className="py-1.5 pr-3 text-muted">{row.epTotal}</td>
                        <td className="py-1.5 text-foreground/90">
                          {row.abilities.join(', ')}
                          {row.maxSpellLayer
                            ? ` (Camada ${SPELL_LAYER_LABELS[row.maxSpellLayer]})`
                            : ''}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Talentos da Classe */}
              <div className="space-y-1.5">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-muted">
                  Talentos de {cls.name} ({cls.talents.length})
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {cls.talents.map((t) => (
                    <div
                      key={t.id}
                      className="text-xs rounded p-2.5 border border-border bg-background/40"
                    >
                      <strong className="text-accent">{t.name}:</strong>{' '}
                      <span className="text-muted">{t.description}</span>
                    </div>
                  ))}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {tab === 'paths' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {paths.map((path) => (
            <article
              key={path.id}
              className="rounded-xl border border-border bg-surface p-5 space-y-3"
            >
              <div className="flex items-start justify-between gap-2">
                <h2 className="font-display text-lg font-bold text-accent">
                  {path.name}
                </h2>
                <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-primary/20 border border-primary/40 text-accent">
                  Trilha {PATH_CATEGORY_LABELS[path.category]}
                </span>
              </div>
              <p className="text-xs text-foreground/90">{path.summary}</p>

              <div className="space-y-1.5">
                <h3 className="text-[11px] font-semibold uppercase tracking-wider text-muted">
                  Habilidades Iniciais (Nv. 2)
                </h3>
                {path.initialFeatures.map((f) => (
                  <div
                    key={f.id}
                    className="text-xs rounded p-2.5 bg-surface-elevated border border-border"
                  >
                    <strong className="text-foreground">{f.name}:</strong>{' '}
                    <span className="text-muted">{f.summary}</span>
                  </div>
                ))}
              </div>

              {path.advancedFeatures.length > 0 && (
                <div className="space-y-1.5">
                  <h3 className="text-[11px] font-semibold uppercase tracking-wider text-muted">
                    Trilha Avançada (Nv. 7)
                  </h3>
                  {path.advancedFeatures.map((f) => (
                    <div
                      key={f.id}
                      className="text-xs rounded p-2.5 bg-accent/10 border border-accent/30"
                    >
                      <strong className="text-accent">{f.name}:</strong>{' '}
                      <span className="text-foreground/90">{f.summary}</span>
                    </div>
                  ))}
                </div>
              )}

              {path.talents.length > 0 && (
                <div className="space-y-1">
                  <h3 className="text-[11px] font-semibold uppercase tracking-wider text-muted">
                    Talentos da Trilha ({path.talents.length})
                  </h3>
                  <div className="flex flex-wrap gap-1.5">
                    {path.talents.map((t) => (
                      <span
                        key={t.id}
                        title={t.description}
                        className="text-[11px] px-2 py-0.5 rounded bg-background/60 border border-border text-foreground"
                      >
                        {t.name}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </article>
          ))}
        </div>
      )}

      {tab === 'deities' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {deities.map((deity) => (
            <article
              key={deity.id}
              className="rounded-xl border border-border bg-surface p-5 space-y-3"
            >
              <div>
                <h2 className="font-display text-xl font-bold text-accent">
                  {deity.name}
                </h2>
                <p className="text-xs text-muted">
                  Ritos: {deity.rites} · Símbolo: {deity.holySymbol}
                </p>
              </div>
              <div className="text-xs space-y-1">
                <div className="font-semibold text-foreground">Dogmas</div>
                <ul className="list-disc list-inside text-muted space-y-0.5">
                  {deity.dogmas.map((d) => (
                    <li key={d}>{d}</li>
                  ))}
                </ul>
              </div>
              <div className="text-xs space-y-1">
                <div className="font-semibold text-foreground">Bênçãos</div>
                <ul className="list-disc list-inside text-muted space-y-0.5">
                  {deity.blessings.map((b) => (
                    <li key={b}>{b}</li>
                  ))}
                </ul>
              </div>
              <div className="rounded-md bg-surface-elevated border border-border p-2.5 text-xs">
                <strong className="text-accent">Canalizar Divindade: </strong>
                <span className="text-muted">{deity.channelDivinity}</span>
              </div>
              <p className="text-[11px] text-muted">
                <strong className="text-foreground">Penitência:</strong>{' '}
                {deity.atonement}
              </p>
            </article>
          ))}
        </div>
      )}

      {tab === 'spells' && (
        <div className="space-y-3">
          <p className="text-xs text-muted">
            Exibindo {spells.length} de {counts.spells} magias.
          </p>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {spells.map((spell) => (
              <article
                key={spell.id}
                className="rounded-xl border border-border bg-surface p-4 space-y-2.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h2 className="font-display text-base font-bold text-accent">
                      {spell.name}
                    </h2>
                    <div className="text-[11px] text-muted">
                      {SPELL_LAYER_LABELS[spell.layer]} ·{' '}
                      {SPELL_TYPE_LABELS[spell.type]} ·{' '}
                      {EXECUTION_LABELS[spell.execution]}
                    </div>
                  </div>
                  <span className="shrink-0 text-xs font-bold px-2 py-0.5 rounded bg-primary/25 text-accent border border-primary/40">
                    {spell.epCost} PE
                  </span>
                </div>

                <div className="flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-muted border-y border-border/60 py-1.5">
                  <span>
                    <strong className="text-foreground">Alcance:</strong>{' '}
                    {spell.range}
                  </span>
                  {spell.target && (
                    <span>
                      <strong className="text-foreground">Alvo:</strong>{' '}
                      {spell.target}
                    </span>
                  )}
                  <span>
                    <strong className="text-foreground">Duração:</strong>{' '}
                    {spell.duration}
                  </span>
                  <span>
                    <strong className="text-foreground">Componentes:</strong>{' '}
                    {spell.components}
                  </span>
                </div>

                <p className="text-xs text-foreground/90 whitespace-pre-line leading-relaxed">
                  {spell.description}
                </p>

                {spell.descriptors.length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    {spell.descriptors.map((desc) => (
                      <span
                        key={desc}
                        className="text-[10px] uppercase tracking-wider px-1.5 py-0.5 rounded bg-surface-elevated border border-border text-muted"
                      >
                        {desc}
                      </span>
                    ))}
                  </div>
                )}

                {spell.modifications && spell.modifications.length > 0 && (
                  <div className="space-y-1 pt-1">
                    {spell.modifications.map((mod, idx) => (
                      <div
                        key={idx}
                        className="text-[11px] rounded bg-surface-elevated border border-border px-2.5 py-1.5"
                      >
                        <strong className="text-accent">
                          {mod.costLabel} ({mod.kind}):
                        </strong>{' '}
                        <span className="text-muted">{mod.text}</span>
                      </div>
                    ))}
                  </div>
                )}
              </article>
            ))}
          </div>
        </div>
      )}

      {tab === 'equipment' && (
        <div className="space-y-3">
          <p className="text-xs text-muted">
            Exibindo {equipment.length} de {counts.equipment} equipamentos.
          </p>
          <div className="overflow-x-auto rounded-xl border border-border bg-surface">
            <table className="w-full text-xs border-collapse">
              <thead>
                <tr className="border-b border-border text-left text-muted bg-surface-elevated">
                  <th className="py-2.5 px-3">Item</th>
                  <th className="py-2.5 px-3">Categoria</th>
                  <th className="py-2.5 px-3">Preço</th>
                  <th className="py-2.5 px-3">Vol.</th>
                  <th className="py-2.5 px-3">Dano / RD / Alcance</th>
                  <th className="py-2.5 px-3">Descritores</th>
                </tr>
              </thead>
              <tbody>
                {equipment.map((item) => (
                  <tr
                    key={item.id}
                    className="border-b border-border/50 last:border-0 hover:bg-surface-elevated/50"
                  >
                    <td className="py-2 px-3 font-medium text-foreground">
                      <div>{item.name}</div>
                      {item.description && (
                        <div className="text-[11px] text-muted font-normal">
                          {item.description}
                        </div>
                      )}
                    </td>
                    <td className="py-2 px-3 text-muted whitespace-nowrap">
                      {EQUIPMENT_CATEGORY_LABELS[item.category]}
                    </td>
                    <td className="py-2 px-3 text-accent whitespace-nowrap">
                      T$ {item.priceTrocados}
                    </td>
                    <td className="py-2 px-3 text-muted">{item.volume}</td>
                    <td className="py-2 px-3 text-foreground/90 whitespace-nowrap">
                      {item.damage
                        ? `${item.damage}${item.damageType ? ` (${item.damageType})` : ''}${item.range ? ` · ${item.range}` : ''}`
                        : item.damageReduction !== undefined
                          ? `RD ${item.damageReduction}`
                          : '—'}
                    </td>
                    <td className="py-2 px-3">
                      <div className="flex flex-wrap gap-1">
                        {item.descriptors.map((d) => (
                          <span
                            key={d}
                            className="text-[10px] px-1.5 py-0.5 rounded bg-background/60 border border-border text-muted"
                          >
                            {d}
                          </span>
                        ))}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'conditions' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {conditions.map((cond) => (
            <article
              key={cond.id}
              className="rounded-lg border border-border bg-surface p-4 space-y-1.5"
            >
              <h2 className="font-display text-base font-bold text-accent">
                {cond.name}
              </h2>
              <p className="text-xs text-muted leading-relaxed">
                {cond.description}
              </p>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
