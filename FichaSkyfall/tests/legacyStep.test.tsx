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
