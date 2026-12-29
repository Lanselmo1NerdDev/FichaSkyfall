import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import '@testing-library/jest-dom/vitest';
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import type { SkyfallSheet, StoredSkyfallSheet } from '@/types';
import {
  activateEffectOnSheet,
  buildEffectSpecFromTalent,
  consumeBonusDamageOnSheet,
  CORE_SKILLS,
  dataRegistry,
  getCatalogActiveEffectSpec,
  getEligibleSecondaryWeaponsForSheet,
  resolveCombinedRollForSheet,
  resolveInstantAttackForSheet,
  resolveTalentExecution,
} from '@/data';
import { setRulesApiFetch } from '@/services';
import { useDiceStore } from '@/store/useDiceStore';
import { useSheetsStore } from '@/store/useSheetsStore';
import { SheetPage } from '@/pages/SheetPage';

function makeSkillsRecord(): SkyfallSheet['computed']['skills'] {
  const skills = {} as SkyfallSheet['computed']['skills'];
  for (const sk of CORE_SKILLS) {
    skills[sk.id] = {
      rank: 'none',
      defaultAttribute: sk.defaultAttribute,
      total: 0,
      otherBonus: 0,
      breakdown: [{ label: sk.defaultAttribute, value: 0 }],
    };
  }
  return skills;
}

function makeSheet(overrides: Partial<SkyfallSheet> = {}): SkyfallSheet {
  return {
    id: 'sheet-ranin-1',
    schemaVersion: 1,
    enabledPacks: ['core'],
    campaignId: 'camp-opath-1',
    createdAt: '2026-12-29T12:00:00.000Z',
    updatedAt: '2026-12-29T12:00:00.000Z',
    name: 'Rana Ranin',
    status: 'complete',
    legacyId: 'anuro',
    heritageId: 'anuro-ranin',
    backgroundId: 'heroi-do-povo',
    level: 5,
    classLevels: [
      { characterLevel: 1, classId: 'ocultista', hpGainMethod: 'fixed' },
      { characterLevel: 2, classId: 'ocultista', hpGainMethod: 'fixed' },
      { characterLevel: 3, classId: 'ocultista', hpGainMethod: 'fixed' },
      { characterLevel: 4, classId: 'ocultista', hpGainMethod: 'fixed' },
      { characterLevel: 5, classId: 'ocultista', hpGainMethod: 'fixed' },
    ],
    pathIds: [],
    advancedPathIds: [],
    occultistTradition: 'foco',
    spellcastingAttribute: 'SAB',
    attributeMethod: 'fixed',
    baseAttributes: { FOR: 0, DES: 2, CON: 1, INT: 1, SAB: 3, CAR: 0 },
    originSkillGrants: ['preparo_fisico'],
    originResistanceGrants: [],
    classSkillGrants: ['arcanismo'],
    aptitudes: [],
    languages: ['Comum'],
    equipmentProficiencies: ['Armas Simples'],
    protectionProficiencies: ['SAB', 'DES'],
    talentIds: ['anuro-soro-restaurador'],
    spellIds: ['pele-casca'],
    trickIds: ['barreira-de-protecao'],
    customAbilities: [],
    customEffects: [],
    inventory: [],
    wornClothingSlots: {},
    currency: { trocados: 20, pilas: 0, kurmacs: 0 },
    session: {
      currentHp: 12,
      tempHp: 0,
      hitDiceUsed: 0,
      currentEp: 15,
      tempEp: 0,
      catharsis: 1,
      shadowPointsSpent: 0,
      deathSavesFailed: 0,
      shortRestsSinceLong: 0,
      activeConditionIds: ['envenenado'],
      activeEffects: [],
    },
    actionHistory: [],
    appliedBonuses: [],
    computed: {
      proficiencyBonus: 3,
      effectiveAttributes: { FOR: 0, DES: 2, CON: 1, INT: 1, SAB: 3, CAR: 0 },
      protections: {
        FOR: { total: 10, proficient: false, breakdown: [] },
        DES: { total: 15, proficient: true, breakdown: [] },
        CON: { total: 11, proficient: false, breakdown: [] },
        INT: { total: 11, proficient: false, breakdown: [] },
        SAB: { total: 16, proficient: true, breakdown: [] },
        CAR: { total: 10, proficient: false, breakdown: [] },
      },
      maxHp: 26,
      hpBreakdown: [],
      hitDiceByClass: {
        combatente: { die: 10, count: 0 },
        especialista: { die: 8, count: 0 },
        ocultista: { die: 6, count: 5 },
      },
      totalHitDice: 5,
      maxEp: 15,
      epBreakdown: [],
      maxModificationEp: 3,
      physicalDamageReduction: 0,
      rdBreakdown: [],
      armorArcanePenaltyEp: 0,
      resistances: ['Venenoso'],
      immunities: [],
      vulnerabilities: [],
      initiative: 2,
      size: 'Pequeno',
      baseDisplacement: 9,
      effectiveDisplacement: 9,
      displacementBreakdown: [{ label: 'Legado (Anuro)', value: 9 }],
      specialMovements: { escalada: 9, natacao: 9 },
      usedVolume: 0,
      maxVolume: 16,
      isOverloaded: false,
      isAboveHardVolumeLimit: false,
      usedArcaneFragments: 0,
      arcaneFragmentLimit: 6,
      isOverFragmentLimit: false,
      intBonusChoicesAllowed: 0,
      skills: makeSkillsRecord(),
      spellAttackBonus: 6,
      attacks: [],
      classLevelsMap: { combatente: 0, especialista: 0, ocultista: 5 },
      shadowHealingStatus: 'normal',
    },
    ...overrides,
  };
}

