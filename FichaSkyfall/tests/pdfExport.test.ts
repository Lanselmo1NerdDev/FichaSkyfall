import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { PDFDocument } from 'pdf-lib';
import type { ComputedSheetValues, SkillId, SkyfallSheet } from '@/types';
import { CORE_SKILLS } from '@/data/skills';
import { dataRegistry } from '@/data/registry';
import { fillOfficialSheetPdf, sanitizeWinAnsi } from '@/pdf';

const TEMPLATE_PATH = path.resolve(
  __dirname,
  '../public/ficha-skyfall-oficial.pdf'
);
const templateBytes = new Uint8Array(fs.readFileSync(TEMPLATE_PATH));

function buildComputedSkills(
  attrs: SkyfallSheet['baseAttributes'],
  proficient: SkillId[],
  bonusBySkill: Partial<Record<SkillId, number>> = {}
): ComputedSheetValues['skills'] {
  const result = {} as ComputedSheetValues['skills'];
  for (const sk of CORE_SKILLS) {
    const isProf = proficient.includes(sk.id);
    const attrBonus = attrs[sk.defaultAttribute];
    const profBonus = isProf ? 2 : 0;
    const otherBonus = bonusBySkill[sk.id] ?? 0;
    result[sk.id] = {
      defaultAttribute: sk.defaultAttribute,
      rank: isProf ? 'proficient' : 'none',
      otherBonus,
      total: attrBonus + profBonus + otherBonus,
      breakdown: [],
    };
  }
  return result;
}

function makeFixtureSheet(overrides: Partial<SkyfallSheet> = {}): SkyfallSheet {
  const now = new Date().toISOString();
  const baseAttributes = overrides.baseAttributes ?? {
    FOR: 3,
    DES: 1,
    CON: 2,
    INT: 0,
    SAB: 1,
    CAR: -1,
  };
  const profs = overrides.protectionProficiencies ?? ['FOR', 'CON'];
  const classId = overrides.classLevels?.[0]?.classId ?? 'combatente';

  return {
    id: 'pdf-fixture',
    schemaVersion: 1,
    enabledPacks: ['core'],
    createdAt: now,
    updatedAt: now,
    name: 'Tarek Ferro',
    status: 'complete',
    legacyId: 'humani',
    heritageId: 'humani-mortalha',
    backgroundId: 'soldado',
    level: 1,
    classLevels: [{ characterLevel: 1, classId, hpGainMethod: 'fixed' }],
    pathIds: [],
    advancedPathIds: [],
    attributeMethod: 'fixed',
    baseAttributes,
    originSkillGrants: ['preparo_fisico'],
    originResistanceGrants: [],
    classSkillGrants: ['intimidacao', 'percepcao'],
    aptitudes: [],
    languages: ['Comum'],
    equipmentProficiencies: ['Armas Simples', 'Armas Marciais'],
    protectionProficiencies: profs,
    talentIds: [],
    spellIds: [],
    trickIds: [],
    customAbilities: [],
    inventory: [],
    wornClothingSlots: {},
    currency: { trocados: 20, pilas: 0, kurmacs: 0 },
    session: {
      currentHp: 12,
      tempHp: 0,
      hitDiceUsed: 0,
      currentEp: 3,
      tempEp: 0,
      catharsis: 1,
      shadowPointsSpent: 0,
      deathSavesFailed: 0,
      shortRestsSinceLong: 0,
      activeConditionIds: [],
    },
    actionHistory: [],
    appliedBonuses: [],
    computed: {
      proficiencyBonus: 2,
      effectiveAttributes: baseAttributes,
      protections: {
        FOR: { total: 10 + baseAttributes.FOR + (profs.includes('FOR') ? 2 : 0), proficient: profs.includes('FOR'), breakdown: [] },
        DES: { total: 10 + baseAttributes.DES + (profs.includes('DES') ? 2 : 0), proficient: profs.includes('DES'), breakdown: [] },
        CON: { total: 10 + baseAttributes.CON + (profs.includes('CON') ? 2 : 0), proficient: profs.includes('CON'), breakdown: [] },
        INT: { total: 10 + baseAttributes.INT + (profs.includes('INT') ? 2 : 0), proficient: profs.includes('INT'), breakdown: [] },
        SAB: { total: 10 + baseAttributes.SAB + (profs.includes('SAB') ? 2 : 0), proficient: profs.includes('SAB'), breakdown: [] },
        CAR: { total: 10 + baseAttributes.CAR + (profs.includes('CAR') ? 2 : 0), proficient: profs.includes('CAR'), breakdown: [] },
      },
      maxHp: 12,
      hpBreakdown: [],
      hitDiceByClass: {
        combatente: { count: classId === 'combatente' ? 1 : 0, die: 10 },
        especialista: { count: classId === 'especialista' ? 1 : 0, die: 8 },
        ocultista: { count: classId === 'ocultista' ? 1 : 0, die: 6 },
      },
      totalHitDice: 1,
      maxEp: 3,
      epBreakdown: [],
      maxModificationEp: 2,
      physicalDamageReduction: 0,
      rdBreakdown: [],
      armorArcanePenaltyEp: 0,
      resistances: [],
      immunities: [],
      vulnerabilities: [],
      initiative: baseAttributes.DES,
      size: 'Médio',
      baseDisplacement: 9,
      effectiveDisplacement: 9,
      specialMovements: {},
      usedVolume: 0,
      maxVolume: 25,
      isOverloaded: false,
      isAboveHardVolumeLimit: false,
      usedArcaneFragments: 0,
      arcaneFragmentLimit: 3,
      isOverFragmentLimit: false,
      intBonusChoicesAllowed: 0,
      skills: buildComputedSkills(baseAttributes, ['preparo_fisico', 'intimidacao', 'percepcao']),
      spellAttackBonus: 0,
      attacks: [],
      classLevelsMap: {
        combatente: classId === 'combatente' ? 1 : 0,
        especialista: classId === 'especialista' ? 1 : 0,
        ocultista: classId === 'ocultista' ? 1 : 0,
      },
      shadowHealingStatus: 'normal',
    },
    ...overrides,
  };
}

