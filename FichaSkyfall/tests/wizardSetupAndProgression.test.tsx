import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { dataRegistry } from '@/data/registry';
import { SetupStep } from '@/components/wizard/steps/SetupStep';
import { AttributesStep } from '@/components/wizard/steps/AttributesStep';
import { ProgressionStep } from '@/components/wizard/steps/ProgressionStep';
import { SpellsStep } from '@/components/wizard/steps/SpellsStep';
import {
  SkyfallExecutionIcon,
  SkyfallFeatureCard,
  SkyfallModificationIcon,
  type InspectedWizardCard,
} from '@/components/shared/SkyfallFeatureCard';
import { WizardPage } from '@/pages/WizardPage';
import { rulesApi } from '@/services';
import { useEntitlementsStore } from '@/store/useEntitlementsStore';
import { useSheetsStore } from '@/store/useSheetsStore';
import {
  DEFAULT_CAMPAIGN_RESTRICTIONS,
  type Campaign,
  type CreationStepId,
  type CreationWizardState,
  type SkyfallSheet,
  type WizardEvaluationResult,
  type WizardProgressionLevelEvaluation,
} from '@/types';

function makeBaseWizardState(
  overrides: Partial<CreationWizardState> = {}
): CreationWizardState {
  return {
    targetLevel: 1,
    enabledPacks: ['core'],
    attributeMethod: 'fixed',
    baseAttributes: { FOR: 3, DES: 2, CON: 2, INT: 1, SAB: 0, CAR: -1 },
    fixedBonusAttribute: 'CON',
    ...overrides,
  };
}

function makeMockWizardEval(state: CreationWizardState): WizardEvaluationResult {
  const targetLevel = Math.max(1, Math.min(12, state.targetLevel ?? 1));
  const steps: CreationStepId[] = [
    'setup',
    'legacy',
    'background',
    'class',
    'attributes',
    ...(state.classId === 'ocultista' ? (['spells'] as const) : []),
    ...(targetLevel > 1 ? (['progression'] as const) : []),
    'equipment',
    'details',
  ];

  const legacy = state.legacyId ? dataRegistry.getLegacyById(state.legacyId) : undefined;
  const legacyComplete = Boolean(
    legacy && state.heritageId && legacy.heritages.some((h) => h.id === state.heritageId)
  );

  const progressionLevels: WizardProgressionLevelEvaluation[] | undefined =
    targetLevel > 1
      ? Array.from({ length: targetLevel - 1 }, (_, i) => {
          const lvl = i + 2;
          const rawSel = state.levelUpSelections?.[i];
          const effectiveClassId = rawSel?.classId ?? state.classId ?? 'combatente';
          const needsPath = lvl === 2;
          const issues = [];
          if (lvl >= 3 && !rawSel?.classId) {
            issues.push({
              field: `levelUpSelections[${i}].classId`,
              code: 'CLASS_REQUIRED',
              message: `Nível ${lvl}: escolha a classe deste nível.`,
              severity: 'error' as const,
            });
          }
          if (!rawSel?.hpGainMethod) {
            issues.push({
              field: `levelUpSelections[${i}].hpGainMethod`,
              code: 'HP_GAIN_METHOD_REQUIRED',
              message: `Nível ${lvl}: escolha o ganho de PV.`,
              severity: 'error' as const,
            });
          }
          if (needsPath && !rawSel?.chosenPathId) {
            issues.push({
              field: 'levelUpSelections[0].chosenPathId',
              code: 'PATH_REQUIRED',
              message: 'Nível 2: escolha uma Trilha obrigatória.',
              severity: 'error' as const,
            });
          }
          return {
            characterLevel: lvl,
            selection: rawSel ?? (lvl === 2 ? { classId: effectiveClassId } : {}),
            requirements: {
              nextCharacterLevel: lvl,
              chosenClassId: effectiveClassId,
              nextClassLevel: lvl,
              canMulticlass: lvl >= 3,
              isFirstLevelInMulticlass: false,
              needsPathSelection: needsPath,
              grantsExpandedTalent: false,
              needsAdvancedOrSecondPath: lvl === 7,
              needsTalentSelection: [4, 6, 8, 10, 12].includes(lvl),
              grantsHeroiAvancadoAttr: lvl === 7,
              newSpellsCount: 0,
              newTricksCount: 0,
              needsOccultistSetup: false,
            },
            eligibleTalents: dataRegistry.getClassById('combatente')!.talents,
            availablePaths: dataRegistry.getPaths().map((p) => ({
              id: p.id,
              name: p.name,
              category: p.category,
              summary: p.summary,
            })),
            existingPathIds: i > 0 && state.levelUpSelections?.[0]?.chosenPathId
              ? [state.levelUpSelections[0].chosenPathId]
              : [],
            existingSpellIds: [],
            existingTrickIds: [],
            baseAttributesBeforeLevel: state.baseAttributes,
            effectiveConBeforeLevel: state.baseAttributes.CON,
            valid: issues.length === 0,
            issues,
          };
        })
      : undefined;

  return {
    steps,
    stepStatuses: {
      setup: true,
      legacy: legacyComplete,
      background: Boolean(state.backgroundId),
      class: Boolean(state.classId),
      attributes: true,
      spells: true,
      progression: progressionLevels ? progressionLevels.every((l) => l.valid) : true,
      equipment: true,
      details: Boolean(state.name?.trim()),
    },
    canFinish: false,
    fixedAttributesValidation: { valid: true },
    intBonusAllowed: 1,
    maxVolume: 25,
    usedVolume: 0,
    occultistSpellsExpected: null,
    ...(progressionLevels ? { progressionLevels } : {}),
    preview: {
      level: targetLevel,
      computed: {
        maxHp: 10 + targetLevel * 6,
        maxEp: targetLevel * 3,
        proficiencyBonus: targetLevel >= 9 ? 4 : targetLevel >= 5 ? 3 : 2,
        effectiveDisplacement: 9,
        usedVolume: 0,
        maxVolume: 25,
        arcaneFragmentLimit: 3,
        protections: {
          FOR: { total: 13, proficient: false, breakdown: [] },
          DES: { total: 12, proficient: false, breakdown: [] },
          CON: { total: 12, proficient: false, breakdown: [] },
          INT: { total: 11, proficient: false, breakdown: [] },
          SAB: { total: 10, proficient: false, breakdown: [] },
          CAR: { total: 9, proficient: false, breakdown: [] },
        },
      },
    } as unknown as SkyfallSheet,
  };
}

