import type {
  AbilityBlock,
  AbilityModification,
  AttributeKey,
  ClassId,
  ComputedAttack,
  EquipmentCategory,
  InventoryItem,
  SkillId,
  SkyfallSheet,
  SpellDefinition,
} from '@/types';
import {
  collectCharacterAbilities,
  CORE_SKILLS,
  dataRegistry,
} from '@/data';
import {
  EXECUTION_TO_ROLL20_TIPOACAO,
  mapEpCostToRoll20Select,
  ROLL20_MOD_SLOTS,
} from './roll20RollFormatter';
import type {
  Roll20AttributeEntry,
  Roll20RepeatingRow,
  Roll20SkyfallCharacterPayload,
  Roll20VitalsPayload,
  Roll20VitalsSyncSettings,
} from './types';

const ATTR_KEY_TO_ROLL20: Record<AttributeKey, string> = {
  FOR: 'strength',
  DES: 'dexterity',
  CON: 'constitution',
  INT: 'intelligence',
  SAB: 'wisdom',
  CAR: 'charisma',
};

const SKILL_ID_TO_ROLL20_PREFIX: Record<SkillId, string> = {
  apresentacao: 'apresentacao',
  arcanismo: 'arcanismo',
  cultura: 'cultura',
  diplomacia: 'diplomacia',
  doutrinas: 'doutrinas',
  furtividade: 'furtividade',
  intimidacao: 'intimidacao',
  intuicao: 'intuicao',
  magitec: 'magitec',
  malandragem: 'malandragem',
  manipulacao: 'manipulacao',
  medicina: 'medicina',
  natureza: 'natureza',
  percepcao: 'percepcao',
  // Sem underscore na ficha oficial da CapyCat
  preparo_fisico: 'preparofisico',
};

const SHADOW_CHECKBOX_NAMES = [
  'shadowcheck_um',
  'shadowcheck_dois',
  'shadowcheck_tres',
  'shadowcheck_quatro',
  'shadowcheck_cinco',
] as const;

const DEATH_CHECKBOX_NAMES = [
  'deathcheck_um',
  'deathcheck_dois',
  'deathcheck_tres',
] as const;

const APTITUDE_SLOT_META = [
  { select: 'apidaoum_selectbox', prefix: 'aptidaoum' },
  { select: 'apidaodois_selectbox', prefix: 'aptidaodois' },
  { select: 'apidaotres_selectbox', prefix: 'aptidaotres' },
] as const;

const CLASS_DISPLAY_NAMES: Record<ClassId, string> = {
  combatente: 'Combatente',
  especialista: 'Especialista',
  ocultista: 'Ocultista',
};

/**
 * Atributos considerados "estado de sessão" — preservados quando `mergeOptions.preserveSessionState === true`
 * ao re-exportar uma ficha já existente no Roll20.
 */
export const ROLL20_SESSION_STATE_ATTRS = new Set<string>([
  'pvatuais',
  'pvtemporario',
  'character_enfase_atual',
  'character_enfase_temporaria',
  'character_catarse',
  'dadosdevidaatuais',
  'pontos_de_sombra',
  ...SHADOW_CHECKBOX_NAMES,
  ...DEATH_CHECKBOX_NAMES,
  'trocado',
  'pila',
  'kilo',
]);

/**
 * Gera a lista exata de atributos do Roll20 para sincronização das 3 Barras do Token e da ficha:
 * - Barra 1 (`pvatuais`): `currentHp + tempHp` / `maxHp` (ex.: 12/10) + `pontosdevida` + `pvtemporario`
 * - Barra 2 (`character_enfase_atual`): `currentEp + tempEp` / `maxEp` (ex.: 12/10) + `character_enfase_final` + `character_enfase_temporaria`
 * - Barra 3 (`pontos_de_sombra`): `5 - shadowPointsSpent` / `5` (restantes) + checkboxes `shadowcheck_um..cinco` (gastos)
 */
