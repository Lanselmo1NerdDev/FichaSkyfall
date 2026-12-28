import fs from 'node:fs';
import path from 'node:path';
import { beforeEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { dataRegistry } from '@/data/registry';
import { DEITIES_FEATURED_ART } from '@/data/core/referenceArt';
import { DEFAULT_CAMPAIGN_RESTRICTIONS } from '@/types';
import {
  ReferenceArtViewer,
  resolveReferenceArtworks,
} from '@/components/shared/ReferenceArtViewer';

describe('Referências Visuais de Legados e Maldições', () => {
  beforeEach(() => {
    cleanup();
  });

  it('associa pelo menos uma imagem existente em public/ a cada um dos Legados (base e expansões), Maldições e itens ilustrados', () => {
    const publicDir = path.resolve(process.cwd(), 'public');
    const allPacks = {
      ...DEFAULT_CAMPAIGN_RESTRICTIONS,
      enabledPacks: ['core', 'sangue-macabro', 'codinome-ampulheta'] as const,
    };

    for (const legacy of dataRegistry.getLegacies({
      ...allPacks,
      enabledPacks: [...allPacks.enabledPacks],
    })) {
      expect(legacy.referenceArt?.length, `Legado ${legacy.id}`).toBeGreaterThan(0);
      for (const art of legacy.referenceArt ?? []) {
        const filePath = path.join(publicDir, art.src.replace(/^\//, ''));
        expect(fs.existsSync(filePath), `Arquivo ausente: ${art.src}`).toBe(true);
      }
    }

    for (const item of dataRegistry.getEquipment({
      ...allPacks,
      enabledPacks: [...allPacks.enabledPacks],
    })) {
      if (!item.imageUrl) continue;
      const filePath = path.join(publicDir, item.imageUrl.replace(/^\//, ''));
      expect(fs.existsSync(filePath), `Arquivo ausente: ${item.imageUrl}`).toBe(
        true
      );
    }

    for (const curse of dataRegistry.getCurses()) {
      expect(curse.referenceArt?.length, `Maldição ${curse.id}`).toBeGreaterThan(0);
      for (const art of curse.referenceArt ?? []) {
        const filePath = path.join(publicDir, art.src.replace(/^\//, ''));
        expect(fs.existsSync(filePath), `Arquivo ausente: ${art.src}`).toBe(true);
      }
    }

    expect(DEITIES_FEATURED_ART.length).toBeGreaterThan(0);
    for (const art of DEITIES_FEATURED_ART) {
      const filePath = path.join(publicDir, art.src.replace(/^\//, ''));
      expect(fs.existsSync(filePath), `Arquivo ausente: ${art.src}`).toBe(true);
    }
  });

  it('navega entre imagens da galeria, sincroniza herança e abre/fecha lightbox', () => {
    const elfe = dataRegistry.getLegacyById('elfe')!;

    // Enciclopédia: apenas elfe-1 e elfe-cortes
    expect(
      resolveReferenceArtworks(elfe.referenceArt, 'encyclopedia').map((a) => a.src)
    ).toEqual([
      '/images/legacies/elfe-1.webp',
      '/images/legacies/elfe-cortes.webp',
    ]);

    // Criação (sem Corte do Crepúsculo selecionada): elfe-1, inverno, outono, primavera, verão
    expect(
      resolveReferenceArtworks(elfe.referenceArt, 'wizard', {}).map((a) => a.src)
    ).toEqual([
      '/images/legacies/elfe-1.webp',
      '/images/legacies/elfe-inverno.webp',
      '/images/legacies/elfe-outono.webp',
      '/images/legacies/elfe-primavera.webp',
      '/images/legacies/elfe-verao.webp',
    ]);

    const { rerender } = render(
      <ReferenceArtViewer
        artworks={elfe.referenceArt}
        title={elfe.name}
        subtitle="Referência Visual · Legado"
        activeHeritageId="elfe-outono"
      />
    );

    expect(screen.getByText('Corte do Outono')).toBeTruthy();
    expect(screen.getByText('3/5')).toBeTruthy();

    // Avança para a próxima imagem (Primavera)
    fireEvent.click(screen.getByRole('button', { name: 'Próxima imagem' }));
    expect(screen.getByText('Corte da Primavera')).toBeTruthy();

    // Abre lightbox em tela cheia
    fireEvent.click(
      screen.getByRole('button', { name: /Ampliar referência visual de Elfe/i })
    );
    expect(screen.getByRole('dialog')).toBeTruthy();

    // Fecha com Escape
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).toBeNull();

    // Troca de herança atualiza automaticamente a arte exibida
    rerender(
      <ReferenceArtViewer
        artworks={elfe.referenceArt}
        title={elfe.name}
        subtitle="Referência Visual · Legado"
        activeHeritageId="elfe-verao"
      />
    );
    expect(screen.getByText('Corte do Verão')).toBeTruthy();

    // Com Corte do Crepúsculo selecionada (Codinome Ampulheta), mostra elfe-crepusculo
    rerender(
      <ReferenceArtViewer
        artworks={elfe.referenceArt}
        title={elfe.name}
        subtitle="Referência Visual · Legado"
        activeHeritageId="elfe-crepusculo"
      />
    );
    expect(
      screen.getByText('Elfe da Corte do Crepúsculo (Codinome Ampulheta)')
    ).toBeTruthy();
  });

  it('separa ordem entre Criação e Enciclopédia e aplica gatilhos de Herança e Maldição em Anuro', () => {
    const anuro = dataRegistry.getLegacyById('anuro')!;

    // Enciclopédia: anuro-1, anuro-2, anuro-bufonin, anuros-grupo
    const encArt = resolveReferenceArtworks(anuro.referenceArt, 'encyclopedia');
    expect(encArt.map((a) => a.src)).toEqual([
      '/images/legacies/anuro-1.webp',
      '/images/legacies/anuro-2.webp',
      '/images/legacies/anuro-bufonin.webp',
      '/images/legacies/anuros-grupo.webp',
    ]);

    // Criação sem Sombrio: anuro-1, anuro-3, anuro-2, anuro-bufonin
    const wizArt = resolveReferenceArtworks(anuro.referenceArt, 'wizard', {});
    expect(wizArt.map((a) => a.src)).toEqual([
      '/images/legacies/anuro-1.webp',
      '/images/legacies/anuro-3.webp',
      '/images/legacies/anuro-2.webp',
      '/images/legacies/anuro-bufonin.webp',
    ]);

    // Herança Ranin -> anuro-2
    const { rerender } = render(
      <ReferenceArtViewer
        artworks={anuro.referenceArt}
        title={anuro.name}
        activeChoices={{ legacyId: 'anuro', heritageId: 'anuro-ranin' }}
        variant="sidebar"
      />
    );
    expect(screen.getByText('Anuro — Ranin')).toBeTruthy();

    // Herança Bufonin -> anuro-bufonin
    rerender(
      <ReferenceArtViewer
        artworks={anuro.referenceArt}
        title={anuro.name}
        activeChoices={{ legacyId: 'anuro', heritageId: 'anuro-bufonin' }}
        variant="sidebar"
      />
    );
    expect(screen.getByText('Anuro — Bufonin')).toBeTruthy();

    // Maldição Sombrio -> Hieronomus (anuro-sombrio.webp) entra e assume prioridade
    rerender(
      <ReferenceArtViewer
        artworks={anuro.referenceArt}
        title={anuro.name}
        activeChoices={{
          legacyId: 'anuro',
          heritageId: 'anuro-bufonin',
          curseId: 'sombrio',
        }}
        variant="sidebar"
      />
    );
    expect(screen.getByText('Hieronomus — Anuro Sombrio')).toBeTruthy();
  });

  it('separa ordem entre Criação e Enciclopédia e mapeia todas as 5 heranças de Draco', () => {
    const draco = dataRegistry.getLegacyById('draco')!;

    expect(
      resolveReferenceArtworks(draco.referenceArt, 'wizard', {}).map((a) => a.src)
    ).toEqual([
      '/images/legacies/draco-1.webp',
      '/images/legacies/draco-2.webp',
      '/images/legacies/draco-azul.webp',
      '/images/legacies/draco-4.webp',
      '/images/legacies/draco-verde.webp',
    ]);

    expect(
      resolveReferenceArtworks(draco.referenceArt, 'encyclopedia').map((a) => a.src)
    ).toEqual([
      '/images/legacies/draco-3.webp',
      '/images/legacies/draco-2.webp',
      '/images/legacies/draco-1.webp',
      '/images/legacies/draco-4.webp',
    ]);

    const { rerender } = render(
      <ReferenceArtViewer
        artworks={draco.referenceArt}
        title={draco.name}
        activeChoices={{ legacyId: 'draco', heritageId: 'draco-azuis' }}
        variant="sidebar"
      />
    );
    expect(screen.getByText('Mukô — Escamas Azuis')).toBeTruthy();

    rerender(
      <ReferenceArtViewer
        artworks={draco.referenceArt}
        title={draco.name}
        activeChoices={{ legacyId: 'draco', heritageId: 'draco-verdes' }}
        variant="sidebar"
      />
    );
    expect(screen.getByText('Draco — Escamas Verdes')).toBeTruthy();
  });
});
