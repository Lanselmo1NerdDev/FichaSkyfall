import {
  PDFButton,
  PDFCheckBox,
  PDFDocument,
  PDFDropdown,
  PDFTextField,
  type PDFField,
} from 'pdf-lib';
import type {
  AbilityBlock,
  ActionExecution,
  ClassId,
  ProficiencyRank,
  SkyfallSheet,
  SpellDefinition,
} from '@/types';
import { CORE_SKILLS, dataRegistry } from '@/data';
import {
  ABILITIES_HEADER_PATH_FIELD,
  ABILITY_CARD_SLOTS,
  APTITUDE_PDF_ROWS,
  ATTRIBUTE_PDF_FIELDS,
  INVENTORY_SLOT_SUFFIXES,
  OFFICIAL_APTITUDE_OPTIONS,
  PAGE1_FIELDS,
  PAGE2_HEADER_FIELDS,
  SKILL_PDF_FIELDS,
  SPELL_CARD_SLOTS,
  SPELL_LAYER_TO_PDF,
  SPELL_PAGE_HEADERS,
  SPELL_TYPE_TO_PDF,
  SPELLCASTING_ATTR_TO_PDF,
  formatSigned,
  sanitizeWinAnsi,
} from './fieldMap10';
import {
  appendOverflowAndNotesPages,
  type AppendixSection,
} from './extraPages';

export interface PdfExportOptions {
  /** Se false (padrão), remove páginas de habilidades/magias não utilizadas (4, 5, 6, 7, 8). */
  includeEmptyPages?: boolean;
  /** Se true (padrão), anexa página A4 extra para overflow e notas/aparência/motivação. */
  includeNotesAppendix?: boolean;
  /** Se true, achata os campos do formulário (não editável). Padrão: false (editável). */
  flatten?: boolean;
}

interface ExportableAbility {
  name: string;
  epCost?: number;
  repeatableCost?: boolean;
  descriptors: string[];
  description: string;
}

const EXECUTION_LABELS: Record<ActionExecution, string> = {
  acao: 'Ação',
  acao_bonus: 'Ação Bônus',
  reacao: 'Reação',
  acao_livre: 'Ação Livre',
  especial: 'Especial',
  passiva: 'Passiva',
};

type FieldIndex = Map<string, PDFField>;

function safeSetText(fields: FieldIndex, fieldName: string, value: string): void {
  const field = fields.get(fieldName);
  if (field instanceof PDFTextField) {
    field.setText(sanitizeWinAnsi(value));
  }
}

function safeSelectDropdown(
  fields: FieldIndex,
  fieldName: string,
  value: string
): void {
  const field = fields.get(fieldName);
  if (field instanceof PDFDropdown) {
    const options = field.getOptions();
    if (options.includes(value)) {
      field.select(value);
    } else {
      const lower = value.toLowerCase();
      const match = options.find((o) => o.toLowerCase() === lower);
      if (match) field.select(match);
    }
  }
}

function safeSetCheckbox(
  fields: FieldIndex,
  fieldName: string,
  checked: boolean
): void {
  const field = fields.get(fieldName);
  if (field instanceof PDFCheckBox) {
    if (checked) field.check();
    else field.uncheck();
  }
}

/**
 * Configura os 3 botões sobrepostos `O` (não treinado), `P` (proficiente), `E` (expert)
 * do PDF oficial: o ativo recebe flag `Print` (4) visível na tela e na impressão;
 * os inativos recebem `Hidden | NoView` (34) para não aparecerem nem imprimirem.
 */
function setOPEIndicator(
  fields: FieldIndex,
  prefix: string,
  rank: ProficiencyRank
): void {
  const activeSuffix =
    rank === 'expert' ? 'E' : rank === 'proficient' ? 'P' : 'O';
  for (const suffix of ['O', 'P', 'E'] as const) {
    const field = fields.get(`${prefix} ${suffix}`);
    if (field instanceof PDFButton) {
      const isActive = suffix === activeSuffix;
      for (const widget of field.acroField.getWidgets()) {
        widget.setFlags(isActive ? 4 : 34);
      }
    }
  }
}

