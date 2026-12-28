import { useState } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import { dataRegistry } from '@/data/registry';
import { BackgroundStep } from '@/components/wizard/steps/BackgroundStep';
import { ClassStep } from '@/components/wizard/steps/ClassStep';
import {
  EquipmentStep,
  buildRecommendedKit,
  getAboveLevel1BonusTrocados,
  parseDiceAverage,
} from '@/components/wizard/steps/EquipmentAndDetailsStep';
import { rulesApi } from '@/services';
import type { CreationWizardState, DiceRollResult } from '@/types';

function makeBaseState(
  overrides: Partial<CreationWizardState> = {}
): CreationWizardState {
  return {
    targetLevel: 1,
    attributeMethod: 'fixed',
    baseAttributes: { FOR: -1, DES: 3, CON: 2, INT: 1, SAB: 1, CAR: 0 },
    fixedBonusAttribute: 'CON',
    legacyId: 'humani',
    heritageId: 'humani-mortalha',
    classId: 'especialista',
    backgroundId: 'cosmopolita',
    initialInventory: [],
    initialTrocados: 20,
    ...overrides,
  };
}

function EquipmentHarness({ initial }: { initial: CreationWizardState }) {
  const [state, setState] = useState<CreationWizardState>(initial);
  return (
    <EquipmentStep
      state={state}
      onChange={(patch) => setState((prev) => ({ ...prev, ...patch }))}
      maxVolume={25}
    />
  );
}

