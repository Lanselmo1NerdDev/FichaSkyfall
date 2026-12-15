import { useState } from 'react';
import { Sparkles, X } from 'lucide-react';
import type { SkyfallSheet } from '@/types';
import {
  getAvailableEp,
  summarizeActiveEffectBadges,
  type CatalogActiveEffectSpec,
  type ResolvedActivationOption,
} from '@/data';
import {
  DiamondDivider,
  SkyfallDisplayText,
} from '@/components/ui/SkyfallOrnaments';

interface Props {
  sheet: SkyfallSheet;
  spec: CatalogActiveEffectSpec;
  options: ResolvedActivationOption[];
  spendEp: boolean;
  onConfirm: (chosenOption: ResolvedActivationOption) => void;
  onClose: () => void;
}

export function ActivationOptionsModal({
  sheet,
  spec,
  options,
  spendEp,
  onConfirm,
  onClose,
}: Props) {
  const firstAffordable = options.find((o) => o.canAfford) ?? options[0];
  const [selectedId, setSelectedId] = useState<string>(firstAffordable?.id ?? 'base');

  const selectedOption =
    options.find((o) => o.id === selectedId) ?? firstAffordable;
  const availableEp = getAvailableEp(sheet);
  const hasPaidEnhancement = options.some((o) => o.extraEpCost > 0);

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 backdrop-blur-xs p-3 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="activation-options-modal-title"
    >
      <div className="skyfall-card w-full max-w-lg rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
        {/* Cabeçalho editorial Skyfall */}
        <header className="px-5 pt-4 pb-3 space-y-3 bg-surface">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 min-w-0">
              <Sparkles className="w-4 h-4 text-primary dark:text-accent shrink-0" />
              <h2
                id="activation-options-modal-title"
                className="text-base sm:text-lg font-extrabold text-primary dark:text-accent truncate"
              >
                <SkyfallDisplayText text={`Usar ${spec.name}`} />
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Fechar seleção de habilidade"
              className="p-1 text-muted hover:text-foreground cursor-pointer shrink-0"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          <DiamondDivider className="opacity-65" />
        </header>

        {/* Corpo: descrição, PE atual e opções de ativação em radio buttons */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
          {spec.description && (
            <p className="text-sm text-muted leading-relaxed">{spec.description}</p>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted">
            <span>
              PE atual:{' '}
              <strong className="text-primary dark:text-accent tabular-nums">
                {sheet.session.currentEp}
              </strong>
              {sheet.session.tempEp > 0 && (
                <span className="text-foreground font-semibold">
                  {' '}
                  (+{sheet.session.tempEp} temp · Total: {availableEp})
                </span>
              )}
            </span>

            {hasPaidEnhancement && (
              <span className="skyfall-angled-tag bg-plum-box dark:bg-[#531d47] text-plum-box-foreground border-y border-plum-ribbon/40 px-2.5 py-0.5 text-[10px] font-display font-bold uppercase tracking-wider">
                Mod máx +{sheet.computed.maxModificationEp} PE
              </span>
            )}
          </div>

          <div
            role="radiogroup"
            aria-label={`Opções de ativação para ${spec.name}`}
            className="space-y-2 pt-1"
          >
            {options.map((opt) => {
              const isSelected = selectedOption?.id === opt.id;
              const disabled = !opt.canAfford;
              const badges = summarizeActiveEffectBadges(opt.resolvedSpec);
              const costText = !spendEp
                ? 'Custo: 0 PE (sem gastar PE)'
                : `Custo: ${opt.totalCost} PE`;

              return (
                <label
                  key={opt.id}
                  className={`flex items-start gap-3 rounded-lg border p-3 transition ${
                    disabled
                      ? 'border-border/60 bg-surface-elevated/35 opacity-50 cursor-not-allowed'
                      : isSelected
                        ? 'border-primary/65 dark:border-accent/65 bg-primary/10 dark:bg-primary/25 cursor-pointer'
                        : 'border-border bg-surface-elevated/55 hover:border-primary/40 dark:hover:border-accent/40 cursor-pointer'
                  }`}
                >
                  <input
                    type="radio"
                    name={`activation-option-${spec.sourceId}`}
                    value={opt.id}
                    checked={isSelected}
                    disabled={disabled}
                    onChange={() => setSelectedId(opt.id)}
                    className="sr-only"
                  />

                  {/* Indicador circular em ameixa editorial */}
                  <span
                    aria-hidden="true"
                    className={`mt-0.5 w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 transition ${
                      isSelected && !disabled
                        ? 'border-primary dark:border-accent'
                        : 'border-muted/70'
                    }`}
                  >
                    {isSelected && !disabled && (
                      <span className="w-2 h-2 rounded-full bg-primary dark:bg-accent" />
                    )}
                  </span>

                  <span className="space-y-1 min-w-0 flex-1">
                    <span className="block text-sm font-semibold text-foreground leading-snug">
                      {opt.label}
                    </span>

                    {badges.length > 0 && (
                      <span className="flex flex-wrap gap-1">
                        {badges.map((b) => (
                          <span
                            key={b}
                            className="text-[11px] font-semibold px-2 py-0.5 rounded bg-plum-ribbon/75 text-plum-ribbon-foreground dark:bg-primary/25 dark:text-accent border border-primary/20 dark:border-accent/30"
                          >
                            {b}
                          </span>
                        ))}
                      </span>
                    )}

                    <span className="block text-xs text-muted tabular-nums">
                      {costText}
                      {disabled && (
                        <span className="ml-1.5 text-danger font-semibold">
                          · PE insuficiente
                        </span>
                      )}
                    </span>
                  </span>
                </label>
              );
            })}
          </div>
        </div>

        {/* Rodapé editorial com Cancelar e Usar */}
        <footer className="px-5 py-3 border-t border-border bg-surface-elevated/60 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 rounded-md border border-border bg-surface text-xs font-semibold text-muted hover:text-foreground hover:border-primary/40 dark:hover:border-accent/40 transition cursor-pointer"
          >
            Cancelar
          </button>
          <button
            type="button"
            disabled={!selectedOption || !selectedOption.canAfford}
            onClick={() => {
              if (selectedOption && selectedOption.canAfford) {
                onConfirm(selectedOption);
              }
            }}
            className="inline-flex items-center gap-1.5 px-5 py-1.5 rounded-md bg-primary text-primary-foreground text-xs font-bold shadow-xs hover:brightness-110 transition cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
          >
            <Sparkles className="w-3.5 h-3.5" />
            Usar
          </button>
        </footer>
      </div>
    </div>
  );
}
