import { useState } from 'react';
import { Dices, HelpCircle, Shield, Sparkles } from 'lucide-react';
import { useDiceStore } from '@/store/useDiceStore';
import type { AttributeKey, SkyfallSheet } from '@/types';
import { ATTRIBUTE_KEYS, ATTRIBUTE_LABELS } from '@/types';

interface Props {
  sheet: SkyfallSheet;
}

export function AttributesProtectionsGrid({ sheet }: Props) {
  const { roll } = useDiceStore();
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
          return (
            <div
              key={attr}
              className="skyfall-card rounded-lg p-3 flex flex-col justify-between gap-2"
            >
              <button
                type="button"
                onClick={() =>
                  roll({
                    label: `Teste de ${ATTRIBUTE_LABELS[attr]} (${attr})`,
                    kind: 'test',
                    modifier: value,
                    attributeUsed: attr,
                  })
                }
                className="text-center group cursor-pointer"
                title={`Rolar 1d20 ${value >= 0 ? `+ ${value}` : value}`}
              >
                <div className="flex items-center justify-center gap-1 text-xs font-bold uppercase tracking-wider text-muted group-hover:text-accent">
                  <span>{attr}</span>
                  {attrBoosted && (
                    <Sparkles
                      className="w-3 h-3 text-primary dark:text-accent"
                      aria-label="Modificado por efeito ativo"
                    />
                  )}
                  <Dices className="w-3 h-3 opacity-60 group-hover:opacity-100" />
                </div>
                <div
                  className={`text-3xl font-display font-bold group-hover:text-accent transition ${
                    attrBoosted
                      ? 'text-primary dark:text-accent'
                      : 'text-foreground'
                  }`}
                >
                  {value >= 0 ? `+${value}` : value}
                </div>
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
