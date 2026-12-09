import { beforeEach, describe, expect, it } from 'vitest';
import { buildInitialSheet } from '@/engine';
import { useSheetsStore } from '@/store/useSheetsStore';
import { useDiceStore } from '@/store/useDiceStore';

describe('Zustand Local-First Stores (Fase 2)', () => {
  beforeEach(() => {
    useSheetsStore.setState({
      sheets: {},
      activeSheetId: null,
      wizardDraft: null,
      wizardDraftStep: 0,
    });
    useDiceStore.setState({
      isOpen: false,
      advantageMode: 'normal',
      history: [],
    });
  });

  it('salva, reidrata, duplica e exclui fichas corretamente no useSheetsStore', () => {
    const initial = buildInitialSheet(
      {
        name: 'Vespera de Opath',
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
      'sheet-test-1'
    );

    const store = useSheetsStore.getState();
    const saved = store.saveSheet(initial);
    expect(saved.computed.maxHp).toBeGreaterThan(0);

    const loaded = useSheetsStore.getState().getSheet('sheet-test-1');
    expect(loaded).toBeDefined();
    expect(loaded?.name).toBe('Vespera de Opath');
    expect(loaded?.computed.maxEp).toBe(3);

    const copy = useSheetsStore.getState().duplicateSheet('sheet-test-1');
    expect(copy).toBeDefined();
    expect(copy?.id).not.toBe('sheet-test-1');
    expect(copy?.name).toBe('Vespera de Opath (Cópia)');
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

  it('rola dados no useDiceStore, abre bandeja e aplica intervenção de Catarse', () => {
    useDiceStore.getState().setAdvantageMode('advantage');
    const roll = useDiceStore.getState().roll({
      label: 'Teste de Arcanismo',
      kind: 'test',
      modifier: 5,
    });

    expect(useDiceStore.getState().isOpen).toBe(true);
    expect(useDiceStore.getState().advantageMode).toBe('normal');
    expect(useDiceStore.getState().history).toHaveLength(1);
    expect(roll.rolls).toHaveLength(2);
    expect(roll.chosenRoll).toBe(Math.max(...roll.rolls));

    const intervened = useDiceStore
      .getState()
      .interveneWithCatharsis(roll.id, 'add');
    expect(intervened).toBeDefined();
    expect(intervened?.catharsisInterventions).toHaveLength(1);
    const die = intervened?.catharsisInterventions[0]?.dieRoll ?? 0;
    expect(die).toBeGreaterThanOrEqual(1);
    expect(die).toBeLessThanOrEqual(6);
    expect(intervened?.total).toBe(roll.total + die);
  });
});
