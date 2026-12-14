import { beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { dataRegistry } from '@/data/registry';
import {
  EquipmentStep,
  buildRecommendedKit,
  parseDiceAverage,
} from '@/components/wizard/steps/EquipmentAndDetailsStep';
import type { CreationWizardState } from '@/types';

function makeBaseState(
  overrides: Partial<CreationWizardState> = {}
): CreationWizardState {
  return {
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

describe('Equipamento Inicial — Kit Recomendado (Classe + Antecedente)', () => {
  beforeEach(() => {
    cleanup();
  });

  it('calcula corretamente a média de fórmulas de Trocados iniciais', () => {
    expect(parseDiceAverage('3d6+10')).toBe(20);
    expect(parseDiceAverage('3d6+15')).toBe(25);
    expect(parseDiceAverage('3d6+90')).toBe(100);
    expect(parseDiceAverage('3d10+30')).toBe(46);
    expect(parseDiceAverage('10d6+30')).toBe(65);
    expect(parseDiceAverage('2d6')).toBe(7);
    expect(parseDiceAverage('6d6+10')).toBe(31);
    expect(parseDiceAverage(undefined)).toBe(0);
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

  it('inclui itens da classe e do antecedente Cosmopolita ao clicar em Aplicar Kit Recomendado', () => {
    const onChange = vi.fn();
    render(
      <EquipmentStep
        state={makeBaseState({
          classId: 'especialista',
          backgroundId: 'cosmopolita',
        })}
        onChange={onChange}
        maxVolume={14}
        usedVolume={0}
      />
    );

    fireEvent.click(
      screen.getByRole('button', { name: /Aplicar Kit Recomendado/i })
    );

    expect(onChange).toHaveBeenCalledTimes(1);
    const patch = onChange.mock.calls[0]![0] as Partial<CreationWizardState>;
    const names = (patch.initialInventory ?? []).map((item) => item.name);

    // Itens da classe Especialista
    expect(names).toContain('Armadura de Couro');
    expect(names).toContain('Adaga');
    expect(names).toContain('Arco Curto');
    expect(names).toContain('Aljava com Flechas (20)');

    // Itens do antecedente Cosmopolita
    expect(names).toContain('Ingresso para Festa Exclusiva');
    expect(names).toContain('Anel com Insígnia de Família');
    expect(names).toContain('Roupas de Festa');

    // T$ 3d6+10 (Especialista = 20) + T$ 3d6+90 (Cosmopolita = 100)
    expect(patch.initialTrocados).toBe(120);
  });

  it('resolve corretamente itens de catálogo de antecedentes como Agouro, Assistente Magitec e Juramentado', () => {
    const agouro = buildRecommendedKit('ocultista', 'agouro');
    expect(agouro.items.map((i) => i.name)).toEqual([
      'Bastão Curto',
      'Bolsa de Componentes Mágicos',
      'Poção de Cura',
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

  it('trata corretamente Devedor (somente Trocados extras) e Viajante Intrépido (T$ em equipamentos)', () => {
    const devedor = buildRecommendedKit('combatente', 'devedor');
    expect(devedor.items).toHaveLength(4); // apenas itens de Combatente
    // 3d6+10 (20) + 10d6+30 (65)
    expect(devedor.trocados).toBe(85);

    const viajante = buildRecommendedKit('combatente', 'viajante-intrepido');
    expect(viajante.items.some((i) => i.catalogId === 'roupas-viagem')).toBe(true);
    expect(viajante.items.some((i) => i.name === 'Equipamentos de Exploração')).toBe(true);
    // 5d6+30 do Viajante Intrépido é em equipamentos de exploração, não duplica em T$ soltos
    expect(viajante.trocados).toBe(20);
  });
});
