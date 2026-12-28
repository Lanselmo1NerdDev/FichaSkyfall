import { describe, expect, it } from 'vitest';
import {
  applyLevelUp,
  buildInitialSheet,
  evaluateWizardState,
  getAboveLevel1BonusTrocados,
  getCreationSteps,
  getLevelUpRequirements,
  isCreationStepComplete,
  revertLastLevel,
  validateFixedAttributes,
  validateSheet,
  type CreationWizardState,
} from '@/engine';

describe('Wizard Rules (Criação + Level-Up + Multiclasse + Trilhas)', () => {
  it('exige herança válida do legado selecionado para concluir a etapa de Legado', () => {
    const baseState: CreationWizardState = {
      attributeMethod: 'fixed',
      baseAttributes: { FOR: 3, DES: 2, CON: 2, INT: 1, SAB: 0, CAR: -1 },
      fixedBonusAttribute: 'CON',
    };

    // Sem legado e sem herança
    expect(isCreationStepComplete('legacy', baseState)).toBe(false);

    // Legado selecionado sem herança -> incompleto e preview sem herança pré-selecionada
    const withoutHeritage: CreationWizardState = {
      ...baseState,
      legacyId: 'anuro',
    };
    expect(isCreationStepComplete('legacy', withoutHeritage)).toBe(false);
    const evalWithoutHeritage = evaluateWizardState(withoutHeritage);
    expect(evalWithoutHeritage.stepStatuses.legacy).toBe(false);
    expect(evalWithoutHeritage.preview.heritageId).toBe('');

    // Herança de outro legado -> inválido
    expect(
      isCreationStepComplete('legacy', {
        ...baseState,
        legacyId: 'anuro',
        heritageId: 'elfe-outono',
      })
    ).toBe(false);

    // Legado + herança pertencente ao legado -> completo
    const withHeritage: CreationWizardState = {
      ...baseState,
      legacyId: 'anuro',
      heritageId: 'anuro-ranin',
    };
    expect(isCreationStepComplete('legacy', withHeritage)).toBe(true);
    const evalWithHeritage = evaluateWizardState(withHeritage);
    expect(evalWithHeritage.stepStatuses.legacy).toBe(true);
    expect(evalWithHeritage.preview.heritageId).toBe('anuro-ranin');
  });

  it('inclui etapa 0 (setup) por padrão e etapa de progressão apenas quando targetLevel > 1', () => {
    const baseState: CreationWizardState = {
      attributeMethod: 'fixed',
      baseAttributes: { FOR: 3, DES: 2, CON: 2, INT: 1, SAB: 0, CAR: -1 },
      fixedBonusAttribute: 'CON',
    };

    const stepsLv1 = getCreationSteps({ ...baseState, classId: 'combatente' });
    expect(stepsLv1[0]).toBe('setup');
    expect(stepsLv1).not.toContain('progression');
    expect(isCreationStepComplete('setup', baseState)).toBe(true);
    expect(isCreationStepComplete('setup', { ...baseState, targetLevel: 0 })).toBe(false);
    expect(isCreationStepComplete('setup', { ...baseState, targetLevel: 13 })).toBe(false);
    expect(isCreationStepComplete('setup', { ...baseState, targetLevel: 5 })).toBe(true);

    const stepsLv4 = getCreationSteps({
      ...baseState,
      targetLevel: 4,
      classId: 'ocultista',
    });
    expect(stepsLv4[0]).toBe('setup');
    expect(stepsLv4).toContain('spells');
    expect(stepsLv4).toContain('progression');
    expect(stepsLv4.indexOf('progression')).toBeGreaterThan(stepsLv4.indexOf('spells'));
  });

  it('valida e constrói personagem criada diretamente em nível superior (Nv. 4 com Trilha e Talento)', () => {
    const baseLv4: CreationWizardState = {
      targetLevel: 4,
      name: 'Kaelen',
      legacyId: 'elfe',
      heritageId: 'elfe-outono',
      backgroundId: 'cacador',
      backgroundSkillChoices: ['natureza'],
      classId: 'combatente',
      fightingStyleId: 'estilo-distancia',
      classProtectionChoices: ['DES'],
      attributeMethod: 'fixed',
      baseAttributes: { FOR: 2, DES: 3, CON: 2, INT: 0, SAB: 1, CAR: -1 },
      fixedBonusAttribute: 'CON',
    };

    // Sem levelUpSelections -> TODOS os níveis (2, 3 e 4) ficam pendentes até serem preenchidos
    const incompleteEval = evaluateWizardState(baseLv4);
    expect(incompleteEval.steps).toContain('progression');
    expect(incompleteEval.stepStatuses.progression).toBe(false);
    expect(incompleteEval.canFinish).toBe(false);
    expect(incompleteEval.progressionLevels).toHaveLength(3);
    expect(incompleteEval.progressionLevels?.[0]?.valid).toBe(false);
    expect(incompleteEval.progressionLevels?.[1]?.valid).toBe(false);
    expect(incompleteEval.progressionLevels?.[2]?.valid).toBe(false);

    // Preenchendo apenas níveis 2 e 3 (deixando o último nível 4 incompleto) -> ainda bloqueado
    const partialLv4Eval = evaluateWizardState({
      ...baseLv4,
      levelUpSelections: [
        { classId: 'combatente', hpGainMethod: 'fixed', chosenPathId: 'guerreiro-koi' },
        { classId: 'combatente', hpGainMethod: 'fixed' },
        {},
      ],
    });
    expect(partialLv4Eval.progressionLevels?.[0]?.valid).toBe(true);
    expect(partialLv4Eval.progressionLevels?.[1]?.valid).toBe(true);
    expect(partialLv4Eval.progressionLevels?.[2]?.valid).toBe(false);
    expect(partialLv4Eval.stepStatuses.progression).toBe(false);

    // Preenchendo escolhas dos níveis 2, 3 e 4 (incluindo Aumento de Atributo em CON no nv. 4)
    const completeLv4: CreationWizardState = {
      ...baseLv4,
      levelUpSelections: [
        { classId: 'combatente', hpGainMethod: 'fixed', chosenPathId: 'guerreiro-koi' },
        { classId: 'combatente', hpGainMethod: 'fixed' },
        {
          classId: 'combatente',
          hpGainMethod: 'fixed',
          chosenTalentId: 'combatente-aumento-atributo',
          talentAttributeIncrease: 'CON',
        },
      ],
    };

    const completeEval = evaluateWizardState(completeLv4);
    expect(completeEval.stepStatuses.progression).toBe(true);
    expect(completeEval.canFinish).toBe(true);
    expect(completeEval.preview.level).toBe(4);
    expect(completeEval.preview.computed.maxEp).toBe(12);

    const built = buildInitialSheet(completeLv4);
    expect(built.level).toBe(4);
    expect(built.classLevels).toHaveLength(4);
    expect(built.pathIds).toEqual(['guerreiro-koi']);
    expect(built.baseAttributes.CON).toBe(3);
    expect(built.session.currentHp).toBe(built.computed.maxHp);
    expect(built.session.currentEp).toBe(12);
    expect(built.currency.trocados).toBe(20 + getAboveLevel1BonusTrocados(4));
    expect(getAboveLevel1BonusTrocados(12)).toBe(10000);
    expect(validateSheet(built).valid).toBe(true);
  });

  it('inclui passo de Magias dinamicamente apenas para Ocultista', () => {
    const baseState: CreationWizardState = {
      attributeMethod: 'fixed',
      baseAttributes: { FOR: 3, DES: 2, CON: 1, INT: 1, SAB: 0, CAR: -1 },
    };
    expect(getCreationSteps({ ...baseState, classId: 'combatente' })).not.toContain('spells');
    expect(getCreationSteps({ ...baseState, classId: 'ocultista' })).toContain('spells');
  });

  it('valida o método oficial de Valores Fixos (teto +3)', () => {
    const valid = validateFixedAttributes(
      { FOR: 3, DES: 2, CON: 2, INT: 1, SAB: 0, CAR: -1 },
      'CON'
    );
    expect(valid.valid).toBe(true);

    const aboveCap = validateFixedAttributes(
      { FOR: 4, DES: 2, CON: 1, INT: 1, SAB: 0, CAR: -1 },
      'FOR'
    );
    expect(aboveCap.valid).toBe(false);
  });

  it('inicia personagem Sombrio com 2 falhas em testes de morte (p. 120)', () => {
    const sombrio = buildInitialSheet({
      name: 'Waldemar',
      legacyId: 'elfe',
      heritageId: 'elfe-sem-corte',
      curseId: 'sombrio',
      backgroundId: 'procurado',
      backgroundSkillChoices: ['furtividade'],
      classId: 'especialista',
      specialtyId: 'esp-sexto-sentido',
      classProtectionChoices: ['DES', 'INT'],
      attributeMethod: 'fixed',
      baseAttributes: { FOR: 0, DES: 3, CON: 1, INT: 2, SAB: 2, CAR: -1 },
      fixedBonusAttribute: 'SAB',
    });

    expect(sombrio.session.deathSavesFailed).toBe(2);
    expect(
      isCreationStepComplete('details', {
        attributeMethod: 'fixed',
        baseAttributes: sombrio.baseAttributes,
        name: 'Waldemar',
      })
    ).toBe(true);
  });

  it('impõe Trilha no nv.2, libera Multiclasse no nv.3+ e aplica CON retroativa no aumento de atributo', () => {
    let sheet = buildInitialSheet({
      name: 'Marina',
      legacyId: 'elfe',
      heritageId: 'elfe-outono',
      backgroundId: 'cacador',
      backgroundSkillChoices: ['natureza'],
      classId: 'combatente',
      fightingStyleId: 'estilo-distancia',
      classProtectionChoices: ['DES'],
      attributeMethod: 'fixed',
      baseAttributes: { FOR: 1, DES: 3, CON: 1, INT: 0, SAB: 2, CAR: -1 },
      fixedBonusAttribute: 'SAB',
    });

    // Nível 2: não pode multiclasse ainda, precisa escolher Trilha
    const req2 = getLevelUpRequirements(sheet, 'combatente');
    expect(req2.canMulticlass).toBe(false);
    expect(req2.needsPathSelection).toBe(true);
    expect(() =>
      applyLevelUp(sheet, { classId: 'ocultista', hpGainMethod: 'fixed' })
    ).toThrow(/Multiclasse/);

    sheet = applyLevelUp(sheet, {
      classId: 'combatente',
      hpGainMethod: 'fixed',
      chosenPathId: 'mestre-das-feras',
    });
    expect(sheet.level).toBe(2);
    expect(sheet.pathIds).toEqual(['mestre-das-feras']);
    expect(sheet.computed.maxEp).toBe(6);

    // Nível 3: Multiclasse em Ocultista liberada!
    const req3 = getLevelUpRequirements(sheet, 'ocultista');
    expect(req3.canMulticlass).toBe(true);
    expect(req3.isFirstLevelInMulticlass).toBe(true);
    expect(req3.needsOccultistSetup).toBe(true);

    sheet = applyLevelUp(sheet, {
      classId: 'ocultista',
      hpGainMethod: 'fixed',
      occultistTradition: 'foco',
      spellcastingAttribute: 'SAB',
      learnedTrickIds: ['luz', 'disparo-arcano', 'orientacao'],
      learnedSpellIds: ['curar-ferimentos', 'escudo-arcano', 'alarme'],
    });
    expect(sheet.level).toBe(3);
    expect(sheet.computed.classLevelsMap).toEqual({
      combatente: 2,
      especialista: 0,
      ocultista: 1,
    });
    // Ganhou proficiência na Proteção de SAB pelo benefício de 1º nv. de Ocultista!
    expect(sheet.computed.protections.SAB.proficient).toBe(true);

    // Nível 4 (2º nível de Ocultista): em vez de 2ª Trilha, concede Talento Expandido!
    const req4 = getLevelUpRequirements(sheet, 'ocultista');
    expect(req4.needsPathSelection).toBe(false);
    expect(req4.grantsExpandedTalent).toBe(true);

    const hpBeforeConIncrease = sheet.computed.maxHp;
    sheet = applyLevelUp(sheet, {
      classId: 'ocultista',
      hpGainMethod: 'fixed',
      chosenTalentId: 'ocultista-aumento-atributo',
      talentAttributeIncrease: 'CON',
    });
    // Novo nível de Ocultista (+4 fixo + CON=2 = +6) + CON retroativa nos 3 níveis anteriores (+3) = +9 PV!
    expect(sheet.computed.maxHp).toBe(hpBeforeConIncrease + 9);

    // Reverter nível 4 desfaz atributo e volta ao nível 3
    const reverted = revertLastLevel(sheet);
    expect(reverted.level).toBe(3);
    expect(reverted.baseAttributes.CON).toBe(1);
    expect(reverted.computed.maxHp).toBe(hpBeforeConIncrease);
  });
});
