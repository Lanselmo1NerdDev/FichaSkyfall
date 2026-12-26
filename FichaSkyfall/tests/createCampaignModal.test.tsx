import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { CreateCampaignModal } from '@/components/campaign/CreateCampaignModal';
import type { Campaign } from '@/types';
import * as services from '@/services';

vi.mock('@/services', async () => {
  const actual = await vi.importActual<typeof import('@/services')>('@/services');
  return {
    ...actual,
    createCampaign: vi.fn(),
    uploadCampaignMapImage: vi.fn(),
    probeImageUrlDimensions: vi.fn(),
    upsertCampaignMap: vi.fn(),
  };
});

function makeMockCampaign(overrides?: Partial<Campaign>): Campaign {
  return {
    id: 'camp-123',
    ownerId: 'user-1',
    name: 'Campanha Teste',
    startingLevel: 1,
    restrictions: {
      allowCurses: true,
      blockedLegacyIds: [],
      blockedCurseIds: [],
      blockedClassIds: [],
      blockedPathIds: [],
      enabledPacks: ['core'],
      worldScenario: 'padrao',
      useOfficialMaps: true,
    },
    inviteToken: 'tok-abc',
    status: 'active',
    createdAt: '2026-12-26T00:00:00Z',
    ...overrides,
  };
}

