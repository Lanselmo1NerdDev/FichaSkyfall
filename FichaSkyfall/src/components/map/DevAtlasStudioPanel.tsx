import { useState } from 'react';
import {
  Check,
  Copy,
  Crosshair,
  EyeOff,
  Hexagon,
  Loader2,
  Map as MapIcon,
  MapPin,
  PenTool,
  Pencil,
  Plus,
  RotateCcw,
  Route,
  Save,
  Trash2,
  Undo2,
  X,
} from 'lucide-react';
import type {
  MapDefinition,
  MapMarker,
  MapMarkerCategory,
  MapRegionOverlay,
  MapRouteEdge,
  MapRouteKind,
} from '@/types';
import { MARKER_CATEGORY_META, ROUTE_KIND_META } from '@/data/maps';

export interface DraftRouteState {
  fromMarkerId: string;
  toMarkerId: string;
  kind: MapRouteKind;
  name: string;
  hazard: string;
  speedMultiplier: number;
  waypoints: Array<[number, number]>;
}

export type DevStudioTab = 'routes' | 'markers' | 'regions';
export type StudioEditorMode = 'dev-atlas' | 'campaign-master';

export interface DevMarkerDraft {
  editingId: string | null; // null = novo marcador
  name: string;
  category: MapMarkerCategory;
  x: number;
  y: number;
  region: string;
  summary: string;
  description: string;
  tradeGoods: string;
  population: string;
  tagsText: string;
  color: string;
  linkedMapId: string;
  hiddenFromPlayers?: boolean;
  pickingPosition: boolean;
}

export interface DevRegionDraft {
  editingId: string | null; // null = nova região
  name: string;
  color: string;
  capital: string;
  summary: string;
  tradeGoods: string;
  population: string;
  linkedMapId: string;
  points: Array<[number, number]>;
  drawingVertices: boolean;
}

export interface DevAtlasStudioProps {
  studioMode?: StudioEditorMode;
  mapId: string;
  mapName: string;
  allMaps: MapDefinition[];
  tab: DevStudioTab;
  onChangeTab: (tab: DevStudioTab) => void;
  onOpenMapManager?: () => void;
  // Rotas
  routes: MapRouteEdge[];
  draftRoute: DraftRouteState;
  dirtyRoutes: boolean;
  savingRoutes: boolean;
  onChangeDraftRoute: (next: DraftRouteState) => void;
  onAddRouteFromDraft: () => void;
  onDeleteRoute: (routeId: string) => void;
  onClearAllRoutes: () => void;
  onSaveRoutesToProject: () => Promise<void>;
  onResetRoutesToBuiltin: () => Promise<void>;
  // Marcadores
  markers: MapMarker[];
  markerDraft: DevMarkerDraft | null;
  dirtyMarkers: boolean;
  savingMarkers: boolean;
  onStartNewMarker: () => void;
  onStartEditMarker: (marker: MapMarker) => void;
  onChangeMarkerDraft: (next: DevMarkerDraft | null) => void;
  onCommitMarkerDraft: () => void;
  onDeleteMarker: (markerId: string) => void;
  onSaveMarkersToProject: () => Promise<void>;
  onResetMarkersToBuiltin: () => Promise<void>;
  // Regiões
  regions: MapRegionOverlay[];
  regionDraft: DevRegionDraft | null;
  dirtyRegions: boolean;
  savingRegions: boolean;
  onStartNewRegion: () => void;
  onStartEditRegion: (region: MapRegionOverlay) => void;
  onChangeRegionDraft: (next: DevRegionDraft | null) => void;
  onCommitRegionDraft: () => void;
  onDeleteRegion: (regionId: string) => void;
  onSaveRegionsToProject: () => Promise<void>;
  onResetRegionsToBuiltin: () => Promise<void>;
  onClose: () => void;
}

const REGION_COLOR_PRESETS = [
  '#8b4fa6',
  '#d99b26',
  '#7a9a36',
  '#2e8555',
  '#8a3b6e',
  '#3d7fa6',
  '#4da6b8',
  '#2a8f7a',
  '#1e6b3a',
  '#b42336',
];

