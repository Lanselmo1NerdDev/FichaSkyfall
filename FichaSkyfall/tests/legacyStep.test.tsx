import { useState } from 'react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { dataRegistry } from '@/data/registry';
import { LegacyStep } from '@/components/wizard/steps/LegacyStep';
import { WizardPage } from '@/pages/WizardPage';
import { rulesApi } from '@/services';
import { useSheetsStore } from '@/store/useSheetsStore';
import type { CreationWizardState, SkyfallSheet, WizardEvaluationResult } from '@/types';

function LegacyStepHarness({ initialLegacyId }: { initialLegacyId?: string }) {
  const [state, setState] = useState<CreationWizardState>({
    attributeMethod: 'fixed',
    baseAttributes: { FOR: 3, DES: 2, CON: 2, INT: 1, SAB: 0, CAR: -1 },
    fixedBonusAttribute: 'CON',
    legacyId: initialLegacyId,
  });

  return (
    <LegacyStep
      state={state}
      onChange={(patch) => setState((prev) => ({ ...prev, ...patch }))}
    />
  );
}

describe('LegacyStep — descrição completa do legado ao selecionar', () => {
  beforeEach(() => {
    cleanup();
  });

  it('expande a descrição no card selecionado e exibe o painel com a descrição completa, idade e traços', () => {
    const anuro = dataRegistry.getLegacyById('anuro')!;
    const elfe = dataRegistry.getLegacyById('elfe')!;

    render(<LegacyStepHarness />);

    const anuroButton = screen.getByRole('button', { name: /Anuro/i });
    const elfeButton = screen.getByRole('button', { name: /Elfe/i });

    // Antes de selecionar, o card fica compacto com line-clamp-2
    expect(within(anuroButton).getByText(anuro.summary).className).toContain('line-clamp-2');
    expect(screen.queryByLabelText(/Descrição completa do legado/i)).toBeNull();

    // Ao selecionar Anuro, a descrição no card deixa de ser cortada e o painel completo é exibido
    fireEvent.click(anuroButton);

    expect(anuroButton.getAttribute('aria-pressed')).toBe('true');
    expect(within(anuroButton).getByText(anuro.summary).className).not.toContain('line-clamp-2');
    expect(within(elfeButton).getByText(elfe.summary).className).toContain('line-clamp-2');

    const detailsPanel = screen.getByLabelText(`Descrição completa do legado ${anuro.name}`);
    expect(within(detailsPanel).getByText(anuro.summary)).toBeTruthy();
    expect(within(detailsPanel).getByText(anuro.ageText)).toBeTruthy();
    for (const trait of anuro.traits) {
      expect(within(detailsPanel).getByText(new RegExp(trait.name))).toBeTruthy();
      expect(within(detailsPanel).getByText(trait.summary)).toBeTruthy();
    }

    // Ao trocar para Elfe, Anuro volta a compactar e Elfe exibe a descrição completa
    fireEvent.click(elfeButton);

    expect(anuroButton.getAttribute('aria-pressed')).toBe('false');
    expect(within(anuroButton).getByText(anuro.summary).className).toContain('line-clamp-2');
    expect(within(elfeButton).getByText(elfe.summary).className).not.toContain('line-clamp-2');

    const elfeDetailsPanel = screen.getByLabelText(`Descrição completa do legado ${elfe.name}`);
    expect(within(elfeDetailsPanel).getByText(elfe.summary)).toBeTruthy();
    expect(within(elfeDetailsPanel).getByText(elfe.ageText)).toBeTruthy();
  });

  it('não pré-seleciona nenhuma herança ao escolher ou trocar de legado e exige seleção explícita', () => {
    const coreLegacies = dataRegistry.getLegacies();
    const anuro = coreLegacies.find((l) => l.id === 'anuro')!;
    const elfe = coreLegacies.find((l) => l.id === 'elfe')!;

    render(<LegacyStepHarness />);

    const anuroButton = screen.getByRole('button', { name: /Anuro/i });
    const elfeButton = screen.getByRole('button', { name: /Elfe/i });

    // Seleciona Anuro: nenhuma herança deve vir selecionada inicialmente
    fireEvent.click(anuroButton);

    expect(screen.getByText(/Selecione uma herança para prosseguir/i)).toBeTruthy();
    const anuroHeritagesList = screen.getByLabelText(`Heranças de ${anuro.name}`);
    for (const heritage of anuro.heritages) {
      const heritageBtn = within(anuroHeritagesList).getByRole('button', {
        name: new RegExp(heritage.name, 'i'),
      });
      expect(heritageBtn.getAttribute('aria-pressed')).toBe('false');
    }

    // Seleciona a primeira herança de Anuro
    const firstAnuroHeritage = anuro.heritages[0]!;
    const firstAnuroHeritageBtn = within(anuroHeritagesList).getByRole('button', {
      name: new RegExp(firstAnuroHeritage.name, 'i'),
    });
    fireEvent.click(firstAnuroHeritageBtn);

    expect(firstAnuroHeritageBtn.getAttribute('aria-pressed')).toBe('true');
    expect(screen.queryByText(/Selecione uma herança para prosseguir/i)).toBeNull();

    // Clicar novamente no legado já ativo preserva a herança escolhida
    fireEvent.click(anuroButton);
    expect(firstAnuroHeritageBtn.getAttribute('aria-pressed')).toBe('true');

    // Trocar para Elfe limpa a herança e exige nova escolha
    fireEvent.click(elfeButton);
    expect(screen.getByText(/Selecione uma herança para prosseguir/i)).toBeTruthy();
    const elfeHeritagesList = screen.getByLabelText(`Heranças de ${elfe.name}`);
    for (const heritage of elfe.heritages) {
      const heritageBtn = within(elfeHeritagesList).getByRole('button', {
        name: new RegExp(heritage.name, 'i'),
      });
      expect(heritageBtn.getAttribute('aria-pressed')).toBe('false');
    }
  });

  it('bloqueia talentos exclusivos de outra herança (ex.: Bolota Devastadora apenas para Bufonin)', () => {
    render(<LegacyStepHarness />);

    fireEvent.click(screen.getByRole('button', { name: /Anuro/i }));
    const bolotaBtn = () =>
      screen.getByRole('button', { name: /Bolota Devastadora/i }) as HTMLButtonElement;
    const dermeBtn = () =>
      screen.getByRole('button', { name: /Derme Catalisadora/i }) as HTMLButtonElement;

    // Sem herança selecionada, talentos exclusivos de herança ficam bloqueados
    expect(bolotaBtn().disabled).toBe(true);
    expect(dermeBtn().disabled).toBe(true);

    // Ao escolher Ranin, Derme Catalisadora libera e Bolota Devastadora continua bloqueada
    const heritagesList = screen.getByLabelText('Heranças de Anuro');
    fireEvent.click(within(heritagesList).getByRole('button', { name: /Ranin/i }));
    expect(bolotaBtn().disabled).toBe(true);
    expect(dermeBtn().disabled).toBe(false);

    // Ao trocar para Bufonin, Bolota Devastadora libera e Derme Catalisadora bloqueia
    fireEvent.click(within(heritagesList).getByRole('button', { name: /Bufonin/i }));
    expect(bolotaBtn().disabled).toBe(false);
    expect(dermeBtn().disabled).toBe(true);
  });

  it('exibe seletores de perícias (Arcanum de Khulan) e de truque mágico (Arcanum de Fofuxa) nas heranças de Draco', () => {
    render(<LegacyStepHarness />);

    fireEvent.click(screen.getByRole('button', { name: /Draco/i }));
    const heritagesList = screen.getByLabelText('Heranças de Draco');

    // Escamas Brancas (Khulan) -> escolhe 2 perícias dentre Arcanismo, Cultura, Doutrinas e Diplomacia
    fireEvent.click(within(heritagesList).getByRole('button', { name: /Escamas Brancas/i }));
    const khulanBox = screen.getByLabelText(/Arcanum de Khulan/i);
    expect(within(khulanBox).getByText(/0\/2/)).toBeTruthy();
    fireEvent.click(within(khulanBox).getByRole('button', { name: /Arcanismo/i }));
    fireEvent.click(within(khulanBox).getByRole('button', { name: /Diplomacia/i }));
    expect(within(khulanBox).getByText(/2\/2/)).toBeTruthy();
    expect(
      (within(khulanBox).getByRole('button', { name: /Cultura/i }) as HTMLButtonElement).disabled
    ).toBe(true);

    // Escamas Azuis (Fofuxa) -> escolhe 1 truque mágico
    fireEvent.click(within(heritagesList).getByRole('button', { name: /Escamas Azuis/i }));
    const fofuxaBox = screen.getByLabelText(/Arcanum de Fofuxa/i);
    expect(within(fofuxaBox).getByText(/0\/1/)).toBeTruthy();
    fireEvent.click(within(fofuxaBox).getByRole('button', { name: /^Luz\b/i }));
    expect(within(fofuxaBox).getByText(/1\/1/)).toBeTruthy();
  });

  it('exibe seletor de 2 perícias para Adaptável (Elfe)', () => {
    render(<LegacyStepHarness />);

    fireEvent.click(screen.getByRole('button', { name: /Elfe/i }));
    const adaptavelBox = screen.getByLabelText(/Adaptável \(Elfe\)/i);
    expect(within(adaptavelBox).getByText(/0\/2/)).toBeTruthy();
    fireEvent.click(within(adaptavelBox).getByRole('button', { name: /Arcanismo/i }));
    fireEvent.click(within(adaptavelBox).getByRole('button', { name: /Cultura/i }));
    expect(within(adaptavelBox).getByText(/2\/2/)).toBeTruthy();
    expect(
      (within(adaptavelBox).getByRole('button', { name: /Furtividade/i }) as HTMLButtonElement)
        .disabled
    ).toBe(true);
  });

  it('exibe seletor de Estilo de Combate e proficiência de armas para Corte do Inverno (Elfe)', () => {
    render(<LegacyStepHarness />);

    fireEvent.click(screen.getByRole('button', { name: /Elfe/i }));
    const heritagesBox = screen.getByLabelText(/Heranças de Elfe/i);
    fireEvent.click(within(heritagesBox).getByRole('button', { name: /Corte do Inverno/i }));

    const styleBox = screen.getByLabelText(/Estilo Marcial — Estilo de Combate/i);
    expect(within(styleBox).getByText(/0\/1/)).toBeTruthy();
    fireEvent.click(within(styleBox).getByRole('button', { name: /Combate com Uma Arma/i }));
    expect(within(styleBox).getByText(/1\/1/)).toBeTruthy();

    const weaponsBox = screen.getByLabelText(/Estilo Marcial — Proficiência em Armas/i);
    expect(within(weaponsBox).getByText(/0\/2/)).toBeTruthy();
  });

  it('exibe seletores de 2 Aptidões e Armaduras Leves/1 Arma Regional para Sem-Corte (Elfe)', () => {
    render(<LegacyStepHarness />);

    fireEvent.click(screen.getByRole('button', { name: /Elfe/i }));
    const heritagesBox = screen.getByLabelText(/Heranças de Elfe/i);
    fireEvent.click(within(heritagesBox).getByRole('button', { name: /Sem-Corte/i }));

    const aptBox = screen.getByLabelText(/Treinamento do Povo Comum — Aptidões/i);
    expect(within(aptBox).getByText(/0\/2/)).toBeTruthy();
    fireEvent.click(within(aptBox).getByRole('button', { name: /^Alquimia$/i }));
    fireEvent.click(within(aptBox).getByRole('button', { name: /^Culinária$/i }));
    expect(within(aptBox).getByText(/2\/2/)).toBeTruthy();

    const profBox = screen.getByLabelText(/Treinamento do Povo Comum — Proficiência/i);
    fireEvent.click(within(profBox).getByRole('button', { name: /1 Arma Regional/i }));
    expect(within(profBox).getByText(/Escolha 1 arma regional/i)).toBeTruthy();
  });
});

