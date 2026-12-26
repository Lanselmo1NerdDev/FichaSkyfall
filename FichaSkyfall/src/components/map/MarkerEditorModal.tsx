import { useState, type FormEvent } from 'react';
import { EyeOff, Loader2, Map as MapIcon, RotateCcw, Save, X } from 'lucide-react';
import type { MapDefinition, MapMarker, MapMarkerCategory } from '@/types';
import { MARKER_CATEGORY_META } from '@/data/maps';

const PIN_COLOR_PRESETS = [
  '#d95d24',
  '#d49a2a',
  '#2e7d6b',
  '#3b6ea5',
  '#8f2d8b',
  '#b42336',
  '#591f4c',
  '#334155',
];

export interface MarkerEditorFormValues {
  name: string;
  category: MapMarkerCategory;
  x: number;
  y: number;
  region: string;
  summary: string;
  description: string;
  color: string;
  linkedMapId: string | null;
  hiddenFromPlayers: boolean;
}

interface MarkerEditorModalProps {
  isMaster: boolean;
  /** Marcador existente sendo editado (null = criação de novo marcador) */
  editingMarker: MapMarker | null;
  /** Coordenadas iniciais ao criar um marcador clicando no mapa */
  initialCoords: { x: number; y: number };
  /** Lista de mapas disponíveis para vincular como sub-mapa (somente Mestre) */
  availableMaps: MapDefinition[];
  activeMapId: string;
  saving: boolean;
  onClose: () => void;
  onSubmit: (values: MarkerEditorFormValues) => Promise<void>;
  onRestoreOfficial?: () => Promise<void>;
  onRequestAttachNewSubmap?: () => void;
}

