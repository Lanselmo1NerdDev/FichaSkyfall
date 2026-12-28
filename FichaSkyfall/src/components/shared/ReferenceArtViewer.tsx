import { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ChevronLeft,
  ChevronRight,
  Expand,
  ImageOff,
  X,
} from 'lucide-react';
import type { ClassId, ReferenceArt, ReferenceArtContext } from '@/types';

export interface ReferenceArtActiveChoices {
  legacyId?: string;
  heritageId?: string;
  curseId?: string;
  classId?: ClassId;
  pathId?: string;
  backgroundId?: string;
  talentId?: string;
}

export function scoreReferenceArtMatch(
  art: ReferenceArt,
  choices: ReferenceArtActiveChoices
): number {
  let hasCondition = false;
  let score = 0;

  if (art.curseId) {
    hasCondition = true;
    if (art.curseId !== choices.curseId) return 0;
    score += 100;
  }
  if (art.legacyId) {
    hasCondition = true;
    if (art.legacyId !== choices.legacyId) return 0;
    score += 100;
  }
  if (art.pathId) {
    hasCondition = true;
    if (art.pathId !== choices.pathId) return 0;
    score += 40;
  }
  if (art.classId) {
    hasCondition = true;
    if (art.classId !== choices.classId) return 0;
    score += 30;
  }
  if (art.backgroundId) {
    hasCondition = true;
    if (art.backgroundId !== choices.backgroundId) return 0;
    score += 25;
  }
  if (art.talentId) {
    hasCondition = true;
    if (art.talentId !== choices.talentId) return 0;
    score += 20;
  }
  if (art.heritageId) {
    hasCondition = true;
    if (art.heritageId !== choices.heritageId) return 0;
    score += 10;
  }

  return hasCondition ? score : 0;
}

export function resolveReferenceArtworks(
  artworks: readonly ReferenceArt[] | undefined,
  context: ReferenceArtContext,
  choices: ReferenceArtActiveChoices = {}
): ReferenceArt[] {
  if (!artworks || artworks.length === 0) return [];

  const withOriginalIdx = artworks
    .map((art, originalIdx) => ({ art, originalIdx }))
    .filter(({ art }) => {
      if (art.contexts && !art.contexts.includes(context)) return false;
      if (art.onlyWhenMatched) {
        return context === 'wizard' && scoreReferenceArtMatch(art, choices) > 0;
      }
      return true;
    });

  withOriginalIdx.sort((a, b) => {
    const orderA =
      context === 'wizard'
        ? (a.art.wizardOrder ?? Number.MAX_SAFE_INTEGER)
        : (a.art.encyclopediaOrder ?? Number.MAX_SAFE_INTEGER);
    const orderB =
      context === 'wizard'
        ? (b.art.wizardOrder ?? Number.MAX_SAFE_INTEGER)
        : (b.art.encyclopediaOrder ?? Number.MAX_SAFE_INTEGER);
    if (orderA !== orderB) return orderA - orderB;
    return a.originalIdx - b.originalIdx;
  });

  return withOriginalIdx.map(({ art }) => art);
}

interface ReferenceArtViewerProps {
  artworks?: ReferenceArt[];
  title: string;
  subtitle?: string;
  activeHeritageId?: string;
  activeChoices?: ReferenceArtActiveChoices;
  context?: ReferenceArtContext;
  variant?: 'sidebar' | 'inline' | 'encyclopedia' | 'featured';
  accentTone?: 'accent' | 'danger';
  className?: string;
}

