import { useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  ChevronDown,
  ChevronRight,
  Compass,
  EyeOff,
  Layers,
  List,
  Map as MapIcon,
  MapPin,
  MapPinPlus,
  Navigation,
  PenTool,
  Pencil,
  Route,
  Ruler,
  Search,
  Settings2,
  ShieldAlert,
  Trash2,
  Undo2,
  X,
} from 'lucide-react';
import type {
  MapDefinition,
  MapLayerVisibility,
  MapMarker,
  MapRegionOverlay,
  TravelSpeedOption,
} from '@/types';
import {
  MARKER_CATEGORY_META,
  ROUTE_KIND_META,
  SKYFALL_TRAVEL_SPEEDS,
  formatDistance,
  formatTravelDuration,
  measurePolylineUnits,
  type ComputedRouteResult,
  type RouteEndpoint,
} from '@/data/maps';
import type { ActiveMapTool } from './InteractiveMapCanvas';
import {
  DevAtlasStudioPanel,
  type DevAtlasStudioProps,
} from './DevAtlasStudioPanel';

interface MapOverlaysProps {
  mode: 'atlas' | 'campaign';
  isMaster: boolean;
  currentUserId: string | null;
  activeMap: MapDefinition;
  allMaps: MapDefinition[];
  breadcrumbMaps: MapDefinition[];
  activeMapMarkers: MapMarker[];
  activeMapRegions: MapRegionOverlay[];
  layers: MapLayerVisibility;
  onToggleLayer: (key: keyof MapLayerVisibility) => void;
  activeTool: ActiveMapTool;
  onChangeTool: (tool: ActiveMapTool) => void;
  selectedMarker: MapMarker | null;
  selectedRegion: MapRegionOverlay | null;
  onClearSelection: () => void;
  onSelectMarkerFromList: (marker: MapMarker) => void;
  onSelectRegionFromList: (region: MapRegionOverlay) => void;
  onNavigateToMap: (mapId: string, resetBreadcrumb?: boolean) => void;
  onNavigateBreadcrumb: (index: number) => void;
  // Régua
  rulerPoints: Array<[number, number]>;
  onUndoRulerPoint: () => void;
  onClearRuler: () => void;
  // Rotas
  routeOrigin: RouteEndpoint | null;
  routeDestination: RouteEndpoint | null;
  routePickSlot: 'origin' | 'destination' | null;
  onSetRoutePickSlot: (slot: 'origin' | 'destination' | null) => void;
  onSetRouteOrigin: (ep: RouteEndpoint | null) => void;
  onSetRouteDestination: (ep: RouteEndpoint | null) => void;
  onSwapRouteEndpoints: () => void;
  onStartRouteToMarker: (marker: MapMarker) => void;
  travelSpeed: TravelSpeedOption;
  onChangeTravelSpeed: (speed: TravelSpeedOption) => void;
  difficultTerrain: boolean;
  onToggleDifficultTerrain: () => void;
  allowAirships: boolean;
  onToggleAllowAirships: () => void;
  allowPortals: boolean;
  onToggleAllowPortals: () => void;
  computedRoute: ComputedRouteResult | null;
  routeAlternatives: ComputedRouteResult[];
  selectedRouteIndex: number;
  onSelectRouteIndex: (idx: number) => void;
  // Ações de Campanha
  onEditMarker?: (marker: MapMarker) => void;
  onDeleteMarker?: (marker: MapMarker) => void;
  onAttachSubmapToMarker?: (marker: MapMarker) => void;
  onOpenMapManager?: () => void;
  // Editor Oficial do Atlas (somente Dev no localhost)
  devStudio?: Omit<
    DevAtlasStudioProps,
    'mapId' | 'mapName' | 'allMaps' | 'markers' | 'regions' | 'onClose'
  >;
}

