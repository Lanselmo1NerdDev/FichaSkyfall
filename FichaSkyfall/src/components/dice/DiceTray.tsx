import { useState } from 'react';
import { Dices, Flame, Minus, Plus, Trash2, X } from 'lucide-react';
import { useDiceStore } from '@/store/useDiceStore';
import { useSheetsStore } from '@/store/useSheetsStore';
import type { DiceRollResult } from '@/types';
import {
  DiamondDivider,
  SkyfallDisplayText,
} from '@/components/ui/SkyfallOrnaments';
import { DiceIcon, type StandardDieSides } from './DiceIcon';

const QUICK_DICE: readonly StandardDieSides[] = [4, 6, 8, 10, 12, 20, 100];
const MIN_DICE_COUNT = 1;
const MAX_DICE_COUNT = 100;

function isStandardDieSides(sides: number | undefined): sides is StandardDieSides {
  return sides !== undefined && (QUICK_DICE as readonly number[]).includes(sides);
}

function getHistoryDieSides(item: DiceRollResult): StandardDieSides | undefined {
  if (isStandardDieSides(item.diceSides)) return item.diceSides;
  if (item.kind === 'test' || item.kind === 'attack') return 20;
  if (item.kind === 'catharsis') return 6;
  return undefined;
}

function formatRollBreakdown(item: DiceRollResult): string {
  const advantageLabel =
    item.advantage === 'advantage' ? 'Vantagem' : 'Desvantagem';

  if (
    item.advantage !== 'normal' &&
    item.rollSets &&
    item.rollSets.length === 2 &&
    (item.rollSets[0]?.length ?? 0) > 1
  ) {
    const [setA, setB] = item.rollSets as [number[], number[]];
    const sumA = setA.reduce((a, b) => a + b, 0);
    const sumB = setB.reduce((a, b) => a + b, 0);
    return `Dados: [${setA.join(', ')}] (${sumA}) vs [${setB.join(', ')}] (${sumB}) (${advantageLabel} → ${item.chosenRoll})`;
  }

  if (item.advantage !== 'normal') {
    return `Dados: [${item.rolls.join(', ')}] (${advantageLabel} → ${item.chosenRoll})`;
  }

  if (item.rolls.length > 1) {
    return `Dados: [${item.rolls.join(', ')}] (Soma → ${item.chosenRoll})`;
  }

  return `Dados: [${item.rolls.join(', ')}]`;
}