describe('Equipamento Inicial — Escolhas, Preview Reativo e Dinheiro Inicial', () => {
  beforeEach(() => {
    cleanup();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('calcula corretamente a média de fórmulas de Trocados iniciais e a tabela acima do 1º nível (p. 437)', () => {
    expect(parseDiceAverage('3d6+10')).toBe(20);
    expect(parseDiceAverage('3d6+15')).toBe(25);
    expect(parseDiceAverage('3d6+90')).toBe(100);
    expect(parseDiceAverage('3d10+30')).toBe(46);
    expect(parseDiceAverage('10d6+30')).toBe(65);
    expect(parseDiceAverage('2d6')).toBe(7);
    expect(parseDiceAverage('6d6+10')).toBe(31);
    expect(parseDiceAverage(undefined)).toBe(0);

    // Tabela oficial p. 437: Criando Personagens Acima do 1º Nível
    expect(getAboveLevel1BonusTrocados(1)).toBe(0);
    expect(getAboveLevel1BonusTrocados(2)).toBe(100);
    expect(getAboveLevel1BonusTrocados(3)).toBe(200);
    expect(getAboveLevel1BonusTrocados(4)).toBe(350);
    expect(getAboveLevel1BonusTrocados(5)).toBe(550);
    expect(getAboveLevel1BonusTrocados(6)).toBe(1000);
    expect(getAboveLevel1BonusTrocados(7)).toBe(1500);
    expect(getAboveLevel1BonusTrocados(8)).toBe(3000);
    expect(getAboveLevel1BonusTrocados(9)).toBe(4500);
    expect(getAboveLevel1BonusTrocados(10)).toBe(6000);
    expect(getAboveLevel1BonusTrocados(11)).toBe(7500);
    expect(getAboveLevel1BonusTrocados(12)).toBe(10000);
  });

  it('define equipamentos recomendados válidos para todos os 20 antecedentes oficiais', () => {
    const backgrounds = dataRegistry.getBackgrounds();
    expect(backgrounds).toHaveLength(20);

    for (const bg of backgrounds) {
      expect(
        bg.recommendedEquipment,
        `Antecedente ${bg.id} deve definir recommendedEquipment`
      ).toBeDefined();

      if (bg.id === 'devedor') {
        expect(bg.recommendedEquipment).toHaveLength(0);
      } else {
        expect(
          bg.recommendedEquipment!.length,
          `Antecedente ${bg.id} deve possuir ao menos 1 item inicial`
        ).toBeGreaterThan(0);
      }

      for (const entry of bg.recommendedEquipment ?? []) {
        if ('catalogId' in entry) {
          expect(
            dataRegistry.getEquipmentById(entry.catalogId),
            `Item de catálogo "${entry.catalogId}" ausente para antecedente ${bg.id}`
          ).toBeDefined();
        } else {
          expect(entry.name.trim().length).toBeGreaterThan(0);
          expect(entry.volume).toBeGreaterThanOrEqual(0);
        }
      }
    }
  });

  it('aplica itens do antecedente automaticamente ao selecionar e substitui ao trocar de antecedente', () => {
    function BackgroundHarness() {
      const [state, setState] = useState<CreationWizardState>(
        makeBaseState({ backgroundId: undefined, classId: undefined, initialInventory: [] })
      );
      return (
        <>
          <BackgroundStep
            state={state}
            onChange={(patch) => setState((prev) => ({ ...prev, ...patch }))}
          />
          <div data-testid="inv-names">
            {(state.initialInventory ?? []).map((i) => i.name).join('|')}
          </div>
          <div data-testid="trocados">{state.initialTrocados}</div>
        </>
      );
    }

    render(<BackgroundHarness />);

    fireEvent.click(screen.getByRole('button', { name: /Agente de Organização/i }));
    expect(screen.getByTestId('inv-names').textContent).toContain(
      'Item com Símbolo da Organização'
    );
    expect(screen.getByTestId('trocados').textContent).toBe('20');

    // Ao trocar para Cosmopolita, o item anterior é removido e substituído pelos de Cosmopolita
    fireEvent.click(screen.getByRole('button', { name: /Cosmopolita/i }));
    expect(screen.getByTestId('inv-names').textContent).not.toContain(
      'Item com Símbolo da Organização'
    );
    expect(screen.getByTestId('inv-names').textContent).toContain(
      'Ingresso para Festa Exclusiva'
    );
    expect(screen.getByTestId('inv-names').textContent).toContain('Roupas de Festa');
    expect(screen.getByTestId('trocados').textContent).toBe('100');
  });

  it('aplica itens fixos de Especialista e Ocultista automaticamente ao selecionar a classe', () => {
    function ClassHarness() {
      const [state, setState] = useState<CreationWizardState>(
        makeBaseState({ classId: undefined, backgroundId: undefined, initialInventory: [] })
      );
      return (
        <>
          <ClassStep
            state={state}
            onChange={(patch) => setState((prev) => ({ ...prev, ...patch }))}
          />
          <div data-testid="inv-names">
            {(state.initialInventory ?? [])
              .map((i) => `${i.name}:${i.quantity}`)
              .join('|')}
          </div>
        </>
      );
    }

    render(<ClassHarness />);

    fireEvent.click(screen.getByRole('button', { name: /Especialista/i }));
    expect(screen.getByTestId('inv-names').textContent).toContain('Armadura de Couro:1');
    expect(screen.getByTestId('inv-names').textContent).toContain('Adaga:2');

    // Troca para Ocultista: remove itens fixos de Especialista e aplica Bolsa de Componentes
    fireEvent.click(screen.getByRole('button', { name: /Ocultista/i }));
    expect(screen.getByTestId('inv-names').textContent).not.toContain('Armadura de Couro');
    expect(screen.getByTestId('inv-names').textContent).toContain(
      'Bolsa de Componentes Mágicos:1'
    );
  });

  it('atualiza o preview Na Mochila ao escolher opções (a)/(b) de Combatente e substitui itens ao trocar de opção', () => {
    render(
      <EquipmentHarness
        initial={makeBaseState({
          classId: 'combatente',
          backgroundId: 'agente-de-organizacao',
          initialInventory: [
            {
              instanceId: 'wizard-bg:agente-de-organizacao:0',
              name: 'Item com Símbolo da Organização',
              category: 'item_geral',
              quantity: 1,
              volume: 1,
              descriptors: ['ANTECEDENTE'],
            },
          ],
        })}
      />
    );

    const backpack = () => screen.getByLabelText('Pré-visualização da mochila');

    // Antecedente já está presente na mochila
    expect(
      within(backpack()).getByText(/Item com Símbolo da Organização/i)
    ).toBeTruthy();

    // Conjunto 1: seleciona (a) Cota de malha
    const set1 = screen.getByLabelText('Conjunto 1 de Combatente');
    fireEvent.click(within(set1).getByRole('button', { name: /\(a\) Cota de malha/i }));
    expect(within(backpack()).getByText(/Cota de Malha/i)).toBeTruthy();

    // Muda de ideia e seleciona (b) Armadura de couro batido, arco longo e aljava com flechas
    fireEvent.click(
      within(set1).getByRole('button', {
        name: /\(b\) Armadura de couro batido/i,
      })
    );
    expect(within(backpack()).queryByText(/Cota de Malha/i)).toBeNull();
    expect(within(backpack()).getByText(/Armadura de Couro Batido/i)).toBeTruthy();
    expect(within(backpack()).getByText(/Arco Longo/i)).toBeTruthy();
    expect(within(backpack()).getByText(/Aljava com Flechas/i)).toBeTruthy();

    // Conjunto 2: seleciona (a) 1 arma marcial e 1 escudo leve -> escolhe Espada Longa
    const set2 = screen.getByLabelText('Conjunto 2 de Combatente');
    fireEvent.click(
      within(set2).getByRole('button', {
        name: /\(a\) 1 arma marcial e 1 escudo leve/i,
      })
    );
    expect(within(backpack()).getByText(/Escudo Leve/i)).toBeTruthy();
    fireEvent.change(screen.getByLabelText('Arma marcial do 2º conjunto'), {
      target: { value: 'espada-longa' },
    });
    expect(within(backpack()).getByText(/Espada Longa/i)).toBeTruthy();

    // Troca Conjunto 2 para (b) 2 armas marciais -> Escudo Leve sai e permite 2ª arma
    fireEvent.click(
      within(set2).getByRole('button', { name: /\(b\) 2 armas marciais/i })
    );
    expect(within(backpack()).queryByText(/Escudo Leve/i)).toBeNull();
    fireEvent.change(screen.getByLabelText('2ª arma marcial do 2º conjunto'), {
      target: { value: 'machado-batalha' },
    });
    expect(within(backpack()).getByText(/Espada Longa/i)).toBeTruthy();
    expect(within(backpack()).getByText(/Machado de Batalha/i)).toBeTruthy();

    // Conjunto 3: seleciona (a) Besta leve e virotes, depois troca para (b) 2 machadinhas
    const set3 = screen.getByLabelText('Conjunto 3 de Combatente');
    fireEvent.click(
      within(set3).getByRole('button', {
        name: /\(a\) Besta leve e bolsa com virotes/i,
      })
    );
    expect(within(backpack()).getByText(/Besta Leve/i)).toBeTruthy();
    expect(within(backpack()).getByText(/Bolsa com Virotes/i)).toBeTruthy();

    fireEvent.click(
      within(set3).getByRole('button', { name: /\(b\) 2 machadinhas/i })
    );
    expect(within(backpack()).queryByText(/Besta Leve/i)).toBeNull();
    expect(within(backpack()).queryByText(/Bolsa com Virotes/i)).toBeNull();
    expect(within(backpack()).getByText(/Machadinha ×2/i)).toBeTruthy();

    // Item do antecedente permanece intacto durante todas as trocas
    expect(
      within(backpack()).getByText(/Item com Símbolo da Organização/i)
    ).toBeTruthy();
  });

  it('permite escolher entre Média e Rolar para dinheiro de classe e antecedente e soma o bônus acima do 1º nível (p. 437)', async () => {
    vi.spyOn(rulesApi, 'rollDice')
      .mockResolvedValueOnce({
        id: 'r1',
        timestamp: '2026-12-28T00:00:00Z',
        label: 'Dinheiro Inicial (Combatente)',
        kind: 'custom',
        rolls: [6, 5, 4],
        chosenRoll: 15,
        modifier: 10,
        catharsisInterventions: [],
        total: 25,
        isCriticalHit: false,
        isCriticalMiss: false,
        triggeredAmplify: false,
        advantage: 'normal',
      } as DiceRollResult)
      .mockResolvedValueOnce({
        id: 'r2',
        timestamp: '2026-12-28T00:00:00Z',
        label: 'Dinheiro Inicial (Cosmopolita)',
        kind: 'custom',
        rolls: [6, 6, 6],
        chosenRoll: 18,
        modifier: 90,
        catharsisInterventions: [],
        total: 108,
        isCriticalHit: false,
        isCriticalMiss: false,
        triggeredAmplify: false,
        advantage: 'normal',
      } as DiceRollResult);

    render(
      <EquipmentHarness
        initial={makeBaseState({
          targetLevel: 5, // Bônus p. 437: + T$ 550
          classId: 'combatente', // 3d6+10 (média 20)
          backgroundId: 'cosmopolita', // 3d6+90 (média 100)
          initialTrocados: 670, // 20 + 100 + 550
        })}
      />
    );

    const trocadosInput = () =>
      screen.getByLabelText('Trocados iniciais') as HTMLInputElement;

    // Exibe o bônus oficial do nível 5 (+ T$ 550) e total inicial 670
    expect(screen.getByText(/Personagem Acima do 1º Nível — Nível 5/i)).toBeTruthy();
    expect(screen.getByText(/\+ T\$ 550/i)).toBeTruthy();
    expect(trocadosInput().value).toBe('670');

    // Rola dinheiro da classe -> 25 + 100 + 550 = 675
    fireEvent.click(screen.getByRole('button', { name: /Rolar 3d6\+10/i }));
    await waitFor(() => {
      expect(trocadosInput().value).toBe('675');
    });
    expect(screen.getByText(/\[6, 5, 4\]/)).toBeTruthy();

    // Rola dinheiro do antecedente -> 25 + 108 + 550 = 683
    fireEvent.click(screen.getByRole('button', { name: /Rolar 3d6\+90/i }));
    await waitFor(() => {
      expect(trocadosInput().value).toBe('683');
    });

    // Volta classe para Média (20) -> 20 + 108 + 550 = 678
    fireEvent.click(screen.getByRole('button', { name: /Média \(T\$ 20\)/i }));
    expect(trocadosInput().value).toBe('678');
  });

  it('aleatoriza escolhas ao clicar em Aplicar Kit Rápido, limpa tudo em Começar sem Itens e mantém catálogo minimizado por padrão', () => {
    render(
      <EquipmentHarness
        initial={makeBaseState({
          classId: 'especialista',
          backgroundId: 'cosmopolita',
          initialInventory: [],
        })}
      />
    );

    const backpack = () => screen.getByLabelText('Pré-visualização da mochila');

    // Catálogo de itens extras começa minimizado
    const catalogToggle = screen.getByRole('button', {
      name: /Adicionar Itens Extras do Catálogo/i,
    });
    expect(catalogToggle.getAttribute('aria-expanded')).toBe('false');
    expect(
      screen.queryByPlaceholderText(/Buscar arma, armadura, escudo ou item/i)
    ).toBeNull();

    // Ao clicar, o catálogo expande e exibe a busca de itens
    fireEvent.click(catalogToggle);
    expect(catalogToggle.getAttribute('aria-expanded')).toBe('true');
    expect(
      screen.getByPlaceholderText(/Buscar arma, armadura, escudo ou item/i)
    ).toBeTruthy();

    // Aplicar Kit Rápido preenche escolhas aleatórias da classe + itens do antecedente
    fireEvent.click(
      screen.getByRole('button', { name: /Aplicar Kit Rápido/i })
    );

    expect(within(backpack()).getByText(/Armadura de Couro/i)).toBeTruthy();
    expect(within(backpack()).getByText(/Adaga ×2/i)).toBeTruthy();
    expect(
      within(backpack()).getByText(/Ingresso para Festa Exclusiva/i)
    ).toBeTruthy();
    expect(within(backpack()).getByText(/Roupas de Festa/i)).toBeTruthy();
    expect(
      (screen.getByLabelText('Trocados iniciais') as HTMLInputElement).value
    ).toBe('120');

    // Começar sem Itens zera a mochila e o volume
    fireEvent.click(
      screen.getByRole('button', { name: /Começar sem Itens/i })
    );
    expect(within(backpack()).getByText(/Na Mochila \(0 itens\)/i)).toBeTruthy();
    expect(within(backpack()).getByText(/Volume: 0 \/ 25/i)).toBeTruthy();
  });

  it('resolve corretamente itens de catálogo de antecedentes como Agouro, Assistente Magitec e Juramentado', () => {
    const agouro = buildRecommendedKit('ocultista', 'agouro');
    expect(agouro.items.map((i) => i.name)).toEqual([
      'Bolsa de Componentes Mágicos',
      'Bastão Curto',
      'Materiais Ritualísticos (Controle)',
      'Poção de Cura',
    ]);
    // 3d6+15 (25) + 3d6+10 (20)
    expect(agouro.trocados).toBe(45);

    const magitec = buildRecommendedKit('especialista', 'assistente-magitec');
    expect(magitec.items.some((i) => i.catalogId === 'kit-magitec')).toBe(true);
    expect(magitec.items.some((i) => i.name === 'Projeto Magitec Incompleto')).toBe(true);

    const juramentado = buildRecommendedKit('especialista', 'juramentado');
    expect(juramentado.items.some((i) => i.catalogId === 'escudo-leve')).toBe(true);
    expect(juramentado.items.some((i) => i.catalogId === 'kit-primeiros-socorros')).toBe(true);
    expect(juramentado.items.some((i) => i.name === 'Símbolo do Juramento')).toBe(true);
  });

  it('trata corretamente Devedor (somente Trocados extras), Viajante Intrépido e bônus de nível alto no Kit Recomendado', () => {
    const devedor = buildRecommendedKit('combatente', 'devedor');
    expect(devedor.items).toHaveLength(4); // Cota de Malha, Espada Longa, Escudo Leve, Machadinha ×2
    // 3d6+10 (20) + 10d6+30 (65)
    expect(devedor.trocados).toBe(85);

    const viajante = buildRecommendedKit('combatente', 'viajante-intrepido');
    expect(viajante.items.some((i) => i.catalogId === 'roupas-viagem')).toBe(true);
    expect(viajante.items.some((i) => i.name === 'Equipamentos de Exploração')).toBe(true);
    // 5d6+30 do Viajante Intrépido é em equipamentos de exploração, não duplica em T$ soltos
    expect(viajante.trocados).toBe(20);

    // Personagem Nv. 8 recebe + T$ 3000 pela tabela p. 437
    const lv8 = buildRecommendedKit('combatente', 'devedor', 8);
    expect(lv8.trocados).toBe(3085);
  });
});