describe('CreateCampaignModal — Criação Rápida vs Cenário Próprio', () => {
  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  it('cria campanha em cenário padrão rapidamente com todas as opções base habilitadas', async () => {
    const createCampaignMock = vi.mocked(services.createCampaign);
    createCampaignMock.mockResolvedValue(makeMockCampaign());

    const onCreated = vi.fn();
    render(<CreateCampaignModal onClose={vi.fn()} onCreated={onCreated} />);

    // Não exibe os controles detalhados de Cenário Próprio por padrão
    expect(screen.queryByText(/Mapa do Cenário Próprio/i)).toBeNull();
    expect(screen.getByText(/Criação rápida:/i)).toBeTruthy();

    fireEvent.change(screen.getByLabelText(/Nome da Campanha/i), {
      target: { value: 'Mesa Rápida de Opath' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Criar Campanha/i }));

    await waitFor(() => {
      expect(createCampaignMock).toHaveBeenCalledTimes(1);
    });

    expect(createCampaignMock).toHaveBeenCalledWith({
      name: 'Mesa Rápida de Opath',
      startingLevel: 1,
      restrictions: {
        allowCurses: true,
        blockedLegacyIds: [],
        blockedCurseIds: [],
        blockedClassIds: [],
        blockedPathIds: [],
        enabledPacks: ['core'],
        worldScenario: 'padrao',
        useOfficialMaps: true,
      },
    });
    expect(onCreated).toHaveBeenCalledTimes(1);
  });

  it('permite configurar Cenário Próprio com mapa padrão e filtrar legados, maldições, classes e trilhas disponíveis', async () => {
    const createCampaignMock = vi.mocked(services.createCampaign);
    createCampaignMock.mockResolvedValue(makeMockCampaign());

    render(<CreateCampaignModal onClose={vi.fn()} onCreated={vi.fn()} />);

    fireEvent.change(screen.getByLabelText(/Nome da Campanha/i), {
      target: { value: 'Mundo Sombrio Custom' },
    });

    // Seleciona Cenário Próprio
    fireEvent.click(screen.getByRole('button', { name: /Cenário Próprio/i }));

    expect(screen.getByText(/Mapa do Cenário Próprio/i)).toBeTruthy();
    expect(
      screen.getByText(/Opções Disponíveis para os Jogadores/i)
    ).toBeTruthy();

    // Desmarca 1 legado (Anuro), 1 classe (Ocultista), 1 trilha (Malandro) e desabilita maldições
    fireEvent.click(screen.getByRole('button', { name: 'Anuro' }));
    fireEvent.click(screen.getByRole('button', { name: 'Ocultista' }));
    fireEvent.click(screen.getByRole('button', { name: 'Malandro' }));
    fireEvent.click(screen.getByLabelText(/Permitir Maldições/i));

    fireEvent.click(screen.getByRole('button', { name: /Criar Campanha/i }));

    await waitFor(() => {
      expect(createCampaignMock).toHaveBeenCalledTimes(1);
    });

    const callArg = createCampaignMock.mock.calls[0]?.[0];
    expect(callArg?.restrictions?.worldScenario).toBe('proprio');
    expect(callArg?.restrictions?.useOfficialMaps).toBe(true);
    expect(callArg?.restrictions?.officialMapScenario).toBe('padrao');
    expect(callArg?.restrictions?.allowCurses).toBe(false);
    expect(callArg?.restrictions?.blockedLegacyIds).toEqual(['anuro']);
    expect(callArg?.restrictions?.blockedClassIds).toEqual(['ocultista']);
    expect(callArg?.restrictions?.blockedPathIds).toEqual(['malandro']);
  });

  it('exige configuração do mapa próprio quando não utiliza mapas padrão e salva o mapa inicial via URL', async () => {
    const createCampaignMock = vi.mocked(services.createCampaign);
    const probeMock = vi.mocked(services.probeImageUrlDimensions);
    const upsertMapMock = vi.mocked(services.upsertCampaignMap);

    createCampaignMock.mockResolvedValue(makeMockCampaign({ id: 'camp-own-map' }));
    probeMock.mockResolvedValue({ width: 2048, height: 1536 });
    upsertMapMock.mockResolvedValue({
      id: 'map-1',
      campaignId: 'camp-own-map',
      mapKey: 'custom-root-1',
      replacesOfficialMapId: null,
      parentMapKey: null,
      parentMarkerId: null,
      name: 'Continente de Eldoria',
      subtitle: null,
      description: null,
      imageUrl: 'https://example.com/eldoria.webp',
      storagePath: null,
      width: 2048,
      height: 1536,
      distanceUnit: 'km',
      scaleWidthUnits: 1500,
      hiddenFromPlayers: false,
      createdBy: 'user-1',
      createdAt: '2026-12-26T00:00:00Z',
      updatedAt: '2026-12-26T00:00:00Z',
    });

    const onCreated = vi.fn();
    render(<CreateCampaignModal onClose={vi.fn()} onCreated={onCreated} />);

    fireEvent.change(screen.getByLabelText(/Nome da Campanha/i), {
      target: { value: 'Crônicas de Eldoria' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Cenário Próprio/i }));
    fireEvent.click(screen.getByRole('button', { name: /Usar mapa próprio/i }));

    // Tentar criar sem informar o mapa deve exibir validação
    fireEvent.click(screen.getByRole('button', { name: /Criar Campanha/i }));
    expect(
      screen.getByText(/Informe o nome do seu mapa próprio/i)
    ).toBeTruthy();
    expect(createCampaignMock).not.toHaveBeenCalled();

    // Configura mapa via URL externa
    fireEvent.click(screen.getByRole('button', { name: /URL Externa/i }));
    fireEvent.change(
      screen.getByPlaceholderText(/https:\/\/exemplo\.com\/meu-continente\.webp/i),
      { target: { value: 'https://example.com/eldoria.webp' } }
    );
    fireEvent.change(
      screen.getByPlaceholderText(/Ex: Continente de Aethelgard/i),
      { target: { value: 'Continente de Eldoria' } }
    );
    fireEvent.change(screen.getByLabelText(/Largura total/i), {
      target: { value: '1500' },
    });

    fireEvent.click(screen.getByRole('button', { name: /Criar Campanha/i }));

    await waitFor(() => {
      expect(upsertMapMock).toHaveBeenCalledTimes(1);
    });

    expect(createCampaignMock).toHaveBeenCalledWith(
      expect.objectContaining({
        restrictions: expect.objectContaining({
          worldScenario: 'proprio',
          useOfficialMaps: false,
        }),
      })
    );
    expect(upsertMapMock).toHaveBeenCalledWith(
      expect.objectContaining({
        campaignId: 'camp-own-map',
        replacesOfficialMapId: null,
        parentMapKey: null,
        parentMarkerId: null,
        name: 'Continente de Eldoria',
        imageUrl: 'https://example.com/eldoria.webp',
        distanceUnit: 'km',
        scaleWidthUnits: 1500,
      })
    );
    expect(onCreated).toHaveBeenCalledTimes(1);
  });

  it('permite adiar a configuração do mapa próprio para a aba Mapa da Campanha', async () => {
    const createCampaignMock = vi.mocked(services.createCampaign);
    const upsertMapMock = vi.mocked(services.upsertCampaignMap);
    createCampaignMock.mockResolvedValue(makeMockCampaign());

    render(<CreateCampaignModal onClose={vi.fn()} onCreated={vi.fn()} />);

    fireEvent.change(screen.getByLabelText(/Nome da Campanha/i), {
      target: { value: 'Campanha Sem Mapa Ainda' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Cenário Próprio/i }));
    fireEvent.click(screen.getByRole('button', { name: /Usar mapa próprio/i }));
    fireEvent.click(screen.getByLabelText(/Configurar o mapa depois/i));

    fireEvent.click(screen.getByRole('button', { name: /Criar Campanha/i }));

    await waitFor(() => {
      expect(createCampaignMock).toHaveBeenCalledTimes(1);
    });
    expect(upsertMapMock).not.toHaveBeenCalled();
    expect(
      createCampaignMock.mock.calls[0]?.[0].restrictions?.useOfficialMaps
    ).toBe(false);
  });
});
