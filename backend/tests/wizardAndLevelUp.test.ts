import { describe, expect, it } from 'vitest';
import {
  applyLevelUp,
  buildInitialSheet,
  getCreationSteps,
  getLevelUpRequirements,
  isCreationStepComplete,
  revertLastLevel,
  validateFixedAttributes,
  type CreationWizardState,
} from '@/engine';

describe('Wizard Rules (Criação + Level-Up + Multiclasse + Trilhas)', () => {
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