export function buildRoll20VitalsAttributes(
  vitals: Roll20VitalsPayload,
  settings: Roll20VitalsSyncSettings
): Roll20AttributeEntry[] {
  const attrs: Roll20AttributeEntry[] = [];

  if (settings.syncHp) {
    const displayedHp =
      vitals.currentHp + (settings.syncTempHp ? vitals.tempHp : 0);
    // Grava max em `pvatuais` para habilitar a Barra 1 proporcional no Token (ex.: 12/10)!
    attrs.push({
      name: 'pvatuais',
      current: String(displayedHp),
      max: String(vitals.maxHp),
    });
    attrs.push({
      name: 'pontosdevida',
      current: String(vitals.maxHp),
      max: '',
    });
  }

  if (settings.syncTempHp) {
    attrs.push({
      name: 'pvtemporario',
      current: String(vitals.tempHp),
      max: '',
    });
  }

  if (settings.syncEp) {
    const displayedEp =
      vitals.currentEp + (settings.syncTempEp ? vitals.tempEp : 0);
    // Grava max em `character_enfase_atual` para habilitar a Barra 2 proporcional no Token (ex.: 12/10)!
    attrs.push({
      name: 'character_enfase_atual',
      current: String(displayedEp),
      max: String(vitals.maxEp),
    });
    attrs.push({
      name: 'character_enfase_final',
      current: String(vitals.maxEp),
      max: '',
    });
  }

  if (settings.syncTempEp) {
    attrs.push({
      name: 'character_enfase_temporaria',
      current: String(vitals.tempEp),
      max: String(vitals.tempEp),
    });
  }

  if (settings.syncShadow) {
    const spent = Math.max(0, Math.min(5, Math.floor(vitals.shadowPointsSpent)));
    const remaining = 5 - spent;
    // Barra 3 do Token: Pontos de Sombra restantes (começa em 5/5 e diminui conforme usa)
    attrs.push({
      name: 'pontos_de_sombra',
      current: String(remaining),
      max: '5',
    });
    // Checkboxes visuais na ficha oficial CapyCat (cada caixa marcada = 1 ponto gasto)
    SHADOW_CHECKBOX_NAMES.forEach((name, idx) => {
      attrs.push({
        name,
        current: idx < spent ? 'on' : '0',
        max: '',
      });
    });
  }

  return attrs;
}

/**
 * Extrai o snapshot de vitais sincronizáveis a partir de uma `SkyfallSheet`.
 */
export function extractVitalsFromSheet(sheet: SkyfallSheet): Roll20VitalsPayload {
  return {
    currentHp: sheet.session.currentHp,
    maxHp: sheet.computed.maxHp,
    tempHp: sheet.session.tempHp,
    currentEp: sheet.session.currentEp,
    maxEp: sheet.computed.maxEp,
    tempEp: sheet.session.tempEp,
    shadowPointsSpent: sheet.session.shadowPointsSpent,
  };
}

function mapEquipmentType(category: EquipmentCategory): string {
  if (
    category === 'arma_simples' ||
    category === 'arma_marcial' ||
    category === 'arma_fogo' ||
    category === 'arma_regional'
  ) {
    return 'Arma';
  }
  if (category === 'armadura_leve' || category === 'armadura_pesada') {
    return 'Armadura';
  }
  if (category === 'escudo') {
    return 'Escudo';
  }
  return '-';
}

function parseDamageFormula(formula: string): {
  baseDice: string;
  flatMod: number;
} {
  const cleaned = formula.replace(/\s+/g, '');
  const match = cleaned.match(/^(\d+d\d+)([+-]\d+)?$/i);
  if (match?.[1]) {
    return {
      baseDice: match[1],
      flatMod: match[2] ? Number.parseInt(match[2], 10) : 0,
    };
  }
  return { baseDice: formula.trim(), flatMod: 0 };
}