function formatAbilityDescription(ab: AbilityBlock): string {
  const parts: string[] = [];
  const metaBits: string[] = [EXECUTION_LABELS[ab.execution]];
  if (ab.range) metaBits.push(`Alcance: ${ab.range}`);
  if (ab.target) metaBits.push(`Alvo: ${ab.target}`);
  if (ab.duration) metaBits.push(`Duração: ${ab.duration}`);
  parts.push(metaBits.join(' | '));
  if (ab.trigger) parts.push(`Gatilho: ${ab.trigger}`);
  if (ab.attack) parts.push(`Ataque: ${ab.attack}`);
  if (ab.hit) parts.push(`Acerto: ${ab.hit}`);
  if (ab.miss) parts.push(`Erro: ${ab.miss}`);
  if (ab.effect) parts.push(ab.effect);
  else if (ab.summary) parts.push(ab.summary);
  if (ab.special) parts.push(`Especial: ${ab.special}`);
  if (ab.modifications && ab.modifications.length > 0) {
    for (const mod of ab.modifications) {
      parts.push(`${mod.costLabel} [${mod.kind}]: ${mod.text}`);
    }
  }
  return parts.join('\n');
}

function collectSheetAbilities(sheet: SkyfallSheet): ExportableAbility[] {
  const list: ExportableAbility[] = [];
  const seen = new Set<string>();

  const pushBlock = (ab: AbilityBlock) => {
    if (seen.has(ab.id)) return;
    seen.add(ab.id);
    list.push({
      name: ab.name,
      epCost: ab.epCost,
      repeatableCost: ab.repeatableCost,
      descriptors: ab.descriptors,
      description: formatAbilityDescription(ab),
    });
  };

  // Habilidades de Classe (por classe e nível atual naquela classe)
  for (const [cid, clsLv] of Object.entries(sheet.computed.classLevelsMap) as Array<
    [ClassId, number]
  >) {
    if (clsLv <= 0) continue;
    const clsDef = dataRegistry.getClassById(cid);
    if (!clsDef) continue;
    for (const ab of clsDef.abilities) {
      pushBlock(ab);
    }
    if (clsDef.subChoices) {
      const chosenId =
        cid === 'combatente'
          ? sheet.fightingStyleId
          : cid === 'especialista'
            ? sheet.specialtyId
            : sheet.occultistTradition;
      const chosenOpt = clsDef.subChoices.options.find((o) => o.id === chosenId);
      if (chosenOpt) pushBlock(chosenOpt);
    }
  }
  if (
    sheet.heritageFightingStyleId &&
    sheet.heritageFightingStyleId !== sheet.fightingStyleId
  ) {
    const combatenteDef = dataRegistry.getClassById('combatente');
    const heritageStyle = combatenteDef?.subChoices?.options.find(
      (o) => o.id === sheet.heritageFightingStyleId
    );
    if (heritageStyle) pushBlock(heritageStyle);
  }

  // Habilidades de Trilhas (iniciais e avançadas)
  for (const pid of sheet.pathIds) {
    const path = dataRegistry.getPathById(pid);
    if (!path) continue;
    for (const ab of path.initialFeatures) pushBlock(ab);
    if (sheet.advancedPathIds.includes(pid)) {
      for (const ab of path.advancedFeatures) pushBlock(ab);
    }
  }

  // Talentos escolhidos
  for (const tid of sheet.talentIds) {
    const talent = dataRegistry.getTalentById(tid);
    if (!talent) continue;
    if (talent.ability) {
      pushBlock(talent.ability);
    } else if (!seen.has(talent.id)) {
      seen.add(talent.id);
      list.push({
        name: talent.name,
        descriptors: ['Talento'],
        description: talent.description,
      });
    }
  }

  // Habilidades customizadas
  for (const custom of sheet.customAbilities) {
    pushBlock(custom);
  }

  return list;
}