function makeMockEvaluation(state: CreationWizardState): WizardEvaluationResult {
  const legacy = state.legacyId ? dataRegistry.getLegacyById(state.legacyId) : undefined;
  const legacyComplete = Boolean(
    legacy &&
      state.heritageId &&
      legacy.heritages.some((h) => h.id === state.heritageId)
  );

  return {
    steps: ['setup', 'legacy', 'background', 'class', 'attributes', 'equipment', 'details'],
    stepStatuses: {
      setup: true,
      legacy: legacyComplete,
      background: false,
      class: false,
      attributes: true,
      spells: true,
      progression: true,
      equipment: true,
      details: false,
    },
    canFinish: false,
    fixedAttributesValidation: { valid: true },
    intBonusAllowed: 1,
    maxVolume: 25,
    usedVolume: 0,
    occultistSpellsExpected: null,
    preview: {
      computed: {
        maxHp: 12,
        maxEp: 3,
        proficiencyBonus: 2,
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

describe('WizardPage — bloqueia avanço até que uma herança seja selecionada', () => {
  beforeEach(() => {
    cleanup();
    useSheetsStore.getState().clearWizardDraft();
    vi.spyOn(rulesApi, 'evaluateWizard').mockImplementation(async (state) =>
      makeMockEvaluation(state)
    );
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('mantém o botão Próximo desabilitado ao escolher legado sem herança e libera somente após escolher uma herança', async () => {
    const coreLegacies = dataRegistry.getLegacies();
    const anuro = coreLegacies.find((l) => l.id === 'anuro')!;
    const elfe = coreLegacies.find((l) => l.id === 'elfe')!;

    render(
      <MemoryRouter initialEntries={['/criar']}>
        <WizardPage />
      </MemoryRouter>
    );

    const nextButton = () =>
      screen.getByRole('button', { name: /^Próximo$/i }) as HTMLButtonElement;

    // Aguarda avaliação inicial na Etapa 0 (Configuração) e avança para a Etapa 1 (Legado)
    await waitFor(() => {
      expect(rulesApi.evaluateWizard).toHaveBeenCalled();
      expect(nextButton().disabled).toBe(false);
    });
    fireEvent.click(nextButton());

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /1\. Legado/i })).toBeTruthy();
    });
    expect(nextButton().disabled).toBe(true);

    // Seleciona legado Anuro: nenhuma herança selecionada -> Próximo continua desabilitado
    fireEvent.click(screen.getByRole('button', { name: /Anuro/i }));

    await waitFor(() => {
      expect(rulesApi.evaluateWizard).toHaveBeenLastCalledWith(
        expect.objectContaining({ legacyId: 'anuro', heritageId: undefined })
      );
    });
    expect(nextButton().disabled).toBe(true);

    // Seleciona uma herança de Anuro -> Próximo é liberado
    const anuroHeritagesList = screen.getByLabelText(`Heranças de ${anuro.name}`);
    fireEvent.click(
      within(anuroHeritagesList).getByRole('button', {
        name: new RegExp(anuro.heritages[0]!.name, 'i'),
      })
    );

    await waitFor(() => {
      expect(nextButton().disabled).toBe(false);
    });

    // Troca para outro legado (Elfe) -> herança é limpa e Próximo volta a ficar desabilitado
    fireEvent.click(screen.getByRole('button', { name: /Elfe/i }));
    expect(nextButton().disabled).toBe(true);

    await waitFor(() => {
      expect(rulesApi.evaluateWizard).toHaveBeenLastCalledWith(
        expect.objectContaining({ legacyId: 'elfe', heritageId: undefined })
      );
    });
    expect(nextButton().disabled).toBe(true);

    // Seleciona uma herança de Elfe -> Próximo é liberado e permite avançar para Antecedente
    const elfeHeritagesList = screen.getByLabelText(`Heranças de ${elfe.name}`);
    fireEvent.click(
      within(elfeHeritagesList).getByRole('button', {
        name: new RegExp(elfe.heritages[0]!.name, 'i'),
      })
    );

    await waitFor(() => {
      expect(nextButton().disabled).toBe(false);
    });

    fireEvent.click(nextButton());
    expect(
      screen.getByRole('heading', { name: /2\. Antecedente/i })
    ).toBeTruthy();
  });
});
