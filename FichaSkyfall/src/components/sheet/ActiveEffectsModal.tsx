import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Check,
  Plus,
  Search,
  Sparkles,
  Trash2,
  X,
  Zap,
} from 'lucide-react';
import type {
  ActiveEffectBonus,
  ActiveEffectSourceKind,
  AttributeKey,
  CustomEffectEnhancement,
  CustomEffectTemplate,
  DamageType,
  SkillId,
  SkyfallSheet,
} from '@/types';
import { ATTRIBUTE_KEYS } from '@/types';
import {
  buildEffectSpecFromCustomTemplate,
  computeEffectiveActivationCost,
  CORE_SKILLS,
  createSimpleCustomBonus,
  DAMAGE_TYPES_LIST,
  findActiveEffectBySourceId,
  formatActiveEffectBonus,
  getAvailableEp,
  hasUnlockedEnhancements,
  listCharacterActivatableEffects,
  summarizeActiveEffectBadges,
  type CatalogActiveEffectSpec,
} from '@/data';
import { SkyfallDisplayText } from '@/components/ui/SkyfallOrnaments';

type ModalTab = 'active' | 'add' | 'custom';

interface Props {
  sheet: SkyfallSheet;
  initialTab?: ModalTab;
  onActivateSpec: (
    spec: CatalogActiveEffectSpec,
    options?: { spendEp?: boolean }
  ) => { ok: boolean; error?: string; pendingSelection?: boolean };
  onDeactivateEffect: (idOrSourceId: string) => void;
  onClearAllEffects: () => void;
  onSaveCustomEffects: (
    nextTemplates: CustomEffectTemplate[],
    activateTemplate?: CustomEffectTemplate,
    spendEp?: boolean
  ) => { ok: boolean; error?: string };
  onClose: () => void;
}

const SOURCE_KIND_LABELS: Record<ActiveEffectSourceKind, string> = {
  ability: 'Habilidade',
  talent: 'Talento',
  spell: 'Magia',
  custom: 'Meu Efeito',
};

const CUSTOM_TARGET_OPTIONS = [
  { value: 'Displacement', label: 'Deslocamento (m)' },
  { value: 'AllProtections', label: 'Todas as Proteções' },
  { value: 'PhysicalProtections', label: 'Proteções Físicas (FOR/DES/CON)' },
  { value: 'MentalProtections', label: 'Proteções Mentais (INT/SAB/CAR)' },
  { value: 'Protection', label: 'Proteção Específica' },
  { value: 'DamageReduction', label: 'Redução de Dano (RD)' },
  { value: 'WeaponAttack', label: 'Ataque com Armas' },
  { value: 'WeaponDamage', label: 'Dano com Armas' },
  { value: 'SpellAttack', label: 'Ataque Mágico' },
  { value: 'Initiative', label: 'Iniciativa' },
  { value: 'Attribute', label: 'Atributo' },
  { value: 'Skill', label: 'Perícia Específica' },
  { value: 'HP', label: 'PV Máximos' },
  { value: 'EP', label: 'PE Máximos' },
  { value: 'MaxVolume', label: 'Volume Máximo' },
  { value: 'DamageResistance', label: 'Resistência a Dano' },
  { value: 'DamageImmunity', label: 'Imunidade a Dano' },
] as const;

