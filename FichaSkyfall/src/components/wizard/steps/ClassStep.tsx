import { Check, Shield, Sparkles, Swords } from 'lucide-react';
import { dataRegistry } from '@/data/registry';
import { CORE_SKILLS, SKILLS_BY_ID } from '@/data/skills';
import type {
  AttributeKey,
  CampaignRestrictions,
  ClassId,
  CreationWizardState,
  OccultistTraditionId,
  SkillId,
  SpellcastingAttributeKey,
} from '@/types';
import { ATTRIBUTE_KEYS } from '@/types';
import {
  computeInitialCurrencyBreakdown,
  reconcileInitialInventory,
} from '../initialEquipment';

interface Props {
  state: CreationWizardState;
  onChange: (patch: Partial<CreationWizardState>) => void;
  restrictions?: CampaignRestrictions;
}

const CLASS_ICONS: Record<ClassId, typeof Swords> = {
  combatente: Swords,
  especialista: Shield,
  ocultista: Sparkles,
};

export function ClassStep({ state, onChange, restrictions }: Props) {
  const classes = dataRegistry.getClasses(restrictions);
  const selected = state.classId
    ? dataRegistry.getClassById(state.classId)
    : undefined;

  const chosenProts = state.classProtectionChoices ?? [];
  const chosenSkills = state.classSkillChoices ?? [];

  const toggleProtection = (attr: AttributeKey) => {
    if (!selected) return;
    if (chosenProts.includes(attr)) {
      onChange({ classProtectionChoices: chosenProts.filter((a) => a !== attr) });
    } else if (chosenProts.length < selected.protectionProficiencies.chooseCount) {
      onChange({ classProtectionChoices: [...chosenProts, attr] });
    }
  };

  const toggleSkill = (skillId: SkillId) => {
    if (!selected) return;
    const maxSkills =
      selected.skillProficiencies.chooseCount +
      (selected.skillProficiencies.mandatoryCount ?? 0);
    if (chosenSkills.includes(skillId)) {
      onChange({ classSkillChoices: chosenSkills.filter((s) => s !== skillId) });
    } else if (chosenSkills.length < maxSkills) {
      onChange({ classSkillChoices: [...chosenSkills, skillId] });
    }
  };

  const protectionOptions: AttributeKey[] = selected
    ? (selected.protectionProficiencies.chooseFrom ?? [...ATTRIBUTE_KEYS]).filter(
        (attr) =>
          !selected.protectionProficiencies.fixed.includes(attr) &&
          !(
            selected.protectionProficiencies.usesSpellcastingAttr &&
            state.spellcastingAttribute === attr
          )
      )
    : [];

  const skillOptions: SkillId[] = selected
    ? selected.skillProficiencies.chooseFrom === 'all'
      ? CORE_SKILLS.map((s) => s.id)
      : Array.from(
          new Set([
            ...(selected.skillProficiencies.mandatoryChooseFrom ?? []),
            ...selected.skillProficiencies.chooseFrom,
          ])
        ).filter((s) => !selected.skillProficiencies.fixed.includes(s))
    : [];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold">3. Classe (1º Nível)</h2>
        <p className="text-sm text-muted mt-1">
          Skyfall possui 3 classes base (Combatente, Especialista e Ocultista). No 2º nível você
          escolherá sua Trilha modular e a partir do 3º nível poderá fazer Multiclasse.
        </p>
      </div>

      {/* 3 Cards de Classe */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {classes.map((cls) => {
          const active = state.classId === cls.id;
          const Icon = CLASS_ICONS[cls.id];
          return (
            <button
              key={cls.id}
              type="button"
              onClick={() => {
                if (active) return;
                const nextCurrencyChoices = state.currencyChoices
                  ? {
                      backgroundMode: state.currencyChoices.backgroundMode,
                      backgroundRolledTotal:
                        state.currencyChoices.backgroundRolledTotal,
                      backgroundRolls: state.currencyChoices.backgroundRolls,
                    }
                  : undefined;
                const nextInventory = reconcileInitialInventory(
                  state.initialInventory,
                  {
                    classId: cls.id,
                    classEquipmentChoices: undefined,
                    backgroundId: state.backgroundId,
                    backgroundEquipmentChoices: state.backgroundEquipmentChoices,
                  }
                );
                const nextCurrency = computeInitialCurrencyBreakdown({
                  classId: cls.id,
                  backgroundId: state.backgroundId,
                  targetLevel: state.targetLevel,
                  currencyChoices: nextCurrencyChoices,
                });
                onChange({
                  classId: cls.id,
                  classProtectionChoices: [],
                  classSkillChoices: [],
                  levelUpSelections: undefined,
                  classEquipmentChoices: undefined,
                  currencyChoices: nextCurrencyChoices,
                  initialInventory: nextInventory,
                  initialTrocados: nextCurrency.total,
                  fightingStyleId:
                    cls.id === 'combatente' ? cls.subChoices?.options[0]?.id : undefined,
                  specialtyId:
                    cls.id === 'especialista' ? cls.subChoices?.options[0]?.id : undefined,
                  occultistTradition: cls.id === 'ocultista' ? 'foco' : undefined,
                  spellcastingAttribute: cls.id === 'ocultista' ? 'INT' : undefined,
                });
              }}
              className={`text-left rounded-lg border p-4 transition cursor-pointer space-y-2 ${
                active
                  ? 'border-accent bg-primary/25 ring-1 ring-accent'
                  : 'border-border bg-surface-elevated hover:border-accent/50'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Icon className="w-5 h-5 text-accent" />
                  <span className="font-display text-lg font-bold">{cls.name}</span>
                </div>
                {active && <Check className="w-4 h-4 text-accent" />}
              </div>
              <p className="text-xs text-muted">{cls.summary}</p>
              <div className="flex flex-wrap gap-1.5 pt-2 text-[11px]">
                <span className="px-2 py-0.5 rounded bg-surface border border-border">
                  DV 1d{cls.hitDie}
                </span>
                <span className="px-2 py-0.5 rounded bg-surface border border-border">
                  PV {cls.initialHpBase} + CON
                </span>
                <span className="px-2 py-0.5 rounded bg-surface border border-border">
                  3 PE/nível
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {selected && (
        <div className="space-y-5 rounded-lg border border-border bg-surface-elevated p-4">
          {/* Atributo-Chave de Conjuração (Ocultista) */}
          {selected.id === 'ocultista' && (
            <div className="space-y-2">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-accent">
                Atributo-Chave de Conjuração (Imutável)
              </h3>
              <div className="flex gap-2">
                {(['INT', 'SAB', 'CAR'] as SpellcastingAttributeKey[]).map((attr) => (
                  <button
                    key={attr}
                    type="button"
                    onClick={() =>
                      onChange({
                        spellcastingAttribute: attr,
                        classProtectionChoices: chosenProts.filter((p) => p !== attr),
                      })
                    }
                    className={`px-4 py-2 rounded-md border text-sm font-bold cursor-pointer ${
                      state.spellcastingAttribute === attr
                        ? 'bg-primary text-primary-foreground border-accent'
                        : 'bg-surface border-border hover:border-accent/50'
                    }`}
                  >
                    {attr}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Sub-escolha da Classe (Estilo / Especialidade / Tradição) */}
          {selected.subChoices && (
            <div className="space-y-2">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-accent">
                {selected.subChoices.label}
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {selected.subChoices.options.map((opt) => {
                  const active =
                    (selected.id === 'combatente' && state.fightingStyleId === opt.id) ||
                    (selected.id === 'especialista' && state.specialtyId === opt.id) ||
                    (selected.id === 'ocultista' && state.occultistTradition === opt.id);
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        if (selected.id === 'combatente') onChange({ fightingStyleId: opt.id });
                        else if (selected.id === 'especialista') onChange({ specialtyId: opt.id });
                        else
                          onChange({
                            occultistTradition: opt.id as OccultistTraditionId,
                            initialSpellIds: [],
                          });
                      }}
                      className={`text-left rounded-md border p-3 transition cursor-pointer ${
                        active
                          ? 'border-accent bg-primary/25 ring-1 ring-accent'
                          : 'border-border bg-surface hover:border-accent/50'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-sm">{opt.name}</span>
                        {active && <Check className="w-4 h-4 text-accent" />}
                      </div>
                      <p className="text-xs text-muted mt-1">{opt.summary}</p>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Proficiências em Proteções */}
          <div className="space-y-2">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-accent">
              Proficiências em Proteções (Escolha {selected.protectionProficiencies.chooseCount})
            </h3>
            <p className="text-xs text-muted">
              Fixas:{' '}
              {[
                ...selected.protectionProficiencies.fixed,
                ...(selected.protectionProficiencies.usesSpellcastingAttr &&
                state.spellcastingAttribute
                  ? [state.spellcastingAttribute]
                  : []),
              ].join(', ') || 'Nenhuma'}
            </p>
            <div className="flex flex-wrap gap-2">
              {protectionOptions.map((attr) => {
                const checked = chosenProts.includes(attr);
                return (
                  <button
                    key={attr}
                    type="button"
                    onClick={() => toggleProtection(attr)}
                    className={`px-3.5 py-1.5 rounded-md border text-xs font-bold cursor-pointer ${
                      checked
                        ? 'bg-primary text-primary-foreground border-accent'
                        : 'bg-surface border-border hover:border-accent/50'
                    }`}
                  >
                    Proteção de {attr}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Perícias de Classe */}
          <div className="space-y-2">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-accent">
              Perícias da Classe ({chosenSkills.length}/
              {selected.skillProficiencies.chooseCount +
                (selected.skillProficiencies.mandatoryCount ?? 0)}
              )
            </h3>
            {selected.skillProficiencies.fixed.length > 0 && (
              <p className="text-xs text-muted">
                Garantidas:{' '}
                {selected.skillProficiencies.fixed
                  .map((s) => SKILLS_BY_ID[s].name)
                  .join(', ')}
              </p>
            )}
            <div className="flex flex-wrap gap-2">
              {skillOptions.map((skId) => {
                const def = SKILLS_BY_ID[skId];
                const checked = chosenSkills.includes(skId);
                return (
                  <button
                    key={skId}
                    type="button"
                    onClick={() => toggleSkill(skId)}
                    className={`px-3 py-1.5 rounded-md border text-xs font-medium cursor-pointer ${
                      checked
                        ? 'bg-primary text-primary-foreground border-accent'
                        : 'bg-surface border-border hover:border-accent/50'
                    }`}
                  >
                    {def.name} ({def.defaultAttribute})
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
