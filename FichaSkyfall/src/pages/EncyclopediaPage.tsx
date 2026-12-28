import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Backpack,
  BookOpen,
  Compass,
  Crown,
  Flame,
  Globe2,
  Search,
  Skull,
  Sparkles,
  Swords,
  Users,
} from 'lucide-react';
import { dataRegistry } from '@/data/registry';
import {
  EXPANSION_PACKS_META,
  getExpansionPackMeta,
} from '@/data/expansions';
import { SKILLS_BY_ID } from '@/data/skills';
import { DEITIES_FEATURED_ART } from '@/data/core/referenceArt';
import { ReferenceArtViewer } from '@/components/shared/ReferenceArtViewer';
import {
  resolveEnabledContentPacks,
  resolveUnlockedExpansionPacks,
  useEntitlementsStore,
} from '@/store/useEntitlementsStore';
import {
  DiamondDivider,
  ShatteredBadge,
  ShatteredRibbon,
  SkyfallCalloutBox,
  SkyfallDisplayText,
  SkyfallSectionHeader,
  SkyfallSubheader,
} from '@/components/ui/SkyfallOrnaments';
import type {
  AbilityBlock,
  ActionExecution,
  CampaignRestrictions,
  ContentPackId,
  EquipmentCategory,
  PathCategory,
  SkillId,
  SpellLayer,
  SpellType,
} from '@/types';
import { DEFAULT_CAMPAIGN_RESTRICTIONS } from '@/types';

type CompendiumTab =
  | 'legacies'
  | 'curses'
  | 'backgrounds'
  | 'classes'
  | 'paths'
  | 'deities'
  | 'spells'
  | 'equipment'
  | 'conditions'
  | 'universes';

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
  item_lendario: 'Item Lendário',
};

function formatSkillOption(opt: SkillId | 'aptidao_any' | 'skill_any'): string {
  if (opt === 'aptidao_any') return 'Aptidão à escolha';
  if (opt === 'skill_any') return 'Qualquer perícia';
  return SKILLS_BY_ID[opt]?.name ?? opt;
}

function AbilityMetaPills({
  ability,
  tone = 'default',
}: {
  ability: AbilityBlock;
  tone?: 'default' | 'danger';
}) {
  const execLabel = EXECUTION_LABELS[ability.execution];
  const hasCost = ability.epCost !== undefined && ability.epCost > 0;
  const pillAccent =
    tone === 'danger'
      ? 'bg-danger/12 border-danger/30 text-danger'
      : 'bg-primary/12 border-primary/30 text-primary dark:bg-accent/15 dark:border-accent/35 dark:text-accent';

  return (
    <span className="inline-flex items-center gap-1 flex-wrap shrink-0">
      <span className="text-[10px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded bg-surface border border-border text-muted">
        {execLabel}
      </span>
      {hasCost && (
        <span
          className={`text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded border ${pillAccent}`}
        >
          {ability.epCost} PE
        </span>
      )}
    </span>
  );
}

function EmptyCompendiumState({ label }: { label: string }) {
  return (
    <div className="skyfall-card rounded-xl p-8 text-center space-y-3">
      <DiamondDivider className="max-w-xs mx-auto opacity-50" />
      <p className="font-book text-base text-muted">
        Nenhum registro encontrado em <strong className="text-foreground">{label}</strong>{' '}
        para o filtro atual.
      </p>
      <DiamondDivider className="max-w-xs mx-auto opacity-50" />
    </div>
  );
}

