import { ArrowUpCircle, Check, Shield, Sparkles } from 'lucide-react';
import { EXPANSION_PACKS_META } from '@/data/expansions';
import type {
  Campaign,
  CreationWizardState,
  ExpansionPackId,
} from '@/types';
import {
  computeInitialCurrencyBreakdown,
  getAboveLevel1BonusTrocados,
} from '../initialEquipment';

interface Props {
  state: CreationWizardState;
  onChange: (patch: Partial<CreationWizardState>) => void;
  unlockedExpansions: readonly ExpansionPackId[];
  onToggleExpansion: (packId: ExpansionPackId) => void;
  campaign?: Campaign | null;
}

const LEVELS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] as const;

function getProficiencyBonusForLevel(level: number): number {
  if (level >= 9) return 4;
  if (level >= 5) return 3;
  return 2;
}

export function SetupStep({
  state,
  onChange,
  unlockedExpansions,
  onToggleExpansion,
  campaign,
}: Props) {
  const currentLevel = state.targetLevel ?? campaign?.startingLevel ?? 1;
  const profBonus = getProficiencyBonusForLevel(currentLevel);
  const totalEp = currentLevel * 3;
  const levelBonusTrocados = getAboveLevel1BonusTrocados(currentLevel);
  const availableExpansions = EXPANSION_PACKS_META.filter((pack) =>
    unlockedExpansions.includes(pack.id)
  );
  const showStandaloneExpansions = !campaign && availableExpansions.length > 0;

  const handleSelectLevel = (nextLevel: number) => {
    const clamped = Math.max(1, Math.min(12, Math.floor(nextLevel)));
    const existingSelections = state.levelUpSelections ?? [];
    const nextSelections =
      clamped > 1 ? existingSelections.slice(0, clamped - 1) : undefined;
    const nextCurrency = computeInitialCurrencyBreakdown({
      classId: state.classId,
      backgroundId: state.backgroundId,
      targetLevel: clamped,
      currencyChoices: state.currencyChoices,
    });
    onChange({
      targetLevel: clamped,
      levelUpSelections: nextSelections,
      ...(state.classId || state.backgroundId || clamped > 1
        ? { initialTrocados: nextCurrency.total }
        : {}),
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold">0. Configuração Inicial</h2>
        <p className="text-sm text-muted mt-1">
          Defina o nível inicial da personagem antes de começar a criação.
          {showStandaloneExpansions
            ? ' Você também pode ativar as expansões desbloqueadas para liberar novos legados, heranças e equipamentos.'
            : ''}
        </p>
      </div>

      {/* Definição do Nível de Personagem */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-semibold uppercase tracking-wider text-accent">
            Nível da Personagem (1 a 12)
          </h3>
          <span className="text-xs font-semibold px-2.5 py-0.5 rounded bg-primary/15 text-primary dark:text-accent border border-primary/30 dark:border-accent/30">
            Nível {currentLevel}
          </span>
        </div>

        {campaign && (
          <div className="rounded-lg border border-accent/40 bg-accent/10 px-3.5 py-2.5 flex items-center gap-2 text-xs text-foreground">
            <Shield className="w-4 h-4 text-accent shrink-0" />
            <span>
              A campanha <strong>{campaign.name}</strong> sugere iniciar no{' '}
              <strong>Nível {campaign.startingLevel}</strong>, mas você pode ajustar o
              nível livremente abaixo.
            </span>
          </div>
        )}

        <div
          className="grid grid-cols-4 sm:grid-cols-6 gap-2"
          role="group"
          aria-label="Selecionar nível da personagem"
        >
          {LEVELS.map((lvl) => {
            const active = currentLevel === lvl;
            return (
              <button
                key={lvl}
                type="button"
                aria-pressed={active}
                onClick={() => handleSelectLevel(lvl)}
                className={`rounded-lg border py-2.5 px-2 text-center transition cursor-pointer ${
                  active
                    ? 'border-accent bg-primary text-primary-foreground ring-1 ring-accent shadow-xs'
                    : 'border-border bg-surface-elevated text-foreground hover:border-accent/60'
                }`}
              >
                <span className="block text-[10px] uppercase tracking-wider opacity-80">
                  Nv.
                </span>
                <span className="font-display text-lg font-bold leading-tight">
                  {lvl}
                </span>
              </button>
            );
          })}
        </div>

        {/* Resumo mecânico do nível escolhido */}
        <div className="rounded-lg border border-border bg-surface-elevated p-4 space-y-2.5">
          <div className="flex flex-wrap items-center gap-3 text-xs">
            <span className="px-2.5 py-1 rounded bg-surface border border-border font-medium">
              Proficiência: <strong className="text-accent">+{profBonus}</strong>
            </span>
            <span className="px-2.5 py-1 rounded bg-surface border border-border font-medium">
              PE Máximo: <strong className="text-accent">{totalEp} PE</strong>
            </span>
            {levelBonusTrocados > 0 && (
              <span className="px-2.5 py-1 rounded bg-surface border border-border font-medium">
                Dinheiro extra:{' '}
                <strong className="text-accent">
                  + T$ {levelBonusTrocados.toLocaleString('pt-BR')}
                </strong>
              </span>
            )}
            {currentLevel >= 2 && (
              <span className="px-2.5 py-1 rounded bg-surface border border-border font-medium">
                Trilha liberada (Nv. 2)
              </span>
            )}
            {currentLevel >= 3 && (
              <span className="px-2.5 py-1 rounded bg-surface border border-border font-medium">
                Multiclasse liberada (Nv. 3+)
              </span>
            )}
            {currentLevel >= 7 && (
              <span className="px-2.5 py-1 rounded bg-surface border border-border font-medium">
                Trilha Avançada / 2ª Trilha (Nv. 7)
              </span>
            )}
          </div>

          {currentLevel === 1 ? (
            <p className="text-xs text-muted">
              Criação padrão de 1º nível (padrão oficial de Skyfall RPG). Você poderá
              subir de nível posteriormente direto na ficha.
            </p>
          ) : (
            <p className="text-xs text-foreground/90 flex items-start gap-2">
              <ArrowUpCircle className="w-4 h-4 text-accent shrink-0 mt-0.5" />
              <span>
                Como o nível escolhido é <strong>{currentLevel}</strong>, uma etapa de{' '}
                <strong>Progressão (Níveis 2 a {currentLevel})</strong> será incluída
                automaticamente no assistente para você escolher Trilha, Multiclasse,
                Talentos, PV e Magias de cada nível.
              </span>
            </p>
          )}
        </div>
      </div>

      {/* Expansões (exibido apenas quando há expansões desbloqueadas fora de campanha) */}
      {showStandaloneExpansions && (
        <div className="space-y-3 pt-2 border-t border-border">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-accent shrink-0" />
            <h3 className="text-sm font-semibold uppercase tracking-wider text-accent">
              Expansões Disponíveis
            </h3>
          </div>
          <p className="text-xs text-muted">
            Ative as expansões desbloqueadas na sua conta que deseja incluir nesta ficha.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {availableExpansions.map((pack) => {
              const checked = (state.enabledPacks ?? ['core']).includes(pack.id);
              return (
                <label
                  key={pack.id}
                  className={`flex items-start gap-3 rounded-lg border p-4 cursor-pointer transition ${
                    checked
                      ? 'border-accent bg-primary/20 ring-1 ring-accent'
                      : 'border-border bg-surface-elevated hover:border-accent/50'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => onToggleExpansion(pack.id)}
                    className="sr-only"
                  />
                  <span
                    aria-hidden="true"
                    className={`mt-0.5 w-4 h-4 rounded border flex items-center justify-center shrink-0 transition ${
                      checked
                        ? 'bg-primary border-accent text-primary-foreground'
                        : 'bg-surface border-border'
                    }`}
                  >
                    {checked && <Check className="w-3 h-3" />}
                  </span>
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="font-display font-bold text-sm text-foreground">
                        {pack.name}
                      </span>
                      <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-surface border border-border text-accent">
                        {pack.universeCode}
                      </span>
                    </div>
                    <p className="text-xs text-muted leading-relaxed">
                      {pack.summary}
                    </p>
                  </div>
                </label>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
