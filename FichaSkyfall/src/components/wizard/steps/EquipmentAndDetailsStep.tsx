import { useState } from 'react';
import { Check, PackagePlus, Search, Trash2 } from 'lucide-react';
import { dataRegistry } from '@/data/registry';
import type {
  ClassId,
  CreationWizardState,
  EquipmentItemDefinition,
  InventoryItem,
  RecommendedKitItem,
} from '@/types';

interface Props {
  state: CreationWizardState;
  onChange: (patch: Partial<CreationWizardState>) => void;
  maxVolume?: number;
  usedVolume?: number;
}

function toInventoryItem(
  def: EquipmentItemDefinition,
  quantity = 1
): InventoryItem {
  return {
    instanceId: crypto.randomUUID(),
    catalogId: def.id,
    name: def.name,
    category: def.category,
    quantity,
    volume: def.volume,
    descriptors: [...def.descriptors],
    damage: def.damage,
    damageType: def.damageType,
    range: def.range,
    isRanged: def.isRanged,
    hands: def.hands,
    damageReduction: def.damageReduction,
    description: def.description,
  };
}

function resolveRecommendedEntry(entry: RecommendedKitItem): InventoryItem | null {
  const quantity = entry.quantity ?? 1;
  if ('catalogId' in entry) {
    const def = dataRegistry.getEquipmentById(entry.catalogId);
    return def ? toInventoryItem(def, quantity) : null;
  }
  return {
    instanceId: crypto.randomUUID(),
    name: entry.name,
    category: entry.category,
    quantity,
    volume: entry.volume,
    descriptors: entry.descriptors ? [...entry.descriptors] : ['ANTECEDENTE'],
    description: entry.description,
  };
}

export function parseDiceAverage(formula?: string): number {
  if (!formula) return 0;
  const trimmed = formula.trim();
  const diceMatch = /^(\d+)d(\d+)(?:\s*([+-])\s*(\d+))?$/i.exec(trimmed);
  if (diceMatch) {
    const count = Number(diceMatch[1]);
    const sides = Number(diceMatch[2]);
    const sign = diceMatch[3];
    const bonus = diceMatch[4] ? Number(diceMatch[4]) : 0;
    const avgDice = Math.floor((count * (sides + 1)) / 2);
    return Math.max(0, avgDice + (sign === '-' ? -bonus : bonus));
  }
  const plainNumber = Number(trimmed);
  return Number.isFinite(plainNumber) ? Math.max(0, Math.floor(plainNumber)) : 0;
}

export function buildRecommendedKit(
  classId?: ClassId,
  backgroundId?: string
): { items: InventoryItem[]; trocados: number } {
  const cls = classId ? dataRegistry.getClassById(classId) : undefined;
  const bg = backgroundId ? dataRegistry.getBackgroundById(backgroundId) : undefined;

  const classKitIds =
    classId === 'combatente'
      ? ['cota-malha', 'espada-longa', 'escudo-leve', 'machadinha']
      : classId === 'especialista'
        ? ['armadura-couro', 'adaga', 'arco-curto', 'aljava-flechas']
        : classId === 'ocultista'
          ? ['bastao-curto', 'bolsa-componentes', 'pocao-cura']
          : [];

  const classItems = classKitIds
    .map((id) => dataRegistry.getEquipmentById(id))
    .filter((d): d is EquipmentItemDefinition => Boolean(d))
    .map((def) => toInventoryItem(def));

  const backgroundItems = (bg?.recommendedEquipment ?? [])
    .map(resolveRecommendedEntry)
    .filter((item): item is InventoryItem => Boolean(item));

  const classTrocados = parseDiceAverage(cls?.initialCurrencyDice);
  const bgTrocados =
    bg && !bg.currencyIsInItems ? parseDiceAverage(bg.initialCurrencyDice) : 0;
  const trocados = classTrocados + bgTrocados || 20;

  return {
    items: [...classItems, ...backgroundItems],
    trocados,
  };
}

