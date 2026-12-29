import { describe, expect, it } from 'vitest';
import { createApp } from '@/http/app';
import type { SkyfallSheet } from '@/types';
import type { CreationWizardState, StoredSkyfallSheet } from '@/engine';

const app = createApp({ corsOrigins: '*' });

async function postJson<T>(path: string, body: unknown): Promise<{ status: number; data: T }> {
  const res = await app.request(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const data = (await res.json()) as T;
  return { status: res.status, data };
}

const VALID_WIZARD_STATE: CreationWizardState = {
  name: 'Marina Vitz',
  legacyId: 'elfe',
  legacySkillChoices: ['arcanismo', 'cultura'],
  heritageId: 'elfe-outono',
  backgroundId: 'cacador',
  backgroundSkillChoices: ['natureza'],
  classId: 'combatente',
  fightingStyleId: 'estilo-uma-arma',
  classProtectionChoices: ['FOR'],
  attributeMethod: 'fixed',
  baseAttributes: { FOR: 3, DES: 2, CON: 2, INT: 1, SAB: 0, CAR: -1 },
  fixedBonusAttribute: 'CON',
};

describe('Backend HTTP API (/api/v1)', () => {
  it('responde healthcheck com versão das regras e contagem do catálogo', async () => {
    const res = await app.request('/api/v1/health');
    expect(res.status).toBe(200);
    const json = (await res.json()) as {
      status: string;
      rulesVersion: string;
      catalog: { legacies: number; classes: number };
    };
    expect(json.status).toBe('ok');
    expect(json.rulesVersion).toBe('skyfall-1.0');
    expect(json.catalog.legacies).toBeGreaterThanOrEqual(11);
    expect(json.catalog.classes).toBe(3);
  });

  it('avalia e constrói ficha no Wizard via backend, rejeitando wizard incompleto com 422', async () => {
    const evalRes = await postJson<{
      steps: string[];
      canFinish: boolean;
      maxVolume: number;
      preview: SkyfallSheet;
    }>('/api/v1/wizard/evaluate', { state: VALID_WIZARD_STATE });

    expect(evalRes.status).toBe(200);
    expect(evalRes.data.canFinish).toBe(true);
    expect(evalRes.data.maxVolume).toBe(25); // FOR +3 -> 16 + 9 = 25
    expect(evalRes.data.preview.computed.maxHp).toBeGreaterThan(0);

    const evalWithoutHeritage = await postJson<{
      stepStatuses: Record<string, boolean>;
      canFinish: boolean;
      preview: SkyfallSheet;
    }>('/api/v1/wizard/evaluate', {
      state: { ...VALID_WIZARD_STATE, heritageId: undefined },
    });
    expect(evalWithoutHeritage.status).toBe(200);
    expect(evalWithoutHeritage.data.stepStatuses.legacy).toBe(false);
    expect(evalWithoutHeritage.data.canFinish).toBe(false);
    expect(evalWithoutHeritage.data.preview.heritageId).toBe('');

    const missingHeritageRes = await postJson<{ error: { code: string } }>(
      '/api/v1/wizard/build',
      { state: { ...VALID_WIZARD_STATE, heritageId: undefined } }
    );
    expect(missingHeritageRes.status).toBe(422);
    expect(missingHeritageRes.data.error.code).toBe('WIZARD_VALIDATION_FAILED');

    const incompleteRes = await postJson<{ error: { code: string } }>(
      '/api/v1/wizard/build',
      { state: { ...VALID_WIZARD_STATE, name: '' } }
    );
    expect(incompleteRes.status).toBe(422);
    expect(incompleteRes.data.error.code).toBe('WIZARD_VALIDATION_FAILED');

    const builtRes = await postJson<{ sheet: SkyfallSheet }>(
      '/api/v1/wizard/build',
      { state: VALID_WIZARD_STATE }
    );
    expect(builtRes.status).toBe(201);
    expect(builtRes.data.sheet.name).toBe('Marina Vitz');
    expect(builtRes.data.sheet.computed.proficiencyBonus).toBe(2);

    // Criação em nível > 1 via API: rejeita sem Trilha no nv. 2 e constrói com sucesso quando preenchido
    const lv3Incomplete = await postJson<{ error: { code: string } }>(
      '/api/v1/wizard/build',
      { state: { ...VALID_WIZARD_STATE, targetLevel: 3 } }
    );
    expect(lv3Incomplete.status).toBe(422);
    expect(lv3Incomplete.data.error.code).toBe('WIZARD_VALIDATION_FAILED');

    const lv3CompleteState: CreationWizardState = {
      ...VALID_WIZARD_STATE,
      targetLevel: 3,
      levelUpSelections: [
        { classId: 'combatente', hpGainMethod: 'fixed', chosenPathId: 'guerreiro-koi' },
        { classId: 'especialista', hpGainMethod: 'fixed' },
      ],
    };
    const lv3Eval = await postJson<{
      steps: string[];
      stepStatuses: Record<string, boolean>;
      canFinish: boolean;
      preview: SkyfallSheet;
    }>('/api/v1/wizard/evaluate', { state: lv3CompleteState });
    expect(lv3Eval.status).toBe(200);
    expect(lv3Eval.data.steps[0]).toBe('setup');
    expect(lv3Eval.data.steps).toContain('progression');
    expect(lv3Eval.data.stepStatuses.progression).toBe(true);
    expect(lv3Eval.data.canFinish).toBe(true);
    expect(lv3Eval.data.preview.level).toBe(3);

    const lv3Built = await postJson<{ sheet: SkyfallSheet }>(
      '/api/v1/wizard/build',
      { state: lv3CompleteState }
    );
    expect(lv3Built.status).toBe(201);
    expect(lv3Built.data.sheet.level).toBe(3);
    expect(lv3Built.data.sheet.pathIds).toContain('guerreiro-koi');
    expect(lv3Built.data.sheet.computed.classLevelsMap).toEqual({
      combatente: 2,
      especialista: 1,
      ocultista: 0,
    });
  });

  it('executa validate-and-save, bloqueia wipe crítico com 409 e reidrata em lote', async () => {
    const { data: built } = await postJson<{ sheet: SkyfallSheet }>(
      '/api/v1/wizard/build',
      { state: VALID_WIZARD_STATE }
    );

    const saveRes = await postJson<{
      sheet: SkyfallSheet;
      stored: StoredSkyfallSheet;
      summary: { name: string; level: number };
      validation: { valid: boolean };
    }>('/api/v1/sheets/validate-and-save', { sheet: built.sheet });

    expect(saveRes.status).toBe(200);
    expect(saveRes.data.stored.__stripped__).toBe(true);
    expect(saveRes.data.summary.name).toBe('Marina Vitz');
    expect(saveRes.data.validation.valid).toBe(true);

    // Simula wipe crítico (zera atributos e perícias ao mesmo tempo)
    const corrupted: SkyfallSheet = {
      ...built.sheet,
      baseAttributes: { FOR: 0, DES: 0, CON: 0, INT: 0, SAB: 0, CAR: 0 },
      originSkillGrants: [],
      classSkillGrants: [],
    };
    const wipeRes = await postJson<{ error: { code: string } }>(
      '/api/v1/sheets/validate-and-save',
      { sheet: corrupted, baseline: saveRes.data.stored }
    );
    expect(wipeRes.status).toBe(409);
    expect(wipeRes.data.error.code).toBe('SHEET_INTEGRITY_ERROR');

    // Reidrata em lote
    const batchRes = await postJson<{ sheets: SkyfallSheet[] }>(
      '/api/v1/sheets/rehydrate-batch',
      { sheets: [saveRes.data.stored] }
    );
    expect(batchRes.status).toBe(200);
    expect(batchRes.data.sheets).toHaveLength(1);
    expect(batchRes.data.sheets[0]?.computed.maxHp).toBe(built.sheet.computed.maxHp);
  });

  it('aplica subida de nível, valida multiclasse no nível 2 (422) e reverte nível', async () => {
    const { data: built } = await postJson<{ sheet: SkyfallSheet }>(
      '/api/v1/wizard/build',
      { state: VALID_WIZARD_STATE }
    );

    const reqRes = await postJson<{
      requirements: { nextCharacterLevel: number; needsPathSelection: boolean };
    }>('/api/v1/level-up/requirements', {
      sheet: built.sheet,
      classId: 'combatente',
    });
    expect(reqRes.status).toBe(200);
    expect(reqRes.data.requirements.nextCharacterLevel).toBe(2);
    expect(reqRes.data.requirements.needsPathSelection).toBe(true);

    // Tentar multiclasse no nível 2 deve falhar com 422
    const invalidMulti = await postJson<{ error: { code: string } }>(
      '/api/v1/level-up/apply',
      {
        sheet: built.sheet,
        selection: { classId: 'ocultista', hpGainMethod: 'fixed' },
      }
    );
    expect(invalidMulti.status).toBe(422);

    // Subir para nível 2 escolhendo trilha
    const lvl2 = await postJson<{ sheet: SkyfallSheet }>('/api/v1/level-up/apply', {
      sheet: built.sheet,
      selection: {
        classId: 'combatente',
        hpGainMethod: 'fixed',
        chosenPathId: 'guerreiro',
      },
    });
    expect(lvl2.status).toBe(200);
    expect(lvl2.data.sheet.level).toBe(2);
    expect(lvl2.data.sheet.pathIds).toContain('guerreiro');

    // Reverter nível 2 volta para nível 1
    const reverted = await postJson<{ sheet: SkyfallSheet }>(
      '/api/v1/level-up/revert',
      { sheet: lvl2.data.sheet }
    );
    expect(reverted.status).toBe(200);
    expect(reverted.data.sheet.level).toBe(1);
    expect(reverted.data.sheet.pathIds).toHaveLength(0);
  });

  it('executa descansos (curto e longo) e rolagens de dados + catarse + pool de atributos', async () => {
    const { data: built } = await postJson<{ sheet: SkyfallSheet }>(
      '/api/v1/wizard/build',
      { state: VALID_WIZARD_STATE }
    );
    const damaged: SkyfallSheet = {
      ...built.sheet,
      session: { ...built.sheet.session, currentHp: 3, currentEp: 0 },
    };

    const shortRes = await postJson<{
      sheet: SkyfallSheet;
      hpRecovered: number;
      epRecovered: number;
      hitDiceRolls: number[];
    }>('/api/v1/rest/short', {
      sheet: damaged,
      hitDiceToSpend: 1,
      rolledHitDiceValues: [7],
    });
    expect(shortRes.status).toBe(200);
    expect(shortRes.data.hitDiceRolls).toEqual([7]);
    expect(shortRes.data.hpRecovered).toBe(9); // 7 + CON 2

    const longRes = await postJson<{ sheet: SkyfallSheet }>('/api/v1/rest/long', {
      sheet: shortRes.data.sheet,
    });
    expect(longRes.status).toBe(200);
    expect(longRes.data.sheet.session.currentHp).toBe(longRes.data.sheet.computed.maxHp);

    // Dados + Catarse + Dano automatizado com Ampliar
    const rollRes = await postJson<{
      result: {
        id: string;
        total: number;
        rolls: number[];
        naturalD20: number;
        damageDiceFormula?: string;
        damageType?: string;
        amplifyDamageFormula?: string;
      };
    }>('/api/v1/dice/roll', {
      label: 'Ataque de Espada',
      kind: 'attack',
      modifier: 5,
      advantage: 'advantage',
      amplifyThreshold: 15,
      damageDiceFormula: '1d8+3',
      damageType: 'Cortante',
      amplifyDamageFormula: '1d6',
    });
    expect(rollRes.status).toBe(200);
    expect(rollRes.data.result.rolls).toHaveLength(2);
    expect(rollRes.data.result.damageDiceFormula).toBe('1d8+3');
    expect(rollRes.data.result.amplifyDamageFormula).toBe('1d6');

    const catharsisRes = await postJson<{
      result: {
        catharsisInterventions: Array<{ dieRoll: number; mode: string }>;
        damageDiceFormula?: string;
        amplifyDamageFormula?: string;
      };
    }>('/api/v1/dice/catharsis', {
      result: rollRes.data.result,
      mode: 'add',
    });
    expect(catharsisRes.status).toBe(200);
    expect(catharsisRes.data.result.catharsisInterventions).toHaveLength(1);
    // Catarse preserva metadados da arma para que o botão de dano continue disponível
    expect(catharsisRes.data.result.damageDiceFormula).toBe('1d8+3');
    expect(catharsisRes.data.result.amplifyDamageFormula).toBe('1d6');

    const damageRes = await postJson<{
      result: {
        kind: string;
        triggeredAmplify: boolean;
        diceGroups?: Array<{ diceCount: number; diceSides: number }>;
        modifier: number;
        total: number;
      };
    }>('/api/v1/dice/roll', {
      label: 'Dano: Espada (Cortante)',
      kind: 'damage',
      modifier: 0,
      damageDiceFormula: '1d8+3',
      damageType: 'Cortante',
      amplifyThreshold: 15,
      amplifyDamageFormula: '1d6',
      attackRollValue: 16,
    });
    expect(damageRes.status).toBe(200);
    expect(damageRes.data.result.kind).toBe('damage');
    expect(damageRes.data.result.triggeredAmplify).toBe(true);
    expect(damageRes.data.result.diceGroups).toHaveLength(2);
    expect(damageRes.data.result.modifier).toBe(3);

    // Pool de atributos
    const poolRes = await postJson<{ modifiers: number[]; rawTotals: number[] }>(
      '/api/v1/dice/attribute-pool',
      { method: 'rolled' }
    );
    expect(poolRes.status).toBe(200);
    expect(poolRes.data.modifiers).toHaveLength(6);
    expect(poolRes.data.modifiers.reduce((a, b) => a + b, 0)).toBeGreaterThanOrEqual(6);
  });

  it('filtra catálogo por restrições de campanha e retorna 400 para payload inválido', async () => {
    const filterRes = await postJson<{
      curses: unknown[];
      classes: Array<{ id: string }>;
    }>('/api/v1/catalog/filter', {
      restrictions: {
        allowCurses: false,
        blockedClassIds: ['ocultista'],
      },
    });
    expect(filterRes.status).toBe(200);
    expect(filterRes.data.curses).toHaveLength(0);
    expect(filterRes.data.classes.some((c) => c.id === 'ocultista')).toBe(false);

    const badPayload = await postJson<{ error: { code: string } }>(
      '/api/v1/dice/roll',
      { label: '', kind: 'invalid' }
    );
    expect(badPayload.status).toBe(400);
    expect(badPayload.data.error.code).toBe('INVALID_PAYLOAD');
  });

  it('permite origens CORS exatas e wildcards de Preview da Cloudflare Workers', async () => {
    const corsApp = createApp({
      corsOrigins:
        'https://fichaskyfall.kyoia100.workers.dev,https://*.fichaskyfall.kyoia100.workers.dev',
    });

    const prodRes = await corsApp.request('/api/v1/health', {
      headers: { Origin: 'https://fichaskyfall.kyoia100.workers.dev' },
    });
    expect(prodRes.headers.get('access-control-allow-origin')).toBe(
      'https://fichaskyfall.kyoia100.workers.dev'
    );

    const previewRes = await corsApp.request('/api/v1/health', {
      headers: { Origin: 'https://feat-backend.fichaskyfall.kyoia100.workers.dev' },
    });
    expect(previewRes.headers.get('access-control-allow-origin')).toBe(
      'https://feat-backend.fichaskyfall.kyoia100.workers.dev'
    );

    const blockedRes = await corsApp.request('/api/v1/health', {
      headers: { Origin: 'https://evil.example.com' },
    });
    expect(blockedRes.headers.get('access-control-allow-origin')).toBeNull();
  });
});
