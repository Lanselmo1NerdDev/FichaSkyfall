import { describe, expect, it } from 'vitest';
import { dataRegistry } from '@/data/registry';
import {
  applyLevelUp,
  buildInitialSheet,
  evaluateWizardState,
  getAboveLevel1BonusTrocados,
  getCreationSteps,
  getLevelUpRequirements,
  isCreationStepComplete,
  recalculateSheet,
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
      legacySkillChoices: ['percepcao', 'furtividade'],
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
      legacySkillChoices: ['percepcao', 'furtividade'],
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

  it('valida e aplica escolhas de herança de Draco (Arcanum de Khulan 2 perícias + Arcanum de Fofuxa 1 truque)', () => {
    // Draco Escamas Brancas exige 2 perícias de [arcanismo, cultura, doutrinas, diplomacia]
    const incompleteKhulan = {
      legacyId: 'draco',
      heritageId: 'draco-brancas',
      heritageSkillChoices: ['arcanismo' as const],
      attributeMethod: 'fixed' as const,
      baseAttributes: { FOR: 2, DES: 1, CON: 1, INT: 3, SAB: 0, CAR: -1 },
    };
    expect(isCreationStepComplete('legacy', incompleteKhulan)).toBe(false);

    const completeKhulan = {
      ...incompleteKhulan,
      heritageSkillChoices: ['arcanismo' as const, 'diplomacia' as const],
    };
    expect(isCreationStepComplete('legacy', completeKhulan)).toBe(true);

    const khulanSheet = buildInitialSheet({
      ...completeKhulan,
      name: 'Khul Draco',
      backgroundId: 'heroi-do-povo',
      backgroundSkillChoices: ['diplomacia'], // duplicata com origem -> Especialista (p. 111)!
      classId: 'combatente',
      fightingStyleId: 'estilo-uma-arma',
      classProtectionChoices: ['FOR'],
      fixedBonusAttribute: 'INT',
    });
    expect(khulanSheet.computed.skills.arcanismo.rank).toBe('proficient');
    expect(khulanSheet.computed.skills.diplomacia.rank).toBe('expert');

    // Draco Escamas Azuis exige 1 truque mágico (mesmo sendo Combatente!)
    const incompleteFofuxa = {
      legacyId: 'draco',
      heritageId: 'draco-azuis',
      heritageTrickChoices: [] as string[],
      attributeMethod: 'fixed' as const,
      baseAttributes: { FOR: 3, DES: 1, CON: 2, INT: 0, SAB: 1, CAR: -1 },
    };
    expect(isCreationStepComplete('legacy', incompleteFofuxa)).toBe(false);

    const completeFofuxa = {
      ...incompleteFofuxa,
      heritageTrickChoices: ['luz'],
    };
    expect(isCreationStepComplete('legacy', completeFofuxa)).toBe(true);

    const fofuxaSheet = buildInitialSheet({
      ...completeFofuxa,
      name: 'Fofu Draco',
      backgroundId: 'heroi-do-povo',
      backgroundSkillChoices: ['preparo_fisico'],
      classId: 'combatente',
      fightingStyleId: 'estilo-uma-arma',
      classProtectionChoices: ['FOR'],
      fixedBonusAttribute: 'FOR',
    });
    expect(fofuxaSheet.trickIds).toContain('luz');

    // Draco Escamas Vermelhas (Arcanum de Talyiesin):
    // - Não-Combatente (Ocultista/Especialista): escolhe 2 armas marciais
    const talyOcultistaBase = {
      legacyId: 'draco',
      heritageId: 'draco-vermelhas',
      classId: 'especialista' as const,
      specialtyId: 'esp-sexto-sentido',
      classProtectionChoices: ['DES' as const, 'INT' as const],
      attributeMethod: 'fixed' as const,
      baseAttributes: { FOR: 2, DES: 3, CON: 1, INT: 1, SAB: 0, CAR: -1 },
    };
    expect(
      isCreationStepComplete('legacy', {
        ...talyOcultistaBase,
        heritageWeaponProficiencyChoices: ['Espada Longa'],
      })
    ).toBe(false);
    expect(
      isCreationStepComplete('legacy', {
        ...talyOcultistaBase,
        heritageWeaponProficiencyChoices: ['Espada Longa', 'Arco Longo'],
      })
    ).toBe(true);
    const talyEspecialistaSheet = buildInitialSheet({
      ...talyOcultistaBase,
      heritageWeaponProficiencyChoices: ['Espada Longa', 'Arco Longo'],
      name: 'Taly Esp',
      backgroundId: 'heroi-do-povo',
      backgroundSkillChoices: ['preparo_fisico'],
      fixedBonusAttribute: 'DES',
    });
    expect(talyEspecialistaSheet.equipmentProficiencies).toContain('Espada Longa');
    expect(talyEspecialistaSheet.equipmentProficiencies).toContain('Arco Longo');

    // - Combatente (já proficiente em Armas Marciais): escolhe 1 arma regional
    const regionalWeapon = dataRegistry
      .getEquipment()
      .find((e) => e.category === 'arma_regional')!;
    const talyCombatenteBase = {
      legacyId: 'draco',
      heritageId: 'draco-vermelhas',
      classId: 'combatente' as const,
      fightingStyleId: 'estilo-uma-arma',
      classProtectionChoices: ['FOR' as const],
      attributeMethod: 'fixed' as const,
      baseAttributes: { FOR: 3, DES: 1, CON: 2, INT: 0, SAB: 1, CAR: -1 },
    };
    // Armas marciais não satisfazem Combatente; 1 arma regional satisfaz!
    expect(
      isCreationStepComplete('class', {
        ...talyCombatenteBase,
        heritageWeaponProficiencyChoices: ['Espada Longa', 'Arco Longo'],
      })
    ).toBe(false);
    expect(
      isCreationStepComplete('class', {
        ...talyCombatenteBase,
        heritageWeaponProficiencyChoices: [regionalWeapon.name],
      })
    ).toBe(true);
    const talyCombatenteSheet = buildInitialSheet({
      ...talyCombatenteBase,
      heritageWeaponProficiencyChoices: [regionalWeapon.name],
      name: 'Taly Comb',
      backgroundId: 'heroi-do-povo',
      backgroundSkillChoices: ['preparo_fisico'],
      fixedBonusAttribute: 'FOR',
    });
    expect(talyCombatenteSheet.equipmentProficiencies).toContain(regionalWeapon.name);
  });

  it('valida e aplica Adaptável do Elfe (2 perícias de legado em originSkillGrants + legacySkillChoices) e Corte do Verão (1 truque + 1 magia superficial em legacySpellIds)', () => {
    const incompleteElfe = {
      legacyId: 'elfe',
      heritageId: 'elfe-verao',
      legacySkillChoices: ['cultura' as const],
      heritageTrickChoices: ['luz'],
      heritageSpellChoices: ['escudo-arcano'],
      attributeMethod: 'fixed' as const,
      baseAttributes: { FOR: 0, DES: 2, CON: 1, INT: 3, SAB: 1, CAR: -1 },
    };
    expect(isCreationStepComplete('legacy', incompleteElfe)).toBe(false);

    // Sem truque ou sem magia superficial na Corte do Verão -> incompleto
    expect(
      isCreationStepComplete('legacy', {
        ...incompleteElfe,
        legacySkillChoices: ['cultura' as const, 'arcanismo' as const],
        heritageSpellChoices: [],
      })
    ).toBe(false);

    const completeElfe = {
      ...incompleteElfe,
      legacySkillChoices: ['cultura' as const, 'arcanismo' as const],
    };
    expect(isCreationStepComplete('legacy', completeElfe)).toBe(true);

    const elfeSheet = buildInitialSheet({
      ...completeElfe,
      name: 'Lyra Elfe',
      backgroundId: 'heroi-do-povo',
      backgroundSkillChoices: ['cultura'], // duplica com Adaptável -> Especialista (p. 111)!
      classId: 'especialista',
      specialtyId: 'esp-sexto-sentido',
      classProtectionChoices: ['DES', 'INT'],
      fixedBonusAttribute: 'INT',
    });
    expect(elfeSheet.legacySkillChoices).toEqual(['cultura', 'arcanismo']);
    expect(elfeSheet.computed.skills.arcanismo.rank).toBe('proficient');
    expect(elfeSheet.computed.skills.cultura.rank).toBe('expert');
    expect(elfeSheet.trickIds).toContain('luz');
    expect(elfeSheet.spellIds).toContain('escudo-arcano');
    expect(elfeSheet.legacySpellIds).toEqual(['escudo-arcano']);
    // Não-Ocultista usa maior entre INT(3)/SAB(1)/CAR(-1) -> INT = +3 em spellAttackBonus
    expect(elfeSheet.computed.spellAttackBonus).toBe(3);
  });

  it('valida e aplica Corte do Inverno (Estilo Marcial: 1 Estilo de Combate que acumula com Combatente + 2 armas marciais / 1 regional)', () => {
    const regionalWeapon = dataRegistry
      .getEquipment()
      .find((e) => e.category === 'arma_regional')!;

    // Sem estilo de combate ou sem armas -> etapa legacy incompleta
    const invernoBase = {
      legacyId: 'elfe',
      heritageId: 'elfe-inverno',
      legacySkillChoices: ['cultura' as const, 'arcanismo' as const],
      attributeMethod: 'fixed' as const,
      baseAttributes: { FOR: 2, DES: 3, CON: 1, INT: 0, SAB: 1, CAR: -1 },
    };
    expect(
      isCreationStepComplete('legacy', {
        ...invernoBase,
        heritageWeaponProficiencyChoices: ['Espada Longa', 'Arco Longo'],
      })
    ).toBe(false);
    expect(
      isCreationStepComplete('legacy', {
        ...invernoBase,
        heritageFightingStyleId: 'estilo-distancia',
        heritageWeaponProficiencyChoices: ['Espada Longa', 'Arco Longo'],
      })
    ).toBe(true);

    // Não-Combatente (Especialista) recebe proficiência nas 2 armas marciais e bônus do Estilo da Herança (+2 à distância)
    const espSheet = buildInitialSheet({
      ...invernoBase,
      heritageFightingStyleId: 'estilo-distancia',
      heritageWeaponProficiencyChoices: ['Espada Longa', 'Arco Longo'],
      name: 'Kael Inverno',
      backgroundId: 'heroi-do-povo',
      backgroundSkillChoices: ['preparo_fisico'],
      classId: 'especialista',
      specialtyId: 'esp-sexto-sentido',
      classProtectionChoices: ['DES', 'INT'],
      fixedBonusAttribute: 'DES',
      initialInventory: [
        {
          instanceId: 'arco-test',
          catalogId: 'arco-longo',
          name: 'Arco Longo',
          category: 'arma_marcial',
          volume: 2,
          quantity: 1,
          damage: '1d8',
          damageType: 'Perfurante',
          isRanged: true,
          descriptors: ['DISPARÁVEL', 'DUAS MÃOS'],
        },
      ],
    });
    expect(espSheet.heritageFightingStyleId).toBe('estilo-distancia');
    expect(espSheet.equipmentProficiencies).toContain('Espada Longa');
    expect(espSheet.equipmentProficiencies).toContain('Arco Longo');
    const arcoAtk = espSheet.computed.attacks.find((a) => a.itemInstanceId === 'arco-test')!;
    // DES (+3) + prof (+2) + Estilo à Distância (+2) = +7
    expect(arcoAtk.isProficient).toBe(true);
    expect(arcoAtk.attackBonus).toBe(7);

    // Combatente rejeita estilo duplicado, mas acumula 2 estilos diferentes + 1 arma regional
    const combBase = {
      ...invernoBase,
      heritageFightingStyleId: 'estilo-distancia',
      heritageWeaponProficiencyChoices: [regionalWeapon.name],
      classId: 'combatente' as const,
      classProtectionChoices: ['FOR' as const],
    };
    expect(
      isCreationStepComplete('class', {
        ...combBase,
        fightingStyleId: 'estilo-distancia',
      })
    ).toBe(false);
    expect(
      isCreationStepComplete('class', {
        ...combBase,
        fightingStyleId: 'estilo-uma-arma',
      })
    ).toBe(true);

    const combSheet = buildInitialSheet({
      ...combBase,
      fightingStyleId: 'estilo-uma-arma',
      name: 'Aelion Duplo Estilo',
      backgroundId: 'heroi-do-povo',
      backgroundSkillChoices: ['preparo_fisico'],
      fixedBonusAttribute: 'FOR',
      initialInventory: [
        {
          instanceId: 'espada-test',
          catalogId: 'espada-longa',
          name: 'Espada Longa',
          category: 'arma_marcial',
          volume: 1,
          quantity: 1,
          damage: '1d8',
          damageType: 'Cortante',
          descriptors: ['VERSÁTIL'],
        },
        {
          instanceId: 'arco-comb',
          catalogId: 'arco-longo',
          name: 'Arco Longo',
          category: 'arma_marcial',
          volume: 2,
          quantity: 1,
          damage: '1d8',
          damageType: 'Perfurante',
          isRanged: true,
          descriptors: ['DISPARÁVEL', 'DUAS MÃOS'],
        },
      ],
    });
    expect(combSheet.fightingStyleId).toBe('estilo-uma-arma');
    expect(combSheet.heritageFightingStyleId).toBe('estilo-distancia');
    expect(combSheet.equipmentProficiencies).toContain(regionalWeapon.name);
    // Estilo Uma Arma (classe) soma +1 no dano corpo a corpo (com mão secundária livre); Estilo à Distância (herança) soma +2 no ataque à distância
    const combRecalc = recalculateSheet({
      ...combSheet,
      wieldedMainHandId: 'espada-test',
    });
    const espadaAtk = combRecalc.computed.attacks.find((a) => a.itemInstanceId === 'espada-test')!;
    expect(espadaAtk.damageFormula).toBe('1d8+3'); // FOR (+2) + 1 (Uma Arma)
    const arcoCombAtk = combRecalc.computed.attacks.find((a) => a.itemInstanceId === 'arco-comb')!;
    expect(arcoCombAtk.attackBonus).toBe(7); // DES (+3) + prof (+2) + Distância (+2)
  });

  it('valida e aplica Sem-Corte (Graça Titânica +1,5 m e Treinamento do Povo Comum: 2 Aptidões + Armaduras Leves ou 1 Arma Regional)', () => {
    const regionalWeapon = dataRegistry
      .getEquipment()
      .find((e) => e.category === 'arma_regional')!;

    const semCorteBase = {
      legacyId: 'elfe',
      heritageId: 'elfe-sem-corte',
      legacySkillChoices: ['cultura' as const, 'arcanismo' as const],
      attributeMethod: 'fixed' as const,
      baseAttributes: { FOR: 1, DES: 3, CON: 1, INT: 2, SAB: 0, CAR: -1 },
    };

    // Sem 2 aptidões -> incompleto
    expect(
      isCreationStepComplete('legacy', {
        ...semCorteBase,
        heritageAptitudeChoices: ['Alquimia'],
        heritageProficiencyMode: 'fixed',
      })
    ).toBe(false);

    // Com 2 aptidões + Armaduras Leves -> completo
    expect(
      isCreationStepComplete('legacy', {
        ...semCorteBase,
        heritageAptitudeChoices: ['Alquimia', 'Culinária'],
        heritageProficiencyMode: 'fixed',
      })
    ).toBe(true);

    // Com 2 aptidões + modo arma sem escolher arma -> incompleto; com arma regional -> completo
    expect(
      isCreationStepComplete('legacy', {
        ...semCorteBase,
        heritageAptitudeChoices: ['Alquimia', 'Culinária'],
        heritageProficiencyMode: 'weapon',
        heritageWeaponProficiencyChoices: [],
      })
    ).toBe(false);
    expect(
      isCreationStepComplete('legacy', {
        ...semCorteBase,
        heritageAptitudeChoices: ['Alquimia', 'Culinária'],
        heritageProficiencyMode: 'weapon',
        heritageWeaponProficiencyChoices: [regionalWeapon.name],
      })
    ).toBe(true);

    // Ocultista com Armaduras Leves + 2 Aptidões (1 repetida com antecedente -> expert)
    const ocultistaSheet = buildInitialSheet({
      ...semCorteBase,
      heritageAptitudeChoices: ['Alquimia', 'Culinária'],
      heritageProficiencyMode: 'fixed',
      name: 'Naiara Sem-Corte',
      backgroundId: 'heroi-do-povo',
      backgroundSkillChoices: [],
      backgroundAptitudeChoices: ['Alquimia'],
      classId: 'ocultista',
      occultistTradition: 'foco',
      spellcastingAttribute: 'INT',
      classProtectionChoices: ['CON'],
      fixedBonusAttribute: 'INT',
    });
    expect(ocultistaSheet.computed.effectiveDisplacement).toBe(10.5);
    expect(ocultistaSheet.equipmentProficiencies).toContain('Armaduras Leves');
    expect(ocultistaSheet.aptitudes.find((a) => a.name === 'Alquimia')?.rank).toBe('expert');
    expect(ocultistaSheet.aptitudes.find((a) => a.name === 'Culinária')?.rank).toBe('proficient');

    // Combatente com 1 Arma Regional
    const combSheet = buildInitialSheet({
      ...semCorteBase,
      heritageAptitudeChoices: ['Forja', 'Cartografia'],
      heritageProficiencyMode: 'weapon',
      heritageWeaponProficiencyChoices: [regionalWeapon.name],
      name: 'Tarin Sem-Corte',
      backgroundId: 'heroi-do-povo',
      backgroundSkillChoices: ['preparo_fisico'],
      classId: 'combatente',
      fightingStyleId: 'estilo-uma-arma',
      classProtectionChoices: ['FOR'],
      fixedBonusAttribute: 'DES',
    });
    expect(combSheet.equipmentProficiencies).toContain(regionalWeapon.name);
    expect(combSheet.aptitudes.map((a) => a.name)).toEqual(['Forja', 'Cartografia']);

    // Deslocamento Titânico em Elfe da Corte do Outono: +3 m no terrestre (12 m) e +3 m na Natação (12 m)
    const outonoTitanico = buildInitialSheet({
      legacyId: 'elfe',
      heritageId: 'elfe-outono',
      legacySkillChoices: ['cultura', 'arcanismo'],
      legacyTalentId: 'elfe-deslocamento-titanico',
      name: 'Neris Outono',
      backgroundId: 'heroi-do-povo',
      backgroundSkillChoices: ['preparo_fisico'],
      classId: 'especialista',
      specialtyId: 'esp-sexto-sentido',
      classProtectionChoices: ['DES', 'INT'],
      attributeMethod: 'fixed',
      baseAttributes: { FOR: 1, DES: 3, CON: 1, INT: 2, SAB: 0, CAR: -1 },
      fixedBonusAttribute: 'DES',
    });
    expect(outonoTitanico.computed.effectiveDisplacement).toBe(12);
    expect(outonoTitanico.computed.specialMovements.natacao).toBe(12);
  });
});
