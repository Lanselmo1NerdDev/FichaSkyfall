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
