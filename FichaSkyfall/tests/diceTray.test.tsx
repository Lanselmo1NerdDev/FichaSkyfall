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
      vi.fn(async (input, init) => {
        const url = String(input);
        const body = init?.body ? JSON.parse(String(init.body)) : {};
        receivedBodies.push(body);

        if (url.endsWith('/api/v1/dice/catharsis')) {
          const prev = body.result as DiceRollResult;
          const dieRoll = 4;
          const nextInterventions = [
            ...prev.catharsisInterventions,
            { dieRoll, mode: body.mode as 'add' | 'subtract' },
          ];
          const catharsisSum = nextInterventions.reduce(
            (sum, c) => sum + (c.mode === 'add' ? c.dieRoll : -c.dieRoll),
            0
          );
          const effectiveD20 =
            typeof prev.naturalD20 === 'number'
              ? prev.naturalD20 + catharsisSum
              : undefined;
          const triggeredAmplify =
            typeof prev.amplifyThreshold === 'number' &&
            typeof effectiveD20 === 'number'
              ? effectiveD20 >= prev.amplifyThreshold
              : prev.triggeredAmplify;
          const result: DiceRollResult = {
            ...prev,
            catharsisInterventions: nextInterventions,
            total: prev.total + (body.mode === 'add' ? dieRoll : -dieRoll),
            triggeredAmplify,
          };
          return new Response(JSON.stringify({ result }), {
            status: 200,
            headers: { 'Content-Type': 'application/json' },
          });
        }

        if (body.kind === 'damage' && body.damageDiceFormula) {
          const amplifyTriggered =
            Boolean(body.amplifyDamageFormula) &&
            typeof body.amplifyThreshold === 'number' &&
            typeof body.attackRollValue === 'number'
              ? Number(body.attackRollValue) >= Number(body.amplifyThreshold)
              : Boolean(body.includeAmplifyDamage);
          const isCrit = Boolean(body.isCriticalDamage);
          const baseRolls = isCrit ? [5, 7] : [5];
          const ampRolls = isCrit ? [4, 6] : [4];
          const diceGroups = [
            {
              label: isCrit ? 'Crítico 2×' : undefined,
              diceCount: baseRolls.length,
              diceSides: 8,
              rolls: baseRolls,
              subtotal: baseRolls.reduce((a, b) => a + b, 0),
            },
            ...(amplifyTriggered
              ? [
                  {
                    label: isCrit
                      ? `Ampliar ${body.amplifyThreshold}+ · Crítico 2×`
                      : `Ampliar ${body.amplifyThreshold}+`,
                    diceCount: ampRolls.length,
                    diceSides: 6,
                    rolls: ampRolls,
                    subtotal: ampRolls.reduce((a, b) => a + b, 0),
                  },
                ]
              : []),
          ];
          const diceSum = diceGroups.reduce((s, g) => s + g.subtotal, 0);
          const result: DiceRollResult = {
            id: `roll-${receivedBodies.length}`,
            timestamp: new Date().toISOString(),
            label: String(body.label),
            kind: 'damage',
            diceCount: baseRolls.length,
            diceSides: 8,
            rolls: diceGroups.flatMap((g) => g.rolls),
            diceGroups,
            chosenRoll: diceSum,
            modifier: 0,
            catharsisInterventions: [],
            total: diceSum,
            isCriticalHit: isCrit,
            isCriticalMiss: false,
            triggeredAmplify: amplifyTriggered,
            amplifyThreshold: body.amplifyThreshold,
            amplifyDamageFormula: amplifyTriggered
              ? String(body.amplifyDamageFormula)
              : undefined,
            damageDiceFormula: String(body.damageDiceFormula),
            damageType: body.damageType ? String(body.damageType) : undefined,
            attackRollValue:
              typeof body.attackRollValue === 'number'
                ? body.attackRollValue
                : undefined,
            advantage: 'normal',
          };
          return new Response(JSON.stringify({ result }), {
            status: 200,
            headers: { 'Content-Type': 'application/json' },
          });
        }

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

  it('oferece rolagem de dano no ataque com Ampliar automático baseado no valor do dado de ataque e Catarse', async () => {
    const now = new Date().toISOString();
    useDiceStore.setState({
      isOpen: true,
      history: [
        {
          id: 'atk-16',
          timestamp: now,
          label: 'Ataque: Espada Longa',
          kind: 'attack',
          diceCount: 1,
          diceSides: 20,
          rolls: [16],
          chosenRoll: 16,
          modifier: 2,
          catharsisInterventions: [],
          total: 18,
          naturalD20: 16,
          isCriticalHit: false,
          isCriticalMiss: false,
          triggeredAmplify: true,
          amplifyThreshold: 15,
          amplifyDamageFormula: '1d6',
          damageDiceFormula: '1d8',
          damageType: 'Cortante',
          advantage: 'normal',
        },
        {
          id: 'atk-12',
          timestamp: now,
          label: 'Ataque: Espada Longa',
          kind: 'attack',
          diceCount: 1,
          diceSides: 20,
          rolls: [12],
          chosenRoll: 12,
          modifier: 2,
          catharsisInterventions: [],
          total: 14,
          naturalD20: 12,
          isCriticalHit: false,
          isCriticalMiss: false,
          triggeredAmplify: false,
          amplifyThreshold: 15,
          amplifyDamageFormula: '1d6',
          damageDiceFormula: '1d8',
          damageType: 'Cortante',
          advantage: 'normal',
        },
      ],
    });

    render(<DiceTray />);

    // Ataque com 16 (Ampliar 15+ ativo) mostra botão com + 1d6 Ampliar
    const amplifiedBtn = screen.getByRole('button', {
      name: /Rolar Dano \(1d8 \+ 1d6 Ampliar\) · Cortante/i,
    });
    // Ataque com 12 (abaixo de 15) mostra apenas dano base 1d8
    expect(
      screen.getByRole('button', { name: /Rolar Dano \(1d8\) · Cortante/i })
    ).toBeTruthy();

    fireEvent.click(amplifiedBtn);

    await waitFor(() => {
      expect(screen.getByText('Dano: Espada Longa (Cortante)')).toBeTruthy();
      expect(
        screen.getByText(/1d8: \[5\] \+ 1d6 \(Ampliar 15\+\): \[4\]/)
      ).toBeTruthy();
      expect(screen.getByText('AMPLIAR 15+ (+1d6 · Ataque 16)')).toBeTruthy();
    });

    expect(receivedBodies[0]).toMatchObject({
      label: 'Dano: Espada Longa (Cortante)',
      kind: 'damage',
      damageDiceFormula: '1d8',
      damageType: 'Cortante',
      amplifyThreshold: 15,
      amplifyDamageFormula: '1d6',
      attackRollValue: 16,
      includeAmplifyDamage: true,
      isCriticalDamage: false,
    });

    // Agora aplica Catarse (+1d6 -> +4) no ataque 12 -> 12 + 4 = 16 >= 15 -> ativa Ampliar no botão de dano!
    const plusButtons = screen.getAllByTitle(
      'Intervir com 1 Ponto de Catarse (+1d6)'
    );
    // Índice 0 é o novo card de dano, 1 é atk-16, 2 é atk-12
    fireEvent.click(plusButtons[2]!);

    await waitFor(() => {
      expect(
        screen.getAllByRole('button', {
          name: /Rolar Dano \(1d8 \+ 1d6 Ampliar\) · Cortante/i,
        })
      ).toHaveLength(2);
    });
  });

  it('dobra dados de dano e Ampliar no crítico (20 natural) e suporta armas duplas (1d6/1d8)', async () => {
    const now = new Date().toISOString();
    useDiceStore.setState({
      isOpen: true,
      history: [
        {
          id: 'atk-crit',
          timestamp: now,
          label: 'Ataque: Espada Longa',
          kind: 'attack',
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
          triggeredAmplify: true,
          amplifyThreshold: 15,
          amplifyDamageFormula: '1d6',
          damageDiceFormula: '1d8',
          damageType: 'Cortante',
          advantage: 'normal',
        },
        {
          id: 'atk-double',
          timestamp: now,
          label: 'Ataque: Bastão Longo',
          kind: 'attack',
          diceCount: 1,
          diceSides: 20,
          rolls: [10],
          chosenRoll: 10,
          modifier: 2,
          catharsisInterventions: [],
          total: 12,
          naturalD20: 10,
          isCriticalHit: false,
          isCriticalMiss: false,
          triggeredAmplify: false,
          damageDiceFormula: '1d6/1d8+2',
          damageType: 'Contundente',
          advantage: 'normal',
        },
      ],
    });

    render(<DiceTray />);

    // Arma dupla oferece ambas as opções de dano
    expect(screen.getByRole('button', { name: /Dano \(1d6\+2\)/i })).toBeTruthy();
    expect(screen.getByRole('button', { name: /Dano \(1d8\+2\)/i })).toBeTruthy();

    const critDamageBtn = screen.getByRole('button', {
      name: /Rolar Dano Crítico \(2d8 \+ 2d6 Ampliar\) · Cortante/i,
    });
    fireEvent.click(critDamageBtn);

    await waitFor(() => {
      expect(screen.getByText('DANO CRÍTICO (2× DADOS)')).toBeTruthy();
      expect(screen.getByText('AMPLIAR 15+ (+2d6 · Ataque 20)')).toBeTruthy();
    });

    expect(receivedBodies[0]).toMatchObject({
      kind: 'damage',
      damageDiceFormula: '1d8',
      attackRollValue: 20,
      attackNaturalD20: 20,
      isCriticalDamage: true,
      includeAmplifyDamage: true,
    });
  });
});