function mapAttackToRepeatingRow(
  attack: ComputedAttack,
  sheet: SkyfallSheet
): Roll20RepeatingRow {
  const attrName = ATTR_KEY_TO_ROLL20[attack.attackAttribute];
  const attrRef = `@{character_${attrName}}`;
  const attrVal = sheet.computed.effectiveAttributes[attack.attackAttribute];
  const profVal = attack.isProficient ? sheet.computed.proficiencyBonus : 0;
  const residualAtkMod = attack.attackBonus - attrVal - profVal;

  const { baseDice, flatMod } = parseDamageFormula(attack.damageFormula);
  // Tenta extrair o atributo do modificador de dano para manter coerência com o sheetworker
  const dmgUsesAttr = flatMod !== 0 && attrVal !== 0;
  const dmgAttrRef = dmgUsesAttr ? attrRef : '0';
  const residualDmgMod = dmgUsesAttr ? flatMod - attrVal : flatMod;

  const atkBonusStr =
    attack.attackBonus >= 0 ? `+${attack.attackBonus}` : `${attack.attackBonus}`;
  const dmgType = attack.damageType ?? '';

  const descParts: string[] = [];
  if (attack.descriptors.length > 0) {
    descParts.push(attack.descriptors.join(', '));
  }
  if (attack.amplifyNote) {
    descParts.push(attack.amplifyNote);
  }

  // Pré-computa as fórmulas de rolagem exatamente como `do_update_attack` faz no worker oficial
  let hbonus = '';
  if (attrVal !== 0) hbonus += ` + ${attrVal}[${attack.attackAttribute}]`;
  if (residualAtkMod !== 0) hbonus += ` + ${residualAtkMod}[MOD]`;
  if (profVal !== 0) hbonus += ` + ${profVal}[PROF]`;

  let hdmg1 = baseDice || '0';
  if (dmgUsesAttr && attrVal !== 0) {
    hdmg1 += ` + ${attrVal}[${attack.attackAttribute}]`;
  }
  if (residualDmgMod !== 0) {
    hdmg1 += ` + ${residualDmgMod}[MOD]`;
  }

  const extraDmg = attack.extraDamageDice?.[0];
  const hasDmg2 = Boolean(extraDmg);
  const dmg2Base = extraDmg?.formula ?? '';
  const dmg2Type = extraDmg?.damageType ?? extraDmg?.sourceName ?? '';
  const dmg2Flag = hasDmg2 ? '{{damage=1}} {{dmg2flag=1}}' : '0';
  const hdmg2 = hasDmg2 ? dmg2Base : '0';

  const atkDmgDisplay = hasDmg2
    ? `${attack.damageFormula} ${dmgType} + ${dmg2Base} ${dmg2Type}`.trim()
    : `${attack.damageFormula} ${dmgType}`.trim();

  const rollbase = `&{template:atkdmg} {{character_name=@{character_name}}} {{mod=@{atkbonus}}} {{rname=@{atkname}}} {{r1=[[1d20cs>@{atkcritrange}${hbonus}]]}} {{r2=[[0d20cs>@{atkcritrange}${hbonus}]]}} @{atkflag} {{range=@{atkrange}}} @{dmgflag} {{dmg1=[[${hdmg1}]]}} {{dmg1type=${dmgType}}} @{dmg2flag} {{dmg2=[[${hdmg2}]]}} {{dmg2type=${dmg2Type}}} {{crit1=[[${baseDice || '0'}[CRIT]]]}} {{crit2=[[${dmg2Base || '0'}[CRIT]]]}} {{desc=@{atk_desc}}} @{hldmg} {{spelllevel=@{spelllevel}}} {{innate=@{spell_innate}}} {{globaldamage=[[0]]}} {{globaldamagecrit=[[0]]}} ammo=@{ammo} {{reroll=[ReRoll](~repeating_attacks_reroll)}}`;

  const rollbaseDmg = `&{template:dmg} {{rname=@{atkname}}} @{atkflag} {{range=@{atkrange}}} @{dmgflag} {{dmg1=[[${hdmg1}]]}} {{dmg1type=${dmgType}}} @{dmg2flag} {{dmg2=[[${hdmg2}]]}} {{dmg2type=${dmg2Type}}} {{desc=@{atk_desc}}} @{hldmg} {{spelllevel=@{spelllevel}}} {{innate=@{spell_innate}}} {{globaldamage=[[0]]}}`;

  const rollbaseCrit = `&{template:dmg} {{crit=1}} {{rname=@{atkname}}} @{atkflag} {{range=@{atkrange}}} @{dmgflag} {{dmg1=[[${hdmg1}]]}} {{dmg1type=${dmgType}}} @{dmg2flag} {{dmg2=[[${hdmg2}]]}} {{dmg2type=${dmg2Type}}} {{crit1=[[${baseDice || '0'}]]}} {{crit2=[[${dmg2Base || '0'}]]}} {{desc=@{atk_desc}}} @{hldmg} {{spelllevel=@{spelllevel}}} {{innate=@{spell_innate}}} {{globaldamage=[[0]]}} {{globaldamagecrit=[[0]]}}`;

  return {
    'options-flag': '0',
    atkname: attack.name,
    atkflag: '{{attack=1}}',
    atkattr_base: attrRef,
    atkmod: String(residualAtkMod),
    atkprofflag: attack.isProficient ? '(@{proficient_bonus})' : '0',
    atkrange: attack.range ?? '1,5m',
    atkmagic: '0',
    atkcritrange: '20',
    dmgflag: '{{damage=1}} {{dmg1flag=1}}',
    dmgbase: baseDice,
    dmgattr: dmgAttrRef,
    dmgmod: String(residualDmgMod),
    dmgtype: dmgType,
    dmgcustcrit: baseDice,
    dmg2flag: dmg2Flag,
    dmg2base: dmg2Base,
    dmg2attr: '0',
    dmg2mod: '0',
    dmg2type: dmg2Type,
    dmg2custcrit: dmg2Base,
    ammo: '',
    atk_desc: descParts.join(' · '),
    atkbonus: atkBonusStr,
    atkdmgtype: atkDmgDisplay,
    rollbase,
    rollbase_dmg: rollbaseDmg,
    rollbase_crit: rollbaseCrit,
  };
}

