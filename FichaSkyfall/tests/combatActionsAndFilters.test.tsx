import { afterEach, describe, expect, it, vi } from 'vitest';
import '@testing-library/jest-dom/vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import type { SkyfallSheet } from '@/types';
import { buildOtherCombatActions, CORE_SKILLS } from '@/data';
import { SheetTabs } from '@/components/sheet/SheetTabs';

function makeSkillsRecord(): SkyfallSheet['computed']['skills'] {
  const skills = {} as SkyfallSheet['computed']['skills'];
  for (const sk of CORE_SKILLS) {
    skills[sk.id] = {
      rank: sk.id === 'preparo_fisico' ? 'proficient' : 'none',
      defaultAttribute: sk.defaultAttribute,
      total: sk.id === 'preparo_fisico' ? 4 : 0,
      otherBonus: 0,
      breakdown: [{ label: sk.defaultAttribute, value: 0 }],
    };
  }
  return skills;
}

function makeTestSheet(overrides: Partial<SkyfallSheet> = {}): SkyfallSheet {
  return {
    id: 'sheet-combat-actions-1',
    schemaVersion: 1,
    enabledPacks: ['core'],
    createdAt: '2026-12-29T12:00:00.000Z',
    updatedAt: '2026-12-29T12:00:00.000Z',
    name: 'Kero Bufonin',
    status: 'complete',
    legacyId: 'anuro',
    heritageId: 'anuro-bufonin',
    backgroundId: 'procurado',
    level: 3,
    classLevels: [
      { characterLevel: 1, classId: 'especialista', hpGainMethod: 'fixed' },
      { characterLevel: 2, classId: 'especialista', hpGainMethod: 'fixed' },
      { characterLevel: 3, classId: 'especialista', hpGainMethod: 'fixed' },
    ],
    pathIds: [],
    advancedPathIds: [],
    specialtyId: 'esp-unhas-dentes',
    spellcastingAttribute: 'INT',
    attributeMethod: 'fixed',
    baseAttributes: { FOR: 2, DES: 2, CON: 1, INT: 1, SAB: 0, CAR: 0 },
    originSkillGrants: ['preparo_fisico'],
    originResistanceGrants: [],
    classSkillGrants: ['furtividade'],
    aptitudes: [],
    languages: ['Comum'],
    equipmentProficiencies: ['Armas Simples', 'Armaduras Leves'],
    protectionProficiencies: ['DES', 'INT'],
    talentIds: ['anuro-derme-catalisadora'],
    spellIds: ['escudo-arcano', 'forca-anuro'],
    trickIds: ['transmutar-em-arma'],
    customAbilities: [],
    customEffects: [],
    inventory: [
      {
        instanceId: 'pot-1',
        name: 'Poção de Cura',
        category: 'consumivel',
        quantity: 2,
        volume: 0,
        descriptors: [],
      },
    ],
    wornClothingSlots: {},
    currency: { trocados: 20, pilas: 0, kurmacs: 0 },
    session: {
      currentHp: 20,
      tempHp: 0,
      hitDiceUsed: 0,
      currentEp: 9,
      tempEp: 0,
      catharsis: 1,
      shadowPointsSpent: 0,
      deathSavesFailed: 0,
      shortRestsSinceLong: 0,
      activeConditionIds: [],
      activeEffects: [],
    },
    actionHistory: [],
    appliedBonuses: [],
    computed: {
      proficiencyBonus: 2,
      effectiveAttributes: { FOR: 2, DES: 2, CON: 1, INT: 1, SAB: 0, CAR: 0 },
      protections: {
        FOR: { total: 12, proficient: false, breakdown: [] },
        DES: { total: 14, proficient: true, breakdown: [] },
        CON: { total: 11, proficient: false, breakdown: [] },
        INT: { total: 13, proficient: true, breakdown: [] },
        SAB: { total: 10, proficient: false, breakdown: [] },
        CAR: { total: 10, proficient: false, breakdown: [] },
      },
      maxHp: 20,
      hpBreakdown: [],
      hitDiceByClass: {
        combatente: { die: 10, count: 0 },
        especialista: { die: 8, count: 3 },
        ocultista: { die: 6, count: 0 },
      },
      totalHitDice: 3,
      maxEp: 9,
      epBreakdown: [],
      maxModificationEp: 2,
      physicalDamageReduction: 0,
      rdBreakdown: [],
      armorArcanePenaltyEp: 0,
      resistances: [],
      immunities: [],
      vulnerabilities: [],
      initiative: 2,
      size: 'Médio',
      baseDisplacement: 9,
      effectiveDisplacement: 9,
      displacementBreakdown: [{ label: 'Legado (Anuro)', value: 9 }],
      specialMovements: { natacao: 9 },
      usedVolume: 0,
      maxVolume: 22,
      isOverloaded: false,
      isAboveHardVolumeLimit: false,
      usedArcaneFragments: 0,
      arcaneFragmentLimit: 4,
      isOverFragmentLimit: false,
      intBonusChoicesAllowed: 0,
      skills: makeSkillsRecord(),
      spellAttackBonus: 1,
      attacks: [],
      classLevelsMap: { combatente: 0, especialista: 3, ocultista: 0 },
      shadowHealingStatus: 'normal',
    },
    ...overrides,
  };
}

