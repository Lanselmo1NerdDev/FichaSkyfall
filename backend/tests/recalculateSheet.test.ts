import { describe, expect, it } from 'vitest';
import { buildInitialSheet, recalculateSheet } from '@/engine';

function makeBaseCombatente() {
  return buildInitialSheet(
    {
      name: 'Valheim',
      legacyId: 'anuro',
      heritageId: 'anuro-ranin',
      curseId: 'aetherideo',
      backgroundId: 'militar',
      backgroundSkillChoices: ['preparo_fisico'], // duplica Anfíbio (Anuro) → Expert!
      classId: 'combatente',
      fightingStyleId: 'estilo-escudo',
      classProtectionChoices: ['FOR'],
      classSkillChoices: ['intimidacao', 'percepcao'],
      attributeMethod: 'fixed',
      baseAttributes: { FOR: 3, DES: 1, CON: 2, INT: 2, SAB: 0, CAR: -1 },
      fixedBonusAttribute: 'INT',
      initialInventory: [
        {
          instanceId: 'armor-1',
          catalogId: 'cota-malha',
          name: 'Cota de Malha',
          category: 'armadura_pesada',
          quantity: 1,
          volume: 3,
          damageReduction: 3,
          descriptors: ['BARULHENTA'],
        },
        {
          instanceId: 'shield-1',
          catalogId: 'escudo-pesado',
          name: 'Escudo Pesado',
          category: 'escudo',
          quantity: 1,
          volume: 3,
          damageReduction: 2,
          descriptors: ['CONTUNDENTE', 'PESADO'],
        },
        {
          instanceId: 'sword-1',
          catalogId: 'espada-longa',
          name: 'Espada Longa',
          category: 'arma_marcial',
          quantity: 1,
          volume: 2,
          damage: '1d8',
          damageType: 'Cortante',
          hands: 1,
          descriptors: ['CORTANTE', 'VERSÁTIL (1D10)'],
        },
      ],
    },
    'sheet-test-1'
  );
}