function populateModificationsIntoRow(
  row: Roll20RepeatingRow,
  modifications: AbilityModification[] | undefined,
  entityName: string,
  warnings: string[]
): void {
  if (!modifications || modifications.length === 0) return;

  if (modifications.length > ROLL20_MOD_SLOTS.length) {
    warnings.push(
      `"${entityName}" possui ${modifications.length} modificações; a ficha oficial suporta até ${ROLL20_MOD_SLOTS.length}.`
    );
  }

  const count = Math.min(modifications.length, ROLL20_MOD_SLOTS.length);
  for (let i = 0; i < count; i++) {
    const mod = modifications[i];
    const slot = ROLL20_MOD_SLOTS[i];
    if (!mod || !slot) continue;
    const kindLabel =
      mod.kind === 'AMPLIAR' && mod.amplifyThreshold
        ? `AMPLIAR ${mod.amplifyThreshold}+`
        : mod.kind;

    row[slot.check] = '1';
    row[slot.cost] = mod.costLabel;
    row[slot.kind] = kindLabel;
    row[slot.desc] = mod.text;

    // Pré-popula os campos *_show para exibição imediata sem bug do worker da CapyCat nos slots 4-10
    row[slot.showCost] = mod.costLabel;
    row[slot.showKind] = kindLabel;
    row[slot.showDesc] = mod.text;
  }
}

function mapAbilityToActionRow(
  ability: AbilityBlock,
  source: string,
  warnings: string[]
): Roll20RepeatingRow {
  const tipo = EXECUTION_TO_ROLL20_TIPOACAO[ability.execution];
  const custo = mapEpCostToRoll20Select(ability.epCost, ability.repeatableCost);
  const infoParts = [source];
  if (ability.epCost && ability.epCost > 5) {
    infoParts.push(`Custo real: ${ability.epCost} PE`);
    warnings.push(
      `Habilidade "${ability.name}" custa ${ability.epCost} PE (seletor oficial vai até 5 PE; custo real incluído na descrição).`
    );
  }
  const info = infoParts.join(' · ');
  const descritores = ability.descriptors.join(', ');
  const efeito = ability.effect ?? ability.summary;

  const row: Roll20RepeatingRow = {
    tipoacao: tipo,
    tipoacaoshow: tipo,
    nameaction: ability.name,
    nameactionshow: ability.name,
    custoacao: custo,
    custoacaoshow: custo,
    info_actions: info,
    informacoes_show: info,
    descritores_actions: descritores,
    descritores_show: descritores,
    alcance_actions: ability.range ?? '',
    alcance_show: ability.range ?? '',
    alvo_actions: ability.target ?? '',
    alvo_show: ability.target ?? '',
    duracao_actions: ability.duration ?? '',
    duracao_show: ability.duration ?? '',
    component_actions: '',
    component_show: '',
    gatilho_actions: ability.trigger ?? '',
    gatilho_show: ability.trigger ?? '',
    ataque_actions: ability.attack ?? '',
    ataque_show: ability.attack ?? '',
    acerto_actions: ability.hit ?? '',
    acerto_show: ability.hit ?? '',
    erro_actions: ability.miss ?? '',
    erro_show: ability.miss ?? '',
    efeito_actions: efeito,
    efeito_show: efeito,
    especial_actions: ability.special ?? '',
    especial_show: ability.special ?? '',
  };

  populateModificationsIntoRow(row, ability.modifications, ability.name, warnings);
  return row;
}