describe('Outras Ações de Combate e Filtros por Tipo de Ação', () => {
  afterEach(() => {
    cleanup();
  });

  it('gera ações dinâmicas com bônus de Bufonin (+3 m salto), Ação Ardilosa e oculta Montar sem montaria', () => {
    const sheet = makeTestSheet();
    const actions = buildOtherCombatActions(sheet);

    const saltar = actions.find((a) => a.id === 'combat-saltar');
    expect(saltar?.badges).toContain('+3 m no salto (Bufonin)');

    const correr = actions.find((a) => a.id === 'combat-correr');
    expect(correr?.executions).toEqual(['acao', 'acao_bonus']);

    const pocao = actions.find((a) => a.id === 'combat-beber-pocao');
    expect(pocao?.badges).toContain('2 poções/elixires na mochila');

    expect(actions.find((a) => a.id === 'combat-montar-desmontar')).toBeUndefined();

    const withMount = makeTestSheet({ fightingStyleId: 'estilo-montado' });
    const mountActions = buildOtherCombatActions(withMount);
    expect(mountActions.find((a) => a.id === 'combat-montar-desmontar')).toBeDefined();
  });

  it('exibe sub-aba Outras Ações de Combate e filtra por tipo de ação em Combate, Habilidades e Magias', () => {
    const sheet = makeTestSheet();
    render(<SheetTabs sheet={sheet} onUpdate={vi.fn()} />);

    // 1. Sub-aba Outras Ações de Combate ao lado de Ataques
    fireEvent.click(screen.getByRole('button', { name: /Outras Ações de Combate/i }));
    expect(screen.getByText('Saltar')).toBeInTheDocument();
    expect(screen.getByText('+3 m no salto (Bufonin)')).toBeInTheDocument();
    expect(screen.getByText('Atrasar sua Iniciativa')).toBeInTheDocument();

    const combatFilter = screen.getByRole('group', {
      name: /Filtrar outras ações de combate/i,
    });
    fireEvent.click(within(combatFilter).getByRole('button', { name: /^Reação/i }));
    expect(screen.getByText('Preparar uma Ação')).toBeInTheDocument();
    expect(screen.queryByText('Esquivar-se')).not.toBeInTheDocument();

    // 2. Filtro em Habilidades & Talentos
    fireEvent.click(screen.getByRole('button', { name: /Habilidades & Talentos/i }));
    const abilityFilter = screen.getByRole('group', {
      name: /Filtrar habilidades e talentos/i,
    });
    fireEvent.click(within(abilityFilter).getByRole('button', { name: /^Ação Bônus/i }));
    expect(screen.getByText('Inflar')).toBeInTheDocument();
    expect(screen.getByText('Ação Ardilosa')).toBeInTheDocument();
    expect(screen.queryByText('Língua Versátil')).not.toBeInTheDocument();

    // 3. Filtro em Magias
    fireEvent.click(screen.getByRole('button', { name: /Magias \(3\)/i }));
    const spellFilter = screen.getByRole('group', {
      name: /Filtrar magias por tipo de ação/i,
    });
    fireEvent.click(within(spellFilter).getByRole('button', { name: /^Reação/i }));
    expect(screen.getByText('Escudo Arcano')).toBeInTheDocument();
    expect(screen.queryByText('Força Anuro')).not.toBeInTheDocument();
    expect(screen.queryByText('Transmutar em Arma')).not.toBeInTheDocument();
  });

  it('expande os tipos de deslocamento (Escalada, Nado e Voo) ao clicar no card de Deslocamento', () => {
    const raninSheet = makeTestSheet({
      heritageId: 'anuro-ranin',
      computed: {
        ...makeTestSheet().computed,
        size: 'Pequeno',
        specialMovements: { escalada: 9, natacao: 9 },
      },
    });
    render(<SheetTabs sheet={raninSheet} onUpdate={vi.fn()} />);

    const moveToggle = screen.getByRole('button', {
      name: /Ver todos os tipos de deslocamento/i,
    });
    expect(moveToggle).toHaveAttribute('aria-expanded', 'false');

    fireEvent.click(moveToggle);
    expect(moveToggle).toHaveAttribute('aria-expanded', 'true');

    const details = screen.getByLabelText(/Detalhes de deslocamento/i);
    expect(within(details).getByText('Escalada')).toBeInTheDocument();
    expect(within(details).getByText('Nado')).toBeInTheDocument();
    expect(within(details).getByText('Voo')).toBeInTheDocument();
    expect(within(details).getAllByText('9 m')).toHaveLength(2);
    expect(within(details).getByText('—')).toBeInTheDocument();
  });
});
