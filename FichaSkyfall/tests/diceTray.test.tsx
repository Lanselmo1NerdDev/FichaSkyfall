import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { DiceTray } from '@/components/dice/DiceTray';
import { setRulesApiFetch } from '@/services';
import { useDiceStore } from '@/store/useDiceStore';
import type { DiceRollResult } from '@/types';

describe('DiceTray (ícones de dados, vantagem em todos os dados e múltiplos dados somados)', () => {
  const receivedBodies: Array<Record<string, unknown>> = [];

  beforeEach(() => {
    cleanup();
    receivedBodies.length = 0;
    useDiceStore.setState({
      isOpen: true,
      advantageMode: 'normal',
      history: [],
      rolling: false,
      error: null,
    });

    setRulesApiFetch(
      vi.fn(async (_input, init) => {
        const body = init?.body ? JSON.parse(String(init.body)) : {};
        receivedBodies.push(body);

        const count = Number(body.diceCount ?? 1);
        const sides = Number(body.diceSides ?? 20);
        const modifier = Number(body.modifier ?? 0);
        const advantage = (body.advantage ?? 'normal') as DiceRollResult['advantage'];

        let result: DiceRollResult;
        if (advantage !== 'normal' && count === 1) {
          const rolls = [2, Math.min(sides, 6)];
          const chosenRoll =
            advantage === 'advantage' ? Math.max(...rolls) : Math.min(...rolls);
          result = {
            id: `roll-${receivedBodies.length}`,
            timestamp: new Date().toISOString(),
            label: String(body.label),
            kind: body.kind,
            diceCount: count,
            diceSides: sides,
            rolls,
            chosenRoll,
            modifier,
            catharsisInterventions: [],
            total: chosenRoll + modifier,
            isCriticalHit: false,
            isCriticalMiss: false,
            triggeredAmplify: false,
            advantage,
          };
        } else {
          const rolls = Array.from({ length: count }, (_, idx) => ((idx % sides) + 1));
          const sum = rolls.reduce((a, b) => a + b, 0);
          result = {
            id: `roll-${receivedBodies.length}`,
            timestamp: new Date().toISOString(),
            label: String(body.label),
            kind: body.kind,
            diceCount: count,
            diceSides: sides,
            rolls,
            chosenRoll: sum,
            modifier,
            catharsisInterventions: [],
            total: sum + modifier,
            isCriticalHit: false,
            isCriticalMiss: false,
            triggeredAmplify: false,
            advantage: 'normal',
          };
        }

        return new Response(JSON.stringify({ result }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        });
      })
    );
  });

  afterEach(() => {
    setRulesApiFetch(null);
  });

  it('exibe um ícone no formato de cada dado (d4, d6, d8, d10, d12, d20 e d100)', () => {
    const { container } = render(<DiceTray />);

    for (const sides of [4, 6, 8, 10, 12, 20, 100]) {
      expect(
        container.querySelector(`svg[data-die-icon="d${sides}"]`)
      ).toBeTruthy();
    }
  });

  it('rola outros dados (ex: d6) com Vantagem/Desvantagem e exibe todos os valores e o escolhido', async () => {
    render(<DiceTray />);

    fireEvent.click(screen.getByRole('button', { name: 'Vantagem' }));
    fireEvent.click(screen.getByRole('button', { name: 'Rolar 1d6' }));

    await waitFor(() => {
      expect(screen.getByText(/Dados: \[2, 6\] \(Vantagem → 6\)/)).toBeTruthy();
    });

    expect(receivedBodies[0]).toMatchObject({
      label: '1d6',
      kind: 'custom',
      diceCount: 1,
      diceSides: 6,
      advantage: 'advantage',
    });
  });

  it('permite selecionar a quantidade de dados (ex: 8d6) e soma os valores rolados', async () => {
    render(<DiceTray />);

    const qtyInput = screen.getByLabelText('Quantidade de dados');
    fireEvent.change(qtyInput, { target: { value: '8' } });

    expect(screen.getByRole('button', { name: 'Rolar 8d6' })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Rolar 8d6' }));

    await waitFor(() => {
      expect(
        screen.getByText(/Dados: \[1, 2, 3, 4, 5, 6, 1, 2\] \(Soma → 24\)/)
      ).toBeTruthy();
    });

    expect(receivedBodies[0]).toMatchObject({
      label: '8d6',
      kind: 'custom',
      diceCount: 8,
      diceSides: 6,
      advantage: 'normal',
    });
  });

  it('ao selecionar quantidade > 1 no d20, envia como custom para somar os dados', async () => {
    render(<DiceTray />);

    fireEvent.click(screen.getByRole('button', { name: 'Aumentar quantidade de dados' }));
    fireEvent.click(screen.getByRole('button', { name: 'Rolar 2d20' }));

    await waitFor(() => {
      expect(screen.getByText(/Dados: \[1, 2\] \(Soma → 3\)/)).toBeTruthy();
    });

    expect(receivedBodies[0]).toMatchObject({
      label: '2d20',
      kind: 'custom',
      diceCount: 2,
      diceSides: 20,
    });
  });

  it('destaca resultado em verde para 20 natural, vermelho para 1 natural e normal quando 20/1 vem apenas do modificador', () => {
    const now = new Date().toISOString();
    useDiceStore.setState({
      isOpen: true,
      history: [
        {
          id: 'crit-hit',
          timestamp: now,
          label: '1d20',
          kind: 'test',
          diceCount: 1,
          diceSides: 20,
          rolls: [20],
          chosenRoll: 20,
          modifier: 2,
          catharsisInterventions: [],
          total: 22,
          naturalD20: 20,
          isCriticalHit: true,
          isCriticalMiss: false,
          triggeredAmplify: false,
          advantage: 'normal',
        },
        {
          id: 'crit-miss',
          timestamp: now,
          label: '1d20',
          kind: 'test',
          diceCount: 1,
          diceSides: 20,
          rolls: [1],
          chosenRoll: 1,
          modifier: -2,
          catharsisInterventions: [],
          total: -1,
          naturalD20: 1,
          isCriticalHit: false,
          isCriticalMiss: true,
          triggeredAmplify: false,
          advantage: 'normal',
        },
        {
          id: 'mod-20',
          timestamp: now,
          label: '1d20',
          kind: 'test',
          diceCount: 1,
          diceSides: 20,
          rolls: [18],
          chosenRoll: 18,
          modifier: 2,
          catharsisInterventions: [],
          total: 20,
          naturalD20: 18,
          isCriticalHit: false,
          isCriticalMiss: false,
          triggeredAmplify: false,
          advantage: 'normal',
        },
        {
          id: 'mod-1',
          timestamp: now,
          label: '1d20',
          kind: 'test',
          diceCount: 1,
          diceSides: 20,
          rolls: [3],
          chosenRoll: 3,
          modifier: -2,
          catharsisInterventions: [],
          total: 1,
          naturalD20: 3,
          isCriticalHit: false,
          isCriticalMiss: false,
          triggeredAmplify: false,
          advantage: 'normal',
        },
      ],
    });

    const { container } = render(<DiceTray />);

    // 20 natural -> verde
    const critHitTotal = screen.getByTestId('roll-total-crit-hit');
    expect(critHitTotal.textContent).toBe('22');
    expect(critHitTotal.className).toContain('text-success');
    expect(screen.getByText('SUCESSO CRÍTICO (20)')).toBeTruthy();

    // 1 natural -> vermelho
    const critMissTotal = screen.getByTestId('roll-total-crit-miss');
    expect(critMissTotal.textContent).toBe('-1');
    expect(critMissTotal.className).toContain('text-danger');
    expect(screen.getByText('FALHA CRÍTICA (1)')).toBeTruthy();

    // 18 + 2 = 20 -> normal (não verde)
    const mod20Total = screen.getByTestId('roll-total-mod-20');
    expect(mod20Total.textContent).toBe('20');
    expect(mod20Total.className).not.toContain('text-success');
    expect(mod20Total.className).not.toContain('text-danger');

    // 3 - 2 = 1 -> normal (não vermelho)
    const mod1Total = screen.getByTestId('roll-total-mod-1');
    expect(mod1Total.textContent).toBe('1');
    expect(mod1Total.className).not.toContain('text-danger');
    expect(mod1Total.className).not.toContain('text-success');

    expect(container.querySelectorAll('[data-roll-outcome="critical-hit"]')).toHaveLength(1);
    expect(container.querySelectorAll('[data-roll-outcome="critical-miss"]')).toHaveLength(1);
    expect(container.querySelectorAll('[data-roll-outcome="normal"]')).toHaveLength(2);
  });
});
