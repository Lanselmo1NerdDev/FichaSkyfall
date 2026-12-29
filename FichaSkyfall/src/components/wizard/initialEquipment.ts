import { dataRegistry } from '@/data/registry';
import type {
  BackgroundEquipmentChoices,
  ClassEquipmentChoices,
  ClassId,
  CreationWizardState,
  CurrencyChoiceMode,
  EquipmentItemDefinition,
  HeritageEquipmentChoices,
  InventoryItem,
  RecommendedKitItem,
} from '@/types';

export const WIZARD_BG_ITEM_PREFIX = 'wizard-bg:';
export const WIZARD_CLS_ITEM_PREFIX = 'wizard-cls:';
export const WIZARD_HERITAGE_ITEM_PREFIX = 'wizard-her:';

/**
 * Tabela oficial "Criando Personagens Acima do 1º Nível — Dinheiro Inicial" (Livro Básico, p. 437).
 */
export const ABOVE_LEVEL_1_BONUS_TROCADOS: Readonly<Record<number, number>> = {
  1: 0,
  2: 100,
  3: 200,
  4: 350,
  5: 550,
  6: 1000,
  7: 1500,
  8: 3000,
  9: 4500,
  10: 6000,
  11: 7500,
  12: 10000,
};

export function getAboveLevel1BonusTrocados(level?: number): number {
  const normalized =
    typeof level === 'number' && Number.isFinite(level)
      ? Math.max(1, Math.min(12, Math.floor(level)))
      : 1;
  return ABOVE_LEVEL_1_BONUS_TROCADOS[normalized] ?? 0;
}

export interface ParsedCurrencyDice {
  count: number;
  sides: number;
  bonus: number;
}

export function parseDiceSpec(formula?: string): ParsedCurrencyDice | null {
  if (!formula) return null;
  const trimmed = formula.trim();
  const match = /^(\d+)d(\d+)(?:\s*([+-])\s*(\d+))?$/i.exec(trimmed);
  if (!match) return null;
  const count = Number(match[1]);
  const sides = Number(match[2]);
  const sign = match[3];
  const rawBonus = match[4] ? Number(match[4]) : 0;
  return {
    count,
    sides,
    bonus: sign === '-' ? -rawBonus : rawBonus,
  };
}

export function parseDiceAverage(formula?: string): number {
  if (!formula) return 0;
  const spec = parseDiceSpec(formula);
  if (spec) {
    const avgDice = Math.floor((spec.count * (spec.sides + 1)) / 2);
    return Math.max(0, avgDice + spec.bonus);
  }
  const plainNumber = Number(formula.trim());
  return Number.isFinite(plainNumber) ? Math.max(0, Math.floor(plainNumber)) : 0;
}

export function rollDiceFormulaLocally(
  formula?: string
): { rolls: number[]; total: number } {
  const spec = parseDiceSpec(formula);
  if (!spec) {
    const avg = parseDiceAverage(formula);
    return { rolls: [], total: avg };
  }
  const rolls = Array.from(
    { length: spec.count },
    () => Math.floor(Math.random() * spec.sides) + 1
  );
  const sum = rolls.reduce((acc, v) => acc + v, 0);
  return { rolls, total: Math.max(0, sum + spec.bonus) };
}

export function isBackgroundManagedItem(item: InventoryItem): boolean {
  return item.instanceId.startsWith(WIZARD_BG_ITEM_PREFIX);
}

export function isClassManagedItem(item: InventoryItem): boolean {
  return item.instanceId.startsWith(WIZARD_CLS_ITEM_PREFIX);
}

export function isHeritageManagedItem(item: InventoryItem): boolean {
  return item.instanceId.startsWith(WIZARD_HERITAGE_ITEM_PREFIX);
}

/**
 * Aplica a modificação oficial do material Nácar a uma arma, armadura ou escudo:
 * - Armas de Nácar causam dano como MÁGICAS (descritores NÁCAR e MÁGICA).
 * - Armaduras e escudos de Nácar não impõem penalidade arcana para conjurar magias (descritor NÁCAR).
 */
