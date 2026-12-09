import { useState } from 'react';
import { PackagePlus, Search, Trash2 } from 'lucide-react';
import { dataRegistry } from '@/data/registry';
import { getMaxVolume, type CreationWizardState } from '@/engine';
import type { EquipmentItemDefinition, InventoryItem } from '@/types';

interface Props {
  state: CreationWizardState;
  onChange: (patch: Partial<CreationWizardState>) => void;
}

function toInventoryItem(def: EquipmentItemDefinition): InventoryItem {
  return {
    instanceId: crypto.randomUUID(),
    catalogId: def.id,
    name: def.name,
    category: def.category,
    quantity: 1,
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

export function EquipmentStep({ state, onChange }: Props) {
  const [query, setQuery] = useState('');
  const catalog = dataRegistry.getEquipment();
  const cls = state.classId ? dataRegistry.getClassById(state.classId) : undefined;
  const bg = state.backgroundId ? dataRegistry.getBackgroundById(state.backgroundId) : undefined;

  const inventory = state.initialInventory ?? [];
  const maxVolume = getMaxVolume(state.baseAttributes.FOR);
  const usedVolume = inventory.reduce((sum, it) => sum + it.volume * it.quantity, 0);

  const addCatalogItem = (def: EquipmentItemDefinition) => {
    onChange({ initialInventory: [...inventory, toInventoryItem(def)] });
  };

  const removeItem = (instanceId: string) => {
    onChange({
      initialInventory: inventory.filter((it) => it.instanceId !== instanceId),
    });
  };

  const applyRecommendedKit = () => {
    const kitIds =
      state.classId === 'combatente'
        ? ['cota-malha', 'espada-longa', 'escudo-leve', 'machadinha']
        : state.classId === 'especialista'
          ? ['armadura-couro', 'adaga', 'arco-curto', 'aljava-flechas']
          : ['bastao-curto', 'bolsa-componentes', 'pocao-cura'];
    const items = kitIds
      .map((id) => dataRegistry.getEquipmentById(id))
      .filter((d): d is EquipmentItemDefinition => Boolean(d))
      .map(toInventoryItem);
    onChange({ initialInventory: items, initialTrocados: 20 });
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
                usedVolume > maxVolume ? 'text-red-400' : 'text-accent'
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
                className="inline-flex items-center gap-2 rounded-md border border-border bg-surface px-2.5 py-1.5 text-xs"
              >
                <span className="font-medium">{it.name}</span>
                <span className="text-muted">Vol {it.volume}</span>
                <button
                  type="button"
                  onClick={() => removeItem(it.instanceId)}
                  className="text-muted hover:text-red-400 cursor-pointer"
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

export function DetailsStep({ state, onChange }: Props) {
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

        <label className="space-y-1.5 block">
          <span className="text-xs font-semibold uppercase tracking-wider text-muted">
            Pronomes
          </span>
          <input
            type="text"
            value={state.pronouns ?? ''}
            onChange={(e) => onChange({ pronouns: e.target.value })}
            placeholder="Ex: ela/dela, ele/dele, elu/delu"
            className="w-full rounded-md border border-border bg-surface-elevated px-3 py-2.5 text-sm focus:outline-none focus:border-accent"
          />
        </label>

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
            Frase de Apresentação (p. 64)
          </span>
          <textarea
            rows={2}
            value={state.presentationPhrase ?? ''}
            onChange={(e) => onChange({ presentationPhrase: e.target.value })}
            placeholder="Ex: Marina Vitz é uma elfa do outono, combatente arqueira..."
            className="w-full rounded-md border border-border bg-surface-elevated px-3 py-2 text-sm focus:outline-none focus:border-accent"
          />
        </label>
      </div>
    </div>
  );
}