export function EncyclopediaPage() {
  const ownedPacks = useEntitlementsStore((s) => s.ownedPacks);
  const devSimulateNormalUser = useEntitlementsStore(
    (s) => s.devSimulateNormalUser
  );
  const setDevSimulateNormalUser = useEntitlementsStore(
    (s) => s.setDevSimulateNormalUser
  );

  const unlockedExpansions = useMemo(
    () =>
      resolveUnlockedExpansionPacks({ ownedPacks, devSimulateNormalUser }),
    [ownedPacks, devSimulateNormalUser]
  );
  const enabledContentPacks = useMemo(
    () => resolveEnabledContentPacks({ ownedPacks, devSimulateNormalUser }),
    [ownedPacks, devSimulateNormalUser]
  );

  const [tab, setTab] = useState<CompendiumTab>('legacies');
  const [packFilter, setPackFilter] = useState<ContentPackId | 'all'>('all');
  const [query, setQuery] = useState('');
  const [pathCategory, setPathCategory] = useState<PathCategory | 'all'>('all');
  const [spellLayer, setSpellLayer] = useState<SpellLayer | 'all'>('all');
  const [spellType, setSpellType] = useState<SpellType | 'all'>('all');
  const [equipCategory, setEquipCategory] = useState<EquipmentCategory | 'all'>(
    'all'
  );

  const activeTab: CompendiumTab =
    tab === 'universes' && unlockedExpansions.length === 0 ? 'legacies' : tab;

  const activePackFilter: ContentPackId | 'all' =
    packFilter !== 'all' && !enabledContentPacks.includes(packFilter)
      ? 'all'
      : packFilter;

  const compendiumRestrictions = useMemo<CampaignRestrictions>(
    () => ({
      ...DEFAULT_CAMPAIGN_RESTRICTIONS,
      enabledPacks: enabledContentPacks,
    }),
    [enabledContentPacks]
  );

  const counts = useMemo(
    () => dataRegistry.getCatalogSummary(compendiumRestrictions),
    [compendiumRestrictions]
  );
  const universes = useMemo(
    () =>
      dataRegistry.getUniverses(compendiumRestrictions).filter((u) => {
        if (activePackFilter !== 'all' && u.packId !== activePackFilter)
          return false;
        if (!query.trim()) return true;
        const ql = query.trim().toLowerCase();
        return (
          u.name.toLowerCase().includes(ql) ||
          u.code.toLowerCase().includes(ql) ||
          u.tagline.toLowerCase().includes(ql) ||
          u.paragraphs.some((p) => p.toLowerCase().includes(ql))
        );
      }),
    [compendiumRestrictions, activePackFilter, query]
  );
  const specialMaterials = useMemo(
    () => dataRegistry.getSpecialMaterials(compendiumRestrictions),
    [compendiumRestrictions]
  );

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
    ...(unlockedExpansions.length > 0
      ? [
          {
            id: 'universes' as const,
            label: 'Universos',
            count: dataRegistry.getUniverses(compendiumRestrictions).length,
            icon: Globe2,
          },
        ]
      : []),
  ];

  const legacies = useMemo(
    () =>
      dataRegistry.getLegacies(compendiumRestrictions).filter((l) => {
        if (activePackFilter !== 'all') {
          const matchesPack =
            l.packId === activePackFilter ||
            l.heritages.some((h) => h.packId === activePackFilter);
          if (!matchesPack) return false;
        }
        if (!q) return true;
        return (
          l.name.toLowerCase().includes(q) ||
          l.summary.toLowerCase().includes(q) ||
          l.melancholy.name.toLowerCase().includes(q) ||
          l.heritages.some((h) => h.name.toLowerCase().includes(q)) ||
          l.talents.some((t) => t.name.toLowerCase().includes(q))
        );
      }),
    [compendiumRestrictions, activePackFilter, q]
  );

  const curses = useMemo(
    () =>
      dataRegistry.getCurses(compendiumRestrictions).filter((c) => {
        if (!q) return true;
        return (
          c.name.toLowerCase().includes(q) ||
          c.summary.toLowerCase().includes(q) ||
          c.curseDrawback.toLowerCase().includes(q) ||
          c.talents.some((t) => t.name.toLowerCase().includes(q))
        );
      }),
    [compendiumRestrictions, q]
  );

  const backgrounds = useMemo(
    () =>
      dataRegistry.getBackgrounds(compendiumRestrictions).filter((b) => {
        if (!q) return true;
        return (
          b.name.toLowerCase().includes(q) ||
          b.summary.toLowerCase().includes(q) ||
          b.feature.name.toLowerCase().includes(q)
        );
      }),
    [compendiumRestrictions, q]
  );

  const classes = useMemo(
    () =>
      dataRegistry.getClasses(compendiumRestrictions).filter((c) => {
        if (!q) return true;
        return (
          c.name.toLowerCase().includes(q) ||
          c.summary.toLowerCase().includes(q) ||
          c.talents.some((t) => t.name.toLowerCase().includes(q))
        );
      }),
    [compendiumRestrictions, q]
  );

  const paths = useMemo(
    () =>
      dataRegistry.getPaths(compendiumRestrictions).filter((p) => {
        if (pathCategory !== 'all' && p.category !== pathCategory) return false;
        if (!q) return true;
        return (
          p.name.toLowerCase().includes(q) ||
          p.summary.toLowerCase().includes(q) ||
          p.talents.some((t) => t.name.toLowerCase().includes(q))
        );
      }),
    [compendiumRestrictions, q, pathCategory]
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
      dataRegistry.getSpells(undefined, compendiumRestrictions).filter((s) => {
        if (spellLayer !== 'all' && s.layer !== spellLayer) return false;
        if (spellType !== 'all' && s.type !== spellType) return false;
        if (!q) return true;
        return (
          s.name.toLowerCase().includes(q) ||
          s.description.toLowerCase().includes(q) ||
          s.descriptors.some((d) => d.toLowerCase().includes(q))
        );
      }),
    [compendiumRestrictions, q, spellLayer, spellType]
  );

  const equipment = useMemo(
    () =>
      dataRegistry.getEquipment(compendiumRestrictions).filter((item) => {
        if (activePackFilter !== 'all' && item.packId !== activePackFilter)
          return false;
        if (equipCategory !== 'all' && item.category !== equipCategory)
          return false;
        if (!q) return true;
        return (
          item.name.toLowerCase().includes(q) ||
          (item.description ?? '').toLowerCase().includes(q) ||
          item.descriptors.some((d) => d.toLowerCase().includes(q))
        );
      }),
    [compendiumRestrictions, activePackFilter, q, equipCategory]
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
          action={
            import.meta.env.DEV ? (
              <button
                type="button"
                onClick={() =>
                  setDevSimulateNormalUser(!devSimulateNormalUser)
                }
                className={`px-3 py-1.5 rounded-md border text-[11px] font-semibold cursor-pointer transition ${
                  devSimulateNormalUser
                    ? 'border-danger/60 bg-danger/10 text-danger'
                    : 'border-accent/50 bg-accent/10 text-accent'
                }`}
              >
                {devSimulateNormalUser
                  ? 'Dev: Simulando usuário sem expansões'
                  : 'Dev: Expansões liberadas'}
              </button>
            ) : undefined
          }
        />
        <p className="font-book text-base sm:text-lg text-muted">
          Consulta rápida do Livro Básico
          {unlockedExpansions.length > 0
            ? ` e das expansões desbloqueadas (${unlockedExpansions
                .map((id) => getExpansionPackMeta(id)?.shortName ?? id)
                .join(', ')})`
            : ''}{' '}
          — Legados, Maldições, Antecedentes, Classes, Trilhas, Deusas, Magias,
          Equipamentos e Condições.
        </p>
      </header>

      {/* Tabs */}
      <div className="skyfall-card rounded-xl p-2 flex flex-wrap gap-1.5">
        {tabs.map(({ id, label, count, icon: Icon }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                active
                  ? 'bg-primary text-primary-foreground shadow-xs'
                  : 'bg-surface-elevated/55 border border-transparent text-muted hover:text-foreground hover:border-primary/40 dark:hover:border-accent/50'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{label}</span>
              <span
                className={`text-[10px] px-1.5 py-0.2 rounded font-bold ${
                  active
                    ? 'bg-white/20 text-primary-foreground'
                    : 'bg-surface border border-border/70 text-muted'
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
          <Search className="w-4 h-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filtrar por nome, descritor, talento ou texto..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-border bg-surface text-sm text-foreground placeholder:text-muted shadow-2xs focus:outline-none focus:border-primary dark:focus:border-accent transition"
          />
        </div>

        {tab === 'paths' && (
          <div className="flex items-center gap-1.5 flex-wrap">
            {(['all', 'especializada', 'guerra', 'mistica'] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setPathCategory(cat)}
                className={`px-3 py-2 rounded-lg text-xs font-semibold border cursor-pointer transition ${
                  pathCategory === cat
                    ? 'bg-primary text-primary-foreground border-primary shadow-xs'
                    : 'bg-surface border-border text-muted hover:text-foreground hover:border-primary/50 dark:hover:border-accent/50'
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
              className="px-3 py-2 rounded-lg border border-border bg-surface text-xs font-medium text-foreground focus:outline-none focus:border-primary dark:focus:border-accent"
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
              className="px-3 py-2 rounded-lg border border-border bg-surface text-xs font-medium text-foreground focus:outline-none focus:border-primary dark:focus:border-accent"
            >
              <option value="all">Todos os Tipos</option>
              <option value="ofensivo">Ofensivo</option>
              <option value="controle">Controle</option>
              <option value="utilitario">Utilitário</option>
            </select>
          </div>
        )}

        {unlockedExpansions.length > 0 &&
          (activeTab === 'legacies' ||
            activeTab === 'equipment' ||
            activeTab === 'universes') && (
            <select
              value={activePackFilter}
              onChange={(e) =>
                setPackFilter(e.target.value as ContentPackId | 'all')
              }
              aria-label="Filtrar por livro ou expansão"
              className="px-3 py-2 rounded-lg border border-border bg-surface text-xs font-medium text-foreground focus:outline-none focus:border-primary dark:focus:border-accent"
            >
              <option value="all">Todos os Conteúdos</option>
              <option value="core">Livro Básico (20:00)</option>
              {EXPANSION_PACKS_META.filter((p) =>
                unlockedExpansions.includes(p.id)
              ).map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.universeCode})
                </option>
              ))}
            </select>
          )}

        {activeTab === 'equipment' && (
          <select
            value={equipCategory}
            onChange={(e) =>
              setEquipCategory(e.target.value as EquipmentCategory | 'all')
            }
            aria-label="Filtrar categoria de equipamento"
            className="px-3 py-2 rounded-lg border border-border bg-surface text-xs font-medium text-foreground focus:outline-none focus:border-primary dark:focus:border-accent"
          >
            <option value="all">Todas as Categorias</option>
            {(
              Object.entries(EQUIPMENT_CATEGORY_LABELS) as Array<
                [EquipmentCategory, string]
              >
            )
              .filter(
                ([key]) =>
                  key !== 'item_lendario' ||
                  unlockedExpansions.includes('sangue-macabro')
              )
              .map(([key, label]) => (
                <option key={key} value={key}>
                  {label}
                </option>
              ))}
          </select>
        )}
      </div>

      {/* Tab 1: Legados (Referência Visual Principal) */}
      {activeTab === 'legacies' &&
        (legacies.length === 0 ? (
          <EmptyCompendiumState label="Legados" />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {legacies.map((legacy) => {
              const packMeta = getExpansionPackMeta(legacy.packId);
              return (
              <article
                key={legacy.id}
                className="skyfall-card rounded-xl p-5 space-y-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-display text-xl font-bold text-accent">
                        {legacy.name}
                      </h2>
                      {packMeta && (
                        <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-accent/15 border border-accent/35 text-accent">
                          {packMeta.shortName} · {packMeta.universeCode}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-muted mt-0.5">
                      Tamanho: {legacy.size} · Deslocamento: {legacy.displacement}m
                    </p>
                  </div>
                  <span className="text-[11px] font-medium px-2.5 py-0.5 rounded bg-surface-elevated border border-border text-muted shrink-0">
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
                    <SkyfallSubheader title="Traços do Legado" />
                    {legacy.traits.map((trait) => (
                      <div
                        key={trait.id}
                        className="text-xs bg-surface-elevated rounded-md p-2.5 border border-border"
                      >
                        <strong className="text-foreground">{trait.name}:</strong>{' '}
                        <span className="text-muted">{trait.summary}</span>
                      </div>
                    ))}
                  </div>
                )}

                <div className="space-y-1.5">
                  <SkyfallSubheader title="Heranças" />
                  <div className="space-y-1.5">
                    {legacy.heritages.map((h) => {
                      const heritagePack = h.packId
                        ? getExpansionPackMeta(h.packId)
                        : undefined;
                      return (
                        <div
                          key={h.id}
                          className="text-xs rounded-md p-2.5 border border-border bg-background/40"
                        >
                          <strong className="text-accent">{h.name}:</strong>{' '}
                          {heritagePack && legacy.packId === 'core' && (
                            <span className="inline-block mr-1.5 text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.2 rounded bg-accent/15 border border-accent/35 text-accent">
                              {heritagePack.shortName}
                            </span>
                          )}
                          <span className="text-muted">{h.description}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {legacy.talents.length > 0 && (
                  <div className="space-y-1.5">
                    <SkyfallSubheader
                      title="Talentos de Legado"
                      count={legacy.talents.length}
                    />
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
              );
            })}
          </div>
        ))}

      {/* Tab 2: Maldições */}
      {tab === 'curses' &&
        (curses.length === 0 ? (
          <EmptyCompendiumState label="Maldições" />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {curses.map((curse) => (
              <article
                key={curse.id}
                className="skyfall-card rounded-xl p-5 space-y-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="font-display text-xl font-bold text-danger">
                      {curse.name}
                    </h2>
                    <p className="text-xs text-muted mt-0.5">
                      Maldição · {curse.traits.length} Traços
                    </p>
                  </div>
                  <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded bg-danger/10 border border-danger/30 text-danger shrink-0">
                    {curse.talents.length} Talentos
                  </span>
                </div>

                {curse.referenceArt && curse.referenceArt.length > 0 && (
                  <ReferenceArtViewer
                    artworks={curse.referenceArt}
                    title={curse.name}
                    subtitle="Referência Visual · Maldição"
                    variant="encyclopedia"
                    accentTone="danger"
                  />
                )}

                <p className="font-book text-[15px] text-foreground/90 leading-relaxed">
                  {curse.summary}
                </p>

                <SkyfallCalloutBox
                  title={`Maldição · ${curse.name}`}
                  tone="crimson"
                  showGlyph={false}
                >
                  <p className="font-book text-[15px] text-crimson-box-foreground/95 leading-relaxed">
                    {curse.curseDrawback}
                  </p>
                </SkyfallCalloutBox>

                {curse.traits.length > 0 && (
                  <div className="space-y-2">
                    <SkyfallSubheader
                      title="Traços da Maldição"
                      tone="danger"
                    />
                    <div className="space-y-1.5">
                      {curse.traits.map((tr) => (
                        <div
                          key={tr.id}
                          className="text-xs rounded-md p-2.5 border border-border border-l-2 border-l-danger/60 bg-surface-elevated space-y-1"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-1.5">
                            <strong className="font-display text-foreground">
                              {tr.name}
                            </strong>
                            <AbilityMetaPills ability={tr} tone="danger" />
                          </div>
                          <p className="text-muted leading-relaxed">{tr.summary}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {curse.talents.length > 0 && (
                  <div className="space-y-2">
                    <SkyfallSubheader
                      title="Talentos de Maldição"
                      count={curse.talents.length}
                      tone="danger"
                    />
                    <div className="space-y-1.5">
                      {curse.talents.map((t) => (
                        <div
                          key={t.id}
                          className="text-xs rounded-md p-2.5 border border-border border-l-2 border-l-accent/65 bg-background/45 leading-relaxed"
                        >
                          <strong className="font-display text-accent">
                            {t.name}:
                          </strong>{' '}
                          <span className="text-muted">{t.description}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </article>
            ))}
          </div>
        ))}

      {/* Tab 3: Antecedentes */}
      {tab === 'backgrounds' &&
        (backgrounds.length === 0 ? (
          <EmptyCompendiumState label="Antecedentes" />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {backgrounds.map((bg) => {
              const skillLabels = bg.skillChoices.options.map(formatSkillOption);
              const languageParts = [
                ...bg.languagesFixed,
                ...(bg.languagesPick > 0
                  ? [`+${bg.languagesPick} à escolha`]
                  : []),
              ];

              return (
                <article
                  key={bg.id}
                  className="skyfall-card rounded-xl p-5 space-y-4 flex flex-col justify-between"
                >
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <h2 className="font-display text-xl font-bold text-primary dark:text-accent">
                            {bg.name}
                          </h2>
                          <p className="text-xs text-muted mt-0.5">
                            Perícias ({bg.skillChoices.pick}):{' '}
                            {skillLabels.join(', ')}
                            {languageParts.length > 0
                              ? ` · Idiomas: ${languageParts.join(', ')}`
                              : ''}
                          </p>
                        </div>
                        <span className="shrink-0 font-display text-[11px] font-bold px-2.5 py-1 rounded-md bg-primary/12 dark:bg-accent/15 border border-primary/30 dark:border-accent/35 text-primary dark:text-accent">
                          T$ {bg.initialCurrencyDice}
                        </span>
                      </div>
                      <DiamondDivider className="opacity-45" />
                    </div>

                    <p className="font-book text-[15px] text-foreground/90 leading-relaxed">
                      {bg.summary}
                    </p>

                    <SkyfallCalloutBox
                      title="Evento Marcante · Catarse"
                      size="sm"
                      showGlyph={false}
                    >
                      <p className="font-book italic text-[15px] text-plum-box-foreground/95 leading-relaxed">
                        {bg.definingEvent}
                      </p>
                    </SkyfallCalloutBox>

                    <div className="space-y-2">
                      <SkyfallSubheader title="Característica do Antecedente" />
                      <div className="rounded-md bg-surface-elevated border border-border border-l-2 border-l-primary/70 dark:border-l-accent/70 p-3 text-xs space-y-1.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-display font-bold text-foreground">
                            {bg.feature.name}
                          </span>
                          <AbilityMetaPills ability={bg.feature} />
                        </div>
                        {bg.feature.trigger && (
                          <p className="text-[11px] text-primary dark:text-accent">
                            <strong>Gatilho:</strong> {bg.feature.trigger}
                          </p>
                        )}
                        <p className="text-muted leading-relaxed">
                          {bg.feature.summary}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-1.5 pt-1">
                    <SkyfallSubheader title="Equipamento Inicial" />
                    <p className="text-xs rounded-md bg-background/45 border border-border px-3 py-2 text-muted leading-relaxed">
                      {bg.initialEquipmentText}
                    </p>
                  </div>
                </article>
              );
            })}
          </div>
        ))}

      {/* Tab 4: Classes */}
      {tab === 'classes' &&
        (classes.length === 0 ? (
          <EmptyCompendiumState label="Classes" />
        ) : (
          <div className="space-y-6">
            {classes.map((cls) => (
              <article
                key={cls.id}
                className="skyfall-card rounded-xl p-5 sm:p-6 space-y-5"
              >
                {/* Cabeçalho editorial de capítulo */}
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="-ml-6 sm:-ml-7">
                      <ShatteredRibbon variant="plum" size="sm">
                        <SkyfallDisplayText text="Classe · Livro Básico 1.0" />
                      </ShatteredRibbon>
                    </div>
                    <ShatteredBadge className="w-12 h-14 text-sm">
                      d{cls.hitDie}
                    </ShatteredBadge>
                  </div>

                  <div className="space-y-1.5">
                    <DiamondDivider className="opacity-65" />
                    <h2 className="text-2xl sm:text-3xl font-extrabold text-primary dark:text-accent py-0.5">
                      <SkyfallDisplayText text={cls.name} />
                    </h2>
                    <DiamondDivider className="opacity-65" />
                  </div>

                  <p className="font-book text-base sm:text-[17px] text-foreground/90 leading-relaxed">
                    {cls.summary}
                  </p>
                </div>

                {/* Pilares numéricos da classe */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {[
                    { label: 'Dado de Vida', value: `d${cls.hitDie}` },
                    { label: 'PV Inicial', value: `${cls.initialHpBase} + CON` },
                    {
                      label: 'PV por Nível',
                      value: `+${cls.hpPerLevelFixed} + CON`,
                    },
                    { label: 'PE por Nível', value: `+${cls.epPerLevel} PE` },
                  ].map((stat) => (
                    <div
                      key={stat.label}
                      className="rounded-lg bg-surface-elevated/90 border border-border px-3 py-2.5 text-center"
                    >
                      <div className="text-[10px] font-display font-bold uppercase tracking-widest text-muted">
                        {stat.label}
                      </div>
                      <div className="font-display text-base sm:text-lg font-extrabold text-primary dark:text-accent mt-0.5">
                        {stat.value}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Proficiências e Equipamentos */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                  <div className="rounded-lg bg-surface-elevated/75 border border-border border-t-2 border-t-primary/55 dark:border-t-accent/55 p-3.5 space-y-1.5">
                    <div className="font-display text-[11px] font-bold uppercase tracking-wider text-primary dark:text-accent">
                      Armas &amp; Armaduras
                    </div>
                    <p className="text-muted leading-relaxed">
                      <strong className="text-foreground">Armaduras:</strong>{' '}
                      {cls.armorProficiencies.join(', ') || 'Nenhuma'}
                    </p>
                    <p className="text-muted leading-relaxed">
                      <strong className="text-foreground">Armas:</strong>{' '}
                      {cls.weaponProficiencies.join(', ') || 'Nenhuma'}
                    </p>
                  </div>

                  <div className="rounded-lg bg-surface-elevated/75 border border-border border-t-2 border-t-primary/55 dark:border-t-accent/55 p-3.5 space-y-1.5">
                    <div className="font-display text-[11px] font-bold uppercase tracking-wider text-primary dark:text-accent">
                      Proteções &amp; Perícias
                    </div>
                    <p className="text-muted leading-relaxed">
                      <strong className="text-foreground">Proteções:</strong>{' '}
                      {cls.protectionProficiencies.fixed.join(', ') || '—'}
                      {cls.protectionProficiencies.chooseCount > 0 &&
                        ` (+${cls.protectionProficiencies.chooseCount} à escolha)`}
                    </p>
                    <p className="text-muted leading-relaxed">
                      <strong className="text-foreground">Aptidões:</strong>{' '}
                      {cls.aptitudesAndLanguagesText}
                    </p>
                  </div>

                  <div className="rounded-lg bg-surface-elevated/75 border border-border border-t-2 border-t-primary/55 dark:border-t-accent/55 p-3.5 space-y-1.5">
                    <div className="font-display text-[11px] font-bold uppercase tracking-wider text-primary dark:text-accent">
                      Moedas &amp; Equipamento
                    </div>
                    <p className="text-muted leading-relaxed">
                      <strong className="text-foreground">Inicial:</strong> T${' '}
                      {cls.initialCurrencyDice}
                    </p>
                    <p className="text-muted leading-relaxed">
                      {cls.initialEquipmentOptions[0]}
                    </p>
                  </div>
                </div>

                {/* Callout editorial de Multiclasse */}
                <SkyfallCalloutBox
                  title={`Multiclasse · 1º Nível de ${cls.name}`}
                  size="sm"
                  showGlyph={false}
                >
                  <p className="font-book text-[15px] text-plum-box-foreground/95 leading-relaxed">
                    {cls.multiclassFirstLevelBenefit}
                  </p>
                </SkyfallCalloutBox>

                {/* Sub-escolhas da Classe (Estilos / Especialização / Tradições) */}
                {cls.subChoices && cls.subChoices.options.length > 0 && (
                  <div className="space-y-2">
                    <SkyfallSubheader
                      title={cls.subChoices.label}
                      count={cls.subChoices.options.length}
                    />
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                      {cls.subChoices.options.map((opt) => (
                        <div
                          key={opt.id}
                          className="text-xs rounded-md p-2.5 border border-border bg-surface-elevated/80 space-y-1"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-1.5">
                            <strong className="font-display text-foreground">
                              {opt.name}
                            </strong>
                            <AbilityMetaPills ability={opt} />
                          </div>
                          <p className="text-muted leading-relaxed">
                            {opt.summary}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Progressão 1-12 */}
                <div className="space-y-2">
                  <SkyfallSubheader title="Progressão por Nível (1º ao 12º)" />
                  <div className="overflow-x-auto rounded-xl border border-border">
                    <div className="bg-plum-box text-plum-box-foreground px-3.5 py-2 space-y-1.5">
                      <div className="flex items-center justify-between text-[11px] font-display font-bold uppercase tracking-widest">
                        <SkyfallDisplayText
                          text={`Tabela de ${cls.name}`}
                          className="text-plum-ribbon"
                        />
                        <span className="text-plum-box-muted">Níveis 1–12</span>
                      </div>
                      <div
                        aria-hidden="true"
                        className="h-[7px] w-full opacity-55 skyfall-diamond-rule-light"
                      />
                    </div>
                    <table className="w-full text-xs border-collapse bg-surface">
                      <thead>
                        <tr className="border-b border-border bg-surface-elevated/85 text-left font-display text-[10px] uppercase tracking-wider text-primary dark:text-accent">
                          <th className="py-2 px-3.5 w-16">Nível</th>
                          <th className="py-2 px-3 w-16">PE</th>
                          <th className="py-2 px-3.5">Habilidades Adquiridas</th>
                        </tr>
                      </thead>
                      <tbody>
                        {cls.progression.map((row) => {
                          const isMilestone = row.level === 2 || row.level === 7;
                          return (
                            <tr
                              key={row.level}
                              className={`border-b border-border/50 last:border-0 transition-colors hover:bg-primary/5 dark:hover:bg-accent/8 ${
                                isMilestone
                                  ? 'bg-primary/[0.06] dark:bg-accent/[0.08]'
                                  : 'even:bg-surface-elevated/30'
                              }`}
                            >
                              <td className="py-2 px-3.5 font-display font-extrabold text-primary dark:text-accent whitespace-nowrap">
                                {row.level}º
                              </td>
                              <td className="py-2 px-3 font-semibold text-muted whitespace-nowrap">
                                {row.epTotal} PE
                              </td>
                              <td className="py-2 px-3.5 text-foreground/90 leading-relaxed">
                                {row.abilities.join(' · ')}
                                {row.maxSpellLayer && (
                                  <span className="ml-2 inline-block text-[10px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded bg-primary/12 dark:bg-accent/15 text-primary dark:text-accent">
                                    Camada {SPELL_LAYER_LABELS[row.maxSpellLayer]}
                                  </span>
                                )}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Talentos da Classe */}
                <div className="space-y-2">
                  <SkyfallSubheader
                    title={`Talentos de ${cls.name}`}
                    count={cls.talents.length}
                  />
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                    {cls.talents.map((t) => (
                      <div
                        key={t.id}
                        className="text-xs rounded-md p-2.5 border border-border border-l-2 border-l-primary/60 dark:border-l-accent/60 bg-background/45 leading-relaxed"
                      >
                        <strong className="font-display text-accent">
                          {t.name}:
                        </strong>{' '}
                        <span className="text-muted">{t.description}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </article>
            ))}
          </div>
        ))}

      {/* Tab 5: Trilhas */}
      {tab === 'paths' &&
        (paths.length === 0 ? (
          <EmptyCompendiumState label="Trilhas" />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {paths.map((path) => {
              const CategoryIcon =
                path.category === 'guerra'
                  ? Swords
                  : path.category === 'mistica'
                    ? Sparkles
                    : Compass;

              return (
                <article
                  key={path.id}
                  className="skyfall-card rounded-xl p-5 space-y-4"
                >
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-3">
                      <h2 className="font-display text-xl font-bold text-primary dark:text-accent">
                        {path.name}
                      </h2>
                      <span className="inline-flex items-center gap-1.5 shrink-0 text-[11px] font-display font-bold uppercase tracking-wider px-2.5 py-1 rounded-md bg-primary/12 dark:bg-accent/15 border border-primary/30 dark:border-accent/35 text-primary dark:text-accent">
                        <CategoryIcon className="w-3 h-3" />
                        {PATH_CATEGORY_LABELS[path.category]}
                      </span>
                    </div>
                    <DiamondDivider className="opacity-45" />
                  </div>

                  <p className="font-book text-[15px] text-foreground/90 leading-relaxed">
                    {path.summary}
                  </p>

                  <div className="space-y-2">
                    <SkyfallSubheader title="Habilidades Iniciais (Nv. 2)" />
                    <div className="space-y-1.5">
                      {path.initialFeatures.map((f) => (
                        <div
                          key={f.id}
                          className="text-xs rounded-md p-3 bg-surface-elevated border border-border border-l-2 border-l-primary/65 dark:border-l-accent/65 space-y-1"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-1.5">
                            <strong className="font-display text-foreground">
                              {f.name}
                            </strong>
                            <AbilityMetaPills ability={f} />
                          </div>
                          <p className="text-muted leading-relaxed">
                            {f.summary}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {path.advancedFeatures.length > 0 && (
                    <SkyfallCalloutBox
                      title="Trilha Avançada · Nível 7"
                      size="sm"
                      showGlyph={false}
                    >
                      <div className="space-y-2">
                        {path.advancedFeatures.map((f) => (
                          <div key={f.id} className="space-y-0.5">
                            <div className="font-display text-xs font-bold text-plum-ribbon">
                              {f.name}
                            </div>
                            <p className="text-xs text-plum-box-foreground/90 leading-relaxed">
                              {f.summary}
                            </p>
                          </div>
                        ))}
                      </div>
                    </SkyfallCalloutBox>
                  )}

                  {path.talents.length > 0 && (
                    <div className="space-y-2">
                      <SkyfallSubheader
                        title="Talentos da Trilha"
                        count={path.talents.length}
                      />
                      <div className="space-y-1.5">
                        {path.talents.map((t) => (
                          <div
                            key={t.id}
                            className="text-xs rounded-md p-2.5 border border-border bg-background/45 leading-relaxed"
                          >
                            <strong className="font-display text-accent">
                              {t.name}:
                            </strong>{' '}
                            <span className="text-muted">{t.description}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        ))}

      {/* Tab 6: Deusas */}
      {tab === 'deities' && (
        <div className="space-y-5">
          {/* Destaque visual: O Tabulário Divino */}
          <section className="skyfall-card rounded-xl p-5 sm:p-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              <div className="lg:col-span-5 xl:col-span-4">
                <ReferenceArtViewer
                  artworks={DEITIES_FEATURED_ART}
                  title="O Tabulário Divino"
                  subtitle="Panteão de Opath · Obra em Destaque"
                  context="encyclopedia"
                  variant="featured"
                />
              </div>
              <div className="lg:col-span-7 xl:col-span-8 space-y-4">
                <div className="space-y-2">
                  <div className="inline-flex items-center gap-1.5 text-[10px] font-display font-bold uppercase tracking-widest px-2.5 py-1 rounded-md bg-accent/15 border border-accent/35 text-primary dark:text-accent">
                    <Crown className="w-3 h-3" />
                    Panteão de Opath
                  </div>
                  <h2 className="text-2xl sm:text-3xl font-extrabold text-primary dark:text-accent">
                    <SkyfallDisplayText text="O Tabulário Divino" />
                  </h2>
                  <DiamondDivider className="opacity-60" />
                </div>

                <p className="font-book text-[15.5px] text-foreground/90 leading-relaxed">
                  As Deusas de Opath são forças vivas que moldam dogmas, ritos e
                  bênçãos por todo o continente. A pintura oficial{' '}
                  <em className="text-foreground">O Tabulário Divino</em>,
                  ilustrada por Emanuelle Fontes, retrata o panteão reunido —
                  clique na obra para ampliar em tela cheia e explore abaixo os
                  dogmas, símbolos sagrados, bênçãos e penitências de cada
                  divindade.
                </p>

                {deities.length > 0 && (
                  <div className="space-y-2 pt-1">
                    <SkyfallSubheader
                      title="Acesso Rápido às Divindades"
                      count={deities.length}
                    />
                    <div className="flex flex-wrap gap-1.5">
                      {deities.map((deity) => (
                        <a
                          key={deity.id}
                          href={`#deity-${deity.id}`}
                          className="inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-md bg-surface-elevated border border-border text-foreground hover:border-accent hover:text-accent transition"
                        >
                          <span
                            aria-hidden="true"
                            className="w-1.5 h-1.5 rotate-45 bg-primary/70 dark:bg-accent/70"
                          />
                          {deity.name}
                        </a>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </section>

          {deities.length === 0 ? (
            <EmptyCompendiumState label="Deusas" />
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {deities.map((deity) => (
                <article
                  key={deity.id}
                  id={`deity-${deity.id}`}
                  className="skyfall-card rounded-xl p-5 space-y-4 flex flex-col justify-between scroll-mt-24"
                >
                <div className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-3">
                      <h2 className="text-xl font-extrabold text-primary dark:text-accent">
                        <SkyfallDisplayText text={deity.name} />
                      </h2>
                      <span className="inline-flex items-center gap-1 shrink-0 text-[10px] font-display font-bold uppercase tracking-widest px-2.5 py-1 rounded-md bg-surface-elevated border border-border text-muted">
                        <Crown className="w-3 h-3 text-primary dark:text-accent" />
                        Panteão
                      </span>
                    </div>
                    <DiamondDivider className="opacity-50" />
                  </div>

                  {/* Símbolo Sagrado e Ritos */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                    <div className="rounded-lg bg-surface-elevated/80 border border-border p-2.5 space-y-0.5">
                      <div className="text-[10px] font-display font-bold uppercase tracking-wider text-primary dark:text-accent">
                        Símbolo Sagrado
                      </div>
                      <p className="font-book text-[14.5px] text-foreground/90 leading-snug">
                        {deity.holySymbol}
                      </p>
                    </div>
                    <div className="rounded-lg bg-surface-elevated/80 border border-border p-2.5 space-y-0.5">
                      <div className="text-[10px] font-display font-bold uppercase tracking-wider text-primary dark:text-accent">
                        Ritos de Devoção
                      </div>
                      <p className="font-book text-[14.5px] text-foreground/90 leading-snug">
                        {deity.rites}
                      </p>
                    </div>
                  </div>

                  {/* Dogmas no bloco ameixa com marcadores ▷ */}
                  <SkyfallCalloutBox
                    title={`Dogmas · ${deity.name}`}
                    size="sm"
                    showGlyph={true}
                  >
                    <ul className="skyfall-triangle-list space-y-1.5 font-book italic text-[15px] text-plum-box-foreground/95">
                      {deity.dogmas.map((d) => (
                        <li key={d}>{d}</li>
                      ))}
                    </ul>
                  </SkyfallCalloutBox>

                  {/* Bênçãos */}
                  <div className="space-y-2">
                    <SkyfallSubheader
                      title="Bênçãos Concedidas"
                      count={deity.blessings.length}
                    />
                    <div className="flex flex-wrap gap-1.5">
                      {deity.blessings.map((b) => (
                        <span
                          key={b}
                          className="inline-flex items-center gap-1.5 text-[11px] font-medium px-2.5 py-1 rounded-md bg-surface-elevated border border-border text-foreground"
                        >
                          <span
                            aria-hidden="true"
                            className="w-1.5 h-1.5 rotate-45 bg-primary/70 dark:bg-accent/70"
                          />
                          {b}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Canalizar Divindade */}
                  <div className="space-y-1.5">
                    <SkyfallSubheader title="Canalizar Divindade" />
                    <div className="rounded-md bg-surface-elevated border border-primary/30 dark:border-accent/30 border-l-3 border-l-primary dark:border-l-accent p-3 text-xs text-foreground/90 leading-relaxed">
                      {deity.channelDivinity}
                    </div>
                  </div>
                </div>

                {/* Penitência */}
                <div className="pt-2.5 border-t border-border/70">
                  <p className="font-book italic text-[14.5px] text-muted leading-relaxed">
                    <strong className="not-italic font-display text-[10px] uppercase tracking-wider text-primary dark:text-accent mr-1.5">
                      Penitência:
                    </strong>
                    {deity.atonement}
                  </p>
                </div>
              </article>
            ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 7: Magias */}
      {tab === 'spells' && (
        <div className="space-y-4">
          <div className="flex items-center gap-3 text-xs text-muted">
            <span className="font-display font-bold uppercase tracking-wider text-primary dark:text-accent">
              Grimório · {spells.length} de {counts.spells} magias
            </span>
            <span className="h-px flex-1 bg-gradient-to-r from-border to-transparent" />
          </div>

          {spells.length === 0 ? (
            <EmptyCompendiumState label="Magias" />
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {spells.map((spell) => (
                <article
                  key={spell.id}
                  className="skyfall-card rounded-xl p-4 sm:p-5 space-y-3 flex flex-col justify-between"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0 space-y-1">
                        <h2 className="font-display text-lg font-bold text-primary dark:text-accent leading-snug">
                          {spell.name}
                        </h2>
                        <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                          <span className="font-display font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-primary/12 dark:bg-accent/15 text-primary dark:text-accent border border-primary/25 dark:border-accent/30">
                            {SPELL_LAYER_LABELS[spell.layer]}
                          </span>
                          <span className="text-muted">
                            {SPELL_TYPE_LABELS[spell.type]} ·{' '}
                            {EXECUTION_LABELS[spell.execution]}
                          </span>
                        </div>
                      </div>
                      <ShatteredBadge className="w-11 h-12 text-[11px]">
                        {spell.epCost} PE
                      </ShatteredBadge>
                    </div>

                    <DiamondDivider className="opacity-45" />

                    {/* Ficha técnica da magia */}
                    <div className="grid grid-cols-2 gap-x-3 gap-y-1.5 rounded-lg bg-surface-elevated/75 border border-border px-3 py-2 text-[11px] text-muted">
                      <span>
                        <strong className="font-display text-[10px] uppercase tracking-wider text-primary dark:text-accent mr-1">
                          Alcance:
                        </strong>
                        <span className="text-foreground/90">{spell.range}</span>
                      </span>
                      <span>
                        <strong className="font-display text-[10px] uppercase tracking-wider text-primary dark:text-accent mr-1">
                          Duração:
                        </strong>
                        <span className="text-foreground/90">
                          {spell.duration}
                        </span>
                      </span>
                      {spell.target && (
                        <span>
                          <strong className="font-display text-[10px] uppercase tracking-wider text-primary dark:text-accent mr-1">
                            Alvo:
                          </strong>
                          <span className="text-foreground/90">
                            {spell.target}
                          </span>
                        </span>
                      )}
                      <span>
                        <strong className="font-display text-[10px] uppercase tracking-wider text-primary dark:text-accent mr-1">
                          Comp.:
                        </strong>
                        <span className="text-foreground/90">
                          {spell.components}
                        </span>
                      </span>
                    </div>

                    <p className="font-book text-[15px] text-foreground/95 whitespace-pre-line leading-relaxed">
                      {spell.description}
                    </p>

                    {spell.modifications && spell.modifications.length > 0 && (
                      <div className="space-y-1.5 pt-1">
                        <SkyfallSubheader title="Modificações" />
                        <div className="space-y-1.5">
                          {spell.modifications.map((mod, idx) => (
                            <div
                              key={idx}
                              className="text-xs rounded-md bg-surface-elevated border border-border border-l-2 border-l-primary/70 dark:border-l-accent/70 px-2.5 py-2 leading-relaxed"
                            >
                              <span className="inline-flex items-center gap-1 mr-1.5 font-display text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-primary/14 dark:bg-accent/18 text-primary dark:text-accent">
                                {mod.costLabel} · {mod.kind}
                              </span>
                              <span className="text-foreground/90">
                                {mod.text}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {spell.descriptors.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-2 border-t border-border/60">
                      {spell.descriptors.map((desc) => (
                        <span
                          key={desc}
                          className="text-[10px] font-display font-semibold uppercase tracking-wider px-2 py-0.5 rounded bg-background/60 border border-border text-muted"
                        >
                          {desc}
                        </span>
                      ))}
                    </div>
                  )}
                </article>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 8: Equipamentos */}
      {activeTab === 'equipment' && (
        <div className="space-y-4">
          {specialMaterials.length > 0 &&
            (equipCategory === 'all' || equipCategory === 'item_lendario') &&
            (activePackFilter === 'all' ||
              activePackFilter === 'sangue-macabro') && (
              <div className="grid grid-cols-1 gap-3">
                {specialMaterials.map((mat) => (
                  <div
                    key={mat.id}
                    className="skyfall-card rounded-xl p-4 border-l-4 border-l-danger/80 space-y-2"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="font-display text-base font-bold text-foreground">
                        Material Especial · {mat.name}
                      </h3>
                      <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-accent/15 border border-accent/35 text-accent">
                        {getExpansionPackMeta(mat.packId)?.shortName ?? mat.packId}
                      </span>
                    </div>
                    <p className="font-book text-sm text-muted leading-relaxed">
                      {mat.summary}
                    </p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
                      <div className="rounded-md bg-surface-elevated border border-border p-2.5">
                        <strong className="text-accent">Armas:</strong>{' '}
                        <span className="text-foreground/90">
                          {mat.weaponEffect}
                        </span>
                      </div>
                      <div className="rounded-md bg-surface-elevated border border-border p-2.5">
                        <strong className="text-accent">
                          Armaduras & Escudos:
                        </strong>{' '}
                        <span className="text-foreground/90">
                          {mat.armorShieldEffect}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

          {equipment.length === 0 ? (
            <EmptyCompendiumState label="Equipamentos" />
          ) : (
            <div className="skyfall-card rounded-xl overflow-hidden">
              {/* Cabeçalho editorial da tabela */}
              <div className="bg-plum-box text-plum-box-foreground px-4 sm:px-5 py-3 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <Backpack className="w-4 h-4 text-plum-ribbon" />
                    <SkyfallDisplayText
                      text={
                        equipCategory === 'all'
                          ? 'Arsenal & Equipamentos'
                          : EQUIPMENT_CATEGORY_LABELS[equipCategory]
                      }
                      className="text-sm font-extrabold text-plum-ribbon"
                    />
                  </div>
                  <span className="text-[11px] font-display font-bold uppercase tracking-wider px-2.5 py-0.5 rounded bg-white/10 border border-plum-ribbon/30 text-plum-box-foreground">
                    {equipment.length} de {counts.equipment} itens
                  </span>
                </div>
                <div
                  aria-hidden="true"
                  className="h-[7px] w-full opacity-55 skyfall-diamond-rule-light"
                />
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-xs border-collapse bg-surface">
                  <thead>
                    <tr className="border-b border-border text-left font-display text-[10px] uppercase tracking-wider text-primary dark:text-accent bg-surface-elevated/90">
                      <th className="py-2.5 px-4">Item</th>
                      <th className="py-2.5 px-3">Categoria</th>
                      <th className="py-2.5 px-3">Preço / Frag.</th>
                      <th className="py-2.5 px-3">Vol.</th>
                      <th className="py-2.5 px-3">Dano / RD / Cargas</th>
                      <th className="py-2.5 px-4">Descritores</th>
                    </tr>
                  </thead>
                  <tbody>
                    {equipment.map((item) => {
                      const itemPack = getExpansionPackMeta(item.packId);
                      return (
                        <tr
                          key={item.id}
                          className="border-b border-border/50 last:border-0 even:bg-surface-elevated/30 hover:bg-primary/5 dark:hover:bg-accent/8 transition-colors"
                        >
                          <td className="py-2.5 px-4">
                            <div className="flex items-start gap-3">
                              {item.imageUrl && (
                                <img
                                  src={item.imageUrl}
                                  alt={item.name}
                                  className="w-12 h-12 rounded-lg object-contain bg-surface-elevated/70 border border-border p-1 shrink-0"
                                />
                              )}
                              <div className="min-w-0">
                                <div className="font-display font-bold text-[13px] text-foreground flex flex-wrap items-center gap-1.5">
                                  <span>{item.name}</span>
                                  {itemPack && (
                                    <span className="text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.2 rounded bg-accent/15 border border-accent/35 text-accent">
                                      {itemPack.shortName}
                                    </span>
                                  )}
                                </div>
                                {item.description && (
                                  <div className="font-book text-[13.5px] text-muted leading-snug mt-0.5">
                                    {item.description}
                                  </div>
                                )}
                              </div>
                            </div>
                          </td>
                          <td className="py-2.5 px-3 whitespace-nowrap">
                            <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded bg-surface-elevated border border-border text-muted">
                              {EQUIPMENT_CATEGORY_LABELS[item.category]}
                            </span>
                          </td>
                          <td className="py-2.5 px-3 font-display font-bold text-primary dark:text-accent whitespace-nowrap">
                            {item.category === 'item_lendario' &&
                            item.arcaneFragments !== undefined ? (
                              <span>{item.arcaneFragments} frag. arcanos</span>
                            ) : (
                              <span>T$ {item.priceTrocados}</span>
                            )}
                          </td>
                          <td className="py-2.5 px-3 text-muted font-medium">
                            {item.volume}
                          </td>
                          <td className="py-2.5 px-3 whitespace-nowrap">
                            <div className="flex flex-col gap-1">
                              {item.damage ? (
                                <span className="inline-flex items-center px-2 py-0.5 rounded bg-primary/10 dark:bg-accent/14 border border-primary/25 dark:border-accent/30 font-semibold text-foreground w-fit">
                                  {item.damage}
                                  {item.damageType ? ` (${item.damageType})` : ''}
                                  {item.range ? ` · ${item.range}` : ''}
                                </span>
                              ) : item.damageReduction !== undefined ? (
                                <span className="inline-flex items-center px-2 py-0.5 rounded bg-surface-elevated border border-border font-display font-bold text-primary dark:text-accent w-fit">
                                  RD {item.damageReduction}
                                </span>
                              ) : !item.chargesLabel ? (
                                <span className="text-muted">—</span>
                              ) : null}
                              {item.chargesLabel && (
                                <span className="text-[10px] text-muted font-medium">
                                  {item.chargesLabel}
                                </span>
                              )}
                            </div>
                          </td>
                          <td className="py-2.5 px-4">
                            <div className="flex flex-wrap gap-1">
                              {item.descriptors.map((d) => (
                                <span
                                  key={d}
                                  className="text-[10px] font-display uppercase tracking-wider px-1.5 py-0.5 rounded bg-background/60 border border-border text-muted"
                                >
                                  {d}
                                </span>
                              ))}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Tab 9: Condições */}
      {activeTab === 'conditions' &&
        (conditions.length === 0 ? (
          <EmptyCompendiumState label="Condições" />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {conditions.map((cond) => (
              <article
                key={cond.id}
                className="skyfall-card rounded-xl border-t-2 border-t-primary/70 dark:border-t-accent/70 p-4 space-y-2.5"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        aria-hidden="true"
                        className="w-2 h-2 rotate-45 border border-primary dark:border-accent shrink-0"
                      />
                      <h2 className="font-display text-base font-bold text-primary dark:text-accent truncate">
                        {cond.name}
                      </h2>
                    </div>
                    <AlertTriangle className="w-3.5 h-3.5 text-ornament shrink-0" />
                  </div>
                  <DiamondDivider className="opacity-35" />
                </div>
                <p className="font-book text-[15px] text-foreground/90 leading-relaxed">
                  {cond.description}
                </p>
              </article>
            ))}
          </div>
        ))}

      {/* Tab 10: Universos Alternativos (apenas quando há expansão desbloqueada) */}
      {activeTab === 'universes' &&
        (universes.length === 0 ? (
          <EmptyCompendiumState label="Universos" />
        ) : (
          <div className="space-y-4">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {universes.map((univ) => {
                const packMeta = getExpansionPackMeta(univ.packId);
                return (
                  <article
                    key={univ.id}
                    className="skyfall-card rounded-xl p-5 space-y-4 flex flex-col justify-between"
                  >
                    <div className="space-y-3">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <h2 className="font-display text-xl font-bold text-accent">
                              {univ.name}
                            </h2>
                            <span className="text-xs font-display font-bold px-2 py-0.5 rounded bg-primary/15 border border-primary/40 text-primary dark:text-accent">
                              {univ.code}
                            </span>
                          </div>
                          <p className="text-xs text-muted mt-1 italic">
                            {univ.tagline}
                          </p>
                        </div>
                        <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-surface-elevated border border-border text-muted shrink-0">
                          {packMeta ? 'Expansão' : 'Canônico'}
                        </span>
                      </div>

                      <DiamondDivider className="opacity-45" />

                      <div className="space-y-2.5 font-book text-[15px] text-foreground/90 leading-relaxed">
                        {univ.paragraphs.map((paragraph, idx) => (
                          <p key={idx}>{paragraph}</p>
                        ))}
                      </div>
                    </div>

                    {univ.highlights.length > 0 && (
                      <div className="space-y-1.5 pt-2 border-t border-border/60">
                        <SkyfallSubheader title="Conteúdo deste Universo" />
                        <ul className="space-y-1 text-xs text-foreground/90 list-disc pl-4">
                          {univ.highlights.map((item) => (
                            <li key={item}>{item}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          </div>
        ))}
    </div>
  );
}
