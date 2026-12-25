import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import '@testing-library/jest-dom/vitest';
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import type { SkyfallSheet, StoredSkyfallSheet } from '@/types';
import {
  activateEffectOnSheet,
  CORE_SKILLS,
  deactivateEffectOnSheet,
  getCatalogActiveEffectSpec,
  resolveActivationOptions,
  resolveCombinedRollForSheet,
  resolveRollEffectsForSheet,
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

/** Recálculo leve para o mock da API nos testes de UI de Efeitos Ativos */
function mockRecalculate(sheet: SkyfallSheet): SkyfallSheet {
  const activeEffects = sheet.session.activeEffects ?? [];
  let displacement = 9;
  const displacementBreakdown = [{ label: 'Legado (Humani)', value: 9 }];

  const appliedBonuses = activeEffects.flatMap((effect) =>
    effect.bonuses.map((b) => ({
      source: { type: 'active_effect' as const, id: effect.id, label: effect.name },
      target: b.target,
      modifier: b.modifier,
    }))
  );

  for (const effect of activeEffects) {
    for (const b of effect.bonuses) {
      if (b.target.type === 'Displacement' && b.modifier.type === 'Fixed') {
        displacement += b.modifier.value;
        displacementBreakdown.push({ label: effect.name, value: b.modifier.value });
      }
    }
    if (effect.displacementMultiplier && effect.displacementMultiplier !== 1) {
      const multiplied = displacement * effect.displacementMultiplier;
      displacementBreakdown.push({
        label: `${effect.name} (×${effect.displacementMultiplier})`,
        value: multiplied - displacement,
      });
      displacement = multiplied;
    }
  }

  let allProtBonus = 0;
  let rdBonus = 0;
  for (const effect of activeEffects) {
    for (const b of effect.bonuses) {
      if (b.target.type === 'AllProtections' && b.modifier.type === 'Fixed') {
        allProtBonus += b.modifier.value;
      }
      if (b.target.type === 'DamageReduction' && b.modifier.type === 'Fixed') {
        rdBonus += b.modifier.value;
      }
    }
  }

  const protBreakdown = (base: number, attr: string) => {
    const entries = [
      { label: 'Base', value: 10 },
      { label: attr, value: base - 10 },
    ];
    for (const effect of activeEffects) {
      for (const b of effect.bonuses) {
        if (b.target.type === 'AllProtections' && b.modifier.type === 'Fixed') {
          entries.push({ label: effect.name, value: b.modifier.value });
        }
      }
    }
    return entries;
  };

  return {
    ...sheet,
    appliedBonuses,
    computed: {
      ...sheet.computed,
      physicalDamageReduction: rdBonus,
      baseDisplacement: displacement,
      effectiveDisplacement: displacement,
      displacementBreakdown,
      protections: {
        FOR: { total: 11 + allProtBonus, proficient: false, breakdown: protBreakdown(11, 'FOR') },
        DES: { total: 12 + allProtBonus, proficient: true, breakdown: protBreakdown(12, 'DES') },
        CON: { total: 11 + allProtBonus, proficient: false, breakdown: protBreakdown(11, 'CON') },
        INT: { total: 13 + allProtBonus, proficient: true, breakdown: protBreakdown(13, 'INT') },
        SAB: { total: 10 + allProtBonus, proficient: false, breakdown: protBreakdown(10, 'SAB') },
        CAR: { total: 10 + allProtBonus, proficient: false, breakdown: protBreakdown(10, 'CAR') },
      },
    },
  };
}

function makeTestSheet(overrides: Partial<SkyfallSheet> = {}): SkyfallSheet {
  const now = new Date().toISOString();
  const base: SkyfallSheet = {
    id: 'sheet-effects-1',
    schemaVersion: 1,
    enabledPacks: ['core'],
    createdAt: now,
    updatedAt: now,
    name: 'Kael Fugitivo',
    status: 'complete',
    legacyId: 'humani',
    heritageId: 'humani-mortalha',
    backgroundId: 'procurado', // Sempre em Fuga: 1 PE -> +3 m deslocamento!
    level: 1,
    classLevels: [{ characterLevel: 1, classId: 'ocultista', hpGainMethod: 'fixed' }],
    pathIds: [],
    advancedPathIds: [],
    occultistTradition: 'foco',
    spellcastingAttribute: 'INT',
    attributeMethod: 'fixed',
    baseAttributes: { FOR: 1, DES: 2, CON: 1, INT: 3, SAB: 0, CAR: 0 },
    originSkillGrants: ['furtividade'],
    originResistanceGrants: [],
    classSkillGrants: ['arcanismo'],
    aptitudes: [],
    languages: ['Comum'],
    equipmentProficiencies: ['Armas Simples'],
    protectionProficiencies: ['DES', 'INT'],
    talentIds: [],
    spellIds: ['escudo-arcano'],
    trickIds: [],
    customAbilities: [],
    customEffects: [],
    inventory: [],
    wornClothingSlots: {},
    currency: { trocados: 20, pilas: 0, kurmacs: 0 },
    session: {
      currentHp: 7,
      tempHp: 0,
      hitDiceUsed: 0,
      currentEp: 3,
      tempEp: 1,
      catharsis: 1,
      shadowPointsSpent: 0,
      deathSavesFailed: 0,
      shortRestsSinceLong: 0,
      activeConditionIds: [],
      activeEffects: [],
    },
    actionHistory: [],
    appliedBonuses: [],
    computed: {
      proficiencyBonus: 2,
      effectiveAttributes: { FOR: 1, DES: 2, CON: 1, INT: 3, SAB: 0, CAR: 0 },
      protections: {
        FOR: { total: 11, proficient: false, breakdown: [] },
        DES: { total: 12, proficient: true, breakdown: [] },
        CON: { total: 11, proficient: false, breakdown: [] },
        INT: { total: 13, proficient: true, breakdown: [] },
        SAB: { total: 10, proficient: false, breakdown: [] },
        CAR: { total: 10, proficient: false, breakdown: [] },
      },
      maxHp: 7,
      hpBreakdown: [],
      hitDiceByClass: {
        combatente: { count: 0, die: 10 },
        especialista: { count: 0, die: 8 },
        ocultista: { count: 1, die: 6 },
      },
      totalHitDice: 1,
      maxEp: 3,
      epBreakdown: [],
      maxModificationEp: 2,
      physicalDamageReduction: 0,
      rdBreakdown: [],
      armorArcanePenaltyEp: 0,
      resistances: [],
      immunities: [],
      vulnerabilities: [],
      initiative: 2,
      size: 'Médio',
      baseDisplacement: 9,
      effectiveDisplacement: 9,
      displacementBreakdown: [{ label: 'Legado (Humani)', value: 9 }],
      specialMovements: {},
      usedVolume: 0,
      maxVolume: 19,
      isOverloaded: false,
      isAboveHardVolumeLimit: false,
      usedArcaneFragments: 0,
      arcaneFragmentLimit: 4,
      isOverFragmentLimit: false,
      intBonusChoicesAllowed: 1,
      skills: makeSkillsRecord(),
      spellAttackBonus: 5,
      attacks: [],
      classLevelsMap: { combatente: 0, especialista: 0, ocultista: 1 },
      shadowHealingStatus: 'normal',
    },
    ...overrides,
  };
  return mockRecalculate(base);
}

describe('Efeitos Ativos e Ativação de Habilidades com gasto de PE', () => {
  beforeEach(() => {
    const initial = makeTestSheet();
    const { computed: _c, appliedBonuses: _b, ...rest } = initial;
    useSheetsStore.setState({
      sheets: { [initial.id]: { ...rest, __stripped__: true } },
      computedCache: { [initial.id]: initial },
      activeSheetId: initial.id,
      engineError: null,
    });

    setRulesApiFetch(
      vi.fn(async (input, init) => {
        const url = String(input);
        const body = init?.body ? JSON.parse(String(init.body)) : {};
        if (url.endsWith('/api/v1/sheets/validate-and-save')) {
          const recalculated = mockRecalculate(body.sheet as SkyfallSheet);
          const { computed: _c2, appliedBonuses: _b2, ...rest2 } = recalculated;
          const stored: StoredSkyfallSheet = { ...rest2, __stripped__: true };
          return new Response(
            JSON.stringify({
              sheet: recalculated,
              stored,
              summary: { name: recalculated.name, level: recalculated.level },
              validation: { valid: true, errors: [], warnings: [] },
            }),
            { status: 200, headers: { 'Content-Type': 'application/json' } }
          );
        }
        return new Response(JSON.stringify({ error: { message: 'Not mocked' } }), {
          status: 404,
        });
      })
    );
  });

  afterEach(() => {
    cleanup();
    setRulesApiFetch(null);
  });

  it('gasta PE temporário primeiro e depois PE atual ao ativar habilidade, bloqueando se PE insuficiente', () => {
    const sheet = makeTestSheet({
      session: {
        ...makeTestSheet().session,
        currentEp: 2,
        tempEp: 1,
      },
    });
    const fuga = getCatalogActiveEffectSpec('bg-sempre-em-fuga')!;
    const escudo = getCatalogActiveEffectSpec('escudo-arcano')!;
    const enoch = getCatalogActiveEffectSpec('velocidade-de-enoch')!;

    // 1 PE -> consome tempEp (1 -> 0), mantém currentEp = 2
    const res1 = activateEffectOnSheet(sheet, fuga);
    expect(res1.ok).toBe(true);
    expect(res1.epSpent).toBe(1);
    expect(res1.sheet.session.tempEp).toBe(0);
    expect(res1.sheet.session.currentEp).toBe(2);
    expect(res1.sheet.session.activeEffects).toHaveLength(1);

    // 3 PE (Enoch) com apenas 2 PE disponíveis -> bloqueia!
    const resFail = activateEffectOnSheet(res1.sheet, enoch);
    expect(resFail.ok).toBe(false);
    expect(resFail.error).toMatch(/PE insuficiente/i);

    // 1 PE (Escudo Arcano) -> consome currentEp (2 -> 1)
    const res2 = activateEffectOnSheet(res1.sheet, escudo);
    expect(res2.ok).toBe(true);
    expect(res2.sheet.session.currentEp).toBe(1);
    expect(res2.sheet.session.activeEffects).toHaveLength(2);

    // Desativar Sempre em Fuga remove apenas o efeito escolhido
    const afterDeactivate = deactivateEffectOnSheet(res2.sheet, 'bg-sempre-em-fuga');
    expect(afterDeactivate.session.activeEffects).toHaveLength(1);
    expect(afterDeactivate.session.activeEffects?.[0]?.sourceId).toBe('escudo-arcano');
  });

  it('ativa "Sempre em Fuga" na aba Habilidades, gasta 1 PE, ajusta deslocamento para 12 m e permite desativar no campo Efeitos Ativos', async () => {
    render(
      <MemoryRouter initialEntries={['/ficha/sheet-effects-1']}>
        <Routes>
          <Route path="/ficha/:id" element={<SheetPage />} />
        </Routes>
      </MemoryRouter>
    );

    // Deslocamento inicial é 9 m
    expect(screen.getByText('9 m')).toBeInTheDocument();
    expect(screen.getByText('Efeitos Ativos (0)')).toBeInTheDocument();

    // Abre a aba Habilidades & Talentos e ativa "Sempre em Fuga" (1 PE -> +3 m)
    fireEvent.click(screen.getByRole('button', { name: /Habilidades & Talentos/i }));
    expect(screen.getByText('Sempre em Fuga')).toBeInTheDocument();

    const activateBtn = screen.getByRole('button', { name: /Ativar \(1 PE\)/i });
    fireEvent.click(activateBtn);

    // Efeito aparece no campo de Efeitos Ativos
    await waitFor(() => {
      expect(screen.getAllByText('Efeitos Ativos (1)').length).toBeGreaterThanOrEqual(1);
    });

    // Volta para Perícias & Combate e verifica que o deslocamento está ajustado para 12 m
    fireEvent.click(screen.getByRole('button', { name: /Perícias & Combate/i }));
    expect(screen.getByText('12 m')).toBeInTheDocument();

    // PE temporário (1) foi gasto automaticamente (tempEp = 0, currentEp = 3)
    const current = useSheetsStore.getState().getSheet('sheet-effects-1');
    expect(current?.session.tempEp).toBe(0);
    expect(current?.session.currentEp).toBe(3);

    // Desativa o efeito diretamente pelo botão × no campo de Efeitos Ativos
    fireEvent.click(screen.getByRole('button', { name: /Desativar efeito Sempre em Fuga/i }));

    await waitFor(() => {
      expect(screen.getByText('Efeitos Ativos (0)')).toBeInTheDocument();
      expect(screen.getByText('9 m')).toBeInTheDocument();
    });
  });

  it('permite abrir o modal Efeitos Ativos, visualizar estado vazio e criar/ativar um efeito personalizado na aba Meus Efeitos', async () => {
    render(
      <MemoryRouter initialEntries={['/ficha/sheet-effects-1']}>
        <Routes>
          <Route path="/ficha/:id" element={<SheetPage />} />
        </Routes>
      </MemoryRouter>
    );

    // Clica no campo central Efeitos Ativos (0) para abrir o modal
    fireEvent.click(screen.getByRole('button', { name: /Efeitos Ativos \(0\)/i }));

    // Verifica modal e estado vazio com as 3 abas
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByText(/Nenhum efeito ativo\./i)).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: /^Ativos/i })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: /^Adicionar/i })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: /^Meus Efeitos/i })).toBeInTheDocument();

    // Muda para aba "Meus Efeitos" e cria um bônus personalizado de +3 m por 1 PE
    fireEvent.click(screen.getByRole('tab', { name: /^Meus Efeitos/i }));

    fireEvent.change(screen.getByPlaceholderText(/Passo Veloz/i), {
      target: { value: 'Botas Aladas' },
    });
    fireEvent.change(screen.getByLabelText(/Custo \(PE\)/i), {
      target: { value: '1' },
    });
    fireEvent.change(screen.getByLabelText(/Valor do modificador/i), {
      target: { value: '3' },
    });

    fireEvent.click(screen.getByRole('button', { name: /Salvar e Ativar/i }));

    await waitFor(() => {
      expect(screen.getByRole('tab', { name: /Ativos \(1\)/i })).toBeInTheDocument();
    });

    // Fecha o modal e confere o deslocamento atualizado para 12 m
    fireEvent.click(screen.getByRole('button', { name: /^Fechar$/i }));
    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
      expect(screen.getByText('12 m')).toBeInTheDocument();
    });
  });

  it('mostra apenas aumentos aos quais o personagem tem acesso conforme trilha avançada e limite de modificação', () => {
    const ermosSpec = getCatalogActiveEffectSpec('ermos-init')!;

    // Sem trilha avançada -> apenas a opção base (1 opção -> ativa direto sem modal)
    const baseSheet = makeTestSheet({
      pathIds: ['protetor-dos-ermos'],
      advancedPathIds: [],
    });
    expect(resolveActivationOptions(baseSheet, ermosSpec)).toHaveLength(1);

    // Com trilha avançada e maxModificationEp = 2 -> libera +1 PE e +2 PE, mas NÃO +3 PE
    const advMod2 = makeTestSheet({
      pathIds: ['protetor-dos-ermos'],
      advancedPathIds: ['protetor-dos-ermos'],
      computed: {
        ...makeTestSheet().computed,
        maxModificationEp: 2,
      },
    });
    const optsMod2 = resolveActivationOptions(advMod2, ermosSpec);
    expect(optsMod2.map((o) => o.id)).toEqual(['base', 'ermos-rd', 'ermos-extra']);

    // Com maxModificationEp = 3 -> libera também a opção combinada de +3 PE
    const advMod3 = makeTestSheet({
      pathIds: ['protetor-dos-ermos'],
      advancedPathIds: ['protetor-dos-ermos'],
      computed: {
        ...makeTestSheet().computed,
        maxModificationEp: 3,
      },
    });
    const optsMod3 = resolveActivationOptions(advMod3, ermosSpec);
    expect(optsMod3.map((o) => o.id)).toEqual([
      'base',
      'ermos-rd',
      'ermos-extra',
      'ermos-rd-extra',
    ]);
  });

  it('exibe modal de seleção ao ativar habilidade aprimorável, gasta PE da opção escolhida e aplica o bônus na ficha', async () => {
    const advSheet = makeTestSheet({
      id: 'sheet-adv-1',
      backgroundId: 'aristocrata',
      pathIds: ['protetor-dos-ermos'],
      advancedPathIds: ['protetor-dos-ermos'],
      session: {
        ...makeTestSheet().session,
        currentEp: 5,
        tempEp: 0,
      },
      computed: {
        ...makeTestSheet().computed,
        maxEp: 6,
        maxModificationEp: 2,
      },
    });
    const { computed: _c, appliedBonuses: _b, ...rest } = advSheet;
    useSheetsStore.setState({
      sheets: { [advSheet.id]: { ...rest, __stripped__: true } },
      computedCache: { [advSheet.id]: advSheet },
      activeSheetId: advSheet.id,
      engineError: null,
    });

    render(
      <MemoryRouter initialEntries={['/ficha/sheet-adv-1']}>
        <Routes>
          <Route path="/ficha/:id" element={<SheetPage />} />
        </Routes>
      </MemoryRouter>
    );

    // Abre Habilidades & Talentos e clica em Ativar em Adaptabilidade Natural
    fireEvent.click(screen.getByRole('button', { name: /Habilidades & Talentos/i }));
    const activateBtns = screen.getAllByRole('button', { name: /Ativar \(1 PE\)/i });
    fireEvent.click(activateBtns[0]!);

    // Modal "USAR ADAPTABILIDADE NATURAL" aparece com as opções desbloqueadas
    const modal = screen.getByRole('dialog', {
      name: /Usar Adaptabilidade Natural/i,
    });
    expect(modal).toBeInTheDocument();
    expect(within(modal).getByText(/PE atual:/i)).toBeInTheDocument();
    expect(within(modal).getByText('Custo: 1 PE')).toBeInTheDocument();
    expect(within(modal).getByText('Custo: 2 PE')).toBeInTheDocument();

    // Seleciona a versão aumentada (+2 de Redução de Dano física — Custo: 2 PE)
    const rdRadio = within(modal).getByRole('radio', {
      name: /\+2 de Redução de Dano física/i,
    });
    fireEvent.click(rdRadio);
    fireEvent.click(within(modal).getByRole('button', { name: /^Usar$/i }));

    // Fecha modal, gasta 2 PE (5 -> 3), ativa "Adaptabilidade Natural (+2 RD)" e aumenta RD para 2
    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
      const updated = useSheetsStore.getState().getSheet('sheet-adv-1');
      expect(updated?.session.currentEp).toBe(3);
      expect(updated?.session.activeEffects?.[0]?.name).toBe(
        'Adaptabilidade Natural (+2 RD)'
      );
      expect(updated?.computed.physicalDamageReduction).toBe(2);
    });
  });

  it('aplica vantagem automática ao ativar "Inflar" (Bufonin) em CAR (Intimidação/Diplomacia) na UI e não aplica em outras perícias', async () => {
    const rolledSpecs: Array<Record<string, unknown>> = [];
    const bufoninSheet = makeTestSheet({
      id: 'sheet-bufonin-1',
      name: 'Grok Bufonin',
      legacyId: 'anuro',
      heritageId: 'anuro-bufonin',
      backgroundId: 'aristocrata',
      session: {
        ...makeTestSheet().session,
        currentEp: 3,
        tempEp: 0,
      },
    });
    const { computed: _c, appliedBonuses: _b, ...rest } = bufoninSheet;
    useSheetsStore.setState({
      sheets: { [bufoninSheet.id]: { ...rest, __stripped__: true } },
      computedCache: { [bufoninSheet.id]: bufoninSheet },
      activeSheetId: bufoninSheet.id,
      engineError: null,
    });
    useDiceStore.setState({ advantageMode: 'normal', history: [], isOpen: false });

    setRulesApiFetch(
      vi.fn(async (input, init) => {
        const url = String(input);
        const body = init?.body ? JSON.parse(String(init.body)) : {};
        if (url.endsWith('/api/v1/sheets/validate-and-save')) {
          const recalculated = mockRecalculate(body.sheet as SkyfallSheet);
          const { computed: _c2, appliedBonuses: _b2, ...rest2 } = recalculated;
          const stored: StoredSkyfallSheet = { ...rest2, __stripped__: true };
          return new Response(
            JSON.stringify({
              sheet: recalculated,
              stored,
              summary: { name: recalculated.name, level: recalculated.level },
              validation: { valid: true, errors: [], warnings: [] },
            }),
            { status: 200, headers: { 'Content-Type': 'application/json' } }
          );
        }
        if (url.endsWith('/api/v1/dice/roll')) {
          rolledSpecs.push(body);
          return new Response(
            JSON.stringify({
              result: {
                id: `roll-${rolledSpecs.length}`,
                timestamp: new Date().toISOString(),
                label: body.label,
                kind: body.kind,
                diceCount: 1,
                diceSides: 20,
                rolls: body.advantage === 'advantage' ? [7, 18] : [11],
                chosenRoll: body.advantage === 'advantage' ? 18 : 11,
                modifier: body.modifier,
                catharsisInterventions: [],
                total: (body.advantage === 'advantage' ? 18 : 11) + body.modifier,
                naturalD20: body.advantage === 'advantage' ? 18 : 11,
                isCriticalHit: false,
                isCriticalMiss: false,
                triggeredAmplify: false,
                advantage: body.advantage ?? 'normal',
                appliedEffectLabels: body.appliedEffectLabels,
              },
            }),
            { status: 200, headers: { 'Content-Type': 'application/json' } }
          );
        }
        return new Response(JSON.stringify({ error: { message: 'Not mocked' } }), {
          status: 404,
        });
      })
    );

    render(
      <MemoryRouter initialEntries={['/ficha/sheet-bufonin-1']}>
        <Routes>
          <Route path="/ficha/:id" element={<SheetPage />} />
        </Routes>
      </MemoryRouter>
    );

    // Abre Habilidades & Talentos e ativa "Inflar" (1 PE)
    fireEvent.click(screen.getByRole('button', { name: /Habilidades & Talentos/i }));
    expect(screen.getByText('Inflar')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Ativar \(1 PE\)/i }));

    await waitFor(() => {
      expect(screen.getAllByText('Efeitos Ativos (1)').length).toBeGreaterThanOrEqual(1);
    });

    // Volta para Perícias & Combate: Intimidação e Diplomacia exibem badge Vantagem
    fireEvent.click(screen.getByRole('button', { name: /Perícias & Combate/i }));
    expect(screen.getAllByText('Vantagem')).toHaveLength(2);

    // Rola Intimidação (CAR) -> deve rolar com Vantagem automaticamente!
    fireEvent.click(screen.getByRole('button', { name: /Intimidação/i }));
    await waitFor(() => {
      expect(rolledSpecs).toHaveLength(1);
    });
    expect(rolledSpecs[0]?.advantage).toBe('advantage');
    expect(rolledSpecs[0]?.appliedEffectLabels).toEqual(['Vantagem: Inflar']);

    // Troca o atributo de Intimidação para FOR -> Inflar é apenas para CAR (Intimidação/Diplomacia)
    fireEvent.change(screen.getByLabelText('Atributo para Intimidação'), {
      target: { value: 'FOR' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Intimidação/i }));
    await waitFor(() => {
      expect(rolledSpecs).toHaveLength(2);
    });
    expect(rolledSpecs[1]?.advantage).toBe('normal');

    // Rola Furtividade (DES) -> não recebe vantagem de Inflar
    fireEvent.click(screen.getByRole('button', { name: /Furtividade/i }));
    await waitFor(() => {
      expect(rolledSpecs).toHaveLength(3);
    });
    expect(rolledSpecs[2]?.advantage).toBe('normal');
  });

  it('resolve vantagens, desvantagens, cancelamento, dados bônus e consumo automático de habilidades e magias temporárias', () => {
    const base = makeTestSheet({
      level: 5,
      computed: {
        ...makeTestSheet().computed,
        classLevelsMap: { combatente: 0, especialista: 5, ocultista: 0 },
      },
    });

    // 1. Escuridão -> vantagem em DES (Furtividade), mas não em Percepção
    const withEscuridao = activateEffectOnSheet(
      base,
      getCatalogActiveEffectSpec('escuridao')!,
      { spendEp: false }
    ).sheet;
    expect(
      resolveRollEffectsForSheet(withEscuridao, {
        kind: 'test',
        attribute: 'DES',
        skillId: 'furtividade',
      }).effectAdvantage
    ).toBe('advantage');
    expect(
      resolveRollEffectsForSheet(withEscuridao, {
        kind: 'test',
        attribute: 'SAB',
        skillId: 'percepcao',
      }).effectAdvantage
    ).toBe('normal');

    // 2. Eureka -> efeito temporário (não instantOnly), dá vantagem em INT/SAB e marca consumeOnRoll
    const eurekaSpec = getCatalogActiveEffectSpec('bg-eureka')!;
    expect(eurekaSpec.instantOnly).toBeFalsy();
    const withEureka = activateEffectOnSheet(base, eurekaSpec, { spendEp: false }).sheet;
    const eurekaInt = resolveRollEffectsForSheet(withEureka, {
      kind: 'test',
      attribute: 'INT',
      skillId: 'arcanismo',
    });
    expect(eurekaInt.effectAdvantage).toBe('advantage');
    expect(eurekaInt.consumedEffectIds).toHaveLength(1);
    const eurekaFor = resolveRollEffectsForSheet(withEureka, {
      kind: 'test',
      attribute: 'FOR',
      skillId: 'preparo_fisico',
    });
    expect(eurekaFor.effectAdvantage).toBe('normal');
    expect(eurekaFor.consumedEffectIds).toHaveLength(0);

    // 3. Orientação (+1d4) e Rato de Biblioteca (+1d8 no nv.5 de Especialista) em teste de INT
    const withOrientAndRato = activateEffectOnSheet(
      activateEffectOnSheet(base, getCatalogActiveEffectSpec('orientacao')!, {
        spendEp: false,
      }).sheet,
      getCatalogActiveEffectSpec('esp-rato-biblioteca')!,
      { spendEp: false }
    ).sheet;
    const intRoll = resolveCombinedRollForSheet(withOrientAndRato, {
      kind: 'test',
      attribute: 'INT',
      skillId: 'arcanismo',
    });
    expect(intRoll.bonusDice).toEqual([
      { formula: '1d4', label: 'Orientação' },
      { formula: '1d8', label: 'Rato de Biblioteca' },
    ]);
    expect(intRoll.consumedEffectIds).toHaveLength(2);

    // 4. Invisibilidade da Testemunha -> condição Invisível concede vantagem em ataques
    const withInvis = activateEffectOnSheet(
      base,
      getCatalogActiveEffectSpec('invisibilidade-da-testemunha')!,
      { spendEp: false }
    ).sheet;
    expect(
      resolveRollEffectsForSheet(withInvis, {
        kind: 'attack',
        attribute: 'DES',
        isWeaponAttack: true,
      }).effectAdvantage
    ).toBe('advantage');

    // 5. Cancelamento Vantagem + Desvantagem (Inflar + Envenenado = normal)
    const withInflarAndPoison: SkyfallSheet = {
      ...activateEffectOnSheet(
        base,
        getCatalogActiveEffectSpec('anuro-bufonin-inflar')!,
        { spendEp: false }
      ).sheet,
      session: {
        ...activateEffectOnSheet(
          base,
          getCatalogActiveEffectSpec('anuro-bufonin-inflar')!,
          { spendEp: false }
        ).sheet.session,
        activeConditionIds: ['envenenado'],
      },
    };
    const cancelled = resolveCombinedRollForSheet(withInflarAndPoison, {
      kind: 'test',
      attribute: 'CAR',
      skillId: 'diplomacia',
    });
    expect(cancelled.advantage).toBe('normal');
    expect(cancelled.appliedEffectLabels[0]).toMatch(/anulada por Desvantagem/i);

    // 6. Sorriso de Sa'Al base consome ao rolar CAR; versão Contínua (+1 PC) não consome
    const sorrisoOpts = resolveActivationOptions(
      base,
      getCatalogActiveEffectSpec('sorriso-de-sa-al')!,
      { spendEp: false }
    );
    expect(sorrisoOpts).toHaveLength(2);
    expect(sorrisoOpts[0]?.resolvedSpec.consumeOnRoll).toBe(true);
    expect(sorrisoOpts[1]?.resolvedSpec.consumeOnRoll).toBe(false);

    // 7. Aura Divina (Devoto) desbloqueia opção mecânica da Deusa escolhida (A Ordem -> +1 RD)
    const devotoSheet = makeTestSheet({ deityId: 'ordem' });
    const devotoOpts = resolveActivationOptions(
      devotoSheet,
      getCatalogActiveEffectSpec('devoto-init')!,
      { spendEp: false }
    );
    expect(devotoOpts.some((o) => o.id === 'devoto-aura-ordem')).toBe(true);
  });
});