function mapSpellToSpellRow(
  spell: SpellDefinition,
  warnings: string[]
): Roll20RepeatingRow {
  const tipo = EXECUTION_TO_ROLL20_TIPOACAO[spell.execution];
  const custo = mapEpCostToRoll20Select(spell.epCost, false);
  const infoParts = [`Camada ${spell.layer} (${spell.type})`];
  if (spell.epCost > 5) {
    infoParts.push(`Custo real: ${spell.epCost} PE`);
    warnings.push(
      `Magia "${spell.name}" custa ${spell.epCost} PE (seletor oficial vai até 5 PE; custo real incluído na descrição).`
    );
  }
  const info = infoParts.join(' · ');
  const descritores = spell.descriptors.join(', ');

  // Respeita os sufixos híbridos do `repeating_spells` da ficha oficial CapyCat!
  const row: Roll20RepeatingRow = {
    tipoacao: tipo,
    tipoacaoshow: tipo,
    nameaction: spell.name,
    nameactionshow: spell.name,
    custoacao: custo,
    custoacaoshow: custo,
    info_spells: info,
    informacoes_show: info,
    descritores_actions: descritores,
    descritores_show: descritores,
    alcance_spells: spell.range,
    alcance_show: spell.range,
    alvo_spells: spell.target ?? '',
    alvo_show: spell.target ?? '',
    duracao_spells: spell.duration,
    duracao_show: spell.duration,
    component_spells: spell.components,
    component_show: spell.components,
    gatilho_spells: '',
    gatilho_show: '',
    ataque_spells: '',
    ataque_show: '',
    acerto_spells: '',
    acerto_show: '',
    erro_spells: '',
    erro_show: '',
    efeito_spells: spell.description,
    efeito_show: spell.description,
    // Grava ambos para cobrir divergência entre o HTML (`especial_actions`) e o worker (`especial_spells`)
    especial_actions: '',
    especial_spells: '',
    especial_show: '',
  };

  populateModificationsIntoRow(row, spell.modifications, spell.name, warnings);
  return row;
}

function mapEquipmentItemToRow(
  item: InventoryItem,
  sheet: SkyfallSheet
): Roll20RepeatingRow {
  const isEquippedArmorOrShield =
    item.instanceId === sheet.equippedArmorId ||
    item.instanceId === sheet.equippedShieldId;
  const rdValue = isEquippedArmorOrShield ? (item.damageReduction ?? 0) : 0;

  const descParts: string[] = [];
  if (item.descriptors.length > 0) {
    descParts.push(`[${item.descriptors.join(', ')}]`);
  }
  if (item.damage) {
    descParts.push(`Dano: ${item.damage}${item.damageType ? ` (${item.damageType})` : ''}`);
  }
  if (item.description) {
    descParts.push(item.description);
  }

  return {
    nomeequipamento:
      item.quantity > 1 ? `${item.name} (x${item.quantity})` : item.name,
    tipoequipamento: mapEquipmentType(item.category),
    volumeequipamento: String(item.volume * item.quantity),
    fragmentoequipamento: String(item.arcaneFragments ?? 0),
    reducaoequipamento: String(rdValue),
    descriptionequipamento: descParts.join(' · '),
  };
}

function computeBaseVolumeLimit(strength: number): number {
  return strength > 0 ? 16 + strength * 3 : 16 + strength * 2;
}

function formatHitDiceSummary(sheet: SkyfallSheet): { total: string; current: string } {
  const parts: string[] = [];
  for (const classId of ['combatente', 'especialista', 'ocultista'] as const) {
    const entry = sheet.computed.hitDiceByClass[classId];
    if (entry && entry.count > 0) {
      parts.push(`${entry.count}d${entry.die}`);
    }
  }
  const remaining = Math.max(0, sheet.computed.totalHitDice - sheet.session.hitDiceUsed);
  return {
    total: parts.length > 0 ? parts.join(' + ') : String(sheet.computed.totalHitDice),
    current: String(remaining),
  };
}

/**
 * Converte uma `SkyfallSheet` completa para o esquema exato da ficha oficial
 * de Skyfall RPG da CapyCat Games no Roll20 (`Roll20/roll20-character-sheets/Skyfall`).
 */
