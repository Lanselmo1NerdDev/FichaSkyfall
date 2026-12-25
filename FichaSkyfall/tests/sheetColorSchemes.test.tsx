import '@testing-library/jest-dom/vitest';
import { describe, expect, it, vi, beforeEach } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import type { ComputedSheetValues, SkillId, SkyfallSheet } from '@/types';
import {
  CORE_SKILLS,
  getSheetColorScheme,
  isValidSheetColorScheme,
  SHEET_COLOR_SCHEMES,
} from '@/data';
import { useSheetsStore } from '@/store/useSheetsStore';
import { useThemeStore } from '@/store/useThemeStore';
import { SheetPage } from '@/pages/SheetPage';

vi.mock('@/services', async () => {
  const actual = await vi.importActual<typeof import('@/services')>('@/services');
  return {
    ...actual,
    isSupabaseConfigured: () => false,
    rulesApi: {
      ...actual.rulesApi,
      recalculateSheet: vi.fn(async (sheet: SkyfallSheet) => ({ sheet })),
      validateAndSaveSheet: vi.fn(async (sheet: SkyfallSheet) => {
        const { computed: _c, appliedBonuses: _b, ...rest } = sheet;
        return {
          sheet,
          stored: { ...rest, __stripped__: true as const },
          warnings: [],
        };
      }),
    },
  };
});

function buildSkills(attrs: SkyfallSheet['baseAttributes']): ComputedSheetValues['skills'] {
  const result = {} as ComputedSheetValues['skills'];
  for (const sk of CORE_SKILLS) {
    result[sk.id as SkillId] = {
      defaultAttribute: sk.defaultAttribute,
      rank: 'none',
      otherBonus: 0,
      total: attrs[sk.defaultAttribute],
      breakdown: [],
    };
  }
  return result;
}

function makeSheet(overrides: Partial<SkyfallSheet> = {}): SkyfallSheet {
  const now = '2026-12-25T18:00:00.000Z';
  const attrs = { FOR: 2, DES: 1, CON: 2, INT: 0, SAB: 1, CAR: 0 };
  return {
    id: 'sheet-color-test',
    schemaVersion: 1,
    enabledPacks: ['core'],
    createdAt: now,
    updatedAt: now,
    name: 'Lyra Noctis',
    status: 'complete',
    legacyId: 'humani',
    heritageId: 'humani-mortalha',
    backgroundId: 'soldado',
    level: 1,
    classLevels: [{ characterLevel: 1, classId: 'combatente', hpGainMethod: 'fixed' }],
    pathIds: [],
    advancedPathIds: [],
    attributeMethod: 'fixed',
    baseAttributes: attrs,
    originSkillGrants: [],
    originResistanceGrants: [],
    classSkillGrants: [],
    aptitudes: [],
    languages: ['Comum'],
    equipmentProficiencies: [],
    protectionProficiencies: ['FOR', 'CON'],
    talentIds: [],
    spellIds: [],
    trickIds: [],
    customAbilities: [],
    inventory: [],
    wornClothingSlots: {},
    currency: { trocados: 10, pilas: 0, kurmacs: 0 },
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
      effectiveAttributes: attrs,
      protections: {
        FOR: { total: 14, proficient: true, breakdown: [] },
        DES: { total: 11, proficient: false, breakdown: [] },
        CON: { total: 14, proficient: true, breakdown: [] },
        INT: { total: 10, proficient: false, breakdown: [] },
        SAB: { total: 11, proficient: false, breakdown: [] },
        CAR: { total: 10, proficient: false, breakdown: [] },
      },
      maxHp: 12,
      hpBreakdown: [],
      hitDiceByClass: {
        combatente: { count: 1, die: 10 },
        especialista: { count: 0, die: 8 },
        ocultista: { count: 0, die: 6 },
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
      initiative: 1,
      size: 'Médio',
      baseDisplacement: 9,
      effectiveDisplacement: 9,
      specialMovements: {},
      usedVolume: 0,
      maxVolume: 22,
      isOverloaded: false,
      isAboveHardVolumeLimit: false,
      usedArcaneFragments: 0,
      arcaneFragmentLimit: 4,
      isOverFragmentLimit: false,
      intBonusChoicesAllowed: 0,
      skills: buildSkills(attrs),
      spellAttackBonus: 2,
      attacks: [],
      classLevelsMap: { combatente: 1, especialista: 0, ocultista: 0 },
      shadowHealingStatus: 'normal',
    },
    ...overrides,
  };
}

