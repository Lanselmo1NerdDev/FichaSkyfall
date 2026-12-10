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
});
