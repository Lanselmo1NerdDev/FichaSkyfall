import { AlertTriangle, Check, Sparkles } from 'lucide-react';
import { dataRegistry } from '@/data/registry';
import { ReferenceArtViewer } from '@/components/shared/ReferenceArtViewer';
import type { CampaignRestrictions, CreationWizardState } from '@/types';

interface Props {
  state: CreationWizardState;
  onChange: (patch: Partial<CreationWizardState>) => void;
  restrictions?: CampaignRestrictions;
}

export function LegacyStep({ state, onChange, restrictions }: Props) {
  const legacies = dataRegistry.getLegacies(restrictions);
  const curses = dataRegistry.getCurses(restrictions);
  const selectedLegacy = state.legacyId
    ? dataRegistry.getLegacyById(state.legacyId)
    : undefined;
  const selectedCurse = state.curseId
    ? dataRegistry.getCurseById(state.curseId)
    : undefined;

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
                onClick={() =>
                  onChange({
                    legacyId: legacy.id,
                    heritageId: legacy.heritages[0]?.id,
                    legacyTalentId: legacy.talents[0]?.id,
                  })
                }
                className={`text-left rounded-lg border p-4 transition cursor-pointer ${
                  active
                    ? 'border-accent bg-primary/25 ring-1 ring-accent'
                    : 'border-border bg-surface-elevated hover:border-accent/50'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display font-bold text-base">{legacy.name}</span>
                  {active && <Check className="w-4 h-4 text-accent" />}
                </div>
                <p className="text-xs text-muted mt-1 line-clamp-2">{legacy.summary}</p>
                <div className="flex flex-wrap gap-1.5 mt-3 text-[11px] text-muted">
                  <span className="px-2 py-0.5 rounded bg-surface border border-border">
                    {legacy.size}
                  </span>
                  <span className="px-2 py-0.5 rounded bg-surface border border-border">
                    {legacy.displacement} m
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Melancolia + Herança */}
      {selectedLegacy && (
        <div className="space-y-4">
          {/* Referência visual inline em telas menores (no desktop aparece na sidebar fixa) */}
          <div className="lg:hidden">
            <ReferenceArtViewer
              artworks={selectedLegacy.referenceArt}
              title={selectedLegacy.name}
              subtitle="Referência Visual · Legado"
              activeHeritageId={state.heritageId}
              variant="inline"
            />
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
            <h3 className="text-sm font-semibold uppercase tracking-wider text-accent">
              Herança de {selectedLegacy.name} (Obrigatória)
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {selectedLegacy.heritages.map((heritage) => {
                const active = state.heritageId === heritage.id;
                return (
                  <button
                    key={heritage.id}
                    type="button"
                    onClick={() => onChange({ heritageId: heritage.id })}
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
              onClick={() => onChange({ curseId: undefined })}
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
                onClick={() =>
                  onChange({ curseId: active ? undefined : curse.id })
                }
                className={`text-left rounded-lg border p-3.5 transition cursor-pointer ${
                  active
                    ? 'border-red-400 bg-red-950/30 ring-1 ring-red-400'
                    : 'border-border bg-surface-elevated hover:border-red-400/50'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-display font-bold text-sm">{curse.name}</span>
                  {active && <Check className="w-4 h-4 text-red-400" />}
                </div>
                <p className="text-xs text-muted mt-1">{curse.summary}</p>
                <p className="text-[11px] text-red-300 mt-2 flex items-start gap-1">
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
              const active = state.legacyTalentId === talent.id;
              return (
                <button
                  key={talent.id}
                  type="button"
                  onClick={() => onChange({ legacyTalentId: talent.id })}
                  className={`text-left rounded-lg border p-3 transition cursor-pointer ${
                    active
                      ? 'border-accent bg-primary/25 ring-1 ring-accent'
                      : 'border-border bg-surface-elevated hover:border-accent/50'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-sm">{talent.name}</span>
                    <span className="text-[10px] uppercase px-1.5 py-0.5 rounded bg-surface border border-border text-muted">
                      {talent.sourceType === 'curse' ? 'Maldição' : 'Legado'}
                    </span>
                  </div>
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