function collectSheetSpells(sheet: SkyfallSheet): SpellDefinition[] {
  const allIds = [...sheet.trickIds, ...sheet.spellIds];
  const seen = new Set<string>();
  const spells: SpellDefinition[] = [];
  for (const id of allIds) {
    if (seen.has(id)) continue;
    seen.add(id);
    const def = dataRegistry.getSpellById(id);
    if (def) spells.push(def);
  }
  return spells;
}

function mapAbilityCostOption(ab: ExportableAbility): string {
  if (ab.repeatableCost) return 'Repetível';
  if (!ab.epCost || ab.epCost <= 0) return '-';
  const clamped = Math.min(5, Math.max(1, ab.epCost));
  return `${clamped} PE`;
}

function mapSpellCostOption(epCost: number): string {
  if (epCost <= 0) return '1 PE';
  const clamped = Math.min(8, Math.max(1, epCost));
  return `${clamped} PE`;
}

function removePagesCleanly(pdfDoc: PDFDocument, zeroBasedIndices: number[]): void {
  if (zeroBasedIndices.length === 0) return;
  const pages = pdfDoc.getPages();
  const removedRefs = new Set(
    zeroBasedIndices
      .filter((idx) => idx >= 0 && idx < pages.length)
      .map((idx) => pages[idx]!.ref.toString())
  );

  // Remove referências de widgets nas páginas que serão excluídas para manter o AcroForm íntegro
  const form = pdfDoc.getForm();
  for (const field of form.getFields()) {
    const widgets = field.acroField.getWidgets();
    for (let i = widgets.length - 1; i >= 0; i--) {
      const w = widgets[i]!;
      const pRef = w.P();
      if (pRef && removedRefs.has(pRef.toString())) {
        const kids = field.acroField.Kids();
        if (kids) {
          field.acroField.removeWidget(i);
        }
      }
    }
  }

  // Remove de trás para frente
  const sortedDesc = [...new Set(zeroBasedIndices)].sort((a, b) => b - a);
  for (const idx of sortedDesc) {
    if (idx >= 0 && idx < pdfDoc.getPageCount()) {
      pdfDoc.removePage(idx);
    }
  }
}

/**
 * Preenche o PDF Oficial Editável de Skyfall RPG 1.0 a partir de uma SkyfallSheet.
 * Função pura (recebe bytes do template) para ser testável tanto no navegador quanto no Vitest/Node.
 */
