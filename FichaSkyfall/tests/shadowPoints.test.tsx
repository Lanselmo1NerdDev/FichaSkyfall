import { afterEach, describe, expect, it, vi } from 'vitest';
import '@testing-library/jest-dom/vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import type { SkyfallSheet, StoredSkyfallSheet } from '@/types';
import { CORE_SKILLS } from '@/data';
import { setRulesApiFetch } from '@/services';
import { useSheetsStore } from '@/store/useSheetsStore';
import { SheetPage } from '@/pages/SheetPage';
import { VitalsAndTrackers } from '@/components/sheet/VitalsAndTrackers';
import {
  ShadowConsumptionOverlay,
  getShadowStageMeta,
} from '@/components/sheet/ShadowConsumptionOverlay';

function makeSkillsRecord(): SkyfallSheet['computed']['skills'] {
  const skills = {} as SkyfallSheet['computed']['skills'];
  for (const sk of CORE_SKILLS) {
    skills[sk.id] = {
      rank: 'none',
      defaultAttribute: sk.defaultAttribute,
      total: 0,
      otherBonus: 0,
      breakdown: [{ label: sk.defaultAttribute, value: 0 }],
    };
  }
  return skills;
}

function makeSheet(shadowPointsSpent = 0): SkyfallSheet {
  const shadowHealingStatus =
    shadowPointsSpent >= 5
      ? 'blocked'
      : shadowPointsSpent >= 3
        ? 'halved'
        : 'normal';

  return {
    id: 'shadow-test-1',
    schemaVersion: 1,
    enabledPacks: ['core'],
    createdAt: '2026-12-25T00:00:00.000Z',
    updatedAt: '2026-12-25T00:00:00.000Z',
    name: 'Lyra',
    status: 'complete',
    level: 1,
    legacyId: 'humani',
    heritageId: 'humani-adaptavel',
    backgroundId: 'estudioso',
    attributeMethod: 'fixed',
    baseAttributes: { FOR: 1, DES: 2, CON: 1, INT: 2, SAB: 0, CAR: 1 },
    classLevels: [{ characterLevel: 1, classId: 'combatente', hpGainMethod: 'fixed' }],
    pathIds: [],
    advancedPathIds: [],
    originSkillGrants: [],
    originResistanceGrants: [],
    classSkillGrants: [],
    aptitudes: [],
    protectionProficiencies: ['FOR', 'CON'],
    equipmentProficiencies: [],
    languages: ['Comum'],
    talentIds: [],
    spellIds: [],
    trickIds: [],
    customAbilities: [],
    customEffects: [],
    inventory: [],
    wornClothingSlots: {},
    currency: { trocados: 20, pilas: 0, kurmacs: 0 },
    session: {
      currentHp: 11,
      tempHp: 0,
      hitDiceUsed: 0,
      currentEp: 4,
      tempEp: 0,
      catharsis: 1,
      shadowPointsSpent,
      deathSavesFailed: 0,
      shortRestsSinceLong: 0,
      activeConditionIds: [],
      activeEffects: [],
    },
    actionHistory: [],
    appliedBonuses: [],
    computed: {
      proficiencyBonus: 2,
      effectiveAttributes: { FOR: 1, DES: 2, CON: 1, INT: 2, SAB: 0, CAR: 1 },
      protections: {
        FOR: { proficient: true, total: 13, breakdown: [] },
        DES: { proficient: false, total: 12, breakdown: [] },
        CON: { proficient: true, total: 13, breakdown: [] },
        INT: { proficient: false, total: 12, breakdown: [] },
        SAB: { proficient: false, total: 10, breakdown: [] },
        CAR: { proficient: false, total: 11, breakdown: [] },
      },
      maxHp: 11,
      hpBreakdown: [],
      hitDiceByClass: {
        combatente: { count: 1, die: 10 },
        especialista: { count: 0, die: 8 },
        ocultista: { count: 0, die: 6 },
      },
      totalHitDice: 1,
      maxEp: 4,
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
      displacementBreakdown: [],
      specialMovements: {},
      usedVolume: 0,
      maxVolume: 19,
      isOverloaded: false,
      isAboveHardVolumeLimit: false,
      usedArcaneFragments: 0,
      arcaneFragmentLimit: 5,
      isOverFragmentLimit: false,
      intBonusChoicesAllowed: 1,
      skills: makeSkillsRecord(),
      spellAttackBonus: 2,
      attacks: [],
      classLevelsMap: { combatente: 1, especialista: 0, ocultista: 0 },
      shadowHealingStatus,
    },
  };
}

