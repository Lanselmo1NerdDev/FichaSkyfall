import fs from 'node:fs';
import path from 'node:path';
import { beforeEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { dataRegistry } from '@/data/registry';
import { ReferenceArtViewer } from '@/components/shared/ReferenceArtViewer';

describe('Referências Visuais de Legados e Maldições', () => {
  beforeEach(() => {
    cleanup();
  });

  it('associa pelo menos uma imagem existente em public/ a cada um dos 11 Legados e 4 Maldições', () => {
    const publicDir = path.resolve(process.cwd(), 'public');

    for (const legacy of dataRegistry.getLegacies()) {
      expect(legacy.referenceArt?.length, `Legado ${legacy.id}`).toBeGreaterThan(0);
      for (const art of legacy.referenceArt ?? []) {
        const filePath = path.join(publicDir, art.src.replace(/^\//, ''));
        expect(fs.existsSync(filePath), `Arquivo ausente: ${art.src}`).toBe(true);
      }
    }

    for (const curse of dataRegistry.getCurses()) {
      expect(curse.referenceArt?.length, `Maldição ${curse.id}`).toBeGreaterThan(0);
      for (const art of curse.referenceArt ?? []) {
        const filePath = path.join(publicDir, art.src.replace(/^\//, ''));
        expect(fs.existsSync(filePath), `Arquivo ausente: ${art.src}`).toBe(true);
      }
    }
  });

  it('navega entre imagens da galeria, sincroniza herança e abre/fecha lightbox', () => {
    const elfe = dataRegistry.getLegacyById('elfe')!;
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

    // Avança para a próxima imagem
    fireEvent.click(screen.getByRole('button', { name: 'Próxima imagem' }));
    expect(screen.getByText('Corte do Inverno')).toBeTruthy();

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
  });
});
