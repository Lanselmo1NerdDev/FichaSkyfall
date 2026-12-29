import { useState } from 'react';
import { AlertTriangle, BookOpen, Check, Lock, Sparkles, Swords } from 'lucide-react';
import { dataRegistry } from '@/data/registry';
import { getExpansionPackMeta } from '@/data/expansions';
import { CORE_SKILLS, STANDARD_APTITUDES } from '@/data/skills';
import { reconcileInitialInventory } from '../initialEquipment';
import { ReferenceArtViewer } from '@/components/shared/ReferenceArtViewer';
import type {
  CampaignRestrictions,
  CreationWizardState,
  LegacyDefinition,
  SkillId,
  TalentDefinition,
} from '@/types';

interface Props {
  state: CreationWizardState;
  onChange: (patch: Partial<CreationWizardState>) => void;
  restrictions?: CampaignRestrictions;
}

function getRequiredHeritageId(talent: TalentDefinition): string | undefined {
  for (const group of talent.requirements ?? []) {
    const heritageReq = group.find((req) => req.type === 'heritage');
    if (heritageReq && heritageReq.type === 'heritage') {
      return heritageReq.heritageId;
    }
  }
  return undefined;
}

function isTalentEligibleForHeritage(
  talent: TalentDefinition,
  heritageId: string | undefined
): boolean {
  if (!talent.requirements || talent.requirements.length === 0) return true;
  return talent.requirements.some((group) =>
    group.every((req) => {
      if (req.type === 'heritage') {
        return Boolean(heritageId) && heritageId === req.heritageId;
      }
      return true;
    })
  );
}

function pickDefaultEligibleTalentId(
  legacy: LegacyDefinition | undefined,
  heritageId: string | undefined,
  curseTalents: readonly TalentDefinition[] = []
): string | undefined {
  const candidates = [...(legacy?.talents ?? []), ...curseTalents];
  return candidates.find((t) => isTalentEligibleForHeritage(t, heritageId))?.id;
}