export async function fillOfficialSheetPdf(
  sheet: SkyfallSheet,
  templateBytes: Uint8Array,
  options: PdfExportOptions = {}
): Promise<Uint8Array> {
  const {
    includeEmptyPages = false,
    includeNotesAppendix = true,
    flatten = false,
  } = options;

  const pdfDoc = await PDFDocument.load(templateBytes);
  const form = pdfDoc.getForm();
  // Índice O(1) de campos — evita que form.getField() re-parseie os 1.576 campos a cada escrita
  const fields: FieldIndex = new Map(
    form.getFields().map((f) => [f.getName(), f])
  );

  const legacy = dataRegistry.getLegacyById(sheet.legacyId);
  const heritage = legacy?.heritages.find((h) => h.id === sheet.heritageId);
  const background = dataRegistry.getBackgroundById(sheet.backgroundId);
  const curse = sheet.curseId ? dataRegistry.getCurseById(sheet.curseId) : undefined;
  const pathNames = sheet.pathIds
    .map((pid) => dataRegistry.getPathById(pid)?.name)
    .filter((n): n is string => Boolean(n));
  const pathSummary = pathNames.join(' / ');

  const classLabel = (
    Object.entries(sheet.computed.classLevelsMap) as Array<[ClassId, number]>
  )
    .filter(([, lv]) => lv > 0)
    .map(([cid, lv]) => {
      const def = dataRegistry.getClassById(cid);
      return sheet.classLevels.some((r) => r.classId !== cid)
        ? `${def?.name ?? cid} ${lv}`
        : (def?.name ?? cid);
    })
    .join(' / ');

  // =========================================================================
  // PÁGINA 1 — FICHA PRINCIPAL
  // =========================================================================
  safeSetText(fields, PAGE1_FIELDS.name, sheet.name);
  safeSetText(fields, PAGE1_FIELDS.pronouns, sheet.pronouns ?? '');
  safeSetText(fields, PAGE1_FIELDS.level, String(sheet.level));
  safeSetText(fields, PAGE1_FIELDS.className, classLabel);
  safeSetText(fields, PAGE1_FIELDS.legacy, legacy?.name ?? sheet.legacyId);
  safeSetText(fields, PAGE1_FIELDS.heritage, heritage?.name ?? sheet.heritageId);
  safeSetText(fields, PAGE1_FIELDS.background, background?.name ?? sheet.backgroundId);
  safeSetText(fields, PAGE1_FIELDS.curse, curse?.name ?? '-');
  safeSetText(fields, PAGE1_FIELDS.playerName, sheet.playerName ?? '');

  // Atributos & 6 Proteções
  for (const [attr, mapping] of Object.entries(ATTRIBUTE_PDF_FIELDS) as Array<
    [keyof typeof ATTRIBUTE_PDF_FIELDS, (typeof ATTRIBUTE_PDF_FIELDS)[keyof typeof ATTRIBUTE_PDF_FIELDS]]
  >) {
    const val = sheet.computed.effectiveAttributes[attr];
    const prot = sheet.computed.protections[attr];
    safeSetText(fields, mapping.value, formatSigned(val));
    safeSetText(fields, mapping.protection, String(prot.total));
    setOPEIndicator(
      fields,
      mapping.opePrefix,
      prot.proficient ? 'proficient' : 'none'
    );
  }

  // Proficiência, Combate & Vitais
  safeSetText(fields, PAGE1_FIELDS.proficiency, formatSigned(sheet.computed.proficiencyBonus));
  safeSetText(fields, PAGE1_FIELDS.initiative, formatSigned(sheet.computed.initiative));
  safeSetText(fields, PAGE1_FIELDS.damageReduction, String(sheet.computed.physicalDamageReduction));
  safeSetText(fields, PAGE1_FIELDS.displacement, `${sheet.computed.effectiveDisplacement}m`);
  safeSetText(fields, PAGE1_FIELDS.size, sheet.computed.size);
  safeSetText(fields, PAGE1_FIELDS.catharsis, String(sheet.session.catharsis));
  safeSetText(fields, PAGE1_FIELDS.epCurrent, String(sheet.session.currentEp));
  safeSetText(fields, PAGE1_FIELDS.epTotal, String(sheet.computed.maxEp));
  safeSetText(fields, PAGE1_FIELDS.hpMax, String(sheet.computed.maxHp));
  safeSetText(fields, PAGE1_FIELDS.hpCurrent, String(sheet.session.currentHp));
  safeSetText(fields, PAGE1_FIELDS.hpTemp, sheet.session.tempHp > 0 ? String(sheet.session.tempHp) : '');

  const hdEntries = Object.values(sheet.computed.hitDiceByClass).filter((h) => h.count > 0);
  const hdTypeLabel =
    hdEntries.length === 1
      ? `d${hdEntries[0]!.die}`
      : hdEntries.map((h) => `${h.count}d${h.die}`).join('+');
  safeSetText(fields, PAGE1_FIELDS.hitDieType, hdTypeLabel);
  safeSetText(fields, PAGE1_FIELDS.hitDiceTotal, String(sheet.computed.totalHitDice));
  safeSetText(fields, PAGE1_FIELDS.hitDiceUsed, String(sheet.session.hitDiceUsed));

  // 15 Perícias Fixas (com correção do Bug #1 de Percepção em SKILL_PDF_FIELDS)
  for (const sk of CORE_SKILLS) {
    const computedSk = sheet.computed.skills[sk.id];
    const mapping = SKILL_PDF_FIELDS[sk.id];
    safeSetText(
      fields,
      mapping.other,
      computedSk.otherBonus !== 0 ? formatSigned(computedSk.otherBonus) : ''
    );
    safeSetText(fields, mapping.total, formatSigned(computedSk.total));
    setOPEIndicator(fields, mapping.opePrefix, computedSk.rank);
  }

  // 3 Aptidões (com correção do Bug #2: ordem Apti3 / Apti2 / Apti1)
  const rankWeight = (r: ProficiencyRank): number =>
    r === 'expert' ? 2 : r === 'proficient' ? 1 : 0;
  const highestAptRank: ProficiencyRank = sheet.aptitudes.reduce<ProficiencyRank>(
    (acc, a) => (rankWeight(a.rank) > rankWeight(acc) ? a.rank : acc),
    'none'
  );
  setOPEIndicator(fields, 'Apti', highestAptRank);
  for (let i = 0; i < APTITUDE_PDF_ROWS.length; i++) {
    const row = APTITUDE_PDF_ROWS[i]!;
    const apt = sheet.aptitudes[i];
    if (!apt) {
      safeSelectDropdown(fields, row.dropdown, '-');
      continue;
    }
    const normalized = apt.name.trim().toLowerCase();
    const matchedOpt = OFFICIAL_APTITUDE_OPTIONS.find((o) => o === normalized);
    if (matchedOpt) {
      safeSelectDropdown(fields, row.dropdown, matchedOpt);
    }
    const attrVal = sheet.computed.effectiveAttributes[apt.defaultAttribute];
    const profMult = rankWeight(apt.rank);
    const otherBonus = apt.bonus ?? 0;
    const total = attrVal + profMult * sheet.computed.proficiencyBonus + otherBonus;
    safeSetText(fields, row.other, otherBonus !== 0 ? formatSigned(otherBonus) : '');
    safeSetText(fields, row.total, formatSigned(total));
  }

  // Pontos de Sombra (0..5) & Testes de Morte (0..3)
  PAGE1_FIELDS.shadowCheckboxes.forEach((cb, idx) => {
    safeSetCheckbox(fields, cb, idx < sheet.session.shadowPointsSpent);
  });
  PAGE1_FIELDS.deathSaveCheckboxes.forEach((cb, idx) => {
    safeSetCheckbox(fields, cb, idx < sheet.session.deathSavesFailed);
  });

  // 5 Linhas de Ataques
  sheet.computed.attacks.slice(0, PAGE1_FIELDS.attackRows.length).forEach((atk, idx) => {
    const row = PAGE1_FIELDS.attackRows[idx]!;
    safeSetText(fields, row.name, atk.name);
    safeSetText(fields, row.attack, formatSigned(atk.attackBonus));
    safeSetText(
      fields,
      row.damage,
      `${atk.damageFormula}${atk.damageType ? ` ${atk.damageType.slice(0, 4)}.` : ''}`
    );
  });

  // Coluna Direita — Traços de Legado, Melancolia, Herança, Antecedente e Maldição
  if (legacy) {
    safeSetText(
      fields,
      PAGE1_FIELDS.legacyTraits,
      legacy.traits.map((t) => `${t.name}: ${t.summary}`).join('\n')
    );
    safeSetText(fields, PAGE1_FIELDS.melancholyName, legacy.melancholy.name);
    safeSetText(fields, PAGE1_FIELDS.melancholyDesc, legacy.melancholy.description);
  }
  if (heritage) {
    const heritageText = [
      heritage.description,
      ...heritage.traits.map((t) => `${t.name}: ${t.summary}`),
    ]
      .filter(Boolean)
      .join('\n');
    safeSetText(fields, PAGE1_FIELDS.heritageTraits, heritageText);
  }
  if (background) {
    safeSetText(
      fields,
      PAGE1_FIELDS.backgroundTraits,
      `${background.feature.name}: ${background.feature.summary}\nEvento: ${background.definingEvent}`
    );
  }
  if (curse) {
    const curseText = [
      `Maldição: ${curse.curseDrawback}`,
      ...curse.traits.map((t) => `${t.name}: ${t.summary}`),
    ].join('\n');
    safeSetText(fields, PAGE1_FIELDS.curseTraits, curseText);
  }

  // Idiomas, Outras Proficiências & Resistências
  const profLines: string[] = [];
  if (sheet.languages.length > 0) {
    profLines.push(`Idiomas: ${sheet.languages.join(', ')}`);
  }
  if (sheet.equipmentProficiencies.length > 0) {
    profLines.push(`Proficiências: ${sheet.equipmentProficiencies.join(', ')}`);
  }
  if (sheet.computed.resistances.length > 0) {
    profLines.push(`Resistências: ${sheet.computed.resistances.join(', ')}`);
  }
  if (sheet.computed.immunities.length > 0) {
    profLines.push(`Imunidades: ${sheet.computed.immunities.join(', ')}`);
  }
  if (sheet.computed.vulnerabilities.length > 0) {
    profLines.push(`Vulnerabilidades: ${sheet.computed.vulnerabilities.join(', ')}`);
  }
  if (sheet.aptitudes.length > 3) {
    profLines.push(
      `Aptidões extras: ${sheet.aptitudes.slice(3).map((a) => a.name).join(', ')}`
    );
  }
  safeSetText(fields, PAGE1_FIELDS.languagesAndProficiencies, profLines.join('\n'));

  // Equipamentos diversos & Moedas
  const miscLines = sheet.inventory
    .slice(0, 12)
    .map((item) => `${item.quantity > 1 ? `${item.quantity}x ` : ''}${item.name}`);
  if (sheet.currency.kurmacs > 0) {
    miscLines.push(`Kurmacs ($K): ${sheet.currency.kurmacs}`);
  }
  safeSetText(fields, PAGE1_FIELDS.miscEquipment, miscLines.join('\n'));
  safeSetText(fields, PAGE1_FIELDS.pilas, String(sheet.currency.pilas));
  safeSetText(fields, PAGE1_FIELDS.trocados, String(sheet.currency.trocados));

  // =========================================================================
  // PÁGINA 2 — INVENTÁRIO (24 CARTÕES)
  // =========================================================================
  safeSetText(fields, PAGE2_HEADER_FIELDS.level, String(sheet.level));
  safeSetText(fields, PAGE2_HEADER_FIELDS.className, classLabel);
  safeSetText(fields, PAGE2_HEADER_FIELDS.path, pathSummary);
  safeSetText(fields, PAGE2_HEADER_FIELDS.volumeUsed, String(sheet.computed.usedVolume));
  safeSetText(fields, PAGE2_HEADER_FIELDS.volumeMax, String(sheet.computed.maxVolume));
  safeSetText(
    fields,
    PAGE2_HEADER_FIELDS.fragmentsUsed,
    String(sheet.computed.usedArcaneFragments)
  );
  safeSetText(
    fields,
    PAGE2_HEADER_FIELDS.fragmentsMax,
    String(sheet.computed.arcaneFragmentLimit)
  );

  const itemsInPdf = sheet.inventory.slice(0, INVENTORY_SLOT_SUFFIXES.length);
  const overflowItems = sheet.inventory.slice(INVENTORY_SLOT_SUFFIXES.length);

  itemsInPdf.forEach((item, idx) => {
    const suffix = INVENTORY_SLOT_SUFFIXES[idx]!;
    const nameLabel =
      item.quantity > 1 ? `${item.name} (x${item.quantity})` : item.name;
    const descBits: string[] = [];
    if (item.damage) {
      descBits.push(`Dano: ${item.damage}${item.damageType ? ` (${item.damageType})` : ''}`);
    }
    if (item.damageReduction !== undefined) {
      descBits.push(`RD: ${item.damageReduction}`);
    }
    if (item.range) descBits.push(`Alcance: ${item.range}`);
    if (item.description) descBits.push(item.description);

    safeSetText(fields, `ItemNome${suffix}`, nameLabel);
    safeSetText(fields, `ItemDescritores${suffix}`, item.descriptors.join(', '));
    safeSetText(fields, `ItemVol${suffix}`, String(item.volume * item.quantity));
    safeSetText(
      fields,
      `ItemFrag${suffix}`,
      item.arcaneFragments ? String(item.arcaneFragments) : ''
    );
    safeSetText(fields, `ItemDesc${suffix}`, descBits.join(' | '));
  });

  // =========================================================================
  // PÁGINAS 3–5 — HABILIDADES E TALENTOS (27 CARTÕES)
  // =========================================================================
  safeSetText(fields, ABILITIES_HEADER_PATH_FIELD, pathSummary);
  const abilities = collectSheetAbilities(sheet);
  const abilitiesInPdf = abilities.slice(0, ABILITY_CARD_SLOTS.length);
  const overflowAbilities = abilities.slice(ABILITY_CARD_SLOTS.length);

  abilitiesInPdf.forEach((ab, idx) => {
    const slot = ABILITY_CARD_SLOTS[idx]!;
    safeSetText(fields, slot.name, ab.name);
    safeSelectDropdown(fields, slot.cost, mapAbilityCostOption(ab));
    safeSetText(fields, slot.descriptors, ab.descriptors.join(', '));
    safeSetText(fields, slot.description, ab.description);
  });

  // =========================================================================
  // PÁGINAS 6–8 — MAGIAS E TRUQUES (27 CARTÕES)
  // =========================================================================
  const spells = collectSheetSpells(sheet);
  const spellsInPdf = spells.slice(0, SPELL_CARD_SLOTS.length);
  const overflowSpells = spells.slice(SPELL_CARD_SLOTS.length);

  const spellAttrLabel = sheet.spellcastingAttribute
    ? SPELLCASTING_ATTR_TO_PDF[sheet.spellcastingAttribute]
    : 'Inteligência';
  const spellBonusLabel = formatSigned(sheet.computed.spellAttackBonus);

  for (const header of SPELL_PAGE_HEADERS) {
    safeSelectDropdown(fields, header.attr, spellAttrLabel);
    safeSetText(fields, header.bonus, spellBonusLabel);
    safeSetText(fields, header.path, pathSummary);
    safeSetText(fields, header.className, classLabel);
    safeSetText(fields, header.level, String(sheet.level));
  }

  spellsInPdf.forEach((spell, idx) => {
    const slot = SPELL_CARD_SLOTS[idx]!;
    const bodyParts = [spell.description];
    if (spell.components) bodyParts.unshift(`Comp.: ${spell.components}`);
    if (spell.target) bodyParts.unshift(`Alvo: ${spell.target}`);
    if (spell.modifications && spell.modifications.length > 0) {
      for (const m of spell.modifications) {
        bodyParts.push(`${m.costLabel} [${m.kind}]: ${m.text}`);
      }
    }

    safeSetText(fields, slot.name, spell.name);
    safeSelectDropdown(fields, slot.cost, mapSpellCostOption(spell.epCost));
    safeSelectDropdown(fields, slot.layer, SPELL_LAYER_TO_PDF[spell.layer]);
    safeSelectDropdown(fields, slot.type, SPELL_TYPE_TO_PDF[spell.type]);
    safeSetText(fields, slot.descriptors, spell.descriptors.join(', '));
    safeSetText(fields, slot.range, spell.range);
    safeSetText(fields, slot.duration, spell.duration);
    safeSetText(fields, slot.description, bodyParts.join('\n'));
  });

  // =========================================================================
  // REMOÇÃO OPCIONAL DE PÁGINAS EM BRANCO (4, 5, 6, 7, 8)
  // =========================================================================
  if (!includeEmptyPages) {
    const pagesToRemove: number[] = [];
    // Página 4 (index 3) só usada se houver > 9 habilidades; Página 5 (index 4) se > 18
    if (abilities.length <= 9) pagesToRemove.push(3);
    if (abilities.length <= 18) pagesToRemove.push(4);
    // Páginas de Magias 6, 7, 8 (indices 5, 6, 7)
    if (spells.length === 0) {
      pagesToRemove.push(5, 6, 7);
    } else {
      if (spells.length <= 9) pagesToRemove.push(6);
      if (spells.length <= 18) pagesToRemove.push(7);
    }
    removePagesCleanly(pdfDoc, pagesToRemove);
  }

  // =========================================================================
  // PÁGINAS EXTRAS DE OVERFLOW E ANOTAÇÕES
  // =========================================================================
  const appendixSections: AppendixSection[] = [];
  if (overflowItems.length > 0) {
    appendixSections.push({
      title: 'Inventário Adicional (Overflow)',
      entries: overflowItems.map((it) => ({
        heading: `${it.name}${it.quantity > 1 ? ` (x${it.quantity})` : ''}`,
        meta: `Volume: ${it.volume * it.quantity}${it.arcaneFragments ? ` | Fragmentos: ${it.arcaneFragments}` : ''}${it.descriptors.length ? ` | ${it.descriptors.join(', ')}` : ''}`,
        body: it.description ?? '-',
      })),
    });
  }
  if (overflowAbilities.length > 0) {
    appendixSections.push({
      title: 'Habilidades e Talentos Adicionais',
      entries: overflowAbilities.map((ab) => ({
        heading: ab.name,
        meta: `${mapAbilityCostOption(ab)}${ab.descriptors.length ? ` | ${ab.descriptors.join(', ')}` : ''}`,
        body: ab.description,
      })),
    });
  }
  if (overflowSpells.length > 0) {
    appendixSections.push({
      title: 'Magias e Truques Adicionais',
      entries: overflowSpells.map((sp) => ({
        heading: sp.name,
        meta: `${SPELL_LAYER_TO_PDF[sp.layer]} | ${SPELL_TYPE_TO_PDF[sp.type]} | ${sp.epCost} PE | Alcance: ${sp.range} | Duração: ${sp.duration}`,
        body: sp.description,
      })),
    });
  }

  if (includeNotesAppendix) {
    const bioEntries: AppendixSection['entries'] = [];
    if (sheet.presentationPhrase?.trim()) {
      bioEntries.push({
        heading: 'Descrição do Personagem',
        body: sheet.presentationPhrase.trim(),
      });
    }
    if (sheet.motivation?.trim()) {
      bioEntries.push({
        heading: 'Motivação',
        body: sheet.motivation.trim(),
      });
    }
    if (sheet.appearance?.trim()) {
      bioEntries.push({
        heading: 'Aparência',
        body: sheet.appearance.trim(),
      });
    }
    if (sheet.notes?.trim()) {
      bioEntries.push({
        heading: 'Anotações de Campanha',
        body: sheet.notes.trim(),
      });
    }
    if (bioEntries.length > 0) {
      appendixSections.push({
        title: 'História, Aparência e Anotações',
        entries: bioEntries,
      });
    }
  }

  if (appendixSections.length > 0) {
    await appendOverflowAndNotesPages(pdfDoc, sheet.name, appendixSections);
  }

  if (flatten) {
    form.flatten();
  }

  return pdfDoc.save();
}

function slugifyFilename(name: string): string {
  const base = name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return base || 'personagem';
}

/**
 * Carrega `/ficha-skyfall-oficial.pdf`, preenche com os dados da ficha e dispara download no navegador.
 */
export async function downloadOfficialSheetPdf(
  sheet: SkyfallSheet,
  options?: PdfExportOptions
): Promise<void> {
  const res = await fetch('/ficha-skyfall-oficial.pdf');
  if (!res.ok) {
    throw new Error(
      `Não foi possível carregar o template PDF oficial (${res.status}).`
    );
  }
  const templateBytes = new Uint8Array(await res.arrayBuffer());
  const filledBytes = await fillOfficialSheetPdf(sheet, templateBytes, options);

  const arrayBuffer = filledBytes.buffer.slice(
    filledBytes.byteOffset,
    filledBytes.byteOffset + filledBytes.byteLength
  ) as ArrayBuffer;
  const blob = new Blob([arrayBuffer], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `ficha-skyfall-${slugifyFilename(sheet.name)}-nv${sheet.level}.pdf`;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}