export function mapSheetToRoll20Official(
  sheet: SkyfallSheet
): Roll20SkyfallCharacterPayload {
  const warnings: string[] = [];
  const attributes: Roll20AttributeEntry[] = [];
  const characteristics: Roll20RepeatingRow[] = [];

  const pushAttr = (name: string, current: string | number, max = '') => {
    attributes.push({ name, current: String(current), max });
  };

  const legacy = dataRegistry.getLegacyById(sheet.legacyId);
  const heritage = legacy?.heritages.find((h) => h.id === sheet.heritageId);
  const curse = sheet.curseId ? dataRegistry.getCurseById(sheet.curseId) : undefined;
  const background = dataRegistry.getBackgroundById(sheet.backgroundId);
  const deity = sheet.deityId ? dataRegistry.getDeityById(sheet.deityId) : undefined;
  const paths = sheet.pathIds
    .map((id) => dataRegistry.getPathById(id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  // 1. Cabeçalho e identidade
  pushAttr('character_name', sheet.name);
  pushAttr('character_player', sheet.playerName ?? '');
  // Typo preservado da ficha oficial (`pronoum`)
  pushAttr('character_pronoum', sheet.pronouns ?? '');
  pushAttr('character_legacy', legacy?.name ?? sheet.legacyId);
  pushAttr('descriptionlegacy', legacy?.summary ?? '');
  pushAttr('character_heritage', heritage?.name ?? sheet.heritageId);
  pushAttr('descriptionheritage', heritage?.description ?? '');
  pushAttr('character_antecedent', background?.name ?? sheet.backgroundId);
  pushAttr(
    'descriptionantecedent',
    background
      ? `${background.summary}${background.definingEvent ? `\nEvento Marcante: ${background.definingEvent}` : ''}`
      : ''
  );
  pushAttr('character_curse', curse?.name ?? '');
  pushAttr(
    'descriptioncurse',
    curse ? `${curse.summary}\n${curse.curseDrawback}` : ''
  );
  pushAttr('character_melancholy', legacy?.melancholy.name ?? '');
  pushAttr(
    'descriptionmelancholy',
    legacy
      ? `${legacy.melancholy.quote}\n${legacy.melancholy.description}`
      : ''
  );
  pushAttr('character_trilha', paths.map((p) => p.name).join(' / '));
  pushAttr(
    'descriptiontrilha',
    paths.map((p) => `${p.name}: ${p.summary}`).join('\n\n')
  );

  // 2. Classes (até 3 slots oficiais)
  const classEntries = (
    Object.entries(sheet.computed.classLevelsMap) as Array<[ClassId, number]>
  ).filter(([, lvl]) => lvl > 0);

  const firstClass = classEntries[0];
  const secondClass = classEntries[1];
  const thirdClass = classEntries[2];

  pushAttr(
    'character_class',
    firstClass ? CLASS_DISPLAY_NAMES[firstClass[0]] : ''
  );
  pushAttr('character_level', firstClass ? firstClass[1] : sheet.level);
  pushAttr(
    'descriptionclass',
    firstClass ? (dataRegistry.getClassById(firstClass[0])?.summary ?? '') : ''
  );

  pushAttr(
    'character_second_class',
    secondClass ? CLASS_DISPLAY_NAMES[secondClass[0]] : ''
  );
  pushAttr('character_second_level', secondClass ? secondClass[1] : 0);
  pushAttr(
    'description_second_class',
    secondClass ? (dataRegistry.getClassById(secondClass[0])?.summary ?? '') : ''
  );

  pushAttr(
    'character_third_class',
    thirdClass ? CLASS_DISPLAY_NAMES[thirdClass[0]] : ''
  );
  pushAttr('character_third_level', thirdClass ? thirdClass[1] : 0);
  pushAttr(
    'description_third_class',
    thirdClass ? (dataRegistry.getClassById(thirdClass[0])?.summary ?? '') : ''
  );

  pushAttr('proficient_bonus', sheet.computed.proficiencyBonus);

  // 3. Vitais, Catarse, Sombra e Morte
  const vitalsAttrs = buildRoll20VitalsAttributes(extractVitalsFromSheet(sheet), {
    syncHp: true,
    syncTempHp: true,
    syncEp: true,
    syncTempEp: true,
    syncShadow: true,
    bidirectional: false,
  });
  attributes.push(...vitalsAttrs);

  pushAttr('character_catarse', sheet.session.catharsis, '5');
  const hd = formatHitDiceSummary(sheet);
  pushAttr('dadosdevidatotais', hd.total);
  pushAttr('dadosdevidaatuais', hd.current);

  DEATH_CHECKBOX_NAMES.forEach((name, idx) => {
    pushAttr(name, idx < sheet.session.deathSavesFailed ? 'on' : '0');
  });

  // 4. Atributos e 6 Proteções
  const extraProtectionNotes: string[] = [];
  for (const attrKey of ['FOR', 'DES', 'CON', 'INT', 'SAB', 'CAR'] as const) {
    const r20Name = ATTR_KEY_TO_ROLL20[attrKey];
    const attrVal = sheet.computed.effectiveAttributes[attrKey];
    const prot = sheet.computed.protections[attrKey];

    pushAttr(`character_${r20Name}`, attrVal);
    pushAttr(`save_${r20Name}_check`, prot.proficient ? '1' : '0');
    pushAttr(`save_${r20Name}_value`, prot.total);

    const expectedFormula =
      10 + attrVal + (prot.proficient ? sheet.computed.proficiencyBonus : 0);
    if (prot.total !== expectedFormula) {
      const diff = prot.total - expectedFormula;
      extraProtectionNotes.push(
        `${attrKey}: ${prot.total} (${diff >= 0 ? `+${diff}` : diff} além da fórmula base ${expectedFormula})`
      );
    }
  }

  if (extraProtectionNotes.length > 0) {
    warnings.push(
      'A ficha oficial do Roll20 recalcula proteções como 10 + atributo + proficiência ao alterar atributos; bônus extras foram registrados em Características.'
    );
    characteristics.push({
      nomecharacteristics: 'Bônus Extras de Proteção',
      descriptioncharacteristics: extraProtectionNotes.join('\n'),
    });
  }

  // 5. Combate, Deslocamento, Tamanho, RD e Conjuração
  pushAttr('iniciativa', sheet.computed.initiative);
  const specialMoves = Object.entries(sheet.computed.specialMovements ?? {})
    .filter(([, val]) => typeof val === 'number' && val > 0)
    .map(([kind, val]) => `${kind} ${val}m`);
  const displacementText =
    specialMoves.length > 0
      ? `${sheet.computed.effectiveDisplacement}m (${specialMoves.join(', ')})`
      : `${sheet.computed.effectiveDisplacement}m`;
  pushAttr('deslocamento', displacementText);
  pushAttr('tamanho', sheet.computed.size);
  pushAttr('reducaodedano', sheet.computed.physicalDamageReduction);

  const spellAttr = sheet.spellcastingAttribute ?? 'INT';
  pushAttr(
    'spellcasting_attribute',
    `@{character_${ATTR_KEY_TO_ROLL20[spellAttr]}}`
  );
  pushAttr('bonusataquemagia', sheet.computed.spellAttackBonus);

  const langLines: string[] = [];
  if (sheet.languages.length > 0) {
    langLines.push(`Idiomas: ${sheet.languages.join(', ')}`);
  }
  if (sheet.equipmentProficiencies.length > 0) {
    langLines.push(`Proficiências: ${sheet.equipmentProficiencies.join(', ')}`);
  }
  pushAttr('languages', langLines.join('\n'));

  // 6. Perícias (15 fixas) e Aptidões (3 slots oficiais + overflow)
  for (const sk of CORE_SKILLS) {
    const r20Prefix = SKILL_ID_TO_ROLL20_PREFIX[sk.id];
    const computedSkill = sheet.computed.skills[sk.id];
    const isProf =
      computedSkill.rank === 'proficient' || computedSkill.rank === 'expert';
    const isExpert = computedSkill.rank === 'expert';

    pushAttr(`${r20Prefix}_proficiency`, isProf ? '1' : '0');
    pushAttr(`${r20Prefix}_especialization`, isExpert ? '1' : '0');
    pushAttr(`mod_${r20Prefix}`, computedSkill.otherBonus);
  }

  APTITUDE_SLOT_META.forEach((slot, idx) => {
    const apt = sheet.aptitudes[idx];
    if (apt) {
      pushAttr(slot.select, apt.name);
      pushAttr(
        `${slot.prefix}_proficiency`,
        apt.rank === 'proficient' || apt.rank === 'expert' ? '1' : '0'
      );
      pushAttr(
        `${slot.prefix}_especialization`,
        apt.rank === 'expert' ? '1' : '0'
      );
      pushAttr(`mod_${slot.prefix}`, apt.bonus ?? 0);
    } else {
      pushAttr(slot.select, '');
      pushAttr(`${slot.prefix}_proficiency`, '0');
      pushAttr(`${slot.prefix}_especialization`, '0');
      pushAttr(`mod_${slot.prefix}`, 0);
    }
  });

  if (sheet.aptitudes.length > 3) {
    const extraApts = sheet.aptitudes
      .slice(3)
      .map((a) => `${a.name} (${a.rank}, ${a.defaultAttribute})`)
      .join('\n');
    warnings.push(
      `Ficha possui ${sheet.aptitudes.length} aptidões; as excedentes foram listadas em Características.`
    );
    characteristics.push({
      nomecharacteristics: 'Aptidões Adicionais',
      descriptioncharacteristics: extraApts,
    });
  }

  // 7. Volume, Fragmentos e Moedas
  const baseVol = computeBaseVolumeLimit(sheet.computed.effectiveAttributes.FOR);
  const volumeExtra = sheet.computed.maxVolume - baseVol;
  pushAttr('volumeatual', sheet.computed.usedVolume);
  pushAttr('volumelimite', baseVol);
  pushAttr('volumeextra', volumeExtra);
  pushAttr('fragmentosatual', sheet.computed.usedArcaneFragments);
  pushAttr('fragmentolimite', sheet.computed.arcaneFragmentLimit);
  pushAttr('trocado', sheet.currency.trocados);
  pushAttr('pila', sheet.currency.pilas);
  pushAttr('kilo', sheet.currency.kurmacs);

  // 8. Seções repetitivas
  const attacks = sheet.computed.attacks.map((atk) =>
    mapAttackToRepeatingRow(atk, sheet)
  );

  const actions: Roll20RepeatingRow[] = [];
  const allAbilities = collectCharacterAbilities(sheet);
  for (const entry of allAbilities) {
    if (entry.item.execution === 'passiva' && (!entry.item.modifications || entry.item.modifications.length === 0)) {
      characteristics.push({
        nomecharacteristics: `${entry.item.name} (${entry.source})`,
        descriptioncharacteristics: entry.item.effect ?? entry.item.summary,
      });
    } else {
      actions.push(mapAbilityToActionRow(entry.item, entry.source, warnings));
    }
  }

  const allSpellIds = Array.from(new Set([...sheet.trickIds, ...sheet.spellIds]));
  const spells: Roll20RepeatingRow[] = [];
  for (const spellId of allSpellIds) {
    const spellDef = dataRegistry.getSpellById(spellId);
    if (spellDef) {
      spells.push(mapSpellToSpellRow(spellDef, warnings));
    }
  }

  const equipment = sheet.inventory.map((item) =>
    mapEquipmentItemToRow(item, sheet)
  );

  // Se houver RD passiva fora de armadura/escudo equipado, preserva a soma correta no worker da CapyCat
  const equippedItemsRd = sheet.inventory.reduce((sum, item) => {
    const isEquipped =
      item.instanceId === sheet.equippedArmorId ||
      item.instanceId === sheet.equippedShieldId;
    return sum + (isEquipped ? (item.damageReduction ?? 0) : 0);
  }, 0);
  const passiveRdDiff = sheet.computed.physicalDamageReduction - equippedItemsRd;
  if (passiveRdDiff > 0) {
    equipment.push({
      nomeequipamento: 'RD Passiva (Traços / Talentos)',
      tipoequipamento: '-',
      volumeequipamento: '0',
      fragmentoequipamento: '0',
      reducaoequipamento: String(passiveRdDiff),
      descriptionequipamento:
        'Item virtual adicionado para manter a Redução de Dano sincronizada com o cálculo automático da ficha oficial.',
    });
  }

  // 9. Características extras (Resistências, Deusa, Notas/Motivação/Aparência)
  const damageTraits: string[] = [];
  if (sheet.computed.resistances.length > 0) {
    damageTraits.push(`Resistências: ${sheet.computed.resistances.join(', ')}`);
  }
  if (sheet.computed.immunities.length > 0) {
    damageTraits.push(`Imunidades: ${sheet.computed.immunities.join(', ')}`);
  }
  if (sheet.computed.vulnerabilities.length > 0) {
    damageTraits.push(`Vulnerabilidades: ${sheet.computed.vulnerabilities.join(', ')}`);
  }
  if (damageTraits.length > 0) {
    characteristics.push({
      nomecharacteristics: 'Resistências e Imunidades',
      descriptioncharacteristics: damageTraits.join('\n'),
    });
  }

  if (deity) {
    characteristics.push({
      nomecharacteristics: `Devoção: ${deity.name}`,
      descriptioncharacteristics: `Dogmas: ${deity.dogmas.join(' · ')}\nBênçãos: ${deity.blessings.join(' · ')}`,
    });
  }

  const bioParts: string[] = [];
  if (sheet.presentationPhrase) bioParts.push(`Frase: "${sheet.presentationPhrase}"`);
  if (sheet.motivation) bioParts.push(`Motivação: ${sheet.motivation}`);
  if (sheet.appearance) bioParts.push(`Aparência: ${sheet.appearance}`);
  if (sheet.notes) bioParts.push(`Notas: ${sheet.notes}`);
  if (bioParts.length > 0) {
    characteristics.push({
      nomecharacteristics: 'História, Motivação e Notas',
      descriptioncharacteristics: bioParts.join('\n\n'),
    });
  }

  return {
    schemaVersion: 1,
    targetSheet: 'skyfallofficial',
    exportedAt: new Date().toISOString(),
    sourceSheetId: sheet.id,
    characterName: sheet.name,
    attributes,
    repeating: {
      attacks,
      actions,
      spells,
      equipment,
      characteristics,
    },
    warnings,
  };
}

/**
 * Serializa a ficha mapeada em JSON legível (`.roll20.skyfall.json`) para backup/importação offline.
 */
export function exportSheetToRoll20Json(sheet: SkyfallSheet): string {
  return JSON.stringify(mapSheetToRoll20Official(sheet), null, 2);
}