export function DevAtlasStudioPanel({
  studioMode = 'dev-atlas',
  mapId,
  mapName,
  allMaps,
  tab,
  onChangeTab,
  onOpenMapManager,
  routes,
  draftRoute,
  dirtyRoutes,
  savingRoutes,
  onChangeDraftRoute,
  onAddRouteFromDraft,
  onDeleteRoute,
  onClearAllRoutes,
  onSaveRoutesToProject,
  onResetRoutesToBuiltin,
  markers,
  markerDraft,
  dirtyMarkers,
  savingMarkers,
  onStartNewMarker,
  onStartEditMarker,
  onChangeMarkerDraft,
  onCommitMarkerDraft,
  onDeleteMarker,
  onSaveMarkersToProject,
  onResetMarkersToBuiltin,
  regions,
  regionDraft,
  dirtyRegions,
  savingRegions,
  onStartNewRegion,
  onStartEditRegion,
  onChangeRegionDraft,
  onCommitRegionDraft,
  onDeleteRegion,
  onSaveRegionsToProject,
  onResetRegionsToBuiltin,
  onClose,
}: DevAtlasStudioProps) {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [markerSearch, setMarkerSearch] = useState('');

  const sortedMarkers = [...markers].sort((a, b) =>
    a.name.localeCompare(b.name, 'pt-BR')
  );
  const filteredMarkers = markerSearch.trim()
    ? sortedMarkers.filter((m) =>
        m.name.toLowerCase().includes(markerSearch.trim().toLowerCase())
      )
    : sortedMarkers;

  const linkableMaps = allMaps.filter((m) => m.id !== mapId);

  const fromMarker = markers.find((m) => m.id === draftRoute.fromMarkerId);
  const toMarker = markers.find((m) => m.id === draftRoute.toMarkerId);
  const canAddRoute =
    Boolean(draftRoute.fromMarkerId) &&
    Boolean(draftRoute.toMarkerId) &&
    draftRoute.fromMarkerId !== draftRoute.toMarkerId;

  const copyJson = async (key: string, data: unknown) => {
    await navigator.clipboard.writeText(JSON.stringify(data, null, 2));
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1800);
  };

  const isCampaignMode = studioMode === 'campaign-master';

  return (
    <div className="pointer-events-auto rounded-xl border-2 border-primary/60 bg-surface/98 backdrop-blur-md shadow-2xl p-3 space-y-2.5 text-xs max-h-[76vh] flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between gap-2 border-b border-border pb-2 shrink-0">
        <div className="min-w-0">
          <div className="font-display font-bold text-sm text-primary dark:text-accent flex items-center gap-1.5">
            <PenTool className="w-4 h-4 shrink-0" />
            <span className="truncate">
              {isCampaignMode
                ? 'Editor do Mapa da Campanha'
                : 'Editor Oficial do Atlas (Dev)'}
            </span>
          </div>
          <div className="text-[10px] text-muted truncate">{mapName}</div>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          {isCampaignMode && onOpenMapManager && (
            <button
              type="button"
              onClick={onOpenMapManager}
              title="Anexar ou substituir mapas da campanha"
              className="inline-flex items-center gap-1 px-2 py-1 rounded-md border border-primary/40 bg-primary/10 hover:bg-primary/20 text-[10px] font-bold text-primary dark:text-accent cursor-pointer"
            >
              <MapIcon className="w-3 h-3" />
              Mapas
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="text-muted hover:text-foreground cursor-pointer p-0.5"
            title="Fechar editor"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* 3 Abas: Marcadores · Regiões · Rotas */}
      <div className="grid grid-cols-3 gap-1 shrink-0">
        {(
          [
            ['markers', `Marcadores (${markers.length})`, MapPin, dirtyMarkers],
            ['regions', `Regiões (${regions.length})`, Hexagon, dirtyRegions],
            ['routes', `Rotas (${routes.length})`, Route, dirtyRoutes],
          ] as const
        ).map(([key, label, Icon, isDirty]) => (
          <button
            key={key}
            type="button"
            onClick={() => onChangeTab(key)}
            className={`px-2 py-1.5 rounded-lg text-[11px] font-bold flex items-center justify-center gap-1 transition cursor-pointer ${
              tab === key
                ? 'bg-primary text-primary-foreground shadow-xs'
                : 'bg-surface-elevated text-muted hover:text-foreground'
            }`}
          >
            <Icon className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">{label}</span>
            {isDirty && <span className="text-amber-300">*</span>}
          </button>
        ))}
      </div>

      {/* Conteúdo rolável da aba ativa */}
      <div className="overflow-y-auto space-y-2.5 pr-0.5 flex-1 min-h-0">
        {/* ==================== ABA: MARCADORES ==================== */}
        {tab === 'markers' && (
          <>
            {markerDraft ? (
              <div className="space-y-2 rounded-lg border border-border bg-surface-elevated/60 p-2.5">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-foreground">
                    {markerDraft.editingId ? 'Editar Marcador' : 'Novo Marcador'}
                  </span>
                  <button
                    type="button"
                    onClick={() => onChangeMarkerDraft(null)}
                    className="text-[11px] text-muted hover:text-foreground cursor-pointer"
                  >
                    Voltar à lista
                  </button>
                </div>

                {/* Botão de posicionar clicando no mapa */}
                <div className="flex items-center justify-between gap-2 rounded-lg border border-primary/35 bg-primary/10 px-2.5 py-1.5">
                  <div className="text-[11px]">
                    <span className="font-semibold text-foreground">
                      X: {markerDraft.x.toFixed(2)}% · Y: {markerDraft.y.toFixed(2)}%
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      onChangeMarkerDraft({
                        ...markerDraft,
                        pickingPosition: !markerDraft.pickingPosition,
                      })
                    }
                    className={`inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] font-bold cursor-pointer ${
                      markerDraft.pickingPosition
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-surface border border-border text-foreground'
                    }`}
                  >
                    <Crosshair className="w-3 h-3" />
                    {markerDraft.pickingPosition
                      ? 'Clique no mapa...'
                      : 'Reposicionar'}
                  </button>
                </div>

                <input
                  type="text"
                  value={markerDraft.name}
                  onChange={(e) =>
                    onChangeMarkerDraft({ ...markerDraft, name: e.target.value })
                  }
                  placeholder="Nome do local *"
                  className="w-full px-2.5 py-1.5 rounded border border-border bg-background text-xs text-foreground"
                />

                <div className="grid grid-cols-2 gap-1.5">
                  <select
                    value={markerDraft.category}
                    onChange={(e) =>
                      onChangeMarkerDraft({
                        ...markerDraft,
                        category: e.target.value as MapMarkerCategory,
                      })
                    }
                    className="px-2 py-1.5 rounded border border-border bg-background text-xs text-foreground"
                  >
                    {(
                      [
                        'capital',
                        'city',
                        'landmark',
                        'fall',
                        'dungeon',
                        'region',
                        'campaign',
                      ] as const
                    ).map((cat) => (
                      <option key={cat} value={cat}>
                        {MARKER_CATEGORY_META[cat].label}
                      </option>
                    ))}
                  </select>

                  <input
                    type="text"
                    value={markerDraft.region}
                    onChange={(e) =>
                      onChangeMarkerDraft({
                        ...markerDraft,
                        region: e.target.value,
                      })
                    }
                    placeholder="Região / Distrito"
                    className="px-2 py-1.5 rounded border border-border bg-background text-xs text-foreground"
                  />
                </div>

                <input
                  type="text"
                  value={markerDraft.summary}
                  onChange={(e) =>
                    onChangeMarkerDraft({
                      ...markerDraft,
                      summary: e.target.value,
                    })
                  }
                  placeholder="Resumo curto"
                  className="w-full px-2.5 py-1.5 rounded border border-border bg-background text-xs text-foreground"
                />

                <textarea
                  rows={3}
                  value={markerDraft.description}
                  onChange={(e) =>
                    onChangeMarkerDraft({
                      ...markerDraft,
                      description: e.target.value,
                    })
                  }
                  placeholder="Descrição / Lore detalhada"
                  className="w-full px-2.5 py-1.5 rounded border border-border bg-background text-xs text-foreground resize-y"
                />

                <div className="grid grid-cols-2 gap-1.5">
                  <input
                    type="text"
                    value={markerDraft.tradeGoods}
                    onChange={(e) =>
                      onChangeMarkerDraft({
                        ...markerDraft,
                        tradeGoods: e.target.value,
                      })
                    }
                    placeholder="Comércio (opcional)"
                    className="px-2 py-1.5 rounded border border-border bg-background text-xs text-foreground"
                  />
                  <input
                    type="text"
                    value={markerDraft.population}
                    onChange={(e) =>
                      onChangeMarkerDraft({
                        ...markerDraft,
                        population: e.target.value,
                      })
                    }
                    placeholder="População (opcional)"
                    className="px-2 py-1.5 rounded border border-border bg-background text-xs text-foreground"
                  />
                </div>

                <div className="grid grid-cols-2 gap-1.5">
                  <input
                    type="text"
                    value={markerDraft.tagsText}
                    onChange={(e) =>
                      onChangeMarkerDraft({
                        ...markerDraft,
                        tagsText: e.target.value,
                      })
                    }
                    placeholder="Tags (vírgula: Minhocão, Ruína...)"
                    className="px-2 py-1.5 rounded border border-border bg-background text-xs text-foreground"
                  />
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] text-muted">Cor:</span>
                    <input
                      type="color"
                      value={
                        markerDraft.color ||
                        MARKER_CATEGORY_META[markerDraft.category].color
                      }
                      onChange={(e) =>
                        onChangeMarkerDraft({
                          ...markerDraft,
                          color: e.target.value,
                        })
                      }
                      className="w-7 h-6 rounded border border-border bg-transparent cursor-pointer"
                    />
                    {markerDraft.color && (
                      <button
                        type="button"
                        onClick={() =>
                          onChangeMarkerDraft({ ...markerDraft, color: '' })
                        }
                        className="text-[10px] text-muted hover:text-foreground cursor-pointer"
                      >
                        Padrão
                      </button>
                    )}
                  </div>
                </div>

                <select
                  value={markerDraft.linkedMapId}
                  onChange={(e) =>
                    onChangeMarkerDraft({
                      ...markerDraft,
                      linkedMapId: e.target.value,
                    })
                  }
                  className="w-full px-2 py-1.5 rounded border border-border bg-background text-xs text-foreground"
                >
                  <option value="">Sem sub-mapa vinculado</option>
                  {linkableMaps.map((m) => (
                    <option key={m.id} value={m.id}>
                      Sub-mapa: {m.name}
                    </option>
                  ))}
                </select>

                {isCampaignMode && (
                  <label className="flex items-center gap-2 text-[11px] text-foreground cursor-pointer select-none pt-0.5">
                    <input
                      type="checkbox"
                      checked={Boolean(markerDraft.hiddenFromPlayers)}
                      onChange={(e) =>
                        onChangeMarkerDraft({
                          ...markerDraft,
                          hiddenFromPlayers: e.target.checked,
                        })
                      }
                      className="accent-primary"
                    />
                    <EyeOff className="w-3.5 h-3.5 text-muted" />
                    <span>Ocultar dos jogadores (visível só para o Mestre)</span>
                  </label>
                )}

                <div className="flex items-center gap-1.5 pt-1">
                  <button
                    type="button"
                    disabled={!markerDraft.name.trim() || savingMarkers}
                    onClick={onCommitMarkerDraft}
                    className="flex-1 py-1.5 px-3 rounded-lg bg-primary text-primary-foreground text-xs font-bold flex items-center justify-center gap-1.5 disabled:opacity-40 cursor-pointer"
                  >
                    {savingMarkers && <Loader2 className="w-3 h-3 animate-spin" />}
                    {markerDraft.editingId
                      ? isCampaignMode
                        ? 'Salvar Marcador'
                        : 'Aplicar Alterações'
                      : 'Adicionar Marcador'}
                  </button>
                  <button
                    type="button"
                    onClick={() => onChangeMarkerDraft(null)}
                    className="px-2.5 py-1.5 rounded-lg border border-border bg-surface text-xs cursor-pointer"
                  >
                    Cancelar
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className="rounded-lg bg-primary/10 border border-primary/25 px-2.5 py-1.5 text-[11px] text-foreground">
                  Clique em qualquer <strong>marcador no mapa</strong> (ou na lista abaixo)
                  para editar/mover/excluir, ou crie um novo!
                </div>

                <div className="flex items-center gap-1.5">
                  <input
                    type="text"
                    value={markerSearch}
                    onChange={(e) => setMarkerSearch(e.target.value)}
                    placeholder="Filtrar marcadores..."
                    className="flex-1 px-2.5 py-1.5 rounded-lg border border-border bg-background text-xs text-foreground"
                  />
                  <button
                    type="button"
                    onClick={onStartNewMarker}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-primary text-primary-foreground text-xs font-bold shrink-0 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" /> Novo
                  </button>
                </div>

                <div className="max-h-52 overflow-y-auto divide-y divide-border/50 rounded-lg border border-border bg-background/60">
                  {filteredMarkers.map((mk) => (
                    <div
                      key={mk.id}
                      className="px-2 py-1.5 flex items-center justify-between gap-2 text-[11px]"
                    >
                      <button
                        type="button"
                        onClick={() => onStartEditMarker(mk)}
                        className="flex items-center gap-1.5 min-w-0 flex-1 text-left cursor-pointer hover:text-primary dark:hover:text-accent"
                      >
                        <span
                          className="w-2.5 h-2.5 rounded-full shrink-0"
                          style={{
                            backgroundColor:
                              mk.color || MARKER_CATEGORY_META[mk.category].color,
                          }}
                        />
                        <div className="min-w-0">
                          <div className="font-semibold text-foreground truncate flex items-center gap-1">
                            <span className="truncate">{mk.name}</span>
                            {mk.hiddenFromPlayers && (
                              <span className="text-[9px] px-1 rounded bg-danger/15 text-danger font-bold shrink-0">
                                Oculto
                              </span>
                            )}
                            {isCampaignMode && !mk.isOfficial && !mk.createdByMaster && (
                              <span className="text-[9px] px-1 rounded bg-accent/20 text-foreground font-bold shrink-0">
                                Jogador
                              </span>
                            )}
                          </div>
                          <div className="text-[10px] text-muted truncate">
                            {MARKER_CATEGORY_META[mk.category].shortLabel} · ({mk.x}%, {mk.y}%)
                          </div>
                        </div>
                      </button>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => onStartEditMarker(mk)}
                          title="Editar"
                          className="p-1 rounded text-muted hover:text-primary cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteMarker(mk.id)}
                          title="Excluir"
                          className="p-1 rounded text-muted hover:text-danger cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}

            {/* Rodapé Marcadores */}
            {isCampaignMode ? (
              <div className="flex items-center justify-between gap-2 pt-2 border-t border-border text-[10px] text-muted">
                <span className="leading-snug">
                  Alterações salvas automaticamente nesta campanha.
                </span>
                <button
                  type="button"
                  disabled={savingMarkers}
                  onClick={() => void onResetMarkersToBuiltin()}
                  title="Restaurar marcadores oficiais do Atlas neste mapa"
                  className="py-1 px-2 rounded border border-border text-[11px] text-muted hover:text-foreground flex items-center gap-1 shrink-0 cursor-pointer disabled:opacity-50"
                >
                  {savingMarkers ? (
                    <Loader2 className="w-3 h-3 animate-spin" />
                  ) : (
                    <RotateCcw className="w-3 h-3" />
                  )}
                  Restaurar oficiais
                </button>
              </div>
            ) : (
              <div className="space-y-1.5 pt-2 border-t border-border">
                <button
                  type="button"
                  disabled={savingMarkers}
                  onClick={() => void onSaveMarkersToProject()}
                  className="w-full py-2 px-3 rounded-lg bg-success hover:brightness-110 text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow cursor-pointer disabled:opacity-50"
                >
                  {savingMarkers ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Save className="w-3.5 h-3.5" />
                  )}
                  {dirtyMarkers
                    ? 'Salvar Marcadores no Atlas *'
                    : 'Salvar Marcadores no Atlas'}
                </button>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => void copyJson('markers', markers)}
                    className="flex-1 py-1.5 px-2 rounded border border-border bg-surface-elevated text-[11px] font-semibold flex items-center justify-center gap-1 cursor-pointer"
                  >
                    {copiedKey === 'markers' ? (
                      <>
                        <Check className="w-3 h-3 text-success" /> Copiado!
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3" /> Copiar JSON
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    disabled={savingMarkers}
                    onClick={() => void onResetMarkersToBuiltin()}
                    className="py-1.5 px-2 rounded border border-border text-[11px] text-muted hover:text-foreground flex items-center gap-1 cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" /> Restaurar
                  </button>
                </div>
              </div>
            )}
          </>
        )}

        {/* ==================== ABA: REGIÕES ==================== */}
        {tab === 'regions' && (
          <>
            {regionDraft ? (
              <div className="space-y-2 rounded-lg border border-border bg-surface-elevated/60 p-2.5">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-foreground">
                    {regionDraft.editingId ? 'Editar Região' : 'Nova Região'}
                  </span>
                  <button
                    type="button"
                    onClick={() => onChangeRegionDraft(null)}
                    className="text-[11px] text-muted hover:text-foreground cursor-pointer"
                  >
                    Voltar à lista
                  </button>
                </div>

                {/* Controle de desenho de vértices */}
                <div className="rounded-lg border border-primary/35 bg-primary/10 p-2 space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    <span>
                      Vértices do polígono:{' '}
                      <strong className="text-foreground">
                        {regionDraft.points.length}
                      </strong>
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        onChangeRegionDraft({
                          ...regionDraft,
                          drawingVertices: !regionDraft.drawingVertices,
                        })
                      }
                      className={`px-2 py-0.5 rounded text-[10px] font-bold cursor-pointer ${
                        regionDraft.drawingVertices
                          ? 'bg-primary text-primary-foreground'
                          : 'bg-surface border border-border text-foreground'
                      }`}
                    >
                      {regionDraft.drawingVertices
                        ? 'Desenhando no mapa...'
                        : 'Desenhar vértices'}
                    </button>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={regionDraft.points.length === 0}
                      onClick={() =>
                        onChangeRegionDraft({
                          ...regionDraft,
                          points: regionDraft.points.slice(0, -1),
                        })
                      }
                      className="inline-flex items-center gap-1 px-2 py-1 rounded border border-border bg-surface text-[10px] font-semibold disabled:opacity-40 cursor-pointer"
                    >
                      <Undo2 className="w-3 h-3" /> Desfazer vértice
                    </button>
                    <button
                      type="button"
                      disabled={regionDraft.points.length === 0}
                      onClick={() =>
                        onChangeRegionDraft({
                          ...regionDraft,
                          points: [],
                          drawingVertices: true,
                        })
                      }
                      className="px-2 py-1 rounded border border-border bg-surface text-[10px] text-danger disabled:opacity-40 cursor-pointer"
                    >
                      Limpar polígono (redesenhar)
                    </button>
                  </div>
                  <p className="text-[10px] text-muted leading-snug">
                    Dica: <strong>arraste</strong> qualquer bolinha para ajustar a posição, clique com o <strong>botão direito</strong> em um ponto para removê-lo ou clique em <strong>+</strong> para inserir um vértice no trecho.
                  </p>
                </div>

                <input
                  type="text"
                  value={regionDraft.name}
                  onChange={(e) =>
                    onChangeRegionDraft({ ...regionDraft, name: e.target.value })
                  }
                  placeholder="Nome da região *"
                  className="w-full px-2.5 py-1.5 rounded border border-border bg-background text-xs text-foreground"
                />

                <div className="space-y-1">
                  <span className="text-[10px] text-muted font-semibold block">
                    Cor da região
                  </span>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {REGION_COLOR_PRESETS.map((hex) => (
                      <button
                        key={hex}
                        type="button"
                        onClick={() =>
                          onChangeRegionDraft({ ...regionDraft, color: hex })
                        }
                        style={{ backgroundColor: hex }}
                        className={`w-5 h-5 rounded-full border cursor-pointer ${
                          regionDraft.color.toLowerCase() === hex.toLowerCase()
                            ? 'border-foreground scale-110 ring-2 ring-primary/40'
                            : 'border-white/70'
                        }`}
                      />
                    ))}
                    <input
                      type="color"
                      value={regionDraft.color}
                      onChange={(e) =>
                        onChangeRegionDraft({
                          ...regionDraft,
                          color: e.target.value,
                        })
                      }
                      className="w-6 h-5 rounded border border-border bg-transparent cursor-pointer"
                    />
                  </div>
                </div>

                <input
                  type="text"
                  value={regionDraft.capital}
                  onChange={(e) =>
                    onChangeRegionDraft({
                      ...regionDraft,
                      capital: e.target.value,
                    })
                  }
                  placeholder="Capital (opcional)"
                  className="w-full px-2.5 py-1.5 rounded border border-border bg-background text-xs text-foreground"
                />

                <textarea
                  rows={2}
                  value={regionDraft.summary}
                  onChange={(e) =>
                    onChangeRegionDraft({
                      ...regionDraft,
                      summary: e.target.value,
                    })
                  }
                  placeholder="Resumo / Lore da região"
                  className="w-full px-2.5 py-1.5 rounded border border-border bg-background text-xs text-foreground"
                />

                <div className="grid grid-cols-2 gap-1.5">
                  <input
                    type="text"
                    value={regionDraft.tradeGoods}
                    onChange={(e) =>
                      onChangeRegionDraft({
                        ...regionDraft,
                        tradeGoods: e.target.value,
                      })
                    }
                    placeholder="Comércio"
                    className="px-2 py-1.5 rounded border border-border bg-background text-xs text-foreground"
                  />
                  <input
                    type="text"
                    value={regionDraft.population}
                    onChange={(e) =>
                      onChangeRegionDraft({
                        ...regionDraft,
                        population: e.target.value,
                      })
                    }
                    placeholder="População"
                    className="px-2 py-1.5 rounded border border-border bg-background text-xs text-foreground"
                  />
                </div>

                <select
                  value={regionDraft.linkedMapId}
                  onChange={(e) =>
                    onChangeRegionDraft({
                      ...regionDraft,
                      linkedMapId: e.target.value,
                    })
                  }
                  className="w-full px-2 py-1.5 rounded border border-border bg-background text-xs text-foreground"
                >
                  <option value="">Sem mapa regional vinculado</option>
                  {linkableMaps.map((m) => (
                    <option key={m.id} value={m.id}>
                      Mapa regional: {m.name}
                    </option>
                  ))}
                </select>

                <div className="flex items-center gap-1.5 pt-1">
                  <button
                    type="button"
                    disabled={
                      !regionDraft.name.trim() ||
                      regionDraft.points.length < 3 ||
                      savingRegions
                    }
                    onClick={onCommitRegionDraft}
                    className="flex-1 py-1.5 px-3 rounded-lg bg-primary text-primary-foreground text-xs font-bold flex items-center justify-center gap-1.5 disabled:opacity-40 cursor-pointer"
                  >
                    {savingRegions && <Loader2 className="w-3 h-3 animate-spin" />}
                    {regionDraft.editingId
                      ? isCampaignMode
                        ? 'Salvar Região'
                        : 'Aplicar Região'
                      : 'Adicionar Região'}
                  </button>
                  <button
                    type="button"
                    onClick={() => onChangeRegionDraft(null)}
                    className="px-2.5 py-1.5 rounded-lg border border-border bg-surface text-xs cursor-pointer"
                  >
                    Cancelar
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] text-muted">
                    Clique em uma região no mapa ou na lista para editar/redesenhar.
                  </span>
                  <button
                    type="button"
                    onClick={onStartNewRegion}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-primary text-primary-foreground text-xs font-bold shrink-0 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" /> Nova
                  </button>
                </div>

                <div className="max-h-52 overflow-y-auto divide-y divide-border/50 rounded-lg border border-border bg-background/60">
                  {regions.length === 0 ? (
                    <div className="p-4 text-center text-[11px] text-muted">
                      Nenhuma região definida neste mapa. Clique em <strong>+ Nova</strong> para desenhar!
                    </div>
                  ) : (
                    regions.map((rg) => (
                      <div
                        key={rg.id}
                        className="px-2 py-1.5 flex items-center justify-between gap-2 text-[11px]"
                      >
                        <button
                          type="button"
                          onClick={() => onStartEditRegion(rg)}
                          className="flex items-center gap-2 min-w-0 flex-1 text-left cursor-pointer hover:text-primary dark:hover:text-accent"
                        >
                          <span
                            className="w-3 h-3 rounded shrink-0 border border-black/20"
                            style={{ backgroundColor: rg.color }}
                          />
                          <div className="min-w-0">
                            <div className="font-semibold text-foreground truncate">
                              {rg.name}
                            </div>
                            <div className="text-[10px] text-muted truncate">
                              {rg.points.length} vértices
                              {rg.capital ? ` · Capital: ${rg.capital}` : ''}
                            </div>
                          </div>
                        </button>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => onStartEditRegion(rg)}
                            title="Editar região"
                            className="p-1 rounded text-muted hover:text-primary cursor-pointer"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteRegion(rg.id)}
                            title="Excluir região"
                            className="p-1 rounded text-muted hover:text-danger cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </>
            )}

            {/* Rodapé Regiões */}
            {isCampaignMode ? (
              <div className="flex items-center justify-between gap-2 pt-2 border-t border-border text-[10px] text-muted">
                <span className="leading-snug">
                  Regiões salvas automaticamente nesta campanha.
                </span>
                <button
                  type="button"
                  disabled={savingRegions}
                  onClick={() => void onResetRegionsToBuiltin()}
                  title="Restaurar regiões padrão do Atlas neste mapa"
                  className="py-1 px-2 rounded border border-border text-[11px] text-muted hover:text-foreground flex items-center gap-1 shrink-0 cursor-pointer disabled:opacity-50"
                >
                  {savingRegions ? (
                    <Loader2 className="w-3 h-3 animate-spin" />
                  ) : (
                    <RotateCcw className="w-3 h-3" />
                  )}
                  Restaurar padrão
                </button>
              </div>
            ) : (
              <div className="space-y-1.5 pt-2 border-t border-border">
                <button
                  type="button"
                  disabled={savingRegions}
                  onClick={() => void onSaveRegionsToProject()}
                  className="w-full py-2 px-3 rounded-lg bg-success hover:brightness-110 text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow cursor-pointer disabled:opacity-50"
                >
                  {savingRegions ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Save className="w-3.5 h-3.5" />
                  )}
                  {dirtyRegions
                    ? 'Salvar Regiões no Atlas *'
                    : 'Salvar Regiões no Atlas'}
                </button>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => void copyJson('regions', regions)}
                    className="flex-1 py-1.5 px-2 rounded border border-border bg-surface-elevated text-[11px] font-semibold flex items-center justify-center gap-1 cursor-pointer"
                  >
                    {copiedKey === 'regions' ? (
                      <>
                        <Check className="w-3 h-3 text-success" /> Copiado!
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3" /> Copiar JSON
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    disabled={savingRegions}
                    onClick={() => void onResetRegionsToBuiltin()}
                    className="py-1.5 px-2 rounded border border-border text-[11px] text-muted hover:text-foreground flex items-center gap-1 cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" /> Restaurar
                  </button>
                </div>
              </div>
            )}
          </>
        )}

        {/* ==================== ABA: ROTAS ==================== */}
        {tab === 'routes' && (
          <>
            <div className="rounded-lg bg-primary/10 border border-primary/25 px-2.5 py-1.5 text-[11px] text-foreground leading-snug">
              <strong>Como desenhar:</strong> 1) Clique na <strong>Origem</strong>; 2) Clique
              no mapa para traçar curvas; 3) Clique no <strong>Destino</strong> e em{' '}
              <strong>Adicionar Rota</strong>.
            </div>

            <div className="space-y-2 rounded-lg border border-border bg-surface-elevated/60 p-2.5">
              <div className="grid grid-cols-1 gap-1.5">
                <select
                  value={draftRoute.fromMarkerId}
                  onChange={(e) =>
                    onChangeDraftRoute({
                      ...draftRoute,
                      fromMarkerId: e.target.value,
                    })
                  }
                  className="w-full px-2 py-1.5 rounded border border-border bg-background text-xs text-foreground"
                >
                  <option value="">1. Origem (clique num marcador)...</option>
                  {sortedMarkers.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name}
                    </option>
                  ))}
                </select>

                <select
                  value={draftRoute.toMarkerId}
                  onChange={(e) =>
                    onChangeDraftRoute({
                      ...draftRoute,
                      toMarkerId: e.target.value,
                    })
                  }
                  className="w-full px-2 py-1.5 rounded border border-border bg-background text-xs text-foreground"
                >
                  <option value="">2. Destino (clique no marcador final)...</option>
                  {sortedMarkers.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-1.5">
                <select
                  value={draftRoute.kind}
                  onChange={(e) => {
                    const kind = e.target.value as MapRouteKind;
                    const defaultMult =
                      kind === 'sea'
                        ? 1.25
                        : kind === 'river'
                          ? 1.1
                          : kind === 'wilderness'
                            ? 0.75
                            : 1.0;
                    onChangeDraftRoute({
                      ...draftRoute,
                      kind,
                      speedMultiplier: defaultMult,
                    });
                  }}
                  className="px-2 py-1.5 rounded border border-border bg-background text-xs text-foreground"
                >
                  <option value="road">Estrada (Terra)</option>
                  <option value="sea">Rota Marítima</option>
                  <option value="river">Via Fluvial</option>
                  <option value="wilderness">Trilha / Ermos</option>
                  <option value="portal">Portal / Minhocão</option>
                </select>

                <input
                  type="number"
                  step="0.05"
                  min="0.3"
                  max="3"
                  value={draftRoute.speedMultiplier}
                  onChange={(e) =>
                    onChangeDraftRoute({
                      ...draftRoute,
                      speedMultiplier: Number(e.target.value) || 1,
                    })
                  }
                  className="px-2 py-1.5 rounded border border-border bg-background text-xs text-foreground"
                  title="Multiplicador de velocidade"
                />
              </div>

              <input
                type="text"
                value={draftRoute.name}
                onChange={(e) =>
                  onChangeDraftRoute({ ...draftRoute, name: e.target.value })
                }
                placeholder={
                  fromMarker && toMarker
                    ? `${ROUTE_KIND_META[draftRoute.kind].label} (${fromMarker.name} – ${toMarker.name})`
                    : 'Nome da rota (opcional)'
                }
                className="w-full px-2 py-1.5 rounded border border-border bg-background text-xs text-foreground"
              />

              <input
                type="text"
                value={draftRoute.hazard}
                onChange={(e) =>
                  onChangeDraftRoute({ ...draftRoute, hazard: e.target.value })
                }
                placeholder="Aviso / Perigo (opcional)"
                className="w-full px-2 py-1.5 rounded border border-border bg-background text-xs text-foreground"
              />

              <div className="flex items-center justify-between gap-2 pt-1">
                <span className="text-[11px] text-muted">
                  Curvas:{' '}
                  <strong className="text-foreground">
                    {draftRoute.waypoints.length}
                  </strong>
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    disabled={draftRoute.waypoints.length === 0}
                    onClick={() =>
                      onChangeDraftRoute({
                        ...draftRoute,
                        waypoints: draftRoute.waypoints.slice(0, -1),
                      })
                    }
                    className="p-1 rounded border border-border bg-surface disabled:opacity-40 cursor-pointer"
                    title="Desfazer ponto"
                  >
                    <Undo2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onChangeDraftRoute({
                        ...draftRoute,
                        fromMarkerId: '',
                        toMarkerId: '',
                        name: '',
                        hazard: '',
                        waypoints: [],
                      })
                    }
                    className="px-2 py-1 rounded border border-border bg-surface text-[11px] text-muted hover:text-danger cursor-pointer"
                  >
                    Limpar
                  </button>
                </div>
              </div>

              <button
                type="button"
                disabled={!canAddRoute || savingRoutes}
                onClick={onAddRouteFromDraft}
                className="w-full py-1.5 px-3 rounded-lg bg-primary text-primary-foreground text-xs font-bold flex items-center justify-center gap-1.5 disabled:opacity-40 cursor-pointer"
              >
                {savingRoutes ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Plus className="w-3.5 h-3.5" />
                )}
                Adicionar Rota
              </button>
            </div>

            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <span className="font-bold text-foreground">
                  Rotas ({routes.length})
                </span>
                {routes.length > 0 && (
                  <button
                    type="button"
                    onClick={onClearAllRoutes}
                    className="text-[11px] text-danger hover:underline cursor-pointer"
                  >
                    Limpar todas
                  </button>
                )}
              </div>

              <div className="max-h-32 overflow-y-auto divide-y divide-border/50 rounded-lg border border-border bg-background/60">
                {routes.map((rt) => (
                  <div
                    key={rt.id}
                    className="px-2 py-1.5 flex items-center justify-between gap-2 text-[11px]"
                  >
                    <div className="flex items-center gap-1.5 min-w-0">
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: ROUTE_KIND_META[rt.kind].color }}
                      />
                      <span className="font-semibold text-foreground truncate">
                        {rt.name}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => onDeleteRoute(rt.id)}
                      className="p-1 rounded text-muted hover:text-danger cursor-pointer shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {isCampaignMode ? (
              <div className="flex items-center justify-between gap-2 pt-2 border-t border-border text-[10px] text-muted">
                <span className="leading-snug">
                  Rotas salvas automaticamente nesta campanha.
                </span>
                <button
                  type="button"
                  disabled={savingRoutes}
                  onClick={() => void onResetRoutesToBuiltin()}
                  title="Restaurar rotas padrão do Atlas neste mapa"
                  className="py-1 px-2 rounded border border-border text-[11px] text-muted hover:text-foreground flex items-center gap-1 shrink-0 cursor-pointer disabled:opacity-50"
                >
                  {savingRoutes ? (
                    <Loader2 className="w-3 h-3 animate-spin" />
                  ) : (
                    <RotateCcw className="w-3 h-3" />
                  )}
                  Restaurar padrão
                </button>
              </div>
            ) : (
              <div className="space-y-1.5 pt-2 border-t border-border">
                <button
                  type="button"
                  disabled={savingRoutes}
                  onClick={() => void onSaveRoutesToProject()}
                  className="w-full py-2 px-3 rounded-lg bg-success hover:brightness-110 text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow cursor-pointer disabled:opacity-50"
                >
                  {savingRoutes ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Save className="w-3.5 h-3.5" />
                  )}
                  {dirtyRoutes
                    ? 'Salvar Rotas no Atlas *'
                    : 'Salvar Rotas no Atlas'}
                </button>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => void copyJson('routes', routes)}
                    className="flex-1 py-1.5 px-2 rounded border border-border bg-surface-elevated text-[11px] font-semibold flex items-center justify-center gap-1 cursor-pointer"
                  >
                    {copiedKey === 'routes' ? (
                      <>
                        <Check className="w-3 h-3 text-success" /> Copiado!
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3" /> Copiar JSON
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    disabled={savingRoutes}
                    onClick={() => void onResetRoutesToBuiltin()}
                    className="py-1.5 px-2 rounded border border-border text-[11px] text-muted hover:text-foreground flex items-center gap-1 cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" /> Restaurar
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
