import { useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronUp,
  Coins,
  Dices,
  PackageX,
  Search,
  Shuffle,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { dataRegistry } from '@/data/registry';
import { rulesApi } from '@/services';
import type {
  BackgroundEquipmentChoices,
  CampaignRestrictions,
  ClassEquipmentChoices,
  CreationWizardState,
  EquipmentItemDefinition,
  HeritageEquipmentChoices,
  InitialCurrencyRollState,
} from '@/types';
import {
  buildQuickRandomKit,
  buildRecommendedKit,
  computeInitialCurrencyBreakdown,
  getAboveLevel1BonusTrocados,
  getBackgroundEquipmentChoiceSlots,
  getMartialWeaponOptions,
  getRangedAmmoCatalogId,
  getSimpleWeaponOptions,
  isBackgroundManagedItem,
  isClassManagedItem,
  isHeritageManagedItem,
  parseDiceAverage,
  parseDiceSpec,
  reconcileInitialInventory,
  rollDiceFormulaLocally,
  toInventoryItem,
} from '../initialEquipment';

export {
  buildQuickRandomKit,
  buildRecommendedKit,
  getAboveLevel1BonusTrocados,
  parseDiceAverage,
};

interface Props {
  state: CreationWizardState;
  onChange: (patch: Partial<CreationWizardState>) => void;
  maxVolume?: number;
  usedVolume?: number;
  restrictions?: CampaignRestrictions;
}

export function EquipmentStep({
  state,
  onChange,
  maxVolume = 16,
  usedVolume: usedVolumeFromBackend,
  restrictions,
}: Props) {
  const [query, setQuery] = useState('');
  const [catalogOpen, setCatalogOpen] = useState(false);
  const [rollingSource, setRollingSource] = useState<'class' | 'background' | null>(
    null
  );
  const catalog = dataRegistry.getEquipment(restrictions);
  const cls = state.classId ? dataRegistry.getClassById(state.classId) : undefined;
  const bg = state.backgroundId
    ? dataRegistry.getBackgroundById(state.backgroundId)
    : undefined;

  const inventory = state.initialInventory ?? [];
  const liveUsedVolume = inventory.reduce(
    (sum, item) => sum + item.volume * item.quantity,
    0
  );
  const usedVolume =
    inventory.length > 0 ? liveUsedVolume : (usedVolumeFromBackend ?? 0);

  const classChoices: ClassEquipmentChoices = state.classEquipmentChoices ?? {};
  const bgChoices: BackgroundEquipmentChoices =
    state.backgroundEquipmentChoices ?? {};
  const heritageEquipChoices: HeritageEquipmentChoices =
    state.heritageEquipmentChoices ?? {};
  const isOutono = state.heritageId === 'elfe-outono';
  const targetLevel = state.targetLevel ?? 1;
  const bgChoiceSlots = getBackgroundEquipmentChoiceSlots(
    state.backgroundId,
    state.classId
  );
  const simpleWeapons = getSimpleWeaponOptions();
  const martialWeapons = getMartialWeaponOptions();
  const allArmors = catalog.filter(
    (item) => item.category === 'armadura_leve' || item.category === 'armadura_pesada'
  );
  const allWeapons = catalog.filter(
    (item) =>
      (item.category === 'arma_simples' ||
        item.category === 'arma_marcial' ||
        item.category === 'arma_fogo' ||
        item.category === 'arma_regional') &&
      item.id !== 'ataque-desarmado'
  );
  const isProficientMartial = Boolean(
    cls?.weaponProficiencies.some((p) => p.toLowerCase() === 'armas marciais')
  );
  const currencyBreakdown = computeInitialCurrencyBreakdown(state);

  const applyClassChoices = (nextChoices: ClassEquipmentChoices) => {
    const nextInventory = reconcileInitialInventory(inventory, {
      classId: state.classId,
      classEquipmentChoices: nextChoices,
      backgroundId: state.backgroundId,
      backgroundEquipmentChoices: bgChoices,
      heritageId: state.heritageId,
      heritageEquipmentChoices: heritageEquipChoices,
      targetLevel,
    });
    onChange({
      classEquipmentChoices: nextChoices,
      initialInventory: nextInventory,
    });
  };

  const applyBgChoices = (nextBgChoices: BackgroundEquipmentChoices) => {
    const nextInventory = reconcileInitialInventory(inventory, {
      classId: state.classId,
      classEquipmentChoices: classChoices,
      backgroundId: state.backgroundId,
      backgroundEquipmentChoices: nextBgChoices,
      heritageId: state.heritageId,
      heritageEquipmentChoices: heritageEquipChoices,
      targetLevel,
    });
    onChange({
      backgroundEquipmentChoices: nextBgChoices,
      initialInventory: nextInventory,
    });
  };

  const applyHeritageEquipChoices = (nextHeritageChoices: HeritageEquipmentChoices) => {
    const nextInventory = reconcileInitialInventory(inventory, {
      classId: state.classId,
      classEquipmentChoices: classChoices,
      backgroundId: state.backgroundId,
      backgroundEquipmentChoices: bgChoices,
      heritageId: state.heritageId,
      heritageEquipmentChoices: nextHeritageChoices,
      targetLevel,
    });
    onChange({
      heritageEquipmentChoices: nextHeritageChoices,
      initialInventory: nextInventory,
    });
  };

  const applyCurrencyPatch = (nextCurrency: InitialCurrencyRollState) => {
    const nextBreakdown = computeInitialCurrencyBreakdown({
      ...state,
      currencyChoices: nextCurrency,
    });
    onChange({
      currencyChoices: nextCurrency,
      initialTrocados: nextBreakdown.total,
    });
  };

  const handleRollCurrency = async (source: 'class' | 'background') => {
    const formula =
      source === 'class'
        ? currencyBreakdown.classFormula
        : currencyBreakdown.backgroundFormula;
    if (!formula) return;
    setRollingSource(source);
    try {
      const spec = parseDiceSpec(formula);
      let rolls: number[] = [];
      let total = parseDiceAverage(formula);
      if (spec) {
        try {
          const res = await rulesApi.rollDice({
            label:
              source === 'class'
                ? `Dinheiro Inicial (${cls?.name ?? 'Classe'})`
                : `Dinheiro Inicial (${bg?.name ?? 'Antecedente'})`,
            kind: 'custom',
            modifier: spec.bonus,
            diceCount: spec.count,
            diceSides: spec.sides,
          });
          rolls = res.rolls;
          total = Math.max(0, res.total);
        } catch {
          const local = rollDiceFormulaLocally(formula);
          rolls = local.rolls;
          total = local.total;
        }
      }
      const prev = state.currencyChoices ?? {};
      if (source === 'class') {
        applyCurrencyPatch({
          ...prev,
          classMode: 'roll',
          classRolledTotal: total,
          classRolls: rolls,
        });
      } else {
        applyCurrencyPatch({
          ...prev,
          backgroundMode: 'roll',
          backgroundRolledTotal: total,
          backgroundRolls: rolls,
        });
      }
    } finally {
      setRollingSource(null);
    }
  };

  const addCatalogItem = (def: EquipmentItemDefinition) => {
    onChange({ initialInventory: [...inventory, toInventoryItem(def)] });
  };

  const removeItem = (instanceId: string) => {
    onChange({
      initialInventory: inventory.filter((it) => it.instanceId !== instanceId),
    });
  };

  const applyQuickKit = () => {
    const kit = buildQuickRandomKit(
      state.classId,
      state.backgroundId,
      state.targetLevel ?? 1
    );
    const manualItems = inventory.filter(
      (item) =>
        !isBackgroundManagedItem(item) &&
        !isClassManagedItem(item) &&
        !isHeritageManagedItem(item)
    );
    const nextInventory = reconcileInitialInventory(manualItems, {
      classId: state.classId,
      classEquipmentChoices: kit.classEquipmentChoices,
      backgroundId: state.backgroundId,
      backgroundEquipmentChoices: kit.backgroundEquipmentChoices,
      heritageId: state.heritageId,
      heritageEquipmentChoices: heritageEquipChoices,
      targetLevel,
    });
    onChange({
      classEquipmentChoices: kit.classEquipmentChoices,
      backgroundEquipmentChoices: kit.backgroundEquipmentChoices,
      currencyChoices: {
        classMode: 'average',
        backgroundMode: 'average',
      },
      initialInventory: nextInventory,
      initialTrocados: kit.trocados,
    });
  };

  const handleStartWithoutItems = () => {
    onChange({
      classEquipmentChoices: {},
      backgroundEquipmentChoices: undefined,
      heritageEquipmentChoices: undefined,
      initialInventory: [],
    });
  };

  const filtered = catalog.filter((item) =>
    item.name.toLowerCase().includes(query.toLowerCase())
  );

  const displayedTrocados =
    state.initialTrocados ?? (currencyBreakdown.total || 20);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-bold">Equipamento Inicial</h2>
          <p className="text-sm text-muted mt-1">
            Os itens do seu Antecedente já são aplicados automaticamente. Escolha os
            conjuntos da sua Classe, defina o dinheiro inicial (média ou rolagem) ou use
            o Kit Rápido.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={applyQuickKit}
            className="inline-flex items-center gap-2 rounded-md bg-primary text-primary-foreground px-3.5 py-2 text-xs font-semibold hover:brightness-110 cursor-pointer"
          >
            <Shuffle className="w-4 h-4 text-accent" /> Aplicar Kit Rápido
          </button>
          <button
            type="button"
            onClick={handleStartWithoutItems}
            className="inline-flex items-center gap-2 rounded-md border border-border bg-surface-elevated text-foreground px-3.5 py-2 text-xs font-semibold hover:border-danger/60 hover:text-danger transition cursor-pointer"
          >
            <PackageX className="w-4 h-4" /> Começar sem Itens
          </button>
        </div>
      </div>

      {/* Preview em tempo real: Na Mochila */}
      <div
        className="rounded-lg border border-border bg-surface-elevated p-4 space-y-3"
        aria-label="Pré-visualização da mochila"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-semibold">
            Na Mochila ({inventory.length}{' '}
            {inventory.length === 1 ? 'item' : 'itens'})
          </h3>
          <div className="flex items-center gap-4 text-xs">
            <span>
              Trocados (T$):{' '}
              <input
                type="number"
                aria-label="Trocados iniciais"
                value={displayedTrocados}
                onChange={(e) =>
                  onChange({ initialTrocados: Number(e.target.value) || 0 })
                }
                className="w-24 ml-1 rounded border border-border bg-surface px-2 py-1 text-right font-semibold"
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
            Nenhum item adicionado ainda. Escolha as opções da sua classe abaixo ou use o
            Kit Recomendado.
          </p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {inventory.map((it) => {
              const sourceLabel = isClassManagedItem(it)
                ? 'Classe'
                : isBackgroundManagedItem(it)
                  ? 'Antecedente'
                  : null;
              return (
                <div
                  key={it.instanceId}
                  title={it.description}
                  className="inline-flex items-center gap-2 rounded-md border border-border bg-surface px-2.5 py-1.5 text-xs"
                >
                  <span className="font-medium">
                    {it.name}
                    {it.quantity > 1 ? ` ×${it.quantity}` : ''}
                  </span>
                  {sourceLabel && (
                    <span className="text-[10px] uppercase tracking-wider px-1.5 py-0.5 rounded bg-primary/10 text-accent font-semibold">
                      {sourceLabel}
                    </span>
                  )}
                  <span className="text-muted">Vol {it.volume * it.quantity}</span>
                  <button
                    type="button"
                    aria-label={`Remover ${it.name}`}
                    onClick={() => removeItem(it.instanceId)}
                    className="text-muted hover:text-danger cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Escolhas de Equipamento da Classe */}
      {cls && (
        <div className="rounded-lg border border-border bg-surface-elevated/70 p-4 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/70 pb-2.5">
            <div>
              <h3 className="text-sm font-semibold uppercase tracking-wider text-accent">
                Equipamentos da Classe — {cls.name}
              </h3>
              <p className="text-xs text-muted mt-0.5">
                Selecione uma opção em cada conjunto. Ao trocar de opção, os itens na
                mochila são substituídos automaticamente.
              </p>
            </div>
          </div>

          {cls.id === 'combatente' && (
            <div className="space-y-4">
              {/* Conjunto 1 */}
              <div className="space-y-2" aria-label="Conjunto 1 de Combatente">
                <p className="text-xs font-semibold text-foreground">
                  1º Conjunto — Armadura / Combate à Distância
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    aria-pressed={classChoices.combatenteSet1 === 'a'}
                    onClick={() =>
                      applyClassChoices({ ...classChoices, combatenteSet1: 'a' })
                    }
                    className={`text-left rounded-md border p-3 text-xs transition cursor-pointer ${
                      classChoices.combatenteSet1 === 'a'
                        ? 'border-accent bg-primary/25 ring-1 ring-accent'
                        : 'border-border bg-surface hover:border-accent/50'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="font-semibold">(a) Cota de malha</span>
                      {classChoices.combatenteSet1 === 'a' && (
                        <Check className="w-4 h-4 text-accent shrink-0" />
                      )}
                    </div>
                    <p className="text-[11px] text-muted mt-1">
                      Armadura Pesada · RD 3 · Vol 3
                    </p>
                  </button>
                  <button
                    type="button"
                    aria-pressed={classChoices.combatenteSet1 === 'b'}
                    onClick={() =>
                      applyClassChoices({ ...classChoices, combatenteSet1: 'b' })
                    }
                    className={`text-left rounded-md border p-3 text-xs transition cursor-pointer ${
                      classChoices.combatenteSet1 === 'b'
                        ? 'border-accent bg-primary/25 ring-1 ring-accent'
                        : 'border-border bg-surface hover:border-accent/50'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="font-semibold">
                        (b) Armadura de couro batido, arco longo e aljava com flechas
                      </span>
                      {classChoices.combatenteSet1 === 'b' && (
                        <Check className="w-4 h-4 text-accent shrink-0" />
                      )}
                    </div>
                    <p className="text-[11px] text-muted mt-1">
                      Armadura Leve (RD 2) + Arco Longo (1d8) + 20 flechas
                    </p>
                  </button>
                </div>
              </div>

              {/* Conjunto 2 */}
              <div className="space-y-2" aria-label="Conjunto 2 de Combatente">
                <p className="text-xs font-semibold text-foreground">
                  2º Conjunto — Armas Marciais e Escudo
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    aria-pressed={classChoices.combatenteSet2 === 'a'}
                    onClick={() => {
                      const prevWeapons = classChoices.combatenteSet2Weapons ?? [];
                      applyClassChoices({
                        ...classChoices,
                        combatenteSet2: 'a',
                        combatenteSet2Weapons: prevWeapons[0] ? [prevWeapons[0]] : [],
                      });
                    }}
                    className={`text-left rounded-md border p-3 text-xs transition cursor-pointer ${
                      classChoices.combatenteSet2 === 'a'
                        ? 'border-accent bg-primary/25 ring-1 ring-accent'
                        : 'border-border bg-surface hover:border-accent/50'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="font-semibold">
                        (a) 1 arma marcial e 1 escudo leve
                      </span>
                      {classChoices.combatenteSet2 === 'a' && (
                        <Check className="w-4 h-4 text-accent shrink-0" />
                      )}
                    </div>
                    <p className="text-[11px] text-muted mt-1">
                      Escolha 1 arma marcial abaixo + Escudo Leve (RD 1)
                    </p>
                  </button>
                  <button
                    type="button"
                    aria-pressed={classChoices.combatenteSet2 === 'b'}
                    onClick={() =>
                      applyClassChoices({
                        ...classChoices,
                        combatenteSet2: 'b',
                        combatenteSet2Weapons: (
                          classChoices.combatenteSet2Weapons ?? []
                        ).slice(0, 2),
                      })
                    }
                    className={`text-left rounded-md border p-3 text-xs transition cursor-pointer ${
                      classChoices.combatenteSet2 === 'b'
                        ? 'border-accent bg-primary/25 ring-1 ring-accent'
                        : 'border-border bg-surface hover:border-accent/50'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="font-semibold">(b) 2 armas marciais</span>
                      {classChoices.combatenteSet2 === 'b' && (
                        <Check className="w-4 h-4 text-accent shrink-0" />
                      )}
                    </div>
                    <p className="text-[11px] text-muted mt-1">
                      Escolha 2 armas marciais à sua preferência abaixo
                    </p>
                  </button>
                </div>

                {classChoices.combatenteSet2 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                    {(classChoices.combatenteSet2 === 'a' ? [0] : [0, 1]).map(
                      (slotIdx) => {
                        const chosen =
                          classChoices.combatenteSet2Weapons?.[slotIdx] ?? '';
                        const label =
                          classChoices.combatenteSet2 === 'a'
                            ? 'Arma marcial do 2º conjunto'
                            : `${slotIdx + 1}ª arma marcial do 2º conjunto`;
                        return (
                          <label key={slotIdx} className="space-y-1 text-xs block">
                            <span className="text-muted font-medium block">
                              {label}
                            </span>
                            <select
                              aria-label={label}
                              value={chosen}
                              onChange={(e) => {
                                const nextWeapons = [
                                  ...(classChoices.combatenteSet2Weapons ?? []),
                                ];
                                nextWeapons[slotIdx] = e.target.value;
                                applyClassChoices({
                                  ...classChoices,
                                  combatenteSet2Weapons: nextWeapons,
                                });
                              }}
                              className="w-full rounded border border-border bg-surface px-2.5 py-1.5 text-xs focus:outline-none focus:border-accent"
                            >
                              <option value="">Selecione uma arma marcial...</option>
                              {martialWeapons.map((w) => (
                                <option key={w.id} value={w.id}>
                                  {w.name} ({w.damage} · Vol {w.volume})
                                </option>
                              ))}
                            </select>
                          </label>
                        );
                      }
                    )}
                  </div>
                )}
              </div>

              {/* Conjunto 3 */}
              <div className="space-y-2" aria-label="Conjunto 3 de Combatente">
                <p className="text-xs font-semibold text-foreground">
                  3º Conjunto — Arma Secundária
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    aria-pressed={classChoices.combatenteSet3 === 'a'}
                    onClick={() =>
                      applyClassChoices({ ...classChoices, combatenteSet3: 'a' })
                    }
                    className={`text-left rounded-md border p-3 text-xs transition cursor-pointer ${
                      classChoices.combatenteSet3 === 'a'
                        ? 'border-accent bg-primary/25 ring-1 ring-accent'
                        : 'border-border bg-surface hover:border-accent/50'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="font-semibold">
                        (a) Besta leve e bolsa com virotes
                      </span>
                      {classChoices.combatenteSet3 === 'a' && (
                        <Check className="w-4 h-4 text-accent shrink-0" />
                      )}
                    </div>
                    <p className="text-[11px] text-muted mt-1">
                      Besta Leve (1d6, 18 m) + 20 virotes
                    </p>
                  </button>
                  <button
                    type="button"
                    aria-pressed={classChoices.combatenteSet3 === 'b'}
                    onClick={() =>
                      applyClassChoices({ ...classChoices, combatenteSet3: 'b' })
                    }
                    className={`text-left rounded-md border p-3 text-xs transition cursor-pointer ${
                      classChoices.combatenteSet3 === 'b'
                        ? 'border-accent bg-primary/25 ring-1 ring-accent'
                        : 'border-border bg-surface hover:border-accent/50'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="font-semibold">(b) 2 machadinhas</span>
                      {classChoices.combatenteSet3 === 'b' && (
                        <Check className="w-4 h-4 text-accent shrink-0" />
                      )}
                    </div>
                    <p className="text-[11px] text-muted mt-1">
                      2× Machadinha (1d6, Arremessável 9 m)
                    </p>
                  </button>
                </div>
              </div>
            </div>
          )}

          {cls.id === 'especialista' && (
            <div className="space-y-3">
              <div className="rounded-md bg-surface border border-border px-3 py-2 text-xs text-muted flex flex-wrap items-center gap-2">
                <span className="font-semibold text-accent">
                  Itens fixos da classe:
                </span>
                <span>Armadura de Couro e 2 Adagas (aplicados automaticamente).</span>
              </div>
              <div className="space-y-2" aria-label="Armas simples de Especialista">
                <p className="text-xs font-semibold text-foreground">
                  Escolha 4 armas simples (munição adicionada automaticamente se à
                  distância)
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {[0, 1, 2, 3].map((slotIdx) => {
                    const chosen =
                      classChoices.especialistaSimpleWeapons?.[slotIdx] ?? '';
                    const ammoId = chosen ? getRangedAmmoCatalogId(chosen) : undefined;
                    const label = `${slotIdx + 1}ª arma simples (Especialista)`;
                    return (
                      <label key={slotIdx} className="space-y-1 text-xs block">
                        <span className="text-muted font-medium block">{label}</span>
                        <select
                          aria-label={label}
                          value={chosen}
                          onChange={(e) => {
                            const nextList = [
                              ...(classChoices.especialistaSimpleWeapons ?? []),
                            ];
                            nextList[slotIdx] = e.target.value;
                            applyClassChoices({
                              ...classChoices,
                              especialistaSimpleWeapons: nextList,
                            });
                          }}
                          className="w-full rounded border border-border bg-surface px-2.5 py-1.5 text-xs focus:outline-none focus:border-accent"
                        >
                          <option value="">Selecione uma arma simples...</option>
                          {simpleWeapons.map((w) => (
                            <option key={w.id} value={w.id}>
                              {w.name} ({w.damage} · Vol {w.volume})
                            </option>
                          ))}
                        </select>
                        {ammoId && (
                          <span className="text-[11px] text-accent block">
                            + Munição incluída automaticamente
                          </span>
                        )}
                      </label>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {cls.id === 'ocultista' && (
            <div className="space-y-3">
              <div className="rounded-md bg-surface border border-border px-3 py-2 text-xs text-muted flex flex-wrap items-center gap-2">
                <span className="font-semibold text-accent">
                  Item fixo da classe:
                </span>
                <span>Bolsa de Componentes Mágicos (aplicada automaticamente).</span>
              </div>
              <div className="space-y-2" aria-label="Arma simples de Ocultista">
                <label className="space-y-1 text-xs block max-w-md">
                  <span className="font-semibold text-foreground block">
                    Escolha 1 arma simples (munição adicionada automaticamente se à
                    distância)
                  </span>
                  <select
                    aria-label="Arma simples de Ocultista"
                    value={classChoices.ocultistaSimpleWeapon ?? ''}
                    onChange={(e) =>
                      applyClassChoices({
                        ...classChoices,
                        ocultistaSimpleWeapon: e.target.value || undefined,
                      })
                    }
                    className="w-full rounded border border-border bg-surface px-2.5 py-1.5 text-xs focus:outline-none focus:border-accent"
                  >
                    <option value="">Selecione uma arma simples...</option>
                    {simpleWeapons.map((w) => (
                      <option key={w.id} value={w.id}>
                        {w.name} ({w.damage} · Vol {w.volume})
                      </option>
                    ))}
                  </select>
                </label>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Equipamentos do Antecedente */}
      {bg && (
        <div className="rounded-lg border border-border bg-surface-elevated/70 p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-accent">
              Equipamento do Antecedente — {bg.name}
            </h3>
            <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-primary/15 text-primary dark:text-accent border border-primary/30 dark:border-accent/30">
              {(bg.recommendedEquipment?.length ?? 0) > 0
                ? 'Aplicado na mochila'
                : 'Somente Trocados iniciais'}
            </span>
          </div>
          <p className="text-xs text-muted">{bg.initialEquipmentText}</p>

          {bgChoiceSlots.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
              {bgChoiceSlots.map((slot) => {
                const chosen = bgChoices[slot.key] ?? slot.defaultCatalogId;
                return (
                  <label key={slot.key} className="space-y-1 text-xs block">
                    <span className="text-muted font-medium block">
                      {slot.label}
                    </span>
                    <select
                      aria-label={slot.label}
                      value={chosen}
                      onChange={(e) =>
                        applyBgChoices({
                          ...bgChoices,
                          [slot.key]: e.target.value,
                        })
                      }
                      className="w-full rounded border border-border bg-surface px-2.5 py-1.5 text-xs focus:outline-none focus:border-accent"
                    >
                      {slot.options.map((opt) => (
                        <option key={opt.id} value={opt.id}>
                          {opt.name} (Vol {opt.volume} · T$ {opt.priceTrocados})
                        </option>
                      ))}
                    </select>
                  </label>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Presente Oceânico — Equipamento de Nácar (Elfe · Corte do Outono) */}
      {isOutono && (
        <div
          className="rounded-lg border border-sky-500/45 bg-sky-500/8 dark:bg-sky-500/12 p-4 space-y-3"
          aria-label="Presente Oceânico — Equipamento de Nácar"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-sky-700 dark:text-sky-300 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4" />
              Presente Oceânico — Equipamento de Nácar (Corte do Outono)
            </h3>
            <span className="text-[11px] font-semibold text-sky-700 dark:text-sky-300">
              Material Nácar incluso
            </span>
          </div>
          <p className="text-xs text-muted">
            Armas de <strong>Nácar</strong> causam dano como se fossem <strong>MÁGICAS</strong>.
            Armaduras e escudos de <strong>Nácar</strong> não impõem penalidade arcana para
            conjurar magias. Ao iniciar um novo Arco de Aventura, você pode trocar esses
            equipamentos gratuitamente por outros da mesma categoria.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            {/* Nv. 1+: Arma simples (ou marcial se proficiente em Armas Marciais) */}
            <label className="space-y-1 text-xs block">
              <span className="text-foreground font-semibold block">
                {isProficientMartial
                  ? '1 Arma Simples ou Marcial de Nácar (Nv. 1+)'
                  : '1 Arma Simples de Nácar (Nv. 1+)'}
              </span>
              <select
                aria-label="Arma de Nácar (Presente Oceânico)"
                value={
                  heritageEquipChoices.nacarWeaponId ??
                  (isProficientMartial ? 'espada-longa' : 'lanca')
                }
                onChange={(e) =>
                  applyHeritageEquipChoices({
                    ...heritageEquipChoices,
                    nacarWeaponId: e.target.value,
                  })
                }
                className="w-full rounded border border-border bg-surface px-2.5 py-1.5 text-xs focus:outline-none focus:border-accent"
              >
                {(isProficientMartial
                  ? [...simpleWeapons, ...martialWeapons]
                  : simpleWeapons
                ).map((wp) => (
                  <option key={wp.id} value={wp.id}>
                    {wp.name} (Nácar · {wp.damage ?? '—'} · Vol {wp.volume})
                  </option>
                ))}
              </select>
            </label>

            {/* Nv. 5+: Armadura adicional de Nácar */}
            {targetLevel >= 5 && (
              <label className="space-y-1 text-xs block">
                <span className="text-foreground font-semibold block">
                  1 Armadura Adicional de Nácar (Nv. 5+ · sem penalidade arcana)
                </span>
                <select
                  aria-label="Armadura de Nácar (Nv. 5+)"
                  value={heritageEquipChoices.nacarLv5ArmorId ?? ''}
                  onChange={(e) =>
                    applyHeritageEquipChoices({
                      ...heritageEquipChoices,
                      nacarLv5ArmorId: e.target.value || undefined,
                    })
                  }
                  className="w-full rounded border border-border bg-surface px-2.5 py-1.5 text-xs focus:outline-none focus:border-accent"
                >
                  <option value="">Selecione uma armadura de Nácar...</option>
                  {allArmors.map((ar) => (
                    <option key={ar.id} value={ar.id}>
                      {ar.name} (Nácar · RD {ar.damageReduction ?? 0} · Vol {ar.volume})
                    </option>
                  ))}
                </select>
              </label>
            )}

            {/* Nv. 9+: Arma adicional qualquer de Nácar */}
            {targetLevel >= 9 && (
              <label className="space-y-1 text-xs block sm:col-span-2">
                <span className="text-foreground font-semibold block">
                  1 Arma Adicional Qualquer de Nácar (Nv. 9+)
                </span>
                <select
                  aria-label="Arma adicional de Nácar (Nv. 9+)"
                  value={heritageEquipChoices.nacarLv9WeaponId ?? ''}
                  onChange={(e) =>
                    applyHeritageEquipChoices({
                      ...heritageEquipChoices,
                      nacarLv9WeaponId: e.target.value || undefined,
                    })
                  }
                  className="w-full rounded border border-border bg-surface px-2.5 py-1.5 text-xs focus:outline-none focus:border-accent"
                >
                  <option value="">Selecione uma arma adicional de Nácar...</option>
                  {allWeapons.map((wp) => (
                    <option key={wp.id} value={wp.id}>
                      {wp.name} (Nácar · {wp.damage ?? '—'} · Vol {wp.volume})
                    </option>
                  ))}
                </select>
              </label>
            )}
          </div>
        </div>
      )}

      {/* Dinheiro Inicial (Média ou Rolagem + Regra Acima do 1º Nível) */}
      {(cls || bg || currencyBreakdown.levelBonus > 0) && (
        <div className="rounded-lg border border-border bg-surface-elevated/70 p-4 space-y-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/70 pb-2.5">
            <div className="flex items-center gap-2">
              <Coins className="w-4 h-4 text-accent shrink-0" />
              <h3 className="text-sm font-semibold uppercase tracking-wider text-accent">
                Dinheiro Inicial (Trocados)
              </h3>
            </div>
            <span className="text-xs font-bold text-foreground">
              Total calculado: T$ {currencyBreakdown.total.toLocaleString('pt-BR')}
            </span>
          </div>

          <div className="space-y-2.5 text-xs">
            {/* Dinheiro da Classe */}
            {cls && currencyBreakdown.classFormula && (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-border bg-surface p-3">
                <div>
                  <span className="font-semibold text-foreground block">
                    Classe ({cls.name}) — T$ {currencyBreakdown.classFormula}
                  </span>
                  {currencyBreakdown.classMode === 'roll' &&
                  currencyBreakdown.classRolls ? (
                    <span className="text-[11px] text-accent">
                      Rolado: [{currencyBreakdown.classRolls.join(', ')}] →{' '}
                      <strong>T$ {currencyBreakdown.classAmount}</strong>
                    </span>
                  ) : (
                    <span className="text-[11px] text-muted">
                      Média oficial: <strong>T$ {currencyBreakdown.classAverage}</strong>
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    aria-pressed={currencyBreakdown.classMode === 'average'}
                    onClick={() =>
                      applyCurrencyPatch({
                        ...(state.currencyChoices ?? {}),
                        classMode: 'average',
                      })
                    }
                    className={`px-2.5 py-1.5 rounded border text-xs font-semibold cursor-pointer ${
                      currencyBreakdown.classMode === 'average'
                        ? 'bg-primary text-primary-foreground border-accent'
                        : 'bg-surface-elevated border-border hover:border-accent/50'
                    }`}
                  >
                    Média (T$ {currencyBreakdown.classAverage})
                  </button>
                  <button
                    type="button"
                    aria-pressed={currencyBreakdown.classMode === 'roll'}
                    disabled={rollingSource === 'class'}
                    onClick={() => void handleRollCurrency('class')}
                    className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded border text-xs font-semibold cursor-pointer ${
                      currencyBreakdown.classMode === 'roll'
                        ? 'bg-primary text-primary-foreground border-accent'
                        : 'bg-surface-elevated border-border hover:border-accent/50'
                    }`}
                  >
                    <Dices className="w-3.5 h-3.5" />
                    Rolar {currencyBreakdown.classFormula}
                  </button>
                </div>
              </div>
            )}

            {/* Dinheiro do Antecedente */}
            {bg && currencyBreakdown.backgroundFormula && (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-border bg-surface p-3">
                <div>
                  <span className="font-semibold text-foreground block">
                    Antecedente ({bg.name}) — T$ {currencyBreakdown.backgroundFormula}
                  </span>
                  {currencyBreakdown.backgroundMode === 'roll' &&
                  currencyBreakdown.backgroundRolls ? (
                    <span className="text-[11px] text-accent">
                      Rolado: [{currencyBreakdown.backgroundRolls.join(', ')}] →{' '}
                      <strong>T$ {currencyBreakdown.backgroundRawAmount}</strong>
                    </span>
                  ) : (
                    <span className="text-[11px] text-muted">
                      Média oficial:{' '}
                      <strong>T$ {currencyBreakdown.backgroundAverage}</strong>
                    </span>
                  )}
                  {currencyBreakdown.backgroundCurrencyIsInItems && (
                    <span className="block text-[11px] text-muted">
                      Valor destinado a equipamentos de exploração (não somado aos T$
                      livres).
                    </span>
                  )}
                  {bg.id === 'devedor' && (
                    <span className="block text-[11px] text-danger">
                      Dívida total (10×): T${' '}
                      {(currencyBreakdown.backgroundRawAmount * 10).toLocaleString(
                        'pt-BR'
                      )}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    aria-pressed={currencyBreakdown.backgroundMode === 'average'}
                    onClick={() =>
                      applyCurrencyPatch({
                        ...(state.currencyChoices ?? {}),
                        backgroundMode: 'average',
                      })
                    }
                    className={`px-2.5 py-1.5 rounded border text-xs font-semibold cursor-pointer ${
                      currencyBreakdown.backgroundMode === 'average'
                        ? 'bg-primary text-primary-foreground border-accent'
                        : 'bg-surface-elevated border-border hover:border-accent/50'
                    }`}
                  >
                    Média (T$ {currencyBreakdown.backgroundAverage})
                  </button>
                  <button
                    type="button"
                    aria-pressed={currencyBreakdown.backgroundMode === 'roll'}
                    disabled={rollingSource === 'background'}
                    onClick={() => void handleRollCurrency('background')}
                    className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded border text-xs font-semibold cursor-pointer ${
                      currencyBreakdown.backgroundMode === 'roll'
                        ? 'bg-primary text-primary-foreground border-accent'
                        : 'bg-surface-elevated border-border hover:border-accent/50'
                    }`}
                  >
                    <Dices className="w-3.5 h-3.5" />
                    Rolar {currencyBreakdown.backgroundFormula}
                  </button>
                </div>
              </div>
            )}

            {/* Bônus de Criando Personagens Acima do 1º Nível (p. 437) */}
            {currencyBreakdown.targetLevel > 1 && (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-accent/40 bg-accent/10 p-3">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-accent shrink-0" />
                  <div>
                    <span className="font-semibold text-foreground block">
                      Personagem Acima do 1º Nível — Nível{' '}
                      {currencyBreakdown.targetLevel} (p. 437)
                    </span>
                    <span className="text-[11px] text-muted">
                      Bônus oficial somado ao equipamento e dinheiro iniciais do 1º nível.
                    </span>
                  </div>
                </div>
                <span className="font-display font-bold text-sm text-accent">
                  + T$ {currencyBreakdown.levelBonus.toLocaleString('pt-BR')}
                </span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Catálogo para adicionar itens extras (minimizado por padrão) */}
      <div className="rounded-lg border border-border bg-surface-elevated/50 overflow-hidden">
        <button
          type="button"
          aria-expanded={catalogOpen}
          onClick={() => setCatalogOpen((prev) => !prev)}
          className="w-full px-4 py-3 flex items-center justify-between gap-2 text-left hover:bg-surface-elevated transition cursor-pointer"
        >
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-accent block">
              Adicionar Itens Extras do Catálogo ({catalog.length} disponíveis)
            </span>
            <span className="text-[11px] text-muted">
              {catalogOpen
                ? 'Clique para minimizar o catálogo'
                : 'Clique para expandir e adicionar armas, armaduras ou itens extras'}
            </span>
          </div>
          {catalogOpen ? (
            <ChevronUp className="w-4 h-4 text-muted shrink-0" />
          ) : (
            <ChevronDown className="w-4 h-4 text-muted shrink-0" />
          )}
        </button>

        {catalogOpen && (
          <div className="px-4 pb-4 pt-2 border-t border-border/70 space-y-2.5">
            <div className="relative">
              <Search className="w-4 h-4 text-muted absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Buscar arma, armadura, escudo ou item..."
                className="w-full rounded-md border border-border bg-surface pl-9 pr-3 py-2 text-sm focus:outline-none focus:border-accent"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 max-h-64 overflow-y-auto pr-1">
              {filtered.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => addCatalogItem(item)}
                  className="text-left rounded-md border border-border bg-surface p-2.5 hover:border-accent transition cursor-pointer flex items-center justify-between gap-2"
                >
                  <div>
                    <div className="text-xs font-semibold">{item.name}</div>
                    <div className="text-[11px] text-muted">
                      {item.damage
                        ? `Dano ${item.damage}`
                        : item.damageReduction
                          ? `RD ${item.damageReduction}`
                          : 'Item'}{' '}
                      · Vol {item.volume} · T$ {item.priceTrocados}
                    </div>
                  </div>
                  <span className="text-xs font-bold text-accent">+</span>
                </button>
              ))}
            </div>
          </div>
        )}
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