describe('Etapa 0 (SetupStep) — nível da personagem e expansões desbloqueadas', () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
    useSheetsStore.getState().clearWizardDraft();
    useEntitlementsStore.setState({
      ownedPacks: [],
      loading: false,
      loaded: false,
      devSimulateNormalUser: false,
    });
  });

  it('inicia no nível 1 por padrão e oculta totalmente o campo de expansões para quem não possui expansões desbloqueadas', () => {
    const onChange = vi.fn();
    const onToggleExpansion = vi.fn();

    render(
      <SetupStep
        state={makeBaseWizardState()}
        onChange={onChange}
        unlockedExpansions={[]}
        onToggleExpansion={onToggleExpansion}
      />
    );

    const levelGroup = screen.getByRole('group', {
      name: /Selecionar nível da personagem/i,
    });
    const lv1Btn = within(levelGroup).getByRole('button', { name: /Nv\.\s*1$/i });
    const lv5Btn = within(levelGroup).getByRole('button', { name: /Nv\.\s*5$/i });

    expect(lv1Btn.getAttribute('aria-pressed')).toBe('true');
    expect(lv5Btn.getAttribute('aria-pressed')).toBe('false');
    expect(screen.queryByText(/Expansões Disponíveis/i)).toBeNull();

    // Seleciona nível 5
    fireEvent.click(lv5Btn);
    expect(onChange).toHaveBeenCalledWith(
      expect.objectContaining({ targetLevel: 5 })
    );
  });

  it('exibe o campo de expansões apenas para quem possui expansões desbloqueadas e permite ativá-las', () => {
    const onToggleExpansion = vi.fn();

    render(
      <SetupStep
        state={makeBaseWizardState()}
        onChange={vi.fn()}
        unlockedExpansions={['codinome-ampulheta']}
        onToggleExpansion={onToggleExpansion}
      />
    );

    expect(screen.getByText(/Expansões Disponíveis/i)).toBeTruthy();
    expect(screen.getByText(/Codinome Ampulheta/i)).toBeTruthy();
    expect(screen.queryByText(/Sinfonia do Sangue Macabro/i)).toBeNull();

    fireEvent.click(screen.getByText(/Codinome Ampulheta/i));
    expect(onToggleExpansion).toHaveBeenCalledWith('codinome-ampulheta');
  });

  it('pré-preenche com o nível sugerido da campanha mas permite alterar livremente e oculta o campo de expansões avulsas', () => {
    const campaign: Campaign = {
      id: 'camp-lv4',
      ownerId: 'u1',
      name: 'Crônicas de Opath',
      startingLevel: 4,
      restrictions: {
        ...DEFAULT_CAMPAIGN_RESTRICTIONS,
        enabledPacks: ['core', 'sangue-macabro'],
      },
      inviteToken: 'tok-lv4',
      status: 'active',
      createdAt: '2026-12-28T00:00:00Z',
    };

    const onChange = vi.fn();
    render(
      <SetupStep
        state={makeBaseWizardState({ targetLevel: undefined })}
        onChange={onChange}
        unlockedExpansions={['sangue-macabro', 'codinome-ampulheta']}
        onToggleExpansion={vi.fn()}
        campaign={campaign}
      />
    );

    const levelGroup = screen.getByRole('group', {
      name: /Selecionar nível da personagem/i,
    });
    expect(
      within(levelGroup).getByRole('button', { name: /Nv\.\s*4$/i }).getAttribute('aria-pressed')
    ).toBe('true');
    expect(screen.queryByText(/Expansões Disponíveis/i)).toBeNull();

    fireEvent.click(within(levelGroup).getByRole('button', { name: /Nv\.\s*6$/i }));
    expect(onChange).toHaveBeenCalledWith(
      expect.objectContaining({ targetLevel: 6 })
    );
  });
});

