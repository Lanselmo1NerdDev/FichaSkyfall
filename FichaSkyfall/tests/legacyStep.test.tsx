import { useState } from 'react';
import { beforeEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { dataRegistry } from '@/data/registry';
import { LegacyStep } from '@/components/wizard/steps/LegacyStep';
import type { CreationWizardState } from '@/types';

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
});
