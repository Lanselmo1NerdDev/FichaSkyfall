import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { dataRegistry } from '@/data/registry';
import { buildEffectSpecFromAbility, getCatalogActiveEffectSpec } from '@/data/activeEffectsCatalog';
import { DEFAULT_CAMPAIGN_RESTRICTIONS, type Campaign } from '@/types';
import {
  resolveUnlockedExpansionPacks,
  useEntitlementsStore,
} from '@/store/useEntitlementsStore';
import { EncyclopediaPage } from '@/pages/EncyclopediaPage';
import { CreateCampaignModal } from '@/components/campaign/CreateCampaignModal';
import * as services from '@/services';

vi.mock('@/services', async () => {
  const actual = await vi.importActual<typeof import('@/services')>('@/services');
  return {
    ...actual,
    createCampaign: vi.fn(),
  };
});

function mockCampaign(): Campaign {
  return {
    id: 'camp-exp',
    ownerId: 'u1',
    name: 'Mesa Expansão',
    startingLevel: 1,
    restrictions: {
      ...DEFAULT_CAMPAIGN_RESTRICTIONS,
      enabledPacks: ['core', 'codinome-ampulheta'],
      worldScenario: 'codinome-ampulheta',
    },
    inviteToken: 'tok-exp',
    status: 'active',
    createdAt: '2026-12-26T00:00:00Z',
  };
}

