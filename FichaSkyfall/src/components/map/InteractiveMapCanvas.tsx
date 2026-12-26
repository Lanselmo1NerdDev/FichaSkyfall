import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import type {
  MapDefinition,
  MapLayerVisibility,
  MapMarker,
  MapRegionOverlay,
  MapRouteEdge,
} from '@/types';
import {
  MARKER_CATEGORY_META,
  ROUTE_KIND_META,
  formatDistance,
  formatTravelDuration,
  latLngToPercent,
  measurePolylineUnits,
  percentToLatLng,
  type ComputedRouteResult,
} from '@/data/maps';

export type ActiveMapTool =
  | 'none'
  | 'ruler'
  | 'route'
  | 'place-marker'
  | 'draw-route';

interface InteractiveMapCanvasProps {
  map: MapDefinition;
  markers: MapMarker[];
  regions: MapRegionOverlay[];
  routes: MapRouteEdge[];
  layers: MapLayerVisibility;
  selectedMarkerId: string | null;
  selectedRegionId: string | null;
  activeTool: ActiveMapTool;
  rulerPoints: Array<[number, number]>;
  rulerKmPerHour: number;
  draftRoutePoints?: Array<[number, number]>;
  draftMarkerCoord?: { x: number; y: number; color?: string } | null;
  draftRegionPoints?: Array<[number, number]>;
  draftRegionColor?: string;
  onMoveDraftRegionVertex?: (index: number, coords: { x: number; y: number }) => void;
  onDeleteDraftRegionVertex?: (index: number) => void;
  onInsertDraftRegionVertex?: (afterIndex: number, coords: { x: number; y: number }) => void;
  computedRoute: ComputedRouteResult | null;
  alternativeRoutes?: ComputedRouteResult[];
  selectedRouteIndex?: number;
  onSelectAlternativeRoute?: (index: number) => void;
  routeOrigin?: { x: number; y: number; label: string } | null;
  routeDestination?: { x: number; y: number; label: string } | null;
  focusRequest: { x: number; y: number; nonce: number; zoomBoost?: number } | null;
  onSelectMarker: (marker: MapMarker) => void;
  onSelectRegion: (region: MapRegionOverlay) => void;
  onMapClick: (coords: { x: number; y: number }) => void;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function categoryGlyphSvg(marker: MapMarker): string {
  if (marker.tags?.includes('Minhocão')) {
    return '<text x="13" y="17.2" text-anchor="middle" fill="#1b0d17" font-family="Georgia, serif" font-size="12.5" font-weight="900">M</text>';
  }
  if (marker.tags?.includes('Ruína')) {
    return '<text x="13" y="17.2" text-anchor="middle" fill="#fff" font-family="Georgia, serif" font-size="12.5" font-weight="900">R</text>';
  }
  switch (marker.category) {
    case 'capital':
      return '<path d="M8 14.5l1.6-5.2 3.4 2.7 3.4-2.7 1.6 5.2H8zm1 2.2h8v1.6H9v-1.6z" fill="#fff"/>';
    case 'city':
      return '<path d="M8.5 17.5V11l4.5-3.2 4.5 3.2v6.5h-3v-3.5h-3v3.5h-3z" fill="#fff"/>';
    case 'landmark':
      return '<path d="M13 7.5l1.6 3.5 3.8.5-2.8 2.6.7 3.8-3.3-1.8-3.3 1.8.7-3.8-2.8-2.6 3.8-.5L13 7.5z" fill="#fff"/>';
    case 'fall':
      return '<path d="M13 7l4.5 5.5L13 18l-4.5-5.5L13 7zm0 2.8L10.8 12.5 13 15.2l2.2-2.7L13 9.8z" fill="#fff"/>';
    case 'dungeon':
      return '<path d="M13 7.8c-2.6 0-4.5 1.8-4.5 4.2 0 1.5.8 2.8 2 3.5v2h5v-2c1.2-.7 2-2 2-3.5 0-2.4-1.9-4.2-4.5-4.2zm-1.6 4.8a1 1 0 110-2 1 1 0 010 2zm3.2 0a1 1 0 110-2 1 1 0 010 2z" fill="#fff"/>';
    case 'campaign':
      return '<path d="M10 8.5v9.5h1.5v-3.6h5.8l-1.5-2.9 1.5-3H10z" fill="#fff"/>';
    default:
      return '<circle cx="13" cy="12.5" r="3.4" fill="#fff"/>';
  }
}

function createPinIcon(marker: MapMarker, isSelected: boolean): L.DivIcon {
  const color = marker.color || MARKER_CATEGORY_META[marker.category].color;
  const hasSubmap = Boolean(marker.linkedMapId);
  const isHidden = Boolean(marker.hiddenFromPlayers);
  const scale = isSelected ? 1.24 : marker.category === 'capital' ? 1.08 : 0.96;
  const w = Math.round(28 * scale);
  const h = Math.round(38 * scale);

  const submapBadge = hasSubmap
    ? `<span class="skyfall-pin-submap-badge" title="Possui mapa local">
         <svg viewBox="0 0 16 16" width="10" height="10" fill="none" stroke="currentColor" stroke-width="1.8">
           <path d="M2 4l4-1.5 4 1.5 4-1.5v9.5l-4 1.5-4-1.5-4 1.5V4z"/>
           <path d="M6 2.5v9.5M10 4v9.5"/>
         </svg>
       </span>`
    : '';

  const html = `
    <div class="skyfall-pin-wrap ${isSelected ? 'is-selected' : ''} ${isHidden ? 'is-hidden-pin' : ''}">
      <svg width="${w}" height="${h}" viewBox="0 0 26 38" fill="none" xmlns="http://www.w3.org/2000/svg" class="skyfall-pin-svg">
        <path d="M13 1C6.4 1 1 6.3 1 12.9C1 21.8 13 36.5 13 36.5C13 36.5 25 21.8 25 12.9C25 6.3 19.6 1 13 1Z"
          fill="${color}" stroke="${isSelected ? '#fff7d6' : '#1b0d17'}" stroke-width="${isSelected ? '2.2' : '1.4'}"/>
        ${categoryGlyphSvg(marker)}
      </svg>
      ${submapBadge}
    </div>
  `;

  return L.divIcon({
    className: 'skyfall-map-pin-icon',
    html,
    iconSize: [w, h],
    iconAnchor: [Math.round(w / 2), h],
    tooltipAnchor: [0, -Math.round(h * 0.85)],
  });
}

function isCategoryVisible(
  category: MapMarker['category'],
  layers: MapLayerVisibility
): boolean {
  switch (category) {
    case 'capital':
      return layers.capitals;
    case 'city':
      return layers.cities;
    case 'landmark':
      return layers.landmarks;
    case 'fall':
      return layers.falls;
    case 'dungeon':
      return layers.dungeons;
    case 'campaign':
      return layers.campaign;
    case 'region':
      return layers.regions;
  }
}

export function InteractiveMapCanvas({
  map,
  markers,
  regions,
  routes,
  layers,
  selectedMarkerId,
  selectedRegionId,
  activeTool,
  rulerPoints,
  rulerKmPerHour,
  draftRoutePoints,
  draftMarkerCoord,
  draftRegionPoints,
  draftRegionColor,
  onMoveDraftRegionVertex,
  onDeleteDraftRegionVertex,
  onInsertDraftRegionVertex,
  computedRoute,
  alternativeRoutes = [],
  selectedRouteIndex = 0,
  onSelectAlternativeRoute,
  routeOrigin,
  routeDestination,
  focusRequest,
  onSelectMarker,
  onSelectRegion,
  onMapClick,
}: InteractiveMapCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const leafletMapRef = useRef<L.Map | null>(null);
  const imageLayerRef = useRef<L.ImageOverlay | null>(null);
  const regionsLayerRef = useRef<L.LayerGroup | null>(null);
  const networkRoutesLayerRef = useRef<L.LayerGroup | null>(null);
  const activeRouteLayerRef = useRef<L.LayerGroup | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const rulerLayerRef = useRef<L.LayerGroup | null>(null);

  const mapRef = useRef(map);
  mapRef.current = map;

  const suppressMapClickUntilRef = useRef(0);

  const callbacksRef = useRef({
    onSelectMarker,
    onSelectRegion,
    onMapClick,
    onSelectAlternativeRoute,
    onMoveDraftRegionVertex,
    onDeleteDraftRegionVertex,
    onInsertDraftRegionVertex,
  });
  callbacksRef.current = {
    onSelectMarker,
    onSelectRegion,
    onMapClick,
    onSelectAlternativeRoute,
    onMoveDraftRegionVertex,
    onDeleteDraftRegionVertex,
    onInsertDraftRegionVertex,
  };

  // 1. Inicializar instância do Leaflet uma única vez
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const leafletMap = L.map(container, {
      crs: L.CRS.Simple,
      minZoom: -3,
      maxZoom: 3,
      zoomSnap: 0.25,
      zoomDelta: 0.5,
      wheelPxPerZoomLevel: 90,
      zoomControl: false,
      attributionControl: false,
    });

    L.control.zoom({ position: 'bottomleft' }).addTo(leafletMap);

    regionsLayerRef.current = L.layerGroup().addTo(leafletMap);
    networkRoutesLayerRef.current = L.layerGroup().addTo(leafletMap);
    activeRouteLayerRef.current = L.layerGroup().addTo(leafletMap);
    markersLayerRef.current = L.layerGroup().addTo(leafletMap);
    rulerLayerRef.current = L.layerGroup().addTo(leafletMap);

    leafletMap.on('click', (e: L.LeafletMouseEvent) => {
      if (Date.now() < suppressMapClickUntilRef.current) return;
      const pct = latLngToPercent(e.latlng.lat, e.latlng.lng, mapRef.current);
      callbacksRef.current.onMapClick(pct);
    });

    leafletMapRef.current = leafletMap;

    const resizeObserver = new ResizeObserver(() => {
      leafletMap.invalidateSize({ animate: false });
    });
    resizeObserver.observe(container);

    return () => {
      resizeObserver.disconnect();
      leafletMap.remove();
      leafletMapRef.current = null;
    };
  }, []);

  // 2. Atualizar imagem do mapa e bounds quando mudar o mapa ativo ou sua imagem/dimensões
  useEffect(() => {
    const leafletMap = leafletMapRef.current;
    if (!leafletMap) return;

    leafletMap.stop();
    leafletMap.setMaxBounds(undefined as unknown as L.LatLngBoundsExpression);

    if (imageLayerRef.current) {
      imageLayerRef.current.remove();
      imageLayerRef.current = null;
    }

    const bounds: L.LatLngBoundsExpression = [
      [0, 0],
      [map.height, map.width],
    ];

    leafletMap.invalidateSize({ animate: false });

    // Calcula zoom mínimo adaptativo para o viewport atual
    const fitZoom = leafletMap.getBoundsZoom(bounds, false);
    const minZoom = Math.min(-3, fitZoom - 0.75);
    const maxZoom = Math.max(2, fitZoom + 3.25);

    leafletMap.setMinZoom(minZoom);
    leafletMap.setMaxZoom(maxZoom);

    const overlay = L.imageOverlay(map.imageUrl, bounds, {
      interactive: false,
      opacity: 1,
    }).addTo(leafletMap);
    imageLayerRef.current = overlay;

    leafletMap.fitBounds(bounds, { padding: [24, 24], animate: false });

    const padX = map.width * 0.25;
    const padY = map.height * 0.25;
    leafletMap.setMaxBounds([
      [-padY, -padX],
      [map.height + padY, map.width + padX],
    ]);
  }, [map.id, map.imageUrl, map.width, map.height]);

  // 3. Renderizar polígonos de regiões
  useEffect(() => {
    const group = regionsLayerRef.current;
    if (!group) return;
    group.clearLayers();

    if (!layers.regions) return;

    for (const region of regions) {
      if (region.mapId !== map.id || region.points.length < 3) continue;
      const latLngs = region.points.map(([x, y]) => percentToLatLng(x, y, map));
      const isSelected = selectedRegionId === region.id;

      const poly = L.polygon(latLngs, {
        color: region.color,
        weight: isSelected ? 2.8 : 1.5,
        opacity: isSelected ? 0.92 : 0.55,
        fillColor: region.color,
        fillOpacity: isSelected ? 0.24 : 0.08,
      });

      poly.bindTooltip(
        `<div class="skyfall-map-tooltip">
          <div class="font-bold">${escapeHtml(region.name)}</div>
          ${region.capital ? `<div class="opacity-80 text-[11px]">Capital: ${escapeHtml(region.capital)}</div>` : ''}
          ${region.linkedMapId ? `<div class="text-[10px] font-semibold mt-0.5">🗺️ Possui mapa regional</div>` : ''}
        </div>`,
        { sticky: true, direction: 'top', className: 'skyfall-leaflet-tooltip' }
      );

      poly.on('mouseover', () => {
        poly.setStyle({ fillOpacity: isSelected ? 0.3 : 0.2, weight: 2.2, opacity: 0.85 });
      });
      poly.on('mouseout', () => {
        poly.setStyle({
          fillOpacity: isSelected ? 0.24 : 0.08,
          weight: isSelected ? 2.8 : 1.5,
          opacity: isSelected ? 0.92 : 0.55,
        });
      });
      poly.on('click', (ev) => {
        if (activeTool === 'none' || activeTool === 'draw-route') {
          if (activeTool === 'none') {
            L.DomEvent.stopPropagation(ev);
            callbacksRef.current.onSelectRegion(region);
          } else if (!draftRegionPoints) {
            // Permite clicar numa região para editá-la na aba Regiões do Editor Dev
            callbacksRef.current.onSelectRegion(region);
          }
        }
      });

      poly.addTo(group);
    }
  }, [map, regions, layers.regions, selectedRegionId, activeTool, draftRegionPoints]);

  // 4. Renderizar malha viária oficial (camada "Estradas e Rotas")
  useEffect(() => {
    const group = networkRoutesLayerRef.current;
    if (!group) return;
    group.clearLayers();

    if (!layers.routes && activeTool !== 'draw-route') return;

    const markerById = new Map<string, MapMarker>();
    for (const m of markers) markerById.set(m.id, m);

    for (const edge of routes) {
      if (edge.mapId !== map.id) continue;
      const fromM = markerById.get(edge.fromMarkerId);
      const toM = markerById.get(edge.toMarkerId);
      if (!fromM || !toM) continue;

      const pts: Array<[number, number]> = [
        [fromM.x, fromM.y],
        ...(edge.waypoints ?? []),
        [toM.x, toM.y],
      ];
      const latLngs = pts.map(([x, y]) => percentToLatLng(x, y, map));
      const meta = ROUTE_KIND_META[edge.kind];

      const line = L.polyline(latLngs, {
        color: meta.color,
        weight: edge.kind === 'portal' ? 2.5 : 3,
        opacity: 0.72,
        dashArray: meta.dashArray,
      });

      const dist = measurePolylineUnits(pts, map);
      line.bindTooltip(
        `<div class="skyfall-map-tooltip">
          <div class="font-bold">${escapeHtml(edge.name)}</div>
          <div class="text-[11px] opacity-85">${meta.label} · ${formatDistance(dist, map.distanceUnit)}</div>
          ${edge.hazard ? `<div class="text-[10px] text-amber-300 mt-0.5">⚠ ${escapeHtml(edge.hazard)}</div>` : ''}
        </div>`,
        { sticky: true, className: 'skyfall-leaflet-tooltip' }
      );

      line.addTo(group);
    }
  }, [map, markers, routes, layers.routes, activeTool]);

  // 5. Renderizar rota ativa calculada + alternativas clicáveis (Calculadora de Rotas)
  useEffect(() => {
    const group = activeRouteLayerRef.current;
    if (!group) return;
    group.clearLayers();

    // Primeiro renderiza alternativas não selecionadas em estilo discreto (clicáveis!)
    alternativeRoutes.forEach((alt, idx) => {
      if (idx === selectedRouteIndex) return;
      for (const step of alt.steps) {
        const latLngs = step.points.map(([x, y]) => percentToLatLng(x, y, map));
        const ghost = L.polyline(latLngs, {
          color: '#cbd5e1',
          weight: 4,
          opacity: 0.45,
          dashArray: '6 8',
          lineCap: 'round',
          lineJoin: 'round',
        });
        ghost.bindTooltip(
          `<div class="skyfall-map-tooltip">
            <div class="font-bold">Alternativa ${idx + 1}: ${escapeHtml(alt.summaryLabel)}</div>
            <div class="text-[11px]">${formatDistance(alt.totalDistance, map.distanceUnit)} · ${formatTravelDuration(alt.totalHours)}</div>
            <div class="text-[10px] opacity-80 mt-0.5">Clique para selecionar esta rota</div>
          </div>`,
          { sticky: true, className: 'skyfall-leaflet-tooltip' }
        );
        ghost.on('click', (ev) => {
          L.DomEvent.stopPropagation(ev);
          callbacksRef.current.onSelectAlternativeRoute?.(idx);
        });
        ghost.addTo(group);
      }
    });

    if (computedRoute) {
      for (const step of computedRoute.steps) {
        const latLngs = step.points.map(([x, y]) => percentToLatLng(x, y, map));
        const meta = ROUTE_KIND_META[step.kind];

        // Halo escuro para máximo contraste sobre qualquer mapa
        L.polyline(latLngs, {
          color: '#170a14',
          weight: 8,
          opacity: 0.55,
          lineCap: 'round',
          lineJoin: 'round',
        }).addTo(group);

        L.polyline(latLngs, {
          color:
            step.kind === 'portal'
              ? '#d946ef'
              : step.kind === 'airship'
                ? '#22d3ee'
                : step.kind === 'sea' || step.kind === 'river'
                  ? '#38bdf8'
                  : '#f5b82e',
          weight: 4.5,
          opacity: 0.98,
          dashArray: meta.dashArray,
          lineCap: 'round',
          lineJoin: 'round',
        })
          .bindTooltip(
            `<div class="skyfall-map-tooltip">
              <div class="font-bold">${escapeHtml(step.name)}</div>
              <div class="text-[11px]">${formatDistance(step.distance, map.distanceUnit)} · ${formatTravelDuration(step.hours)}</div>
            </div>`,
            { sticky: true, className: 'skyfall-leaflet-tooltip' }
          )
          .addTo(group);
      }
    }

    const addEndpointMarker = (
      pt: { x: number; y: number; label: string } | null | undefined,
      badge: 'A' | 'B',
      bg: string
    ) => {
      if (!pt) return;
      const latLng = percentToLatLng(pt.x, pt.y, map);
      L.marker(latLng, {
        interactive: false,
        zIndexOffset: 900,
        icon: L.divIcon({
          className: 'skyfall-route-endpoint-icon',
          html: `<div style="background:${bg}" class="w-7 h-7 rounded-full border-2 border-white shadow-md flex items-center justify-center text-white text-xs font-extrabold">${badge}</div>`,
          iconSize: [28, 28],
          iconAnchor: [14, 14],
        }),
      }).addTo(group);
    };

    addEndpointMarker(routeOrigin, 'A', '#15803d');
    addEndpointMarker(routeDestination, 'B', '#b42336');

    // Prévia ao vivo do traçado no modo Desenhar Rotas (Dev)
    if (activeTool === 'draw-route' && draftRoutePoints && draftRoutePoints.length > 0) {
      const latLngs = draftRoutePoints.map(([x, y]) => percentToLatLng(x, y, map));
      if (latLngs.length >= 2) {
        L.polyline(latLngs, {
          color: '#0f172a',
          weight: 7,
          opacity: 0.55,
        }).addTo(group);
        L.polyline(latLngs, {
          color: '#22c55e',
          weight: 4,
          opacity: 0.98,
          dashArray: '8 6',
        }).addTo(group);
      }
      latLngs.forEach((pt, idx) => {
        L.circleMarker(pt, {
          radius: idx === 0 || idx === latLngs.length - 1 ? 6 : 4.5,
          color: '#0f172a',
          weight: 2,
          fillColor: idx === 0 ? '#16a34a' : idx === latLngs.length - 1 ? '#ef4444' : '#fde047',
          fillOpacity: 1,
        }).addTo(group);
      });
    }

    // Prévia ao vivo de marcador em posicionamento (Editor Dev)
    if (activeTool === 'draw-route' && draftMarkerCoord) {
      const pt = percentToLatLng(draftMarkerCoord.x, draftMarkerCoord.y, map);
      L.circleMarker(pt, {
        radius: 10,
        color: '#ffffff',
        weight: 2.5,
        fillColor: draftMarkerCoord.color || '#22c55e',
        fillOpacity: 0.9,
      })
        .bindTooltip(
          `<div class="skyfall-map-tooltip font-semibold">📍 Posição do marcador (${draftMarkerCoord.x.toFixed(1)}%, ${draftMarkerCoord.y.toFixed(1)}%)</div>`,
          { direction: 'top', offset: [0, -10], className: 'skyfall-leaflet-tooltip' }
        )
        .addTo(group);
    }

    // Prévia ao vivo do polígono de região em edição (Editor Dev — vértices arrastáveis)
    if (
      activeTool === 'draw-route' &&
      draftRegionPoints &&
      draftRegionPoints.length > 0
    ) {
      const liveLatLngs = draftRegionPoints.map(([x, y]) =>
        percentToLatLng(x, y, map)
      );
      const color = draftRegionColor || '#22c55e';
      let shapeLayer: L.Polygon | L.Polyline | null = null;

      if (liveLatLngs.length >= 3) {
        shapeLayer = L.polygon(liveLatLngs, {
          color,
          weight: 3,
          opacity: 0.95,
          fillColor: color,
          fillOpacity: 0.25,
          dashArray: '6 4',
          interactive: false,
        }).addTo(group);
      } else if (liveLatLngs.length === 2) {
        shapeLayer = L.polyline(liveLatLngs, {
          color,
          weight: 3,
          dashArray: '6 4',
          interactive: false,
        }).addTo(group);
      }

      // Alças de ponto médio (+) para inserir um vértice extra no meio de um segmento
      const edgeCount =
        draftRegionPoints.length >= 3
          ? draftRegionPoints.length
          : draftRegionPoints.length === 2
            ? 1
            : 0;
      for (let i = 0; i < edgeCount; i++) {
        const a = draftRegionPoints[i]!;
        const b = draftRegionPoints[(i + 1) % draftRegionPoints.length]!;
        const segLen = Math.hypot(b[0] - a[0], b[1] - a[1]);
        if (segLen < 0.85) continue;

        const midX = Number(((a[0] + b[0]) / 2).toFixed(2));
        const midY = Number(((a[1] + b[1]) / 2).toFixed(2));
        const midLatLng = percentToLatLng(midX, midY, map);

        const midIcon = L.divIcon({
          className: 'skyfall-vertex-icon',
          html: `<div class="skyfall-midpoint-dot" title="Inserir vértice">+</div>`,
          iconSize: [14, 14],
          iconAnchor: [7, 7],
        });
        const midMarker = L.marker(midLatLng, {
          icon: midIcon,
          zIndexOffset: 850,
        });
        midMarker.bindTooltip(
          `<div class="skyfall-map-tooltip text-[11px]">Clique para inserir um novo vértice aqui</div>`,
          { direction: 'top', offset: [0, -8], className: 'skyfall-leaflet-tooltip' }
        );
        midMarker.on('click', (ev) => {
          L.DomEvent.stopPropagation(ev);
          suppressMapClickUntilRef.current = Date.now() + 250;
          callbacksRef.current.onInsertDraftRegionVertex?.(i, {
            x: midX,
            y: midY,
          });
        });
        midMarker.addTo(group);
      }

      // Vértices arrastáveis (arraste para mover, clique direito para excluir)
      liveLatLngs.forEach((pt, idx) => {
        const isFirst = idx === 0;
        const size = isFirst ? 15 : 13;
        const vertexIcon = L.divIcon({
          className: 'skyfall-vertex-icon',
          html: `<div class="skyfall-vertex-dot ${isFirst ? 'is-first' : ''}"></div>`,
          iconSize: [size, size],
          iconAnchor: [Math.round(size / 2), Math.round(size / 2)],
        });

        const vMarker = L.marker(pt, {
          icon: vertexIcon,
          draggable: true,
          zIndexOffset: isFirst ? 960 : 920,
        });

        vMarker.bindTooltip(
          `<div class="skyfall-map-tooltip">
            <div class="font-bold">Vértice #${idx + 1}</div>
            <div class="text-[10px] opacity-85">Arraste para mover · Botão direito remove</div>
          </div>`,
          { direction: 'top', offset: [0, -10], className: 'skyfall-leaflet-tooltip' }
        );

        vMarker.on('dragstart', () => {
          suppressMapClickUntilRef.current = Date.now() + 600;
          vMarker.closeTooltip();
        });

        vMarker.on('drag', (ev) => {
          suppressMapClickUntilRef.current = Date.now() + 400;
          const pos = (ev.target as L.Marker).getLatLng();
          liveLatLngs[idx] = [pos.lat, pos.lng];
          if (shapeLayer) {
            shapeLayer.setLatLngs(liveLatLngs);
          }
        });

        vMarker.on('dragend', (ev) => {
          suppressMapClickUntilRef.current = Date.now() + 300;
          const pos = (ev.target as L.Marker).getLatLng();
          const pct = latLngToPercent(pos.lat, pos.lng, mapRef.current);
          callbacksRef.current.onMoveDraftRegionVertex?.(idx, pct);
        });

        vMarker.on('click', (ev) => {
          L.DomEvent.stopPropagation(ev);
          suppressMapClickUntilRef.current = Date.now() + 200;
        });

        vMarker.on('contextmenu', (ev) => {
          L.DomEvent.stopPropagation(ev);
          L.DomEvent.preventDefault(ev.originalEvent);
          suppressMapClickUntilRef.current = Date.now() + 250;
          callbacksRef.current.onDeleteDraftRegionVertex?.(idx);
        });

        vMarker.addTo(group);
      });
    }
  }, [
    map,
    computedRoute,
    alternativeRoutes,
    selectedRouteIndex,
    routeOrigin,
    routeDestination,
    activeTool,
    draftRoutePoints,
    draftMarkerCoord,
    draftRegionPoints,
    draftRegionColor,
  ]);

  // 6. Renderizar marcadores visíveis
  useEffect(() => {
    const group = markersLayerRef.current;
    if (!group) return;
    group.clearLayers();

    for (const marker of markers) {
      if (marker.mapId !== map.id) continue;
      if (!isCategoryVisible(marker.category, layers)) continue;

      const latLng = percentToLatLng(marker.x, marker.y, map);
      const isSelected = selectedMarkerId === marker.id;
      const icon = createPinIcon(marker, isSelected);

      const m = L.marker(latLng, {
        icon,
        zIndexOffset: isSelected ? 700 : marker.category === 'capital' ? 300 : 100,
      });

      const catLabel = MARKER_CATEGORY_META[marker.category].shortLabel;
      m.bindTooltip(
        `<div class="skyfall-map-tooltip">
          <div class="font-bold flex items-center gap-1.5">
            <span>${escapeHtml(marker.name)}</span>
            ${marker.hiddenFromPlayers ? '<span class="text-[10px] opacity-75">(Oculto)</span>' : ''}
          </div>
          <div class="text-[11px] opacity-85">${escapeHtml(catLabel)}${marker.region ? ` · ${escapeHtml(marker.region)}` : ''}</div>
          ${marker.linkedMapId ? '<div class="text-[10px] font-semibold text-amber-300 mt-0.5">🗺️ Contém sub-mapa</div>' : ''}
        </div>`,
        {
          direction: 'top',
          offset: [0, -4],
          className: 'skyfall-leaflet-tooltip',
        }
      );

      m.on('click', (ev) => {
        L.DomEvent.stopPropagation(ev);
        callbacksRef.current.onSelectMarker(marker);
      });

      m.addTo(group);
    }
  }, [map, markers, layers, selectedMarkerId]);

  // 7. Renderizar régua livre de medição
  useEffect(() => {
    const group = rulerLayerRef.current;
    if (!group) return;
    group.clearLayers();

    if (rulerPoints.length === 0) return;

    const latLngs = rulerPoints.map(([x, y]) => percentToLatLng(x, y, map));

    if (latLngs.length >= 2) {
      L.polyline(latLngs, {
        color: '#170a14',
        weight: 6,
        opacity: 0.45,
        dashArray: '8 8',
      }).addTo(group);

      L.polyline(latLngs, {
        color: '#f5b82e',
        weight: 3.5,
        opacity: 0.95,
        dashArray: '8 8',
      }).addTo(group);
    }

    const totalDist = measurePolylineUnits(rulerPoints, map);
    const totalKm = map.distanceUnit === 'm' ? totalDist / 1000 : totalDist;
    const totalHours = totalKm / Math.max(0.25, rulerKmPerHour);

    latLngs.forEach((pt, idx) => {
      const circle = L.circleMarker(pt, {
        radius: idx === latLngs.length - 1 ? 6 : 4.5,
        color: '#170a14',
        weight: 2,
        fillColor: '#f5b82e',
        fillOpacity: 1,
      }).addTo(group);

      if (idx === latLngs.length - 1 && rulerPoints.length >= 2) {
        circle
          .bindTooltip(
            `<div class="skyfall-map-tooltip font-semibold">
              📏 ${formatDistance(totalDist, map.distanceUnit)} · ⏱ ${formatTravelDuration(totalHours)}
            </div>`,
            {
              permanent: true,
              direction: 'right',
              offset: [10, 0],
              className: 'skyfall-leaflet-tooltip',
            }
          )
          .openTooltip();
      }
    });
  }, [map, rulerPoints, rulerKmPerHour]);

  // 8. Focar suavemente em coordenadas (quando selecionado via busca ou lista)
  useEffect(() => {
    const leafletMap = leafletMapRef.current;
    if (!leafletMap || !focusRequest) return;

    const target = percentToLatLng(focusRequest.x, focusRequest.y, map);
    const currentZoom = leafletMap.getZoom();
    const targetZoom = Math.min(
      leafletMap.getMaxZoom(),
      Math.max(currentZoom, (focusRequest.zoomBoost ?? 0.5))
    );

    leafletMap.flyTo(target, targetZoom, {
      duration: 0.65,
      easeLinearity: 0.25,
    });
  }, [focusRequest, map]);

  const cursorClass =
    activeTool === 'ruler' ||
    activeTool === 'place-marker' ||
    activeTool === 'draw-route'
      ? 'cursor-crosshair'
      : activeTool === 'route'
        ? 'cursor-cell'
        : '';

  return (
    <div
      ref={containerRef}
      className={`w-full h-full skyfall-leaflet-stage ${cursorClass}`}
      aria-label={`Mapa interativo: ${map.name}`}
    />
  );
}