describe('Motor de Regras Determinístico (recalculateSheet)', () => {
  it('calcula 6 Proteções, PV com Aetherídeo (+3 +1/nv), PE e bônus de INT corretamente', () => {
    let sheet = makeBaseCombatente();
    sheet = recalculateSheet({
      ...sheet,
      equippedArmorId: 'armor-1',
      equippedShieldId: 'shield-1',
      wieldedMainHandId: 'sword-1',
    });

    // Nível 1 -> proficiência +2
    expect(sheet.computed.proficiencyBonus).toBe(2);

    // PV = 10 (Combatente) + 2 (CON) + 3 (Aetherídeo base) + 1 (Aetherídeo nv.1) = 16
    expect(sheet.computed.maxHp).toBe(16);

    // PE = 3 × 1 = 3
    expect(sheet.computed.maxEp).toBe(3);

    // RD = 3 (Cota de Malha) + 2 (Escudo Pesado) = 5
    expect(sheet.computed.physicalDamageReduction).toBe(5);
    expect(sheet.computed.armorArcanePenaltyEp).toBe(5);

    // Proteções físicas somam +2 do Estilo Combate com Escudo (RD do escudo = 2)
    // FOR: 10 + 3 + 2 (prof) + 2 (escudo) = 17
    expect(sheet.computed.protections.FOR.total).toBe(17);
    // DES: 10 + 1 + 0 + 2 (escudo) = 13
    expect(sheet.computed.protections.DES.total).toBe(13);
    // CON: 10 + 2 + 2 (prof) + 2 (escudo) = 16
    expect(sheet.computed.protections.CON.total).toBe(16);
    // INT: 10 + 2 = 12 (não recebe bônus de escudo físico)
    expect(sheet.computed.protections.INT.total).toBe(12);

    // INT +2 → 1 escolha extra de Truque/Perícia
    expect(sheet.computed.intBonusChoicesAllowed).toBe(1);

    // Limite de Fragmentação Arcana = CAR (-1) + 2×prof (4) = 3
    expect(sheet.computed.arcaneFragmentLimit).toBe(3);

    // Ataque de Espada Longa: FOR (+3) + Prof (+2) = +5; dano 1d8+3; Ampliar 15+ (+1d6)
    expect(sheet.computed.attacks[0]?.attackBonus).toBe(5);
    expect(sheet.computed.attacks[0]?.damageFormula).toBe('1d8+3');
    expect(sheet.computed.attacks[0]?.amplifyNote).toBe('Ampliar 15+ (+1d6)');
    expect(sheet.computed.attacks[0]?.amplifyThreshold).toBe(15);
    expect(sheet.computed.attacks[0]?.amplifyBonusDice).toBe('1d6');
  });

  it('promove perícia duplicada na criação (Legado + Antecedente) para Expert (p. 111)', () => {
    const sheet = makeBaseCombatente();
    // Anuro (Anfíbio) + Militar deram Preparo Físico → Expert (+4 no nv.1) + FOR (+3) = +7
    expect(sheet.computed.skills.preparo_fisico.rank).toBe('expert');
    expect(sheet.computed.skills.preparo_fisico.total).toBe(7);
  });

  it('promove resistência duplicada na criação para Imunidade (p. 111)', () => {
    const base = makeBaseCombatente();
    // Anuro Ranin já concede resistência a Venenoso; somando outra resistência de origem → Imunidade!
    const sheet = recalculateSheet({
      ...base,
      originResistanceGrants: ['Venenoso'],
    });
    expect(sheet.computed.immunities).toContain('Venenoso');
    expect(sheet.computed.resistances).not.toContain('Venenoso');
  });

  it('aplica sobrecarga de Volume (Tabela 3-1) reduzindo deslocamento pela metade', () => {
    const base = makeBaseCombatente();
    // FOR +3 → Limite de Volume = 16 + 3×3 = 25
    expect(base.computed.maxVolume).toBe(25);
    expect(base.computed.isOverloaded).toBe(false);
    expect(base.computed.effectiveDisplacement).toBe(9);

    const overloaded = recalculateSheet({
      ...base,
      inventory: [
        ...base.inventory,
        {
          instanceId: 'heavy-crate',
          name: 'Baú de Ferro',
          category: 'item_geral',
          quantity: 1,
          volume: 20,
          descriptors: [],
        },
      ],
    });
    expect(overloaded.computed.usedVolume).toBe(28);
    expect(overloaded.computed.isOverloaded).toBe(true);
    expect(overloaded.computed.effectiveDisplacement).toBe(4.5);
  });

  it('não aplica RD de armadura se a personagem não for proficiente e mantém penalidade arcana', () => {
    const ocultista = buildInitialSheet({
      name: 'Bazoleth',
      legacyId: 'elfe',
      heritageId: 'elfe-verao',
      backgroundId: 'erudito',
      backgroundSkillChoices: ['arcanismo', 'cultura'],
      classId: 'ocultista',
      occultistTradition: 'inata',
      spellcastingAttribute: 'INT',
      classProtectionChoices: ['SAB'],
      attributeMethod: 'fixed',
      baseAttributes: { FOR: -1, DES: 1, CON: 1, INT: 3, SAB: 2, CAR: 0 },
      fixedBonusAttribute: 'CON',
      initialInventory: [
        {
          instanceId: 'plate',
          catalogId: 'armadura-placas',
          name: 'Armadura de Placas',
          category: 'armadura_pesada',
          quantity: 1,
          volume: 9,
          damageReduction: 5,
          descriptors: ['BARULHENTA'],
        },
      ],
    });

    const wearingPlate = recalculateSheet({
      ...ocultista,
      equippedArmorId: 'plate',
    });

    expect(wearingPlate.computed.physicalDamageReduction).toBe(0);
    expect(wearingPlate.computed.armorArcanePenaltyEp).toBe(5);
    // Tradição Inata aumenta limite de PE em modificações em +1 (prof 2 + 1 = 3)
    expect(wearingPlate.computed.maxModificationEp).toBe(3);
  });

  it('é idempotente e preserva overrides manuais pós-wizard', () => {
    const base = makeBaseCombatente();
    const withOverrides = recalculateSheet({
      ...base,
      manualOverrides: {
        bonusHp: 5,
        bonusProtection: { DES: 2 },
      },
    });
    const secondPass = recalculateSheet(withOverrides);

    expect(secondPass.computed.maxHp).toBe(base.computed.maxHp + 5);
    expect(secondPass.computed.protections.DES.total).toBe(
      base.computed.protections.DES.total + 2
    );
    expect(secondPass.computed).toEqual(withOverrides.computed);
  });

  it('controla estado de cura mágica conforme Pontos de Sombra gastos (p. 24)', () => {
    const base = makeBaseCombatente();
    expect(base.computed.shadowHealingStatus).toBe('normal');

    const s3 = recalculateSheet({
      ...base,
      session: { ...base.session, shadowPointsSpent: 3 },
    });
    expect(s3.computed.shadowHealingStatus).toBe('halved');

    const s5 = recalculateSheet({
      ...base,
      session: { ...base.session, shadowPointsSpent: 5 },
    });
    expect(s5.computed.shadowHealingStatus).toBe('blocked');
  });

  it('aplica e reverte efeitos ativos temporários (deslocamento +3m, multiplicador, proteções mínimas e bônus customizados)', () => {
    const base = makeBaseCombatente();
    expect(base.computed.effectiveDisplacement).toBe(9);
    const baseDesProt = base.computed.protections.DES.total;
    const baseIntProt = base.computed.protections.INT.total;
    const baseAtk = base.computed.attacks[0]!.attackBonus;

    // 1. Ativa "Sempre em Fuga" (+3 m deslocamento) + "Escudo Arcano" (+2 todas as proteções) + "Força dos Cardumes" (+1 DES, +2 Ataque)
    const withEffects = recalculateSheet({
      ...base,
      session: {
        ...base.session,
        activeEffects: [
          {
            id: 'fx-fuga',
            sourceId: 'bg-sempre-em-fuga',
            sourceKind: 'ability',
            name: 'Sempre em Fuga',
            duration: 'Até o fim do turno',
            epCostPaid: 1,
            bonuses: [
              { target: { type: 'Displacement' }, modifier: { type: 'Fixed', value: 3 } },
            ],
            activatedAt: '2026-12-14T22:00:00.000Z',
          },
          {
            id: 'fx-escudo',
            sourceId: 'escudo-arcano',
            sourceKind: 'spell',
            name: 'Escudo Arcano',
            epCostPaid: 1,
            bonuses: [
              { target: { type: 'AllProtections' }, modifier: { type: 'Fixed', value: 2 } },
            ],
            activatedAt: '2026-12-14T22:00:00.000Z',
          },
          {
            id: 'fx-cardumes',
            sourceId: 'gorgon-forca-cardumes',
            sourceKind: 'talent',
            name: 'Força dos Cardumes',
            bonuses: [
              { target: { type: 'Protection', attribute: 'DES' }, modifier: { type: 'Fixed', value: 1 } },
              { target: { type: 'WeaponAttack' }, modifier: { type: 'Fixed', value: 2 } },
            ],
            activatedAt: '2026-12-14T22:00:00.000Z',
          },
        ],
      },
    });

    expect(withEffects.computed.baseDisplacement).toBe(12);
    expect(withEffects.computed.effectiveDisplacement).toBe(12);
    expect(withEffects.computed.displacementBreakdown).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ label: 'Sempre em Fuga', value: 3 }),
      ])
    );
    expect(withEffects.computed.protections.DES.total).toBe(baseDesProt + 3);
    expect(withEffects.computed.protections.INT.total).toBe(baseIntProt + 2);
    expect(withEffects.computed.protections.INT.breakdown).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ label: 'Escudo Arcano', value: 2 }),
      ])
    );
    expect(withEffects.computed.attacks[0]?.attackBonus).toBe(baseAtk + 2);

    // 2. Velocidade de Enoch (×2 deslocamento + +2 prot físicas) + Pele-Casca (mín. 16 físicas) + Aspecto Aracnoide (escalada)
    const withSpellMods = recalculateSheet({
      ...base,
      session: {
        ...base.session,
        activeEffects: [
          {
            id: 'fx-enoch',
            sourceId: 'velocidade-de-enoch',
            sourceKind: 'spell',
            name: 'Velocidade de Enoch',
            bonuses: [
              { target: { type: 'PhysicalProtections' }, modifier: { type: 'Fixed', value: 2 } },
            ],
            displacementMultiplier: 2,
            activatedAt: '2026-12-14T22:00:00.000Z',
          },
          {
            id: 'fx-casca',
            sourceId: 'pele-casca',
            sourceKind: 'spell',
            name: 'Pele-Casca',
            bonuses: [],
            minPhysicalProtection: 16,
            activatedAt: '2026-12-14T22:00:00.000Z',
          },
          {
            id: 'fx-aracnoide',
            sourceId: 'aspecto-aracnoide',
            sourceKind: 'spell',
            name: 'Aspecto Aracnoide',
            bonuses: [],
            specialMovements: [{ kind: 'escalada', matchTerrestrial: true }],
            activatedAt: '2026-12-14T22:00:00.000Z',
          },
        ],
      },
    });

    expect(withSpellMods.computed.effectiveDisplacement).toBe(18);
    expect(withSpellMods.computed.specialMovements.escalada).toBe(18);
    // DES base era 11 + 2 (Enoch) = 13 → Pele-Casca eleva para 16
    expect(withSpellMods.computed.protections.DES.total).toBe(16);

    // 3. Desativar todos os efeitos restaura exatamente os valores originais
    const reverted = recalculateSheet({
      ...withEffects,
      session: {
        ...withEffects.session,
        activeEffects: [],
      },
    });
    expect(reverted.computed.effectiveDisplacement).toBe(9);
    expect(reverted.computed.protections.DES.total).toBe(baseDesProt);
    expect(reverted.computed.protections.INT.total).toBe(baseIntProt);
    expect(reverted.computed.attacks[0]?.attackBonus).toBe(baseAtk);
  });

  it('aplica alcance corpo a corpo (+1,5 m Inflar), dados extras de dano e atributo de conjuração em armas', () => {
    const base = makeBaseCombatente();
    const withCombatEffects = recalculateSheet({
      ...base,
      spellcastingAttribute: 'INT',
      session: {
        ...base.session,
        activeEffects: [
          {
            id: 'fx-inflar',
            sourceId: 'anuro-bufonin-inflar',
            sourceKind: 'ability',
            name: 'Inflar',
            bonuses: [],
            meleeReachBonus: 1.5,
            activatedAt: '2026-12-15T00:00:00.000Z',
          },
          {
            id: 'fx-arma-elem',
            sourceId: 'arma-elemental',
            sourceKind: 'spell',
            name: 'Arma Elemental',
            bonuses: [],
            bonusDamageDice: [{ formula: '1d4', damageType: 'Ígneo' }],
            activatedAt: '2026-12-15T00:00:00.000Z',
          },
          {
            id: 'fx-cadencia',
            sourceId: 'ocultista-cadencia-magica',
            sourceKind: 'talent',
            name: 'Cadência Mágica de Combate',
            bonuses: [],
            useSpellcastingAttrForWeapons: true,
            activatedAt: '2026-12-15T00:00:00.000Z',
          },
        ],
      },
    });

    const sword = withCombatEffects.computed.attacks[0]!;
    // Alcance base corpo a corpo 1,5 m + 1,5 m (Inflar) = 3 m (+1,5 m)
    expect(sword.range).toBe('3 m (+1,5 m)');
    expect(sword.rangeBoosted).toBe(true);
    // Cadência Mágica troca FOR (+3) por INT (+2) -> ataque 2 + 2 (prof) = +4, dano 1d8+2
    expect(sword.attackAttribute).toBe('INT');
    expect(sword.attackBonus).toBe(4);
    expect(sword.damageFormula).toBe('1d8+2');
    // Arma Elemental adiciona 1d4 Ígneo
    expect(sword.extraDamageDice).toEqual([
      { formula: '1d4', damageType: 'Ígneo', sourceName: 'Arma Elemental' },
    ]);
  });

  it('aplica natação igual ao deslocamento terrestre para Anuro (Anfíbio) nas duas heranças', () => {
    const ranin = makeBaseCombatente();
    expect(ranin.computed.specialMovements.natacao).toBe(9);
    expect(ranin.computed.specialMovements.escalada).toBe(9);

    // Bufonin também recebe natação igual ao deslocamento
    const bufonin = recalculateSheet({
      ...ranin,
      heritageId: 'anuro-bufonin',
    });
    expect(bufonin.computed.specialMovements.natacao).toBe(9);
    expect(bufonin.computed.specialMovements.escalada).toBeUndefined();

    // Escala com bônus de deslocamento (Deslocamento Perigoso +3 m -> 12 m)
    const boostedBufonin = recalculateSheet({
      ...bufonin,
      talentIds: [...bufonin.talentIds, 'anuro-deslocamento-perigoso'],
    });
    expect(boostedBufonin.computed.effectiveDisplacement).toBe(12);
    expect(boostedBufonin.computed.specialMovements.natacao).toBe(12);
    expect(boostedBufonin.computed.specialMovements.escalada).toBeUndefined();

    // Em Ranin, Deslocamento Perigoso aplica +3 m em terrestre, natação e escalada (9 -> 12 m)
    const boostedRanin = recalculateSheet({
      ...ranin,
      talentIds: [...ranin.talentIds, 'anuro-deslocamento-perigoso'],
    });
    expect(boostedRanin.computed.effectiveDisplacement).toBe(12);
    expect(boostedRanin.computed.specialMovements.natacao).toBe(12);
    expect(boostedRanin.computed.specialMovements.escalada).toBe(12);

    // Acompanha sobrecarga (metade) e condição de movimento 0
    const immobilized = recalculateSheet({
      ...boostedRanin,
      session: {
        ...boostedRanin.session,
        activeConditionIds: ['contido'],
      },
    });
    expect(immobilized.computed.effectiveDisplacement).toBe(0);
    expect(immobilized.computed.specialMovements.natacao).toBeUndefined();
    expect(immobilized.computed.specialMovements.escalada).toBeUndefined();
  });

  it('gera Armas Dracônicas automaticamente para Draco (1d6 LEVE, sempre proficiente, maior entre FOR/DES e Ataque Poderoso)', () => {
    const base = makeBaseCombatente();
    const dracoDesMaior = recalculateSheet({
      ...base,
      legacyId: 'draco',
      heritageId: 'draco-vermelhas',
      baseAttributes: {
        ...base.baseAttributes,
        FOR: 1,
        DES: 4,
      },
      inventory: [],
    });

    const natural = dracoDesMaior.computed.attacks.find(
      (a) => a.itemInstanceId === 'natural-draco-armas-draconicas'
    );
    expect(natural).toBeDefined();
    expect(natural!.isProficient).toBe(true);
    expect(natural!.isNaturalWeapon).toBe(true);
    expect(natural!.attackAttribute).toBe('DES');
    expect(natural!.selectableAttributes).toEqual(['FOR', 'DES']);
    expect(natural!.attackBonus).toBe(6); // DES 4 + prof 2
    expect(natural!.damageFormula).toBe('1d6+4');
    expect(natural!.descriptors).toContain('LEVE');
    expect(natural!.amplifyThreshold).toBe(15);
    expect(natural!.amplifyBonusDice).toBe('1d6');
    expect(natural!.damageVariants).toEqual([
      { id: 'garras', label: 'Garras', damageType: 'Cortante' },
      { id: 'presas', label: 'Presas', damageType: 'Perfurante' },
      { id: 'cauda', label: 'Cauda', damageType: 'Contundente' },
    ]);

    // Quando FOR >= DES, o padrão é FOR
    const dracoForMaior = recalculateSheet({
      ...dracoDesMaior,
      baseAttributes: {
        ...dracoDesMaior.baseAttributes,
        FOR: 3,
        DES: 2,
      },
    });
    const naturalFor = dracoForMaior.computed.attacks.find(
      (a) => a.itemInstanceId === 'natural-draco-armas-draconicas'
    )!;
    expect(naturalFor.attackAttribute).toBe('FOR');
    expect(naturalFor.attackBonus).toBe(5);
    expect(naturalFor.damageFormula).toBe('1d6+3');

    // Escamas Pretas (Brunhil): resistência a Necrótico (Sangue Necrótico) e Especial (Arcanum de Brunhil)
    const dracoPretas = recalculateSheet({
      ...dracoForMaior,
      heritageId: 'draco-pretas',
      talentIds: ['draco-escamas-protetoras'],
    });
    expect(dracoPretas.computed.resistances).toContain('Necrótico');
    expect(dracoPretas.computed.resistances).toContain('Especial');
    // Escamas Protetoras: +2 RD e resistência a Energético
    expect(dracoPretas.computed.physicalDamageReduction).toBe(2);
    expect(dracoPretas.computed.resistances).toContain('Energético');
  });

  it('aplica regras do material Nácar (armadura/escudo com 0 penalidade arcana e arma com descritor MÁGICA)', () => {
    const base = makeBaseCombatente();
    const withNacar = recalculateSheet({
      ...base,
      legacyId: 'elfe',
      heritageId: 'elfe-outono',
      equippedArmorId: 'ar-nacar',
      equippedShieldId: 'sh-nacar',
      inventory: [
        {
          instanceId: 'ar-nacar',
          catalogId: 'armadura-pesada',
          name: 'Cota de Malha (Nácar)',
          category: 'armadura_pesada',
          quantity: 1,
          volume: 3,
          damageReduction: 3,
          descriptors: ['NÁCAR'],
        },
        {
          instanceId: 'sh-nacar',
          catalogId: 'escudo-leve',
          name: 'Escudo Leve (Nácar)',
          category: 'escudo',
          quantity: 1,
          volume: 1,
          damageReduction: 1,
          descriptors: ['NÁCAR'],
        },
        {
          instanceId: 'wp-nacar',
          catalogId: 'lanca',
          name: 'Lança (Nácar)',
          category: 'arma_simples',
          quantity: 1,
          volume: 2,
          damage: '1d6',
          damageType: 'Perfurante',
          descriptors: ['PERFURANTE', 'NÁCAR'],
        },
      ],
    });

    // RD funciona normalmente (3 + 1 = 4), mas penalidade arcana é 0 por serem de Nácar!
    expect(withNacar.computed.physicalDamageReduction).toBe(4);
    expect(withNacar.computed.armorArcanePenaltyEp).toBe(0);
    // Natação 9 m da Corte do Outono
    expect(withNacar.computed.specialMovements.natacao).toBe(9);
    // Arma de Nácar ganha descritor MÁGICA automaticamente no ataque
    const nacarAtk = withNacar.computed.attacks.find((a) => a.itemInstanceId === 'wp-nacar')!;
    expect(nacarAtk.descriptors).toContain('NÁCAR');
    expect(nacarAtk.descriptors).toContain('MÁGICA');
  });
});
