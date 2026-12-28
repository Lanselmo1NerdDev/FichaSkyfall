import { describe, expect, it } from 'vitest';
import { dataRegistry } from '@/data/registry';
import { buildInitialSheet } from '@/engine/wizardRules/creationRules';
import { DEFAULT_CAMPAIGN_RESTRICTIONS } from '@/types';

describe('Catálogo Oficial Skyfall RPG 1.0 & DataRegistry', () => {
  it('contém todas as entidades oficiais do Livro Básico 1.0', () => {
    const summary = dataRegistry.getCatalogSummary();
    expect(summary.legacies).toBe(11);
    expect(summary.curses).toBe(4);
    expect(summary.backgrounds).toBe(20);
    expect(summary.classes).toBe(3);
    expect(summary.paths).toBe(18);
    expect(summary.deities).toBe(10);
    expect(summary.spells).toBe(90);
    expect(summary.equipment).toBeGreaterThanOrEqual(50);
    expect(summary.conditions).toBeGreaterThanOrEqual(19);
  });

  it('divide as 90 magias exatamente pelas 4 camadas oficiais', () => {
    expect(dataRegistry.getSpells('truque')).toHaveLength(18);
    expect(dataRegistry.getSpells('superficial')).toHaveLength(36);
    expect(dataRegistry.getSpells('rasa')).toHaveLength(24);
    expect(dataRegistry.getSpells('profunda')).toHaveLength(12);
  });

  it('mantém todas as 90 magias do Capítulo 4 completas, sem placeholders ou artefatos de fonte PDF', () => {
    const allSpells = dataRegistry.getSpells();
    expect(allSpells).toHaveLength(90);
    for (const spell of allSpells) {
      expect(spell.description.length).toBeGreaterThan(15);
      expect(spell.description).not.toMatch(/Consulte o Cap/i);
      expect(spell.description).not.toMatch(/\[\[EXEC:/);
      expect(JSON.stringify(spell)).not.toMatch(/[A-Za-zÀ-ÖØ-öø-ÿ]-\s+[A-Za-zÀ-ÖØ-öø-ÿ]/);
      expect(spell.effect || spell.hit).toBeTruthy();
      for (const mod of spell.modifications ?? []) {
        expect(mod.costLabel).not.toMatch(/^M\s+/);
        expect(mod.text).not.toMatch(/Execução:\s*[ABRLM]\s+(?:ação|reação)/i);
      }
    }
  });

  it('aplica restrições granulares de campanha do Mestre', () => {
    const restricted = {
      ...DEFAULT_CAMPAIGN_RESTRICTIONS,
      allowCurses: false,
      blockedLegacyIds: ['draco', 'sanguir'],
      blockedPathIds: ['necromante'],
    };

    expect(dataRegistry.getCurses(restricted)).toHaveLength(0);
    expect(dataRegistry.getLegacies(restricted)).toHaveLength(9);
    expect(dataRegistry.getPaths(restricted)).toHaveLength(17);
  });

  it('suporta registro e remoção de pacotes em runtime', () => {
    dataRegistry.registerRuntimePack({
      id: 'homebrew-test',
      name: 'Pacote Teste',
      legacies: [
        {
          id: 'homebrew-celestial',
          name: 'Celestial Homebrew',
          packId: 'core',
          summary: 'Teste',
          ageText: '20 anéis',
          size: 'Médio',
          displacement: 9,
          melancholy: { name: 'Teste', quote: '...', description: '...' },
          traits: [],
          heritages: [],
          talents: [],
        },
      ],
    });
    expect(dataRegistry.getLegacyById('homebrew-celestial')?.name).toBe(
      'Celestial Homebrew'
    );
    dataRegistry.unregisterRuntimePack('homebrew-test');
    expect(dataRegistry.getLegacyById('homebrew-celestial')).toBeUndefined();
  });

  it('aplica bônus automáticos dos legados das expansões no motor de cálculo', () => {
    const baseAttrs = { FOR: 3, DES: 2, CON: 1, INT: 1, SAB: 0, CAR: -1 };

    const herculenSheet = buildInitialSheet(
      {
        enabledPacks: ['core', 'sangue-macabro'],
        legacyId: 'herculen',
        heritageId: 'herculen-myxo',
        legacyTalentId: 'herculen-peso-do-metal',
        backgroundId: 'guarda',
        classId: 'combatente',
        attributeMethod: 'fixed',
        baseAttributes: baseAttrs,
        fixedBonusAttribute: 'CON',
        name: 'Dona Joana',
      },
      'test-herculen'
    );
    expect(herculenSheet.computed.physicalDamageReduction).toBeGreaterThanOrEqual(2);
    expect(herculenSheet.computed.resistances).toContain('Especial');

    const jotunSheet = buildInitialSheet(
      {
        enabledPacks: ['core', 'codinome-ampulheta'],
        legacyId: 'jotun',
        heritageId: 'jotun-ossea',
        legacyTalentId: 'jotun-campeao-arremesso',
        backgroundId: 'guarda',
        classId: 'combatente',
        attributeMethod: 'fixed',
        baseAttributes: baseAttrs,
        fixedBonusAttribute: 'FOR',
        name: 'Vhyurm',
      },
      'test-jotun'
    );
    expect(jotunSheet.computed.immunities).toContain('Gélido');
    expect(jotunSheet.originSkillGrants).toContain('preparo_fisico');
    expect(jotunSheet.computed.maxVolume).toBeGreaterThanOrEqual(15);

    const nagaSheet = buildInitialSheet(
      {
        enabledPacks: ['core', 'codinome-ampulheta'],
        legacyId: 'naga',
        heritageId: 'naga-altiva',
        legacyTalentId: 'naga-errante',
        backgroundId: 'guarda',
        classId: 'especialista',
        attributeMethod: 'fixed',
        baseAttributes: baseAttrs,
        fixedBonusAttribute: 'DES',
        name: 'Swamori',
      },
      'test-naga'
    );
    expect(nagaSheet.computed.effectiveDisplacement).toBe(12);
  });
});