export function ActiveEffectsModal({
  sheet,
  initialTab = 'active',
  onActivateSpec,
  onDeactivateEffect,
  onClearAllEffects,
  onSaveCustomEffects,
  onClose,
}: Props) {
  const [tab, setTab] = useState<ModalTab>(initialTab);
  const [search, setSearch] = useState('');
  const [spendEpOnAdd, setSpendEpOnAdd] = useState(true);
  const [feedbackError, setFeedbackError] = useState<string | null>(null);
  const [feedbackSuccess, setFeedbackSuccess] = useState<string | null>(null);

  // Estado do formulário "Meus Efeitos"
  const [customName, setCustomName] = useState('');
  const [customDuration, setCustomDuration] = useState('Uma cena');
  const [customEpCost, setCustomEpCost] = useState(0);
  const [customDescription, setCustomDescription] = useState('');
  const [customBonuses, setCustomBonuses] = useState<ActiveEffectBonus[]>([]);
  const [customEnhancements, setCustomEnhancements] = useState<
    CustomEffectEnhancement[]
  >([]);
  const [showEnhancementDraft, setShowEnhancementDraft] = useState(false);
  const [enhLabel, setEnhLabel] = useState('');
  const [enhExtraEp, setEnhExtraEp] = useState(1);
  const [enhValue, setEnhValue] = useState('6');

  // Campos do construtor de modificador atual
  const [draftTargetKind, setDraftTargetKind] = useState<string>('Displacement');
  const [draftValue, setDraftValue] = useState<string>('3');
  const [draftAttr, setDraftAttr] = useState<AttributeKey>('DES');
  const [draftSkill, setDraftSkill] = useState<SkillId>('preparo_fisico');
  const [draftDamageType, setDraftDamageType] = useState<DamageType>('Ígneo');

  const activeEffects = sheet.session.activeEffects ?? [];
  const customEffects = sheet.customEffects ?? [];
  const availableEp = getAvailableEp(sheet);

  const catalogGroups = useMemo(
    () => listCharacterActivatableEffects(sheet),
    [sheet]
  );

  const normalizedSearch = search.trim().toLowerCase();
  const filterSpec = (spec: CatalogActiveEffectSpec) => {
    if (!normalizedSearch) return true;
    return (
      spec.name.toLowerCase().includes(normalizedSearch) ||
      spec.description.toLowerCase().includes(normalizedSearch) ||
      (spec.sourceLabel ?? '').toLowerCase().includes(normalizedSearch)
    );
  };

  const filteredAbilities = catalogGroups.abilitiesAndTalents.filter(filterSpec);
  const filteredSpells = catalogGroups.knownSpells.filter(filterSpec);
  const filteredAlly = catalogGroups.allyPresets.filter(filterSpec);

  const handleToggleSpec = (spec: CatalogActiveEffectSpec, spendEp: boolean) => {
    setFeedbackError(null);
    setFeedbackSuccess(null);

    const existing = findActiveEffectBySourceId(sheet, spec.sourceId);
    if (existing) {
      onDeactivateEffect(existing.id);
      setFeedbackSuccess(`"${spec.name}" desativado.`);
      return;
    }

    const res = onActivateSpec(spec, { spendEp });
    if (!res.ok) {
      setFeedbackError(res.error ?? 'Não foi possível ativar o efeito.');
      return;
    }
    if (res.pendingSelection) {
      return;
    }

    const cost = spendEp ? computeEffectiveActivationCost(sheet, spec) : 0;
    setFeedbackSuccess(
      cost > 0
        ? `"${spec.name}" ativado (-${cost} PE).`
        : `"${spec.name}" ativado na ficha.`
    );
  };

  const isDamageToggleTarget =
    draftTargetKind === 'DamageResistance' || draftTargetKind === 'DamageImmunity';

  const handleAddModifierToDraft = () => {
    const parsed = Number.parseFloat(draftValue.replace(',', '.'));
    const numericVal = isDamageToggleTarget ? 1 : Number.isFinite(parsed) ? parsed : 0;
    if (!isDamageToggleTarget && numericVal === 0) return;

    const bonus = createSimpleCustomBonus(draftTargetKind, numericVal, {
      attribute: draftAttr,
      skillId: draftSkill,
      damageType: draftDamageType,
    });
    setCustomBonuses((prev) => [...prev, bonus]);
  };

  const handleAddEnhancementToDraft = () => {
    const parsed = Number.parseFloat(enhValue.replace(',', '.'));
    const numericVal = isDamageToggleTarget ? 1 : Number.isFinite(parsed) ? parsed : 0;
    const bonus =
      !isDamageToggleTarget && numericVal === 0
        ? undefined
        : createSimpleCustomBonus(draftTargetKind, numericVal, {
            attribute: draftAttr,
            skillId: draftSkill,
            damageType: draftDamageType,
          });
    const label =
      enhLabel.trim() ||
      (bonus ? formatActiveEffectBonus(bonus) : `Aumento (+${enhExtraEp} PE)`);
    setCustomEnhancements((prev) => [
      ...prev,
      {
        id: crypto.randomUUID(),
        label,
        extraEpCost: Math.max(0, enhExtraEp),
        bonuses: bonus ? [bonus] : [],
      },
    ]);
    setEnhLabel('');
  };

  const handleCreateCustomEffect = (activateImmediately: boolean) => {
    setFeedbackError(null);
    setFeedbackSuccess(null);

    const trimmedName = customName.trim();
    if (!trimmedName) {
      setFeedbackError('Informe um nome para o efeito personalizado.');
      return;
    }

    // Se o usuário preencheu o campo de modificador mas esqueceu de clicar em "+ Modificador", inclui automaticamente
    let finalBonuses = [...customBonuses];
    if (finalBonuses.length === 0) {
      const parsed = Number.parseFloat(draftValue.replace(',', '.'));
      if (isDamageToggleTarget) {
        finalBonuses = [
          createSimpleCustomBonus(draftTargetKind, 1, {
            attribute: draftAttr,
            skillId: draftSkill,
            damageType: draftDamageType,
          }),
        ];
      } else if (Number.isFinite(parsed) && parsed !== 0) {
        finalBonuses = [
          createSimpleCustomBonus(draftTargetKind, parsed, {
            attribute: draftAttr,
            skillId: draftSkill,
            damageType: draftDamageType,
          }),
        ];
      }
    }

    const template: CustomEffectTemplate = {
      id: crypto.randomUUID(),
      name: trimmedName,
      description: customDescription.trim() || undefined,
      duration: customDuration.trim() || undefined,
      epCost: Math.max(0, customEpCost),
      bonuses: finalBonuses,
      enhancements: customEnhancements.length > 0 ? customEnhancements : undefined,
    };

    const nextTemplates = [...customEffects, template];
    const res = onSaveCustomEffects(
      nextTemplates,
      activateImmediately ? template : undefined,
      true
    );

    if (!res.ok) {
      setFeedbackError(res.error ?? 'Não foi possível ativar o efeito personalizado.');
      return;
    }

    setCustomName('');
    setCustomDescription('');
    setCustomEpCost(0);
    setCustomBonuses([]);
    setCustomEnhancements([]);
    setShowEnhancementDraft(false);
    setFeedbackSuccess(
      activateImmediately
        ? `Efeito "${template.name}" criado e ativado na ficha!`
        : `Efeito "${template.name}" salvo em Meus Efeitos.`
    );
  };

  const handleDeleteCustomTemplate = (id: string) => {
    const nextTemplates = customEffects.filter((t) => t.id !== id);
    onSaveCustomEffects(nextTemplates);
  };

  const renderSpecRow = (spec: CatalogActiveEffectSpec, defaultSpendEp: boolean) => {
    const active = findActiveEffectBySourceId(sheet, spec.sourceId);
    const effectiveCost = defaultSpendEp
      ? computeEffectiveActivationCost(sheet, spec)
      : 0;
    const lacksEp = !active && defaultSpendEp && effectiveCost > availableEp;
    const badges = summarizeActiveEffectBadges(spec);
    const upgradeable = hasUnlockedEnhancements(sheet, spec);

    return (
      <div
        key={`${spec.sourceKind}-${spec.sourceId}`}
        className={`rounded-lg border p-3 transition flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
          active
            ? 'border-danger/60 bg-danger/5 dark:bg-danger/10'
            : 'border-border bg-surface-elevated/60 hover:border-primary/40 dark:hover:border-accent/40'
        }`}
      >
        <div className="space-y-1 min-w-0">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="font-display font-bold text-sm text-foreground">
              {spec.name}
            </span>
            {upgradeable && (
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-500/30 font-bold">
                Aprimorável
              </span>
            )}
            {spec.sourceLabel && (
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-surface border border-border text-muted font-semibold">
                {spec.sourceLabel}
              </span>
            )}
            {spec.duration && (
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-surface border border-border text-muted">
                {spec.duration}
              </span>
            )}
            {spec.epCost > 0 && (
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-primary/15 text-primary dark:text-accent font-bold">
                {effectiveCost > spec.epCost
                  ? `${effectiveCost} PE (${spec.epCost} + ${effectiveCost - spec.epCost} armadura)`
                  : `${spec.epCost} PE`}
              </span>
            )}
          </div>

          {badges.length > 0 && (
            <div className="flex flex-wrap gap-1 pt-0.5">
              {badges.map((b) => (
                <span
                  key={b}
                  className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-600/12 text-emerald-800 dark:text-emerald-300 border border-emerald-600/25"
                >
                  {b}
                </span>
              ))}
            </div>
          )}

          {spec.description && (
            <p className="text-xs text-muted line-clamp-2">{spec.description}</p>
          )}
        </div>

        <button
          type="button"
          disabled={lacksEp}
          onClick={() => handleToggleSpec(spec, defaultSpendEp)}
          title={
            lacksEp
              ? `PE insuficiente (precisa de ${effectiveCost} PE; disponível: ${availableEp} PE)`
              : active
                ? 'Clique para desativar este efeito'
                : 'Ativar efeito na ficha'
          }
          className={`inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-bold shrink-0 transition cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
            active
              ? 'bg-danger text-white hover:brightness-110'
              : 'bg-primary text-primary-foreground hover:brightness-110'
          }`}
        >
          {active ? (
            <>
              <X className="w-3.5 h-3.5" /> Desativar
            </>
          ) : (
            <>
              <Sparkles className="w-3.5 h-3.5" />
              {spec.instantOnly
                ? effectiveCost > 0
                  ? `Usar (${effectiveCost} PE)`
                  : 'Usar'
                : effectiveCost > 0
                  ? `Ativar (${effectiveCost} PE)`
                  : 'Ativar'}
            </>
          )}
        </button>
      </div>
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-3 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="active-effects-modal-title"
    >
      <div className="w-full max-w-2xl rounded-xl border border-border bg-surface shadow-2xl overflow-hidden flex flex-col max-h-[88vh]">
        {/* Cabeçalho inspirado no modal ✨ EFEITOS ATIVOS */}
        <header className="px-5 pt-5 pb-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Sparkles className="w-5 h-5 text-amber-500 shrink-0" />
            <h2
              id="active-effects-modal-title"
              className="text-lg sm:text-xl font-extrabold text-foreground"
            >
              <SkyfallDisplayText text="Efeitos Ativos" />
            </h2>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-xs font-semibold px-2.5 py-1 rounded-md bg-surface-elevated border border-border text-muted tabular-nums">
              PE: <strong className="text-primary dark:text-accent">{sheet.session.currentEp}</strong>
              /{sheet.computed.maxEp}
              {sheet.session.tempEp > 0 && (
                <span className="text-amber-600 dark:text-amber-300">
                  {' '}
                  (+{sheet.session.tempEp})
                </span>
              )}
            </span>
            <button
              type="button"
              onClick={onClose}
              aria-label="Fechar modal de efeitos ativos"
              className="p-1 text-muted hover:text-foreground cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </header>

        {/* Abas: Ativos | Adicionar | Meus Efeitos */}
        <div
          role="tablist"
          aria-label="Seções de Efeitos Ativos"
          className="grid grid-cols-3 border-b border-border px-2"
        >
          {(
            [
              ['active', activeEffects.length > 0 ? `Ativos (${activeEffects.length})` : 'Ativos'],
              ['add', 'Adicionar'],
              ['custom', customEffects.length > 0 ? `Meus Efeitos (${customEffects.length})` : 'Meus Efeitos'],
            ] as const
          ).map(([key, label]) => {
            const isSelected = tab === key;
            return (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => {
                  setTab(key);
                  setFeedbackError(null);
                  setFeedbackSuccess(null);
                }}
                className={`py-2.5 px-2 text-xs sm:text-sm font-semibold border-b-2 transition cursor-pointer ${
                  isSelected
                    ? 'border-danger text-danger'
                    : 'border-transparent text-muted hover:text-foreground'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>

        {/* Mensagens de feedback */}
        {(feedbackError || feedbackSuccess) && (
          <div className="px-5 pt-3">
            {feedbackError && (
              <div className="rounded-md skyfall-alert-danger px-3 py-2 text-xs flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>{feedbackError}</span>
              </div>
            )}
            {feedbackSuccess && !feedbackError && (
              <div className="rounded-md skyfall-alert-success px-3 py-2 text-xs flex items-center gap-2">
                <Check className="w-4 h-4 shrink-0" />
                <span>{feedbackSuccess}</span>
              </div>
            )}
          </div>
        )}

        {/* Conteúdo das Abas */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {/* ABA 1: ATIVOS */}
          {tab === 'active' && (
            <>
              {activeEffects.length === 0 ? (
                <div className="py-6 text-sm text-muted leading-relaxed space-y-3">
                  <p>
                    Nenhum efeito ativo. Use a aba{' '}
                    <button
                      type="button"
                      onClick={() => setTab('add')}
                      className="font-bold text-foreground hover:text-danger underline-offset-2 hover:underline cursor-pointer"
                    >
                      Adicionar
                    </button>{' '}
                    para aplicar um efeito de habilidade ou magia manualmente, ou use o botão{' '}
                    <Sparkles className="w-3.5 h-3.5 inline text-amber-500 -mt-0.5" /> ao lado
                    de uma habilidade. Para um bônus ou penalidade rápida, crie um efeito seu na
                    aba{' '}
                    <button
                      type="button"
                      onClick={() => setTab('custom')}
                      className="font-bold text-foreground hover:text-danger underline-offset-2 hover:underline cursor-pointer"
                    >
                      Meus Efeitos
                    </button>
                    .
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-muted">
                      {activeEffects.length}{' '}
                      {activeEffects.length === 1
                        ? 'efeito ativo modificando a ficha'
                        : 'efeitos ativos modificando a ficha'}
                    </span>
                    {activeEffects.length >= 2 && (
                      <button
                        type="button"
                        onClick={onClearAllEffects}
                        className="text-xs font-semibold text-danger hover:underline cursor-pointer"
                      >
                        Desativar todos
                      </button>
                    )}
                  </div>

                  {activeEffects.map((effect) => {
                    const badges = summarizeActiveEffectBadges(effect);
                    return (
                      <div
                        key={effect.id}
                        className="rounded-lg border border-danger/45 bg-surface-elevated/70 p-3.5 flex flex-col sm:flex-row sm:items-start justify-between gap-3"
                      >
                        <div className="space-y-1.5 min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <Sparkles className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                            <h3 className="font-display font-bold text-sm text-foreground">
                              {effect.name}
                            </h3>
                            <span className="text-[10px] px-1.5 py-0.5 rounded bg-surface border border-border text-muted font-semibold">
                              {SOURCE_KIND_LABELS[effect.sourceKind]}
                            </span>
                            {effect.duration && (
                              <span className="text-[10px] px-1.5 py-0.5 rounded bg-surface border border-border text-muted">
                                {effect.duration}
                              </span>
                            )}
                            {typeof effect.epCostPaid === 'number' && effect.epCostPaid > 0 && (
                              <span className="text-[10px] px-1.5 py-0.5 rounded bg-primary/15 text-primary dark:text-accent font-bold">
                                {effect.epCostPaid} PE gastos
                              </span>
                            )}
                          </div>

                          {badges.length > 0 && (
                            <div className="flex flex-wrap gap-1.5">
                              {badges.map((b) => (
                                <span
                                  key={b}
                                  className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-600/15 text-emerald-800 dark:text-emerald-300 border border-emerald-600/30"
                                >
                                  {b}
                                </span>
                              ))}
                            </div>
                          )}

                          {effect.description && (
                            <p className="text-xs text-muted">{effect.description}</p>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={() => onDeactivateEffect(effect.id)}
                          className="inline-flex items-center justify-center gap-1 px-3 py-1.5 rounded-md border border-danger/50 bg-danger/10 text-danger hover:bg-danger hover:text-white text-xs font-bold shrink-0 transition cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" /> Desativar
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          )}

          {/* ABA 2: ADICIONAR */}
          {tab === 'add' && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-muted absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Buscar habilidade, talento ou magia..."
                    className="w-full rounded-md border border-border bg-surface-elevated pl-9 pr-3 py-2 text-xs focus:outline-none focus:border-primary dark:focus:border-accent"
                  />
                </div>
                <label className="inline-flex items-center gap-2 text-xs font-medium text-muted cursor-pointer shrink-0">
                  <input
                    type="checkbox"
                    checked={spendEpOnAdd}
                    onChange={(e) => setSpendEpOnAdd(e.target.checked)}
                    className="accent-primary"
                  />
                  <span>Gastar PE ao ativar</span>
                </label>
              </div>

              {filteredAbilities.length > 0 && (
                <section className="space-y-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-primary dark:text-accent">
                    Habilidades & Talentos do Personagem ({filteredAbilities.length})
                  </h3>
                  <div className="space-y-2">
                    {filteredAbilities.map((spec) => renderSpecRow(spec, spendEpOnAdd))}
                  </div>
                </section>
              )}

              {filteredSpells.length > 0 && (
                <section className="space-y-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-primary dark:text-accent">
                    Magias Conhecidas ({filteredSpells.length})
                  </h3>
                  <div className="space-y-2">
                    {filteredSpells.map((spec) => renderSpecRow(spec, spendEpOnAdd))}
                  </div>
                </section>
              )}

              {filteredAlly.length > 0 && (
                <section className="space-y-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-muted">
                    Efeitos de Magias / Aliados ({filteredAlly.length})
                  </h3>
                  <p className="text-[11px] text-muted">
                    Aplique efeitos recebidos de aliados (desmarque &ldquo;Gastar PE ao ativar&rdquo; se outro personagem conjurou em você).
                  </p>
                  <div className="space-y-2">
                    {filteredAlly.map((spec) => renderSpecRow(spec, spendEpOnAdd))}
                  </div>
                </section>
              )}

              {filteredAbilities.length === 0 &&
                filteredSpells.length === 0 &&
                filteredAlly.length === 0 && (
                  <p className="text-xs text-muted text-center py-6">
                    Nenhum efeito encontrado para &ldquo;{search}&rdquo;.
                  </p>
                )}
            </div>
          )}

          {/* ABA 3: MEUS EFEITOS */}
          {tab === 'custom' && (
            <div className="space-y-5">
              {/* Formulário de criação */}
              <div className="rounded-lg border border-border bg-surface-elevated/60 p-4 space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-primary dark:text-accent flex items-center gap-1.5">
                  <Plus className="w-3.5 h-3.5" /> Criar Bônus ou Penalidade Temporária
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 text-xs">
                  <label className="sm:col-span-6 space-y-1">
                    <span className="text-muted font-semibold block">Nome do efeito</span>
                    <input
                      type="text"
                      value={customName}
                      onChange={(e) => setCustomName(e.target.value)}
                      placeholder="Ex: Passo Veloz, Poção de Agilidade..."
                      className="w-full rounded border border-border bg-surface px-2.5 py-1.5"
                    />
                  </label>
                  <label className="sm:col-span-2 space-y-1">
                    <span className="text-muted font-semibold block">Custo (PE)</span>
                    <input
                      type="number"
                      min={0}
                      value={customEpCost}
                      onChange={(e) =>
                        setCustomEpCost(Math.max(0, Number.parseInt(e.target.value, 10) || 0))
                      }
                      className="w-full rounded border border-border bg-surface px-2 py-1.5 text-center font-semibold"
                    />
                  </label>
                  <label className="sm:col-span-4 space-y-1">
                    <span className="text-muted font-semibold block">Duração</span>
                    <input
                      type="text"
                      value={customDuration}
                      onChange={(e) => setCustomDuration(e.target.value)}
                      placeholder="Ex: Uma cena, 1 turno"
                      className="w-full rounded border border-border bg-surface px-2.5 py-1.5"
                    />
                  </label>
                </div>

                {/* Construtor de Modificadores */}
                <div className="space-y-2 pt-1">
                  <span className="text-xs text-muted font-semibold block">
                    Modificação na ficha
                  </span>
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <select
                      aria-label="Atributo ou estatística modificada"
                      value={draftTargetKind}
                      onChange={(e) => setDraftTargetKind(e.target.value)}
                      className="rounded border border-border bg-surface px-2 py-1.5 flex-1 min-w-44"
                    >
                      {CUSTOM_TARGET_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>

                    {(draftTargetKind === 'Protection' || draftTargetKind === 'Attribute') && (
                      <select
                        aria-label="Escolher atributo"
                        value={draftAttr}
                        onChange={(e) => setDraftAttr(e.target.value as AttributeKey)}
                        className="rounded border border-border bg-surface px-2 py-1.5"
                      >
                        {ATTRIBUTE_KEYS.map((a) => (
                          <option key={a} value={a}>
                            {a}
                          </option>
                        ))}
                      </select>
                    )}

                    {draftTargetKind === 'Skill' && (
                      <select
                        aria-label="Escolher perícia"
                        value={draftSkill}
                        onChange={(e) => setDraftSkill(e.target.value as SkillId)}
                        className="rounded border border-border bg-surface px-2 py-1.5"
                      >
                        {CORE_SKILLS.map((sk) => (
                          <option key={sk.id} value={sk.id}>
                            {sk.name}
                          </option>
                        ))}
                      </select>
                    )}

                    {isDamageToggleTarget && (
                      <select
                        aria-label="Tipo de dano"
                        value={draftDamageType}
                        onChange={(e) => setDraftDamageType(e.target.value as DamageType)}
                        className="rounded border border-border bg-surface px-2 py-1.5"
                      >
                        {DAMAGE_TYPES_LIST.map((dt) => (
                          <option key={dt} value={dt}>
                            {dt}
                          </option>
                        ))}
                      </select>
                    )}

                    {!isDamageToggleTarget && (
                      <input
                        type="number"
                        step={draftTargetKind === 'Displacement' ? '0.5' : '1'}
                        value={draftValue}
                        onChange={(e) => setDraftValue(e.target.value)}
                        aria-label="Valor do modificador"
                        placeholder="+3"
                        className="w-20 rounded border border-border bg-surface px-2 py-1.5 text-center font-bold"
                      />
                    )}

                    <button
                      type="button"
                      onClick={handleAddModifierToDraft}
                      className="inline-flex items-center gap-1 rounded border border-primary/40 bg-primary/10 text-primary dark:text-accent px-2.5 py-1.5 font-semibold hover:bg-primary hover:text-primary-foreground transition cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" /> Modificador
                    </button>
                  </div>

                  {customBonuses.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {customBonuses.map((b, idx) => (
                        <span
                          key={`${idx}-${formatActiveEffectBonus(b)}`}
                          className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-600/15 text-emerald-800 dark:text-emerald-300 border border-emerald-600/30"
                        >
                          {formatActiveEffectBonus(b)}
                          <button
                            type="button"
                            onClick={() =>
                              setCustomBonuses((prev) => prev.filter((_, i) => i !== idx))
                            }
                            aria-label="Remover modificador"
                            className="hover:text-danger cursor-pointer"
                          >
                            ×
                          </button>
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <label className="block text-xs space-y-1">
                  <span className="text-muted font-semibold block">Descrição (opcional)</span>
                  <input
                    type="text"
                    value={customDescription}
                    onChange={(e) => setCustomDescription(e.target.value)}
                    placeholder="Observações ou regras adicionais..."
                    className="w-full rounded border border-border bg-surface px-2.5 py-1.5"
                  />
                </label>

                {/* Versões aumentadas opcionais (+PE) */}
                <div className="pt-1 border-t border-border/60 space-y-2 text-xs">
                  <button
                    type="button"
                    onClick={() => setShowEnhancementDraft((v) => !v)}
                    className="inline-flex items-center gap-1 font-semibold text-primary dark:text-accent hover:underline cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    {showEnhancementDraft
                      ? 'Ocultar aumentos (+PE)'
                      : 'Adicionar versão aumentada opcional (+PE)'}
                  </button>

                  {showEnhancementDraft && (
                    <div className="rounded-md border border-border bg-surface/80 p-3 space-y-2">
                      <p className="text-[11px] text-muted">
                        Quando ativar este efeito, você poderá escolher entre a versão base e cada aumento criado abaixo.
                      </p>
                      <div className="flex flex-wrap items-center gap-2">
                        <input
                          type="text"
                          value={enhLabel}
                          onChange={(e) => setEnhLabel(e.target.value)}
                          placeholder="Descrição do aumento (ex: +6 m deslocamento)"
                          className="flex-1 min-w-40 rounded border border-border bg-surface-elevated px-2.5 py-1.5"
                        />
                        <label className="inline-flex items-center gap-1 text-muted">
                          <span>+PE</span>
                          <input
                            type="number"
                            min={0}
                            value={enhExtraEp}
                            onChange={(e) =>
                              setEnhExtraEp(
                                Math.max(0, Number.parseInt(e.target.value, 10) || 0)
                              )
                            }
                            aria-label="Custo extra em PE do aumento"
                            className="w-14 rounded border border-border bg-surface-elevated px-2 py-1 text-center font-bold text-foreground"
                          />
                        </label>
                        {!isDamageToggleTarget && (
                          <label className="inline-flex items-center gap-1 text-muted">
                            <span>Valor</span>
                            <input
                              type="number"
                              step={draftTargetKind === 'Displacement' ? '0.5' : '1'}
                              value={enhValue}
                              onChange={(e) => setEnhValue(e.target.value)}
                              aria-label="Valor total do modificador aumentado"
                              className="w-16 rounded border border-border bg-surface-elevated px-2 py-1 text-center font-bold text-foreground"
                            />
                          </label>
                        )}
                        <button
                          type="button"
                          onClick={handleAddEnhancementToDraft}
                          className="inline-flex items-center gap-1 rounded border border-primary/40 bg-primary/10 text-primary dark:text-accent px-2.5 py-1.5 font-semibold hover:bg-primary hover:text-primary-foreground cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" /> Incluir aumento
                        </button>
                      </div>
                    </div>
                  )}

                  {customEnhancements.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {customEnhancements.map((enh) => (
                        <span
                          key={enh.id}
                          className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-500/30"
                        >
                          {enh.label} (+{enh.extraEpCost} PE)
                          <button
                            type="button"
                            onClick={() =>
                              setCustomEnhancements((prev) =>
                                prev.filter((e) => e.id !== enh.id)
                              )
                            }
                            aria-label={`Remover aumento ${enh.label}`}
                            className="hover:text-danger cursor-pointer"
                          >
                            ×
                          </button>
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => handleCreateCustomEffect(false)}
                    className="px-3 py-1.5 rounded-md border border-border bg-surface text-xs font-semibold hover:border-primary dark:hover:border-accent cursor-pointer"
                  >
                    Salvar
                  </button>
                  <button
                    type="button"
                    onClick={() => handleCreateCustomEffect(true)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md bg-primary text-primary-foreground text-xs font-bold hover:brightness-110 cursor-pointer"
                  >
                    <Zap className="w-3.5 h-3.5" /> Salvar e Ativar
                  </button>
                </div>
              </div>

              {/* Lista de Efeitos Personalizados salvos */}
              <div className="space-y-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-muted">
                  Meus Efeitos Salvos ({customEffects.length})
                </h3>
                {customEffects.length === 0 ? (
                  <p className="text-xs text-muted py-2">
                    Você ainda não criou nenhum efeito personalizado nesta ficha.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {customEffects.map((tpl) => {
                      const spec = buildEffectSpecFromCustomTemplate(tpl);
                      const active = findActiveEffectBySourceId(sheet, tpl.id);
                      const cost = tpl.epCost ?? 0;
                      const lacksEp = !active && cost > availableEp;
                      return (
                        <div
                          key={tpl.id}
                          className={`rounded-lg border p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 ${
                            active
                              ? 'border-danger/60 bg-danger/5 dark:bg-danger/10'
                              : 'border-border bg-surface-elevated/60'
                          }`}
                        >
                          <div className="space-y-1 min-w-0">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="font-display font-bold text-sm">
                                {tpl.name}
                              </span>
                              {tpl.duration && (
                                <span className="text-[10px] px-1.5 py-0.5 rounded bg-surface border border-border text-muted">
                                  {tpl.duration}
                                </span>
                              )}
                              {cost > 0 && (
                                <span className="text-[10px] px-1.5 py-0.5 rounded bg-primary/15 text-primary dark:text-accent font-bold">
                                  {cost} PE
                                </span>
                              )}
                            </div>
                            {tpl.bonuses.length > 0 && (
                              <div className="flex flex-wrap gap-1">
                                {tpl.bonuses.map((b, i) => (
                                  <span
                                    key={`${tpl.id}-b-${i}`}
                                    className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-600/12 text-emerald-800 dark:text-emerald-300 border border-emerald-600/25"
                                  >
                                    {formatActiveEffectBonus(b)}
                                  </span>
                                ))}
                              </div>
                            )}
                            {tpl.description && (
                              <p className="text-xs text-muted">{tpl.description}</p>
                            )}
                          </div>

                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              disabled={lacksEp}
                              onClick={() => handleToggleSpec(spec, true)}
                              className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-md text-xs font-bold transition cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                                active
                                  ? 'bg-danger text-white hover:brightness-110'
                                  : 'bg-primary text-primary-foreground hover:brightness-110'
                              }`}
                            >
                              {active ? (
                                <>
                                  <X className="w-3.5 h-3.5" /> Desativar
                                </>
                              ) : (
                                <>
                                  <Sparkles className="w-3.5 h-3.5" />
                                  {cost > 0 ? `Ativar (${cost} PE)` : 'Ativar'}
                                </>
                              )}
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteCustomTemplate(tpl.id)}
                              aria-label={`Excluir efeito ${tpl.name}`}
                              className="p-1.5 rounded text-muted hover:text-danger cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Rodapé com botão Fechar (fiel ao layout de referência) */}
        <footer className="px-5 py-3 border-t border-border bg-surface-elevated/50 flex items-center justify-between gap-2">
          <span className="text-xs text-muted">
            {activeEffects.length > 0
              ? `${activeEffects.length} efeito(s) modificando a ficha`
              : 'Nenhum efeito ativo'}
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 rounded-md text-sm font-bold text-danger hover:bg-danger/10 transition cursor-pointer"
          >
            Fechar
          </button>
        </footer>
      </div>
    </div>
  );
}