describe('Expansões: Sinfonia do Sangue Macabro (37:34) e Codinome Ampulheta (12:34)', () => {
  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
    useEntitlementsStore.setState({
      ownedPacks: [],
      loading: false,
      loaded: false,
      devSimulateNormalUser: false,
    });
  });

  it('isola corretamente legados, heranças, materiais, equipamentos e universos por ContentPackId', () => {
    const coreLegacies = dataRegistry.getLegacies({
      ...DEFAULT_CAMPAIGN_RESTRICTIONS,
      enabledPacks: ['core'],
    });
    expect(coreLegacies.some((l) => l.id === 'herculen')).toBe(false);
    expect(coreLegacies.some((l) => l.id === 'petalin')).toBe(false);
    expect(coreLegacies.some((l) => l.id === 'jotun')).toBe(false);
    expect(coreLegacies.some((l) => l.id === 'naga')).toBe(false);
    expect(coreLegacies.some((l) => l.id === 'querub')).toBe(false);

    const coreElfe = coreLegacies.find((l) => l.id === 'elfe')!;
    expect(coreElfe.heritages.some((h) => h.id === 'elfe-crepusculo')).toBe(false);
    expect(
      dataRegistry
        .getEquipment({ ...DEFAULT_CAMPAIGN_RESTRICTIONS, enabledPacks: ['core'] })
        .some((e) => e.packId === 'sangue-macabro')
    ).toBe(false);
    expect(
      dataRegistry.getSpecialMaterials({
        ...DEFAULT_CAMPAIGN_RESTRICTIONS,
        enabledPacks: ['core'],
      })
    ).toHaveLength(0);

    // Sinfonia do Sangue Macabro (37:34)
    const smRestrictions = {
      ...DEFAULT_CAMPAIGN_RESTRICTIONS,
      enabledPacks: ['core', 'sangue-macabro'] as const,
    };
    const smLegacies = dataRegistry.getLegacies({
      ...smRestrictions,
      enabledPacks: [...smRestrictions.enabledPacks],
    });
    expect(smLegacies.some((l) => l.id === 'herculen')).toBe(true);
    expect(smLegacies.some((l) => l.id === 'petalin')).toBe(true);
    expect(smLegacies.some((l) => l.id === 'jotun')).toBe(false);

    const smEquipment = dataRegistry
      .getEquipment({
        ...smRestrictions,
        enabledPacks: [...smRestrictions.enabledPacks],
      })
      .filter((e) => e.packId === 'sangue-macabro');
    expect(smEquipment).toHaveLength(15);
    // Arte 3a (Sylvaria) NÃO deve existir em Lâmina de Sangue Bruto
    expect(
      smEquipment.find((e) => e.id === 'lamina-sangue-bruto-sylvaria')?.imageUrl
    ).toBeUndefined();
    // Artes aprovadas de equipamento devem estar vinculadas
    expect(
      smEquipment.find((e) => e.id === 'kazu-amigo-distante-kain')?.imageUrl
    ).toBe('/images/equipment/kazu-amigo-distante.webp');
    expect(
      dataRegistry.getSpecialMaterials({
        ...smRestrictions,
        enabledPacks: [...smRestrictions.enabledPacks],
      })
    ).toHaveLength(1);

    // Codinome Ampulheta (12:34)
    const caLegacies = dataRegistry.getLegacies({
      ...DEFAULT_CAMPAIGN_RESTRICTIONS,
      enabledPacks: ['core', 'codinome-ampulheta'],
    });
    expect(caLegacies.some((l) => l.id === 'jotun')).toBe(true);
    expect(caLegacies.some((l) => l.id === 'naga')).toBe(true);
    expect(caLegacies.some((l) => l.id === 'querub')).toBe(true);
    const caElfe = caLegacies.find((l) => l.id === 'elfe')!;
    expect(caElfe.heritages.some((h) => h.id === 'elfe-crepusculo')).toBe(true);
    expect(
      caElfe.referenceArt?.some((a) => a.heritageId === 'elfe-crepusculo')
    ).toBe(true);

    // Talentos das expansões sempre acessíveis por ID para fichas existentes
    expect(dataRegistry.getTalentById('naga-errante')?.name).toBe('Errante');
    expect(dataRegistry.getTalentById('herculen-peso-do-metal')?.name).toBe(
      'Peso do Metal'
    );
  });

  it('resolve entitlements automaticamente no modo Dev e restringe para usuário comum em produção', () => {
    expect(
      resolveUnlockedExpansionPacks(
        { ownedPacks: [], devSimulateNormalUser: false },
        true
      )
    ).toEqual(['sangue-macabro', 'codinome-ampulheta']);

    expect(
      resolveUnlockedExpansionPacks(
        { ownedPacks: [], devSimulateNormalUser: false },
        false
      )
    ).toEqual([]);

    expect(
      resolveUnlockedExpansionPacks(
        { ownedPacks: ['sangue-macabro'], devSimulateNormalUser: false },
        false
      )
    ).toEqual(['sangue-macabro']);

    expect(
      resolveUnlockedExpansionPacks(
        { ownedPacks: [], devSimulateNormalUser: true },
        true
      )
    ).toEqual([]);
  });

  it('oculta totalmente conteúdo e lore das expansões na Enciclopédia para usuário sem desbloqueio e exibe quando desbloqueado', () => {
    // Usuário comum sem expansões
    useEntitlementsStore.setState({
      ownedPacks: [],
      devSimulateNormalUser: true,
    });

    const { rerender } = render(<EncyclopediaPage />);
    expect(screen.queryByText('Herculen')).toBeNull();
    expect(screen.queryByText('Jotun')).toBeNull();
    expect(screen.queryByText(/Corte do Crepúsculo/i)).toBeNull();
    expect(screen.queryByRole('button', { name: /Universos/i })).toBeNull();

    // Libera expansões (modo Dev / usuário com desbloqueio)
    act(() => {
      useEntitlementsStore.setState({
        ownedPacks: ['sangue-macabro', 'codinome-ampulheta'],
        devSimulateNormalUser: false,
      });
    });
    rerender(<EncyclopediaPage />);

    expect(screen.getByRole('heading', { name: 'Herculen' })).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'Jotun' })).toBeTruthy();
    expect(
      screen.getAllByText(/Corte do Crepúsculo/i).length
    ).toBeGreaterThan(0);
    expect(screen.getByRole('button', { name: /Universos/i })).toBeTruthy();
  });

  it('bloqueia cenários de expansão para usuário comum na criação de campanha e habilita packs automaticamente quando desbloqueado', async () => {
    const createCampaignMock = vi.mocked(services.createCampaign);
    createCampaignMock.mockResolvedValue(mockCampaign());

    // 1. Usuário normal sem expansões -> cenários de expansão bloqueados
    useEntitlementsStore.setState({
      ownedPacks: [],
      devSimulateNormalUser: true,
    });

    render(<CreateCampaignModal onClose={vi.fn()} onCreated={vi.fn()} />);
    const ampulhetaBtn = screen.getByRole('button', {
      name: /Codinome Ampulheta/i,
    });
    expect((ampulhetaBtn as HTMLButtonElement).disabled).toBe(true);
    cleanup();

    // 2. Com expansões desbloqueadas -> seleciona Codinome Ampulheta e habilita pack automaticamente
    useEntitlementsStore.setState({
      ownedPacks: ['codinome-ampulheta'],
      devSimulateNormalUser: false,
    });
    render(<CreateCampaignModal onClose={vi.fn()} onCreated={vi.fn()} />);
    fireEvent.change(screen.getByLabelText(/Nome da Campanha/i), {
      target: { value: 'Mesa Ampulheta' },
    });
    fireEvent.click(
      screen.getByRole('button', { name: /Codinome Ampulheta/i })
    );
    fireEvent.click(screen.getByRole('button', { name: /Criar Campanha/i }));

    await waitFor(() => {
      expect(createCampaignMock).toHaveBeenCalledTimes(1);
    });
    expect(
      createCampaignMock.mock.calls[0]?.[0].restrictions?.enabledPacks
    ).toEqual(['core', 'codinome-ampulheta']);
  });

  it('registra efeitos ativos funcionais para habilidades das expansões (Naga, Herculen, Petalin, Querub, Jotun)', () => {
    const nagaSpec = getCatalogActiveEffectSpec('naga-mudar-forma');
    expect(nagaSpec).toBeTruthy();
    expect(nagaSpec?.enhancements?.some((e) => e.id === 'naga-forma-lua')).toBe(
      true
    );
    expect(nagaSpec?.enhancements?.some((e) => e.id === 'naga-forma-po')).toBe(
      true
    );

    const herculen = dataRegistry.getLegacyById('herculen')!;
    const myxoFlight = herculen.heritages
      .find((h) => h.id === 'herculen-myxo')!
      .traits.find((t) => t.id === 'herculen-propulsao-alada')!;
    const flightSpec = buildEffectSpecFromAbility(myxoFlight, 'Herança Myxo');
    expect(flightSpec?.specialMovements).toEqual([
      { kind: 'voo', matchTerrestrial: true },
    ]);
  });
});