export function applyNacarModification(item: InventoryItem): InventoryItem {
  const isWeapon = Boolean(item.damage);
  const isArmorOrShield =
    item.category === 'armadura_leve' ||
    item.category === 'armadura_pesada' ||
    item.category === 'escudo';
  const nextName = /\bn[aá]car\b/i.test(item.name) ? item.name : `${item.name} (Nácar)`;
  const addedDescriptors = isWeapon ? ['NÁCAR', 'MÁGICA'] : ['NÁCAR'];
  const nextDescriptors = Array.from(new Set([...item.descriptors, ...addedDescriptors]));
  const nacarNote = isWeapon
    ? 'Material Nácar: causa dano como se fosse MÁGICA.'
    : isArmorOrShield
      ? 'Material Nácar: não impõe penalidade arcana para conjurar magias.'
      : 'Material Nácar.';
  const nextDescription = item.description
    ? item.description.includes('Material Nácar')
      ? item.description
      : `${item.description} ${nacarNote}`
    : nacarNote;

  return {
    ...item,
    name: nextName,
    descriptors: nextDescriptors,
    description: nextDescription,
  };
}

export function buildHeritageManagedItems(
  heritageId?: string,
  choices?: HeritageEquipmentChoices,
  classId?: ClassId,
  targetLevel = 1
): InventoryItem[] {
  if (heritageId !== 'elfe-outono') return [];

  const items: InventoryItem[] = [];
  const pushNacar = (catalogId: string | undefined, slotKey: string) => {
    if (!catalogId) return;
    const raw = resolveCatalogItem(
      catalogId,
      `${WIZARD_HERITAGE_ITEM_PREFIX}${heritageId}:${slotKey}`
    );
    if (raw) {
      items.push(applyNacarModification(raw));
    }
  };

  // Nv. 1+: 1 arma simples de nácar (ou 1 arma marcial se proficiente em armas marciais)
  const lv1WeaponId =
    choices?.nacarWeaponId ?? (classId === 'combatente' ? 'espada-longa' : 'lanca');
  pushNacar(lv1WeaponId, 'lv1-weapon');

  // Nv. 5+: 1 armadura adicional de nácar
  if (targetLevel >= 5 && choices?.nacarLv5ArmorId) {
    pushNacar(choices.nacarLv5ArmorId, 'lv5-armor');
  }

  // Nv. 9+: 1 arma adicional qualquer de nácar
  if (targetLevel >= 9 && choices?.nacarLv9WeaponId) {
    pushNacar(choices.nacarLv9WeaponId, 'lv9-weapon');
  }

  return items;
}