describe('VitalsAndTrackers — Pontos de Sombra (5/5 diminuindo conforme usa)', () => {
  afterEach(() => {
    cleanup();
  });

  it('inicia ficha recém-criada exibindo Sombra (5/5) com todos os 5 pontos ativos', () => {
    const onUpdate = vi.fn();
    render(<VitalsAndTrackers sheet={makeSheet(0)} onUpdate={onUpdate} />);

    expect(screen.getByText(/Sombra\s*\(5\/5\)/)).toBeInTheDocument();
    for (let n = 1; n <= 5; n++) {
      expect(
        screen.getByRole('button', { name: `Ponto de Sombra ${n}` })
      ).toHaveAttribute('aria-pressed', 'true');
    }
  });

  it('pede confirmação antes de gastar Ponto de Sombra e cancela ao responder "Não"', () => {
    const onUpdate = vi.fn();
    render(<VitalsAndTrackers sheet={makeSheet(0)} onUpdate={onUpdate} />);

    fireEvent.click(screen.getByRole('button', { name: 'Ponto de Sombra 5' }));

    expect(
      screen.getByText(
        'Tem certeza que deseja ceder uma parte da sua sombra para a Mãe do Coração Ardente?'
      )
    ).toBeInTheDocument();
    expect(onUpdate).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole('button', { name: 'Não' }));

    expect(
      screen.queryByText(
        'Tem certeza que deseja ceder uma parte da sua sombra para a Mãe do Coração Ardente?'
      )
    ).not.toBeInTheDocument();
    expect(onUpdate).not.toHaveBeenCalled();
  });

  it('diminui de 5/5 para 4/5 somente após confirmar "Sim" na pergunta', () => {
    const onUpdate = vi.fn();
    render(<VitalsAndTrackers sheet={makeSheet(0)} onUpdate={onUpdate} />);

    fireEvent.click(screen.getByRole('button', { name: 'Ponto de Sombra 5' }));
    expect(onUpdate).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole('button', { name: 'Sim' }));

    expect(onUpdate).toHaveBeenCalledTimes(1);
    const updated = onUpdate.mock.calls[0]![0] as SkyfallSheet;
    expect(updated.session.shadowPointsSpent).toBe(1);
    expect(
      screen.queryByText(
        'Tem certeza que deseja ceder uma parte da sua sombra para a Mãe do Coração Ardente?'
      )
    ).not.toBeInTheDocument();
  });

  it('restaura Ponto de Sombra diretamente sem abrir a pergunta de confirmação', () => {
    const onUpdate = vi.fn();
    render(<VitalsAndTrackers sheet={makeSheet(3)} onUpdate={onUpdate} />);

    fireEvent.click(screen.getByRole('button', { name: 'Ponto de Sombra 3' }));

    expect(
      screen.queryByText(
        'Tem certeza que deseja ceder uma parte da sua sombra para a Mãe do Coração Ardente?'
      )
    ).not.toBeInTheDocument();
    expect(onUpdate).toHaveBeenCalledTimes(1);
    const updated = onUpdate.mock.calls[0]![0] as SkyfallSheet;
    expect(updated.session.shadowPointsSpent).toBe(2);
  });

  it('exibe 2/5 e aviso de cura reduzida à metade quando 3 pontos foram gastos', () => {
    const onUpdate = vi.fn();
    render(<VitalsAndTrackers sheet={makeSheet(3)} onUpdate={onUpdate} />);

    expect(screen.getByText(/Sombra\s*\(2\/5\)/)).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Ponto de Sombra 2' })
    ).toHaveAttribute('aria-pressed', 'true');
    expect(
      screen.getByRole('button', { name: 'Ponto de Sombra 3' })
    ).toHaveAttribute('aria-pressed', 'false');
    expect(
      screen.getByText(/cura mágica reduzida à metade/i)
    ).toBeInTheDocument();
  });

  it('chega em 0/5 ao confirmar gasto do último ponto e exibe bloqueio de cura mágica', () => {
    const onUpdate = vi.fn();
    const { rerender } = render(
      <VitalsAndTrackers sheet={makeSheet(4)} onUpdate={onUpdate} />
    );

    expect(screen.getByText(/Sombra\s*\(1\/5\)/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Ponto de Sombra 1' }));
    fireEvent.click(screen.getByRole('button', { name: 'Sim' }));

    const updated = onUpdate.mock.calls[0]![0] as SkyfallSheet;
    expect(updated.session.shadowPointsSpent).toBe(5);

    rerender(<VitalsAndTrackers sheet={makeSheet(5)} onUpdate={onUpdate} />);
    expect(screen.getByText(/Sombra\s*\(0\/5\)/)).toBeInTheDocument();
    expect(
      screen.getByText(/não recupera PV por fontes mágicas/i)
    ).toBeInTheDocument();
  });
});

