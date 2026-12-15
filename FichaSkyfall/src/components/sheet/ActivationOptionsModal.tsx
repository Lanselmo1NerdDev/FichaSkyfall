import { useState } from 'react';
import type { SkyfallSheet } from '@/types';
import {
  getAvailableEp,
  summarizeActiveEffectBadges,
  type CatalogActiveEffectSpec,
  type ResolvedActivationOption,
} from '@/data';
import { SkyfallDisplayText } from '@/components/ui/SkyfallOrnaments';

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
      <div className="w-full max-w-lg rounded-xl border border-border bg-surface shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
        {/* Cabeçalho estilo "USAR [HABILIDADE]" */}
        <header className="px-6 pt-5 pb-4 border-b border-border">
          <h2
            id="activation-options-modal-title"
            className="text-lg sm:text-xl font-extrabold text-foreground"
          >
            <SkyfallDisplayText text={`Usar ${spec.name}`} />
          </h2>
        </header>

        {/* Corpo: descrição, PE atual e opções de ativação em radio buttons */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
          {spec.description && (
            <p className="text-sm text-muted leading-relaxed">{spec.description}</p>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted">
            <span>
              PE atual:{' '}
              <strong className="text-foreground tabular-nums">
                {sheet.session.currentEp}
              </strong>
              {sheet.session.tempEp > 0 && (
                <span className="text-amber-600 dark:text-amber-300 font-semibold">
                  {' '}
                  (+{sheet.session.tempEp} temp)
                </span>
              )}
              {sheet.session.tempEp > 0 && (
                <span className="text-muted"> · Total: {availableEp}</span>
              )}
            </span>

            {hasPaidEnhancement && (
              <span className="px-2 py-0.5 rounded bg-surface-elevated border border-border text-[11px] font-semibold">
                Limite de mod.: +{sheet.computed.maxModificationEp} PE
              </span>
            )}
          </div>

          <div
            role="radiogroup"
            aria-label={`Opções de ativação para ${spec.name}`}
            className="space-y-2.5 pt-1"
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
                  className={`flex items-start gap-3 rounded-lg p-2.5 -mx-2.5 transition ${
                    disabled
                      ? 'opacity-50 cursor-not-allowed'
                      : 'cursor-pointer hover:bg-surface-elevated/70'
                  } ${isSelected && !disabled ? 'bg-danger/5 dark:bg-danger/10' : ''}`}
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

                  {/* Indicador circular customizado (fiel à referência) */}
                  <span
                    aria-hidden="true"
                    className={`mt-0.5 w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 transition ${
                      isSelected && !disabled
                        ? 'border-danger'
                        : 'border-muted/70'
                    }`}
                  >
                    {isSelected && !disabled && (
                      <span className="w-2.5 h-2.5 rounded-full bg-danger" />
                    )}
                  </span>

                  <span className="space-y-1 min-w-0 flex-1">
                    <span className="block text-sm font-medium text-foreground leading-snug">
                      {opt.label}
                    </span>

                    {badges.length > 0 && (
                      <span className="flex flex-wrap gap-1">
                        {badges.map((b) => (
                          <span
                            key={b}
                            className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-600/12 text-emerald-800 dark:text-emerald-300 border border-emerald-600/25"
                          >
                            {b}
                          </span>
                        ))}
                      </span>
                    )}

                    <span className="block text-xs text-muted">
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

        {/* Rodapé com Cancelar e Usar */}
        <footer className="px-6 py-3.5 border-t border-border bg-surface-elevated/40 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg text-sm font-semibold text-danger hover:bg-danger/10 transition cursor-pointer"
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
            className="px-5 py-2 rounded-lg bg-danger text-white text-sm font-bold shadow-xs hover:brightness-110 transition cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
          >
            Usar
          </button>
        </footer>
      </div>
    </div>
  );
}
