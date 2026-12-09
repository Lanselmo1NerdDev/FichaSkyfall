import {
  PDFDocument,
  StandardFonts,
  rgb,
  type PDFFont,
  type PDFPage,
} from 'pdf-lib';
import { sanitizeWinAnsi } from './fieldMap10';

export interface AppendixSection {
  title: string;
  entries: Array<{ heading: string; meta?: string; body: string }>;
}

const A4_WIDTH = 595.28;
const A4_HEIGHT = 841.89;
const MARGIN = 44;
const CONTENT_WIDTH = A4_WIDTH - MARGIN * 2;

const COLOR_CRIMSON = rgb(0.36, 0.11, 0.14);
const COLOR_GOLD = rgb(0.68, 0.53, 0.14);
const COLOR_INK = rgb(0.12, 0.1, 0.11);
const COLOR_MUTED = rgb(0.4, 0.36, 0.38);
const COLOR_RULE = rgb(0.84, 0.8, 0.78);

function wrapText(
  text: string,
  font: PDFFont,
  fontSize: number,
  maxWidth: number
): string[] {
  const safe = sanitizeWinAnsi(text);
  const paragraphs = safe.split('\n');
  const lines: string[] = [];

  for (const para of paragraphs) {
    if (!para.trim()) {
      lines.push('');
      continue;
    }
    const words = para.split(/\s+/);
    let current = '';
    for (const word of words) {
      const candidate = current ? `${current} ${word}` : word;
      if (font.widthOfTextAtSize(candidate, fontSize) <= maxWidth) {
        current = candidate;
      } else {
        if (current) lines.push(current);
        current = word;
      }
    }
    if (current) lines.push(current);
  }
  return lines;
}

/**
 * Gera páginas extras A4 limpas e imprimíveis quando há overflow (>24 itens, >27 habilidades,
 * >27 magias) ou anotações/histórico do personagem.
 */
export async function appendOverflowAndNotesPages(
  pdfDoc: PDFDocument,
  characterName: string,
  sections: AppendixSection[]
): Promise<number> {
  const nonEmpty = sections.filter((s) => s.entries.length > 0);
  if (nonEmpty.length === 0) return 0;

  const fontRegular = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

  let pagesAdded = 0;
  let page: PDFPage | null = null;
  let cursorY = 0;

  const startNewPage = () => {
    page = pdfDoc.addPage([A4_WIDTH, A4_HEIGHT]);
    pagesAdded += 1;

    // Cabeçalho institucional limpo
    page.drawText(sanitizeWinAnsi(`FICHASKYFALL · APÊNDICE — ${characterName}`), {
      x: MARGIN,
      y: A4_HEIGHT - MARGIN + 6,
      size: 10,
      font: fontBold,
      color: COLOR_CRIMSON,
    });
    page.drawLine({
      start: { x: MARGIN, y: A4_HEIGHT - MARGIN - 2 },
      end: { x: A4_WIDTH - MARGIN, y: A4_HEIGHT - MARGIN - 2 },
      thickness: 1.2,
      color: COLOR_GOLD,
    });
    cursorY = A4_HEIGHT - MARGIN - 24;
  };

  const ensureSpace = (neededHeight: number) => {
    if (!page || cursorY - neededHeight < MARGIN) {
      startNewPage();
    }
  };

  startNewPage();

  for (const section of nonEmpty) {
    ensureSpace(34);
    page!.drawText(sanitizeWinAnsi(section.title.toUpperCase()), {
      x: MARGIN,
      y: cursorY,
      size: 11,
      font: fontBold,
      color: COLOR_CRIMSON,
    });
    cursorY -= 6;
    page!.drawLine({
      start: { x: MARGIN, y: cursorY },
      end: { x: A4_WIDTH - MARGIN, y: cursorY },
      thickness: 0.6,
      color: COLOR_RULE,
    });
    cursorY -= 14;

    for (const entry of section.entries) {
      const bodyLines = wrapText(entry.body, fontRegular, 9, CONTENT_WIDTH - 8);
      const blockHeight = 14 + (entry.meta ? 11 : 0) + bodyLines.length * 12 + 10;
      ensureSpace(Math.min(blockHeight, 120));

      page!.drawText(sanitizeWinAnsi(entry.heading), {
        x: MARGIN,
        y: cursorY,
        size: 10,
        font: fontBold,
        color: COLOR_INK,
      });
      cursorY -= 12;

      if (entry.meta) {
        page!.drawText(sanitizeWinAnsi(entry.meta), {
          x: MARGIN,
          y: cursorY,
          size: 8.5,
          font: fontRegular,
          color: COLOR_MUTED,
        });
        cursorY -= 11;
      }

      for (const line of bodyLines) {
        ensureSpace(14);
        if (line) {
          page!.drawText(line, {
            x: MARGIN + 4,
            y: cursorY,
            size: 9,
            font: fontRegular,
            color: COLOR_INK,
          });
        }
        cursorY -= 11.5;
      }
      cursorY -= 6;
    }

    cursorY -= 8;
  }

  return pagesAdded;
}