describe('Exportação para PDF Oficial 1.0 (Fase 3)', () => {
  it('sanitiza caracteres Unicode fora do WinAnsi CP1252', () => {
    const raw = '“Herói” — 1d6 × 2 → ≥ 5 • … 🔥';
    const clean = sanitizeWinAnsi(raw);
    expect(clean).toBe('"Herói" - 1d6 x 2 -> >= 5 * ... ');
  });

  it('preenche corretamente o PDF oficial 1.0 (incluindo correções de Percepção, Aptidões, O/P/E e Magias)', async () => {
    const allSpells = dataRegistry.getSpells();
    const trick = allSpells.find((s) => s.layer === 'truque')!;
    const superficial = allSpells.find((s) => s.layer === 'superficial')!;

    const attrs = { FOR: -1, DES: 1, CON: 1, INT: 3, SAB: 2, CAR: 0 };
    const base = makeFixtureSheet({
      id: 'pdf-test-ocultista',
      name: 'Seraphina “Cinza”',
      pronouns: 'Ela/Dela',
      playerName: 'Luiz',
      classLevels: [{ characterLevel: 1, classId: 'ocultista', hpGainMethod: 'fixed' }],
      occultistTradition: 'foco',
      spellcastingAttribute: 'INT',
      baseAttributes: attrs,
      protectionProficiencies: ['SAB', 'INT'],
      trickIds: [trick.id],
      spellIds: [superficial.id],
      aptitudes: [
        { id: 'apt-1', name: 'Alquimia', defaultAttribute: 'INT', rank: 'proficient' },
        { id: 'apt-2', name: 'Forja', defaultAttribute: 'FOR', rank: 'expert' },
      ],
      manualOverrides: {
        bonusSkills: { percepcao: 3 },
      },
      session: {
        currentHp: 7,
        tempHp: 0,
        hitDiceUsed: 0,
        currentEp: 3,
        tempEp: 0,
        catharsis: 2,
        shadowPointsSpent: 3,
        deathSavesFailed: 1,
        shortRestsSinceLong: 0,
        activeConditionIds: [],
      },
      notes: 'Diário de campanha — explorar a cratera de Sodori.',
    });

    const sheet: SkyfallSheet = {
      ...base,
      computed: {
        ...base.computed,
        skills: buildComputedSkills(attrs, ['arcanismo', 'cultura', 'percepcao'], {
          percepcao: 3,
        }),
        spellAttackBonus: 5,
      },
    };

    const outputBytes = await fillOfficialSheetPdf(sheet, templateBytes, {
      includeEmptyPages: false,
      includeNotesAppendix: true,
      flatten: false,
    });

    const loaded = await PDFDocument.load(outputBytes);
    const form = loaded.getForm();

    expect(loaded.getPageCount()).toBe(5);
    expect(form.getTextField('CampoNome').getText()).toBe('Seraphina "Cinza"');
    expect(form.getTextField('CampoPronomes').getText()).toBe('Ela/Dela');
    expect(form.getTextField('CampoNível').getText()).toBe('1');
    expect(form.getTextField('CampoJogadore').getText()).toBe('Luiz');
    expect(form.getTextField('CampoInt').getText()).toBe('+3');
    expect(form.getTextField('Prof').getText()).toBe('+2');

    // Bug #1: Percepção invertida (PercTot = Outro, PercOut = Total)
    expect(form.getTextField('PercTot').getText()).toBe('+3');
    expect(form.getTextField('PercOut').getText()).toBe(
      `+${sheet.computed.skills.percepcao.total}`
    );

    // Bug #2: Ordem invertida dos dropdowns de Aptidão
    expect(form.getDropdown('Apti3').getSelected()).toEqual(['alquimia']);
    expect(form.getTextField('AptiTot1').getText()).toBe('+5');
    expect(form.getDropdown('Apti2').getSelected()).toEqual(['forja']);
    expect(form.getTextField('AptiTot2').getText()).toBe('+3');

    // Botões O/P/E de Proteção
    const protSabP = form.getButton('ProtSab P').acroField.getWidgets()[0]!;
    const protSabO = form.getButton('ProtSab O').acroField.getWidgets()[0]!;
    expect(protSabP.getFlags()).toBe(4);
    expect(protSabO.getFlags()).toBe(34);

    // Pontos de Sombra e Testes de Morte
    expect(form.getCheckBox('Caixa de seleção 59').isChecked()).toBe(true);
    expect(form.getCheckBox('Caixa de seleção 58').isChecked()).toBe(true);
    expect(form.getCheckBox('Caixa de seleção 60').isChecked()).toBe(true);
    expect(form.getCheckBox('Caixa de seleção 62').isChecked()).toBe(false);
    expect(form.getCheckBox('Caixa de seleção 63').isChecked()).toBe(true);
    expect(form.getCheckBox('Caixa de seleção 64').isChecked()).toBe(false);

    // Página de Magias
    expect(form.getDropdown('AtributoConj').getSelected()).toEqual(['Inteligência']);
    expect(form.getTextField('nome habilidade 13').getText()).toBe(
      sanitizeWinAnsi(trick.name)
    );
    expect(form.getDropdown('Caixa de combinação 165').getSelected()).toEqual([
      'Truque',
    ]);
    expect(form.getTextField('nome habilidade 14').getText()).toBe(
      sanitizeWinAnsi(superficial.name)
    );
  }, 15_000);

  it('remove páginas de magia para não-conjurador e gera página extra para overflow de inventário (>24 itens)', async () => {
    const manyItems = Array.from({ length: 27 }, (_, idx) => ({
      instanceId: `it-${idx + 1}`,
      name: `Item de Mochila #${idx + 1}`,
      category: 'item_geral' as const,
      quantity: 1,
      volume: 1,
      descriptors: ['Utilitário'],
      description: `Descrição do item ${idx + 1}`,
    }));

    const sheet = makeFixtureSheet({
      id: 'pdf-test-combatente',
      name: 'Tarek Ferro',
      fightingStyleId: 'estilo-defesa',
      inventory: manyItems,
    });

    const bytes = await fillOfficialSheetPdf(sheet, templateBytes, {
      includeEmptyPages: false,
      includeNotesAppendix: false,
      flatten: false,
    });

    const loaded = await PDFDocument.load(bytes);
    expect(loaded.getPageCount()).toBe(4);
    expect(loaded.getForm().getTextField('ItemNome').getText()).toBe(
      'Item de Mochila #1'
    );
    expect(loaded.getForm().getTextField('ItemNome 23').getText()).toBe(
      'Item de Mochila #24'
    );
  }, 15_000);

  it('suporta manter todas as 8 páginas e achatar o formulário (flatten: true)', async () => {
    const sheet = makeFixtureSheet({
      id: 'pdf-test-flatten',
      name: 'Bram',
    });

    const bytes = await fillOfficialSheetPdf(sheet, templateBytes, {
      includeEmptyPages: true,
      includeNotesAppendix: false,
      flatten: true,
    });

    const loaded = await PDFDocument.load(bytes);
    expect(loaded.getPageCount()).toBe(8);
    expect(loaded.getForm().getFields()).toHaveLength(0);
  }, 15_000);
});
