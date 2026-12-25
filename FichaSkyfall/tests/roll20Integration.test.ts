import { describe, expect, it } from 'vitest';
import type {
  AbilityBlock,
  ComputedSheetValues,
  DiceRollResult,
  SkillId,
  SkyfallSheet,
  SpellDefinition,
} from '@/types';
import { CORE_SKILLS } from '@/data/skills';
import {
  buildMirroredInlineRoll,
  buildRoll20VitalsAttributes,
  DEFAULT_ROLL20_VITALS_SETTINGS,
  exportSheetToRoll20Json,
  formatAbilityCardForRoll20,
  formatCharacteristicCardForRoll20,
  formatMirroredRollForRoll20,
  formatNativeRollForRoll20,
  formatSpellCardForRoll20,
  mapSheetToRoll20Official,
} from '@/roll20';

function buildComputedSkills(
  attrs: SkyfallSheet['baseAttributes'],
  proficient: SkillId[],
  experts: SkillId[] = [],
  bonusBySkill: Partial<Record<SkillId, number>> = {}
): ComputedSheetValues['skills'] {
  const result = {} as ComputedSheetValues['skills'];
  for (const sk of CORE_SKILLS) {
    const rank = experts.includes(sk.id)
      ? 'expert'
      : proficient.includes(sk.id)
        ? 'proficient'
        : 'none';
    const attrBonus = attrs[sk.defaultAttribute];
    const profBonus = rank === 'expert' ? 4 : rank === 'proficient' ? 2 : 0;
    const otherBonus = bonusBySkill[sk.id] ?? 0;
    result[sk.id] = {
      defaultAttribute: sk.defaultAttribute,
      rank,
      otherBonus,
      total: attrBonus + profBonus + otherBonus,
      breakdown: [],
    };
  }
  return result;
}