export function ReferenceArtViewer({
  artworks,
  title,
  subtitle,
  activeHeritageId,
  activeChoices,
  context,
  variant = 'sidebar',
  accentTone = 'accent',
  className = '',
}: ReferenceArtViewerProps) {
  const effectiveContext: ReferenceArtContext =
    context ?? (variant === 'encyclopedia' ? 'encyclopedia' : 'wizard');

  const mergedChoices: ReferenceArtActiveChoices = useMemo(
    () => ({
      ...activeChoices,
      heritageId: activeChoices?.heritageId ?? activeHeritageId,
    }),
    [
      activeChoices?.legacyId,
      activeChoices?.heritageId,
      activeChoices?.curseId,
      activeChoices?.classId,
      activeChoices?.pathId,
      activeChoices?.backgroundId,
      activeChoices?.talentId,
      activeHeritageId,
    ]
  );

  const items = useMemo(
    () => resolveReferenceArtworks(artworks, effectiveContext, mergedChoices),
    [artworks, effectiveContext, mergedChoices]
  );

  const bestMatchIdx = useMemo(() => {
    if (effectiveContext !== 'wizard' || items.length === 0) return 0;
    let bestIdx = 0;
    let bestScore = 0;
    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      if (!item) continue;
      const score = scoreReferenceArtMatch(item, mergedChoices);
      if (score > bestScore) {
        bestScore = score;
        bestIdx = i;
      }
    }
    return bestIdx;
  }, [effectiveContext, items, mergedChoices]);

  const [index, setIndex] = useState(bestMatchIdx);
  const [loadedSrc, setLoadedSrc] = useState<string | null>(null);
  const [failedSrcs, setFailedSrcs] = useState<Record<string, boolean>>({});
  const [lightboxOpen, setLightboxOpen] = useState(false);

  // Sincroniza índice ao trocar de legado/maldição ou escolhas ativas na criação
  const itemsKey = items.map((item) => item.src).join('|');
  const choicesKey = [
    mergedChoices.legacyId ?? '',
    mergedChoices.heritageId ?? '',
    mergedChoices.curseId ?? '',
    mergedChoices.classId ?? '',
    mergedChoices.pathId ?? '',
    mergedChoices.backgroundId ?? '',
    mergedChoices.talentId ?? '',
  ].join('|');

  useEffect(() => {
    setIndex(bestMatchIdx);
  }, [itemsKey, choicesKey, bestMatchIdx]);

  const safeIndex = items.length > 0 ? Math.min(index, items.length - 1) : 0;
  const current = items[safeIndex];
  const hasMultiple = items.length > 1;

  const goPrev = () => {
    if (!hasMultiple) return;
    setIndex((prev) => (prev - 1 + items.length) % items.length);
  };

  const goNext = () => {
    if (!hasMultiple) return;
    setIndex((prev) => (prev + 1) % items.length);
  };

  // Navegação por teclado quando o lightbox está aberto
  useEffect(() => {
    if (!lightboxOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxOpen(false);
      } else if (e.key === 'ArrowLeft' && items.length > 1) {
        setIndex((prev) => (prev - 1 + items.length) % items.length);
      } else if (e.key === 'ArrowRight' && items.length > 1) {
        setIndex((prev) => (prev + 1) % items.length);
      }
    };
    window.addEventListener('keydown', handleKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handleKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [lightboxOpen, items.length]);

  const borderClass =
    accentTone === 'danger' ? 'border-danger/40' : 'border-accent/40';
  const badgeTextClass =
    accentTone === 'danger' ? 'text-danger' : 'text-accent';

  const stageHeightClass =
    variant === 'featured'
      ? 'h-80 sm:h-[26rem]'
      : variant === 'sidebar'
        ? 'h-64'
        : variant === 'inline'
          ? 'h-56 sm:h-64'
          : 'h-56 sm:h-60';

  if (!current || failedSrcs[current.src]) {
    return (
      <div
        className={`rounded-lg border ${borderClass} bg-surface-elevated/70 p-4 flex flex-col items-center justify-center text-center gap-2 ${stageHeightClass} ${className}`}
      >
        <ImageOff className="w-6 h-6 text-muted" />
        <p className="text-xs text-muted">
          Referência visual indisponível para {title}.
        </p>
      </div>
    );
  }

  const isLoaded = loadedSrc === current.src;

  return (
    <>
      <div
        className={`rounded-lg border ${borderClass} bg-surface-elevated/60 overflow-hidden ${className}`}
      >
        {/* Cabeçalho sutil */}
        <div className="flex items-center justify-between gap-2 px-3 py-2 border-b border-border/70 bg-surface/60">
          <div className="min-w-0">
            {subtitle && (
              <p
                className={`text-[10px] uppercase tracking-widest font-semibold ${badgeTextClass}`}
              >
                {subtitle}
              </p>
            )}
            <p className="font-display text-sm font-bold truncate">{title}</p>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {hasMultiple && (
              <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-surface border border-border text-muted">
                {safeIndex + 1}/{items.length}
              </span>
            )}
            <button
              type="button"
              onClick={() => setLightboxOpen(true)}
              title="Ampliar imagem"
              aria-label={`Ampliar referência visual de ${title}`}
              className="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-1 rounded border border-border bg-surface text-foreground hover:border-accent hover:text-accent transition cursor-pointer"
            >
              <Expand className="w-3 h-3" />
              <span className="hidden sm:inline">Ampliar</span>
            </button>
          </div>
        </div>

        {/* Palco da imagem */}
        <div
          className={`relative group w-full ${stageHeightClass} bg-parchment-stage flex items-center justify-center overflow-hidden`}
        >
          {!isLoaded && (
            <div
              aria-hidden="true"
              className="absolute inset-0 animate-pulse bg-surface-elevated/80"
            />
          )}

          <button
            type="button"
            onClick={() => setLightboxOpen(true)}
            aria-label={`Abrir imagem de ${title} em tela cheia`}
            className="w-full h-full flex items-center justify-center p-2 cursor-zoom-in focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <img
              key={current.src}
              src={current.src}
              alt={current.alt}
              loading="lazy"
              decoding="async"
              onLoad={() => setLoadedSrc(current.src)}
              onError={() =>
                setFailedSrcs((prev) => ({ ...prev, [current.src]: true }))
              }
              style={
                current.objectPosition
                  ? { objectPosition: current.objectPosition }
                  : undefined
              }
              className={`max-w-full max-h-full w-auto h-auto object-contain rounded transition-opacity duration-200 ${
                isLoaded ? 'opacity-100' : 'opacity-0'
              }`}
            />
          </button>

          {hasMultiple && (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  goPrev();
                }}
                aria-label="Imagem anterior"
                className="absolute left-2 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-background/85 border border-border text-foreground flex items-center justify-center hover:border-accent hover:text-accent transition shadow-sm cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  goNext();
                }}
                aria-label="Próxima imagem"
                className="absolute right-2 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-background/85 border border-border text-foreground flex items-center justify-center hover:border-accent hover:text-accent transition shadow-sm cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </>
          )}
        </div>

        {/* Legenda + indicadores */}
        {(current.caption || hasMultiple) && (
          <div className="px-3 py-2 border-t border-border/70 bg-surface/60 flex items-center justify-between gap-2">
            <p className="text-[11px] text-muted truncate">
              {current.caption ?? `Referência ${safeIndex + 1} de ${title}`}
            </p>
            {hasMultiple && (
              <div className="flex items-center gap-1 shrink-0">
                {items.map((art, i) => (
                  <button
                    key={art.src}
                    type="button"
                    onClick={() => setIndex(i)}
                    aria-label={`Ver imagem ${i + 1} de ${title}`}
                    className={`h-1.5 rounded-full transition-all cursor-pointer ${
                      i === safeIndex
                        ? accentTone === 'danger'
                          ? 'w-4 bg-danger'
                          : 'w-4 bg-accent'
                        : 'w-1.5 bg-border hover:bg-muted'
                    }`}
                  />
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Lightbox em tela cheia */}
      {lightboxOpen &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`Referência visual: ${title}`}
            onClick={() => setLightboxOpen(false)}
            className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex flex-col items-center justify-center p-4 sm:p-6"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-4xl flex flex-col items-center gap-3"
            >
              {/* Barra superior */}
              <div className="w-full flex items-center justify-between gap-3 text-white">
                <div className="min-w-0">
                  {subtitle && (
                    <p className="text-[11px] uppercase tracking-widest text-accent font-semibold">
                      {subtitle}
                    </p>
                  )}
                  <h3 className="font-display text-lg sm:text-xl font-bold truncate">
                    {title}
                    {current.caption ? ` — ${current.caption}` : ''}
                  </h3>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {hasMultiple && (
                    <span className="text-xs px-2 py-1 rounded bg-white/10 text-white/80">
                      {safeIndex + 1} / {items.length}
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => setLightboxOpen(false)}
                    aria-label="Fechar visualização ampliada"
                    className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* Imagem principal */}
              <div className="relative w-full flex items-center justify-center rounded-xl bg-[#f4eee7] border border-white/15 p-3 sm:p-4 min-h-[45vh] max-h-[75vh]">
                <img
                  src={current.src}
                  alt={current.alt}
                  className="max-h-[70vh] max-w-full w-auto h-auto object-contain rounded"
                />

                {hasMultiple && (
                  <>
                    <button
                      type="button"
                      onClick={goPrev}
                      aria-label="Imagem anterior"
                      className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/65 hover:bg-black/85 text-white border border-white/20 flex items-center justify-center transition cursor-pointer"
                    >
                      <ChevronLeft className="w-5 h-5" />
                    </button>
                    <button
                      type="button"
                      onClick={goNext}
                      aria-label="Próxima imagem"
                      className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/65 hover:bg-black/85 text-white border border-white/20 flex items-center justify-center transition cursor-pointer"
                    >
                      <ChevronRight className="w-5 h-5" />
                    </button>
                  </>
                )}
              </div>

              {/* Miniaturas inferiores */}
              {hasMultiple && (
                <div className="flex items-center justify-center gap-2 flex-wrap max-w-full">
                  {items.map((art, i) => (
                    <button
                      key={art.src}
                      type="button"
                      onClick={() => setIndex(i)}
                      aria-label={`Selecionar ${art.caption ?? `imagem ${i + 1}`}`}
                      className={`w-14 h-14 rounded-md overflow-hidden border-2 bg-[#f5efe8] transition cursor-pointer ${
                        i === safeIndex
                          ? 'border-accent scale-105'
                          : 'border-white/20 opacity-65 hover:opacity-100'
                      }`}
                    >
                      <img
                        src={art.src}
                        alt={art.alt}
                        className="w-full h-full object-cover object-top"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
