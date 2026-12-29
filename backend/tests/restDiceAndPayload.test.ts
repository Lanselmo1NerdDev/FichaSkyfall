import { describe, expect, it } from 'vitest';
import {
  applyCatharsisToRoll,
  applyLongRest,
  applyShortRest,
  assertSafeToSave,
  buildInitialSheet,
  rehydrateSheet,
  rollAttributePool,
  rollDice,
  SheetIntegrityError,
  stripSheetForStorage,
} from '@/engine';

describe('Descansos (p. 60), Rolador de Dados & Catarse (p. 21) e Persistência Segura', () => {
  it('executa Descanso Curto (até prof DV, PE = prof + prof×DV, máx. 2) e Descanso Longo', () => {
    const base = buildInitialSheet({
      name: 'Kain',
      legacyId: 'humani',
      heritageId: 'humani-mortalha',
      backgroundId: 'detetive',
      backgroundSkillChoices: ['percepcao'],
      classId: 'combatente',
      fightingStyleId: 'estilo-uma-arma',
      classProtectionChoices: ['FOR'],
      attributeMethod: 'fixed',
      baseAttributes: { FOR: 3, DES: 1, CON: 2, INT: 1, SAB: 0, CAR: -1 },
      fixedBonusAttribute: 'CON',
    });

    const damaged = {
      ...base,
      session: {
        ...base.session,
        currentHp: 2,
        tempHp: 4,
        currentEp: 0,
        tempEp: 2,
      },
    };

    // Nível 1: prof = +2, totalHitDice = 1 -> gasta 1 DV (rolou 6 + CON 2 = +8 PV), PE = 2 + 2×1 = 4 (clampado em 3)
    const sr1 = applyShortRest(damaged, 2, [6]);
    expect(sr1.hitDiceSpent).toBe(1);
    expect(sr1.hpRecovered).toBe(8);
    expect(sr1.sheet.session.currentHp).toBe(10);
    expect(sr1.sheet.session.currentEp).toBe(3);
    expect(sr1.sheet.session.tempHp).toBe(0);
    expect(sr1.sheet.session.tempEp).toBe(0);
    expect(sr1.sheet.session.shortRestsSinceLong).toBe(1);

    const sr2 = applyShortRest(sr1.sheet, 0);
    expect(sr2.sheet.session.shortRestsSinceLong).toBe(2);

    // 3º descanso curto bloqueado
    const sr3 = applyShortRest(sr2.sheet, 0);
    expect(sr3.warning).toMatch(/Limite de 2 descansos curtos/);

    // Descanso Longo recupera tudo + prof Dados de Vida e zera contador de curtos
    const lr = applyLongRest(sr2.sheet);
    expect(lr.sheet.session.currentHp).toBe(lr.sheet.computed.maxHp);
    expect(lr.sheet.session.currentEp).toBe(lr.sheet.computed.maxEp);
    expect(lr.sheet.session.hitDiceUsed).toBe(0);
    expect(lr.sheet.session.shortRestsSinceLong).toBe(0);
  });

  it('suporta Vantagem, Crítico e intervenção de Catarse (1d6) disparando Ampliar+', () => {
    // RNG fixa: retorna 12 no d20 (0.55 * 20 -> 12), depois 4 no d6 de Catarse (0.55 * 6 -> 4)
    const fixedRng = () => 0.55;
    const attack = rollDice(
      {
        label: 'Espada Longa',
        kind: 'attack',
        modifier: 5,
        amplifyThreshold: 15,
      },
      fixedRng
    );

    expect(attack.naturalD20).toBe(12);
    expect(attack.total).toBe(17);
    expect(attack.triggeredAmplify).toBe(false);

    // Intervenção de Catarse (+4): 12 + 4 = 16 >= 15 → dispara Ampliar 15+ (regra oficial p. 21)!
    const withCatharsis = applyCatharsisToRoll(attack, 'add', fixedRng);
    expect(withCatharsis.total).toBe(21);
    expect(withCatharsis.triggeredAmplify).toBe(true);
  });

  it('aplica Vantagem e Desvantagem em outros dados (d4, d6, d100) e soma múltiplos dados (ex: 8d6)', () => {
    const seq = (values: number[]) => {
      let i = 0;
      return () => values[i++ % values.length]!;
    };

    // 1d6 com Vantagem: rola 2 (0.2*6=1.2->2) e 6 (0.9*6=5.4->6) → escolhe 6
    const advD6 = rollDice(
      {
        label: '1d6',
        kind: 'custom',
        diceCount: 1,
        diceSides: 6,
        modifier: 2,
        advantage: 'advantage',
      },
      seq([0.2, 0.9])
    );
    expect(advD6.rolls).toEqual([2, 6]);
    expect(advD6.chosenRoll).toBe(6);
    expect(advD6.total).toBe(8);
    expect(advD6.advantage).toBe('advantage');
    expect(advD6.diceSides).toBe(6);
    expect(advD6.diceCount).toBe(1);

    // 1d100 com Desvantagem: rola 75 e 19 → escolhe 19
    const disadvD100 = rollDice(
      {
        label: '1d100',
        kind: 'custom',
        diceCount: 1,
        diceSides: 100,
        modifier: 0,
        advantage: 'disadvantage',
      },
      seq([0.74, 0.18])
    );
    expect(disadvD100.rolls).toEqual([75, 19]);
    expect(disadvD100.chosenRoll).toBe(19);
    expect(disadvD100.total).toBe(19);
    expect(disadvD100.advantage).toBe('disadvantage');

    // 8d6 normal: soma os 8 dados
    const damage8d6 = rollDice(
      {
        label: '8d6',
        kind: 'custom',
        diceCount: 8,
        diceSides: 6,
        modifier: 3,
        advantage: 'normal',
      },
      seq([0.0, 0.2, 0.4, 0.5, 0.7, 0.9, 0.5, 0.9]) // [1, 2, 3, 4, 5, 6, 4, 6] = 31
    );
    expect(damage8d6.rolls).toEqual([1, 2, 3, 4, 5, 6, 4, 6]);
    expect(damage8d6.chosenRoll).toBe(31);
    expect(damage8d6.total).toBe(34);
    expect(damage8d6.advantage).toBe('normal');

    // 2d6 com Vantagem: rola dois conjuntos ([1, 2] = 3 vs [5, 6] = 11) → escolhe 11
    const adv2d6 = rollDice(
      {
        label: '2d6',
        kind: 'custom',
        diceCount: 2,
        diceSides: 6,
        modifier: 0,
        advantage: 'advantage',
      },
      seq([0.0, 0.2, 0.7, 0.9])
    );
    expect(adv2d6.rollSets).toEqual([
      [1, 2],
      [5, 6],
    ]);
    expect(adv2d6.chosenRoll).toBe(11);
    expect(adv2d6.total).toBe(11);
    expect(adv2d6.advantage).toBe('advantage');

    // Catarse (1d6) sempre ignora vantagem/desvantagem
    const catharsisRoll = rollDice(
      {
        label: 'Catarse → PE Temporários (1d6)',
        kind: 'catharsis',
        diceCount: 1,
        diceSides: 6,
        modifier: 0,
        advantage: 'advantage',
      },
      seq([0.5, 0.9])
    );
    expect(catharsisRoll.rolls).toEqual([4]);
    expect(catharsisRoll.advantage).toBe('normal');

    // Adaptável (Elfe): intervenções de Catarse em rolagens com catharsisAdvantage=true rolam 2d6 mantendo o maior
    const adaptavelTest = rollDice(
      {
        label: 'Cultura (INT)',
        kind: 'test',
        diceCount: 1,
        diceSides: 20,
        modifier: 3,
        catharsisAdvantage: true,
        catharsisAdvantageLabel: 'Adaptável (Elfe)',
      },
      () => 9 / 20 // rola 10 -> total 13
    );
    expect(adaptavelTest.catharsisAdvantage).toBe(true);
    const afterCatharsis = applyCatharsisToRoll(
      adaptavelTest,
      'add',
      seq([1 / 6, 4 / 6]) // rola 2 e 5 -> mantém o maior (5)!
    );
    expect(afterCatharsis.catharsisInterventions[0]).toEqual({
      dieRoll: 5,
      rolls: [2, 5],
      mode: 'add',
    });
    expect(afterCatharsis.total).toBe(18); // 13 + 5
  });

  it('marca sucesso crítico (20) e falha crítica (1) somente pelo valor natural do d20 antes do modificador', () => {
    // 18 no dado + 2 = 20 total → NÃO é sucesso crítico
    const nonCrit20 = rollDice(
      { label: '1d20', kind: 'test', diceCount: 1, diceSides: 20, modifier: 2 },
      () => 17 / 20
    );
    expect(nonCrit20.chosenRoll).toBe(18);
    expect(nonCrit20.total).toBe(20);
    expect(nonCrit20.isCriticalHit).toBe(false);
    expect(nonCrit20.isCriticalMiss).toBe(false);

    // 3 no dado - 2 = 1 total → NÃO é falha crítica
    const nonCrit1 = rollDice(
      { label: '1d20', kind: 'test', diceCount: 1, diceSides: 20, modifier: -2 },
      () => 2 / 20
    );
    expect(nonCrit1.chosenRoll).toBe(3);
    expect(nonCrit1.total).toBe(1);
    expect(nonCrit1.isCriticalHit).toBe(false);
    expect(nonCrit1.isCriticalMiss).toBe(false);

    // 20 natural no dado - 3 = 17 total → É sucesso crítico
    const nat20WithNegMod = rollDice(
      { label: '1d20', kind: 'test', diceCount: 1, diceSides: 20, modifier: -3 },
      () => 19 / 20
    );
    expect(nat20WithNegMod.chosenRoll).toBe(20);
    expect(nat20WithNegMod.total).toBe(17);
    expect(nat20WithNegMod.isCriticalHit).toBe(true);
    expect(nat20WithNegMod.isCriticalMiss).toBe(false);

    // 1 natural no dado + 4 = 5 total → É falha crítica
    const nat1WithPosMod = rollDice(
      { label: '1d20', kind: 'test', diceCount: 1, diceSides: 20, modifier: 4 },
      () => 0
    );
    expect(nat1WithPosMod.chosenRoll).toBe(1);
    expect(nat1WithPosMod.total).toBe(5);
    expect(nat1WithPosMod.isCriticalHit).toBe(false);
    expect(nat1WithPosMod.isCriticalMiss).toBe(true);
  });

  it('rola dano de arma considerando o valor do dado de ataque para Ampliar e dobra dados no crítico', () => {
    const seq = (values: number[]) => {
      let i = 0;
      return () => values[i++ % values.length]!;
    };

    // Ataque preserva metadados da arma para rolagem de dano subsequente
    const attack = rollDice(
      {
        label: 'Ataque: Espada Longa',
        kind: 'attack',
        modifier: 2,
        amplifyThreshold: 15,
        damageDiceFormula: '1d8+3',
        damageType: 'Cortante',
        amplifyDamageFormula: '1d6',
      },
      () => 15 / 20 // rola 16 no d20 -> ativa Ampliar 15+
    );
    expect(attack.naturalD20).toBe(16);
    expect(attack.triggeredAmplify).toBe(true);
    expect(attack.damageDiceFormula).toBe('1d8+3');
    expect(attack.damageType).toBe('Cortante');
    expect(attack.amplifyDamageFormula).toBe('1d6');

    // Dano com attackRollValue 16 (>= 15) → inclui 1d6 de Ampliar automaticamente!
    // 1d8 rola 5 (0.5*8=4->5), 1d6 rola 4 (0.5*6=3->4), mod +3 → total 12
    const amplifiedDamage = rollDice(
      {
        label: 'Dano: Espada Longa (Cortante)',
        kind: 'damage',
        modifier: 0,
        damageDiceFormula: '1d8+3',
        damageType: 'Cortante',
        amplifyThreshold: 15,
        amplifyDamageFormula: '1d6',
        attackRollValue: 16,
      },
      seq([0.5, 0.5])
    );
    expect(amplifiedDamage.triggeredAmplify).toBe(true);
    expect(amplifiedDamage.diceGroups).toHaveLength(2);
    expect(amplifiedDamage.diceGroups?.[0]).toMatchObject({
      diceCount: 1,
      diceSides: 8,
      rolls: [5],
      subtotal: 5,
    });
    expect(amplifiedDamage.diceGroups?.[1]).toMatchObject({
      label: 'Ampliar 15+',
      diceCount: 1,
      diceSides: 6,
      rolls: [4],
      subtotal: 4,
    });
    expect(amplifiedDamage.modifier).toBe(3);
    expect(amplifiedDamage.total).toBe(12);

    // Dano com attackRollValue 12 (< 15) → NÃO inclui Ampliar
    const normalDamage = rollDice(
      {
        label: 'Dano: Espada Longa (Cortante)',
        kind: 'damage',
        modifier: 0,
        damageDiceFormula: '1d8+3',
        damageType: 'Cortante',
        amplifyThreshold: 15,
        amplifyDamageFormula: '1d6',
        attackRollValue: 12,
      },
      seq([0.5, 0.9])
    );
    expect(normalDamage.triggeredAmplify).toBe(false);
    expect(normalDamage.diceGroups).toHaveLength(1);
    expect(normalDamage.rolls).toEqual([5]);
    expect(normalDamage.total).toBe(8);

    // Crítico (20 natural) com Ampliar 15+: dobra dados da arma (2d8) e de Ampliar (2d6), sem dobrar +3
    const critDamage = rollDice(
      {
        label: 'Dano: Espada Longa (Cortante)',
        kind: 'damage',
        modifier: 0,
        damageDiceFormula: '1d8+3',
        damageType: 'Cortante',
        amplifyThreshold: 15,
        amplifyDamageFormula: '1d6',
        attackRollValue: 20,
        attackNaturalD20: 20,
        isCriticalDamage: true,
      },
      seq([0.5, 0.75, 0.5, 0.9]) // d8: [5, 7], d6: [4, 6] => 12 + 10 + 3 = 25
    );
    expect(critDamage.isCriticalHit).toBe(true);
    expect(critDamage.triggeredAmplify).toBe(true);
    expect(critDamage.diceGroups?.[0]?.rolls).toEqual([5, 7]);
    expect(critDamage.diceGroups?.[1]?.rolls).toEqual([4, 6]);
    expect(critDamage.modifier).toBe(3);
    expect(critDamage.total).toBe(25);

    // Intervenção de Catarse no dano soma normalmente e preserva diceGroups/triggeredAmplify
    const damageWithCatharsis = applyCatharsisToRoll(amplifiedDamage, 'add', () => 0.5);
    expect(damageWithCatharsis.total).toBe(16);
    expect(damageWithCatharsis.triggeredAmplify).toBe(true);
    expect(damageWithCatharsis.diceGroups).toHaveLength(2);
  });

  it('suporta dado extra de vantagem (3d20), dados bônus em testes (Orientação/Mapeamento) e dados extras de dano', () => {
    const seq = (values: number[]) => {
      let i = 0;
      return () => values[i++ % values.length]!;
    };

    // Persistência Élfica: Vantagem com +1 dado extra -> 3d20: [5, 19, 11], escolhe 19 + 3 = 22
    const tripleAdv = rollDice(
      {
        label: 'Intimidação (CAR)',
        kind: 'test',
        modifier: 3,
        advantage: 'advantage',
        extraAdvantageDice: 1,
        appliedEffectLabels: ['Vantagem: Inflar, Persistência Élfica (+1 dado)'],
      },
      seq([4 / 20, 18 / 20, 10 / 20])
    );
    expect(tripleAdv.rolls).toEqual([5, 19, 11]);
    expect(tripleAdv.chosenRoll).toBe(19);
    expect(tripleAdv.total).toBe(22);
    expect(tripleAdv.appliedEffectLabels).toEqual([
      'Vantagem: Inflar, Persistência Élfica (+1 dado)',
    ]);

    // Orientação (+1d4) + Mapeamento (+10): d20=12, mod=+2, 1d4=3, +10 => total 27 (não é crítico)
    const withBonusDice = rollDice(
      {
        label: 'Natureza (INT)',
        kind: 'test',
        modifier: 2,
        advantage: 'normal',
        bonusDice: [
          { formula: '1d4', label: 'Orientação' },
          { formula: '+10', label: 'Mapeamento de Brunmul' },
        ],
      },
      seq([11 / 20, 0.5]) // d20=12, d4=3
    );
    expect(withBonusDice.naturalD20).toBe(12);
    expect(withBonusDice.isCriticalHit).toBe(false);
    expect(withBonusDice.bonusDiceRolls).toEqual([
      { label: 'Orientação', formula: '1d4', rolls: [3], subtotal: 3 },
      { label: 'Mapeamento de Brunmul', formula: '+10', rolls: [], subtotal: 10 },
    ]);
    expect(withBonusDice.total).toBe(27);

    // Dano com Arma Elemental (+1d4) em Crítico dobra ambos os dados (2d8 + 2d4 + 3)
    const extraDmgCrit = rollDice(
      {
        label: 'Dano: Espada Longa (Cortante)',
        kind: 'damage',
        modifier: 0,
        damageDiceFormula: '1d8+3',
        extraDamageDice: [{ formula: '1d4', label: 'Arma Elemental' }],
        isCriticalDamage: true,
      },
      seq([0.5, 0.5, 0.5, 0.75]) // 2d8=[5,5]=10, 2d4=[3,4]=7, +3 = 20
    );
    expect(extraDmgCrit.diceGroups).toHaveLength(2);
    expect(extraDmgCrit.diceGroups?.[1]).toMatchObject({
      label: 'Arma Elemental · Crítico 2×',
      diceCount: 2,
      diceSides: 4,
      rolls: [3, 4],
      subtotal: 7,
    });
    expect(extraDmgCrit.total).toBe(20);
  });

  it('gera pool de atributos Convencional respeitando soma mínima +6 (p. 154)', () => {
    const pool = rollAttributePool('rolled');
    expect(pool.modifiers).toHaveLength(6);
    expect(pool.modifiers.reduce((a, b) => a + b, 0)).toBeGreaterThanOrEqual(6);
  });

  it('faz strip/rehydrate preservando todos os cálculos e bloqueia wipe crítico', () => {
    const sheet = buildInitialSheet({
      name: 'Nadja',
      legacyId: 'sanguir',
      heritageId: 'sanguir-superpredador',
      curseId: 'gorgon',
      backgroundId: 'cacador',
      backgroundSkillChoices: ['natureza'],
      classId: 'especialista',
      specialtyId: 'esp-unhas-dentes',
      classProtectionChoices: ['DES', 'CON'],
      attributeMethod: 'fixed',
      baseAttributes: { FOR: 1, DES: 3, CON: 2, INT: 0, SAB: 1, CAR: -1 },
      fixedBonusAttribute: 'CON',
    });

    const stripped = stripSheetForStorage(sheet);
    expect('computed' in stripped).toBe(false);
    expect(stripped.__stripped__).toBe(true);

    const restored = rehydrateSheet(stripped);
    expect(restored.computed).toEqual(sheet.computed);

    // Simula corrupção que zera atributos e perícias ao mesmo tempo
    const corrupted = {
      ...stripped,
      baseAttributes: { FOR: 0, DES: 0, CON: 0, INT: 0, SAB: 0, CAR: 0 },
      originSkillGrants: [],
      classSkillGrants: [],
    };
    expect(() => assertSafeToSave(stripped, corrupted)).toThrow(SheetIntegrityError);
  });
});