describe('Esquemas de Cores por Ficha (9 paletas + Claro/Escuro isolados)', () => {
  beforeEach(() => {
    const sheet = makeSheet();
    const { computed: _c, appliedBonuses: _b, ...rest } = sheet;
    useSheetsStore.setState({
      sheets: { [sheet.id]: { ...rest, __stripped__: true } },
      computedCache: { [sheet.id]: sheet },
      activeSheetId: sheet.id,
      engineError: null,
    });
    useThemeStore.setState({ theme: 'light' });
    document.documentElement.removeAttribute('data-sheet-palette');
  });

  it('registra exatamente 9 paletas oficiais com padrão "default" e previews Claro/Escuro', () => {
    expect(SHEET_COLOR_SCHEMES).toHaveLength(9);
    expect(SHEET_COLOR_SCHEMES[0]?.id).toBe('default');
    for (const scheme of SHEET_COLOR_SCHEMES) {
      expect(isValidSheetColorScheme(scheme.id)).toBe(true);
      expect(scheme.lightPreview.primary).toMatch(/^#[0-9a-f]{6}$/i);
      expect(scheme.darkPreview.accent).toMatch(/^#[0-9a-f]{6}$/i);
    }
    expect(getSheetColorScheme('invalido').id).toBe('default');
  });

  it('aplica a paleta na página inteira enquanto a ficha está aberta, persiste na ficha e restaura ao sair', async () => {
    const { unmount } = render(
      <MemoryRouter initialEntries={['/ficha/sheet-color-test']}>
        <Routes>
          <Route path="/ficha/:id" element={<SheetPage />} />
        </Routes>
      </MemoryRouter>
    );

    expect(document.documentElement.getAttribute('data-sheet-palette')).toBeNull();

    // Abre o menu engrenagem e seleciona "Cores da Ficha"
    fireEvent.click(screen.getByLabelText(/Opções e configurações da ficha/i));
    fireEvent.click(screen.getByRole('menuitem', { name: /Cores da Ficha/i }));

    // Exibe todas as 9 paletas no modal
    expect(screen.getByText('Ameixa (Padrão)')).toBeInTheDocument();
    expect(screen.getByText('Índigo do Livro')).toBeInTheDocument();
    expect(screen.getByText('Carmesim de Opath')).toBeInTheDocument();
    expect(screen.getByText('Obsidiana & Ouro')).toBeInTheDocument();
    expect(screen.getByText('Geada & Aço')).toBeInTheDocument();
    expect(screen.getByText('Cristal Glacial')).toBeInTheDocument();
    expect(screen.getByText('Códice Esmeralda')).toBeInTheDocument();
    expect(screen.getByText('Grimório de Couro')).toBeInTheDocument();
    expect(screen.getByText('A Queda')).toBeInTheDocument();

    // Seleciona "Códice Esmeralda" — aplica imediatamente na página inteira e salva na ficha
    fireEvent.click(screen.getByText('Códice Esmeralda'));

    await waitFor(() => {
      expect(document.documentElement.getAttribute('data-sheet-palette')).toBe(
        'emerald-codex'
      );
      expect(
        useSheetsStore.getState().sheets['sheet-color-test']?.colorScheme
      ).toBe('emerald-codex');
      expect(
        useSheetsStore.getState().getSheet('sheet-color-test')?.colorScheme
      ).toBe('emerald-codex');
    });

    // Continua compatível ao alternar para modo escuro
    useThemeStore.setState({ theme: 'dark' });
    expect(document.documentElement.getAttribute('data-sheet-palette')).toBe(
      'emerald-codex'
    );

    // Ao sair da aba da ficha (desmontar SheetPage), o restante do sistema volta às cores padrão
    unmount();
    expect(document.documentElement.getAttribute('data-sheet-palette')).toBeNull();

    // Ao reabrir a mesma ficha, a cor salva já volta aplicada automaticamente!
    const { unmount: unmount2 } = render(
      <MemoryRouter initialEntries={['/ficha/sheet-color-test']}>
        <Routes>
          <Route path="/ficha/:id" element={<SheetPage />} />
        </Routes>
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(document.documentElement.getAttribute('data-sheet-palette')).toBe(
        'emerald-codex'
      );
    });

    unmount2();
    expect(document.documentElement.getAttribute('data-sheet-palette')).toBeNull();
  });
});
