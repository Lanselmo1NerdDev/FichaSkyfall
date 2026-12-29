import { useState } from 'react';
import { Dices, Flame, Minus, Plus, Sparkles, Swords, Trash2, X } from 'lucide-react';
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

function splitDamageAlternatives(formula: string): string[] {
  const trimmed = formula.trim();
  if (!trimmed) return [];
  if (!trimmed.includes('/')) return [trimmed];

  const sharedModMatch = trimmed.match(
    /^(\d+d\d+)\s*\/\s*(\d+d\d+)(\s*[+-]\s*\d+)?$/i
  );
  if (sharedModMatch) {
    const mod = sharedModMatch[3] ? sharedModMatch[3].replace(/\s+/g, '') : '';
    return [`${sharedModMatch[1]}${mod}`, `${sharedModMatch[2]}${mod}`];
  }

  return trimmed
    .split('/')
    .map((part) => part.trim())
    .filter(Boolean);
}

function doubleFormulaDice(formula: string): string {
  return formula.replace(/(\d+)d(\d+)/gi, (_, count: string, sides: string) => {
    return `${Number.parseInt(count, 10) * 2}d${sides}`;
  });
}

function getEffectiveAttackRollValue(item: DiceRollResult): number {
  const catharsisSum = item.catharsisInterventions.reduce(
    (sum, c) => sum + (c.mode === 'add' ? c.dieRoll : -c.dieRoll),
    0
  );
  const base =
    typeof item.naturalD20 === 'number' ? item.naturalD20 : item.chosenRoll;
  return base + catharsisSum;
}

function isAmplifyActiveForAttack(item: DiceRollResult): boolean {
  if (typeof item.amplifyThreshold === 'number') {
    return getEffectiveAttackRollValue(item) >= item.amplifyThreshold;
  }
  return item.triggeredAmplify;
}

function getDamageLabelFromAttack(item: DiceRollResult): string {
  const weaponName = item.label.replace(/^Ataque:\s*/i, '').trim() || item.label;
  return item.damageType ? `Dano: ${weaponName} (${item.damageType})` : `Dano: ${weaponName}`;
}