describe('ShadowConsumptionOverlay — Consumo visual progressivo da ficha pela Sombra', () => {
  afterEach(() => {
    cleanup();
    document.documentElement.removeAttribute('data-shadow-level');
    document.documentElement.removeAttribute('data-sheet-palette');
    document.documentElement.classList.remove('dark', 'light');
    setRulesApiFetch(null);
  });

  it('não renderiza overlay quando a ficha está com 5/5 de Sombra (0 gastos)', () => {
    render(<ShadowConsumptionOverlay shadowPointsSpent={0} />);
    expect(screen.queryByTestId('shadow-consumption-overlay')).not.toBeInTheDocument();
    expect(getShadowStageMeta(0)).toMatchObject({ level: 0, remaining: 5 });
  });

  it('progride gradualmente pelos estágios 1 a 5 e revela os olhos d’A Sombra a partir do estágio 2', () => {
    const { rerender } = render(<ShadowConsumptionOverlay shadowPointsSpent={1} />);
    expect(screen.getByTestId('shadow-consumption-overlay')).toHaveAttribute(
      'data-shadow-stage',
      '1'
    );
    expect(screen.queryByTestId('shadow-entity-eyes')).not.toBeInTheDocument();

    for (const stage of [2, 3, 4, 5] as const) {
      rerender(<ShadowConsumptionOverlay shadowPointsSpent={stage} />);
      expect(screen.getByTestId('shadow-consumption-overlay')).toHaveAttribute(
        'data-shadow-stage',
        String(stage)
      );
      expect(screen.getByTestId('shadow-entity-eyes')).toBeInTheDocument();
    }
  });

  it('aplica data-shadow-level no html independente da paleta e do modo claro/escuro e limpa ao sair da ficha', () => {
    const sheet: SkyfallSheet = {
      ...makeSheet(4),
      colorScheme: 'glacial-crystal',
    };
    const { computed: _c, appliedBonuses: _b, ...rest } = sheet;
    const stored: StoredSkyfallSheet = { ...rest, __stripped__: true };
    useSheetsStore.setState({
      sheets: { [sheet.id]: stored },
      computedCache: { [sheet.id]: sheet },
      activeSheetId: sheet.id,
      engineError: null,
    });
    document.documentElement.classList.add('light');

    const { unmount } = render(
      <MemoryRouter initialEntries={[`/ficha/${sheet.id}`]}>
        <Routes>
          <Route path="/ficha/:id" element={<SheetPage />} />
        </Routes>
      </MemoryRouter>
    );

    expect(document.documentElement.getAttribute('data-sheet-palette')).toBe(
      'glacial-crystal'
    );
    expect(document.documentElement.getAttribute('data-shadow-level')).toBe('4');
    expect(screen.getByTestId('shadow-consumption-overlay')).toHaveAttribute(
      'data-shadow-stage',
      '4'
    );

    // Também funciona em modo escuro com qualquer outra paleta
    document.documentElement.classList.remove('light');
    document.documentElement.classList.add('dark');
    expect(document.documentElement.getAttribute('data-shadow-level')).toBe('4');

    unmount();
    expect(document.documentElement.getAttribute('data-shadow-level')).toBeNull();
    expect(document.documentElement.getAttribute('data-sheet-palette')).toBeNull();
  });
});