export function toInventoryItem(
  def: EquipmentItemDefinition,
  quantity = 1,
  instanceId: string = crypto.randomUUID()
): InventoryItem {
  return {
    instanceId,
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

function resolveCatalogItem(
  catalogId: string,
  instanceId: string,
  quantity = 1
): InventoryItem | null {
  const def = dataRegistry.getEquipmentById(catalogId);
  return def ? toInventoryItem(def, quantity, instanceId) : null;
}

function resolveRecommendedEntry(
  entry: RecommendedKitItem,
  instanceId: string
): InventoryItem | null {
  const quantity = entry.quantity ?? 1;
  if ('catalogId' in entry) {
    return resolveCatalogItem(entry.catalogId, instanceId, quantity);
  }
  return {
    instanceId,
    name: entry.name,
    category: entry.category,
    quantity,
    volume: entry.volume,
    descriptors: entry.descriptors ? [...entry.descriptors] : ['ANTECEDENTE'],
    description: entry.description,
  };
}

export function getSimpleWeaponOptions(): EquipmentItemDefinition[] {
  return dataRegistry
    .getEquipment()
    .filter(
      (item) =>
        item.category === 'arma_simples' && item.id !== 'ataque-desarmado'
    );
}

export function getMartialWeaponOptions(): EquipmentItemDefinition[] {
  return dataRegistry
    .getEquipment()
    .filter((item) => item.category === 'arma_marcial');
}

export function getRangedAmmoCatalogId(weaponCatalogId: string): string | undefined {
  if (weaponCatalogId === 'arco-curto' || weaponCatalogId === 'arco-longo') {
    return 'aljava-flechas';
  }
  if (weaponCatalogId === 'besta-leve' || weaponCatalogId === 'besta-pesada') {
    return 'bolsa-virotes';
  }
  return undefined;
}

export interface BackgroundEquipmentChoiceSlot {
  key: 'weaponId' | 'armorOrShieldId';
  label: string;
  replacesCatalogId: string;
  defaultCatalogId: string;
  options: EquipmentItemDefinition[];
}

/**
 * Identifica escolhas personalizáveis de equipamento dentro de certos antecedentes
 * (ex.: Juramentado pode escolher Escudo Leve ou Pesado; Caçador escolhe 1 arma simples).
 */
export function getBackgroundEquipmentChoiceSlots(
  backgroundId?: string,
  classId?: ClassId
): BackgroundEquipmentChoiceSlot[] {
  if (!backgroundId) return [];
  const allEquip = dataRegistry.getEquipment();
  const simpleWeapons = getSimpleWeaponOptions();
  const martialWeapons = getMartialWeaponOptions();

  switch (backgroundId) {
    case 'cacador':
      return [
        {
          key: 'weaponId',
          label: '1 arma simples à escolha (Caçador)',
          replacesCatalogId: 'lanca',
          defaultCatalogId: 'lanca',
          options: simpleWeapons,
        },
      ];
    case 'comerciante':
      return [
        {
          key: 'weaponId',
          label: 'Arma simples/marcial até T$ 15 (Comerciante)',
          replacesCatalogId: 'adaga',
          defaultCatalogId: 'adaga',
          options: [...simpleWeapons, ...martialWeapons].filter(
            (i) => i.priceTrocados <= 15
          ),
        },
        {
          key: 'armorOrShieldId',
          label: 'Armadura leve ou escudo até T$ 20 (Comerciante)',
          replacesCatalogId: 'escudo-leve',
          defaultCatalogId: 'escudo-leve',
          options: allEquip.filter(
            (i) =>
              (i.category === 'armadura_leve' || i.category === 'escudo') &&
              i.priceTrocados <= 20
          ),
        },
      ];
    case 'contrabandista':
      return [
        {
          key: 'weaponId',
          label: 'Arma simples até T$ 20 (Contrabandista)',
          replacesCatalogId: 'adaga',
          defaultCatalogId: 'adaga',
          options: simpleWeapons.filter((i) => i.priceTrocados <= 20),
        },
      ];
    case 'juramentado':
      return [
        {
          key: 'armorOrShieldId',
          label: 'Escudo leve ou pesado (Juramentado)',
          replacesCatalogId: 'escudo-leve',
          defaultCatalogId: 'escudo-leve',
          options: allEquip.filter((i) => i.category === 'escudo'),
        },
      ];
    case 'militar':
      return [
        {
          key: 'weaponId',
          label:
            classId === 'combatente'
              ? 'Arma simples ou marcial (Militar)'
              : 'Arma simples (Militar)',
          replacesCatalogId: 'lanca',
          defaultCatalogId: 'lanca',
          options:
            classId === 'combatente'
              ? [...simpleWeapons, ...martialWeapons]
              : simpleWeapons,
        },
      ];
    case 'navegante':
      return [
        {
          key: 'weaponId',
          label: 'Arma simples até T$ 20 (Navegante)',
          replacesCatalogId: 'adaga',
          defaultCatalogId: 'adaga',
          options: simpleWeapons.filter((i) => i.priceTrocados <= 20),
        },
      ];
    case 'proletario':
      return [
        {
          key: 'weaponId',
          label: 'Arma simples/marcial ligada ao trabalho (Proletário)',
          replacesCatalogId: 'foice',
          defaultCatalogId: 'foice',
          options: [...simpleWeapons, ...martialWeapons],
        },
      ];
    default:
      return [];
  }
}

export function buildBackgroundManagedItems(
  backgroundId?: string,
  choices?: BackgroundEquipmentChoices,
  classId?: ClassId
): InventoryItem[] {
  if (!backgroundId) return [];
  const bg = dataRegistry.getBackgroundById(backgroundId);
  if (!bg?.recommendedEquipment) return [];

  const choiceSlots = getBackgroundEquipmentChoiceSlots(backgroundId, classId);
  const usedSlotKeys = new Set<string>();
  const items: InventoryItem[] = [];

  bg.recommendedEquipment.forEach((entry, idx) => {
    const id = `${WIZARD_BG_ITEM_PREFIX}${backgroundId}:${idx}`;
    if ('catalogId' in entry) {
      const matchingSlot = choiceSlots.find(
        (slot) =>
          slot.replacesCatalogId === entry.catalogId && !usedSlotKeys.has(slot.key)
      );
      if (matchingSlot) {
        usedSlotKeys.add(matchingSlot.key);
        const chosenId = choices?.[matchingSlot.key] ?? matchingSlot.defaultCatalogId;
        const validChoice = matchingSlot.options.some((o) => o.id === chosenId)
          ? chosenId
          : matchingSlot.defaultCatalogId;
        const resolved = resolveCatalogItem(validChoice, id, entry.quantity ?? 1);
        if (resolved) items.push(resolved);
        return;
      }
    }
    const resolved = resolveRecommendedEntry(entry, id);
    if (resolved) items.push(resolved);
  });

  return items;
}

export function buildClassManagedItems(
  classId?: ClassId,
  choices?: ClassEquipmentChoices
): InventoryItem[] {
  if (!classId) return [];
  const items: InventoryItem[] = [];
  const pushCatalog = (catalogId: string, slotKey: string, quantity = 1) => {
    const resolved = resolveCatalogItem(
      catalogId,
      `${WIZARD_CLS_ITEM_PREFIX}${classId}:${slotKey}`,
      quantity
    );
    if (resolved) items.push(resolved);
  };

  if (classId === 'combatente') {
    // Conjunto 1: (a) Cota de malha OU (b) Armadura de couro batido, arco longo e aljava com flechas
    if (choices?.combatenteSet1 === 'a') {
      pushCatalog('cota-malha', 'set1:0');
    } else if (choices?.combatenteSet1 === 'b') {
      pushCatalog('armadura-couro-batido', 'set1:0');
      pushCatalog('arco-longo', 'set1:1');
      pushCatalog('aljava-flechas', 'set1:2');
    }

    // Conjunto 2: (a) 1 arma marcial e 1 escudo leve OU (b) 2 armas marciais
    const weapons = choices?.combatenteSet2Weapons ?? [];
    if (choices?.combatenteSet2 === 'a') {
      if (weapons[0]) pushCatalog(weapons[0], 'set2:weapon:0');
      pushCatalog('escudo-leve', 'set2:shield');
    } else if (choices?.combatenteSet2 === 'b') {
      if (weapons[0]) pushCatalog(weapons[0], 'set2:weapon:0');
      if (weapons[1]) pushCatalog(weapons[1], 'set2:weapon:1');
    }

    // Conjunto 3: (a) Besta leve e bolsa com virotes OU (b) 2 machadinhas
    if (choices?.combatenteSet3 === 'a') {
      pushCatalog('besta-leve', 'set3:0');
      pushCatalog('bolsa-virotes', 'set3:1');
    } else if (choices?.combatenteSet3 === 'b') {
      pushCatalog('machadinha', 'set3:0', 2);
    }
    return items;
  }

  if (classId === 'especialista') {
    // Itens fixos: Armadura de couro e 2 adagas
    pushCatalog('armadura-couro', 'fixed:armor');
    pushCatalog('adaga', 'fixed:daggers', 2);

    // Escolha: 4 armas simples (com munição se à distância)
    const picked = (choices?.especialistaSimpleWeapons ?? []).slice(0, 4);
    const addedAmmo = new Set<string>();
    picked.forEach((weaponId, idx) => {
      if (!weaponId) return;
      pushCatalog(weaponId, `simple:${idx}`);
      const ammoId = getRangedAmmoCatalogId(weaponId);
      if (ammoId && !addedAmmo.has(ammoId)) {
        addedAmmo.add(ammoId);
        pushCatalog(ammoId, `ammo:${ammoId}`);
      }
    });
    return items;
  }

  if (classId === 'ocultista') {
    // Item fixo: Bolsa de componentes mágicos
    pushCatalog('bolsa-componentes', 'fixed:components');

    // Escolha: 1 arma simples (com munição se à distância)
    const weaponId = choices?.ocultistaSimpleWeapon;
    if (weaponId) {
      pushCatalog(weaponId, 'simple:0');
      const ammoId = getRangedAmmoCatalogId(weaponId);
      if (ammoId) {
        pushCatalog(ammoId, `ammo:${ammoId}`);
      }
    }
    return items;
  }

  return items;
}

/**
 * Reconstrói a mochila preservando itens manuais do catálogo e substituindo
 * imediatamente os itens gerenciados de Classe e Antecedente pelas escolhas atuais.
 */
export function reconcileInitialInventory(
  currentInventory: readonly InventoryItem[] | undefined,
  params: {
    classId?: ClassId;
    classEquipmentChoices?: ClassEquipmentChoices;
    backgroundId?: string;
    backgroundEquipmentChoices?: BackgroundEquipmentChoices;
    heritageId?: string;
    heritageEquipmentChoices?: HeritageEquipmentChoices;
    targetLevel?: number;
  }
): InventoryItem[] {
  const manageHeritage = 'heritageId' in params;
  const manualItems = (currentInventory ?? []).filter(
    (item) =>
      !isBackgroundManagedItem(item) &&
      !isClassManagedItem(item) &&
      (!manageHeritage || !isHeritageManagedItem(item))
  );
  const classItems = buildClassManagedItems(
    params.classId,
    params.classEquipmentChoices
  );
  const bgItems = buildBackgroundManagedItems(
    params.backgroundId,
    params.backgroundEquipmentChoices,
    params.classId
  );
  const heritageItems = manageHeritage
    ? buildHeritageManagedItems(
        params.heritageId,
        params.heritageEquipmentChoices,
        params.classId,
        params.targetLevel ?? 1
      )
    : [];
  return [...classItems, ...bgItems, ...heritageItems, ...manualItems];
}

export function getRecommendedClassEquipmentChoices(
  classId?: ClassId
): ClassEquipmentChoices {
  if (classId === 'combatente') {
    return {
      combatenteSet1: 'a',
      combatenteSet2: 'a',
      combatenteSet2Weapons: ['espada-longa'],
      combatenteSet3: 'b',
    };
  }
  if (classId === 'especialista') {
    return {
      especialistaSimpleWeapons: ['arco-curto', 'lanca', 'clava', 'funda'],
    };
  }
  if (classId === 'ocultista') {
    return {
      ocultistaSimpleWeapon: 'bastao-curto',
    };
  }
  return {};
}

export interface InitialCurrencyBreakdown {
  classFormula?: string;
  classMode: CurrencyChoiceMode;
  classAverage: number;
  classAmount: number;
  classRolls?: number[];
  backgroundFormula?: string;
  backgroundMode: CurrencyChoiceMode;
  backgroundAverage: number;
  backgroundRawAmount: number;
  backgroundCashAmount: number;
  backgroundRolls?: number[];
  backgroundCurrencyIsInItems: boolean;
  targetLevel: number;
  levelBonus: number;
  total: number;
}

export function computeInitialCurrencyBreakdown(
  state: Pick<
    CreationWizardState,
    'classId' | 'backgroundId' | 'targetLevel' | 'currencyChoices'
  >
): InitialCurrencyBreakdown {
  const cls = state.classId ? dataRegistry.getClassById(state.classId) : undefined;
  const bg = state.backgroundId
    ? dataRegistry.getBackgroundById(state.backgroundId)
    : undefined;
  const choices = state.currencyChoices;

  const classFormula = cls?.initialCurrencyDice;
  const classAverage = parseDiceAverage(classFormula);
  const classMode: CurrencyChoiceMode =
    choices?.classMode === 'roll' && typeof choices.classRolledTotal === 'number'
      ? 'roll'
      : 'average';
  const classAmount =
    classMode === 'roll' ? choices!.classRolledTotal! : classAverage;

  const backgroundFormula = bg?.initialCurrencyDice;
  const backgroundAverage = parseDiceAverage(backgroundFormula);
  const backgroundMode: CurrencyChoiceMode =
    choices?.backgroundMode === 'roll' &&
    typeof choices.backgroundRolledTotal === 'number'
      ? 'roll'
      : 'average';
  const backgroundRawAmount =
    backgroundMode === 'roll'
      ? choices!.backgroundRolledTotal!
      : backgroundAverage;
  const backgroundCurrencyIsInItems = Boolean(bg?.currencyIsInItems);
  const backgroundCashAmount =
    bg && !backgroundCurrencyIsInItems ? backgroundRawAmount : 0;

  const targetLevel =
    typeof state.targetLevel === 'number' && Number.isFinite(state.targetLevel)
      ? Math.max(1, Math.min(12, Math.floor(state.targetLevel)))
      : 1;
  const levelBonus = getAboveLevel1BonusTrocados(targetLevel);
  const total = classAmount + backgroundCashAmount + levelBonus;

  return {
    classFormula,
    classMode,
    classAverage,
    classAmount,
    classRolls: classMode === 'roll' ? choices?.classRolls : undefined,
    backgroundFormula,
    backgroundMode,
    backgroundAverage,
    backgroundRawAmount,
    backgroundCashAmount,
    backgroundRolls:
      backgroundMode === 'roll' ? choices?.backgroundRolls : undefined,
    backgroundCurrencyIsInItems,
    targetLevel,
    levelBonus,
    total,
  };
}

export function buildRecommendedKit(
  classId?: ClassId,
  backgroundId?: string,
  targetLevel = 1
): {
  items: InventoryItem[];
  trocados: number;
  classEquipmentChoices: ClassEquipmentChoices;
} {
  const classEquipmentChoices = getRecommendedClassEquipmentChoices(classId);
  const items = reconcileInitialInventory([], {
    classId,
    classEquipmentChoices,
    backgroundId,
  });
  const breakdown = computeInitialCurrencyBreakdown({
    classId,
    backgroundId,
    targetLevel,
  });

  return {
    items,
    trocados: breakdown.total || 20,
    classEquipmentChoices,
  };
}

function pickRandom<T>(list: readonly T[], rng: () => number): T | undefined {
  if (list.length === 0) return undefined;
  const idx = Math.floor(rng() * list.length);
  return list[Math.min(list.length - 1, Math.max(0, idx))];
}

/**
 * Aleatoriza todas as escolhas de equipamento disponíveis da Classe e do Antecedente
 * para agilizar a criação da ficha ("Aplicar Kit Rápido").
 */
export function buildQuickRandomKit(
  classId?: ClassId,
  backgroundId?: string,
  targetLevel = 1,
  rng: () => number = Math.random
): {
  items: InventoryItem[];
  trocados: number;
  classEquipmentChoices: ClassEquipmentChoices;
  backgroundEquipmentChoices: BackgroundEquipmentChoices;
} {
  const simpleWeapons = getSimpleWeaponOptions();
  const martialWeapons = getMartialWeaponOptions();
  const classEquipmentChoices: ClassEquipmentChoices = {};

  if (classId === 'combatente') {
    const set1 = pickRandom(['a', 'b'] as const, rng) ?? 'a';
    const set2 = pickRandom(['a', 'b'] as const, rng) ?? 'a';
    const set3 = pickRandom(['a', 'b'] as const, rng) ?? 'a';
    const weapon1 = pickRandom(martialWeapons, rng)?.id ?? 'espada-longa';
    const weapon2 = pickRandom(martialWeapons, rng)?.id ?? 'machado-batalha';
    classEquipmentChoices.combatenteSet1 = set1;
    classEquipmentChoices.combatenteSet2 = set2;
    classEquipmentChoices.combatenteSet2Weapons =
      set2 === 'a' ? [weapon1] : [weapon1, weapon2];
    classEquipmentChoices.combatenteSet3 = set3;
  } else if (classId === 'especialista') {
    classEquipmentChoices.especialistaSimpleWeapons = Array.from(
      { length: 4 },
      () => pickRandom(simpleWeapons, rng)?.id ?? 'adaga'
    );
  } else if (classId === 'ocultista') {
    classEquipmentChoices.ocultistaSimpleWeapon =
      pickRandom(simpleWeapons, rng)?.id ?? 'bastao-curto';
  }

  const backgroundEquipmentChoices: BackgroundEquipmentChoices = {};
  const bgSlots = getBackgroundEquipmentChoiceSlots(backgroundId, classId);
  for (const slot of bgSlots) {
    const picked = pickRandom(slot.options, rng);
    if (picked) {
      backgroundEquipmentChoices[slot.key] = picked.id;
    }
  }

  const items = reconcileInitialInventory([], {
    classId,
    classEquipmentChoices,
    backgroundId,
    backgroundEquipmentChoices,
  });
  const breakdown = computeInitialCurrencyBreakdown({
    classId,
    backgroundId,
    targetLevel,
  });

  return {
    items,
    trocados: breakdown.total || 20,
    classEquipmentChoices,
    backgroundEquipmentChoices,
  };
}