export function MapOverlays({
  mode,
  isMaster,
  currentUserId,
  activeMap,
  allMaps,
  breadcrumbMaps,
  activeMapMarkers,
  activeMapRegions,
  layers,
  onToggleLayer,
  activeTool,
  onChangeTool,
  selectedMarker,
  selectedRegion,
  onClearSelection,
  onSelectMarkerFromList,
  onSelectRegionFromList,
  onNavigateToMap,
  onNavigateBreadcrumb,
  rulerPoints,
  onUndoRulerPoint,
  onClearRuler,
  routeOrigin,
  routeDestination,
  routePickSlot,
  onSetRoutePickSlot,
  onSetRouteOrigin,
  onSetRouteDestination,
  onSwapRouteEndpoints,
  onStartRouteToMarker,
  travelSpeed,
  onChangeTravelSpeed,
  difficultTerrain,
  onToggleDifficultTerrain,
  allowAirships,
  onToggleAllowAirships,
  allowPortals,
  onToggleAllowPortals,
  computedRoute,
  routeAlternatives,
  selectedRouteIndex,
  onSelectRouteIndex,
  onEditMarker,
  onDeleteMarker,
  onAttachSubmapToMarker,
  onOpenMapManager,
  devStudio,
}: MapOverlaysProps) {
  const [showMapSwitcher, setShowMapSwitcher] = useState(false);
  const [showLayersPopover, setShowLayersPopover] = useState(false);
  const [showLocationsDrawer, setShowLocationsDrawer] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [showRouteSteps, setShowRouteSteps] = useState(false);
  const [locationsFilter, setLocationsFilter] = useState<'all' | 'submaps' | 'campaign'>('all');

  const rootMaps = useMemo(
    () => allMaps.filter((m) => m.isRootAtlas),
    [allMaps]
  );

  const mapNameById = useMemo(() => {
    const m = new Map<string, MapDefinition>();
    for (const item of allMaps) m.set(item.id, item);
    return m;
  }, [allMaps]);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const markerItems = activeMapMarkers.map((m) => ({
      kind: 'marker' as const,
      id: m.id,
      name: m.name,
      sub: `${MARKER_CATEGORY_META[m.category].shortLabel}${m.region ? ` · ${m.region}` : ''}`,
      hasSubmap: Boolean(m.linkedMapId),
      marker: m,
    }));
    const regionItems = activeMapRegions.map((r) => ({
      kind: 'region' as const,
      id: r.id,
      name: r.name,
      sub: `Região${r.capital ? ` · Capital: ${r.capital}` : ''}`,
      hasSubmap: Boolean(r.linkedMapId),
      region: r,
    }));
    const combined = [...markerItems, ...regionItems].sort((a, b) =>
      a.name.localeCompare(b.name, 'pt-BR')
    );
    if (!q) return combined.slice(0, 14);
    return combined
      .filter(
        (item) =>
          item.name.toLowerCase().includes(q) ||
          item.sub.toLowerCase().includes(q)
      )
      .slice(0, 14);
  }, [activeMapMarkers, activeMapRegions, searchQuery]);

  const drawerMarkers = useMemo(() => {
    let list = [...activeMapMarkers];
    if (locationsFilter === 'submaps') {
      list = list.filter((m) => Boolean(m.linkedMapId));
    } else if (locationsFilter === 'campaign') {
      list = list.filter((m) => !m.isOfficial || Boolean(m.campaignMarkerRecordId));
    }
    return list.sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));
  }, [activeMapMarkers, locationsFilter]);

  const rulerDist = measurePolylineUnits(rulerPoints, activeMap);
  const rulerKm = activeMap.distanceUnit === 'm' ? rulerDist / 1000 : rulerDist;
  const rulerHours =
    rulerKm / Math.max(0.25, travelSpeed.kmPerHour * (difficultTerrain ? 0.5 : 1));

  const canEditSelectedMarker =
    mode === 'campaign' &&
    selectedMarker &&
    (isMaster ||
      (!selectedMarker.isOfficial && !selectedMarker.createdByMaster));

  const selectedLinkedMap = selectedMarker?.linkedMapId
    ? mapNameById.get(selectedMarker.linkedMapId)
    : undefined;
  const regionLinkedMap = selectedRegion?.linkedMapId
    ? mapNameById.get(selectedRegion.linkedMapId)
    : undefined;

  return (
    <>
      {/* ==================== TOP-LEFT: SELETOR DE MAPA, BREADCRUMB E BUSCA ==================== */}
      <div className="pointer-events-none absolute top-3 left-3 right-16 sm:right-auto z-[500] flex flex-col gap-2 max-w-[calc(100vw-4.75rem)] sm:w-[340px]">
        {/* Breadcrumb (quando em sub-mapa) ou Seletor de Mapa Raiz */}
        <div className="pointer-events-auto flex flex-wrap items-center gap-1.5">
          {breadcrumbMaps.length > 1 ? (
            <div className="w-full rounded-xl border border-border bg-surface/95 backdrop-blur-md shadow-lg px-2.5 py-2 flex flex-wrap items-center gap-1 text-xs">
              {breadcrumbMaps.map((bm, idx) => {
                const isLast = idx === breadcrumbMaps.length - 1;
                return (
                  <div key={`${bm.id}-${idx}`} className="flex items-center gap-1 min-w-0">
                    {idx > 0 && (
                      <ChevronRight className="w-3.5 h-3.5 text-muted shrink-0" />
                    )}
                    {isLast ? (
                      <span className="font-display font-bold text-primary dark:text-accent truncate">
                        {bm.name}
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onNavigateBreadcrumb(idx)}
                        className="text-muted hover:text-primary dark:hover:text-accent font-semibold truncate max-w-[130px] cursor-pointer"
                      >
                        {bm.name}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="relative w-full">
              <button
                type="button"
                onClick={() => setShowMapSwitcher((v) => !v)}
                className="w-full rounded-xl border border-border bg-surface/95 backdrop-blur-md shadow-lg px-3 py-2 flex items-center justify-between gap-2 text-left hover:border-primary dark:hover:border-accent transition cursor-pointer"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <Compass className="w-4 h-4 text-primary dark:text-accent shrink-0" />
                  <div className="min-w-0">
                    <div className="font-display text-xs sm:text-sm font-bold text-foreground truncate flex items-center gap-1.5">
                      <span>{activeMap.name}</span>
                      {activeMap.isOverridden && (
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-primary/15 text-primary dark:text-accent font-semibold">
                          Custom
                        </span>
                      )}
                    </div>
                    {activeMap.subtitle && (
                      <div className="text-[10px] text-muted truncate">
                        {activeMap.subtitle}
                      </div>
                    )}
                  </div>
                </div>
                <ChevronDown
                  className={`w-4 h-4 text-muted shrink-0 transition-transform ${showMapSwitcher ? 'rotate-180' : ''}`}
                />
              </button>

              {showMapSwitcher && (
                <div className="mt-1.5 rounded-xl border border-border bg-surface/98 backdrop-blur-md shadow-xl p-1.5 space-y-1 max-h-72 overflow-y-auto">
                  <div className="px-2 py-1 text-[10px] uppercase tracking-wider font-bold text-muted">
                    Cartas Disponíveis
                  </div>
                  {rootMaps.map((rm) => {
                    const isCurrent = rm.id === activeMap.id;
                    return (
                      <button
                        key={rm.id}
                        type="button"
                        onClick={() => {
                          onNavigateToMap(rm.id, true);
                          setShowMapSwitcher(false);
                        }}
                        className={`w-full text-left px-2.5 py-2 rounded-lg text-xs transition flex items-center justify-between gap-2 cursor-pointer ${
                          isCurrent
                            ? 'bg-primary text-primary-foreground font-semibold'
                            : 'hover:bg-surface-elevated text-foreground'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="truncate font-semibold">{rm.name}</div>
                          {rm.subtitle && (
                            <div
                              className={`text-[10px] truncate ${isCurrent ? 'opacity-85' : 'text-muted'}`}
                            >
                              {rm.subtitle}
                            </div>
                          )}
                        </div>
                        {!rm.isOfficial && (
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-black/15 shrink-0">
                            Mesa
                          </span>
                        )}
                      </button>
                    );
                  })}
                  {allMaps.some((m) => !m.isRootAtlas) && (
                    <>
                      <div className="px-2 pt-2 pb-1 text-[10px] uppercase tracking-wider font-bold text-muted border-t border-border/60">
                        Sub-mapas (Cidades e Locais)
                      </div>
                      {allMaps
                        .filter((m) => !m.isRootAtlas)
                        .map((sm) => (
                          <button
                            key={sm.id}
                            type="button"
                            onClick={() => {
                              onNavigateToMap(sm.id, false);
                              setShowMapSwitcher(false);
                            }}
                            className="w-full text-left px-2.5 py-1.5 rounded-lg text-xs hover:bg-surface-elevated text-foreground flex items-center justify-between gap-2 cursor-pointer"
                          >
                            <span className="truncate">{sm.name}</span>
                            <MapIcon className="w-3.5 h-3.5 text-muted shrink-0" />
                          </button>
                        ))}
                    </>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Barra de Busca com Autocomplete */}
        <div className="pointer-events-auto relative">
          <div className="rounded-xl border border-border bg-surface/95 backdrop-blur-md shadow-lg flex items-center px-3 py-2 gap-2 focus-within:border-primary dark:focus-within:border-accent">
            <Search className="w-4 h-4 text-muted shrink-0" />
            <input
              type="text"
              value={searchQuery}
              onFocus={() => setSearchFocused(true)}
              onBlur={() => setTimeout(() => setSearchFocused(false), 180)}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar cidade, região ou local..."
              className="flex-1 bg-transparent text-xs sm:text-sm text-foreground placeholder:text-muted outline-none min-w-0"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="text-muted hover:text-foreground cursor-pointer"
                aria-label="Limpar busca"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {searchFocused && searchResults.length > 0 && (
            <div className="mt-1.5 rounded-xl border border-border bg-surface/98 backdrop-blur-md shadow-xl p-1 max-h-64 overflow-y-auto divide-y divide-border/40">
              {searchResults.map((item) => (
                <button
                  key={`${item.kind}-${item.id}`}
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    if (item.kind === 'marker') {
                      onSelectMarkerFromList(item.marker);
                    } else {
                      onSelectRegionFromList(item.region);
                    }
                    setSearchQuery('');
                    setSearchFocused(false);
                  }}
                  className="w-full text-left px-2.5 py-2 hover:bg-surface-elevated rounded-lg flex items-center justify-between gap-2 cursor-pointer"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-foreground truncate">
                      {item.name}
                    </div>
                    <div className="text-[10px] text-muted truncate">
                      {item.sub}
                    </div>
                  </div>
                  {item.hasSubmap && (
                    <span className="shrink-0 text-[10px] px-1.5 py-0.5 rounded bg-primary/15 text-primary dark:text-accent font-semibold">
                      Mapa
                    </span>
                  )}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Banner de Modo Ativo (Colocar Pin / Régua) */}
        {activeTool === 'place-marker' && (
          <div className="pointer-events-auto rounded-xl border border-primary/50 bg-primary text-primary-foreground shadow-lg px-3 py-2 text-xs flex items-center justify-between gap-2">
            <span className="flex items-center gap-1.5 font-semibold">
              <MapPinPlus className="w-4 h-4 shrink-0" />
              Clique em qualquer ponto do mapa para criar o marcador
            </span>
            <button
              type="button"
              onClick={() => onChangeTool('none')}
              className="p-1 rounded hover:bg-white/15 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {activeTool === 'ruler' && (
          <div className="pointer-events-auto rounded-xl border border-border bg-surface/95 backdrop-blur-md shadow-lg p-3 space-y-2 text-xs">
            <div className="flex items-center justify-between gap-2">
              <span className="font-display font-bold text-foreground flex items-center gap-1.5">
                <Ruler className="w-4 h-4 text-primary dark:text-accent" />
                Régua de Distância
              </span>
              <button
                type="button"
                onClick={() => {
                  onClearRuler();
                  onChangeTool('none');
                }}
                className="text-muted hover:text-foreground cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-[11px] text-muted">
              Clique em pontos no mapa para medir a distância em linha reta ({activeMap.distanceUnit}) e estimar o tempo de viagem.
            </p>
            {rulerPoints.length >= 2 && (
              <div className="rounded-lg bg-surface-elevated border border-border px-2.5 py-2 flex items-center justify-between">
                <div>
                  <div className="font-bold text-sm text-primary dark:text-accent">
                    {formatDistance(rulerDist, activeMap.distanceUnit)}
                  </div>
                  <div className="text-[10px] text-muted">
                    ~{formatTravelDuration(rulerHours)} ({travelSpeed.metersPerTurn}
                    {difficultTerrain ? ' · difícil' : ''})
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={onUndoRulerPoint}
                    title="Desfazer último ponto"
                    className="p-1.5 rounded border border-border bg-surface hover:border-primary cursor-pointer"
                  >
                    <Undo2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={onClearRuler}
                    className="px-2 py-1 rounded border border-border bg-surface hover:border-danger hover:text-danger text-[11px] font-semibold cursor-pointer"
                  >
                    Limpar
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ==================== CALCULADORA DE ROTAS ==================== */}
        {activeTool === 'route' && (
          <div className="pointer-events-auto rounded-xl border border-border bg-surface/96 backdrop-blur-md shadow-xl p-3 space-y-2.5 text-xs max-h-[62vh] overflow-y-auto">
            <div className="flex items-center justify-between gap-2">
              <span className="font-display font-bold text-sm text-foreground flex items-center gap-1.5">
                <Route className="w-4 h-4 text-primary dark:text-accent" />
                Planejador de Rota
              </span>
              <button
                type="button"
                onClick={() => onChangeTool('none')}
                className="text-muted hover:text-foreground cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Origem & Destino */}
            <div className="space-y-1.5">
              <div className="flex items-center gap-1.5">
                <span className="w-5 h-5 rounded-full bg-success text-white text-[10px] font-bold flex items-center justify-center shrink-0">
                  A
                </span>
                <select
                  value={routeOrigin?.markerId ?? ''}
                  onChange={(e) => {
                    const m = activeMapMarkers.find((item) => item.id === e.target.value);
                    if (m) {
                      onSetRouteOrigin({ label: m.name, markerId: m.id, x: m.x, y: m.y });
                    } else {
                      onSetRouteOrigin(null);
                    }
                  }}
                  className="flex-1 px-2 py-1.5 rounded-md border border-border bg-background text-xs text-foreground min-w-0"
                >
                  <option value="">
                    {routeOrigin && !routeOrigin.markerId
                      ? routeOrigin.label
                      : 'Origem (selecione ou clique no mapa)...'}
                  </option>
                  {activeMapMarkers.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() =>
                    onSetRoutePickSlot(routePickSlot === 'origin' ? null : 'origin')
                  }
                  title="Escolher origem clicando no mapa"
                  className={`p-1.5 rounded-md border text-xs cursor-pointer ${
                    routePickSlot === 'origin'
                      ? 'bg-success text-white border-success'
                      : 'border-border bg-surface-elevated text-muted hover:text-foreground'
                  }`}
                >
                  <MapPin className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="flex items-center gap-1.5">
                <span className="w-5 h-5 rounded-full bg-danger text-white text-[10px] font-bold flex items-center justify-center shrink-0">
                  B
                </span>
                <select
                  value={routeDestination?.markerId ?? ''}
                  onChange={(e) => {
                    const m = activeMapMarkers.find((item) => item.id === e.target.value);
                    if (m) {
                      onSetRouteDestination({
                        label: m.name,
                        markerId: m.id,
                        x: m.x,
                        y: m.y,
                      });
                    } else {
                      onSetRouteDestination(null);
                    }
                  }}
                  className="flex-1 px-2 py-1.5 rounded-md border border-border bg-background text-xs text-foreground min-w-0"
                >
                  <option value="">
                    {routeDestination && !routeDestination.markerId
                      ? routeDestination.label
                      : 'Destino (selecione ou clique no mapa)...'}
                  </option>
                  {activeMapMarkers.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() =>
                    onSetRoutePickSlot(
                      routePickSlot === 'destination' ? null : 'destination'
                    )
                  }
                  title="Escolher destino clicando no mapa"
                  className={`p-1.5 rounded-md border text-xs cursor-pointer ${
                    routePickSlot === 'destination'
                      ? 'bg-danger text-white border-danger'
                      : 'border-border bg-surface-elevated text-muted hover:text-foreground'
                  }`}
                >
                  <MapPin className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {routePickSlot && (
              <div className="text-[11px] px-2 py-1 rounded bg-primary/10 text-primary dark:text-accent font-medium">
                Clique em qualquer ponto ou marcador do mapa para definir{' '}
                <strong>{routePickSlot === 'origin' ? 'a Origem (A)' : 'o Destino (B)'}</strong>.
              </div>
            )}

            {/* Deslocamento & Terreno */}
            <div className="grid grid-cols-1 gap-1.5 pt-1 border-t border-border/60">
              <label className="flex items-center justify-between gap-2 text-[11px]">
                <span className="text-muted font-semibold">Deslocamento:</span>
                <select
                  value={travelSpeed.id}
                  onChange={(e) => {
                    const found = SKYFALL_TRAVEL_SPEEDS.find(
                      (s) => s.id === e.target.value
                    );
                    if (found) onChangeTravelSpeed(found);
                  }}
                  className="px-2 py-1 rounded border border-border bg-background text-xs text-foreground"
                >
                  {SKYFALL_TRAVEL_SPEEDS.map((sp) => (
                    <option key={sp.id} value={sp.id}>
                      {sp.label}
                    </option>
                  ))}
                </select>
              </label>

              <div className="flex flex-col gap-1.5 text-[11px]">
                <label className="inline-flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={difficultTerrain}
                    onChange={onToggleDifficultTerrain}
                    className="accent-primary"
                  />
                  <span>Terreno difícil (½ vel.)</span>
                </label>

                <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  {activeMap.id === 'opath-continente' && (
                    <label
                      className="inline-flex items-center gap-1.5 cursor-pointer"
                      title="Embarcações aéreas a Aetherium entre capitais (custo elevado)"
                    >
                      <input
                        type="checkbox"
                        checked={allowAirships}
                        onChange={onToggleAllowAirships}
                        className="accent-primary"
                      />
                      <span>Passarolas (Aéreo)</span>
                    </label>
                  )}

                  <label
                    className="inline-flex items-center gap-1.5 cursor-pointer"
                    title={
                      activeMap.id === 'alberich'
                        ? 'Usar estações do Minhocão (sinapses mágicas)'
                        : 'Portais entre as 8 capitais ativas (rápido, porém muito burocrático)'
                    }
                  >
                    <input
                      type="checkbox"
                      checked={allowPortals}
                      onChange={onToggleAllowPortals}
                      className="accent-primary"
                    />
                    <span>
                      {activeMap.id === 'alberich'
                        ? 'Usar Minhocão'
                        : 'Usar Portais'}
                    </span>
                  </label>
                </div>
              </div>
            </div>

            {/* Seletor de Rotas Alternativas (quando há mais de 1 caminho possível) */}
            {routeAlternatives.length > 1 && (
              <div className="space-y-1.5 pt-1 border-t border-border/60">
                <div className="text-[10px] font-bold uppercase tracking-wider text-muted">
                  Escolha a rota ({routeAlternatives.length} opções)
                </div>
                <div className="space-y-1">
                  {routeAlternatives.map((alt, idx) => {
                    const isActive = idx === selectedRouteIndex;
                    const primaryKind = alt.steps[0]?.kind ?? 'road';
                    const dotColor = ROUTE_KIND_META[primaryKind].color;
                    return (
                      <button
                        key={alt.signature}
                        type="button"
                        onClick={() => onSelectRouteIndex(idx)}
                        className={`w-full text-left px-2.5 py-1.5 rounded-lg border transition flex items-center justify-between gap-2 cursor-pointer ${
                          isActive
                            ? 'border-primary bg-primary/12 ring-1 ring-primary/35'
                            : 'border-border bg-surface hover:bg-surface-elevated'
                        }`}
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <span
                            className="w-2.5 h-2.5 rounded-full shrink-0"
                            style={{ backgroundColor: dotColor }}
                          />
                          <div className="min-w-0">
                            <div
                              className={`text-[11px] truncate ${
                                isActive
                                  ? 'font-bold text-primary dark:text-accent'
                                  : 'font-semibold text-foreground'
                              }`}
                            >
                              {idx + 1}. {alt.summaryLabel}
                            </div>
                            <div className="text-[10px] text-muted">
                              {formatDistance(alt.totalDistance, activeMap.distanceUnit)}
                            </div>
                          </div>
                        </div>
                        <span className="text-[11px] font-bold text-foreground shrink-0">
                          {formatTravelDuration(alt.totalHours)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Resultado da Rota */}
            {computedRoute && (
              <div className="rounded-lg border border-border bg-surface-elevated p-2.5 space-y-2">
                <div className="flex items-baseline justify-between gap-2">
                  <div>
                    <div className="text-base font-display font-extrabold text-primary dark:text-accent">
                      {formatDistance(
                        computedRoute.totalDistance,
                        activeMap.distanceUnit
                      )}
                    </div>
                    <div className="text-[11px] font-semibold text-foreground">
                      ⏱ {formatTravelDuration(computedRoute.totalHours)}
                    </div>
                  </div>
                  <div className="text-right text-[10px] text-muted">
                    {computedRoute.onNetworkDistance > 0 && (
                      <div>
                        {formatDistance(
                          computedRoute.onNetworkDistance,
                          activeMap.distanceUnit
                        )}{' '}
                        na malha
                      </div>
                    )}
                    {computedRoute.offNetworkDistance > 0 && (
                      <div>
                        +{formatDistance(
                          computedRoute.offNetworkDistance,
                          activeMap.distanceUnit
                        )}{' '}
                        fora da malha
                      </div>
                    )}
                  </div>
                </div>

                {computedRoute.hazards.length > 0 && (
                  <div className="space-y-1">
                    {computedRoute.hazards.map((hz) => (
                      <div
                        key={hz}
                        className="text-[10px] skyfall-alert-warning rounded px-2 py-1 flex items-start gap-1.5"
                      >
                        <ShieldAlert className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                        <span>{hz}</span>
                      </div>
                    ))}
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => setShowRouteSteps((v) => !v)}
                  className="w-full flex items-center justify-between text-[11px] font-semibold text-primary dark:text-accent pt-1 border-t border-border/60 cursor-pointer"
                >
                  <span>Passos da rota ({computedRoute.steps.length})</span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform ${showRouteSteps ? 'rotate-180' : ''}`}
                  />
                </button>

                {showRouteSteps && (
                  <ol className="space-y-1.5 pt-1">
                    {computedRoute.steps.map((st, i) => (
                      <li
                        key={`${st.id}-${i}`}
                        className="text-[11px] rounded bg-surface px-2 py-1.5 border border-border/60"
                      >
                        <div className="font-semibold text-foreground">
                          {i + 1}. {st.name}
                        </div>
                        <div className="text-[10px] text-muted flex items-center justify-between mt-0.5">
                          <span>
                            {ROUTE_KIND_META[st.kind].label} ·{' '}
                            {formatDistance(st.distance, activeMap.distanceUnit)}
                          </span>
                          <span>{formatTravelDuration(st.hours)}</span>
                        </div>
                      </li>
                    ))}
                  </ol>
                )}
              </div>
            )}

            <div className="flex items-center justify-between gap-2 pt-1">
              <button
                type="button"
                onClick={onSwapRouteEndpoints}
                disabled={!routeOrigin && !routeDestination}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-border bg-surface-elevated text-[11px] font-semibold disabled:opacity-40 cursor-pointer"
              >
                <ArrowLeftRight className="w-3 h-3" /> Inverter
              </button>
              <button
                type="button"
                onClick={() => {
                  onSetRouteOrigin(null);
                  onSetRouteDestination(null);
                  onSetRoutePickSlot(null);
                }}
                className="px-2.5 py-1 rounded border border-border text-[11px] text-muted hover:text-danger hover:border-danger cursor-pointer"
              >
                Limpar
              </button>
            </div>
          </div>
        )}

        {/* ==================== EDITOR DO MAPA (DEV NO ATLAS OU MESTRE NA CAMPANHA) ==================== */}
        {activeTool === 'draw-route' && devStudio && (
          <DevAtlasStudioPanel
            mapId={activeMap.id}
            mapName={activeMap.name}
            allMaps={allMaps}
            markers={activeMapMarkers}
            regions={activeMapRegions}
            onOpenMapManager={
              mode === 'campaign' && isMaster ? onOpenMapManager : undefined
            }
            {...devStudio}
            onClose={() => onChangeTool('none')}
          />
        )}

        {/* ==================== CARD DE DETALHES DO MARCADOR SELECIONADO ==================== */}
        {selectedMarker && activeTool !== 'route' && activeTool !== 'draw-route' && (
          <div className="pointer-events-auto rounded-xl border border-border bg-surface/98 backdrop-blur-md shadow-xl overflow-hidden max-h-[58vh] flex flex-col">
            {selectedMarker.bannerUrl && (
              <div className="h-28 w-full overflow-hidden border-b border-border bg-surface-elevated shrink-0">
                <img
                  src={selectedMarker.bannerUrl}
                  alt={selectedMarker.name}
                  className="w-full h-full object-cover"
                />
              </div>
            )}

            <div className="p-3.5 space-y-2.5 overflow-y-auto">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5 mb-1">
                    <span
                      style={{
                        backgroundColor:
                          selectedMarker.color ||
                          MARKER_CATEGORY_META[selectedMarker.category].color,
                      }}
                      className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full text-white"
                    >
                      {MARKER_CATEGORY_META[selectedMarker.category].label}
                    </span>
                    {!selectedMarker.isOfficial && (
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-surface-elevated border border-border text-muted font-semibold">
                        Campanha
                      </span>
                    )}
                    {selectedMarker.hiddenFromPlayers && (
                      <span className="inline-flex items-center gap-1 text-[10px] px-1.5 py-0.5 rounded bg-danger/15 text-danger font-semibold">
                        <EyeOff className="w-3 h-3" /> Oculto
                      </span>
                    )}
                  </div>
                  <h3 className="font-display text-base font-extrabold text-foreground leading-tight">
                    {selectedMarker.name}
                  </h3>
                  {selectedMarker.region && (
                    <p className="text-[11px] uppercase tracking-wider font-semibold text-primary dark:text-accent mt-0.5">
                      {selectedMarker.region}
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={onClearSelection}
                  className="p-1 rounded hover:bg-surface-elevated text-muted hover:text-foreground cursor-pointer shrink-0"
                  aria-label="Fechar detalhes"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {selectedMarker.summary && (
                <p className="text-xs font-semibold text-foreground/90 leading-relaxed">
                  {selectedMarker.summary}
                </p>
              )}

              {selectedMarker.description && (
                <p className="text-xs text-muted leading-relaxed whitespace-pre-line">
                  {selectedMarker.description}
                </p>
              )}

              {(selectedMarker.tradeGoods || selectedMarker.population) && (
                <div className="rounded-lg bg-surface-elevated border border-border/70 p-2.5 space-y-1.5 text-[11px]">
                  {selectedMarker.tradeGoods && (
                    <div>
                      <span className="font-bold text-foreground">Comércio: </span>
                      <span className="text-muted">{selectedMarker.tradeGoods}</span>
                    </div>
                  )}
                  {selectedMarker.population && (
                    <div>
                      <span className="font-bold text-foreground">População: </span>
                      <span className="text-muted">{selectedMarker.population}</span>
                    </div>
                  )}
                </div>
              )}

              {selectedMarker.createdByName && !selectedMarker.isOfficial && (
                <div className="text-[10px] text-muted">
                  Criado por{' '}
                  <strong className="text-foreground">
                    {selectedMarker.createdByName}
                  </strong>{' '}
                  (
                  {selectedMarker.createdByMaster
                    ? 'Mestre'
                    : selectedMarker.createdBy === currentUserId
                      ? 'Você · Jogador'
                      : 'Jogador'}
                  )
                </div>
              )}

              {/* Botão Principal de Sub-Mapa */}
              {selectedLinkedMap && (
                <button
                  type="button"
                  onClick={() => onNavigateToMap(selectedLinkedMap.id, false)}
                  className="w-full py-2 px-3 rounded-lg bg-primary hover:bg-primary/90 text-primary-foreground text-xs font-bold flex items-center justify-center gap-2 shadow-sm transition cursor-pointer"
                >
                  <MapIcon className="w-4 h-4" />
                  Explorar Mapa: {selectedLinkedMap.name}
                </button>
              )}

              {/* Ações secundárias */}
              <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-border/60">
                <button
                  type="button"
                  onClick={() => onStartRouteToMarker(selectedMarker)}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-danger/10 border border-danger/30 text-danger hover:bg-danger hover:text-white text-xs font-semibold transition cursor-pointer"
                >
                  <Navigation className="w-3.5 h-3.5" />
                  Rotas
                </button>

                {canEditSelectedMarker && onEditMarker && (
                  <button
                    type="button"
                    onClick={() => onEditMarker(selectedMarker)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-border bg-surface-elevated hover:border-primary text-xs font-semibold text-foreground cursor-pointer"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    Editar
                  </button>
                )}

                {mode === 'campaign' && isMaster && onAttachSubmapToMarker && (
                  <button
                    type="button"
                    onClick={() => onAttachSubmapToMarker(selectedMarker)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-primary/40 bg-primary/10 hover:bg-primary/20 text-xs font-semibold text-primary dark:text-accent cursor-pointer"
                  >
                    <MapIcon className="w-3.5 h-3.5" />
                    {selectedLinkedMap ? 'Trocar Sub-mapa' : 'Anexar Mapa'}
                  </button>
                )}

                {canEditSelectedMarker && onDeleteMarker && (
                  <button
                    type="button"
                    onClick={() => onDeleteMarker(selectedMarker)}
                    title={
                      selectedMarker.isOfficial
                        ? 'Ocultar este marcador oficial na campanha'
                        : 'Excluir marcador'
                    }
                    className="inline-flex items-center gap-1 px-2 py-1.5 rounded-md border border-border text-muted hover:text-danger hover:border-danger text-xs cursor-pointer ml-auto"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ==================== CARD DE DETALHES DA REGIÃO SELECIONADA ==================== */}
        {selectedRegion &&
          !selectedMarker &&
          activeTool !== 'route' &&
          activeTool !== 'draw-route' && (
          <div className="pointer-events-auto rounded-xl border border-border bg-surface/98 backdrop-blur-md shadow-xl p-3.5 space-y-2.5 max-h-[54vh] overflow-y-auto">
            <div className="flex items-start justify-between gap-2">
              <div>
                <span
                  style={{ backgroundColor: selectedRegion.color }}
                  className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full text-white"
                >
                  Região de Opath
                </span>
                <h3 className="font-display text-base font-extrabold text-foreground mt-1">
                  {selectedRegion.name}
                </h3>
                {selectedRegion.capital && (
                  <p className="text-[11px] text-primary dark:text-accent font-semibold">
                    Capital: {selectedRegion.capital}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={onClearSelection}
                className="p-1 rounded hover:bg-surface-elevated text-muted cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-muted leading-relaxed">
              {selectedRegion.summary}
            </p>

            {(selectedRegion.tradeGoods || selectedRegion.population) && (
              <div className="rounded-lg bg-surface-elevated border border-border/70 p-2.5 space-y-1.5 text-[11px]">
                {selectedRegion.tradeGoods && (
                  <div>
                    <span className="font-bold text-foreground">Comércio: </span>
                    <span className="text-muted">{selectedRegion.tradeGoods}</span>
                  </div>
                )}
                {selectedRegion.population && (
                  <div>
                    <span className="font-bold text-foreground">População: </span>
                    <span className="text-muted">{selectedRegion.population}</span>
                  </div>
                )}
              </div>
            )}

            {regionLinkedMap && (
              <button
                type="button"
                onClick={() => onNavigateToMap(regionLinkedMap.id, false)}
                className="w-full py-2 px-3 rounded-lg bg-primary hover:bg-primary/90 text-primary-foreground text-xs font-bold flex items-center justify-center gap-2 cursor-pointer"
              >
                <MapIcon className="w-4 h-4" />
                Explorar Mapa: {regionLinkedMap.name}
              </button>
            )}
          </div>
        )}
      </div>

      {/* ==================== RIGHT FLOATING VERTICAL TOOLBAR (ESTILO FICHAS DE NIMB) ==================== */}
      <div className="absolute top-3 right-3 z-[500] flex flex-col items-end gap-2">
        <div className="rounded-xl border border-border bg-surface/95 backdrop-blur-md shadow-lg p-1 flex flex-col gap-1">
          <ToolbarButton
            icon={Ruler}
            label="Medir distância"
            active={activeTool === 'ruler'}
            onClick={() =>
              onChangeTool(activeTool === 'ruler' ? 'none' : 'ruler')
            }
          />
          <ToolbarButton
            icon={Route}
            label="Rota entre dois pontos"
            active={activeTool === 'route'}
            onClick={() =>
              onChangeTool(activeTool === 'route' ? 'none' : 'route')
            }
          />
          <ToolbarButton
            icon={Layers}
            label="Camadas do mapa"
            active={showLayersPopover}
            onClick={() => {
              setShowLayersPopover((v) => !v);
              setShowLocationsDrawer(false);
            }}
          />
          <ToolbarButton
            icon={List}
            label="Lista de locais e sub-mapas"
            active={showLocationsDrawer}
            onClick={() => {
              setShowLocationsDrawer((v) => !v);
              setShowLayersPopover(false);
            }}
          />

          {import.meta.env.DEV && mode === 'atlas' && devStudio && (
            <>
              <div className="h-px bg-border my-0.5" />
              <ToolbarButton
                icon={PenTool}
                label="Editor do Atlas: Marcadores, Regiões e Rotas (Dev)"
                active={activeTool === 'draw-route'}
                onClick={() =>
                  onChangeTool(
                    activeTool === 'draw-route' ? 'none' : 'draw-route'
                  )
                }
              />
            </>
          )}

          {mode === 'campaign' && (
            <>
              <div className="h-px bg-border my-0.5" />
              {isMaster && devStudio ? (
                <>
                  <ToolbarButton
                    icon={PenTool}
                    label="Editor do Mapa da Campanha: Marcadores, Regiões e Rotas (Mestre)"
                    active={activeTool === 'draw-route'}
                    onClick={() =>
                      onChangeTool(
                        activeTool === 'draw-route' ? 'none' : 'draw-route'
                      )
                    }
                  />
                  {onOpenMapManager && (
                    <ToolbarButton
                      icon={Settings2}
                      label="Gerenciar e anexar mapas da campanha (Mestre)"
                      active={false}
                      onClick={onOpenMapManager}
                    />
                  )}
                </>
              ) : (
                <ToolbarButton
                  icon={MapPinPlus}
                  label="Criar marcador no mapa (Jogador)"
                  active={activeTool === 'place-marker'}
                  onClick={() =>
                    onChangeTool(
                      activeTool === 'place-marker' ? 'none' : 'place-marker'
                    )
                  }
                />
              )}
            </>
          )}
        </div>

        {/* POPOVER DE CAMADAS */}
        {showLayersPopover && (
          <div className="w-60 rounded-xl border border-border bg-surface/98 backdrop-blur-md shadow-xl p-3 space-y-2 text-xs">
            <div className="flex items-center justify-between border-b border-border pb-1.5">
              <span className="font-display font-bold text-foreground">
                Camadas
              </span>
              <button
                type="button"
                onClick={() => setShowLayersPopover(false)}
                className="text-muted hover:text-foreground cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
            {(
              [
                ['regions', 'Regiões (Polígonos)', '#7a5c8f'],
                ['capitals', 'Capitais', '#d49a2a'],
                ['cities', 'Cidades e Vilas', '#2e7d6b'],
                ['landmarks', 'Locais Importantes', '#3b6ea5'],
                ['falls', 'Quedas e Aetherium', '#8f2d8b'],
                ['dungeons', 'Ruínas e Perigos', '#b42336'],
                ['routes', 'Estradas e Rotas', '#c98a1f'],
                ...(mode === 'campaign'
                  ? ([['campaign', 'Marcadores da Mesa', '#d95d24']] as const)
                  : []),
              ] as const
            ).map(([key, label, dotColor]) => (
              <label
                key={key}
                className="flex items-center justify-between gap-2 py-1 px-1.5 rounded hover:bg-surface-elevated cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: dotColor }}
                  />
                  <span className="text-foreground font-medium">{label}</span>
                </span>
                <input
                  type="checkbox"
                  checked={layers[key]}
                  onChange={() => onToggleLayer(key)}
                  className="accent-primary"
                />
              </label>
            ))}
          </div>
        )}

        {/* DRAWER DE LISTA DE LOCAIS */}
        {showLocationsDrawer && (
          <div className="w-72 sm:w-80 rounded-xl border border-border bg-surface/98 backdrop-blur-md shadow-xl overflow-hidden flex flex-col max-h-[65vh]">
            <div className="p-3 border-b border-border space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-display font-bold text-sm text-foreground">
                  Locais ({drawerMarkers.length})
                </span>
                <button
                  type="button"
                  onClick={() => setShowLocationsDrawer(false)}
                  className="text-muted hover:text-foreground cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="flex gap-1 text-[11px]">
                {(
                  [
                    ['all', 'Todos'],
                    ['submaps', 'Com Sub-mapa'],
                    ...(mode === 'campaign' ? ([['campaign', 'Da Mesa']] as const) : []),
                  ] as const
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setLocationsFilter(key)}
                    className={`px-2 py-1 rounded-md font-semibold cursor-pointer ${
                      locationsFilter === key
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-surface-elevated text-muted hover:text-foreground'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div className="overflow-y-auto divide-y divide-border/50 p-1">
              {drawerMarkers.length === 0 ? (
                <div className="py-8 text-center text-xs text-muted">
                  Nenhum local encontrado neste filtro.
                </div>
              ) : (
                drawerMarkers.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => {
                      onSelectMarkerFromList(m);
                      setShowLocationsDrawer(false);
                    }}
                    className="w-full text-left px-2.5 py-2 hover:bg-surface-elevated rounded-lg flex items-center justify-between gap-2 cursor-pointer"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{
                          backgroundColor:
                            m.color || MARKER_CATEGORY_META[m.category].color,
                        }}
                      />
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-foreground truncate flex items-center gap-1">
                          <span>{m.name}</span>
                          {m.hiddenFromPlayers && (
                            <EyeOff className="w-3 h-3 text-danger shrink-0" />
                          )}
                        </div>
                        <div className="text-[10px] text-muted truncate">
                          {MARKER_CATEGORY_META[m.category].shortLabel}
                          {m.region ? ` · ${m.region}` : ''}
                        </div>
                      </div>
                    </div>
                    {m.linkedMapId && (
                      <span className="shrink-0 text-[10px] px-1.5 py-0.5 rounded bg-primary/15 text-primary dark:text-accent font-semibold">
                        Mapa
                      </span>
                    )}
                  </button>
                ))
              )}
            </div>
          </div>
        )}
      </div>

      {/* ==================== BOTTOM-LEFT (AO LADO DO ZOOM): LEGENDA DISCRETA DE ESCALA & MODO ==================== */}
      <div className="pointer-events-none absolute bottom-3 left-14 z-[450] hidden sm:flex items-center gap-2">
        <div className="rounded-lg border border-border bg-surface/90 backdrop-blur px-2.5 py-1 text-[10px] text-muted shadow-sm">
          <span className="font-semibold text-foreground">
            {mode === 'atlas'
              ? 'Atlas Oficial de Opath (Somente Leitura)'
              : isMaster
                ? 'Modo Campanha · Mestre'
                : 'Modo Campanha · Jogador'}
          </span>
          {' · '}
          Escala: {formatDistance(activeMap.scaleWidthUnits, activeMap.distanceUnit)} de largura
        </div>
      </div>
    </>
  );
}

function ToolbarButton({
  icon: Icon,
  label,
  active,
  onClick,
}: {
  icon: typeof Ruler;
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={label}
      aria-label={label}
      className={`w-9 h-9 rounded-lg flex items-center justify-center transition cursor-pointer ${
        active
          ? 'bg-primary text-primary-foreground shadow-sm'
          : 'text-foreground/80 hover:bg-surface-elevated hover:text-primary dark:hover:text-accent'
      }`}
    >
      <Icon className="w-4 h-4" />
    </button>
  );
}