function makeSheetFixture(overrides: Partial<SkyfallSheet> = {}): SkyfallSheet {
  const now = '2026-12-25T15:00:00.000Z';
  const baseAttributes = overrides.baseAttributes ?? {
    FOR: 3,
    DES: 2,
    CON: 2,
    INT: 1,
    SAB: 0,
    CAR: -1,
  };
  const profs = overrides.protectionProficiencies ?? ['FOR', 'CON'];

  return {
    id: 'sheet-r20-1',
    schemaVersion: 1,
    enabledPacks: ['core'],
    createdAt: now,
    updatedAt: now,
    name: 'Kaelen Vane',
    pronouns: 'ele/dele',
    playerName: 'Luiz',
    status: 'complete',
    motivation: 'Recuperar a lâmina quebrada da irmandade.',
    legacyId: 'humani',
    heritageId: 'humani-mortalha',
    backgroundId: 'soldado',
    level: 5,
    classLevels: [
      { characterLevel: 1, classId: 'combatente', hpGainMethod: 'fixed' },
      { characterLevel: 2, classId: 'combatente', hpGainMethod: 'fixed' },
      { characterLevel: 3, classId: 'combatente', hpGainMethod: 'fixed' },
      { characterLevel: 4, classId: 'ocultista', hpGainMethod: 'fixed' },
      { characterLevel: 5, classId: 'ocultista', hpGainMethod: 'fixed' },
    ],
    pathIds: [],
    advancedPathIds: [],
    spellcastingAttribute: 'INT',
    attributeMethod: 'fixed',
    baseAttributes,
    originSkillGrants: ['preparo_fisico'],
    originResistanceGrants: [],
    classSkillGrants: ['intimidacao', 'percepcao'],
    aptitudes: [
      { id: 'apt-1', name: 'Forja', rank: 'proficient', defaultAttribute: 'FOR', bonus: 1 },
      { id: 'apt-2', name: 'Alquimia', rank: 'expert', defaultAttribute: 'INT' },
      { id: 'apt-3', name: 'Cartografia', rank: 'proficient', defaultAttribute: 'INT' },
      { id: 'apt-4', name: 'Navegação', rank: 'proficient', defaultAttribute: 'SAB' },
    ],
    languages: ['Comum', 'Élfico'],
    equipmentProficiencies: ['Armas Simples', 'Armas Marciais', 'Armaduras Leves'],
    protectionProficiencies: profs,
    talentIds: [],
    spellIds: ['missil-arcano'],
    trickIds: [],
    customAbilities: [],
    inventory: [
      {
        instanceId: 'inv-sword',
        name: 'Espada Longa',
        category: 'arma_marcial',
        quantity: 1,
        volume: 2,
        descriptors: ['Versátil', 'Metálica'],
        damage: '1d8',
        damageType: 'Cortante',
        range: '1,5m',
      },
      {
        instanceId: 'inv-armor',
        name: 'Cota de Malha',
        category: 'armadura_pesada',
        quantity: 1,
        volume: 4,
        descriptors: ['Pesada'],
        damageReduction: 3,
      },
      {
        instanceId: 'inv-spare-shield',
        name: 'Escudo Reserva',
        category: 'escudo',
        quantity: 1,
        volume: 2,
        descriptors: [],
        damageReduction: 2,
      },
    ],
    equippedArmorId: 'inv-armor',
    wieldedMainHandId: 'inv-sword',
    wornClothingSlots: {},
    currency: { trocados: 45, pilas: 12, kurmacs: 3 },
    session: {
      currentHp: 28,
      tempHp: 5,
      hitDiceUsed: 1,
      currentEp: 10,
      tempEp: 3,
      catharsis: 2,
      shadowPointsSpent: 3,
      deathSavesFailed: 1,
      shortRestsSinceLong: 0,
      activeConditionIds: [],
    },
    actionHistory: [],
    appliedBonuses: [],
    computed: {
      proficiencyBonus: 3,
      effectiveAttributes: baseAttributes,
      protections: {
        FOR: { total: 16, proficient: true, breakdown: [] },
        DES: { total: 14, proficient: false, breakdown: [] }, // +2 extra além de 10+2=12
        CON: { total: 15, proficient: true, breakdown: [] },
        INT: { total: 11, proficient: false, breakdown: [] },
        SAB: { total: 10, proficient: false, breakdown: [] },
        CAR: { total: 9, proficient: false, breakdown: [] },
      },
      maxHp: 42,
      hpBreakdown: [],
      hitDiceByClass: {
        combatente: { count: 3, die: 10 },
        especialista: { count: 0, die: 8 },
        ocultista: { count: 2, die: 6 },
      },
      totalHitDice: 5,
      maxEp: 15,
      epBreakdown: [],
      maxModificationEp: 3,
      physicalDamageReduction: 4, // 3 da armadura + 1 RD passiva
      rdBreakdown: [],
      armorArcanePenaltyEp: 1,
      resistances: ['Ígneo'],
      immunities: [],
      vulnerabilities: [],
      initiative: 2,
      size: 'Médio',
      baseDisplacement: 9,
      effectiveDisplacement: 9,
      specialMovements: { escalada: 4.5 },
      usedVolume: 8,
      maxVolume: 27, // base FOR +3 = 16 + 9 = 25 -> volumeextra = 2
      isOverloaded: false,
      isAboveHardVolumeLimit: false,
      usedArcaneFragments: 1,
      arcaneFragmentLimit: 5,
      isOverFragmentLimit: false,
      intBonusChoicesAllowed: 1,
      skills: buildComputedSkills(
        baseAttributes,
        ['preparo_fisico', 'intimidacao'],
        ['percepcao'],
        { preparo_fisico: 2 }
      ),
      spellAttackBonus: 4,
      attacks: [
        {
          itemInstanceId: 'inv-sword',
          name: 'Espada Longa',
          attackBonus: 6,
          attackAttribute: 'FOR',
          isProficient: true,
          damageFormula: '1d8+3',
          damageType: 'Cortante',
          range: '1,5m',
          descriptors: ['Versátil'],
          amplifyNote: 'Ampliar 15+: +1d6',
          amplifyThreshold: 15,
          amplifyBonusDice: '1d6',
        },
      ],
      classLevelsMap: { combatente: 3, especialista: 0, ocultista: 2 },
      shadowHealingStatus: 'halved',
    },
    ...overrides,
  };
}

