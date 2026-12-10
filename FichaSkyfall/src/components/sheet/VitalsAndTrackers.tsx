import { useState } from 'react';
import { AlertTriangle, Flame, Heart, Minus, Plus, Skull, Sparkles, Zap } from 'lucide-react';
import { dataRegistry } from '@/data/registry';
import { useDiceStore } from '@/store/useDiceStore';
import type { SkyfallSheet } from '@/types';

interface Props {
  sheet: SkyfallSheet;
  onUpdate: (next: SkyfallSheet) => void;
}

export function VitalsAndTrackers({ sheet, onUpdate }: Props) {
  const { roll } = useDiceStore();
  const [showConditions, setShowConditions] = useState(false);
  const allConditions = dataRegistry.getConditions();

  const { session, computed } = sheet;
  const isMachucada = session.currentHp <= Math.floor(computed.maxHp / 2);

  const patchSession = (patch: Partial<SkyfallSheet['session']>) => {
    onUpdate({
      ...sheet,
      session: { ...session, ...patch },
    });
  };

  const adjustHp = (delta: number) => {
    if (delta < 0) {
      // Dano consome PV temporário primeiro (p. 22)
      let dmg = Math.abs(delta);
      let tempHp = session.tempHp;
      if (tempHp > 0) {
        const absorbed = Math.min(tempHp, dmg);
        tempHp -= absorbed;
        dmg -= absorbed;
      }
      patchSession({
        tempHp,
        currentHp: Math.max(0, session.currentHp - dmg),
      });
    } else {
      patchSession({
        currentHp: Math.min(computed.maxHp, session.currentHp + delta),
      });
    }
  };

  const adjustEp = (delta: number) => {
    if (delta < 0) {
      let cost = Math.abs(delta);
      let tempEp = session.tempEp;
      if (tempEp > 0) {
        const absorbed = Math.min(tempEp, cost);
        tempEp -= absorbed;
        cost -= absorbed;
      }
      patchSession({
        tempEp,
        currentEp: Math.max(0, session.currentEp - cost),
      });
    } else {
      patchSession({
        currentEp: Math.min(computed.maxEp, session.currentEp + delta),
      });
    }
  };

  const spendCatharsisForTempEp = async () => {
    if (session.catharsis <= 0) return;
    try {
      const res = await roll({
        label: 'Catarse → PE Temporários (1d6)',
        kind: 'catharsis',
        diceCount: 1,
        diceSides: 6,
        modifier: 0,
      });
      patchSession({
        catharsis: session.catharsis - 1,
        // Pontos temporários não acumulam — mantém o maior (p. 22)
        tempEp: Math.max(session.tempEp, res.total),
      });
    } catch {
      // Erro exibido no estado da bandeja de dados
    }
  };

  const toggleCondition = (id: string) => {
    const exists = session.activeConditionIds.includes(id);
    patchSession({
      activeConditionIds: exists
        ? session.activeConditionIds.filter((c) => c !== id)
        : [...session.activeConditionIds, id],
    });
  };

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {/* PV + PV Temp + Dados de Vida */}
        <div className="rounded-lg border border-border bg-surface p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-xs uppercase tracking-wider font-semibold text-red-400">
              <Heart className="w-4 h-4" /> Pontos de Vida
            </span>
            {isMachucada && (
              <span className="px-2 py-0.5 rounded bg-red-950 border border-red-500/60 text-[10px] font-bold text-red-300">
                MACHUCADA
              </span>
            )}
          </div>

          <div className="flex items-baseline justify-between">
            <div>
              <span className="text-3xl font-display font-bold">{session.currentHp}</span>
              <span className="text-sm text-muted"> / {computed.maxHp}</span>
              {session.tempHp > 0 && (
                <span className="ml-2 text-xs font-bold text-sky-400">
                  +{session.tempHp} temp
                </span>
              )}
            </div>
            <div className="text-right text-xs text-muted">
              DV: <strong>{computed.totalHitDice - session.hitDiceUsed}/{computed.totalHitDice}</strong>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            {[-5, -1, 1, 5].map((delta) => (
              <button
                key={delta}
                type="button"
                onClick={() => adjustHp(delta)}
                className="flex-1 rounded border border-border bg-surface-elevated py-1.5 text-xs font-bold hover:border-accent cursor-pointer"
              >
                {delta > 0 ? `+${delta}` : delta}
              </button>
            ))}
            <input
              type="number"
              min={0}
              value={session.tempHp}
              onChange={(e) => patchSession({ tempHp: Math.max(0, Number(e.target.value) || 0) })}
              title="PV Temporários"
              placeholder="Temp"
              className="w-16 rounded border border-border bg-surface-elevated px-2 py-1.5 text-xs text-center"
            />
          </div>
        </div>

        {/* PE + PE Temp + Limite de Modificações */}
        <div className="rounded-lg border border-border bg-surface p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-xs uppercase tracking-wider font-semibold text-accent">
              <Zap className="w-4 h-4" /> Pontos de Ênfase (PE)
            </span>
            <span className="text-[11px] text-muted">
              Mod máx: <strong className="text-accent">+{computed.maxModificationEp} PE</strong>
            </span>
          </div>

          <div className="flex items-baseline justify-between">
            <div>
              <span className="text-3xl font-display font-bold text-accent">
                {session.currentEp}
              </span>
              <span className="text-sm text-muted"> / {computed.maxEp}</span>
              {session.tempEp > 0 && (
                <span className="ml-2 text-xs font-bold text-amber-300">
                  +{session.tempEp} temp
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            {[-2, -1, 1, 2].map((delta) => (
              <button
                key={delta}
                type="button"
                onClick={() => adjustEp(delta)}
                className="flex-1 rounded border border-border bg-surface-elevated py-1.5 text-xs font-bold hover:border-accent cursor-pointer"
              >
                {delta > 0 ? `+${delta}` : delta}
              </button>
            ))}
            <input
              type="number"
              min={0}
              value={session.tempEp}
              onChange={(e) => patchSession({ tempEp: Math.max(0, Number(e.target.value) || 0) })}
              title="PE Temporários"
              className="w-16 rounded border border-border bg-surface-elevated px-2 py-1.5 text-xs text-center"
            />
          </div>
        </div>

        {/* Catarse + Sombra + Morte */}
        <div className="rounded-lg border border-border bg-surface p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-xs uppercase tracking-wider font-semibold text-accent">
              <Flame className="w-4 h-4" /> Catarse ({session.catharsis}/5)
            </span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                disabled={session.catharsis <= 0}
                onClick={() => patchSession({ catharsis: session.catharsis - 1 })}
                className="p-1 rounded border border-border bg-surface-elevated disabled:opacity-40 cursor-pointer"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                disabled={session.catharsis >= 5}
                onClick={() => patchSession({ catharsis: session.catharsis + 1 })}
                className="p-1 rounded border border-border bg-surface-elevated disabled:opacity-40 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                disabled={session.catharsis <= 0}
                onClick={spendCatharsisForTempEp}
                title="Gastar 1 Catarse para ganhar 1d6 PE Temporários (ação livre)"
                className="px-2 py-1 rounded bg-accent text-accent-foreground text-[11px] font-bold disabled:opacity-40 cursor-pointer"
              >
                → 1d6 PE
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-1 border-t border-border/60">
            {/* Pontos de Sombra (5 irreversíveis) */}
            <div className="space-y-1">
              <span className="text-[11px] font-semibold text-muted flex items-center gap-1">
                <Sparkles className="w-3 h-3" /> Sombra ({session.shadowPointsSpent}/5)
              </span>
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() =>
                      patchSession({
                        shadowPointsSpent: session.shadowPointsSpent === n ? n - 1 : n,
                      })
                    }
                    className={`w-5 h-5 rounded-full border transition cursor-pointer ${
                      n <= session.shadowPointsSpent
                        ? 'bg-purple-600 border-purple-300'
                        : 'bg-surface-elevated border-border hover:border-purple-400'
                    }`}
                    title={`Ponto de Sombra ${n}`}
                  />
                ))}
              </div>
            </div>

            {/* Testes de Morte (3) */}
            <div className="space-y-1">
              <span className="text-[11px] font-semibold text-muted flex items-center gap-1">
                <Skull className="w-3 h-3" /> Morte ({session.deathSavesFailed}/3)
              </span>
              <div className="flex gap-1.5">
                {[1, 2, 3].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() =>
                      patchSession({
                        deathSavesFailed: session.deathSavesFailed === n ? n - 1 : n,
                      })
                    }
                    className={`w-5 h-5 rounded-full border transition cursor-pointer ${
                      n <= session.deathSavesFailed
                        ? 'bg-red-600 border-red-300'
                        : 'bg-surface-elevated border-border hover:border-red-400'
                    }`}
                    title={`Falha de Morte ${n}`}
                  />
                ))}
              </div>
            </div>
          </div>

          {computed.shadowHealingStatus !== 'normal' && (
            <p className="text-[11px] text-purple-300 flex items-center gap-1">
              <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
              {computed.shadowHealingStatus === 'blocked'
                ? '5 Pontos de Sombra gastos: não recupera PV por fontes mágicas!'
                : '3+ Pontos de Sombra gastos: cura mágica reduzida à metade.'}
            </p>
          )}
        </div>
      </div>

      {/* Condições Ativas */}
      <div className="rounded-lg border border-border bg-surface px-4 py-2.5 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setShowConditions((v) => !v)}
          className="text-xs font-semibold text-accent hover:underline cursor-pointer"
        >
          Condições ({session.activeConditionIds.length}) {showConditions ? '▲' : '▼'}
        </button>

        {session.activeConditionIds.map((id) => {
          const cond = dataRegistry.getConditionById(id);
          return (
            <button
              key={id}
              type="button"
              onClick={() => toggleCondition(id)}
              title={cond?.description}
              className="px-2 py-0.5 rounded-full bg-primary text-primary-foreground border border-accent/50 text-xs font-medium cursor-pointer"
            >
              {cond?.name ?? id} ×
            </button>
          );
        })}

        {showConditions && (
          <div className="w-full pt-2 mt-1 border-t border-border flex flex-wrap gap-1.5">
            {allConditions.map((cond) => {
              const active = session.activeConditionIds.includes(cond.id);
              return (
                <button
                  key={cond.id}
                  type="button"
                  onClick={() => toggleCondition(cond.id)}
                  title={cond.description}
                  className={`px-2.5 py-1 rounded text-xs border cursor-pointer ${
                    active
                      ? 'bg-primary text-primary-foreground border-accent'
                      : 'bg-surface-elevated border-border text-muted hover:text-foreground'
                  }`}
                >
                  {cond.name}
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