describe('WizardPage — Etapa 0 integrada e inclusão dinâmica da etapa de Progressão', () => {
  beforeEach(() => {
    cleanup();
    useSheetsStore.getState().clearWizardDraft();
    vi.spyOn(rulesApi, 'evaluateWizard').mockImplementation(async (state) =>
      makeMockWizardEval(state)
    );
  });

  afterEach(() => {
    vi.restoreAllMocks();
    useEntitlementsStore.setState({
      ownedPacks: [],
      loading: false,
      loaded: false,
      devSimulateNormalUser: false,
    });
  });

  it('abre na Etapa 0 com nível 1, oculta expansões sem entitlement e adiciona Progressão ao subir o nível', async () => {
    useEntitlementsStore.setState({
      ownedPacks: [],
      devSimulateNormalUser: true,
    });

    render(
      <MemoryRouter initialEntries={['/criar']}>
        <WizardPage />
      </MemoryRouter>
    );

    expect(
      screen.getByRole('heading', { name: /0\. Configuração Inicial/i })
    ).toBeTruthy();
    expect(screen.queryByText(/Expansões Disponíveis/i)).toBeNull();
    expect(screen.queryByRole('button', { name: /Progressão/i })).toBeNull();

    // Seleciona nível 3 -> etapa de Progressão passa a aparecer na barra de passos
    const levelGroup = screen.getByRole('group', {
      name: /Selecionar nível da personagem/i,
    });
    fireEvent.click(within(levelGroup).getByRole('button', { name: /Nv\.\s*3$/i }));

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /Progressão/i })).toBeTruthy();
    });
    expect(screen.getByText(/— · — Nv\. 3/i)).toBeTruthy();
  });

  it('permite ativar expansão na Etapa 0 quando desbloqueada e libera legados da expansão na Etapa 1', async () => {
    useEntitlementsStore.setState({
      ownedPacks: ['codinome-ampulheta'],
      devSimulateNormalUser: false,
    });

    render(
      <MemoryRouter initialEntries={['/criar']}>
        <WizardPage />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(rulesApi.evaluateWizard).toHaveBeenCalled();
    });

    // Ativa Codinome Ampulheta na Etapa 0
    fireEvent.click(screen.getByText(/Codinome Ampulheta/i));

    // Avança para a Etapa 1 (Legado)
    const nextButton = screen.getByRole('button', {
      name: /^Próximo$/i,
    }) as HTMLButtonElement;
    await waitFor(() => {
      expect(nextButton.disabled).toBe(false);
    });
    fireEvent.click(nextButton);

    // Legados de Codinome Ampulheta (Jotun, Naga, Querub) agora aparecem
    expect(screen.getByRole('button', { name: /Jotun/i })).toBeTruthy();
  });
});