describe('Roll20 Roll Formatter (Modo Espelho e Templates Oficiais CapyCat)', () => {
  it('formata um ataque espelhado da bandeja no template oficial atkdmg', () => {
    const attackRoll: DiceRollResult = {
      id: 'roll-1',
      timestamp: '2026-12-25T15:00:00.000Z',
      label: 'Espada Longa',
      kind: 'attack',
      diceCount: 1,
      diceSides: 20,
      rolls: [18, 9],
      chosenRoll: 18,
      modifier: 6,
      bonusDiceRolls: [
        { label: 'Orientação', formula: '1d4', rolls: [3], subtotal: 3 },
      ],
      appliedEffectLabels: ['Orientação (+1d4)'],
      catharsisInterventions: [],
      total: 27,
      naturalD20: 18,
      isCriticalHit: false,
      isCriticalMiss: false,
      triggeredAmplify: true,
      amplifyThreshold: 15,
      amplifyDamageFormula: '1d6',
      advantage: 'advantage',
    };

    const cmd = formatMirroredRollForRoll20(attackRoll, {
      characterName: 'Kaelen Vane',
      range: '1,5m',
    });

    expect(cmd).toContain('&{template:atkdmg}');
    expect(cmd).toContain('{{character_name=Kaelen Vane}}');
    expect(cmd).toContain('{{rname=Espada Longa}}');
    expect(cmd).toContain('{{mod=+6}}');
    expect(cmd).toContain('{{attack=1}}');
    expect(cmd).toContain('{{range=1,5m}}');
    expect(cmd).toContain('{{r1=[[18[Vant:18,9] + 3[Orientação:3] + 6[MOD]]]}}');
    expect(cmd).toContain('Ampliar 15+ ativado (+1d6)');
    expect(cmd).toContain('Efeitos: Orientação (+1d4)');
    expect(cmd).toContain('{{globaldamage=[[0]]}}');
  });

  it('formata dano espelhado com múltiplos grupos de dados no template atkdmg', () => {
    const damageRoll: DiceRollResult = {
      id: 'roll-2',
      timestamp: '2026-12-25T15:00:00.000Z',
      label: 'Dano — Espada Longa',
      kind: 'damage',
      rolls: [7, 5],
      diceGroups: [
        { label: 'Base', diceCount: 1, diceSides: 8, rolls: [7], subtotal: 7 },
        { label: 'Ampliar', diceCount: 1, diceSides: 6, rolls: [5], subtotal: 5 },
      ],
      chosenRoll: 12,
      modifier: 3,
      catharsisInterventions: [{ dieRoll: 4, mode: 'add' }],
      total: 19,
      isCriticalHit: false,
      isCriticalMiss: false,
      triggeredAmplify: true,
      damageType: 'Cortante',
      advantage: 'normal',
    };

    const cmd = formatMirroredRollForRoll20(damageRoll, {
      characterName: 'Kaelen Vane',
      isCriticalDamage: true,
    });

    expect(cmd).toContain('&{template:atkdmg}');
    expect(cmd).toContain('{{damage=1}}');
    expect(cmd).toContain('{{dmg1flag=1}}');
    expect(cmd).toContain(
      '{{dmg1=[[7[Base 1d8:7] + 5[Ampliar 1d6:5] + 3[MOD] + 4[Catarse]]]}}'
    );
    expect(cmd).toContain('{{dmg1type=Cortante (Crítico)}}');
    expect(cmd).toContain('Catarse (+4)');
  });

  it('formata teste de perícia espelhado no template oficial skillroll e suporta sussurro e fallback default', () => {
    const skillRoll: DiceRollResult = {
      id: 'roll-3',
      timestamp: '2026-12-25T15:00:00.000Z',
      label: 'Percepção (SAB)',
      kind: 'test',
      diceCount: 1,
      diceSides: 20,
      rolls: [20],
      chosenRoll: 20,
      modifier: 4,
      catharsisInterventions: [],
      total: 24,
      naturalD20: 20,
      isCriticalHit: true,
      isCriticalMiss: false,
      triggeredAmplify: false,
      advantage: 'normal',
    };

    const official = formatMirroredRollForRoll20(
      skillRoll,
      { characterName: 'Kaelen Vane' },
      { whisper: true, useOfficialTemplate: true }
    );
    expect(official.startsWith('/w gm &{template:skillroll}')).toBe(true);
    expect(official).toContain('{{character=Kaelen Vane}}');
    expect(official).toContain('{{pericia=Percepção (SAB)}}');
    expect(official).toContain('{{rolagem=[[20[NAT 20 d20:20] + 4[MOD]]]}}');
    expect(official).toContain('Crítico Natural (20)');

    const fallback = formatMirroredRollForRoll20(
      skillRoll,
      { characterName: 'Kaelen Vane' },
      { useOfficialTemplate: false }
    );
    expect(fallback).toContain('&{template:default}');
    expect(fallback).toContain('{{name=Kaelen Vane — Percepção (SAB)}}');
  });

  it('formata habilidade e magia no template oficial actspell preservando typo oficial modcheckeigth no slot 8', () => {
    const mods = Array.from({ length: 8 }, (_, idx) => ({
      costLabel: `+${idx + 1} PE`,
      kind: 'ADICIONA' as const,
      text: `Modificação ${idx + 1}`,
    }));

    const ability: AbilityBlock = {
      id: 'ab-1',
      name: 'Golpe Estilhaçante',
      execution: 'acao',
      epCost: 2,
      descriptors: ['Arma', 'Impacto'],
      range: '1,5m',
      target: '1 criatura',
      duration: 'Instantânea',
      effect: 'Causa +1d8 de dano contundente.',
      summary: 'Golpe pesado.',
      modifications: mods,
    };

    const cmd = formatAbilityCardForRoll20('Kaelen Vane', ability);
    expect(cmd).toContain('&{template:actspell}');
    expect(cmd).toContain('{{tipoacao=Acao}}');
    expect(cmd).toContain('{{nameaction=Golpe Estilhaçante}}');
    expect(cmd).toContain('{{custoacao=2PE}}');
    expect(cmd).toContain('{{modificacoes=1}}');
    expect(cmd).toContain('{{modcheckone=[[1]]}}');
    expect(cmd).toContain('{{modcheckeigth=[[1]]}}');
    expect(cmd).toContain('{{customodeigth=+8 PE}}');
    expect(cmd).toContain('{{descriptioneigth=Modificação 8}}');

    const spell: SpellDefinition = {
      id: 'sp-1',
      name: 'Chama Efêmera',
      layer: 'superficial',
      type: 'ofensivo',
      packId: 'core',
      epCost: 1,
      execution: 'acao',
      range: '18m',
      duration: 'Instantânea',
      components: 'V, G',
      descriptors: ['Ígneo'],
      description: 'Lança uma labareda em linha reta.',
    };

    const spellCmd = formatSpellCardForRoll20('Kaelen Vane', spell);
    expect(spellCmd).toContain('&{template:actspell}');
    expect(spellCmd).toContain('{{component_actions=V, G}}');
    expect(spellCmd).toContain('{{descritores_actions=SUPERFICIAL, Ígneo}}');
  });

  it('suporta modo nativo 3D (padrão) com ataque, dano crítico/ampliar, tracker de iniciativa e template characteristic', () => {
    const initCmd = formatNativeRollForRoll20(
      {
        label: 'Iniciativa',
        kind: 'test',
        modifier: 3,
        advantage: 'advantage',
        extraAdvantageDice: 1,
      },
      { characterName: 'Kaelen Vane', isInitiative: true },
      { sendToTracker: true }
    );
    expect(initCmd).toContain('3d20kh1cs>20 + 3[MOD] &{tracker}');

    const atkCmd = formatNativeRollForRoll20(
      {
        label: 'Espada Longa',
        kind: 'attack',
        modifier: 6,
        amplifyThreshold: 15,
        amplifyDamageFormula: '1d6',
      },
      { characterName: 'Kaelen Vane', range: '1,5m' }
    );
    expect(atkCmd).toContain('&{template:atkdmg}');
    expect(atkCmd).toContain('{{r1=[[1d20cs>20 + 6[MOD]]]}}');
    expect(atkCmd).toContain('Ampliar 15+: +1d6');

    const critDmgCmd = formatNativeRollForRoll20(
      {
        label: 'Dano: Espada Longa',
        kind: 'damage',
        modifier: 0,
        damageDiceFormula: '1d8+3',
        damageType: 'Cortante',
        isCriticalDamage: true,
        includeAmplifyDamage: true,
        amplifyDamageFormula: '1d6',
      },
      { characterName: 'Kaelen Vane' }
    );
    expect(critDmgCmd).toContain('{{dmg1=[[2d8+3 + 2d6[Ampliar]]]}}');
    expect(critDmgCmd).toContain('{{dmg1type=Cortante (Crítico) (Ampliar)}}');

    const charCmd = formatCharacteristicCardForRoll20(
      'Kaelen Vane',
      'Melancolia',
      'Quando falha em proteger um aliado.'
    );
    expect(charCmd).toContain('&{template:characteristic}');
    expect(charCmd).toContain('{{name=Melancolia}}');
  });

  it('constrói inline roll válido para modificador negativo sem sinal duplicado', () => {
    const roll: DiceRollResult = {
      id: 'r-neg',
      timestamp: '2026-12-25T15:00:00.000Z',
      label: 'Carisma',
      kind: 'test',
      diceCount: 1,
      diceSides: 20,
      rolls: [11],
      chosenRoll: 11,
      modifier: -2,
      catharsisInterventions: [{ dieRoll: 3, mode: 'subtract' }],
      total: 6,
      isCriticalHit: false,
      isCriticalMiss: false,
      triggeredAmplify: false,
      advantage: 'normal',
    };

    expect(buildMirroredInlineRoll(roll)).toBe(
      '[[11[d20:11] - 2[MOD] - 3[Catarse]]]'
    );
  });
});

