import { useState } from 'react';
import { Save, X } from 'lucide-react';
import type { AttributeKey, ManualOverrides, SkyfallSheet } from '@/types';
import { ATTRIBUTE_KEYS } from '@/types';

interface Props {
  sheet: SkyfallSheet;
  onSave: (next: SkyfallSheet) => void;
  onClose: () => void;
}

export function EditOverridesDrawer({ sheet, onSave, onClose }: Props) {
  const [name, setName] = useState(sheet.name);
  const [pronouns, setPronouns] = useState(sheet.pronouns ?? '');
  const [playerName, setPlayerName] = useState(sheet.playerName ?? '');
  const [baseAttributes, setBaseAttributes] = useState({ ...sheet.baseAttributes });
  const [overrides, setOverrides] = useState<ManualOverrides>({
    ...(sheet.manualOverrides ?? {}),
  });

  const handleSave = () => {
    onSave({
      ...sheet,
      name: name.trim() || sheet.name,
      pronouns,
      playerName,
      baseAttributes,
      manualOverrides: overrides,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-xs">
      <div className="w-full max-w-md bg-surface border-l border-border h-full flex flex-col shadow-2xl">
        <header className="flex items-center justify-between px-5 py-4 border-b border-border bg-surface-elevated">
          <div>
            <h2 className="font-display text-lg font-bold">Edição Livre Pós-Wizard</h2>
            <p className="text-xs text-muted">
              Ajustes manuais sobrevivem a todos os recálculos automáticos.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-muted hover:text-foreground cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </header>

        <div className="flex-1 overflow-y-auto p-5 space-y-5 text-sm">
          <div className="space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-accent">
              Identidade
            </h3>
            <label className="block space-y-1">
              <span className="text-xs text-muted">Nome</span>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded border border-border bg-surface-elevated px-3 py-1.5 text-sm"
              />
            </label>
            <div className="grid grid-cols-2 gap-2">
              <label className="block space-y-1">
                <span className="text-xs text-muted">Pronomes</span>
                <input
                  type="text"
                  value={pronouns}
                  onChange={(e) => setPronouns(e.target.value)}
                  className="w-full rounded border border-border bg-surface-elevated px-2.5 py-1.5 text-xs"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-xs text-muted">Jogadore</span>
                <input
                  type="text"
                  value={playerName}
                  onChange={(e) => setPlayerName(e.target.value)}
                  className="w-full rounded border border-border bg-surface-elevated px-2.5 py-1.5 text-xs"
                />
              </label>
            </div>
          </div>

          <div className="space-y-2">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-accent">
              Atributos Base
            </h3>
            <div className="grid grid-cols-3 gap-2">
              {ATTRIBUTE_KEYS.map((attr: AttributeKey) => (
                <label
                  key={attr}
                  className="rounded border border-border bg-surface-elevated p-2 text-center"
                >
                  <span className="text-[11px] text-muted block">{attr}</span>
                  <input
                    type="number"
                    value={baseAttributes[attr]}
                    onChange={(e) =>
                      setBaseAttributes((prev) => ({
                        ...prev,
                        [attr]: Number(e.target.value) || 0,
                      }))
                    }
                    className="w-full bg-transparent text-center font-bold text-base focus:outline-none"
                  />
                </label>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-accent">
              Bônus Customizados (Mestre / Itens Especiais)
            </h3>
            <div className="grid grid-cols-2 gap-3 text-xs">
              {(
                [
                  ['bonusHp', 'Bônus de PV'],
                  ['bonusEp', 'Bônus de PE'],
                  ['bonusRd', 'Bônus de RD'],
                  ['bonusInitiative', 'Bônus de Iniciativa'],
                  ['bonusSpellAttack', 'Bônus Ataque Mágico'],
                ] as const
              ).map(([field, label]) => (
                <label key={field} className="space-y-1">
                  <span className="text-muted block">{label}</span>
                  <input
                    type="number"
                    value={overrides[field] ?? 0}
                    onChange={(e) =>
                      setOverrides((prev) => ({
                        ...prev,
                        [field]: Number(e.target.value) || 0,
                      }))
                    }
                    className="w-full rounded border border-border bg-surface-elevated px-2.5 py-1.5 font-semibold"
                  />
                </label>
              ))}
            </div>
          </div>
        </div>

        <footer className="p-4 border-t border-border bg-surface-elevated flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded border border-border text-xs font-semibold cursor-pointer"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-accent text-accent-foreground text-xs font-bold cursor-pointer"
          >
            <Save className="w-4 h-4" /> Salvar Alterações
          </button>
        </footer>
      </div>
    </div>
  );
}