export function DiceTray() {
  const {
    isOpen,
    advantageMode,
    history,
    error: diceError,
    setOpen,
    toggleOpen,
    setAdvantageMode,
    roll,
    interveneWithCatharsis,
    clearHistory,
  } = useDiceStore();
  const { activeSheetId, getSheet, saveSheet } = useSheetsStore();
  const [diceCount, setDiceCount] = useState(1);
  const [diceCountInput, setDiceCountInput] = useState('1');
  const [customMod, setCustomMod] = useState(0);

  const activeSheet = activeSheetId ? getSheet(activeSheetId) : undefined;
  const latest = history[0];

  const updateDiceCount = (next: number) => {
    const clamped = Math.max(MIN_DICE_COUNT, Math.min(MAX_DICE_COUNT, Math.trunc(next)));
    setDiceCount(clamped);
    setDiceCountInput(String(clamped));
  };

  const handleDiceCountInputChange = (raw: string) => {
    const digitsOnly = raw.replace(/\D/g, '');
    setDiceCountInput(digitsOnly);
    if (digitsOnly === '') return;
    const parsed = Number.parseInt(digitsOnly, 10);
    if (!Number.isNaN(parsed)) {
      const clamped = Math.max(MIN_DICE_COUNT, Math.min(MAX_DICE_COUNT, parsed));
      setDiceCount(clamped);
      if (parsed > MAX_DICE_COUNT) {
        setDiceCountInput(String(MAX_DICE_COUNT));
      }
    }
  };

  const handleDiceCountBlur = () => {
    setDiceCountInput(String(diceCount));
  };

  const handleCatharsis = async (rollId: string, mode: 'add' | 'subtract') => {
    try {
      await interveneWithCatharsis(rollId, mode);
      if (activeSheet && activeSheet.session.catharsis > 0) {
        await saveSheet({
          ...activeSheet,
          session: {
            ...activeSheet.session,
            catharsis: activeSheet.session.catharsis - 1,
          },
        });
      }
    } catch {
      // Erro exibido no estado da store
    }
  };

  return (
    <>
      {/* Botão flutuante */}
      <button
        type="button"
        onClick={toggleOpen}
        aria-label="Abrir rolador de dados"
        className="fixed bottom-20 md:bottom-6 right-4 z-40 flex items-center gap-2 rounded-full bg-primary text-primary-foreground border border-plum-ribbon/45 px-4 py-3 shadow-xl hover:brightness-110 transition cursor-pointer"
      >
        <Dices className="w-5 h-5 text-plum-ribbon" />
        <span className="text-sm font-display uppercase tracking-wider font-bold hidden sm:inline">
          Dados
        </span>
        {latest && (
          <span
            className={`rounded-full px-2 py-0.5 text-xs font-extrabold ${
              latest.isCriticalHit
                ? 'bg-emerald-700 text-white dark:bg-emerald-400 dark:text-emerald-950'
                : latest.isCriticalMiss
                  ? 'bg-danger text-white'
                  : 'bg-plum-ribbon text-plum-ribbon-foreground'
            }`}
          >
            {latest.total}
          </span>
        )}
      </button>

      {/* Drawer lateral */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/55 backdrop-blur-xs">
          <div className="w-full max-w-md bg-surface border-l border-border h-full flex flex-col shadow-2xl">
            <header className="skyfall-callout px-4 pt-3.5 pb-2.5 space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-plum-box-foreground">
                  <Dices className="w-5 h-5 text-plum-ribbon" />
                  <h2 className="text-base font-extrabold">
                    <SkyfallDisplayText text="Rolador de Dados" />
                  </h2>
                </div>
                <div className="flex items-center gap-1">
                  {history.length > 0 && (
                    <button
                      type="button"
                      onClick={clearHistory}
                      title="Limpar histórico"
                      className="p-2 rounded-md text-plum-box-muted hover:text-plum-box-foreground hover:bg-white/10 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setOpen(false)}
                    aria-label="Fechar rolador"
                    className="p-2 rounded-md text-plum-box-muted hover:text-plum-box-foreground hover:bg-white/10 cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>
              <DiamondDivider tone="light" className="opacity-65" />
            </header>

            {/* Controles rápidos */}
            <div className="p-4 border-b border-border space-y-3 bg-surface-elevated/55">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs uppercase tracking-wider text-muted font-bold">
                  Modo
                </span>
                <div className="inline-flex rounded-md border border-border overflow-hidden text-xs">
                  {(
                    [
                      ['disadvantage', 'Desvantagem'],
                      ['normal', 'Normal'],
                      ['advantage', 'Vantagem'],
                    ] as const
                  ).map(([mode, label]) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => setAdvantageMode(mode)}
                      className={`px-2.5 py-1.5 font-semibold transition cursor-pointer ${
                        advantageMode === mode
                          ? 'bg-primary text-primary-foreground'
                          : 'bg-surface text-muted hover:text-foreground'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="dice-count-input"
                  className="text-xs uppercase tracking-wider text-muted font-bold"
                >
                  Quantidade
                  {diceCount > 1 && (
                    <span className="ml-1.5 normal-case tracking-normal font-medium text-[11px] text-primary dark:text-accent">
                      (somados)
                    </span>
                  )}
                </label>
                <div className="flex items-center gap-1">
                  {diceCount > 1 && (
                    <button
                      type="button"
                      onClick={() => updateDiceCount(1)}
                      className="px-1.5 py-1 mr-1 rounded border border-border bg-surface text-[11px] font-semibold text-muted hover:text-foreground hover:border-accent transition cursor-pointer"
                      title="Voltar para 1 dado"
                    >
                      1x
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => updateDiceCount(diceCount - 1)}
                    disabled={diceCount <= MIN_DICE_COUNT}
                    aria-label="Diminuir quantidade de dados"
                    className="p-1.5 rounded border border-border bg-surface hover:border-accent disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <input
                    id="dice-count-input"
                    type="text"
                    inputMode="numeric"
                    aria-label="Quantidade de dados"
                    value={diceCountInput}
                    onChange={(e) => handleDiceCountInputChange(e.target.value)}
                    onBlur={handleDiceCountBlur}
                    className="w-10 text-center text-sm font-bold rounded border border-border bg-surface py-1 focus:outline-none focus:border-primary dark:focus:border-accent"
                  />
                  <button
                    type="button"
                    onClick={() => updateDiceCount(diceCount + 1)}
                    disabled={diceCount >= MAX_DICE_COUNT}
                    aria-label="Aumentar quantidade de dados"
                    className="p-1.5 rounded border border-border bg-surface hover:border-accent disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between gap-2">
                <span className="text-xs uppercase tracking-wider text-muted font-bold">
                  Modificador
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setCustomMod((m) => m - 1)}
                    aria-label="Diminuir modificador"
                    className="p-1.5 rounded border border-border bg-surface hover:border-accent cursor-pointer"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="w-10 text-center text-sm font-bold">
                    {customMod >= 0 ? `+${customMod}` : customMod}
                  </span>
                  <button
                    type="button"
                    onClick={() => setCustomMod((m) => m + 1)}
                    aria-label="Aumentar modificador"
                    className="p-1.5 rounded border border-border bg-surface hover:border-accent cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-4 sm:grid-cols-7 gap-1.5">
                {QUICK_DICE.map((sides) => {
                  const rollLabel = `${diceCount}d${sides}`;
                  const buttonText = diceCount > 1 ? rollLabel : `d${sides}`;
                  return (
                    <button
                      key={sides}
                      type="button"
                      aria-label={`Rolar ${rollLabel}`}
                      onClick={() => {
                        void roll({
                          label: rollLabel,
                          kind: diceCount === 1 && sides === 20 ? 'test' : 'custom',
                          diceCount,
                          diceSides: sides,
                          modifier: customMod,
                        }).catch(() => {});
                      }}
                      className="group flex flex-col items-center justify-center gap-1 rounded-md border border-border bg-surface py-2 px-1 text-xs font-bold text-foreground hover:border-primary dark:hover:border-accent hover:text-primary dark:hover:text-accent transition cursor-pointer"
                    >
                      <DiceIcon
                        sides={sides}
                        className="w-6 h-6 text-primary/85 dark:text-accent/90 group-hover:text-primary dark:group-hover:text-accent transition-transform group-hover:scale-105"
                      />
                      <span className="leading-none">{buttonText}</span>
                    </button>
                  );
                })}
              </div>

              {diceError && (
                <p className="text-xs skyfall-alert-danger rounded px-2.5 py-1.5">
                  {diceError}
                </p>
              )}

              {activeSheet && (
                <div className="flex items-center justify-between text-xs text-muted pt-1">
                  <span>
                    Ficha ativa: <strong className="text-foreground">{activeSheet.name}</strong>
                  </span>
                  <span className="inline-flex items-center gap-1 text-accent font-bold">
                    <Flame className="w-3.5 h-3.5" /> Catarse: {activeSheet.session.catharsis}/5
                  </span>
                </div>
              )}
            </div>

            {/* Histórico */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {history.length === 0 ? (
                <div className="text-center py-12 text-sm text-muted font-book text-base italic">
                  Clique em qualquer atributo, perícia, ataque ou dado acima para rolar.
                </div>
              ) : (
                history.map((item) => {
                  const dieSides = getHistoryDieSides(item);
                  const outcome = item.isCriticalHit
                    ? 'critical-hit'
                    : item.isCriticalMiss
                      ? 'critical-miss'
                      : 'normal';
                  return (
                    <div
                      key={item.id}
                      data-roll-outcome={outcome}
                      className={`rounded-lg border p-3 space-y-2 ${
                        item.isCriticalHit
                          ? 'skyfall-alert-success'
                          : item.isCriticalMiss
                            ? 'skyfall-alert-danger'
                            : 'border-border bg-surface-elevated/70'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="flex items-center gap-1.5 text-sm font-bold text-foreground">
                            {dieSides && (
                              <DiceIcon
                                sides={dieSides}
                                className={`w-4 h-4 ${
                                  item.isCriticalHit
                                    ? 'text-success'
                                    : item.isCriticalMiss
                                      ? 'text-danger'
                                      : 'text-primary dark:text-accent'
                                }`}
                              />
                            )}
                            <span className="truncate">{item.label}</span>
                          </p>
                          <p className="text-xs text-muted break-words">
                            {formatRollBreakdown(item)}
                            {item.modifier !== 0 &&
                              ` ${item.modifier > 0 ? '+' : ''}${item.modifier}`}
                            {item.catharsisInterventions.map((c, idx) => (
                              <span key={idx} className="text-accent font-bold">
                                {' '}
                                {c.mode === 'add' ? '+' : '-'}
                                {c.dieRoll} (Catarse)
                              </span>
                            ))}
                          </p>
                        </div>
                        <span
                          data-testid={`roll-total-${item.id}`}
                          className={`text-2xl font-display font-extrabold shrink-0 ${
                            item.isCriticalHit
                              ? 'text-success'
                              : item.isCriticalMiss
                                ? 'text-danger'
                                : 'text-primary dark:text-accent'
                          }`}
                        >
                          {item.total}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-1.5 border-t border-border/60">
                        <div className="flex flex-wrap gap-1.5">
                          {item.isCriticalHit && (
                            <span className="px-2 py-0.5 rounded bg-emerald-700 dark:bg-emerald-400 text-white dark:text-emerald-950 text-[11px] font-bold">
                              SUCESSO CRÍTICO (20)
                            </span>
                          )}
                          {item.isCriticalMiss && (
                            <span className="px-2 py-0.5 rounded bg-danger text-white text-[11px] font-bold">
                              FALHA CRÍTICA (1)
                            </span>
                          )}
                          {item.triggeredAmplify && (
                            <span className="px-2 py-0.5 rounded bg-primary text-primary-foreground text-[11px] font-bold">
                              AMPLIAR {item.amplifyThreshold}+ ATIVADO!
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-1 ml-auto">
                          <button
                            type="button"
                            onClick={() => handleCatharsis(item.id, 'add')}
                            className="inline-flex items-center gap-1 px-2 py-1 rounded border border-accent/50 text-[11px] font-semibold text-accent hover:bg-accent/15 cursor-pointer"
                            title="Intervir com 1 Ponto de Catarse (+1d6)"
                          >
                            <Flame className="w-3 h-3" /> +1d6
                          </button>
                          <button
                            type="button"
                            onClick={() => handleCatharsis(item.id, 'subtract')}
                            className="inline-flex items-center gap-1 px-2 py-1 rounded border border-border text-[11px] font-semibold text-muted hover:text-foreground hover:bg-surface cursor-pointer"
                            title="Intervir com 1 Ponto de Catarse (-1d6)"
                          >
                            -1d6
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