describe('Roll20 Vitals Sync (3 Barras: PV+Temp, PE+Temp e Pontos de Sombra)', () => {
  const sampleVitals = {
    currentHp: 10,
    maxHp: 10,
    tempHp: 2,
    currentEp: 10,
    maxEp: 10,
    tempEp: 2,
    shadowPointsSpent: 3,
  };

  it('soma temporários no atual (ex.: 12/10) nas Barras 1 e 2 e popula pontos_de_sombra restantes (2/5 após 3 gastos) na Barra 3 + checkboxes', () => {
    const attrs = buildRoll20VitalsAttributes(
      sampleVitals,
      DEFAULT_ROLL20_VITALS_SETTINGS
    );
    const byName = new Map(attrs.map((a) => [a.name, a]));

    // Barra 1: PV + PV Temporário (12/10)
    expect(byName.get('pvatuais')).toEqual({ name: 'pvatuais', current: '12', max: '10' });
    expect(byName.get('pontosdevida')?.current).toBe('10');
    expect(byName.get('pvtemporario')?.current).toBe('2');

    // Barra 2: PE + PE Temporário (12/10)
    expect(byName.get('character_enfase_atual')).toEqual({
      name: 'character_enfase_atual',
      current: '12',
      max: '10',
    });
    expect(byName.get('character_enfase_final')?.current).toBe('10');
    expect(byName.get('character_enfase_temporaria')).toEqual({
      name: 'character_enfase_temporaria',
      current: '2',
      max: '2',
    });

    // Barra 3: Pontos de Sombra restantes (5 - 3 = 2/5) + checkboxes oficiais (3 gastos marcados)
    expect(byName.get('pontos_de_sombra')).toEqual({
      name: 'pontos_de_sombra',
      current: '2',
      max: '5',
    });
    expect(byName.get('shadowcheck_um')?.current).toBe('on');
    expect(byName.get('shadowcheck_dois')?.current).toBe('on');
    expect(byName.get('shadowcheck_tres')?.current).toBe('on');
    expect(byName.get('shadowcheck_quatro')?.current).toBe('0');
    expect(byName.get('shadowcheck_cinco')?.current).toBe('0');
  });

  it('inicia ficha nova (0 gastos) com 5/5 pontos_de_sombra e todos os checkboxes desmarcados', () => {
    const attrs = buildRoll20VitalsAttributes(
      { ...sampleVitals, shadowPointsSpent: 0 },
      DEFAULT_ROLL20_VITALS_SETTINGS
    );
    const byName = new Map(attrs.map((a) => [a.name, a]));

    expect(byName.get('pontos_de_sombra')).toEqual({
      name: 'pontos_de_sombra',
      current: '5',
      max: '5',
    });
    expect(byName.get('shadowcheck_um')?.current).toBe('0');
    expect(byName.get('shadowcheck_dois')?.current).toBe('0');
    expect(byName.get('shadowcheck_tres')?.current).toBe('0');
    expect(byName.get('shadowcheck_quatro')?.current).toBe('0');
    expect(byName.get('shadowcheck_cinco')?.current).toBe('0');
  });

  it('respeita toggles individuais sem somar temporários quando syncTempHp/syncTempEp estão desligados', () => {
    const attrs = buildRoll20VitalsAttributes(sampleVitals, {
      syncHp: true,
      syncTempHp: false,
      syncEp: true,
      syncTempEp: false,
      syncShadow: false,
      bidirectional: false,
    });
    const byName = new Map(attrs.map((a) => [a.name, a]));

    expect(byName.get('pvatuais')).toEqual({ name: 'pvatuais', current: '10', max: '10' });
    expect(byName.has('pvtemporario')).toBe(false);
    expect(byName.get('character_enfase_atual')).toEqual({
      name: 'character_enfase_atual',
      current: '10',
      max: '10',
    });
    expect(byName.has('character_enfase_temporaria')).toBe(false);
    expect(byName.has('pontos_de_sombra')).toBe(false);
    expect(byName.has('shadowcheck_um')).toBe(false);
  });
});

