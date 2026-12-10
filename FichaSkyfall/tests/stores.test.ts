import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { DiceRollResult, SkyfallSheet, StoredSkyfallSheet } from '@/types';
import { setRulesApiFetch } from '@/services';
import { useSheetsStore } from '@/store/useSheetsStore';
import { useDiceStore } from '@/store/useDiceStore';

function makeMockSheet(overrides: Partial<SkyfallSheet> = {}): SkyfallSheet {
  const now = new Date().toISOString();
  return {
    id: 'sheet-test-1',
    schemaVersion: 1,
    enabledPacks: ['core'],
    createdAt: now,
    updatedAt: now,
    name: 'Vespera de Opath',
    status: 'complete',
    legacyId: 'humani',
    heritageId: 'humani-mortalha',
    backgroundId: 'academico',
    level: 1,
    classLevels: [{ characterLevel: 1, classId: 'ocultista', hpGainMethod: 'fixed' }],
    pathIds: [],
    advancedPathIds: [],
    occultistTradition: 'foco',
    spellcastingAttribute: 'INT',
    attributeMethod: 'fixed',
    baseAttributes: { FOR: -1, DES: 1, CON: 1, INT: 3, SAB: 2, CAR: 0 },
    originSkillGrants: ['arcanismo'],
    originResistanceGrants: [],
    classSkillGrants: ['cultura', 'percepcao'],
    aptitudes: [],
    languages: ['Comum'],
    equipmentProficiencies: ['Armas Simples'],
    protectionProficiencies: ['SAB', 'INT'],
    talentIds: [],
    spellIds: [],
    trickIds: [],
    customAbilities: [],
    inventory: [],
    wornClothingSlots: {},
    currency: { trocados: 20, pilas: 0, kurmacs: 0 },
    session: {
      currentHp: 7,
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
      effectiveAttributes: { FOR: -1, DES: 1, CON: 1, INT: 3, SAB: 2, CAR: 0 },
      protections: {
        FOR: { total: 9, proficient: false, breakdown: [] },
        DES: { total: 11, proficient: false, breakdown: [] },
        CON: { total: 11, proficient: false, breakdown: [] },
        INT: { total: 15, proficient: true, breakdown: [] },
        SAB: { total: 14, proficient: true, breakdown: [] },
        CAR: { total: 10, proficient: false, breakdown: [] },
      },
      maxHp: 7,
      hpBreakdown: [],
      hitDiceByClass: {
        combatente: { count: 0, die: 10 },
        especialista: { count: 0, die: 8 },
        ocultista: { count: 1, die: 6 },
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
      maxVolume: 14,
      isOverloaded: false,
      isAboveHardVolumeLimit: false,
      usedArcaneFragments: 0,
      arcaneFragmentLimit: 4,
      isOverFragmentLimit: false,
      intBonusChoicesAllowed: 1,
      skills: {} as SkyfallSheet['computed']['skills'],
      spellAttackBonus: 5,
      attacks: [],
      classLevelsMap: { combatente: 0, especialista: 0, ocultista: 1 },
      shadowHealingStatus: 'normal',
    },
    ...overrides,
  };
}

describe('Zustand Stores integradas ao Backend de Regras', () => {
  const calledPaths: string[] = [];

  beforeEach(() => {
    calledPaths.length = 0;
    useSheetsStore.setState({
      sheets: {},
      computedCache: {},
      activeSheetId: null,
      wizardDraft: null,
      wizardDraftStep: 0,
      engineError: null,
    });
    useDiceStore.setState({
      isOpen: false,
      advantageMode: 'normal',
      history: [],
      error: null,
    });

    setRulesApiFetch(
      vi.fn(async (input, init) => {
        const url = String(input);
        calledPaths.push(url);
        const body = init?.body ? JSON.parse(String(init.body)) : {};

        if (url.endsWith('/api/v1/sheets/validate-and-save')) {
          const sheet = body.sheet as SkyfallSheet;
          const { computed: _c, appliedBonuses: _b, ...rest } = sheet;
          const stored: StoredSkyfallSheet = { ...rest, __stripped__: true };
          return new Response(
            JSON.stringify({
              sheet,
              stored,
              summary: { name: sheet.name, level: sheet.level },
              validation: { valid: true, errors: [], warnings: [] },
            }),
            { status: 200, headers: { 'Content-Type': 'application/json' } }
          );
        }

        if (url.endsWith('/api/v1/sheets/rehydrate-batch')) {
          const sheets = (body.sheets as StoredSkyfallSheet[]).map((s) =>
            makeMockSheet({ ...s, id: s.id, name: s.name })
          );
          return new Response(JSON.stringify({ sheets }), {
            status: 200,
            headers: { 'Content-Type': 'application/json' },
          });
        }

        if (url.endsWith('/api/v1/dice/roll')) {
          const result: DiceRollResult = {
            id: 'roll-1',
            timestamp: new Date().toISOString(),
            label: body.label,
            kind: body.kind,
            rolls: [14, 9],
            chosenRoll: 14,
            modifier: body.modifier,
            catharsisInterventions: [],
            total: 14 + body.modifier,
            naturalD20: 14,
            isCriticalHit: false,
            isCriticalMiss: false,
            triggeredAmplify: false,
            advantage: body.advantage ?? 'normal',
          };
          return new Response(JSON.stringify({ result }), {
            status: 200,
            headers: { 'Content-Type': 'application/json' },
          });
        }

        if (url.endsWith('/api/v1/dice/catharsis')) {
          const prev = body.result as DiceRollResult;
          const dieRoll = 4;
          const result: DiceRollResult = {
            ...prev,
            catharsisInterventions: [
              ...prev.catharsisInterventions,
              { dieRoll, mode: body.mode },
            ],
            total: prev.total + (body.mode === 'add' ? dieRoll : -dieRoll),
          };
          return new Response(JSON.stringify({ result }), {
            status: 200,
            headers: { 'Content-Type': 'application/json' },
          });
        }

        return new Response(JSON.stringify({ error: { message: 'Not mocked' } }), {
          status: 404,
        });
      })
    );
  });

  afterEach(() => {
    setRulesApiFetch(null);
  });

  it('salva, reidrata, duplica e exclui fichas delegando cálculos ao backend', async () => {
    const initial = makeMockSheet();

    const saved = await useSheetsStore.getState().saveSheet(initial);
    expect(saved.computed.maxHp).toBe(7);
    expect(calledPaths).toContain('/api/v1/sheets/validate-and-save');

    const loaded = useSheetsStore.getState().getSheet('sheet-test-1');
    expect(loaded).toBeDefined();
    expect(loaded?.name).toBe('Vespera de Opath');
    expect(loaded?.computed.maxEp).toBe(3);

    const copy = await useSheetsStore.getState().duplicateSheet('sheet-test-1');
    expect(copy).toBeDefined();
    expect(copy?.id).not.toBe('sheet-test-1');
    expect(copy?.name).toBe('Vespera de Opath (Cópia)');
    expect(useSheetsStore.getState().listSheets()).toHaveLength(2);

    // Testa reidratação em lote no boot
    useSheetsStore.setState({ computedCache: {} });
    await useSheetsStore.getState().rehydrateAllSheets();
    expect(calledPaths).toContain('/api/v1/sheets/rehydrate-batch');
    expect(useSheetsStore.getState().listSheets()).toHaveLength(2);

    useSheetsStore.getState().deleteSheet('sheet-test-1');
    expect(useSheetsStore.getState().listSheets()).toHaveLength(1);
    expect(useSheetsStore.getState().getSheet('sheet-test-1')).toBeUndefined();
  });

  it('persiste rascunho do assistente e limpa ao concluir', () => {
    useSheetsStore.getState().setWizardDraft(
      {
        name: 'Kael',
        attributeMethod: 'fixed',
        baseAttributes: { FOR: 3, DES: 2, CON: 1, INT: 1, SAB: 0, CAR: -1 },
      },
      2
    );
    expect(useSheetsStore.getState().wizardDraft?.name).toBe('Kael');
    expect(useSheetsStore.getState().wizardDraftStep).toBe(2);

    useSheetsStore.getState().clearWizardDraft();
    expect(useSheetsStore.getState().wizardDraft).toBeNull();
    expect(useSheetsStore.getState().wizardDraftStep).toBe(0);
  });

  it('rola dados no useDiceStore via backend, abre bandeja e aplica intervenção de Catarse', async () => {
    useDiceStore.getState().setAdvantageMode('advantage');
    const roll = await useDiceStore.getState().roll({
      label: 'Teste de Arcanismo',
      kind: 'test',
      modifier: 5,
    });

    expect(calledPaths).toContain('/api/v1/dice/roll');
    expect(useDiceStore.getState().isOpen).toBe(true);
    expect(useDiceStore.getState().advantageMode).toBe('normal');
    expect(useDiceStore.getState().history).toHaveLength(1);
    expect(roll.rolls).toHaveLength(2);
    expect(roll.total).toBe(19);

    const intervened = await useDiceStore
      .getState()
      .interveneWithCatharsis(roll.id, 'add');
    expect(calledPaths).toContain('/api/v1/dice/catharsis');
    expect(intervened).toBeDefined();
    expect(intervened?.catharsisInterventions).toHaveLength(1);
    expect(intervened?.total).toBe(23);
  });
});