describe('ProgressionStep e Cards Laterais — escolhas até o último nível e visualização de Magias/Trilhas', () => {
  afterEach(() => {
    cleanup();
  });

  it('exibe abas por nível, não pré-preenche níveis seguintes e dispara inspeção lateral ao selecionar Trilha', () => {
    const state = makeBaseWizardState({
      targetLevel: 3,
      classId: 'combatente',
    });
    const mockEval = makeMockWizardEval(state);
    const onChange = vi.fn();
    const onInspectCard = vi.fn();

    render(
      <ProgressionStep
        state={state}
        onChange={onChange}
        progressionLevels={mockEval.progressionLevels}
        onInspectCard={onInspectCard}
      />
    );

    expect(screen.getByRole('tab', { name: /Nível 2/i })).toBeTruthy();
    expect(screen.getByRole('tab', { name: /Nível 3/i })).toBeTruthy();
    expect(screen.getByText(/Preencha todas as opções até o/i)).toBeTruthy();

    const pathsGrid = screen.getByLabelText(/Trilhas para o nível 2/i);
    fireEvent.click(within(pathsGrid).getByRole('button', { name: /^Guerreiro Koi\b/i }));

    expect(onInspectCard).toHaveBeenCalledWith(
      expect.objectContaining({
        kind: 'path',
        path: expect.objectContaining({ id: 'guerreiro-koi' }),
      })
    );
    expect(onChange).toHaveBeenCalledWith({
      levelUpSelections: [
        expect.objectContaining({
          classId: 'combatente',
          chosenPathId: 'guerreiro-koi',
        }),
        {},
      ],
    });
  });

  it('bloqueia o botão Próximo na etapa de Progressão no WizardPage até preencher todos os níveis até o último', async () => {
    useSheetsStore.getState().setWizardDraft(
      makeBaseWizardState({
        targetLevel: 3,
        legacyId: 'elfe',
        heritageId: 'elfe-outono',
        backgroundId: 'cacador',
        classId: 'combatente',
      }),
      5 // índice da etapa 'progression' (0:setup,1:legacy,2:bg,3:class,4:attr,5:progression)
    );

    vi.spyOn(rulesApi, 'evaluateWizard').mockImplementation(async (state) =>
      makeMockWizardEval(state)
    );

    render(
      <MemoryRouter initialEntries={['/criar']}>
        <WizardPage />
      </MemoryRouter>
    );

    const nextButton = () =>
      screen.getByRole('button', { name: /^Próximo$/i }) as HTMLButtonElement;

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /Progressão \(Níveis 2 a 3\)/i })).toBeTruthy();
    });
    expect(nextButton().disabled).toBe(true);

    // Preenche Nível 2 (PV + Trilha) -> Nível 3 ainda pendente, Próximo continua bloqueado!
    fireEvent.click(screen.getByRole('button', { name: /Valor Fixo/i }));
    const pathsGrid = screen.getByLabelText(/Trilhas para o nível 2/i);
    fireEvent.click(within(pathsGrid).getByRole('button', { name: /^Guerreiro Koi\b/i }));

    // Card lateral da trilha Guerreiro Koi aparece no WizardPage
    expect(screen.getAllByLabelText(/Card da trilha Guerreiro Koi/i).length).toBeGreaterThan(0);

    await waitFor(() => {
      expect(
        screen.getByText(
          (_, el) =>
            el?.tagName === 'SPAN' &&
            /Pendentes:\s*Nível 3\b/i.test(el.textContent ?? '')
        )
      ).toBeTruthy();
    });
    expect(nextButton().disabled).toBe(true);

    // Vai para o Nível 3 e preenche Classe + PV -> agora Próximo libera!
    fireEvent.click(screen.getByRole('tab', { name: /Nível 3/i }));
    fireEvent.click(screen.getByRole('button', { name: /Combatente/i }));
    fireEvent.click(screen.getByRole('button', { name: /Valor Fixo/i }));

    await waitFor(() => {
      expect(nextButton().disabled).toBe(false);
    });
  });

  it('exibe o card oficial de Magia ao selecionar um truque ou magia no SpellsStep', () => {
    const onInspect = vi.fn();
    const state = makeBaseStateForSpells();

    render(
      <SpellsStep
        state={state}
        onChange={vi.fn()}
        expectedSpells={{ total: 3, tricks: 3 }}
        onInspectCard={onInspect}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: /Orientação/i }));
    expect(onInspect).toHaveBeenCalledWith(
      expect.objectContaining({
        kind: 'spell',
        spell: expect.objectContaining({ id: 'orientacao' }),
      })
    );

    const inspected = onInspect.mock.calls[0]![0] as InspectedWizardCard;
    cleanup();
    render(<SkyfallFeatureCard card={inspected} />);

    const card = screen.getByLabelText(/Card da magia Orientação/i);
    expect(within(card).getByText('0 PE')).toBeTruthy();
    expect(within(card).getByText('TRUQUE')).toBeTruthy();
    expect(within(card).getByText('CONTROLE')).toBeTruthy();
    expect(within(card).getByText(/\+1 PC \[MUDA\]/i)).toBeTruthy();
  });

  it('renderiza todos os 6 ícones oficiais de execução (p. 37) e o ícone de modificação', () => {
    render(
      <div>
        <SkyfallExecutionIcon execution="acao" />
        <SkyfallExecutionIcon execution="acao_bonus" />
        <SkyfallExecutionIcon execution="reacao" />
        <SkyfallExecutionIcon execution="acao_livre" />
        <SkyfallExecutionIcon execution="especial" />
        <SkyfallExecutionIcon execution="passiva" />
        <SkyfallModificationIcon />
      </div>
    );

    expect(screen.getByRole('img', { name: 'Ação' })).toBeTruthy();
    expect(screen.getByRole('img', { name: 'Ação Bônus' })).toBeTruthy();
    expect(screen.getByRole('img', { name: 'Reação' })).toBeTruthy();
    expect(screen.getByRole('img', { name: 'Ação Livre' })).toBeTruthy();
    expect(screen.getByRole('img', { name: 'Mais que uma ação' })).toBeTruthy();
    expect(screen.getByRole('img', { name: 'Passiva' })).toBeTruthy();
    expect(screen.getByRole('img', { name: 'Modificação' })).toBeTruthy();
  });

  it('renderiza cards oficiais completos do Capítulo 4 (Abraço da Noite, Barreira de Proteção e Aspecto Aracnoide)', () => {
    const abraco = dataRegistry.getSpellById('abraco-da-noite')!;
    const barreira = dataRegistry.getSpellById('barreira-de-protecao')!;
    const aracnoide = dataRegistry.getSpellById('aspecto-aracnoide')!;

    render(
      <div>
        <SkyfallFeatureCard card={{ kind: 'spell', spell: abraco }} />
        <SkyfallFeatureCard card={{ kind: 'spell', spell: barreira }} />
        <SkyfallFeatureCard card={{ kind: 'spell', spell: aracnoide }} />
      </div>
    );

    // Abraço da Noite (anteriormente placeholder) agora traz flavor, propriedades e modificação oficiais
    const abracoCard = screen.getByLabelText(/Card da magia Abraço da Noite/i);
    expect(within(abracoCard).getByText(/Você invoca poderes da noite/i)).toBeTruthy();
    expect(within(abracoCard).getByText(/toque/i)).toBeTruthy();
    expect(within(abracoCard).getByText(/uma criatura/i)).toBeTruthy();
    expect(within(abracoCard).getByText(/\+1 PC \[MUDA\]/i)).toBeTruthy();
    expect(within(abracoCard).queryByText(/Consulte o Capítulo 4/i)).toBeNull();

    // Barreira de Proteção renderiza ícone inline de Ação Bônus na modificação (sem letra solta "B") e Alcance 3 m (2 q)
    const barreiraCard = screen.getByLabelText(/Card da magia Barreira de Proteção/i);
    expect(within(barreiraCard).getByText(/3 m \(2 q\)/i)).toBeTruthy();
    expect(within(barreiraCard).getByRole('img', { name: 'Ação Bônus' })).toBeTruthy();
    expect(barreiraCard.textContent).not.toMatch(/Execução:\s*B\s+ação bônus/i);

    // Aspecto Aracnoide renderiza sub-habilidades aninhadas oficiais (Bola de Teia e Tecer teia)
    const aracnoideCard = screen.getByLabelText(/Card da magia Aspecto Aracnoide/i);
    expect(within(aracnoideCard).getByText(/Bola de Teia/i)).toBeTruthy();
    expect(within(aracnoideCard).getByText(/Tecer teia/i)).toBeTruthy();
  });

  it('renderiza cards oficiais do Capítulo 2 para Trilhas (Guerreiro Koi) com custo repetível e ícones oficiais', () => {
    const koi = dataRegistry.getPathById('guerreiro-koi')!;
    render(<SkyfallFeatureCard card={{ kind: 'path', path: koi }} />);

    const pathCard = screen.getByLabelText(/Card da trilha Guerreiro Koi/i);
    expect(within(pathCard).getByLabelText('Estado de Fluidez')).toBeTruthy();
    expect(within(pathCard).getByLabelText('O Voo da Carpa')).toBeTruthy();
    expect(within(pathCard).getAllByText(/1\+ PE/i).length).toBeGreaterThanOrEqual(2);
    expect(within(pathCard).getAllByRole('img', { name: 'Ação Bônus' }).length).toBeGreaterThanOrEqual(1);
    expect(within(pathCard).getAllByRole('img', { name: 'Reação' }).length).toBeGreaterThanOrEqual(1);
  });

  it('exibe o card oficial do Truque ao selecionar um truque extra de Inteligência na etapa de Atributos', () => {
    const onChange = vi.fn();
    const onInspect = vi.fn();
    const state = makeBaseWizardState({
      baseAttributes: { FOR: 1, DES: 2, CON: 1, INT: 3, SAB: 0, CAR: -1 },
      fixedBonusAttribute: 'INT',
    });

    const { rerender } = render(
      <AttributesStep
        state={state}
        onChange={onChange}
        intBonusAllowed={2}
        onInspectCard={onInspect}
        inspectedCard={null}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: /Luz/i }));
    expect(onChange).toHaveBeenCalledWith({ intBonusTrickChoices: ['luz'] });
    expect(onInspect).toHaveBeenCalledWith(
      expect.objectContaining({
        kind: 'spell',
        spell: expect.objectContaining({ id: 'luz' }),
      })
    );

    const inspected = onInspect.mock.calls[0]![0] as InspectedWizardCard;
    rerender(
      <AttributesStep
        state={{ ...state, intBonusTrickChoices: ['luz'] }}
        onChange={onChange}
        intBonusAllowed={2}
        onInspectCard={onInspect}
        inspectedCard={inspected}
      />
    );

    const card = screen.getByLabelText(/Card da magia Luz/i);
    expect(within(card).getByText('0 PE')).toBeTruthy();
    expect(within(card).getByText('TRUQUE')).toBeTruthy();
  });
});

function makeBaseStateForSpells(): CreationWizardState {
  return makeBaseWizardState({
    classId: 'ocultista',
    occultistTradition: 'foco',
    spellcastingAttribute: 'INT',
  });
}