export function EquipmentStep({
  state,
  onChange,
  maxVolume = 16,
  usedVolume: usedVolumeFromBackend,
}: Props) {
  const [query, setQuery] = useState('');
  const catalog = dataRegistry.getEquipment();
  const cls = state.classId ? dataRegistry.getClassById(state.classId) : undefined;
  const bg = state.backgroundId ? dataRegistry.getBackgroundById(state.backgroundId) : undefined;

  const inventory = state.initialInventory ?? [];
  const usedVolume = usedVolumeFromBackend ?? 0;

  const addCatalogItem = (def: EquipmentItemDefinition) => {
    onChange({ initialInventory: [...inventory, toInventoryItem(def)] });
  };

  const removeItem = (instanceId: string) => {
    onChange({
      initialInventory: inventory.filter((it) => it.instanceId !== instanceId),
    });
  };

  const applyRecommendedKit = () => {
    const kit = buildRecommendedKit(state.classId, state.backgroundId);
    onChange({ initialInventory: kit.items, initialTrocados: kit.trocados });
  };

  const filtered = catalog.filter((item) =>
    item.name.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-bold">Equipamento Inicial</h2>
          <p className="text-sm text-muted mt-1">
            Adicione seu equipamento inicial de Classe e Antecedente ou escolha do catálogo.
          </p>
        </div>
        <button
          type="button"
          onClick={applyRecommendedKit}
          className="inline-flex items-center gap-2 rounded-md bg-primary text-primary-foreground px-3.5 py-2 text-xs font-semibold hover:brightness-110 cursor-pointer"
        >
          <PackagePlus className="w-4 h-4 text-accent" /> Aplicar Kit Recomendado
        </button>
      </div>

      {/* Referência das opções do livro */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
        {cls && (
          <div className="rounded-lg border border-border bg-surface-elevated p-3 space-y-1">
            <span className="font-semibold text-accent block">Opções de {cls.name}:</span>
            <ul className="list-disc pl-4 space-y-0.5 text-muted">
              {cls.initialEquipmentOptions.map((opt) => (
                <li key={opt}>{opt}</li>
              ))}
            </ul>
          </div>
        )}
        {bg && (
          <div className="rounded-lg border border-border bg-surface-elevated p-3 space-y-1">
            <span className="font-semibold text-accent block">Antecedente ({bg.name}):</span>
            <p className="text-muted">{bg.initialEquipmentText}</p>
          </div>
        )}
      </div>

      {/* Mochila + Volume */}
      <div className="rounded-lg border border-border bg-surface-elevated p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-semibold">
            Na Mochila ({inventory.length} itens)
          </h3>
          <div className="flex items-center gap-4 text-xs">
            <span>
              Trocados (T$):{' '}
              <input
                type="number"
                value={state.initialTrocados ?? 20}
                onChange={(e) => onChange({ initialTrocados: Number(e.target.value) || 0 })}
                className="w-20 ml-1 rounded border border-border bg-surface px-2 py-1 text-right font-semibold"
              />
            </span>
            <span
              className={`font-bold ${
                usedVolume > maxVolume ? 'text-danger' : 'text-accent'
              }`}
            >
              Volume: {usedVolume} / {maxVolume}
            </span>
          </div>
        </div>

        {inventory.length === 0 ? (
          <p className="text-xs text-muted py-2">
            Nenhum item adicionado ainda. Use o Kit Recomendado ou adicione itens abaixo.
          </p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {inventory.map((it) => (
              <div
                key={it.instanceId}
                title={it.description}
                className="inline-flex items-center gap-2 rounded-md border border-border bg-surface px-2.5 py-1.5 text-xs"
              >
                <span className="font-medium">
                  {it.name}
                  {it.quantity > 1 ? ` ×${it.quantity}` : ''}
                </span>
                <span className="text-muted">Vol {it.volume * it.quantity}</span>
                <button
                  type="button"
                  onClick={() => removeItem(it.instanceId)}
                  className="text-muted hover:text-danger cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Catálogo para adicionar */}
      <div className="space-y-2">
        <div className="relative">
          <Search className="w-4 h-4 text-muted absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar arma, armadura, escudo ou item..."
            className="w-full rounded-md border border-border bg-surface-elevated pl-9 pr-3 py-2 text-sm focus:outline-none focus:border-accent"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 max-h-64 overflow-y-auto pr-1">
          {filtered.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => addCatalogItem(item)}
              className="text-left rounded-md border border-border bg-surface-elevated p-2.5 hover:border-accent transition cursor-pointer flex items-center justify-between gap-2"
            >
              <div>
                <div className="text-xs font-semibold">{item.name}</div>
                <div className="text-[11px] text-muted">
                  {item.damage ? `Dano ${item.damage}` : item.damageReduction ? `RD ${item.damageReduction}` : 'Item'} · Vol {item.volume} · T$ {item.priceTrocados}
                </div>
              </div>
              <span className="text-xs font-bold text-accent">+</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

const PRONOUN_OPTIONS = ['Ela / Dela', 'Ele / Dele', 'Elu / Delu'] as const;

function normalizePronounToken(value: string): string {
  return value.toLowerCase().replace(/\s+/g, '');
}

function parseSelectedPronouns(pronouns?: string): Set<string> {
  if (!pronouns) return new Set();
  const tokens = pronouns
    .split(',')
    .map((part) => normalizePronounToken(part))
    .filter(Boolean);
  const selected = new Set<string>();
  for (const option of PRONOUN_OPTIONS) {
    if (tokens.includes(normalizePronounToken(option))) {
      selected.add(option);
    }
  }
  return selected;
}

export function DetailsStep({ state, onChange }: Props) {
  const selectedPronouns = parseSelectedPronouns(state.pronouns);

  const togglePronoun = (option: (typeof PRONOUN_OPTIONS)[number]) => {
    const next = new Set(selectedPronouns);
    if (next.has(option)) {
      next.delete(option);
    } else {
      next.add(option);
    }
    const formatted = PRONOUN_OPTIONS.filter((opt) => next.has(opt)).join(', ');
    onChange({ pronouns: formatted || undefined });
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold">Detalhes Finais & Apresentação</h2>
        <p className="text-sm text-muted mt-1">
          Dê um nome e personalidade à sua personagem antes de finalizar a ficha.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <label className="space-y-1.5 block">
          <span className="text-xs font-semibold uppercase tracking-wider text-accent">
            Nome da Personagem *
          </span>
          <input
            type="text"
            value={state.name ?? ''}
            onChange={(e) => onChange({ name: e.target.value })}
            placeholder="Ex: Marina Vitz"
            className="w-full rounded-md border border-border bg-surface-elevated px-3 py-2.5 text-sm focus:outline-none focus:border-accent"
          />
        </label>

        <fieldset className="space-y-1.5">
          <legend className="text-xs font-semibold uppercase tracking-wider text-muted">
            Pronomes
          </legend>
          <div className="flex flex-wrap gap-2">
            {PRONOUN_OPTIONS.map((option) => {
              const checked = selectedPronouns.has(option);
              return (
                <label
                  key={option}
                  className={`flex-1 min-w-[104px] inline-flex items-center justify-center gap-2 rounded-md border px-2.5 py-2.5 text-xs font-medium transition cursor-pointer select-none focus-within:ring-2 focus-within:ring-accent ${
                    checked
                      ? 'border-accent bg-primary/25 ring-1 ring-accent text-foreground'
                      : 'border-border bg-surface-elevated text-muted hover:border-accent/50 hover:text-foreground'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => togglePronoun(option)}
                    className="sr-only"
                  />
                  <span
                    aria-hidden="true"
                    className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 transition ${
                      checked
                        ? 'bg-primary border-accent text-primary-foreground'
                        : 'bg-surface border-border'
                    }`}
                  >
                    {checked && <Check className="w-3 h-3" />}
                  </span>
                  <span className="whitespace-nowrap">{option}</span>
                </label>
              );
            })}
          </div>
        </fieldset>

        <label className="space-y-1.5 block sm:col-span-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-muted">
            Nome do(a) Jogadore
          </span>
          <input
            type="text"
            value={state.playerName ?? ''}
            onChange={(e) => onChange({ playerName: e.target.value })}
            placeholder="Seu nome"
            className="w-full rounded-md border border-border bg-surface-elevated px-3 py-2.5 text-sm focus:outline-none focus:border-accent"
          />
        </label>

        <label className="space-y-1.5 block sm:col-span-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-muted">
            Motivação / O que busca em Opath?
          </span>
          <textarea
            rows={2}
            value={state.motivation ?? ''}
            onChange={(e) => onChange({ motivation: e.target.value })}
            placeholder="Objetivos, medos, laços com o grupo..."
            className="w-full rounded-md border border-border bg-surface-elevated px-3 py-2 text-sm focus:outline-none focus:border-accent"
          />
        </label>

        <label className="space-y-1.5 block sm:col-span-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-muted">
            Descrição do Personagem
          </span>
          <textarea
            rows={3}
            value={state.presentationPhrase ?? ''}
            onChange={(e) => onChange({ presentationPhrase: e.target.value })}
            placeholder="Ex: Aparência, personalidade, vestimentas, trejeitos ou história marcante..."
            className="w-full rounded-md border border-border bg-surface-elevated px-3 py-2 text-sm focus:outline-none focus:border-accent"
          />
        </label>
      </div>
    </div>
  );
}
