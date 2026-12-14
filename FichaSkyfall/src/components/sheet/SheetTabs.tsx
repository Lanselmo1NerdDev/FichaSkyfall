import { useState } from 'react';
import {
  AlertTriangle,
  Backpack,
  BookOpen,
  Dices,
  Flame,
  Plus,
  Shield,
  Sparkles,
  Swords,
  Trash2,
} from 'lucide-react';
import { CORE_SKILLS, STANDARD_APTITUDES } from '@/data/skills';
import { dataRegistry } from '@/data/registry';
import { useDiceStore } from '@/store/useDiceStore';
import type {
  AttributeKey,
  EquipmentItemDefinition,
  InventoryItem,
  ProficiencyRank,
  SkillId,
  SkyfallSheet,
} from '@/types';
import { ATTRIBUTE_KEYS } from '@/types';

interface Props {
  sheet: SkyfallSheet;
  onUpdate: (next: SkyfallSheet) => void;
}

type TabKey = 'skills' | 'abilities' | 'spells' | 'inventory' | 'drama';

const RANK_CYCLE: Record<ProficiencyRank, ProficiencyRank> = {
  none: 'proficient',
  proficient: 'expert',
  expert: 'none',
};

export function SheetTabs({ sheet, onUpdate }: Props) {
  const { roll } = useDiceStore();
  const [tab, setTab] = useState<TabKey>('skills');
  const [rollAttrOverride, setRollAttrOverride] = useState<Partial<Record<SkillId, AttributeKey>>>({});
  const [newAptitudeName, setNewAptitudeName] = useState('');
  const [itemSearch, setItemSearch] = useState('');
  const [spellSearch, setSpellSearch] = useState('');
  const [showAddSpell, setShowAddSpell] = useState(false);

  const legacy = dataRegistry.getLegacyById(sheet.legacyId);
  const heritage = legacy?.heritages.find((h) => h.id === sheet.heritageId);
  const curse = sheet.curseId ? dataRegistry.getCurseById(sheet.curseId) : undefined;
  const background = dataRegistry.getBackgroundById(sheet.backgroundId);
  const paths = sheet.pathIds
    .map((id) => dataRegistry.getPathById(id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));
  const talents = sheet.talentIds
    .map((id) => dataRegistry.getTalentById(id))
    .filter((t): t is NonNullable<typeof t> => Boolean(t));

  const cycleSkillRank = (skillId: SkillId) => {
    const current = sheet.computed.skills[skillId].rank;
    onUpdate({
      ...sheet,
      manualSkillRanks: {
        ...sheet.manualSkillRanks,
        [skillId]: RANK_CYCLE[current],
      },
    });
  };

  const addAptitude = () => {
    const trimmed = newAptitudeName.trim();
    if (!trimmed) return;
    onUpdate({
      ...sheet,
      aptitudes: [
        ...sheet.aptitudes,
        {
          id: crypto.randomUUID(),
          name: trimmed,
          rank: 'proficient',
          defaultAttribute: 'INT',
        },
      ],
    });
    setNewAptitudeName('');
  };

  const addInventoryFromCatalog = (def: EquipmentItemDefinition) => {
    const item: InventoryItem = {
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
      arcaneFragments: def.arcaneFragments,
      description: def.description,
    };
    onUpdate({ ...sheet, inventory: [...sheet.inventory, item] });
  };

  const toggleEquipItem = (item: InventoryItem) => {
    if (item.category === 'armadura_leve' || item.category === 'armadura_pesada') {
      onUpdate({
        ...sheet,
        equippedArmorId:
          sheet.equippedArmorId === item.instanceId ? undefined : item.instanceId,
      });
    } else if (item.category === 'escudo') {
      onUpdate({
        ...sheet,
        equippedShieldId:
          sheet.equippedShieldId === item.instanceId ? undefined : item.instanceId,
      });
    } else if (item.damage) {
      onUpdate({
        ...sheet,
        wieldedMainHandId:
          sheet.wieldedMainHandId === item.instanceId ? undefined : item.instanceId,
      });
    }
  };

  const removeInventoryItem = (instanceId: string) => {
    onUpdate({
      ...sheet,
      inventory: sheet.inventory.filter((i) => i.instanceId !== instanceId),
      equippedArmorId:
        sheet.equippedArmorId === instanceId ? undefined : sheet.equippedArmorId,
      equippedShieldId:
        sheet.equippedShieldId === instanceId ? undefined : sheet.equippedShieldId,
      wieldedMainHandId:
        sheet.wieldedMainHandId === instanceId ? undefined : sheet.wieldedMainHandId,
    });
  };

  const castSpell = (name: string, baseEpCost: number, isTrick: boolean) => {
    const penalty = isTrick ? 0 : sheet.computed.armorArcanePenaltyEp;
    const totalCost = baseEpCost + penalty;
    if (totalCost > 0) {
      let remaining = totalCost;
      let tempEp = sheet.session.tempEp;
      if (tempEp > 0) {
        const used = Math.min(tempEp, remaining);
        tempEp -= used;
        remaining -= used;
      }
      onUpdate({
        ...sheet,
        session: {
          ...sheet.session,
          tempEp,
          currentEp: Math.max(0, sheet.session.currentEp - remaining),
        },
      });
    }
    roll({
      label: `Magia: ${name} (${totalCost} PE)`,
      kind: 'attack',
      modifier: sheet.computed.spellAttackBonus,
      attributeUsed: sheet.spellcastingAttribute ?? 'INT',
    });
  };

  const knownSpells = [...sheet.trickIds, ...sheet.spellIds]
    .map((id) => dataRegistry.getSpellById(id))
    .filter((s): s is NonNullable<typeof s> => Boolean(s));

  return (
    <div className="space-y-4">
      {/* Tabs */}
      <div className="flex flex-wrap gap-1.5 border-b border-border pb-2">
        {(
          [
            ['skills', 'Perícias & Combate', Swords],
            ['abilities', 'Habilidades & Talentos', Sparkles],
            ['spells', `Magias (${knownSpells.length})`, BookOpen],
            ['inventory', `Mochila (${sheet.inventory.length})`, Backpack],
            ['drama', 'Drama & Notas', Flame],
          ] as const
        ).map(([key, label, Icon]) => (
          <button
            key={key}
            type="button"
            onClick={() => setTab(key)}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-xs sm:text-sm font-semibold transition cursor-pointer ${
              tab === key
                ? 'bg-primary text-primary-foreground border border-accent/60'
                : 'bg-surface border border-border text-muted hover:text-foreground'
            }`}
          >
            <Icon className="w-4 h-4" />
            {label}
          </button>
        ))}
      </div>

      {/* ABA 1: PERÍCIAS & COMBATE */}
      {tab === 'skills' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Perícias */}
          <div className="lg:col-span-7 rounded-lg border border-border bg-surface p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-display font-bold text-base">15 Perícias Oficiais (1.0)</h3>
              <span className="text-[11px] text-muted">
                Clique no grau (○/●/★) para alternar · Clique na perícia para rolar
              </span>
            </div>

            <div className="divide-y divide-border/60">
              {CORE_SKILLS.map((def) => {
                const sk = sheet.computed.skills[def.id];
                const chosenAttr = rollAttrOverride[def.id] ?? def.defaultAttribute;
                const profDelta =
                  sk.rank === 'expert'
                    ? sheet.computed.proficiencyBonus * 2
                    : sk.rank === 'proficient'
                      ? sheet.computed.proficiencyBonus
                      : 0;
                const rollMod =
                  sheet.computed.effectiveAttributes[chosenAttr] +
                  profDelta +
                  sk.otherBonus;

                return (
                  <div
                    key={def.id}
                    className="py-2 flex items-center justify-between gap-2 text-sm"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <button
                        type="button"
                        onClick={() => cycleSkillRank(def.id)}
                        title={`Grau atual: ${sk.rank}. Clique para alternar.`}
                        className={`w-6 h-6 rounded-full border text-xs font-bold flex items-center justify-center shrink-0 cursor-pointer ${
                          sk.rank === 'expert'
                            ? 'bg-accent text-accent-foreground border-accent'
                            : sk.rank === 'proficient'
                              ? 'bg-primary text-primary-foreground border-accent/60'
                              : 'bg-surface-elevated text-muted border-border'
                        }`}
                      >
                        {sk.rank === 'expert' ? '★' : sk.rank === 'proficient' ? '●' : '○'}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          roll({
                            label: `${def.name} (${chosenAttr})`,
                            kind: 'test',
                            modifier: rollMod,
                            attributeUsed: chosenAttr,
                          })
                        }
                        className="truncate text-left font-medium hover:text-accent cursor-pointer"
                      >
                        {def.name}
                      </button>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <select
                        value={chosenAttr}
                        onChange={(e) =>
                          setRollAttrOverride((prev) => ({
                            ...prev,
                            [def.id]: e.target.value as AttributeKey,
                          }))
                        }
                        aria-label={`Atributo para ${def.name}`}
                        className="rounded border border-border bg-surface-elevated px-1.5 py-0.5 text-[11px] text-muted"
                      >
                        {ATTRIBUTE_KEYS.map((a) => (
                          <option key={a} value={a}>
                            {a}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={() =>
                          roll({
                            label: `${def.name} (${chosenAttr})`,
                            kind: 'test',
                            modifier: rollMod,
                            attributeUsed: chosenAttr,
                          })
                        }
                        className="w-12 rounded border border-border bg-surface-elevated py-0.5 text-center font-bold text-accent hover:border-accent cursor-pointer"
                      >
                        {rollMod >= 0 ? `+${rollMod}` : rollMod}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Aptidões */}
            <div className="pt-3 border-t border-border space-y-2">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-accent">
                Aptidões ({sheet.aptitudes.length})
              </h4>
              <div className="flex flex-wrap gap-1.5">
                {sheet.aptitudes.map((apt) => (
                  <div
                    key={apt.id}
                    className="inline-flex items-center gap-1.5 rounded border border-border bg-surface-elevated px-2.5 py-1 text-xs"
                  >
                    <button
                      type="button"
                      onClick={() =>
                        roll({
                          label: `Aptidão: ${apt.name}`,
                          kind: 'test',
                          modifier:
                            sheet.computed.effectiveAttributes[apt.defaultAttribute] +
                            (apt.rank === 'expert'
                              ? sheet.computed.proficiencyBonus * 2
                              : sheet.computed.proficiencyBonus),
                        })
                      }
                      className="font-medium hover:text-accent cursor-pointer"
                    >
                      {apt.name} (+
                      {sheet.computed.effectiveAttributes[apt.defaultAttribute] +
                        (apt.rank === 'expert'
                          ? sheet.computed.proficiencyBonus * 2
                          : sheet.computed.proficiencyBonus)}
                      )
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onUpdate({
                          ...sheet,
                          aptitudes: sheet.aptitudes.filter((a) => a.id !== apt.id),
                        })
                      }
                      className="text-muted hover:text-red-400 cursor-pointer"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
              <div className="flex gap-2">
                <input
                  list="aptitudes-list"
                  value={newAptitudeName}
                  onChange={(e) => setNewAptitudeName(e.target.value)}
                  placeholder="Adicionar aptidão (ex: Forja, Alquimia)..."
                  className="flex-1 rounded border border-border bg-surface-elevated px-2.5 py-1.5 text-xs"
                />
                <datalist id="aptitudes-list">
                  {STANDARD_APTITUDES.map((a) => (
                    <option key={a} value={a} />
                  ))}
                </datalist>
                <button
                  type="button"
                  onClick={addAptitude}
                  className="px-3 py-1.5 rounded bg-primary text-primary-foreground text-xs font-semibold cursor-pointer"
                >
                  Adicionar
                </button>
              </div>
            </div>
          </div>

          {/* Combate & Ataques */}
          <div className="lg:col-span-5 space-y-4">
            <div className="rounded-lg border border-border bg-surface p-4 grid grid-cols-3 gap-2 text-center">
              <button
                type="button"
                onClick={() =>
                  roll({
                    label: 'Iniciativa',
                    kind: 'test',
                    modifier: sheet.computed.initiative,
                    attributeUsed: 'DES',
                  })
                }
                className="rounded-md border border-border bg-surface-elevated p-2.5 hover:border-accent cursor-pointer"
              >
                <div className="text-xl font-display font-bold text-accent">
                  {sheet.computed.initiative >= 0
                    ? `+${sheet.computed.initiative}`
                    : sheet.computed.initiative}
                </div>
                <div className="text-[10px] uppercase text-muted">Iniciativa</div>
              </button>

              <div className="rounded-md border border-border bg-surface-elevated p-2.5">
                <div className="text-xl font-display font-bold text-foreground">
                  {sheet.computed.physicalDamageReduction}
                </div>
                <div className="text-[10px] uppercase text-muted">Red. Dano</div>
              </div>

              <div className="rounded-md border border-border bg-surface-elevated p-2.5">
                <div
                  className={`text-xl font-display font-bold ${
                    sheet.computed.isOverloaded ? 'text-danger' : 'text-foreground'
                  }`}
                >
                  {sheet.computed.effectiveDisplacement} m
                </div>
                <div className="text-[10px] uppercase text-muted">
                  Desloc. ({sheet.computed.size})
                </div>
              </div>
            </div>

            {sheet.computed.armorArcanePenaltyEp > 0 && (
              <div className="rounded-md skyfall-alert-warning px-3 py-2 text-xs flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>
                  Armadura/Escudo equipados adicionam{' '}
                  <strong>+{sheet.computed.armorArcanePenaltyEp} PE</strong> ao conjurar magias
                  (exceto truques e legado/maldição).
                </span>
              </div>
            )}

            {/* Resistências / Imunidades */}
            {(sheet.computed.resistances.length > 0 ||
              sheet.computed.immunities.length > 0 ||
              sheet.computed.vulnerabilities.length > 0) && (
              <div className="rounded-lg border border-border bg-surface p-3.5 text-xs space-y-1.5">
                {sheet.computed.immunities.length > 0 && (
                  <div>
                    <strong className="text-emerald-700 dark:text-emerald-400">Imunidades:</strong>{' '}
                    {sheet.computed.immunities.join(', ')}
                  </div>
                )}
                {sheet.computed.resistances.length > 0 && (
                  <div>
                    <strong className="text-sky-700 dark:text-sky-400">Resistências:</strong>{' '}
                    {sheet.computed.resistances.join(', ')}
                  </div>
                )}
                {sheet.computed.vulnerabilities.length > 0 && (
                  <div>
                    <strong className="text-danger">Vulnerabilidades:</strong>{' '}
                    {sheet.computed.vulnerabilities.join(', ')}
                  </div>
                )}
              </div>
            )}

            {/* Ataques */}
            <div className="rounded-lg border border-border bg-surface p-4 space-y-3">
              <h3 className="font-display font-bold text-base flex items-center gap-2">
                <Swords className="w-4 h-4 text-accent" /> Ataques
              </h3>
              {sheet.computed.attacks.length === 0 ? (
                <p className="text-xs text-muted">
                  Adicione armas na aba Mochila para ver seus ataques calculados aqui.
                </p>
              ) : (
                <div className="space-y-2">
                  {sheet.computed.attacks.map((atk) => {
                    const thresholdMatch = atk.amplifyNote?.match(/Ampliar (\d+)\+/);
                    const amplifyThreshold = thresholdMatch
                      ? Number(thresholdMatch[1])
                      : undefined;
                    return (
                      <div
                        key={atk.itemInstanceId}
                        className="rounded-md border border-border bg-surface-elevated p-3 space-y-1.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div>
                            <span className="font-semibold text-sm">{atk.name}</span>
                            {!atk.isProficient && (
                              <span className="ml-1.5 text-[10px] text-danger font-semibold">
                                (Sem prof.)
                              </span>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              roll({
                                label: `Ataque: ${atk.name}`,
                                kind: 'attack',
                                modifier: atk.attackBonus,
                                attributeUsed: atk.attackAttribute,
                                amplifyThreshold,
                              })
                            }
                            className="inline-flex items-center gap-1 rounded bg-primary text-primary-foreground px-2.5 py-1 text-xs font-bold hover:brightness-110 cursor-pointer"
                          >
                            <Dices className="w-3.5 h-3.5 text-accent" />
                            {atk.attackBonus >= 0 ? `+${atk.attackBonus}` : atk.attackBonus}
                          </button>
                        </div>
                        <div className="flex flex-wrap items-center justify-between text-xs text-muted">
                          <span>
                            Dano: <strong className="text-foreground">{atk.damageFormula}</strong>{' '}
                            {atk.damageType ?? ''}
                          </span>
                          {atk.amplifyNote && (
                            <span className="text-accent font-semibold">{atk.amplifyNote}</span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ABA 2: HABILIDADES & TALENTOS */}
      {tab === 'abilities' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[
            ...(legacy?.traits ?? []).map((t) => ({ source: `Legado (${legacy?.name})`, item: t })),
            ...(heritage?.traits ?? []).map((t) => ({ source: `Herança (${heritage?.name})`, item: t })),
            ...(curse?.traits ?? []).map((t) => ({ source: `Maldição (${curse?.name})`, item: t })),
            ...(background ? [{ source: `Antecedente (${background.name})`, item: background.feature }] : []),
            ...paths.flatMap((p) => [
              ...p.initialFeatures.map((f) => ({ source: `Trilha (${p.name})`, item: f })),
              ...(sheet.advancedPathIds.includes(p.id)
                ? p.advancedFeatures.map((f) => ({ source: `Trilha Avançada (${p.name})`, item: f }))
                : []),
            ]),
          ].map(({ source, item }) => (
            <div
              key={`${source}-${item.id}`}
              className="rounded-lg border border-border bg-surface p-4 space-y-1.5"
            >
              <div className="flex items-center justify-between gap-2">
                <h4 className="font-display font-bold text-sm">{item.name}</h4>
                <span className="text-[11px] font-semibold text-accent">
                  {typeof item.epCost === 'number' ? `${item.epCost} PE` : source}
                </span>
              </div>
              <p className="text-[11px] text-muted">{source}</p>
              <p className="text-xs text-foreground/90">{item.summary}</p>
            </div>
          ))}

          {talents.map((t) => (
            <div
              key={t.id}
              className="rounded-lg border border-accent/30 bg-surface p-4 space-y-1.5"
            >
              <div className="flex items-center justify-between gap-2">
                <h4 className="font-display font-bold text-sm text-accent">{t.name}</h4>
                <span className="text-[10px] uppercase px-2 py-0.5 rounded bg-surface-elevated border border-border text-muted">
                  Talento ({t.sourceType})
                </span>
              </div>
              <p className="text-xs text-foreground/90">{t.description}</p>
            </div>
          ))}
        </div>
      )}

      {/* ABA 3: MAGIAS */}
      {tab === 'spells' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-surface p-4">
            <div className="flex flex-wrap items-center gap-4 text-sm">
              <span>
                Atributo-Chave:{' '}
                <strong className="text-accent">{sheet.spellcastingAttribute ?? 'INT'}</strong>
              </span>
              <button
                type="button"
                onClick={() =>
                  roll({
                    label: 'Ataque Mágico',
                    kind: 'attack',
                    modifier: sheet.computed.spellAttackBonus,
                    attributeUsed: sheet.spellcastingAttribute ?? 'INT',
                  })
                }
                className="inline-flex items-center gap-1.5 rounded bg-primary text-primary-foreground px-3 py-1 text-xs font-bold cursor-pointer"
              >
                <Dices className="w-3.5 h-3.5 text-accent" />
                Ataque Mágico: +{sheet.computed.spellAttackBonus}
              </button>
            </div>
            <button
              type="button"
              onClick={() => setShowAddSpell((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-md border border-accent/60 bg-surface-elevated px-3 py-1.5 text-xs font-semibold text-accent cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> {showAddSpell ? 'Fechar Catálogo' : 'Adicionar Magia'}
            </button>
          </div>

          {showAddSpell && (
            <div className="rounded-lg border border-accent/40 bg-surface p-4 space-y-3">
              <input
                type="text"
                value={spellSearch}
                onChange={(e) => setSpellSearch(e.target.value)}
                placeholder="Buscar entre as 90 magias..."
                className="w-full rounded border border-border bg-surface-elevated px-3 py-2 text-xs"
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 max-h-60 overflow-y-auto">
                {dataRegistry
                  .getSpells()
                  .filter((s) => s.name.toLowerCase().includes(spellSearch.toLowerCase()))
                  .map((s) => {
                    const isTrick = s.layer === 'truque';
                    const owned = isTrick
                      ? sheet.trickIds.includes(s.id)
                      : sheet.spellIds.includes(s.id);
                    return (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => {
                          if (isTrick) {
                            onUpdate({
                              ...sheet,
                              trickIds: owned
                                ? sheet.trickIds.filter((id) => id !== s.id)
                                : [...sheet.trickIds, s.id],
                            });
                          } else {
                            onUpdate({
                              ...sheet,
                              spellIds: owned
                                ? sheet.spellIds.filter((id) => id !== s.id)
                                : [...sheet.spellIds, s.id],
                            });
                          }
                        }}
                        className={`text-left rounded border p-2 text-xs cursor-pointer ${
                          owned
                            ? 'border-accent bg-primary/25'
                            : 'border-border bg-surface-elevated hover:border-accent/50'
                        }`}
                      >
                        <div className="font-semibold">{s.name}</div>
                        <div className="text-[11px] text-muted capitalize">
                          {s.layer} · {s.type} · {s.epCost} PE
                        </div>
                      </button>
                    );
                  })}
              </div>
            </div>
          )}

          {knownSpells.length === 0 ? (
            <p className="text-sm text-muted text-center py-8">
              Nenhuma magia ou truque registrado nesta ficha.
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {knownSpells.map((spell) => {
                const isTrick = spell.layer === 'truque';
                const totalCost =
                  spell.epCost + (isTrick ? 0 : sheet.computed.armorArcanePenaltyEp);
                return (
                  <div
                    key={spell.id}
                    className="rounded-lg border border-border bg-surface p-4 space-y-2"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h4 className="font-display font-bold text-sm">{spell.name}</h4>
                        <p className="text-[11px] text-muted capitalize">
                          {spell.layer} · {spell.type} · {spell.range} · {spell.duration}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => castSpell(spell.name, spell.epCost, isTrick)}
                        className="px-2.5 py-1 rounded bg-primary text-primary-foreground text-xs font-bold hover:brightness-110 shrink-0 cursor-pointer"
                      >
                        Conjurar ({totalCost} PE)
                      </button>
                    </div>
                    <p className="text-xs text-foreground/90">{spell.description}</p>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ABA 4: MOCHILA */}
      {tab === 'inventory' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="rounded-lg border border-border bg-surface p-3.5">
              <div className="flex justify-between text-xs mb-1">
                <span className="text-muted font-semibold">Volume de Carga</span>
                <strong
                  className={
                    sheet.computed.isOverloaded ? 'text-danger' : 'text-accent'
                  }
                >
                  {sheet.computed.usedVolume} / {sheet.computed.maxVolume}
                </strong>
              </div>
              <div className="h-2 rounded-full bg-surface-elevated overflow-hidden">
                <div
                  className={`h-full ${
                    sheet.computed.isOverloaded ? 'bg-danger' : 'bg-accent'
                  }`}
                  style={{
                    width: `${Math.min(
                      100,
                      (sheet.computed.usedVolume / Math.max(1, sheet.computed.maxVolume)) * 100
                    )}%`,
                  }}
                />
              </div>
            </div>

            <div className="rounded-lg border border-border bg-surface p-3.5">
              <div className="flex justify-between text-xs mb-1">
                <span className="text-muted font-semibold">Fragmentos Arcanos</span>
                <strong
                  className={
                    sheet.computed.isOverFragmentLimit ? 'text-danger' : 'text-accent'
                  }
                >
                  {sheet.computed.usedArcaneFragments} / {sheet.computed.arcaneFragmentLimit}
                </strong>
              </div>
              <p className="text-[11px] text-muted">Limite = CAR + (Prof × 2)</p>
            </div>

            <div className="rounded-lg border border-border bg-surface p-3.5 flex items-center justify-between gap-2 text-xs">
              {(
                [
                  ['trocados', 'T$'],
                  ['pilas', 'P$'],
                  ['kurmacs', 'K$'],
                ] as const
              ).map(([field, label]) => (
                <label key={field} className="flex flex-col items-center gap-1">
                  <span className="text-muted font-bold">{label}</span>
                  <input
                    type="number"
                    min={0}
                    value={sheet.currency[field]}
                    onChange={(e) =>
                      onUpdate({
                        ...sheet,
                        currency: {
                          ...sheet.currency,
                          [field]: Math.max(0, Number(e.target.value) || 0),
                        },
                      })
                    }
                    className="w-16 rounded border border-border bg-surface-elevated px-1.5 py-1 text-center font-semibold"
                  />
                </label>
              ))}
            </div>
          </div>

          {/* Lista de Itens */}
          <div className="rounded-lg border border-border bg-surface p-4 space-y-2">
            <h3 className="font-display font-bold text-base">Itens na Mochila</h3>
            {sheet.inventory.length === 0 ? (
              <p className="text-xs text-muted">Mochila vazia.</p>
            ) : (
              <div className="divide-y divide-border/60">
                {sheet.inventory.map((item) => {
                  const isEquipped =
                    sheet.equippedArmorId === item.instanceId ||
                    sheet.equippedShieldId === item.instanceId ||
                    sheet.wieldedMainHandId === item.instanceId;
                  const canEquip =
                    item.category === 'armadura_leve' ||
                    item.category === 'armadura_pesada' ||
                    item.category === 'escudo' ||
                    Boolean(item.damage);
                  return (
                    <div
                      key={item.instanceId}
                      className="py-2.5 flex flex-wrap items-center justify-between gap-2 text-sm"
                    >
                      <div>
                        <span className="font-semibold">
                          {item.name}
                          {item.quantity > 1 ? ` ×${item.quantity}` : ''}
                        </span>
                        <span className="ml-2 text-xs text-muted">
                          Vol {item.volume * item.quantity}
                          {item.damage ? ` · ${item.damage}` : ''}
                          {item.damageReduction ? ` · RD ${item.damageReduction}` : ''}
                        </span>
                        {item.description && (
                          <p className="text-[11px] text-muted mt-0.5">{item.description}</p>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        {canEquip && (
                          <button
                            type="button"
                            onClick={() => toggleEquipItem(item)}
                            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded text-xs font-semibold border cursor-pointer ${
                              isEquipped
                                ? 'bg-accent text-accent-foreground border-accent'
                                : 'bg-surface-elevated border-border text-muted hover:text-foreground'
                            }`}
                          >
                            <Shield className="w-3 h-3" />
                            {isEquipped ? 'Equipado' : 'Equipar'}
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => removeInventoryItem(item.instanceId)}
                          className="p-1.5 text-muted hover:text-red-400 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Adicionar do Catálogo */}
          <div className="rounded-lg border border-border bg-surface p-4 space-y-2">
            <input
              type="text"
              value={itemSearch}
              onChange={(e) => setItemSearch(e.target.value)}
              placeholder="Adicionar item do catálogo oficial..."
              className="w-full rounded border border-border bg-surface-elevated px-3 py-2 text-xs"
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 max-h-56 overflow-y-auto">
              {dataRegistry
                .getEquipment()
                .filter((i) => i.name.toLowerCase().includes(itemSearch.toLowerCase()))
                .map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => addInventoryFromCatalog(item)}
                    className="text-left rounded border border-border bg-surface-elevated p-2 text-xs hover:border-accent flex items-center justify-between cursor-pointer"
                  >
                    <span>
                      <strong>{item.name}</strong> (Vol {item.volume})
                    </span>
                    <span className="text-accent font-bold">+</span>
                  </button>
                ))}
            </div>
          </div>
        </div>
      )}

      {/* ABA 5: DRAMA & NOTAS */}
      {tab === 'drama' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {legacy && (
            <div className="rounded-lg border border-accent/40 bg-surface p-4 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display font-bold text-base text-accent">
                  Melancolia: {legacy.melancholy.name}
                </h3>
                <button
                  type="button"
                  disabled={sheet.session.catharsis >= 5}
                  onClick={() =>
                    onUpdate({
                      ...sheet,
                      session: {
                        ...sheet.session,
                        catharsis: Math.min(5, sheet.session.catharsis + 1),
                      },
                    })
                  }
                  className="px-2.5 py-1 rounded bg-accent text-accent-foreground text-xs font-bold disabled:opacity-40 cursor-pointer"
                >
                  +1 Catarse
                </button>
              </div>
              <p className="text-xs italic">{legacy.melancholy.quote}</p>
              <p className="text-xs text-muted">{legacy.melancholy.description}</p>
            </div>
          )}

          {background && (
            <div className="rounded-lg border border-border bg-surface p-4 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display font-bold text-base">
                  Evento Marcante ({background.name})
                </h3>
                <button
                  type="button"
                  disabled={sheet.session.catharsis >= 5}
                  onClick={() =>
                    onUpdate({
                      ...sheet,
                      session: {
                        ...sheet.session,
                        catharsis: Math.min(5, sheet.session.catharsis + 1),
                      },
                    })
                  }
                  className="px-2.5 py-1 rounded border border-accent/60 text-accent text-xs font-bold disabled:opacity-40 cursor-pointer"
                >
                  +1 Catarse
                </button>
              </div>
              <p className="text-xs text-muted">{background.definingEvent}</p>
            </div>
          )}

          <div className="rounded-lg border border-border bg-surface p-4 space-y-2">
            <h3 className="font-display font-bold text-sm">Idiomas & Outras Proficiências</h3>
            <p className="text-xs text-muted">
              <strong className="text-foreground">Idiomas:</strong> {sheet.languages.join(', ')}
            </p>
            <p className="text-xs text-muted">
              <strong className="text-foreground">Equipamentos:</strong>{' '}
              {sheet.equipmentProficiencies.join(', ')}
            </p>
          </div>

          <div className="rounded-lg border border-border bg-surface p-4 space-y-2">
            <h3 className="font-display font-bold text-sm">Anotações da Campanha</h3>
            <textarea
              rows={5}
              value={sheet.notes ?? ''}
              onChange={(e) => onUpdate({ ...sheet, notes: e.target.value })}
              placeholder="Anotações de sessão, NPCs, pistas, itens especiais..."
              className="w-full rounded border border-border bg-surface-elevated p-2.5 text-xs focus:outline-none focus:border-accent"
            />
          </div>
        </div>
      )}
    </div>
  );
}