export function LegacyStep({ state, onChange, restrictions }: Props) {
  const legacies = dataRegistry.getLegacies(restrictions);
  const curses = dataRegistry.getCurses(restrictions);
  const selectedLegacy = state.legacyId
    ? legacies.find((l) => l.id === state.legacyId)
    : undefined;
  const selectedCurse = state.curseId
    ? curses.find((c) => c.id === state.curseId)
    : undefined;
  const selectedHeritage =
    selectedLegacy && state.heritageId
      ? selectedLegacy.heritages.find((h) => h.id === state.heritageId)
      : undefined;
  const hasValidHeritage = Boolean(selectedHeritage);
  const availableTricks = selectedHeritage?.trickChoices
    ? dataRegistry.getSpells('truque', restrictions)
    : [];
  const availableHeritageSpells = selectedHeritage?.spellChoices
    ? dataRegistry.getSpells(selectedHeritage.spellChoices.layer, restrictions)
    : [];
  const availableHeritageFightingStyles = selectedHeritage?.fightingStyleChoice
    ? (dataRegistry.getClassById('combatente')?.subChoices?.options ?? [])
    : [];
  const allEquipment =
    selectedHeritage?.weaponProficiencyChoices || selectedHeritage?.proficiencyChoice
      ? dataRegistry.getEquipment(restrictions)
      : [];
  const martialWeapons = allEquipment.filter((e) => e.category === 'arma_marcial');
  const regionalWeapons = allEquipment.filter((e) => e.category === 'arma_regional');
  const selectedClass = state.classId
    ? dataRegistry.getClassById(state.classId)
    : undefined;
  const classGrantsMartial = Boolean(
    selectedHeritage?.weaponProficiencyChoices?.fallbackIfProficientInCategory &&
      selectedClass?.weaponProficiencies.some(
        (p) =>
          p.toLowerCase() ===
          selectedHeritage.weaponProficiencyChoices!.fallbackIfProficientInCategory!.proficiencyLabel.toLowerCase()
      )
  );
  const [weaponProfModeOverride, setWeaponProfModeOverride] = useState<
    'martial' | 'regional'
  >('martial');
  const activeWeaponProfMode: 'martial' | 'regional' = state.classId
    ? classGrantsMartial
      ? 'regional'
      : 'martial'
    : weaponProfModeOverride;

  const availableTalents = [
    ...(selectedLegacy?.talents ?? []),
    ...(selectedCurse?.talents ?? []),
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold">1. Legado, Herança & Maldição</h2>
        <p className="text-sm text-muted mt-1">
          Escolha seu Legado, sua Herança obrigatória, 1 Talento de Legado (ou Maldição) e, se
          desejar, assuma uma Maldição de Opath.
        </p>
      </div>

      {/* Grid de Legados */}
      <div className="space-y-2">
        <h3 className="text-sm font-semibold uppercase tracking-wider text-accent">
          Legado ({legacies.length})
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {legacies.map((legacy) => {
            const active = state.legacyId === legacy.id;
            return (
              <button
                key={legacy.id}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  if (active) return;
                  onChange({
                    legacyId: legacy.id,
                    legacySkillChoices: [],
                    heritageId: undefined,
                    heritageSkillChoices: [],
                    heritageTrickChoices: [],
                    heritageSpellChoices: [],
                    heritageFightingStyleId: undefined,
                    heritageAptitudeChoices: [],
                    heritageProficiencyMode: undefined,
                    heritageWeaponProficiencyChoices: [],
                    legacyTalentId: pickDefaultEligibleTalentId(
                      legacy,
                      undefined,
                      selectedCurse?.talents ?? []
                    ),
                  });
                }}
                className={`flex flex-col justify-between text-left rounded-lg border p-4 transition cursor-pointer ${
                  active
                    ? 'border-accent bg-primary/25 ring-1 ring-accent'
                    : 'border-border bg-surface-elevated hover:border-accent/50'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display font-bold text-base">{legacy.name}</span>
                    {active && <Check className="w-4 h-4 text-accent shrink-0" />}
                  </div>
                  <p
                    className={`text-xs mt-1 leading-relaxed ${
                      active ? 'text-foreground/90' : 'text-muted line-clamp-2'
                    }`}
                  >
                    {legacy.summary}
                  </p>
                </div>
                  <div className="flex flex-wrap gap-1.5 mt-3 text-[11px] text-muted">
                    <span className="px-2 py-0.5 rounded bg-surface border border-border">
                      {legacy.size}
                    </span>
                    <span className="px-2 py-0.5 rounded bg-surface border border-border">
                      {legacy.displacement} m
                    </span>
                    {getExpansionPackMeta(legacy.packId) && (
                      <span className="px-2 py-0.5 rounded bg-accent/15 border border-accent/30 text-accent font-semibold">
                        {getExpansionPackMeta(legacy.packId)!.shortName}
                      </span>
                    )}
                  </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Detalhes do Legado Selecionado + Melancolia + Herança */}
      {selectedLegacy && (
        <div className="space-y-4">
          {/* Referência visual inline em telas menores (no desktop aparece na sidebar fixa) */}
          <div className="lg:hidden">
            <ReferenceArtViewer
              artworks={selectedLegacy.referenceArt}
              title={selectedLegacy.name}
              subtitle="Referência Visual · Legado"
              activeChoices={{
                legacyId: state.legacyId,
                heritageId: state.heritageId,
                curseId: state.curseId,
                classId: state.classId,
                backgroundId: state.backgroundId,
                talentId: state.legacyTalentId,
              }}
              variant="inline"
            />
          </div>

          <div
            className="rounded-lg border border-border bg-surface-elevated p-4 space-y-3"
            aria-label={`Descrição completa do legado ${selectedLegacy.name}`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-accent shrink-0" />
                <h3 className="font-display text-lg font-bold text-accent">
                  {selectedLegacy.name}
                </h3>
              </div>
              <div className="flex flex-wrap gap-1.5 text-[11px] text-muted">
                <span className="px-2 py-0.5 rounded bg-surface border border-border">
                  Tamanho: {selectedLegacy.size}
                </span>
                <span className="px-2 py-0.5 rounded bg-surface border border-border">
                  Deslocamento: {selectedLegacy.displacement} m
                </span>
              </div>
            </div>
            <p className="text-sm text-foreground/90 leading-relaxed">
              {selectedLegacy.summary}
            </p>
            {selectedLegacy.ageText && (
              <p className="text-xs text-muted">
                <strong className="text-foreground/85">Idade:</strong> {selectedLegacy.ageText}
              </p>
            )}
            {selectedLegacy.traits.length > 0 && (
              <div className="space-y-1.5 pt-2 border-t border-border/60">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">
                  Traços do Legado
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {selectedLegacy.traits.map((trait) => (
                    <div
                      key={trait.id}
                      className="rounded-md bg-surface border border-border p-2.5 text-xs"
                    >
                      <strong className="text-foreground">{trait.name}:</strong>{' '}
                      <span className="text-muted">{trait.summary}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Escolhas obrigatórias de perícias do Legado (ex.: Adaptável do Elfe -> 2 perícias) */}
            {selectedLegacy.skillChoices && (
              <div
                className="rounded-md border border-accent/40 bg-surface p-3.5 space-y-2.5 mt-2"
                aria-label={selectedLegacy.skillChoices.label}
              >
                {(() => {
                  const cfg = selectedLegacy.skillChoices!;
                  const picked = state.legacySkillChoices ?? [];
                  const skillPool = cfg.from
                    ? CORE_SKILLS.filter((s) => cfg.from!.includes(s.id))
                    : CORE_SKILLS;
                  const toggleLegacySkill = (skillId: SkillId) => {
                    if (picked.includes(skillId)) {
                      onChange({
                        legacySkillChoices: picked.filter((id) => id !== skillId),
                      });
                    } else if (picked.length < cfg.pick) {
                      onChange({
                        legacySkillChoices: [...picked, skillId],
                      });
                    }
                  };
                  return (
                    <>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h4 className="text-xs font-semibold uppercase tracking-wider text-accent">
                          {cfg.label} ({picked.length}/{cfg.pick})
                        </h4>
                        {picked.length < cfg.pick && (
                          <span className="text-[11px] font-semibold px-2 py-0.5 rounded skyfall-alert-warning">
                            Escolha {cfg.pick - picked.length}{' '}
                            {cfg.pick - picked.length === 1 ? 'perícia' : 'perícias'}
                          </span>
                        )}
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {skillPool.map((sk) => {
                          const selected = picked.includes(sk.id);
                          const disabled = !selected && picked.length >= cfg.pick;
                          return (
                            <button
                              key={sk.id}
                              type="button"
                              aria-pressed={selected}
                              disabled={disabled}
                              onClick={() => toggleLegacySkill(sk.id)}
                              className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs font-semibold transition ${
                                selected
                                  ? 'border-accent bg-primary text-primary-foreground cursor-pointer'
                                  : disabled
                                    ? 'border-border/60 bg-surface-elevated text-muted/60 opacity-50 cursor-not-allowed'
                                    : 'border-border bg-surface-elevated text-foreground hover:border-accent/60 cursor-pointer'
                              }`}
                            >
                              {selected && <Check className="w-3.5 h-3.5" />}
                              <span>{sk.name}</span>
                              <span className="text-[10px] opacity-75">
                                ({sk.defaultAttribute})
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </>
                  );
                })()}
              </div>
            )}
          </div>

          <div className="rounded-lg border border-accent/40 bg-accent/5 p-4 space-y-1">
            <div className="flex items-center gap-2 text-accent font-semibold text-sm">
              <Sparkles className="w-4 h-4" />
              <span>Melancolia: {selectedLegacy.melancholy.name}</span>
            </div>
            <p className="text-xs italic text-foreground/90">
              {selectedLegacy.melancholy.quote}
            </p>
            <p className="text-xs text-muted">{selectedLegacy.melancholy.description}</p>
          </div>

          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-semibold uppercase tracking-wider text-accent">
                Herança de {selectedLegacy.name} (Obrigatória)
              </h3>
              {!hasValidHeritage && (
                <span className="text-[11px] font-semibold px-2 py-0.5 rounded skyfall-alert-warning">
                  Selecione uma herança para prosseguir
                </span>
              )}
            </div>
            <div
              className="grid grid-cols-1 sm:grid-cols-2 gap-3"
              aria-label={`Heranças de ${selectedLegacy.name}`}
            >
              {selectedLegacy.heritages.map((heritage) => {
                const active = state.heritageId === heritage.id;
                return (
                  <button
                    key={heritage.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      const nextHeritageId = heritage.id;
                      const currentTalent = availableTalents.find(
                        (t) => t.id === state.legacyTalentId
                      );
                      const keepCurrent =
                        currentTalent &&
                        isTalentEligibleForHeritage(currentTalent, nextHeritageId);
                      const nextHeritageEquipChoices =
                        nextHeritageId === 'elfe-outono'
                          ? {
                              nacarWeaponId:
                                state.classId === 'combatente' ? 'espada-longa' : 'lanca',
                            }
                          : undefined;
                      const nextInventory =
                        state.initialInventory && state.initialInventory.length > 0
                          ? reconcileInitialInventory(state.initialInventory, {
                              classId: state.classId,
                              classEquipmentChoices: state.classEquipmentChoices,
                              backgroundId: state.backgroundId,
                              backgroundEquipmentChoices: state.backgroundEquipmentChoices,
                              heritageId: nextHeritageId,
                              heritageEquipmentChoices: nextHeritageEquipChoices,
                              targetLevel: state.targetLevel ?? 1,
                            })
                          : state.initialInventory;
                      const nextProfChoice = heritage.proficiencyChoice;
                      const classAlreadyHasFixedProf = Boolean(
                        nextProfChoice &&
                          selectedClass &&
                          [
                            ...selectedClass.armorProficiencies,
                            ...selectedClass.weaponProficiencies,
                          ].some(
                            (p) =>
                              p.toLowerCase() ===
                              nextProfChoice.fixedOption.proficiency.toLowerCase()
                          )
                      );
                      onChange({
                        heritageId: nextHeritageId,
                        heritageSkillChoices: [],
                        heritageTrickChoices: [],
                        heritageSpellChoices: [],
                        heritageFightingStyleId: undefined,
                        heritageAptitudeChoices: [],
                        heritageProficiencyMode: nextProfChoice
                          ? classAlreadyHasFixedProf
                            ? 'weapon'
                            : 'fixed'
                          : undefined,
                        heritageWeaponProficiencyChoices: [],
                        heritageEquipmentChoices: nextHeritageEquipChoices,
                        ...(nextInventory ? { initialInventory: nextInventory } : {}),
                        legacyTalentId: keepCurrent
                          ? state.legacyTalentId
                          : pickDefaultEligibleTalentId(
                              selectedLegacy,
                              nextHeritageId,
                              selectedCurse?.talents ?? []
                            ),
                      });
                    }}
                    className={`text-left rounded-lg border p-3.5 transition cursor-pointer ${
                      active
                        ? 'border-accent bg-primary/25 ring-1 ring-accent'
                        : 'border-border bg-surface-elevated hover:border-accent/50'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-sm">{heritage.name}</span>
                      {active && <Check className="w-4 h-4 text-accent" />}
                    </div>
                    <p className="text-xs text-muted mt-1">{heritage.description}</p>
                  </button>
                );
              })}
            </div>

            {/* Escolhas obrigatórias da Herança (Perícias e/ou Truques) */}
            {selectedHeritage?.skillChoices && (
              <div
                className="rounded-lg border border-accent/40 bg-surface-elevated p-4 space-y-2.5 mt-3"
                aria-label={selectedHeritage.skillChoices.label}
              >
                {(() => {
                  const cfg = selectedHeritage.skillChoices!;
                  const picked = state.heritageSkillChoices ?? [];
                  const skillPool = cfg.from
                    ? CORE_SKILLS.filter((s) => cfg.from!.includes(s.id))
                    : CORE_SKILLS;
                  const toggleHeritageSkill = (skillId: SkillId) => {
                    if (picked.includes(skillId)) {
                      onChange({
                        heritageSkillChoices: picked.filter((id) => id !== skillId),
                      });
                    } else if (picked.length < cfg.pick) {
                      onChange({
                        heritageSkillChoices: [...picked, skillId],
                      });
                    }
                  };
                  return (
                    <>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h4 className="text-xs font-semibold uppercase tracking-wider text-accent">
                          {cfg.label} ({picked.length}/{cfg.pick})
                        </h4>
                        {picked.length < cfg.pick && (
                          <span className="text-[11px] font-semibold px-2 py-0.5 rounded skyfall-alert-warning">
                            Escolha {cfg.pick - picked.length}{' '}
                            {cfg.pick - picked.length === 1 ? 'perícia' : 'perícias'}
                          </span>
                        )}
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {skillPool.map((sk) => {
                          const selected = picked.includes(sk.id);
                          const disabled = !selected && picked.length >= cfg.pick;
                          return (
                            <button
                              key={sk.id}
                              type="button"
                              aria-pressed={selected}
                              disabled={disabled}
                              onClick={() => toggleHeritageSkill(sk.id)}
                              className={`inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-semibold transition ${
                                selected
                                  ? 'border-accent bg-primary text-primary-foreground cursor-pointer'
                                  : disabled
                                    ? 'border-border/60 bg-surface text-muted/60 opacity-50 cursor-not-allowed'
                                    : 'border-border bg-surface text-foreground hover:border-accent/60 cursor-pointer'
                              }`}
                            >
                              {selected && <Check className="w-3.5 h-3.5" />}
                              <span>{sk.name}</span>
                              <span className="text-[10px] opacity-75">
                                ({sk.defaultAttribute})
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </>
                  );
                })()}
              </div>
            )}

            {selectedHeritage?.trickChoices && (
              <div
                className="rounded-lg border border-accent/40 bg-surface-elevated p-4 space-y-2.5 mt-3"
                aria-label={selectedHeritage.trickChoices.label}
              >
                {(() => {
                  const cfg = selectedHeritage.trickChoices!;
                  const picked = state.heritageTrickChoices ?? [];
                  const toggleHeritageTrick = (trickId: string) => {
                    if (picked.includes(trickId)) {
                      onChange({
                        heritageTrickChoices: picked.filter((id) => id !== trickId),
                      });
                    } else if (cfg.pick === 1) {
                      onChange({ heritageTrickChoices: [trickId] });
                    } else if (picked.length < cfg.pick) {
                      onChange({ heritageTrickChoices: [...picked, trickId] });
                    }
                  };
                  return (
                    <>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h4 className="text-xs font-semibold uppercase tracking-wider text-accent">
                          {cfg.label} ({picked.length}/{cfg.pick})
                        </h4>
                        {picked.length < cfg.pick && (
                          <span className="text-[11px] font-semibold px-2 py-0.5 rounded skyfall-alert-warning">
                            Escolha {cfg.pick - picked.length}{' '}
                            {cfg.pick - picked.length === 1 ? 'truque' : 'truques'}
                          </span>
                        )}
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 max-h-64 overflow-y-auto pr-1">
                        {availableTricks.map((trick) => {
                          const selected = picked.includes(trick.id);
                          const disabled =
                            !selected && cfg.pick > 1 && picked.length >= cfg.pick;
                          return (
                            <button
                              key={trick.id}
                              type="button"
                              aria-pressed={selected}
                              disabled={disabled}
                              onClick={() => toggleHeritageTrick(trick.id)}
                              className={`text-left rounded-md border p-2.5 transition ${
                                selected
                                  ? 'border-accent bg-primary/25 ring-1 ring-accent cursor-pointer'
                                  : disabled
                                    ? 'border-border/60 bg-surface opacity-50 cursor-not-allowed'
                                    : 'border-border bg-surface hover:border-accent/60 cursor-pointer'
                              }`}
                            >
                              <div className="flex items-center justify-between gap-1.5">
                                <span className="font-semibold text-xs text-foreground">
                                  {trick.name}
                                </span>
                                {selected && (
                                  <Check className="w-3.5 h-3.5 text-accent shrink-0" />
                                )}
                              </div>
                              <p className="text-[11px] text-muted mt-0.5 line-clamp-2">
                                {trick.description}
                              </p>
                            </button>
                          );
                        })}
                      </div>
                    </>
                  );
                })()}
              </div>
            )}

            {selectedHeritage?.spellChoices && (
              <div
                className="rounded-lg border border-accent/40 bg-surface-elevated p-4 space-y-2.5 mt-3"
                aria-label={selectedHeritage.spellChoices.label}
              >
                {(() => {
                  const cfg = selectedHeritage.spellChoices!;
                  const picked = state.heritageSpellChoices ?? [];
                  const toggleHeritageSpell = (spellId: string) => {
                    if (picked.includes(spellId)) {
                      onChange({
                        heritageSpellChoices: picked.filter((id) => id !== spellId),
                      });
                    } else if (cfg.pick === 1) {
                      onChange({ heritageSpellChoices: [spellId] });
                    } else if (picked.length < cfg.pick) {
                      onChange({ heritageSpellChoices: [...picked, spellId] });
                    }
                  };
                  return (
                    <>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h4 className="text-xs font-semibold uppercase tracking-wider text-accent">
                          {cfg.label} ({picked.length}/{cfg.pick})
                        </h4>
                        {picked.length < cfg.pick && (
                          <span className="text-[11px] font-semibold px-2 py-0.5 rounded skyfall-alert-warning">
                            Escolha {cfg.pick - picked.length}{' '}
                            {cfg.pick - picked.length === 1 ? 'magia' : 'magias'}
                          </span>
                        )}
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 max-h-64 overflow-y-auto pr-1">
                        {availableHeritageSpells.map((spell) => {
                          const selected = picked.includes(spell.id);
                          const disabled =
                            !selected && cfg.pick > 1 && picked.length >= cfg.pick;
                          return (
                            <button
                              key={spell.id}
                              type="button"
                              aria-pressed={selected}
                              disabled={disabled}
                              onClick={() => toggleHeritageSpell(spell.id)}
                              className={`text-left rounded-md border p-2.5 transition ${
                                selected
                                  ? 'border-accent bg-primary/25 ring-1 ring-accent cursor-pointer'
                                  : disabled
                                    ? 'border-border/60 bg-surface opacity-50 cursor-not-allowed'
                                    : 'border-border bg-surface hover:border-accent/60 cursor-pointer'
                              }`}
                            >
                              <div className="flex items-center justify-between gap-1.5">
                                <span className="font-semibold text-xs text-foreground">
                                  {spell.name}
                                </span>
                                <span className="text-[10px] font-bold text-accent shrink-0">
                                  {spell.epCost} PE
                                </span>
                              </div>
                              <p className="text-[11px] text-muted mt-0.5 line-clamp-2">
                                {spell.description}
                              </p>
                            </button>
                          );
                        })}
                      </div>
                    </>
                  );
                })()}
              </div>
            )}

            {selectedHeritage?.fightingStyleChoice && (
              <div
                className="rounded-lg border border-accent/40 bg-surface-elevated p-4 space-y-2.5 mt-3"
                aria-label={selectedHeritage.fightingStyleChoice.label}
              >
                {(() => {
                  const cfg = selectedHeritage.fightingStyleChoice!;
                  const pickedId = state.heritageFightingStyleId;
                  const selectStyle = (styleId: string) => {
                    const nextStyleId = pickedId === styleId ? undefined : styleId;
                    const patch: Partial<CreationWizardState> = {
                      heritageFightingStyleId: nextStyleId,
                    };
                    if (
                      nextStyleId &&
                      state.classId === 'combatente' &&
                      state.fightingStyleId === nextStyleId
                    ) {
                      const fallback = availableHeritageFightingStyles.find(
                        (o) => o.id !== nextStyleId
                      );
                      patch.fightingStyleId = fallback?.id;
                    }
                    onChange(patch);
                  };
                  return (
                    <>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h4 className="text-xs font-semibold uppercase tracking-wider text-accent flex items-center gap-1.5">
                          <Swords className="w-3.5 h-3.5" />
                          {cfg.label} ({pickedId ? 1 : 0}/1)
                        </h4>
                        {!pickedId && (
                          <span className="text-[11px] font-semibold px-2 py-0.5 rounded skyfall-alert-warning">
                            Escolha 1 estilo de combate
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-muted">
                        Se você também escolher Combatente como classe, poderá acumular 2 Estilos de
                        Combate diferentes.
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {availableHeritageFightingStyles.map((opt) => {
                          const selected = pickedId === opt.id;
                          return (
                            <button
                              key={opt.id}
                              type="button"
                              aria-pressed={selected}
                              onClick={() => selectStyle(opt.id)}
                              className={`text-left rounded-md border p-2.5 transition cursor-pointer ${
                                selected
                                  ? 'border-accent bg-primary/25 ring-1 ring-accent'
                                  : 'border-border bg-surface hover:border-accent/60'
                              }`}
                            >
                              <div className="flex items-center justify-between gap-1.5">
                                <span className="font-semibold text-xs text-foreground">
                                  {opt.name}
                                </span>
                                {selected && (
                                  <Check className="w-3.5 h-3.5 text-accent shrink-0" />
                                )}
                              </div>
                              <p className="text-[11px] text-muted mt-0.5">{opt.summary}</p>
                            </button>
                          );
                        })}
                      </div>
                    </>
                  );
                })()}
              </div>
            )}

            {selectedHeritage?.aptitudeChoices && (
              <div
                className="rounded-lg border border-accent/40 bg-surface-elevated p-4 space-y-2.5 mt-3"
                aria-label={selectedHeritage.aptitudeChoices.label}
              >
                {(() => {
                  const cfg = selectedHeritage.aptitudeChoices!;
                  const picked = state.heritageAptitudeChoices ?? [];
                  const toggleAptitude = (aptName: string) => {
                    if (picked.includes(aptName)) {
                      onChange({
                        heritageAptitudeChoices: picked.filter((a) => a !== aptName),
                      });
                    } else if (picked.length < cfg.pick) {
                      onChange({
                        heritageAptitudeChoices: [...picked, aptName],
                      });
                    }
                  };
                  return (
                    <>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h4 className="text-xs font-semibold uppercase tracking-wider text-accent">
                          {cfg.label} ({picked.length}/{cfg.pick})
                        </h4>
                        {picked.length < cfg.pick && (
                          <span className="text-[11px] font-semibold px-2 py-0.5 rounded skyfall-alert-warning">
                            Escolha {cfg.pick - picked.length}{' '}
                            {cfg.pick - picked.length === 1 ? 'aptidão' : 'aptidões'}
                          </span>
                        )}
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {STANDARD_APTITUDES.map((apt) => {
                          const selected = picked.includes(apt);
                          const disabled = !selected && picked.length >= cfg.pick;
                          return (
                            <button
                              key={apt}
                              type="button"
                              aria-pressed={selected}
                              disabled={disabled}
                              onClick={() => toggleAptitude(apt)}
                              className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs font-semibold transition ${
                                selected
                                  ? 'border-accent bg-primary text-primary-foreground cursor-pointer'
                                  : disabled
                                    ? 'border-border/60 bg-surface text-muted/60 opacity-50 cursor-not-allowed'
                                    : 'border-border bg-surface text-foreground hover:border-accent/60 cursor-pointer'
                              }`}
                            >
                              {selected && <Check className="w-3.5 h-3.5" />}
                              <span>{apt}</span>
                            </button>
                          );
                        })}
                      </div>
                    </>
                  );
                })()}
              </div>
            )}

            {selectedHeritage?.proficiencyChoice && (
              <div
                className="rounded-lg border border-accent/40 bg-surface-elevated p-4 space-y-3 mt-3"
                aria-label={selectedHeritage.proficiencyChoice.label}
              >
                {(() => {
                  const cfg = selectedHeritage.proficiencyChoice!;
                  const classHasFixed = Boolean(
                    selectedClass &&
                      [
                        ...selectedClass.armorProficiencies,
                        ...selectedClass.weaponProficiencies,
                      ].some(
                        (p) =>
                          p.toLowerCase() === cfg.fixedOption.proficiency.toLowerCase()
                      )
                  );
                  const mode: 'fixed' | 'weapon' =
                    state.heritageProficiencyMode ?? (classHasFixed ? 'weapon' : 'fixed');
                  const weaponPool =
                    cfg.weaponOption.category === 'arma_regional'
                      ? regionalWeapons
                      : martialWeapons;
                  const poolNameSet = new Set(weaponPool.map((w) => w.name));
                  const picked = (state.heritageWeaponProficiencyChoices ?? []).filter((w) =>
                    poolNameSet.has(w)
                  );
                  const toggleWeapon = (weaponName: string) => {
                    if (picked.includes(weaponName)) {
                      onChange({
                        heritageProficiencyMode: 'weapon',
                        heritageWeaponProficiencyChoices: picked.filter((w) => w !== weaponName),
                      });
                    } else if (cfg.weaponOption.pick === 1) {
                      onChange({
                        heritageProficiencyMode: 'weapon',
                        heritageWeaponProficiencyChoices: [weaponName],
                      });
                    } else if (picked.length < cfg.weaponOption.pick) {
                      onChange({
                        heritageProficiencyMode: 'weapon',
                        heritageWeaponProficiencyChoices: [...picked, weaponName],
                      });
                    }
                  };

                  return (
                    <>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h4 className="text-xs font-semibold uppercase tracking-wider text-accent flex items-center gap-1.5">
                          <Swords className="w-3.5 h-3.5" />
                          {cfg.label}
                        </h4>
                        {mode === 'weapon' && picked.length < cfg.weaponOption.pick && (
                          <span className="text-[11px] font-semibold px-2 py-0.5 rounded skyfall-alert-warning">
                            Escolha {cfg.weaponOption.pick - picked.length}{' '}
                            {cfg.weaponOption.pick - picked.length === 1
                              ? 'arma regional'
                              : 'armas regionais'}
                          </span>
                        )}
                      </div>

                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          aria-pressed={mode === 'fixed'}
                          onClick={() =>
                            onChange({
                              heritageProficiencyMode: 'fixed',
                              heritageWeaponProficiencyChoices: [],
                            })
                          }
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border text-xs font-semibold transition cursor-pointer ${
                            mode === 'fixed'
                              ? 'bg-primary text-primary-foreground border-accent'
                              : 'bg-surface border-border text-foreground hover:border-accent/60'
                          }`}
                        >
                          {mode === 'fixed' && <Check className="w-3.5 h-3.5" />}
                          <span>{cfg.fixedOption.label}</span>
                        </button>
                        <button
                          type="button"
                          aria-pressed={mode === 'weapon'}
                          onClick={() =>
                            onChange({
                              heritageProficiencyMode: 'weapon',
                            })
                          }
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border text-xs font-semibold transition cursor-pointer ${
                            mode === 'weapon'
                              ? 'bg-primary text-primary-foreground border-accent'
                              : 'bg-surface border-border text-foreground hover:border-accent/60'
                          }`}
                        >
                          {mode === 'weapon' && <Check className="w-3.5 h-3.5" />}
                          <span>{cfg.weaponOption.label}</span>
                        </button>
                      </div>

                      {classHasFixed && (
                        <p className="text-[11px] text-muted">
                          Sua classe ({selectedClass?.name}) já concede proficiência em{' '}
                          <strong>{cfg.fixedOption.label}</strong>; por isso pré-definimos{' '}
                          <strong>{cfg.weaponOption.label}</strong>, mas você pode alterar se
                          preferir.
                        </p>
                      )}

                      {mode === 'weapon' && (
                        <div className="flex flex-wrap gap-1.5 max-h-48 overflow-y-auto pr-1">
                          {weaponPool.map((wp) => {
                            const checked = picked.includes(wp.name);
                            const disabled =
                              !checked &&
                              cfg.weaponOption.pick > 1 &&
                              picked.length >= cfg.weaponOption.pick;
                            return (
                              <button
                                key={wp.id}
                                type="button"
                                aria-pressed={checked}
                                disabled={disabled}
                                onClick={() => toggleWeapon(wp.name)}
                                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border text-xs font-semibold transition ${
                                  checked
                                    ? 'bg-primary text-primary-foreground border-accent cursor-pointer'
                                    : disabled
                                      ? 'bg-surface border-border/60 text-muted/60 opacity-50 cursor-not-allowed'
                                      : 'bg-surface border-border hover:border-accent/50 cursor-pointer'
                                }`}
                              >
                                {checked && <Check className="w-3.5 h-3.5" />}
                                <span>{wp.name}</span>
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </>
                  );
                })()}
              </div>
            )}

            {selectedHeritage?.weaponProficiencyChoices && (
              <div
                className="rounded-lg border border-accent/40 bg-surface-elevated p-4 space-y-3 mt-3"
                aria-label={selectedHeritage.weaponProficiencyChoices.label}
              >
                {(() => {
                  const cfg = selectedHeritage.weaponProficiencyChoices!;
                  const fallback = cfg.fallbackIfProficientInCategory;
                  const isRegional = Boolean(fallback && activeWeaponProfMode === 'regional');
                  const weaponPool = isRegional ? regionalWeapons : martialWeapons;
                  const requiredPick = isRegional && fallback ? fallback.pick : cfg.pick;
                  const poolNameSet = new Set(weaponPool.map((w) => w.name));
                  const picked = (state.heritageWeaponProficiencyChoices ?? []).filter((w) =>
                    poolNameSet.has(w)
                  );
                  const toggleWeapon = (weaponName: string) => {
                    if (picked.includes(weaponName)) {
                      onChange({
                        heritageWeaponProficiencyChoices: picked.filter((w) => w !== weaponName),
                      });
                    } else if (requiredPick === 1) {
                      onChange({ heritageWeaponProficiencyChoices: [weaponName] });
                    } else if (picked.length < requiredPick) {
                      onChange({
                        heritageWeaponProficiencyChoices: [...picked, weaponName],
                      });
                    }
                  };

                  return (
                    <>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h4 className="text-xs font-semibold uppercase tracking-wider text-accent flex items-center gap-1.5">
                          <Swords className="w-3.5 h-3.5" />
                          {cfg.label} ({picked.length}/{requiredPick})
                        </h4>
                        {picked.length < requiredPick && (
                          <span className="text-[11px] font-semibold px-2 py-0.5 rounded skyfall-alert-warning">
                            Escolha {requiredPick - picked.length}{' '}
                            {isRegional
                              ? requiredPick - picked.length === 1
                                ? 'arma regional'
                                : 'armas regionais'
                              : requiredPick - picked.length === 1
                                ? 'arma marcial'
                                : 'armas marciais'}
                          </span>
                        )}
                      </div>

                      {fallback && !state.classId && (
                        <div className="flex flex-wrap gap-1.5">
                          <button
                            type="button"
                            aria-pressed={!isRegional}
                            onClick={() => {
                              setWeaponProfModeOverride('martial');
                              onChange({ heritageWeaponProficiencyChoices: [] });
                            }}
                            className={`px-2.5 py-1 rounded text-[11px] font-semibold border transition cursor-pointer ${
                              !isRegional
                                ? 'bg-primary text-primary-foreground border-accent'
                                : 'bg-surface border-border text-muted hover:text-foreground'
                            }`}
                          >
                            2 Armas Marciais (Especialista / Ocultista)
                          </button>
                          <button
                            type="button"
                            aria-pressed={isRegional}
                            onClick={() => {
                              setWeaponProfModeOverride('regional');
                              onChange({ heritageWeaponProficiencyChoices: [] });
                            }}
                            className={`px-2.5 py-1 rounded text-[11px] font-semibold border transition cursor-pointer ${
                              isRegional
                                ? 'bg-primary text-primary-foreground border-accent'
                                : 'bg-surface border-border text-muted hover:text-foreground'
                            }`}
                          >
                            1 Arma Regional (se já proficiente em Marciais, ex.: Combatente)
                          </button>
                        </div>
                      )}

                      {fallback && state.classId && (
                        <p className="text-[11px] text-muted">
                          {isRegional
                            ? `Sua classe já concede proficiência em ${fallback.proficiencyLabel}: escolha ${fallback.pick} arma regional.`
                            : `Sua classe não concede proficiência geral em ${fallback.proficiencyLabel}: escolha ${cfg.pick} armas marciais.`}
                        </p>
                      )}

                      <div className="flex flex-wrap gap-1.5 max-h-56 overflow-y-auto pr-1">
                        {weaponPool.map((wp) => {
                          const selected = picked.includes(wp.name);
                          const disabled =
                            !selected && requiredPick > 1 && picked.length >= requiredPick;
                          return (
                            <button
                              key={wp.id}
                              type="button"
                              aria-pressed={selected}
                              disabled={disabled}
                              onClick={() => toggleWeapon(wp.name)}
                              className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs font-semibold transition ${
                                selected
                                  ? 'border-accent bg-primary text-primary-foreground cursor-pointer'
                                  : disabled
                                    ? 'border-border/60 bg-surface text-muted/60 opacity-50 cursor-not-allowed'
                                    : 'border-border bg-surface text-foreground hover:border-accent/60 cursor-pointer'
                              }`}
                            >
                              {selected && <Check className="w-3.5 h-3.5" />}
                              <span>{wp.name}</span>
                              {wp.damage && (
                                <span className="text-[10px] opacity-75">({wp.damage})</span>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </>
                  );
                })()}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Maldição Opcional */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold uppercase tracking-wider text-accent">
            Maldição (Opcional)
          </h3>
          {state.curseId && (
            <button
              type="button"
              onClick={() => {
                const isCurseTalentSelected = (selectedCurse?.talents ?? []).some(
                  (t) => t.id === state.legacyTalentId
                );
                onChange({
                  curseId: undefined,
                  ...(isCurseTalentSelected
                    ? {
                        legacyTalentId: pickDefaultEligibleTalentId(
                          selectedLegacy,
                          state.heritageId
                        ),
                      }
                    : {}),
                });
              }}
              className="text-xs text-muted hover:text-foreground underline cursor-pointer"
            >
              Remover maldição
            </button>
          )}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {curses.map((curse) => {
            const active = state.curseId === curse.id;
            return (
              <button
                key={curse.id}
                type="button"
                onClick={() => {
                  const nextCurseId = active ? undefined : curse.id;
                  const nextCurse = nextCurseId
                    ? curses.find((c) => c.id === nextCurseId)
                    : undefined;
                  const isPrevCurseTalentSelected = (selectedCurse?.talents ?? []).some(
                    (t) => t.id === state.legacyTalentId
                  );
                  onChange({
                    curseId: nextCurseId,
                    ...(isPrevCurseTalentSelected
                      ? {
                          legacyTalentId: pickDefaultEligibleTalentId(
                            selectedLegacy,
                            state.heritageId,
                            nextCurse?.talents ?? []
                          ),
                        }
                      : {}),
                  });
                }}
                className={`text-left rounded-lg border p-3.5 transition cursor-pointer ${
                  active
                    ? 'border-danger bg-danger/10 ring-1 ring-danger'
                    : 'border-border bg-surface-elevated hover:border-danger/50'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-display font-bold text-sm">{curse.name}</span>
                  {active && <Check className="w-4 h-4 text-danger" />}
                </div>
                <p className="text-xs text-muted mt-1">{curse.summary}</p>
                <p className="text-[11px] text-danger mt-2 flex items-start gap-1">
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                  <span>{curse.curseDrawback}</span>
                </p>
              </button>
            );
          })}
        </div>

        {selectedCurse && (
          <div className="lg:hidden pt-2">
            <ReferenceArtViewer
              artworks={selectedCurse.referenceArt}
              title={selectedCurse.name}
              subtitle="Referência Visual · Maldição"
              activeChoices={{
                legacyId: state.legacyId,
                heritageId: state.heritageId,
                curseId: state.curseId,
                classId: state.classId,
                backgroundId: state.backgroundId,
                talentId: state.legacyTalentId,
              }}
              variant="inline"
              accentTone="danger"
            />
          </div>
        )}
      </div>

      {/* Talento de Legado / Maldição */}
      {availableTalents.length > 0 && (
        <div className="space-y-2">
          <h3 className="text-sm font-semibold uppercase tracking-wider text-accent">
            Talento Inicial de Legado {selectedCurse ? `ou ${selectedCurse.name}` : ''}
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {availableTalents.map((talent) => {
              const eligible = isTalentEligibleForHeritage(talent, state.heritageId);
              const active = eligible && state.legacyTalentId === talent.id;
              const reqHeritageId = getRequiredHeritageId(talent);
              const reqHeritageName = reqHeritageId
                ? selectedLegacy?.heritages.find((h) => h.id === reqHeritageId)?.name ??
                  reqHeritageId
                : undefined;

              return (
                <button
                  key={talent.id}
                  type="button"
                  disabled={!eligible}
                  aria-pressed={active}
                  onClick={() => {
                    if (eligible) {
                      onChange({ legacyTalentId: talent.id });
                    }
                  }}
                  title={
                    !eligible && reqHeritageName
                      ? `Disponível apenas para a herança ${reqHeritageName}`
                      : undefined
                  }
                  className={`text-left rounded-lg border p-3 transition ${
                    !eligible
                      ? 'border-border/60 bg-surface-elevated/40 opacity-55 cursor-not-allowed'
                      : active
                        ? 'border-accent bg-primary/25 ring-1 ring-accent cursor-pointer'
                        : 'border-border bg-surface-elevated hover:border-accent/50 cursor-pointer'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-sm flex items-center gap-1.5">
                      {!eligible && <Lock className="w-3.5 h-3.5 text-muted shrink-0" />}
                      <span>{talent.name}</span>
                    </span>
                    <span className="text-[10px] uppercase px-1.5 py-0.5 rounded bg-surface border border-border text-muted shrink-0">
                      {talent.sourceType === 'curse' ? 'Maldição' : 'Legado'}
                    </span>
                  </div>
                  {reqHeritageName && (
                    <span
                      className={`inline-block mt-1 text-[10px] font-semibold px-1.5 py-0.5 rounded border ${
                        eligible
                          ? 'bg-primary/10 dark:bg-accent/15 text-primary dark:text-accent border-primary/25 dark:border-accent/30'
                          : 'bg-surface text-muted border-border'
                      }`}
                    >
                      Herança: {reqHeritageName}
                    </span>
                  )}
                  <p className="text-xs text-muted mt-1">{talent.description}</p>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
