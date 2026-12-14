import { useState } from 'react';
import { Dices, Flame, Minus, Plus, Trash2, X } from 'lucide-react';
import { useDiceStore } from '@/store/useDiceStore';
import { useSheetsStore } from '@/store/useSheetsStore';
import {
  DiamondDivider,
  SkyfallDisplayText,
} from '@/components/ui/SkyfallOrnaments';

const QUICK_DICE = [4, 6, 8, 10, 12, 20, 100] as const;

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
  const [customMod, setCustomMod] = useState(0);

  const activeSheet = activeSheetId ? getSheet(activeSheetId) : undefined;
  const latest = history[0];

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
          <span className="rounded-full bg-plum-ribbon text-plum-ribbon-foreground px-2 py-0.5 text-xs font-extrabold">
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
                  Modo d20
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
                <span className="text-xs uppercase tracking-wider text-muted font-bold">
                  Modificador
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setCustomMod((m) => m - 1)}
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
                    className="p-1.5 rounded border border-border bg-surface hover:border-accent cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-7 gap-1.5">
                {QUICK_DICE.map((sides) => (
                  <button
                    key={sides}
                    type="button"
                    onClick={() => {
                      void roll({
                        label: `1d${sides}`,
                        kind: sides === 20 ? 'test' : 'custom',
                        diceCount: 1,
                        diceSides: sides,
                        modifier: customMod,
                      }).catch(() => {});
                    }}
                    className="rounded-md border border-border bg-surface py-2 text-xs font-bold hover:border-primary dark:hover:border-accent hover:text-primary dark:hover:text-accent transition cursor-pointer"
                  >
                    d{sides}
                  </button>
                ))}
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
                history.map((item) => (
                  <div
                    key={item.id}
                    className={`rounded-lg border p-3 space-y-2 ${
                      item.isCriticalHit
                        ? 'border-accent bg-accent/10'
                        : item.isCriticalMiss
                          ? 'skyfall-alert-danger'
                          : 'border-border bg-surface-elevated/70'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-bold text-foreground">{item.label}</p>
                        <p className="text-xs text-muted">
                          Dados: [{item.rolls.join(', ')}]
                          {item.advantage !== 'normal' &&
                            ` (${item.advantage === 'advantage' ? 'Vantagem' : 'Desvantagem'} → ${item.chosenRoll})`}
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
                      <span className="text-2xl font-display font-extrabold text-primary dark:text-accent">
                        {item.total}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1.5 border-t border-border/60">
                      <div className="flex flex-wrap gap-1.5">
                        {item.isCriticalHit && (
                          <span className="px-2 py-0.5 rounded bg-accent text-accent-foreground text-[11px] font-bold">
                            CRÍTICO (20)
                          </span>
                        )}
                        {item.isCriticalMiss && (
                          <span className="px-2 py-0.5 rounded bg-danger text-white text-[11px] font-bold">
                            ERRO CRÍTICO (1)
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
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
