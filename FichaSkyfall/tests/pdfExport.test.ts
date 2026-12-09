import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { PDFDocument } from 'pdf-lib';
import { buildInitialSheet, recalculateSheet } from '@/engine';
import { dataRegistry } from '@/data/registry';
import { fillOfficialSheetPdf, sanitizeWinAnsi } from '@/pdf';

const TEMPLATE_PATH = path.resolve(
  __dirname,
  '../public/ficha-skyfall-oficial.pdf'
);
const templateBytes = new Uint8Array(fs.readFileSync(TEMPLATE_PATH));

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

    let sheet = buildInitialSheet(
      {
        name: 'Seraphina “Cinza”',
        pronouns: 'Ela/Dela',
        playerName: 'Luiz',
        legacyId: 'humano',
        heritageId: 'humano_ambicao',
        backgroundId: 'academico',
        backgroundSkillChoices: ['arcanismo'],
        classId: 'ocultista',
        classProtectionChoices: ['SAB'],
        classSkillChoices: ['cultura', 'percepcao'],
        occultistTradition: 'foco',
        spellcastingAttribute: 'INT',
        attributeMethod: 'fixed',
        baseAttributes: { FOR: -1, DES: 1, CON: 1, INT: 3, SAB: 2, CAR: 0 },
      },
      'pdf-test-ocultista'
    );

    sheet = recalculateSheet({
      ...sheet,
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
        ...sheet.session,
        shadowPointsSpent: 3,
        deathSavesFailed: 1,
        catharsis: 2,
      },
      notes: 'Diário de campanha — explorar a cratera de Sodori.',
    });

    const outputBytes = await fillOfficialSheetPdf(sheet, templateBytes, {
      includeEmptyPages: false,
      includeNotesAppendix: true,
      flatten: false,
    });

    const loaded = await PDFDocument.load(outputBytes);
    const form = loaded.getForm();

    // Página 1 + Página 2 + Página 3 (habilidades) + Página 6 (magias) + 1 página de apêndice = 5 páginas
    expect(loaded.getPageCount()).toBe(5);

    // Cabeçalho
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

    // Bug #2: Ordem invertida dos dropdowns de Aptidão (Apti3 = linha 1, Apti2 = linha 2)
    expect(form.getDropdown('Apti3').getSelected()).toEqual(['alquimia']);
    expect(form.getTextField('AptiTot1').getText()).toBe('+5'); // INT +3 + Prof +2
    expect(form.getDropdown('Apti2').getSelected()).toEqual(['forja']);
    expect(form.getTextField('AptiTot2').getText()).toBe('+3'); // FOR -1 + Expert +4

    // Botões O/P/E de Proteção: Ocultista tem SAB proficiente
    const protSabP = form.getButton('ProtSab P').acroField.getWidgets()[0]!;
    const protSabO = form.getButton('ProtSab O').acroField.getWidgets()[0]!;
    expect(protSabP.getFlags()).toBe(4);
    expect(protSabO.getFlags()).toBe(34);

    // Pontos de Sombra (3 marcados, 2 desmarcados) e Testes de Morte (1 marcado)
    expect(form.getCheckBox('Caixa de seleção 59').isChecked()).toBe(true);
    expect(form.getCheckBox('Caixa de seleção 58').isChecked()).toBe(true);
    expect(form.getCheckBox('Caixa de seleção 60').isChecked()).toBe(true);
    expect(form.getCheckBox('Caixa de seleção 62').isChecked()).toBe(false);
    expect(form.getCheckBox('Caixa de seleção 63').isChecked()).toBe(true);
    expect(form.getCheckBox('Caixa de seleção 64').isChecked()).toBe(false);

    // Página de Magias (Slot 1 = Truque, Slot 2 = Superficial)
    expect(form.getDropdown('AtributoConj').getSelected()).toEqual([
      'Inteligência',
    ]);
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
    let sheet = buildInitialSheet(
      {
        name: 'Tarek Ferro',
        legacyId: 'humano',
        heritageId: 'humano_ambicao',
        backgroundId: 'soldado',
        backgroundSkillChoices: ['preparo_fisico'],
        classId: 'combatente',
        classProtectionChoices: ['FOR', 'CON'],
        classSkillChoices: ['intimidacao', 'percepcao'],
        fightingStyleId: 'estilo_defesa',
        attributeMethod: 'fixed',
        baseAttributes: { FOR: 3, DES: 1, CON: 2, INT: 0, SAB: 1, CAR: -1 },
      },
      'pdf-test-combatente'
    );

    const manyItems = Array.from({ length: 27 }, (_, idx) => ({
      instanceId: `it-${idx + 1}`,
      name: `Item de Mochila #${idx + 1}`,
      category: 'item_geral' as const,
      quantity: 1,
      volume: 1,
      descriptors: ['Utilitário'],
      description: `Descrição do item ${idx + 1}`,
    }));

    sheet = recalculateSheet({ ...sheet, inventory: manyItems });

    const bytes = await fillOfficialSheetPdf(sheet, templateBytes, {
      includeEmptyPages: false,
      includeNotesAppendix: false,
      flatten: false,
    });

    const loaded = await PDFDocument.load(bytes);
    // Páginas: 1 (principal) + 2 (inventário 24 itens) + 3 (habilidades) + 1 (overflow dos 3 itens extras) = 4
    expect(loaded.getPageCount()).toBe(4);
    expect(loaded.getForm().getTextField('ItemNome').getText()).toBe(
      'Item de Mochila #1'
    );
    expect(loaded.getForm().getTextField('ItemNome 23').getText()).toBe(
      'Item de Mochila #24'
    );
  }, 15_000);

  it('suporta manter todas as 8 páginas e achatar o formulário (flatten: true)', async () => {
    const sheet = buildInitialSheet(
      {
        name: 'Bram',
        legacyId: 'humano',
        heritageId: 'humano_ambicao',
        backgroundId: 'soldado',
        backgroundSkillChoices: ['preparo_fisico'],
        classId: 'combatente',
        classProtectionChoices: ['FOR', 'CON'],
        classSkillChoices: ['intimidacao', 'percepcao'],
        attributeMethod: 'fixed',
        baseAttributes: { FOR: 3, DES: 1, CON: 2, INT: 0, SAB: 1, CAR: -1 },
      },
      'pdf-test-flatten'
    );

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