function formatRollBreakdown(item: DiceRollResult): string {
  if (item.diceGroups && item.diceGroups.length > 0) {
    return item.diceGroups
      .map((group) => {
        const diceExpr = `${group.diceCount}d${group.diceSides}`;
        const labelSuffix = group.label ? ` (${group.label})` : '';
        return `${diceExpr}${labelSuffix}: [${group.rolls.join(', ')}]`;
      })
      .join(' + ');
  }

  const advantageLabel =
    item.advantage === 'advantage' ? 'Vantagem' : 'Desvantagem';

  if (
    item.advantage !== 'normal' &&
    item.rollSets &&
    item.rollSets.length >= 2 &&
    (item.rollSets[0]?.length ?? 0) > 1
  ) {
    const setsText = item.rollSets
      .map((s) => `[${s.join(', ')}] (${s.reduce((a, b) => a + b, 0)})`)
      .join(' vs ');
    return `Dados: ${setsText} (${advantageLabel} → ${item.chosenRoll})`;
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
                  const damageAlternatives =
                    item.kind === 'attack' && item.damageDiceFormula
                      ? splitDamageAlternatives(item.damageDiceFormula)
                      : [];
                  const effectiveAttackValue =
                    item.kind === 'attack'
                      ? getEffectiveAttackRollValue(item)
                      : undefined;
                  const attackAmplifyActive =
                    item.kind === 'attack' &&
                    Boolean(item.amplifyDamageFormula) &&
                    isAmplifyActiveForAttack(item);
                  const cleanAmplifyFormula = item.amplifyDamageFormula
                    ?.trim()
                    .replace(/^\+/, '');
                  const previewAmplifyDice = cleanAmplifyFormula
                    ? item.isCriticalHit
                      ? doubleFormulaDice(cleanAmplifyFormula)
                      : cleanAmplifyFormula
                    : undefined;
                  const damageAmplifyDetails = [
                    previewAmplifyDice ? `+${previewAmplifyDice}` : null,
                    typeof item.attackRollValue === 'number'
                      ? `Ataque ${item.attackRollValue}`
                      : null,
                  ].filter(Boolean);
                  const damageAmplifyBadge = `AMPLIAR${
                    item.amplifyThreshold ? ` ${item.amplifyThreshold}+` : ''
                  }${
                    damageAmplifyDetails.length > 0
                      ? ` (${damageAmplifyDetails.join(' · ')})`
                      : ''
                  }`;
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
                            {dieSides ? (
                              <DiceIcon
                                sides={dieSides}
                                className={`w-4 h-4 shrink-0 ${
                                  item.isCriticalHit
                                    ? 'text-success'
                                    : item.isCriticalMiss
                                      ? 'text-danger'
                                      : 'text-primary dark:text-accent'
                                }`}
                              />
                            ) : item.kind === 'damage' ? (
                              <Swords
                                className={`w-4 h-4 shrink-0 ${
                                  item.isCriticalHit
                                    ? 'text-success'
                                    : 'text-primary dark:text-accent'
                                }`}
                              />
                            ) : null}
                            <span className="truncate">{item.label}</span>
                          </p>
                          <p className="text-xs text-muted break-words">
                            {item.sentToRoll20Mode === 'native' ? (
                              <span>
                                Enviado ao Roll20 (Dados 3D)
                                {item.modifier !== 0
                                  ? ` · Mod ${item.modifier > 0 ? '+' : ''}${item.modifier}`
                                  : ''}
                                {item.amplifyThreshold
                                  ? ` · Ampliar ${item.amplifyThreshold}+`
                                  : ''}
                              </span>
                            ) : (
                              <>
                                {formatRollBreakdown(item)}
                                {item.modifier !== 0 &&
                                  ` ${item.modifier > 0 ? '+' : ''}${item.modifier}`}
                              </>
                            )}
                            {item.bonusDiceRolls?.map((bd, idx) => (
                              <span
                                key={`bd-${idx}`}
                                className="text-primary dark:text-accent font-semibold"
                              >
                                {' '}
                                {bd.subtotal >= 0 ? `+${bd.subtotal}` : bd.subtotal}
                                {bd.rolls.length > 0
                                  ? ` [${bd.formula}: ${bd.rolls.join(', ')}]`
                                  : ''}{' '}
                                ({bd.label})
                              </span>
                            ))}
                            {item.catharsisInterventions.map((c, idx) => (
                              <span key={idx} className="text-accent font-bold">
                                {' '}
                                {c.mode === 'add' ? '+' : '-'}
                                {c.dieRoll}
                                {c.rolls && c.rolls.length > 1
                                  ? ` [2d6: ${c.rolls.join(', ')}]`
                                  : ''}{' '}
                                (Catarse)
                              </span>
                            ))}
                          </p>
                          {item.appliedEffectLabels &&
                            item.appliedEffectLabels.length > 0 && (
                              <div className="flex flex-wrap gap-1 pt-1">
                                {item.appliedEffectLabels.map((lbl, idx) => (
                                  <span
                                    key={`ef-${idx}`}
                                    className="inline-flex items-center gap-1 text-[10px] font-bold px-1.5 py-0.5 rounded bg-plum-ribbon/75 text-plum-ribbon-foreground dark:bg-primary/30 dark:text-accent border border-primary/20 dark:border-accent/30"
                                  >
                                    <Sparkles className="w-2.5 h-2.5 shrink-0" />
                                    {lbl}
                                  </span>
                                ))}
                              </div>
                            )}
                        </div>
                        <span
                          data-testid={`roll-total-${item.id}`}
                          className={`font-display font-extrabold shrink-0 ${
                            item.sentToRoll20Mode === 'native'
                              ? 'text-xs uppercase tracking-wider px-2 py-1 rounded bg-emerald-600/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/40'
                              : item.isCriticalHit
                                ? 'text-2xl text-success'
                                : item.isCriticalMiss
                                  ? 'text-2xl text-danger'
                                  : 'text-2xl text-primary dark:text-accent'
                          }`}
                        >
                          {item.sentToRoll20Mode === 'native'
                            ? 'Roll20 3D'
                            : item.total}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-1.5 border-t border-border/60">
                        <div className="flex flex-wrap gap-1.5">
                          {item.isCriticalHit && (
                            <span className="px-2 py-0.5 rounded bg-emerald-700 dark:bg-emerald-400 text-white dark:text-emerald-950 text-[11px] font-bold">
                              {item.kind === 'damage'
                                ? 'DANO CRÍTICO (2× DADOS)'
                                : 'SUCESSO CRÍTICO (20)'}
                            </span>
                          )}
                          {item.isCriticalMiss && (
                            <span className="px-2 py-0.5 rounded bg-danger text-white text-[11px] font-bold">
                              FALHA CRÍTICA (1)
                            </span>
                          )}
                          {item.triggeredAmplify && (
                            <span className="px-2 py-0.5 rounded bg-primary text-primary-foreground text-[11px] font-bold">
                              {item.kind === 'damage'
                                ? damageAmplifyBadge
                                : `AMPLIAR ${item.amplifyThreshold}+ ATIVADO!`}
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-1 ml-auto">
                          <button
                            type="button"
                            onClick={() => handleCatharsis(item.id, 'add')}
                            className="inline-flex items-center gap-1 px-2 py-1 rounded border border-accent/50 text-[11px] font-semibold text-accent hover:bg-accent/15 cursor-pointer"
                            title={
                              item.catharsisAdvantage
                                ? `Intervir com 1 Ponto de Catarse com Vantagem (${item.catharsisAdvantageLabel ?? '2d6kh1'})`
                                : 'Intervir com 1 Ponto de Catarse (+1d6)'
                            }
                          >
                            <Flame className="w-3 h-3" />{' '}
                            {item.catharsisAdvantage ? '+2d6kh1' : '+1d6'}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleCatharsis(item.id, 'subtract')}
                            className="inline-flex items-center gap-1 px-2 py-1 rounded border border-border text-[11px] font-semibold text-muted hover:text-foreground hover:bg-surface cursor-pointer"
                            title={
                              item.catharsisAdvantage
                                ? `Intervir com 1 Ponto de Catarse com Vantagem (-${item.catharsisAdvantageLabel ?? '2d6kh1'})`
                                : 'Intervir com 1 Ponto de Catarse (-1d6)'
                            }
                          >
                            {item.catharsisAdvantage ? '-2d6kh1' : '-1d6'}
                          </button>
                        </div>
                      </div>

                      {damageAlternatives.length > 0 && (
                        <div className="flex flex-wrap items-center gap-1.5 pt-1.5 border-t border-border/50">
                          {damageAlternatives.map((formula) => {
                            const displayedBase = item.isCriticalHit
                              ? doubleFormulaDice(formula)
                              : formula;
                            const extraDmgPreview = (item.extraDamageDice ?? [])
                              .map((d) =>
                                item.isCriticalHit
                                  ? doubleFormulaDice(d.formula)
                                  : d.formula
                              )
                              .join(' + ');
                            const formulaParts = [
                              displayedBase,
                              attackAmplifyActive && previewAmplifyDice
                                ? `${previewAmplifyDice} Ampliar`
                                : null,
                              extraDmgPreview ? extraDmgPreview : null,
                            ].filter(Boolean);
                            const formulaPreview = formulaParts.join(' + ');
                            const actionPrefix =
                              damageAlternatives.length > 1
                                ? item.isCriticalHit
                                  ? 'Dano Crítico'
                                  : 'Dano'
                                : item.isCriticalHit
                                  ? 'Rolar Dano Crítico'
                                  : 'Rolar Dano';
                            const buttonTitle =
                              item.amplifyThreshold && cleanAmplifyFormula
                                ? attackAmplifyActive
                                  ? `Inclui Ampliar ${item.amplifyThreshold}+ (+${previewAmplifyDice}) com base no dado de ataque (${effectiveAttackValue})`
                                  : `Ampliar ${item.amplifyThreshold}+ não ativado no ataque (dado: ${effectiveAttackValue})`
                                : `Rolar dano da arma (${formulaPreview})`;

                              return (
                                <div key={formula} className="inline-flex flex-wrap gap-1.5">
                                  <button
                                    type="button"
                                    title={buttonTitle}
                                    onClick={() => {
                                      void roll({
                                        label: getDamageLabelFromAttack(item),
                                        kind: 'damage',
                                        modifier: 0,
                                        advantage: 'normal',
                                        damageDiceFormula: formula,
                                        damageType: item.damageType,
                                        amplifyThreshold: item.amplifyThreshold,
                                        amplifyDamageFormula: cleanAmplifyFormula,
                                        ...(item.extraDamageDice &&
                                        item.extraDamageDice.length > 0
                                          ? { extraDamageDice: item.extraDamageDice }
                                          : {}),
                                        attackRollValue: effectiveAttackValue,
                                        attackNaturalD20: item.naturalD20,
                                        includeAmplifyDamage: attackAmplifyActive,
                                        isCriticalDamage: item.isCriticalHit,
                                      }).catch(() => {});
                                    }}
                                    className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-bold transition cursor-pointer ${
                                      attackAmplifyActive || item.isCriticalHit
                                        ? 'bg-primary text-primary-foreground hover:brightness-110'
                                        : 'border border-primary/45 bg-primary/10 text-primary dark:text-accent hover:bg-primary/20'
                                    }`}
                                  >
                                    <Swords className="w-3.5 h-3.5 shrink-0" />
                                    <span>
                                      {actionPrefix} ({formulaPreview})
                                      {item.damageType && damageAlternatives.length === 1
                                        ? ` · ${item.damageType}`
                                        : ''}
                                    </span>
                                  </button>
                                  {item.sentToRoll20Mode === 'native' &&
                                    cleanAmplifyFormula && (
                                      <button
                                        type="button"
                                        title={`Rolar dano com Ampliar (+${cleanAmplifyFormula}) no Roll20 (3D)`}
                                        onClick={() => {
                                          void roll({
                                            label: getDamageLabelFromAttack(item),
                                            kind: 'damage',
                                            modifier: 0,
                                            advantage: 'normal',
                                            damageDiceFormula: formula,
                                            damageType: item.damageType,
                                            amplifyThreshold: item.amplifyThreshold,
                                            amplifyDamageFormula: cleanAmplifyFormula,
                                            ...(item.extraDamageDice &&
                                            item.extraDamageDice.length > 0
                                              ? { extraDamageDice: item.extraDamageDice }
                                              : {}),
                                            includeAmplifyDamage: true,
                                            isCriticalDamage: false,
                                          }).catch(() => {});
                                        }}
                                        className="inline-flex items-center gap-1 rounded-md border border-accent/50 bg-accent/10 text-accent px-2 py-1.5 text-[11px] font-bold hover:bg-accent/20 cursor-pointer"
                                      >
                                        +Ampliar ({cleanAmplifyFormula})
                                      </button>
                                    )}
                                  {item.sentToRoll20Mode === 'native' && (
                                    <button
                                      type="button"
                                      title="Rolar dano crítico (2× dados) no Roll20 (3D)"
                                      onClick={() => {
                                        void roll({
                                          label: getDamageLabelFromAttack(item),
                                          kind: 'damage',
                                          modifier: 0,
                                          advantage: 'normal',
                                          damageDiceFormula: formula,
                                          damageType: item.damageType,
                                          amplifyThreshold: item.amplifyThreshold,
                                          amplifyDamageFormula: cleanAmplifyFormula,
                                          ...(item.extraDamageDice &&
                                          item.extraDamageDice.length > 0
                                            ? { extraDamageDice: item.extraDamageDice }
                                            : {}),
                                          includeAmplifyDamage: Boolean(cleanAmplifyFormula),
                                          isCriticalDamage: true,
                                        }).catch(() => {});
                                      }}
                                      className="inline-flex items-center gap-1 rounded-md border border-emerald-600/50 bg-emerald-600/10 text-emerald-700 dark:text-emerald-300 px-2 py-1.5 text-[11px] font-bold hover:bg-emerald-600/20 cursor-pointer"
                                    >
                                      Crítico (2×)
                                    </button>
                                  )}
                                </div>
                              );
                          })}
                        </div>
                      )}

                      {damageAlternatives.length === 0 &&
                        item.kind === 'attack' &&
                        item.extraDamageDice &&
                        item.extraDamageDice.length > 0 && (
                          <div className="flex flex-wrap items-center gap-1.5 pt-1.5 border-t border-border/50">
                            {(() => {
                              const firstExtra = item.extraDamageDice[0]!;
                              const restExtra = item.extraDamageDice.slice(1);
                              const preview = item.extraDamageDice
                                .map((d) =>
                                  item.isCriticalHit
                                    ? doubleFormulaDice(d.formula)
                                    : d.formula
                                )
                                .join(' + ');
                              return (
                                <button
                                  type="button"
                                  title={`Rolar dano adicional (${preview})`}
                                  onClick={() => {
                                    void roll({
                                      label: `Dano Extra: ${item.extraDamageDice!
                                        .map((d) => d.label ?? d.formula)
                                        .join(' + ')}`,
                                      kind: 'damage',
                                      modifier: 0,
                                      advantage: 'normal',
                                      damageDiceFormula: firstExtra.formula,
                                      ...(restExtra.length > 0
                                        ? { extraDamageDice: restExtra }
                                        : {}),
                                      attackRollValue: effectiveAttackValue,
                                      attackNaturalD20: item.naturalD20,
                                      isCriticalDamage: item.isCriticalHit,
                                    }).catch(() => {});
                                  }}
                                  className="inline-flex items-center gap-1.5 rounded-md border border-primary/45 bg-primary/10 text-primary dark:text-accent hover:bg-primary/20 px-2.5 py-1.5 text-xs font-bold transition cursor-pointer"
                                >
                                  <Swords className="w-3.5 h-3.5 shrink-0" />
                                  <span>
                                    {item.isCriticalHit
                                      ? `Rolar Dano Extra Crítico (${preview})`
                                      : `Rolar Dano Extra (${preview})`}
                                  </span>
                                </button>
                              );
                            })()}
                          </div>
                        )}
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
