import { describe, expect, it } from 'vitest';
import { dataRegistry } from '@/data/registry';
import { buildInitialSheet } from '@/engine';
import {
  buildSheetSummaryPayload,
  isSupabaseConfigured,
  normalizeRestrictions,
} from '@/services';

describe('Campanhas, Restrições Granulares e Serviços de Nuvem (Fase 4)', () => {
  it('opera em modo Local-First seguro quando variáveis do Supabase não estão definidas', () => {
    expect(isSupabaseConfigured()).toBe(false);
  });

  it('normaliza restrições parciais vindas do JSONB do banco com defaults seguros', () => {
    const normalized = normalizeRestrictions({
      allowCurses: false,
      blockedLegacyIds: ['anuro'],
    });
    expect(normalized.allowCurses).toBe(false);
    expect(normalized.blockedLegacyIds).toEqual(['anuro']);
    expect(normalized.blockedClassIds).toEqual([]);
    expect(normalized.blockedPathIds).toEqual([]);
    expect(normalized.enabledPacks).toEqual(['core']);
  });

  it('filtra Legados, Maldições, Classes e Trilhas no DataRegistry com restrições granulares da campanha', () => {
    const restrictions = normalizeRestrictions({
      allowCurses: false,
      blockedLegacyIds: ['anuro', 'sanguir'],
      blockedClassIds: ['ocultista'],
      blockedPathIds: ['arcanista'],
    });

    const legacies = dataRegistry.getLegacies(restrictions);
    expect(legacies.some((l) => l.id === 'anuro')).toBe(false);
    expect(legacies.some((l) => l.id === 'sanguir')).toBe(false);
    expect(legacies.length).toBe(dataRegistry.getLegacies().length - 2);

    expect(dataRegistry.getCurses(restrictions)).toHaveLength(0);

    const classes = dataRegistry.getClasses(restrictions);
    expect(classes.some((c) => c.id === 'ocultista')).toBe(false);
    expect(classes).toHaveLength(2);

    const paths = dataRegistry.getPaths(restrictions);
    expect(paths.some((p) => p.id === 'arcanista')).toBe(false);
  });

  it('gera resumo leve (summary JSONB) para dashboards de campanha sem carregar payload completo', () => {
    const firstLegacy = dataRegistry.getLegacies()[0]!;
    const firstHeritage = firstLegacy.heritages[0]!;
    const sheet = buildInitialSheet(
      {
        name: 'Aurelia',
        playerName: 'Clara',
        legacyId: firstLegacy.id,
        heritageId: firstHeritage.id,
        backgroundId: 'soldado',
        backgroundSkillChoices: ['preparo_fisico'],
        classId: 'combatente',
        classProtectionChoices: ['FOR', 'CON'],
        classSkillChoices: ['intimidacao', 'percepcao'],
        attributeMethod: 'fixed',
        baseAttributes: { FOR: 3, DES: 1, CON: 2, INT: 0, SAB: 1, CAR: -1 },
      },
      'summary-test'
    );

    const summary = buildSheetSummaryPayload(sheet);
    expect(summary.name).toBe('Aurelia');
    expect(summary.level).toBe(1);
    expect(summary.legacyName).toBe(firstLegacy.name);
    expect(summary.classLabel).toContain('Combatente');
    expect(summary.hpMax).toBe(sheet.computed.maxHp);
    expect(summary.epMax).toBe(3);
  });
});
