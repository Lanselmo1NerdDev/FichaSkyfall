import { useState } from 'react';
import { BedDouble, Coffee, Loader2, X } from 'lucide-react';
import { rulesApi } from '@/services';
import type { SkyfallSheet } from '@/types';

interface Props {
  sheet: SkyfallSheet;
  onApply: (next: SkyfallSheet) => void | Promise<void>;
  onClose: () => void;
}

export function RestModal({ sheet, onApply, onClose }: Props) {
  const prof = sheet.computed.proficiencyBonus;
  const availableHitDice = Math.max(
    0,
    sheet.computed.totalHitDice - sheet.session.hitDiceUsed
  );
  const maxSpendable = Math.min(prof, availableHitDice);
  const [diceToSpend, setDiceToSpend] = useState(Math.min(1, maxSpendable));
  const [feedback, setFeedback] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleShortRest = async () => {
    setLoading(true);
    setFeedback(null);
    try {
      const res = await rulesApi.applyShortRest(sheet, diceToSpend);
      if (res.warning) {
        setFeedback(res.warning);
        return;
      }
      await onApply(res.sheet);
      onClose();
    } catch (err) {
      setFeedback(
        err instanceof Error
          ? err.message
          : 'Erro ao calcular Descanso Curto no backend.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleLongRest = async () => {
    setLoading(true);
    setFeedback(null);
    try {
      const res = await rulesApi.applyLongRest(sheet);
      await onApply(res.sheet);
      onClose();
    } catch (err) {
      setFeedback(
        err instanceof Error
          ? err.message
          : 'Erro ao calcular Descanso Longo no backend.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
      <div className="w-full max-w-lg rounded-lg border border-border bg-surface p-6 space-y-5 shadow-2xl">
        <header className="flex items-center justify-between border-b border-border pb-3">
          <h2 className="font-display text-xl font-bold">Cena de Descanso (p. 60)</h2>
          <button
            type="button"
            onClick={onClose}
            className="p-1 text-muted hover:text-foreground cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </header>

        {feedback && (
          <p className="text-xs skyfall-alert-warning rounded p-2.5">
            {feedback}
          </p>
        )}

        {/* Descanso Curto */}
        <div className="rounded-lg border border-border bg-surface-elevated p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-sm flex items-center gap-2">
              <Coffee className="w-4 h-4 text-accent" /> Descanso Curto (10 min – 1h)
            </h3>
            <span className="text-xs text-muted">
              Usados: {sheet.session.shortRestsSinceLong}/2
            </span>
          </div>
          <p className="text-xs text-muted">
            Gaste até <strong>{maxSpendable}</strong> Dado(s) de Vida (+CON cada) e recupere{' '}
            <strong>{prof + prof * diceToSpend} PE</strong>.
          </p>

          <div className="flex items-center justify-between gap-3">
            <label className="text-xs flex items-center gap-2">
              Dados de Vida a gastar:
              <input
                type="number"
                min={0}
                max={maxSpendable}
                value={diceToSpend}
                onChange={(e) =>
                  setDiceToSpend(
                    Math.max(0, Math.min(maxSpendable, Number(e.target.value) || 0))
                  )
                }
                className="w-16 rounded border border-border bg-surface px-2 py-1 text-center font-bold"
              />
            </label>
            <button
              type="button"
              disabled={sheet.session.shortRestsSinceLong >= 2 || loading}
              onClick={() => void handleShortRest()}
              className="inline-flex items-center gap-1.5 rounded-md bg-primary text-primary-foreground px-4 py-2 text-xs font-semibold disabled:opacity-40 hover:brightness-110 cursor-pointer"
            >
              {loading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              Fazer Descanso Curto
            </button>
          </div>
        </div>

        {/* Descanso Longo */}
        <div className="rounded-lg border border-accent/40 bg-surface-elevated p-4 space-y-3">
          <h3 className="font-semibold text-sm flex items-center gap-2 text-accent">
            <BedDouble className="w-4 h-4" />{' '}
            {sheet.legacyId === 'elfe'
              ? 'Descanso Longo (4h — Meditação)'
              : 'Descanso Longo (6h)'}
          </h3>
          <p className="text-xs text-muted">
            Recupera <strong>todos os PV</strong>, <strong>todos os PE</strong>,{' '}
            <strong>+{prof} Dados de Vida</strong> e zera o contador de descansos curtos.
          </p>
          <button
            type="button"
            disabled={loading}
            onClick={() => void handleLongRest()}
            className="w-full inline-flex items-center justify-center gap-1.5 rounded-md bg-accent text-accent-foreground py-2 text-xs font-bold hover:brightness-110 cursor-pointer disabled:opacity-40"
          >
            {loading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            Fazer Descanso Longo
          </button>
        </div>
      </div>
    </div>
  );
}
