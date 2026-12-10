import { useState } from 'react';
import { Download, FileText, Loader2, X } from 'lucide-react';
import type { SkyfallSheet } from '@/types';

interface PdfExportModalProps {
  sheet: SkyfallSheet;
  onClose: () => void;
}

export function PdfExportModal({ sheet, onClose }: PdfExportModalProps) {
  const [includeEmptyPages, setIncludeEmptyPages] = useState(false);
  const [includeNotesAppendix, setIncludeNotesAppendix] = useState(true);
  const [flatten, setFlatten] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleExport = async () => {
    setLoading(true);
    setError(null);
    try {
      // Dynamic import mantém pdf-lib fora do bundle inicial da ficha
      const { downloadOfficialSheetPdf } = await import('@/pdf');
      await downloadOfficialSheetPdf(sheet, {
        includeEmptyPages,
        includeNotesAppendix,
        flatten,
      });
      onClose();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Erro ao gerar o PDF da ficha oficial.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-xl border border-border bg-surface shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-border">
          <div className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-accent" />
            <h2 className="font-display text-lg font-bold">
              Exportar PDF Oficial 1.0
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar"
            className="p-1 rounded text-muted hover:text-foreground cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <p className="text-xs text-muted leading-relaxed">
            Preenche automaticamente a ficha editável oficial de{' '}
            <strong className="text-foreground">Skyfall RPG 1.0</strong> com
            atributos, 6 Proteções, perícias, inventário, habilidades e magias
            de <strong className="text-foreground">{sheet.name}</strong>.
          </p>

          <div className="space-y-3">
            <label className="flex items-start gap-2.5 text-xs cursor-pointer">
              <input
                type="checkbox"
                checked={includeEmptyPages}
                onChange={(e) => setIncludeEmptyPages(e.target.checked)}
                className="mt-0.5 accent-accent"
              />
              <span>
                <strong className="text-foreground block">
                  Manter todas as 8 páginas do template
                </strong>
                <span className="text-muted">
                  Desmarcado (padrão): omite páginas em branco de habilidades (4–5) e
                  magias (6–8) não usadas.
                </span>
              </span>
            </label>

            <label className="flex items-start gap-2.5 text-xs cursor-pointer">
              <input
                type="checkbox"
                checked={includeNotesAppendix}
                onChange={(e) => setIncludeNotesAppendix(e.target.checked)}
                className="mt-0.5 accent-accent"
              />
              <span>
                <strong className="text-foreground block">
                  Incluir apêndice de anotações e história
                </strong>
                <span className="text-muted">
                  Anexa página A4 extra com descrição do personagem, motivação, aparência,
                  notas e eventuais itens/habilidades/magias excedentes.
                </span>
              </span>
            </label>

            <label className="flex items-start gap-2.5 text-xs cursor-pointer">
              <input
                type="checkbox"
                checked={flatten}
                onChange={(e) => setFlatten(e.target.checked)}
                className="mt-0.5 accent-accent"
              />
              <span>
                <strong className="text-foreground block">
                  Achatar campos (somente leitura para impressão)
                </strong>
                <span className="text-muted">
                  Desmarcado (padrão): o PDF continua editável no Acrobat, Chrome ou
                  qualquer leitor de PDF.
                </span>
              </span>
            </label>
          </div>

          {error && (
            <div className="rounded-md border border-danger/50 bg-danger/10 p-3 text-xs text-danger">
              {error}
            </div>
          )}
        </div>

        <div className="px-5 py-3.5 bg-surface-elevated border-t border-border flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="px-3.5 py-2 rounded-md border border-border text-xs font-medium text-muted hover:text-foreground cursor-pointer disabled:opacity-50"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={handleExport}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-primary hover:bg-primary/90 text-primary-foreground text-xs font-semibold cursor-pointer disabled:opacity-50"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Gerando PDF...
              </>
            ) : (
              <>
                <Download className="w-4 h-4" />
                Baixar PDF Oficial
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
