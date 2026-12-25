import { Check, Palette, RotateCcw, X } from 'lucide-react';
import {
  SHEET_COLOR_SCHEMES,
  type SheetColorSchemeId,
} from '@/data';
import { useThemeStore } from '@/store/useThemeStore';

interface SheetColorSchemeModalProps {
  sheetName: string;
  currentScheme: SheetColorSchemeId;
  onSelect: (scheme: SheetColorSchemeId) => void;
  onClose: () => void;
}

export function SheetColorSchemeModal({
  sheetName,
  currentScheme,
  onSelect,
  onClose,
}: SheetColorSchemeModalProps) {
  const { theme } = useThemeStore();
  const isDark = theme === 'dark';

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="w-full max-w-2xl max-h-[90vh] flex flex-col rounded-xl border border-border bg-surface shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-border">
          <div className="flex items-center gap-2.5 min-w-0">
            <Palette className="w-5 h-5 text-primary dark:text-accent shrink-0" />
            <div className="min-w-0">
              <h2 className="font-display text-lg font-bold truncate">
                Cores da Ficha — {sheetName}
              </h2>
              <p className="text-[11px] text-muted">
                Aplica-se apenas a esta ficha e funciona nos modos Claro e Escuro.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar"
            className="p-1.5 rounded text-muted hover:text-foreground cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Grid 3x3 de paletas */}
        <div className="p-5 overflow-y-auto flex-1">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {SHEET_COLOR_SCHEMES.map((scheme) => {
              const active = scheme.id === currentScheme;
              const preview = isDark ? scheme.darkPreview : scheme.lightPreview;

              return (
                <button
                  key={scheme.id}
                  type="button"
                  onClick={() => onSelect(scheme.id)}
                  aria-pressed={active}
                  title={scheme.reference}
                  className={`group text-left rounded-xl border p-3 transition cursor-pointer flex flex-col gap-2.5 ${
                    active
                      ? 'border-primary dark:border-accent ring-2 ring-primary/30 dark:ring-accent/35 bg-surface-elevated/80'
                      : 'border-border bg-surface hover:border-primary/60 dark:hover:border-accent/60 hover:bg-surface-elevated/40'
                  }`}
                >
                  {/* Mini-ficha de pré-visualização no modo atual (Claro ou Escuro) */}
                  <div
                    className="rounded-lg p-2.5 border transition-transform group-hover:scale-[1.01]"
                    style={{
                      backgroundColor: preview.bg,
                      borderColor: `${preview.primary}44`,
                    }}
                  >
                    <div
                      className="rounded-md p-2 space-y-2 border"
                      style={{
                        backgroundColor: preview.surface,
                        borderColor: `${preview.primary}33`,
                      }}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <span
                            className="w-4 h-4 rounded-sm shrink-0"
                            style={{ backgroundColor: preview.primary }}
                          />
                          <span
                            className="h-2 w-14 rounded-full"
                            style={{ backgroundColor: preview.accent }}
                          />
                        </div>
                        <span
                          className="h-2.5 w-8 rounded-sm shrink-0"
                          style={{ backgroundColor: preview.ribbon }}
                        />
                      </div>

                      {/* Mini swatches */}
                      <div className="flex items-center gap-1.5">
                        {[
                          preview.primary,
                          preview.accent,
                          preview.ribbon,
                          preview.bg,
                        ].map((hex, idx) => (
                          <span
                            key={idx}
                            className="h-2.5 flex-1 rounded-xs border border-black/15"
                            style={{ backgroundColor: hex }}
                          />
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Título e subtítulo */}
                  <div className="flex items-start justify-between gap-2 min-w-0">
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-foreground truncate">
                        {scheme.name}
                      </p>
                      <p className="text-[11px] text-muted truncate">
                        {scheme.subtitle}
                      </p>
                    </div>
                    {active && (
                      <span className="shrink-0 w-5 h-5 rounded-full bg-primary text-primary-foreground flex items-center justify-center">
                        <Check className="w-3 h-3" />
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 py-3 bg-surface-elevated border-t border-border flex items-center justify-between gap-2">
          <button
            type="button"
            disabled={currentScheme === 'default'}
            onClick={() => onSelect('default')}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md border border-border text-xs font-semibold text-muted hover:text-foreground cursor-pointer disabled:opacity-40"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Restaurar Padrão
          </button>

          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-md bg-primary text-primary-foreground text-xs font-semibold hover:brightness-110 cursor-pointer"
          >
            Concluir
          </button>
        </div>
      </div>
    </div>
  );
}
