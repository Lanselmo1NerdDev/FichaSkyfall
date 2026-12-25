import { useState } from 'react';
import { Dices, HelpCircle, Shield, Sparkles } from 'lucide-react';
import {
  resolveCombinedRollForSheet,
  resolveRollEffectsForSheet,
} from '@/data';
import { useDiceStore } from '@/store/useDiceStore';
import type { AttributeKey, SkyfallSheet } from '@/types';
import { ATTRIBUTE_KEYS, ATTRIBUTE_LABELS } from '@/types';

interface Props {
  sheet: SkyfallSheet;
  onConsumeEffects?: (effectIds: string[]) => void;
}

export function AttributesProtectionsGrid({ sheet, onConsumeEffects }: Props) {
  const { roll, advantageMode } = useDiceStore();
  const [inspectAttr, setInspectAttr] = useState<AttributeKey | null>(null);
  const activeEffectNames = new Set(
    (sheet.session.activeEffects ?? []).map((e) => e.name)
  );
  const activeAttrEffects = new Set<AttributeKey>(
    (sheet.appliedBonuses ?? [])
      .filter(
        (b): b is typeof b & { target: { type: 'Attribute'; attribute: AttributeKey } } =>
          b.source.type === 'active_effect' && b.target.type === 'Attribute'
      )
      .map((b) => b.target.attribute)
  );

  return (
    <div className="space-y-2">
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {ATTRIBUTE_KEYS.map((attr) => {
          const value = sheet.computed.effectiveAttributes[attr];
          const prot = sheet.computed.protections[attr];
          const attrBoosted = activeAttrEffects.has(attr);
          const protBoosted = prot.breakdown.some((b) =>
            activeEffectNames.has(b.label)
          );
          const rollEffects = resolveRollEffectsForSheet(sheet, {
            kind: 'test',
            attribute: attr,
          });
          const hasRollAdvantage = rollEffects.effectAdvantage === 'advantage';
          const hasRollDisadvantage =
            rollEffects.effectAdvantage === 'disadvantage';
          const hasRollBonusDice = rollEffects.bonusDice.length > 0;
          const effectTooltip =
            rollEffects.appliedEffectLabels.length > 0
              ? ` · ${rollEffects.appliedEffectLabels.join(' · ')}`
              : '';

          return (
            <div
              key={attr}
              className="skyfall-card rounded-lg p-3 flex flex-col justify-between gap-2"
            >
              <button
                type="button"
                onClick={() => {
                  const combined = resolveCombinedRollForSheet(
                    sheet,
                    { kind: 'test', attribute: attr },
                    advantageMode
                  );
                  void roll({
                    label: `Teste de ${ATTRIBUTE_LABELS[attr]} (${attr})`,
                    kind: 'test',
                    modifier: value,
                    attributeUsed: attr,
                    advantage: combined.advantage,
                    ...(combined.extraAdvantageDice > 0
                      ? { extraAdvantageDice: combined.extraAdvantageDice }
                      : {}),
                    ...(combined.bonusDice.length > 0
                      ? { bonusDice: combined.bonusDice }
                      : {}),
                    ...(combined.appliedEffectLabels.length > 0
                      ? { appliedEffectLabels: combined.appliedEffectLabels }
                      : {}),
                  });
                  if (combined.consumedEffectIds.length > 0) {
                    onConsumeEffects?.(combined.consumedEffectIds);
                  }
                }}
                className="text-center group cursor-pointer"
                title={`Rolar 1d20 ${value >= 0 ? `+ ${value}` : value}${effectTooltip}`}
              >
                <div className="flex items-center justify-center gap-1 text-xs font-bold uppercase tracking-wider text-muted group-hover:text-accent">
                  <span>{attr}</span>
                  {(attrBoosted || hasRollAdvantage || hasRollBonusDice) && (
                    <Sparkles
                      className="w-3 h-3 text-primary dark:text-accent"
                      aria-label="Modificado por efeito ativo"
                    />
                  )}
                  <Dices className="w-3 h-3 opacity-60 group-hover:opacity-100" />
                </div>
                <div
                  className={`text-3xl font-display font-bold group-hover:text-accent transition ${
                    attrBoosted || hasRollAdvantage
                      ? 'text-primary dark:text-accent'
                      : 'text-foreground'
                  }`}
                >
                  {value >= 0 ? `+${value}` : value}
                </div>
                {(hasRollAdvantage || hasRollDisadvantage || hasRollBonusDice) && (
                  <div className="flex flex-wrap items-center justify-center gap-1 pt-0.5">
                    {hasRollAdvantage && (
                      <span className="text-[9px] font-extrabold uppercase px-1.5 py-0.5 rounded bg-emerald-700/15 dark:bg-emerald-400/20 text-emerald-800 dark:text-emerald-300 border border-emerald-700/30 dark:border-emerald-400/35">
                        Vantagem
                      </span>
                    )}
                    {hasRollDisadvantage && (
                      <span className="text-[9px] font-extrabold uppercase px-1.5 py-0.5 rounded bg-danger/15 text-danger border border-danger/35">
                        Desvantagem
                      </span>
                    )}
                    {hasRollBonusDice && (
                      <span className="text-[9px] font-extrabold px-1.5 py-0.5 rounded bg-primary/15 dark:bg-accent/20 text-primary dark:text-accent border border-primary/30 dark:border-accent/35">
                        {rollEffects.bonusDice
                          .map((b) =>
                            b.formula.startsWith('+') || b.formula.startsWith('-')
                              ? b.formula
                              : `+${b.formula}`
                          )
                          .join(' ')}
                      </span>
                    )}
                  </div>
                )}
              </button>

              <div
                className={`rounded-md border px-2 py-1.5 flex items-center justify-between text-xs ${
                  protBoosted
                    ? 'border-primary/65 dark:border-accent/70 bg-primary/15 dark:bg-primary/35'
                    : prot.proficient
                      ? 'border-accent/60 bg-primary/25'
                      : 'border-border bg-surface-elevated'
                }`}
              >
                <span className="inline-flex items-center gap-1 text-muted">
                  <Shield className="w-3.5 h-3.5 text-accent" /> Prot.
                </span>
                <div className="flex items-center gap-1">
                  {protBoosted && (
                    <Sparkles
                      className="w-3 h-3 text-primary dark:text-accent"
                      aria-label="Proteção modificada por efeito ativo"
                    />
                  )}
                  <strong
                    className={`text-sm ${
                      protBoosted ? 'text-primary dark:text-accent' : ''
                    }`}
                  >
                    {prot.total}
                  </strong>
                  <button
                    type="button"
                    onClick={() => setInspectAttr(inspectAttr === attr ? null : attr)}
                    aria-label={`Explicar Proteção de ${attr}`}
                    className="text-muted hover:text-accent cursor-pointer"
                  >
                    <HelpCircle className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Explicação da composição da Proteção (padrão Fichas de Nimb!) */}
      {inspectAttr && (
        <div className="rounded-md border border-accent/50 bg-surface-elevated px-4 py-2.5 text-xs flex flex-wrap items-center justify-between gap-2">
          <div>
            <strong className="text-accent">
              Composição da Proteção de {ATTRIBUTE_LABELS[inspectAttr]} ({sheet.computed.protections[inspectAttr].total}):
            </strong>{' '}
            {sheet.computed.protections[inspectAttr].breakdown
              .map((b) => `${b.label} (${b.value >= 0 ? `+${b.value}` : b.value})`)
              .join(' · ')}
          </div>
          <button
            type="button"
            onClick={() => setInspectAttr(null)}
            className="text-muted hover:text-foreground underline cursor-pointer"
          >
            Fechar
          </button>
        </div>
      )}
    </div>
  );
}