describe('Seleção de alvo, Produzir Soro (+Soro Restaurador) e aplicação em aliados da campanha', () => {
  beforeEach(() => {
    setRulesApiFetch((async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = typeof input === 'string' ? input : input.toString();
      const body = init?.body ? JSON.parse(String(init.body)) : {};

      if (url.endsWith('/api/v1/sheets/validate-and-save')) {
        const sheet = body.sheet as SkyfallSheet;
        const { computed: _c, appliedBonuses: _b, ...rest } = sheet;
        const stored: StoredSkyfallSheet = { ...rest, __stripped__: true };
        return new Response(
          JSON.stringify({
            sheet,
            stored,
            summary: { name: sheet.name, level: sheet.level },
            validation: { valid: true, errors: [], warnings: [] },
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        );
      }
      if (url.endsWith('/api/v1/sheets/recalculate')) {
        return new Response(JSON.stringify({ sheet: body.sheet }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        });
      }
      if (url.endsWith('/api/v1/sheets/prepare-storage')) {
        const stored: StoredSkyfallSheet = { ...body.sheet, __stripped__: true };
        return new Response(
          JSON.stringify({
            sheet: body.sheet,
            stored,
            summary: {
              name: body.sheet.name,
              level: body.sheet.level,
              legacyName: 'Anuro',
              classLabel: 'Ocultista 5',
              pathLabel: '',
              hpCurrent: body.sheet.session.currentHp,
              hpMax: body.sheet.computed.maxHp,
              epCurrent: body.sheet.session.currentEp,
              epMax: body.sheet.computed.maxEp,
            },
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        );
      }
      if (url.endsWith('/api/v1/dice/roll')) {
        const count = body.diceCount ?? 1;
        return new Response(
          JSON.stringify({
            result: {
              id: 'roll-heal-1',
              timestamp: new Date().toISOString(),
              label: body.label ?? 'Cura',
              kind: body.kind ?? 'custom',
              diceCount: count,
              diceSides: body.diceSides ?? 6,
              rolls: Array.from({ length: count }, () => 5),
              chosenRoll: count * 5,
              modifier: body.modifier ?? 0,
              damageDiceFormula: body.damageDiceFormula,
              damageType: body.damageType,
              extraDamageDice: body.extraDamageDice,
              catharsisAdvantage: body.catharsisAdvantage,
              catharsisAdvantageLabel: body.catharsisAdvantageLabel,
              catharsisInterventions: [],
              total: count * 5 + (body.modifier ?? 0),
              isCriticalHit: false,
              isCriticalMiss: false,
              triggeredAmplify: false,
              advantage: 'normal',
            },
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        );
      }
      return new Response(JSON.stringify({ error: 'Not mocked' }), { status: 404 });
    }) as typeof fetch);

    useDiceStore.setState({ history: [], isOpen: false, error: null });
  });

  afterEach(() => {
    cleanup();
    setRulesApiFetch(null);
    useSheetsStore.setState({
      sheets: {},
      computedCache: {},
      activeSheetId: null,
      engineError: null,
    });
    vi.restoreAllMocks();
  });

  it('não cria botão duplicado em Soro Restaurador e ignora reduções negativas (-1 PE)', () => {
    const soroRestaurador = dataRegistry.getTalentById('anuro-soro-restaurador')!;
    expect(buildEffectSpecFromTalent(soroRestaurador)).toBeUndefined();

    const cantoInspirador = dataRegistry.getTalentById('querub-canto-inspirador');
    if (cantoInspirador) {
      expect(buildEffectSpecFromTalent(cantoInspirador)).toBeUndefined();
    }
  });

  it('Bolota Devastadora é classificada como Ação e só pode ser ativada com Inflar ativo', () => {
    const bolotaTalent = dataRegistry.getTalentById('anuro-bolota-devastadora')!;
    expect(resolveTalentExecution(bolotaTalent)).toBe('acao');

    const bolotaSpec = getCatalogActiveEffectSpec('anuro-bolota-devastadora')!;
    const inflarSpec = getCatalogActiveEffectSpec('anuro-bufonin-inflar')!;
    const bufonin = makeSheet({
      heritageId: 'anuro-bufonin',
      talentIds: ['anuro-bolota-devastadora'],
    });

    const blocked = activateEffectOnSheet(bufonin, bolotaSpec);
    expect(blocked.ok).toBe(false);
    expect(blocked.error).toMatch(/Inflar/i);

    const inflated = activateEffectOnSheet(bufonin, inflarSpec);
    expect(inflated.ok).toBe(true);

    const allowed = activateEffectOnSheet(inflated.sheet, bolotaSpec);
    expect(allowed.ok).toBe(true);
    expect(allowed.epSpent).toBe(1);
  });

  it('Derme Catalisadora mantém resistência pela cena e consome apenas o +1d6 Especial no próximo ataque (arma ou magia)', () => {
    const dermeSpec = getCatalogActiveEffectSpec('anuro-derme-catalisadora')!;
    const ranin = makeSheet({
      heritageId: 'anuro-ranin',
      talentIds: ['anuro-derme-catalisadora'],
    });

    const activated = activateEffectOnSheet(ranin, dermeSpec);
    expect(activated.ok).toBe(true);
    expect(activated.addedEffect?.bonuses).toEqual([
      {
        target: { type: 'DamageResistance', damageType: 'Ácido' },
        modifier: { type: 'Fixed', value: 1 },
      },
    ]);
    expect(activated.addedEffect?.bonusDamageDice?.[0]?.includeSpells).toBe(true);
    expect(activated.addedEffect?.bonusDamageDice?.[0]?.consumeOnAttack).toBe(true);

    // Ataque mágico recebe o +1d6 Especial e marca para consumo parcial
    const spellRoll = resolveCombinedRollForSheet(activated.sheet, {
      kind: 'attack',
      attribute: 'SAB',
      isSpellAttack: true,
    });
    expect(spellRoll.spellExtraDamageDice).toEqual([
      { formula: '1d6', label: 'Derme Catalisadora de Elementos (Especial)' },
    ]);
    expect(spellRoll.consumedBonusDamageEffectIds).toEqual([
      activated.addedEffect!.id,
    ]);

    // Após consumir o dado de dano, a resistência continua ativa pela cena, sem +1d6
    const afterAttack = consumeBonusDamageOnSheet(
      activated.sheet,
      spellRoll.consumedBonusDamageEffectIds
    );
    expect(afterAttack.session.activeEffects).toHaveLength(1);
    expect(afterAttack.session.activeEffects?.[0]?.bonuses).toEqual([
      {
        target: { type: 'DamageResistance', damageType: 'Ácido' },
        modifier: { type: 'Fixed', value: 1 },
      },
    ]);
    expect(afterAttack.session.activeEffects?.[0]?.bonusDamageDice).toBeUndefined();

    // Segundo ataque mágico não recebe mais o +1d6 Especial
    const secondSpellRoll = resolveCombinedRollForSheet(afterAttack, {
      kind: 'attack',
      attribute: 'SAB',
      isSpellAttack: true,
    });
    expect(secondSpellRoll.spellExtraDamageDice).toEqual([]);
  });

  it('Deslocamento Perigoso aplica +1d8 em ataques com arma ou magia e é consumido completamente após 1 ataque', () => {
    const spec = getCatalogActiveEffectSpec('anuro-deslocamento-perigoso')!;
    const ranin = makeSheet({
      heritageId: 'anuro-ranin',
      talentIds: ['anuro-deslocamento-perigoso'],
    });

    const activated = activateEffectOnSheet(ranin, spec);
    expect(activated.ok).toBe(true);
    expect(activated.epSpent).toBe(0);
    expect(activated.addedEffect?.bonusDamageDice?.[0]?.includeSpells).toBe(true);
    expect(activated.addedEffect?.bonusDamageDice?.[0]?.consumeOnAttack).toBe(true);

    // Ataque com arma marca o efeito para consumo
    const weaponRoll = resolveCombinedRollForSheet(activated.sheet, {
      kind: 'attack',
      attribute: 'FOR',
      isWeaponAttack: true,
    });
    expect(weaponRoll.consumedBonusDamageEffectIds).toEqual([activated.addedEffect!.id]);

    // Ataque mágico recebe +1d8 e também marca para consumo
    const spellRoll = resolveCombinedRollForSheet(activated.sheet, {
      kind: 'attack',
      attribute: 'SAB',
      isSpellAttack: true,
    });
    expect(spellRoll.spellExtraDamageDice).toEqual([
      { formula: '1d8', label: 'Deslocamento Perigoso (Ataque)' },
    ]);
    expect(spellRoll.consumedBonusDamageEffectIds).toEqual([activated.addedEffect!.id]);

    // Como o efeito ativo só possui o dado de dano extra, é removido por completo após 1 ataque
    const afterAttack = consumeBonusDamageOnSheet(
      activated.sheet,
      spellRoll.consumedBonusDamageEffectIds
    );
    expect(afterAttack.session.activeEffects).toEqual([]);
  });

  it('Produzir Soro não aplica automaticamente no conjurador (alvo padrão externo), mas cura/remove Envenenado ao escolher Você mesmo ou Aliado da campanha', async () => {
    const caster = makeSheet({ id: 'sheet-ranin-1', name: 'Rana Ranin' });
    const ally = makeSheet({
      id: 'sheet-ally-2',
      name: 'Lyra Elfe',
      legacyId: 'elfe',
      heritageId: 'elfe-verao',
      talentIds: [],
      session: {
        ...caster.session,
        currentHp: 10,
        activeConditionIds: ['envenenado'],
        activeEffects: [],
      },
    });
    useSheetsStore.setState({
      sheets: {
        [caster.id]: { ...caster, __stripped__: true },
        [ally.id]: { ...ally, __stripped__: true },
      },
      computedCache: {
        [caster.id]: caster,
        [ally.id]: ally,
      },
      activeSheetId: caster.id,
    });

    render(
      <MemoryRouter initialEntries={[`/ficha/${caster.id}`]}>
        <Routes>
          <Route path="/ficha/:id" element={<SheetPage />} />
        </Routes>
      </MemoryRouter>
    );

    // 1. Abre Habilidades & Talentos: Produzir Soro é aprimorável; Soro Restaurador NÃO tem botão duplicado
    fireEvent.click(screen.getByRole('button', { name: /Habilidades & Talentos/i }));
    expect(screen.getByText('Produzir Soro')).toBeInTheDocument();
    expect(screen.getByText('Soro Restaurador')).toBeInTheDocument();

    const usarButtons = screen.getAllByRole('button', { name: /Usar \(1 PE\)/i });
    expect(usarButtons).toHaveLength(1);

    // 2. Uso com alvo padrão ("Outro alvo"): gasta 2 PE (1 base + 1 Soro Restaurador), rola 1d6 (=5), NÃO altera PV/condição da Rana
    fireEvent.click(usarButtons[0]!);
    let modal = screen.getByRole('dialog', { name: /Usar Produzir Soro/i });
    const mod1d6 = within(modal).getByRole('radio', {
      name: /Soro Restaurador \(\+1 PE: cura \+1d6 PV\)/i,
    });
    fireEvent.click(mod1d6);
    fireEvent.click(within(modal).getByRole('button', { name: /^Usar$/i }));

    await waitFor(() => {
      const updatedCaster = useSheetsStore.getState().getSheet(caster.id)!;
      expect(updatedCaster.session.currentEp).toBe(13); // 15 - 2 PE
      expect(updatedCaster.session.currentHp).toBe(12); // inalterado!
      expect(updatedCaster.session.activeConditionIds).toContain('envenenado'); // inalterado!
    });

    // 3. Uso escolhendo "Lyra Elfe" (aliada da campanha) com +2 PE (+2d6 = 10 PV): remove Envenenado e cura +10 PV em Lyra!
    fireEvent.click(screen.getByRole('button', { name: /Usar \(1 PE\)/i }));
    modal = screen.getByRole('dialog', { name: /Usar Produzir Soro/i });
    fireEvent.click(within(modal).getByRole('radio', { name: /Lyra Elfe/i }));
    fireEvent.click(
      within(modal).getByRole('radio', {
        name: /Soro Restaurador \(\+2 PE: cura \+2d6 PV\)/i,
      })
    );
    fireEvent.click(
      within(modal).getByRole('button', { name: /Aplicar em Lyra Elfe/i })
    );

    await waitFor(() => {
      const updatedCaster = useSheetsStore.getState().getSheet(caster.id)!;
      const updatedAlly = useSheetsStore.getState().getSheet(ally.id)!;
      expect(updatedCaster.session.currentEp).toBe(10); // 13 - 3 PE
      expect(updatedAlly.session.currentHp).toBe(20); // 10 + 10 PV rolados!
      expect(updatedAlly.session.activeConditionIds).not.toContain('envenenado');
    });

    // 4. Uso escolhendo "Você mesmo (Rana Ranin)" com +1 PE (+1d6 = 5 PV): remove Envenenado e cura +5 PV em Rana!
    fireEvent.click(screen.getByRole('button', { name: /Usar \(1 PE\)/i }));
    modal = screen.getByRole('dialog', { name: /Usar Produzir Soro/i });
    fireEvent.click(within(modal).getByRole('radio', { name: /Você mesmo/i }));
    fireEvent.click(
      within(modal).getByRole('radio', {
        name: /Soro Restaurador \(\+1 PE: cura \+1d6 PV\)/i,
      })
    );
    fireEvent.click(
      within(modal).getByRole('button', { name: /Aplicar em Você/i })
    );

    await waitFor(() => {
      const updatedCaster = useSheetsStore.getState().getSheet(caster.id)!;
      expect(updatedCaster.session.currentEp).toBe(8); // 10 - 2 PE
      expect(updatedCaster.session.currentHp).toBe(17); // 12 + 5 PV!
      expect(updatedCaster.session.activeConditionIds).not.toContain('envenenado');
    });

    // 5. Magia de suporte (Barreira de Proteção) aplicada em Lyra Elfe adiciona o efeito ativo na ficha de Lyra, não na de Rana!
    fireEvent.click(screen.getByRole('button', { name: /Magias \(2\)/i }));
    fireEvent.click(screen.getByRole('button', { name: /Ativar \(0 PE\)/i }));
    modal = screen.getByRole('dialog', { name: /Usar Barreira de Proteção/i });
    fireEvent.click(within(modal).getByRole('radio', { name: /Lyra Elfe/i }));
    fireEvent.click(
      within(modal).getByRole('button', { name: /Aplicar em Lyra Elfe/i })
    );

    await waitFor(() => {
      const updatedCaster = useSheetsStore.getState().getSheet(caster.id)!;
      const updatedAlly = useSheetsStore.getState().getSheet(ally.id)!;
      expect(updatedCaster.session.activeEffects).toHaveLength(0);
      expect(updatedAlly.session.activeEffects).toHaveLength(1);
      expect(updatedAlly.session.activeEffects?.[0]?.sourceId).toBe(
        'barreira-de-protecao'
      );
      expect(updatedAlly.session.activeEffects?.[0]?.grantedConditionIds).toEqual([
        'protegido',
      ]);
    });
  }, 15000);

  it('Linguada Mortal é Ação Livre, lista apenas armas LEVE não equipadas, rola Ataque com Arma Secundária e não cria efeito ativo', async () => {
    const linguadaTalent = dataRegistry.getTalentById('anuro-linguada-mortal')!;
    expect(resolveTalentExecution(linguadaTalent)).toBe('acao_livre');

    const base = makeSheet({
      id: 'sheet-anuro-linguada',
      name: 'Kero Anuro',
      talentIds: ['anuro-linguada-mortal'],
      wieldedMainHandId: 'wp-espada-curta',
      inventory: [
        {
          instanceId: 'wp-espada-curta',
          catalogId: 'espada-curta',
          name: 'Espada Curta',
          category: 'arma_marcial',
          quantity: 1,
          volume: 1,
          damage: '1d6',
          damageType: 'Perfurante',
          descriptors: ['PERFURANTE', 'LEVE'],
        },
        {
          instanceId: 'wp-adaga',
          catalogId: 'adaga',
          name: 'Adaga',
          category: 'arma_simples',
          quantity: 1,
          volume: 1,
          damage: '1d4',
          damageType: 'Perfurante',
          range: '9 m',
          descriptors: ['PERFURANTE', 'ARREMESSÁVEL', 'LEVE'],
        },
        {
          instanceId: 'wp-maca',
          catalogId: 'maca',
          name: 'Maça',
          category: 'arma_simples',
          quantity: 1,
          volume: 2,
          damage: '1d6',
          damageType: 'Contundente',
          descriptors: ['CONTUNDENTE'],
        },
      ],
    });
    const sheetWithAttacks: SkyfallSheet = {
      ...base,
      computed: {
        ...base.computed,
        effectiveAttributes: {
          ...base.computed.effectiveAttributes,
          FOR: 3,
        },
        attacks: [
          {
            itemInstanceId: 'wp-espada-curta',
            name: 'Espada Curta',
            attackBonus: 5,
            attackAttribute: 'FOR',
            isProficient: true,
            damageFormula: '1d6+3',
            damageType: 'Perfurante',
            descriptors: ['PERFURANTE', 'LEVE'],
          },
          {
            itemInstanceId: 'wp-adaga',
            name: 'Adaga',
            attackBonus: 5,
            attackAttribute: 'FOR',
            isProficient: true,
            damageFormula: '1d4+3',
            damageType: 'Perfurante',
            range: '9 m',
            descriptors: ['PERFURANTE', 'ARREMESSÁVEL', 'LEVE'],
          },
          {
            itemInstanceId: 'wp-maca',
            name: 'Maça',
            attackBonus: 5,
            attackAttribute: 'FOR',
            isProficient: true,
            damageFormula: '1d6+3',
            damageType: 'Contundente',
            descriptors: ['CONTUNDENTE'],
          },
        ],
      },
    };

    // Apenas a Adaga (LEVE e não equipada) deve ser elegível; dano secundário remove +3 de FOR -> 1d4
    const candidates = getEligibleSecondaryWeaponsForSheet(sheetWithAttacks);
    expect(candidates).toHaveLength(1);
    expect(candidates[0]?.attack.name).toBe('Adaga');
    expect(candidates[0]?.secondaryDamageFormula).toBe('1d4');
    expect(candidates[0]?.addsAttributeToDamage).toBe(false);

    // Com Combate com Duas Armas, mantém o atributo no dano secundário
    const dualCandidates = getEligibleSecondaryWeaponsForSheet({
      ...sheetWithAttacks,
      fightingStyleId: 'estilo-duas-armas',
    });
    expect(dualCandidates[0]?.secondaryDamageFormula).toBe('1d4+3');
    expect(dualCandidates[0]?.addsAttributeToDamage).toBe(true);

    // Fluxo na UI: usar Linguada Mortal abre modal com opção de Atacar com Arma Secundária
    useSheetsStore.setState({
      sheets: {
        [sheetWithAttacks.id]: { ...sheetWithAttacks, __stripped__: true },
      },
      computedCache: {
        [sheetWithAttacks.id]: sheetWithAttacks,
      },
      activeSheetId: sheetWithAttacks.id,
    });

    render(
      <MemoryRouter initialEntries={[`/ficha/${sheetWithAttacks.id}`]}>
        <Routes>
          <Route path="/ficha/:id" element={<SheetPage />} />
        </Routes>
      </MemoryRouter>
    );

    fireEvent.click(screen.getByRole('button', { name: /Habilidades & Talentos/i }));
    fireEvent.click(screen.getByRole('button', { name: /Usar \(2 PE\)/i }));

    const modal = screen.getByRole('dialog', { name: /Usar Linguada Mortal/i });
    expect(within(modal).getByText(/Adaga/i)).toBeInTheDocument();
    expect(within(modal).queryByText(/Espada Curta/i)).not.toBeInTheDocument();
    expect(within(modal).queryByText(/Maça/i)).not.toBeInTheDocument();

    fireEvent.click(
      within(modal).getByRole('button', { name: /Atacar com Arma Secundária/i })
    );

    await waitFor(() => {
      const updated = useSheetsStore.getState().getSheet(sheetWithAttacks.id)!;
      expect(updated.session.currentEp).toBe(13); // 15 - 2 PE
      expect(updated.session.activeEffects).toHaveLength(0); // não cria efeito ativo!

      const rolls = useDiceStore.getState().history;
      expect(rolls.length).toBeGreaterThan(0);
      const lastRoll = rolls[0]!;
      expect(lastRoll.label).toContain('Linguada Mortal (Arma Secundária): Adaga');
      expect(lastRoll.damageDiceFormula).toBe('1d4');
      expect(lastRoll.modifier).toBe(5);
    });
  }, 15000);

  it('Sopro Dracônico usa atributo de conjuração (ou maior entre INT/SAB/CAR), sempre soma proficiência, usa elemento da herança e rola ataque + 2d6 pela aba Ataques', async () => {
    const breathSpec = getCatalogActiveEffectSpec('draco-sangue-draconico')!;

    // Caso 1: Draco Combatente (sem spellcastingAttribute) -> escolhe o maior entre INT(0), SAB(1), CAR(3) = CAR (+3) + prof(+2) = +5
    const dracoCombatenteBase = makeSheet({
      id: 'sheet-draco-1',
      name: 'Ignis Draco',
      legacyId: 'draco',
      heritageId: 'draco-azuis',
      spellcastingAttribute: undefined,
      talentIds: [],
      spellIds: [],
      trickIds: [],
    });
    const dracoCombatente: SkyfallSheet = {
      ...dracoCombatenteBase,
      classLevels: [{ characterLevel: 1, classId: 'combatente', hpGainMethod: 'fixed' }],
      computed: {
        ...dracoCombatenteBase.computed,
        proficiencyBonus: 2,
        classLevelsMap: { combatente: 5, especialista: 0, ocultista: 0 },
        effectiveAttributes: {
          FOR: 3,
          DES: 1,
          CON: 2,
          INT: 0,
          SAB: 1,
          CAR: 3,
        },
        spellAttackBonus: 3, // maior entre INT(0), SAB(1), CAR(3) = 3 (sem proficiência de Ocultista)
      },
    };

    const resolvedCombatente = resolveInstantAttackForSheet(dracoCombatente, breathSpec)!;
    expect(resolvedCombatente.attribute).toBe('CAR');
    expect(resolvedCombatente.attackBonus).toBe(5); // CAR 3 + prof 2
    expect(resolvedCombatente.isProficient).toBe(true);
    expect(resolvedCombatente.damageFormula).toBe('2d6');
    expect(resolvedCombatente.damageType).toBe('Elétrico');

    // Caso 2: Draco Ocultista com spellcastingAttribute INT (+2), mesmo com CAR (+4), usa o atributo de conjuração escolhido (INT)
    const dracoOcultista: SkyfallSheet = {
      ...dracoCombatente,
      heritageId: 'draco-vermelhas',
      spellcastingAttribute: 'INT',
      computed: {
        ...dracoCombatente.computed,
        classLevelsMap: { combatente: 0, especialista: 0, ocultista: 5 },
        effectiveAttributes: {
          ...dracoCombatente.computed.effectiveAttributes,
          INT: 2,
          CAR: 4,
        },
        spellAttackBonus: 5, // INT 2 + prof 2 + 1 bônus mágico
      },
    };

    const resolvedOcultista = resolveInstantAttackForSheet(dracoOcultista, breathSpec)!;
    expect(resolvedOcultista.attribute).toBe('INT');
    expect(resolvedOcultista.attackBonus).toBe(5); // INT 2 + prof 2 + 1 bônus
    expect(resolvedOcultista.damageType).toBe('Ígneo');

    // UI: aparece na aba Ataques e para Escamas Azuis abre modal com modificação Sangue Elétrico (+1 PE -> 3d6 Elétrico)
    useSheetsStore.setState({
      sheets: {
        [dracoCombatente.id]: { ...dracoCombatente, __stripped__: true },
      },
      computedCache: {
        [dracoCombatente.id]: dracoCombatente,
      },
      activeSheetId: dracoCombatente.id,
    });

    render(
      <MemoryRouter initialEntries={[`/ficha/${dracoCombatente.id}`]}>
        <Routes>
          <Route path="/ficha/:id" element={<SheetPage />} />
        </Routes>
      </MemoryRouter>
    );

    expect(screen.getByText('Sopro Dracônico')).toBeInTheDocument();
    expect(screen.getByText('Elétrico')).toBeInTheDocument();

    // 1) Uso base (1 PE -> 2d6 Elétrico)
    fireEvent.click(screen.getByRole('button', { name: /\+5/i }));
    let modal = screen.getByRole('dialog', { name: /Usar Sopro Dracônico/i });
    expect(within(modal).getByText(/Sangue Elétrico/i)).toBeInTheDocument();
    fireEvent.click(within(modal).getByRole('button', { name: /^Usar$/i }));

    await waitFor(() => {
      const updated = useSheetsStore.getState().getSheet(dracoCombatente.id)!;
      expect(updated.session.currentEp).toBe(14); // 15 - 1 PE
      expect(updated.session.activeEffects).toHaveLength(0);

      const lastRoll = useDiceStore.getState().history[0]!;
      expect(lastRoll.label).toBe('Sopro Dracônico (Elétrico)');
      expect(lastRoll.modifier).toBe(5);
      expect(lastRoll.damageDiceFormula).toBe('2d6');
      expect(lastRoll.damageType).toBe('Elétrico');
    });

    // 2) Uso com modificação Sangue Elétrico (+1 PE -> 2 PE total, 2d6 base + 1d6 Elétrico)
    fireEvent.click(screen.getByRole('button', { name: /\+5/i }));
    modal = screen.getByRole('dialog', { name: /Usar Sopro Dracônico/i });
    fireEvent.click(
      within(modal).getByRole('radio', { name: /Sangue Elétrico/i })
    );
    fireEvent.click(within(modal).getByRole('button', { name: /^Usar$/i }));

    await waitFor(() => {
      const updated = useSheetsStore.getState().getSheet(dracoCombatente.id)!;
      expect(updated.session.currentEp).toBe(12); // 14 - 2 PE
      expect(updated.session.activeEffects).toHaveLength(0);

      const lastRoll = useDiceStore.getState().history[0]!;
      expect(lastRoll.label).toBe('Sopro Dracônico (Sangue Elétrico) (Elétrico)');
      expect(lastRoll.damageDiceFormula).toBe('2d6');
      expect(lastRoll.extraDamageDice).toEqual([
        { formula: '1d6', label: 'Sangue Elétrico (Elétrico)' },
      ]);
      expect(lastRoll.damageType).toBe('Elétrico');
    });
  }, 15000);

  it('Armas Dracônicas permite alternar FOR/DES e Garras/Presas/Cauda diretamente no ataque', async () => {
    const base = makeSheet({
      id: 'sheet-draco-natural',
      name: 'Vael Draco',
      legacyId: 'draco',
      heritageId: 'draco-vermelhas',
      talentIds: [],
      spellIds: [],
      trickIds: [],
    });
    const dracoSheet: SkyfallSheet = {
      ...base,
      computed: {
        ...base.computed,
        effectiveAttributes: {
          FOR: 1,
          DES: 4,
          CON: 2,
          INT: 0,
          SAB: 1,
          CAR: 2,
        },
        attacks: [
          {
            itemInstanceId: 'natural-draco-armas-draconicas',
            name: 'Armas Dracônicas',
            attackBonus: 6,
            attackAttribute: 'DES',
            selectableAttributes: ['FOR', 'DES'],
            isProficient: true,
            damageFormula: '1d6+4',
            damageType: 'Cortante',
            damageVariants: [
              { id: 'garras', label: 'Garras', damageType: 'Cortante' },
              { id: 'presas', label: 'Presas', damageType: 'Perfurante' },
              { id: 'cauda', label: 'Cauda', damageType: 'Contundente' },
            ],
            range: '1,5 m',
            isRanged: false,
            isNaturalWeapon: true,
            descriptors: ['DRACO', 'NATURAL', 'LEVE'],
            amplifyNote: 'Ampliar 15+ (+1d6)',
            amplifyThreshold: 15,
            amplifyBonusDice: '1d6',
          },
        ],
      },
    };

    useSheetsStore.setState({
      sheets: { [dracoSheet.id]: { ...dracoSheet, __stripped__: true } },
      computedCache: { [dracoSheet.id]: dracoSheet },
      activeSheetId: dracoSheet.id,
    });

    render(
      <MemoryRouter initialEntries={[`/ficha/${dracoSheet.id}`]}>
        <Routes>
          <Route path="/ficha/:id" element={<SheetPage />} />
        </Routes>
      </MemoryRouter>
    );

    expect(screen.getByText('Armas Dracônicas')).toBeInTheDocument();
    expect(screen.getByText('1d6+4')).toBeInTheDocument();

    // Troca atributo para FOR (+1 -> bônus cai de +6 para +3 e dano para 1d6+1) e variante para Cauda (Contundente)
    fireEvent.click(screen.getByRole('button', { name: 'FOR' }));
    fireEvent.click(screen.getByRole('button', { name: /Cauda \(Contundente\)/i }));
    expect(screen.getByText('1d6+1')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /\+3/i }));

    await waitFor(() => {
      const lastRoll = useDiceStore.getState().history[0]!;
      expect(lastRoll.label).toBe('Ataque: Armas Dracônicas (Cauda)');
      expect(lastRoll.modifier).toBe(3);
      expect(lastRoll.damageDiceFormula).toBe('1d6+1');
      expect(lastRoll.damageType).toBe('Contundente');
    });
  }, 15000);

  it('Frenesi Dracônico é Ação Livre (2 PE), herda Armas Dracônicas + Ataque Poderoso e causa dano do elemento da herança', async () => {
    const frenesiTalent = dataRegistry.getTalentById('draco-frenesi')!;
    expect(resolveTalentExecution(frenesiTalent)).toBe('acao_livre');

    const frenesiSpec = getCatalogActiveEffectSpec('draco-frenesi')!;
    const base = makeSheet({
      id: 'sheet-draco-frenesi',
      name: 'Kael Draco',
      legacyId: 'draco',
      heritageId: 'draco-vermelhas',
      talentIds: ['draco-frenesi'],
      spellIds: [],
      trickIds: [],
    });
    const dracoSheet: SkyfallSheet = {
      ...base,
      computed: {
        ...base.computed,
        effectiveAttributes: {
          FOR: 3,
          DES: 1,
          CON: 2,
          INT: 0,
          SAB: 1,
          CAR: 2,
        },
        attacks: [
          {
            itemInstanceId: 'natural-draco-armas-draconicas',
            name: 'Armas Dracônicas',
            attackBonus: 5,
            attackAttribute: 'FOR',
            selectableAttributes: ['FOR', 'DES'],
            isProficient: true,
            damageFormula: '1d6+3',
            damageType: 'Cortante',
            range: '1,5 m',
            isRanged: false,
            isNaturalWeapon: true,
            descriptors: ['DRACO', 'NATURAL', 'LEVE'],
            amplifyNote: 'Ampliar 15+ (+1d6)',
            amplifyThreshold: 15,
            amplifyBonusDice: '1d6',
          },
        ],
      },
    };

    const resolved = resolveInstantAttackForSheet(dracoSheet, frenesiSpec)!;
    expect(resolved.attackBonus).toBe(5);
    expect(resolved.damageFormula).toBe('1d6+3');
    expect(resolved.damageType).toBe('Ígneo');
    expect(resolved.amplifyThreshold).toBe(15);
    expect(resolved.amplifyBonusDice).toBe('1d6');

    useSheetsStore.setState({
      sheets: { [dracoSheet.id]: { ...dracoSheet, __stripped__: true } },
      computedCache: { [dracoSheet.id]: dracoSheet },
      activeSheetId: dracoSheet.id,
    });

    render(
      <MemoryRouter initialEntries={[`/ficha/${dracoSheet.id}`]}>
        <Routes>
          <Route path="/ficha/:id" element={<SheetPage />} />
        </Routes>
      </MemoryRouter>
    );

    const frenesiCard = screen.getByText('Frenesi Dracônico').closest('div.rounded-md')!;
    fireEvent.click(within(frenesiCard as HTMLElement).getByRole('button', { name: /\+5/i }));

    await waitFor(() => {
      const updated = useSheetsStore.getState().getSheet(dracoSheet.id)!;
      expect(updated.session.currentEp).toBe(13); // 15 - 2 PE
      expect(updated.session.activeEffects).toHaveLength(0);

      const lastRoll = useDiceStore.getState().history[0]!;
      expect(lastRoll.label).toBe('Frenesi Dracônico (Ígneo)');
      expect(lastRoll.damageDiceFormula).toBe('1d6+3');
      expect(lastRoll.damageType).toBe('Ígneo');
      expect(lastRoll.modifier).toBe(5);
    });
  }, 15000);

  it('Presença Dracônica libera a habilidade Impor Presença Dracônica (Reação, 1 PE, Mágico vs CAR proficiente)', async () => {
    const presencaTalent = dataRegistry.getTalentById('draco-presenca')!;
    expect(resolveTalentExecution(presencaTalent)).toBe('reacao');
    expect(presencaTalent.ability?.name).toBe('Impor Presença Dracônica');

    const base = makeSheet({
      id: 'sheet-draco-presenca',
      name: 'Vyr Draco',
      legacyId: 'draco',
      heritageId: 'draco-pretas',
      spellcastingAttribute: undefined,
      talentIds: ['draco-presenca'],
      spellIds: [],
      trickIds: [],
    });
    const dracoSheet: SkyfallSheet = {
      ...base,
      classLevels: [{ characterLevel: 1, classId: 'combatente', hpGainMethod: 'fixed' }],
      computed: {
        ...base.computed,
        proficiencyBonus: 2,
        classLevelsMap: { combatente: 5, especialista: 0, ocultista: 0 },
        effectiveAttributes: {
          FOR: 3,
          DES: 1,
          CON: 2,
          INT: 0,
          SAB: 1,
          CAR: 4,
        },
        spellAttackBonus: 4, // maior entre INT(0), SAB(1), CAR(4) = 4
      },
    };

    useSheetsStore.setState({
      sheets: { [dracoSheet.id]: { ...dracoSheet, __stripped__: true } },
      computedCache: { [dracoSheet.id]: dracoSheet },
      activeSheetId: dracoSheet.id,
    });

    render(
      <MemoryRouter initialEntries={[`/ficha/${dracoSheet.id}`]}>
        <Routes>
          <Route path="/ficha/:id" element={<SheetPage />} />
        </Routes>
      </MemoryRouter>
    );

    // Impor Presença Dracônica NÃO causa dano -> não deve aparecer na aba Ataques, apenas em Habilidades & Talentos
    expect(screen.queryByText('Impor Presença Dracônica')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Habilidades & Talentos/i }));
    expect(screen.getByText(/Habilidade: Impor Presença Dracônica/i)).toBeInTheDocument();

    const presencaCard = screen.getByText('Presença Dracônica').closest('div.rounded-lg')!;
    fireEvent.click(within(presencaCard as HTMLElement).getByRole('button', { name: /Usar \(1 PE\)/i }));

    await waitFor(() => {
      const updated = useSheetsStore.getState().getSheet(dracoSheet.id)!;
      expect(updated.session.currentEp).toBe(14); // 15 - 1 PE
      expect(updated.session.activeEffects).toHaveLength(0);

      const lastRoll = useDiceStore.getState().history[0]!;
      expect(lastRoll.label).toBe('Impor Presença Dracônica');
      expect(lastRoll.modifier).toBe(6); // CAR 4 + prof 2
    });
  }, 15000);

  it('Sopro Dracônico Aprimorado muda o dado do Sopro para d8 (2d8 / 3d8 com Sangue), libera áreas +0 PE e não cria botão duplicado no talento', async () => {
    const soproAprimoradoTalent = dataRegistry.getTalentById('draco-sopro-aprimorado')!;
    expect(buildEffectSpecFromTalent(soproAprimoradoTalent)).toBeUndefined();

    const breathSpec = getCatalogActiveEffectSpec('draco-sangue-draconico')!;
    const base = makeSheet({
      id: 'sheet-draco-sopro-d8',
      name: 'Ignis Aprimorado',
      legacyId: 'draco',
      heritageId: 'draco-vermelhas',
      spellcastingAttribute: undefined,
      talentIds: ['draco-sopro-aprimorado'],
      spellIds: [],
      trickIds: [],
    });
    const dracoSheet: SkyfallSheet = {
      ...base,
      classLevels: [{ characterLevel: 1, classId: 'combatente', hpGainMethod: 'fixed' }],
      computed: {
        ...base.computed,
        proficiencyBonus: 2,
        classLevelsMap: { combatente: 5, especialista: 0, ocultista: 0 },
        effectiveAttributes: {
          FOR: 3,
          DES: 1,
          CON: 2,
          INT: 0,
          SAB: 1,
          CAR: 3,
        },
        spellAttackBonus: 3,
      },
    };

    const resolved = resolveInstantAttackForSheet(dracoSheet, breathSpec)!;
    expect(resolved.damageFormula).toBe('2d8');
    expect(resolved.damageType).toBe('Ígneo');

    useSheetsStore.setState({
      sheets: { [dracoSheet.id]: { ...dracoSheet, __stripped__: true } },
      computedCache: { [dracoSheet.id]: dracoSheet },
      activeSheetId: dracoSheet.id,
    });

    render(
      <MemoryRouter initialEntries={[`/ficha/${dracoSheet.id}`]}>
        <Routes>
          <Route path="/ficha/:id" element={<SheetPage />} />
        </Routes>
      </MemoryRouter>
    );

    // Cartão na aba Ataques já exibe 2d8 automaticamente
    expect(screen.getByText('2d8')).toBeInTheDocument();

    // Abre modal, escolhe Esfera 3 m (+0 PE) + Sangue Ígneo (+1 PE -> 2d8 base + 1d6 herança)
    fireEvent.click(screen.getByRole('button', { name: /\+5/i }));
    const modal = screen.getByRole('dialog', { name: /Usar Sopro Dracônico/i });
    fireEvent.click(within(modal).getByRole('radio', { name: /Esfera de 3 m/i }));
    fireEvent.click(within(modal).getByRole('radio', { name: /Sangue Ígneo.*2d8\+1d6/i }));
    fireEvent.click(within(modal).getByRole('button', { name: /^Usar$/i }));

    await waitFor(() => {
      const updated = useSheetsStore.getState().getSheet(dracoSheet.id)!;
      expect(updated.session.currentEp).toBe(13); // 15 - 2 PE
      const lastRoll = useDiceStore.getState().history[0]!;
      expect(lastRoll.label).toContain('Esfera 3 m (9 m)');
      expect(lastRoll.damageDiceFormula).toBe('2d8');
      expect(lastRoll.extraDamageDice).toEqual([
        { formula: '1d6', label: 'Sangue Ígneo (Ígneo)' },
      ]);
      expect(lastRoll.damageType).toBe('Ígneo');
    });
  }, 15000);

  it('Adaptável (Elfe) marca Catarse com vantagem (2d6kh1) somente nas 2 perícias escolhidas', async () => {
    const elfe = makeSheet({
      id: 'sheet-elfe-adaptavel',
      name: 'Lyra Elfe',
      legacyId: 'elfe',
      heritageId: 'elfe-verao',
      legacySkillChoices: ['arcanismo', 'cultura'],
      talentIds: [],
      spellIds: [],
      trickIds: [],
    });

    useSheetsStore.setState({
      sheets: { [elfe.id]: { ...elfe, __stripped__: true } },
      computedCache: { [elfe.id]: elfe },
      activeSheetId: elfe.id,
    });

    render(
      <MemoryRouter initialEntries={[`/ficha/${elfe.id}`]}>
        <Routes>
          <Route path="/ficha/:id" element={<SheetPage />} />
        </Routes>
      </MemoryRouter>
    );

    // Rola Arcanismo (escolhida em Adaptável) -> catharsisAdvantage = true
    fireEvent.click(screen.getByRole('button', { name: /Arcanismo/i }));
    await waitFor(() => {
      const lastRoll = useDiceStore.getState().history[0]!;
      expect(lastRoll.label).toContain('Arcanismo');
      expect(lastRoll.catharsisAdvantage).toBe(true);
    });

    // Rola Furtividade (NÃO escolhida em Adaptável) -> catharsisAdvantage = undefined
    fireEvent.click(screen.getByRole('button', { name: /Furtividade/i }));
    await waitFor(() => {
      const lastRoll = useDiceStore.getState().history[0]!;
      expect(lastRoll.label).toContain('Furtividade');
      expect(lastRoll.catharsisAdvantage).toBeUndefined();
    });
  }, 15000);

  it('Corte do Verão (Elfe): magia escolhida pelo legado não sofre penalidade arcana de armadura/escudo e não-Ocultista usa maior entre INT/SAB/CAR', async () => {
    const base = makeSheet({
      id: 'sheet-elfe-verao-armor',
      name: 'Aelion Verão',
      legacyId: 'elfe',
      heritageId: 'elfe-verao',
      spellcastingAttribute: undefined,
      talentIds: [],
      trickIds: ['luz'],
      spellIds: ['escudo-arcano', 'curar-ferimentos'],
      legacySpellIds: ['escudo-arcano'],
    });
    const sheetWithArmor: SkyfallSheet = {
      ...base,
      computed: {
        ...base.computed,
        armorArcanePenaltyEp: 3, // armadura + escudo dão +3 PE de penalidade em magias comuns
        effectiveAttributes: {
          FOR: 2,
          DES: 1,
          CON: 2,
          INT: 0,
          SAB: 3,
          CAR: 1,
        },
        spellAttackBonus: 3, // maior entre INT(0), SAB(3), CAR(1)
      },
    };

    useSheetsStore.setState({
      sheets: { [sheetWithArmor.id]: { ...sheetWithArmor, __stripped__: true } },
      computedCache: { [sheetWithArmor.id]: sheetWithArmor },
      activeSheetId: sheetWithArmor.id,
    });

    render(
      <MemoryRouter initialEntries={[`/ficha/${sheetWithArmor.id}`]}>
        <Routes>
          <Route path="/ficha/:id" element={<SheetPage />} />
        </Routes>
      </MemoryRouter>
    );

    fireEvent.click(screen.getByRole('button', { name: /Magias \(3\)/i }));

    // Exibe SAB (maior entre INT/SAB/CAR)
    expect(screen.getByText(/maior entre INT\/SAB\/CAR/i)).toBeInTheDocument();
    expect(screen.getByText(/Legado \(sem pen\. armadura\)/i)).toBeInTheDocument();

    // Escudo Arcano (custo base 1 PE, magia de legado) -> paga 1 PE (SEM +3 PE de armadura!)
    const escudoCard = screen.getByText('Escudo Arcano').closest('div.rounded-lg')!;
    expect(
      within(escudoCard as HTMLElement).getByRole('button', { name: /Ativar \(1 PE\)/i })
    ).toBeInTheDocument();

    // Curar Ferimentos (custo base 1 PE, magia comum) -> paga 1 + 3 = 4 PE!
    const curarSpell = dataRegistry.getSpellById('curar-ferimentos')!;
    const curarCard = screen.getByText('Curar Ferimentos').closest('div.rounded-lg')!;
    expect(
      within(curarCard as HTMLElement).getByRole('button', {
        name: new RegExp(`Conjurar \\(${curarSpell.epCost + 3} PE\\)`, 'i'),
      })
    ).toBeInTheDocument();
  }, 15000);

  it('Eu Tenho ume Parente exibe contador de usos (= proficiência), consome ao ativar, bloqueia em 0 e recarrega', async () => {
    const base = makeSheet({
      id: 'sheet-elfe-parente',
      name: 'Caelum Elfe',
      legacyId: 'elfe',
      heritageId: 'elfe-sem-corte',
      talentIds: ['elfe-parente'],
      spellIds: [],
      trickIds: [],
    });
    const sheetWithProf2: SkyfallSheet = {
      ...base,
      computed: {
        ...base.computed,
        proficiencyBonus: 2,
      },
    };

    useSheetsStore.setState({
      sheets: { [sheetWithProf2.id]: { ...sheetWithProf2, __stripped__: true } },
      computedCache: { [sheetWithProf2.id]: sheetWithProf2 },
      activeSheetId: sheetWithProf2.id,
    });

    render(
      <MemoryRouter initialEntries={[`/ficha/${sheetWithProf2.id}`]}>
        <Routes>
          <Route path="/ficha/:id" element={<SheetPage />} />
        </Routes>
      </MemoryRouter>
    );

    fireEvent.click(screen.getByRole('button', { name: /Habilidades & Talentos/i }));

    const card = screen.getByText('Eu Tenho ume Parente').closest('div.rounded-lg')!;
    const usesBox = within(card as HTMLElement).getByLabelText(/Usos de Eu Tenho ume Parente/i);
    expect(within(usesBox).getByText(/Usos:\s*2\/2/i)).toBeInTheDocument();

    // 1º uso: ativa (2/2 -> 1/2), depois desativa
    fireEvent.click(within(card as HTMLElement).getByRole('button', { name: /^Ativar$/i }));
    await waitFor(() => {
      expect(within(usesBox).getByText(/Usos:\s*1\/2/i)).toBeInTheDocument();
    });
    fireEvent.click(within(card as HTMLElement).getByRole('button', { name: /Desativar/i }));
    await waitFor(() => {
      expect(
        within(card as HTMLElement).getByRole('button', { name: /^Ativar$/i })
      ).toBeInTheDocument();
    });

    // 2º uso: ativa (1/2 -> 0/2), desativa -> botão Ativar fica desabilitado!
    fireEvent.click(within(card as HTMLElement).getByRole('button', { name: /^Ativar$/i }));
    await waitFor(() => {
      expect(within(usesBox).getByText(/Usos:\s*0\/2/i)).toBeInTheDocument();
    });
    fireEvent.click(within(card as HTMLElement).getByRole('button', { name: /Desativar/i }));
    await waitFor(() => {
      expect(
        (within(card as HTMLElement).getByRole('button', { name: /^Ativar$/i }) as HTMLButtonElement)
          .disabled
      ).toBe(true);
    });

    // Clicar em Recarregar volta para 2/2 e reabilita Ativar
    fireEvent.click(within(usesBox).getByRole('button', { name: /Recarregar/i }));
    await waitFor(() => {
      expect(within(usesBox).getByText(/Usos:\s*2\/2/i)).toBeInTheDocument();
      expect(
        (within(card as HTMLElement).getByRole('button', { name: /^Ativar$/i }) as HTMLButtonElement)
          .disabled
      ).toBe(false);
    });
  }, 15000);
});