export function MarkerEditorModal({
  isMaster,
  editingMarker,
  initialCoords,
  availableMaps,
  activeMapId,
  saving,
  onClose,
  onSubmit,
  onRestoreOfficial,
  onRequestAttachNewSubmap,
}: MarkerEditorModalProps) {
  const [name, setName] = useState(editingMarker?.name ?? '');
  const [category, setCategory] = useState<MapMarkerCategory>(
    editingMarker?.category ?? 'campaign'
  );
  const [x, setX] = useState(editingMarker?.x ?? initialCoords.x);
  const [y, setY] = useState(editingMarker?.y ?? initialCoords.y);
  const [region, setRegion] = useState(editingMarker?.region ?? '');
  const [summary, setSummary] = useState(editingMarker?.summary ?? '');
  const [description, setDescription] = useState(
    editingMarker?.description ?? ''
  );
  const [color, setColor] = useState(
    editingMarker?.color ??
      MARKER_CATEGORY_META[editingMarker?.category ?? 'campaign'].color
  );
  const [linkedMapId, setLinkedMapId] = useState<string>(
    editingMarker?.linkedMapId ?? ''
  );
  const [hiddenFromPlayers, setHiddenFromPlayers] = useState(
    Boolean(editingMarker?.hiddenFromPlayers)
  );
  const [error, setError] = useState<string | null>(null);

  const linkableMaps = availableMaps.filter((m) => m.id !== activeMapId);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Informe o nome do marcador.');
      return;
    }
    setError(null);
    try {
      await onSubmit({
        name: name.trim(),
        category,
        x,
        y,
        region: region.trim(),
        summary: summary.trim(),
        description: description.trim(),
        color,
        linkedMapId: isMaster ? linkedMapId || null : null,
        hiddenFromPlayers: isMaster ? hiddenFromPlayers : false,
      });
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Erro ao salvar marcador.'
      );
    }
  };

  return (
    <div className="fixed inset-0 z-[1000] bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="w-full max-w-lg rounded-2xl border border-border bg-surface shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        <div className="px-5 py-3.5 border-b border-border flex items-center justify-between gap-2 bg-surface-elevated/60">
          <div>
            <h2 className="font-display text-base font-extrabold text-foreground">
              {editingMarker
                ? editingMarker.isOfficial
                  ? 'Editar Local na Campanha (Mestre)'
                  : 'Editar Marcador'
                : 'Novo Marcador da Campanha'}
            </h2>
            <p className="text-[11px] text-muted">
              Posição no mapa: X {x.toFixed(1)}% · Y {y.toFixed(1)}%
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-surface text-muted hover:text-foreground cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form
          onSubmit={(e) => void handleSubmit(e)}
          className="p-5 space-y-4 overflow-y-auto text-xs"
        >
          {error && (
            <div className="skyfall-alert-danger rounded-lg px-3 py-2 text-xs font-medium">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="space-y-1 sm:col-span-2">
              <span className="font-semibold text-foreground">Nome do Local *</span>
              <input
                type="text"
                required
                maxLength={120}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ex.: Taverna do Corvo, Acampamento do Grupo..."
                className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground text-xs"
              />
            </label>

            <label className="space-y-1">
              <span className="font-semibold text-foreground">Camada / Categoria</span>
              <select
                value={category}
                onChange={(e) => {
                  const next = e.target.value as MapMarkerCategory;
                  setCategory(next);
                  setColor(MARKER_CATEGORY_META[next].color);
                }}
                className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground text-xs"
              >
                {(
                  [
                    'campaign',
                    'city',
                    'capital',
                    'landmark',
                    'fall',
                    'dungeon',
                    'region',
                  ] as const
                ).map((cat) => (
                  <option key={cat} value={cat}>
                    {MARKER_CATEGORY_META[cat].label}
                  </option>
                ))}
              </select>
            </label>

            <label className="space-y-1">
              <span className="font-semibold text-foreground">Região / Distrito</span>
              <input
                type="text"
                value={region}
                onChange={(e) => setRegion(e.target.value)}
                placeholder="Ex.: Thur Thur, Anel Externo..."
                className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground text-xs"
              />
            </label>
          </div>

          {/* Cor do Pin */}
          <div className="space-y-1.5">
            <span className="font-semibold text-foreground block">Cor do Marcador</span>
            <div className="flex flex-wrap items-center gap-2">
              {PIN_COLOR_PRESETS.map((hex) => (
                <button
                  key={hex}
                  type="button"
                  onClick={() => setColor(hex)}
                  style={{ backgroundColor: hex }}
                  className={`w-6 h-6 rounded-full border-2 cursor-pointer transition ${
                    color.toLowerCase() === hex.toLowerCase()
                      ? 'border-foreground scale-110 ring-2 ring-primary/40'
                      : 'border-white/70'
                  }`}
                  aria-label={`Cor ${hex}`}
                />
              ))}
              <input
                type="color"
                value={color}
                onChange={(e) => setColor(e.target.value)}
                className="w-7 h-6 rounded border border-border bg-transparent cursor-pointer"
                title="Escolher cor personalizada"
              />
            </div>
          </div>

          <label className="space-y-1 block">
            <span className="font-semibold text-foreground">Resumo curto</span>
            <input
              type="text"
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="Uma frase curta exibida em destaque ao clicar no pin"
              className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground text-xs"
            />
          </label>

          <label className="space-y-1 block">
            <span className="font-semibold text-foreground">
              Descrição, Lore e Anotações
            </span>
            <textarea
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Detalhes sobre NPCs, missões, rotas locais, rumores da mesa..."
              className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground text-xs resize-y"
            />
          </label>

          {/* Ajuste fino de coordenadas */}
          <div className="grid grid-cols-2 gap-3">
            <label className="space-y-1">
              <span className="font-semibold text-muted">Posição X (0–100%)</span>
              <input
                type="number"
                step="any"
                min={0}
                max={100}
                value={x}
                onChange={(e) =>
                  setX(Math.max(0, Math.min(100, Number(e.target.value) || 0)))
                }
                className="w-full px-2.5 py-1.5 rounded-lg border border-border bg-background text-foreground text-xs"
              />
            </label>
            <label className="space-y-1">
              <span className="font-semibold text-muted">Posição Y (0–100%)</span>
              <input
                type="number"
                step="any"
                min={0}
                max={100}
                value={y}
                onChange={(e) =>
                  setY(Math.max(0, Math.min(100, Number(e.target.value) || 0)))
                }
                className="w-full px-2.5 py-1.5 rounded-lg border border-border bg-background text-foreground text-xs"
              />
            </label>
          </div>

          {/* Opções exclusivas do Mestre */}
          {isMaster && (
            <div className="rounded-xl border border-primary/30 bg-primary/5 p-3.5 space-y-3">
              <div className="text-[11px] font-display font-bold uppercase tracking-wider text-primary dark:text-accent">
                Controles do Mestre
              </div>

              <div className="space-y-1.5">
                <label className="font-semibold text-foreground flex items-center gap-1.5">
                  <MapIcon className="w-3.5 h-3.5 text-primary dark:text-accent" />
                  Sub-mapa vinculado a este ponto
                </label>
                <div className="flex flex-wrap gap-2">
                  <select
                    value={linkedMapId}
                    onChange={(e) => setLinkedMapId(e.target.value)}
                    className="flex-1 min-w-[180px] px-2.5 py-1.5 rounded-lg border border-border bg-background text-foreground text-xs"
                  >
                    <option value="">Nenhum sub-mapa vinculado</option>
                    {linkableMaps.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.name} {m.isOfficial ? '(Oficial)' : '(Campanha)'}
                      </option>
                    ))}
                  </select>
                  {editingMarker && onRequestAttachNewSubmap && (
                    <button
                      type="button"
                      onClick={onRequestAttachNewSubmap}
                      className="px-2.5 py-1.5 rounded-lg border border-primary/40 bg-surface text-primary dark:text-accent font-semibold hover:bg-primary/10 cursor-pointer"
                    >
                      + Anexar Novo Mapa
                    </button>
                  )}
                </div>
              </div>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={hiddenFromPlayers}
                  onChange={(e) => setHiddenFromPlayers(e.target.checked)}
                  className="accent-primary"
                />
                <span className="inline-flex items-center gap-1 text-foreground font-medium">
                  <EyeOff className="w-3.5 h-3.5 text-danger" />
                  Ocultar dos jogadores (visível apenas para o Mestre)
                </span>
              </label>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-border">
            {editingMarker?.isOfficial &&
            editingMarker.campaignMarkerRecordId &&
            onRestoreOfficial ? (
              <button
                type="button"
                disabled={saving}
                onClick={() => void onRestoreOfficial()}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-border text-muted hover:text-foreground text-xs font-semibold cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Restaurar Oficial
              </button>
            ) : (
              <span />
            )}

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-3.5 py-2 rounded-lg border border-border bg-surface-elevated text-xs font-semibold text-foreground cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-primary hover:bg-primary/90 text-primary-foreground text-xs font-bold disabled:opacity-50 cursor-pointer"
              >
                {saving ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Save className="w-3.5 h-3.5" />
                )}
                Salvar Marcador
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