describe('Roll20 Sheet Mapper (Mapeamento Completo SkyfallSheet → skyfallofficial)', () => {
  it('mapeia cabeçalho, multiclasse, atributos, perícias (preparofisico), aptidões (apidao*), vitais e seções repetitivas', () => {
    const sheet = makeSheetFixture();
    const mapped = mapSheetToRoll20Official(sheet);
    const byName = new Map(mapped.attributes.map((a) => [a.name, a]));

    expect(mapped.targetSheet).toBe('skyfallofficial');
    expect(mapped.characterName).toBe('Kaelen Vane');

    // Typos preservados da ficha oficial CapyCat
    expect(byName.get('character_pronoum')?.current).toBe('ele/dele');
    expect(byName.get('preparofisico_proficiency')?.current).toBe('1');
    expect(byName.get('mod_preparofisico')?.current).toBe('2');
    expect(byName.get('percepcao_especialization')?.current).toBe('1');
    expect(byName.get('apidaoum_selectbox')?.current).toBe('Forja');
    expect(byName.get('aptidaodois_especialization')?.current).toBe('1');

    // Multiclasse
    expect(byName.get('character_class')?.current).toBe('Combatente');
    expect(byName.get('character_level')?.current).toBe('3');
    expect(byName.get('character_second_class')?.current).toBe('Ocultista');
    expect(byName.get('character_second_level')?.current).toBe('2');

    // Volume extra compensando fórmula base do worker (16 + 3*3 = 25, max = 27 -> extra = 2)
    expect(byName.get('volumelimite')?.current).toBe('25');
    expect(byName.get('volumeextra')?.current).toBe('2');

    // Moedas
    expect(byName.get('trocado')?.current).toBe('45');
    expect(byName.get('pila')?.current).toBe('12');
    expect(byName.get('kilo')?.current).toBe('3');

    // Ataques pré-computados com rollbase pronto para clique imediato
    expect(mapped.repeating.attacks).toHaveLength(1);
    expect(mapped.repeating.attacks[0]?.atkname).toBe('Espada Longa');
    expect(mapped.repeating.attacks[0]?.atkbonus).toBe('+6');
    expect(mapped.repeating.attacks[0]?.rollbase).toContain('&{template:atkdmg}');

    // Equipamentos: apenas armadura equipada carrega RD, mais item virtual de RD passiva (+1)
    const armorRow = mapped.repeating.equipment.find(
      (e) => e.nomeequipamento === 'Cota de Malha'
    );
    const spareShieldRow = mapped.repeating.equipment.find(
      (e) => e.nomeequipamento === 'Escudo Reserva'
    );
    const passiveRdRow = mapped.repeating.equipment.find((e) =>
      e.nomeequipamento?.includes('RD Passiva')
    );
    expect(armorRow?.reducaoequipamento).toBe('3');
    expect(spareShieldRow?.reducaoequipamento).toBe('0');
    expect(passiveRdRow?.reducaoequipamento).toBe('1');

    // Overflow de aptidões (>3) e bônus extra de proteção (DES 14 vs 12) registrados em warnings + characteristics
    expect(mapped.warnings.length).toBeGreaterThanOrEqual(2);
    expect(
      mapped.repeating.characteristics.some(
        (c) => c.nomecharacteristics === 'Aptidões Adicionais'
      )
    ).toBe(true);
    expect(
      mapped.repeating.characteristics.some(
        (c) => c.nomecharacteristics === 'Bônus Extras de Proteção'
      )
    ).toBe(true);

    // Exportação JSON válida
    const json = exportSheetToRoll20Json(sheet);
    const parsed = JSON.parse(json) as { characterName: string; targetSheet: string };
    expect(parsed.characterName).toBe('Kaelen Vane');
    expect(parsed.targetSheet).toBe('skyfallofficial');
  });
});
