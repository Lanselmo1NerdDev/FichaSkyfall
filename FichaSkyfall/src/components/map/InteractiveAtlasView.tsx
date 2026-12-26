import { useCallback, useEffect, useMemo, useState } from 'react';
import { ImagePlus, Loader2, Map as MapIcon } from 'lucide-react';
import type {
  CampaignMapBundle,
  CampaignScenarioId,
  MapLayerVisibility,
  MapMarker,
  MapRegionOverlay,
  MapRouteEdge,
  OfficialScenarioId,
  TravelSpeedOption,
} from '@/types';
import {
  OFFICIAL_MAPS,
  ROUTE_KIND_META,
  SKYFALL_TRAVEL_SPEEDS,
  computeMapRouteAlternatives,
  getScenarioRootMapId,
  resolveAtlasData,
  type RouteEndpoint,
} from '@/data/maps';
import type {
  DevMarkerDraft,
  DevRegionDraft,
  DevStudioTab,
  DraftRouteState,
} from './DevAtlasStudioPanel';
import {
  deleteCampaignMarker,
  deleteCampaignRegion,
  deleteCampaignRoute,
  fetchCampaignMapBundle,
  resetCampaignOfficialMarkersForMap,
  resetCampaignRegionsForMap,
  resetCampaignRoutesForMap,
  saveCampaignMarker,
  saveCampaignRegion,
  saveCampaignRoute,
} from '@/services';
import {
  InteractiveMapCanvas,
  type ActiveMapTool,
} from './InteractiveMapCanvas';
import { MapOverlays } from './MapOverlays';
import {
  MarkerEditorModal,
  type MarkerEditorFormValues,
} from './MarkerEditorModal';
import { CampaignMapManagerModal } from './CampaignMapManagerModal';

const DEFAULT_LAYERS: MapLayerVisibility = {
  regions: true,
  capitals: true,
  cities: true,
  landmarks: true,
  falls: true,
  dungeons: true,
  campaign: true,
  routes: false,
};

interface InteractiveAtlasViewProps {
  mode: 'atlas' | 'campaign';
  campaignId?: string;
  myRole?: 'master' | 'player';
  currentUserId?: string | null;
  worldScenario?: CampaignScenarioId;
  useOfficialMaps?: boolean;
  officialMapScenario?: OfficialScenarioId;
  initialMapId?: string;
  /** Altura CSS do container do mapa */
  heightClassName?: string;
}

export function InteractiveAtlasView({
  mode,
  campaignId,
  myRole = 'player',
  currentUserId = null,
  worldScenario = 'padrao',
  useOfficialMaps = true,
  officialMapScenario = 'padrao',
  initialMapId,
  heightClassName = 'h-[calc(100vh-4.25rem)]',
}: InteractiveAtlasViewProps) {
  const isMaster = mode === 'campaign' && myRole === 'master';
  const isDevAtlasStudio = import.meta.env.DEV && mode === 'atlas';
  const isCampaignMasterStudio =
    mode === 'campaign' && isMaster && Boolean(campaignId);
  const defaultRootMapId =
    initialMapId ??
    getScenarioRootMapId(worldScenario, {
      useOfficialMaps,
      officialMapScenario,
    });

  const [campaignBundle, setCampaignBundle] =
    useState<CampaignMapBundle | null>(null);
  const [loadingCampaign, setLoadingCampaign] = useState(
    mode === 'campaign' && Boolean(campaignId)
  );
  const [statusError, setStatusError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const [breadcrumbIds, setBreadcrumbIds] = useState<string[]>(
    defaultRootMapId ? [defaultRootMapId] : []
  );

  useEffect(() => {
    setBreadcrumbIds(defaultRootMapId ? [defaultRootMapId] : []);
  }, [defaultRootMapId]);
  const [layers, setLayers] = useState<MapLayerVisibility>(DEFAULT_LAYERS);
  const [activeTool, setActiveTool] = useState<ActiveMapTool>('none');
  const [selectedMarkerId, setSelectedMarkerId] = useState<string | null>(null);
  const [selectedRegionId, setSelectedRegionId] = useState<string | null>(null);
  const [focusRequest, setFocusRequest] = useState<{
    x: number;
    y: number;
    nonce: number;
    zoomBoost?: number;
  } | null>(null);

  // Régua
  const [rulerPoints, setRulerPoints] = useState<Array<[number, number]>>([]);

  // Rotas
  const [routeOrigin, setRouteOrigin] = useState<RouteEndpoint | null>(null);
  const [routeDestination, setRouteDestination] =
    useState<RouteEndpoint | null>(null);
  const [routePickSlot, setRoutePickSlot] = useState<
    'origin' | 'destination' | null
  >(null);
  const [travelSpeed, setTravelSpeed] = useState<TravelSpeedOption>(
    () => SKYFALL_TRAVEL_SPEEDS[3] ?? SKYFALL_TRAVEL_SPEEDS[0]!
  );
  const [difficultTerrain, setDifficultTerrain] = useState(false);
  const [allowAirships, setAllowAirships] = useState(false);
  const [allowPortals, setAllowPortals] = useState(false);
  const [selectedRouteIndex, setSelectedRouteIndex] = useState(0);

  // Modais de Edição (somente modo campanha)
  const [markerModalState, setMarkerModalState] = useState<{
    editingMarker: MapMarker | null;
    coords: { x: number; y: number };
  } | null>(null);
  const [savingMarker, setSavingMarker] = useState(false);

  const [mapManagerState, setMapManagerState] = useState<{
    initialTab: 'attach' | 'replace' | 'list';
    parentMarker: MapMarker | null;
  } | null>(null);

  // Estado do Editor Oficial do Atlas (somente modo Dev no localhost)
  const [devStudioTab, setDevStudioTab] = useState<DevStudioTab>('markers');

  const [devRoutesByMap, setDevRoutesByMap] = useState<
    Record<string, MapRouteEdge[]>
  >({});
  const [devDirtyRoutes, setDevDirtyRoutes] = useState<Record<string, boolean>>({});
  const [savingDevRoutes, setSavingDevRoutes] = useState(false);
  const [draftRoute, setDraftRoute] = useState<DraftRouteState>({
    fromMarkerId: '',
    toMarkerId: '',
    kind: 'road',
    name: '',
    hazard: '',
    speedMultiplier: 1.0,
    waypoints: [],
  });

  const [devMarkersByMap, setDevMarkersByMap] = useState<
    Record<string, MapMarker[]>
  >({});
  const [devDirtyMarkers, setDevDirtyMarkers] = useState<Record<string, boolean>>({});
  const [savingDevMarkers, setSavingDevMarkers] = useState(false);
  const [devMarkerDraft, setDevMarkerDraft] = useState<DevMarkerDraft | null>(null);

  const [devRegionsByMap, setDevRegionsByMap] = useState<
    Record<string, MapRegionOverlay[]>
  >({});
  const [devDirtyRegions, setDevDirtyRegions] = useState<Record<string, boolean>>({});
  const [savingDevRegions, setSavingDevRegions] = useState(false);
  const [devRegionDraft, setDevRegionDraft] = useState<DevRegionDraft | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => {
      setToast((curr) => (curr === msg ? null : curr));
    }, 3200);
  }, []);

  const loadCampaignBundle = useCallback(async () => {
    if (mode !== 'campaign' || !campaignId) return;
    setLoadingCampaign(true);
    setStatusError(null);
    try {
      const bundle = await fetchCampaignMapBundle(campaignId);
      setCampaignBundle(bundle);
    } catch (err) {
      setStatusError(
        err instanceof Error
          ? err.message
          : 'Não foi possível carregar os dados do mapa da campanha.'
      );
    } finally {
      setLoadingCampaign(false);
    }
  }, [mode, campaignId]);

  useEffect(() => {
    void loadCampaignBundle();
  }, [loadCampaignBundle]);

  const atlas = useMemo(
    () =>
      resolveAtlasData(
        mode === 'campaign' ? campaignBundle : null,
        isMaster,
        worldScenario,
        { useOfficialMaps, officialMapScenario }
      ),
    [
      mode,
      campaignBundle,
      isMaster,
      worldScenario,
      useOfficialMaps,
      officialMapScenario,
    ]
  );

  const hasAnyMap = atlas.maps.length > 0;
  const activeMapId = breadcrumbIds[breadcrumbIds.length - 1] ?? defaultRootMapId;
  const activeMap = useMemo(
    () =>
      atlas.maps.find((m) => m.id === activeMapId) ??
      atlas.maps[0] ??
      OFFICIAL_MAPS[0]!,
    [atlas.maps, activeMapId]
  );

  useEffect(() => {
    if (!hasAnyMap) return;
    if (!activeMapId || !atlas.maps.some((m) => m.id === activeMapId)) {
      const firstRoot = atlas.maps.find((m) => m.isRootAtlas) ?? atlas.maps[0];
      if (firstRoot) {
        setBreadcrumbIds([firstRoot.id]);
      }
    }
  }, [hasAnyMap, activeMapId, atlas.maps]);

  const breadcrumbMaps = useMemo(
    () =>
      breadcrumbIds
        .map((id) => atlas.maps.find((m) => m.id === id))
        .filter((m): m is NonNullable<typeof m> => Boolean(m)),
    [breadcrumbIds, atlas.maps]
  );

  const activeMapMarkers = useMemo(() => {
    const devOverride = devMarkersByMap[activeMap.id];
    if (import.meta.env.DEV && mode === 'atlas' && devOverride !== undefined) {
      return devOverride;
    }
    return atlas.markers.filter((m) => m.mapId === activeMap.id);
  }, [atlas.markers, activeMap.id, devMarkersByMap, mode]);

  const activeMapRegions = useMemo(() => {
    const devOverride = devRegionsByMap[activeMap.id];
    if (import.meta.env.DEV && mode === 'atlas' && devOverride !== undefined) {
      return devOverride;
    }
    return atlas.regions.filter((r) => r.mapId === activeMap.id);
  }, [atlas.regions, activeMap.id, devRegionsByMap, mode]);

  const activeMapRoutes = useMemo(() => {
    const devOverride = devRoutesByMap[activeMap.id];
    if (import.meta.env.DEV && mode === 'atlas' && devOverride !== undefined) {
      return devOverride;
    }
    return atlas.routes.filter((r) => r.mapId === activeMap.id);
  }, [atlas.routes, activeMap.id, devRoutesByMap, mode]);

  const draftRoutePoints = useMemo<Array<[number, number]>>(() => {
    if (activeTool !== 'draw-route' || devStudioTab !== 'routes') return [];
    const pts: Array<[number, number]> = [];
    const fromM = activeMapMarkers.find((m) => m.id === draftRoute.fromMarkerId);
    const toM = activeMapMarkers.find((m) => m.id === draftRoute.toMarkerId);
    if (fromM) pts.push([fromM.x, fromM.y]);
    for (const wp of draftRoute.waypoints) pts.push(wp);
    if (toM) pts.push([toM.x, toM.y]);
    return pts;
  }, [activeTool, devStudioTab, activeMapMarkers, draftRoute]);

  const selectedMarker = useMemo(
    () => activeMapMarkers.find((m) => m.id === selectedMarkerId) ?? null,
    [activeMapMarkers, selectedMarkerId]
  );

  const selectedRegion = useMemo(
    () => activeMapRegions.find((r) => r.id === selectedRegionId) ?? null,
    [activeMapRegions, selectedRegionId]
  );

  const routeAlternatives = useMemo(() => {
    if (!routeOrigin || !routeDestination) return [];
    return computeMapRouteAlternatives({
      map: activeMap,
      markers: activeMapMarkers,
      routes: activeMapRoutes,
      origin: routeOrigin,
      destination: routeDestination,
      speed: travelSpeed,
      difficultTerrain,
      allowAirships,
      allowPortals,
    });
  }, [
    activeMap,
    activeMapMarkers,
    activeMapRoutes,
    routeOrigin,
    routeDestination,
    travelSpeed,
    difficultTerrain,
    allowAirships,
    allowPortals,
  ]);

  useEffect(() => {
    setSelectedRouteIndex(0);
  }, [routeOrigin, routeDestination, allowAirships, allowPortals, activeMap.id]);

  const computedRoute =
    routeAlternatives[selectedRouteIndex] ?? routeAlternatives[0] ?? null;

  const resetTransientTools = useCallback(() => {
    setSelectedMarkerId(null);
    setSelectedRegionId(null);
    setFocusRequest(null);
    setRulerPoints([]);
    setRouteOrigin(null);
    setRouteDestination(null);
    setRoutePickSlot(null);
    setActiveTool('none');
  }, []);

  const handleNavigateToMap = useCallback(
    (targetMapId: string, resetBreadcrumb = false) => {
      resetTransientTools();
      setBreadcrumbIds((prev) => {
        if (resetBreadcrumb) return [targetMapId];
        const existingIdx = prev.indexOf(targetMapId);
        if (existingIdx >= 0) return prev.slice(0, existingIdx + 1);
        return [...prev, targetMapId];
      });
    },
    [resetTransientTools]
  );

  const handleNavigateBreadcrumb = useCallback(
    (idx: number) => {
      resetTransientTools();
      setBreadcrumbIds((prev) => prev.slice(0, idx + 1));
    },
    [resetTransientTools]
  );

  const handleToggleLayer = useCallback((key: keyof MapLayerVisibility) => {
    setLayers((prev) => ({ ...prev, [key]: !prev[key] }));
  }, []);

  const handleChangeTool = useCallback((tool: ActiveMapTool) => {
    setActiveTool(tool);
    if (tool !== 'ruler') {
      setRulerPoints([]);
    }
    if (tool !== 'route') {
      setRoutePickSlot(null);
    }
  }, []);

  const handleSelectMarker = useCallback(
    (marker: MapMarker) => {
      if (activeTool === 'draw-route') {
        if (devStudioTab === 'routes') {
          setDraftRoute((prev) => {
            if (!prev.fromMarkerId) {
              return { ...prev, fromMarkerId: marker.id };
            }
            if (marker.id === prev.fromMarkerId) return prev;
            return { ...prev, toMarkerId: marker.id };
          });
        } else if (devStudioTab === 'markers') {
          setDevMarkerDraft({
            editingId: marker.id,
            name: marker.name,
            category: marker.category,
            x: marker.x,
            y: marker.y,
            region: marker.region ?? '',
            summary: marker.summary ?? '',
            description: marker.description ?? '',
            tradeGoods: marker.tradeGoods ?? '',
            population: marker.population ?? '',
            tagsText: (marker.tags ?? []).join(', '),
            color: marker.color ?? '',
            linkedMapId: marker.linkedMapId ?? '',
            hiddenFromPlayers: Boolean(marker.hiddenFromPlayers),
            pickingPosition: false,
          });
        }
        return;
      }
      if (activeTool === 'route') {
        const ep: RouteEndpoint = {
          label: marker.name,
          markerId: marker.id,
          x: marker.x,
          y: marker.y,
        };
        if (routePickSlot === 'origin' || (!routePickSlot && !routeOrigin)) {
          setRouteOrigin(ep);
          setRoutePickSlot(routeDestination ? null : 'destination');
        } else {
          setRouteDestination(ep);
          setRoutePickSlot(null);
        }
        return;
      }
      if (activeTool === 'ruler') {
        setRulerPoints((prev) => [...prev, [marker.x, marker.y]]);
        return;
      }
      setSelectedRegionId(null);
      setSelectedMarkerId(marker.id);
    },
    [activeTool, devStudioTab, routePickSlot, routeOrigin, routeDestination]
  );

  const handleSelectMarkerFromList = useCallback((marker: MapMarker) => {
    setSelectedRegionId(null);
    setSelectedMarkerId(marker.id);
    setFocusRequest({ x: marker.x, y: marker.y, nonce: Date.now(), zoomBoost: 0.75 });
  }, []);

  const handleSelectRegion = useCallback(
    (region: MapRegionOverlay) => {
      if (activeTool === 'draw-route' && devStudioTab === 'regions') {
        setDevRegionDraft({
          editingId: region.id,
          name: region.name,
          color: region.color,
          capital: region.capital ?? '',
          summary: region.summary,
          tradeGoods: region.tradeGoods ?? '',
          population: region.population ?? '',
          linkedMapId: region.linkedMapId ?? '',
          points: [...region.points],
          drawingVertices: false,
        });
        return;
      }
      setSelectedMarkerId(null);
      setSelectedRegionId(region.id);
    },
    [activeTool, devStudioTab]
  );

  const handleSelectRegionFromList = useCallback((region: MapRegionOverlay) => {
    setSelectedMarkerId(null);
    setSelectedRegionId(region.id);
    if (region.points.length > 0) {
      const avgX =
        region.points.reduce((sum, [x]) => sum + x, 0) / region.points.length;
      const avgY =
        region.points.reduce((sum, [, y]) => sum + y, 0) / region.points.length;
      setFocusRequest({ x: avgX, y: avgY, nonce: Date.now(), zoomBoost: 0.25 });
    }
  }, []);

  const handleMapClick = useCallback(
    (coords: { x: number; y: number }) => {
      if (activeTool === 'draw-route') {
        if (devStudioTab === 'routes') {
          setDraftRoute((prev) => ({
            ...prev,
            waypoints: [...prev.waypoints, [coords.x, coords.y]],
          }));
        } else if (
          devStudioTab === 'markers' &&
          devMarkerDraft?.pickingPosition
        ) {
          setDevMarkerDraft((prev) =>
            prev
              ? { ...prev, x: coords.x, y: coords.y, pickingPosition: false }
              : null
          );
        } else if (
          devStudioTab === 'regions' &&
          devRegionDraft?.drawingVertices
        ) {
          setDevRegionDraft((prev) =>
            prev
              ? { ...prev, points: [...prev.points, [coords.x, coords.y]] }
              : null
          );
        }
        return;
      }
      if (activeTool === 'ruler') {
        setRulerPoints((prev) => [...prev, [coords.x, coords.y]]);
        return;
      }
      if (activeTool === 'route') {
        const ep: RouteEndpoint = {
          label: `Ponto (${coords.x.toFixed(0)}%, ${coords.y.toFixed(0)}%)`,
          x: coords.x,
          y: coords.y,
        };
        if (routePickSlot === 'origin' || (!routePickSlot && !routeOrigin)) {
          setRouteOrigin(ep);
          setRoutePickSlot(routeDestination ? null : 'destination');
        } else {
          setRouteDestination(ep);
          setRoutePickSlot(null);
        }
        return;
      }
      if (activeTool === 'place-marker' && mode === 'campaign') {
        setMarkerModalState({ editingMarker: null, coords });
        setActiveTool('none');
      }
    },
    [
      activeTool,
      devStudioTab,
      devMarkerDraft?.pickingPosition,
      devRegionDraft?.drawingVertices,
      mode,
      routePickSlot,
      routeOrigin,
      routeDestination,
    ]
  );

  const handleStartRouteToMarker = useCallback((marker: MapMarker) => {
    setActiveTool('route');
    setRouteDestination({
      label: marker.name,
      markerId: marker.id,
      x: marker.x,
      y: marker.y,
    });
    setRoutePickSlot('origin');
  }, []);

  // ==================== AÇÕES DE CAMPANHA ====================
  const handleSaveMarkerForm = async (values: MarkerEditorFormValues) => {
    if (!campaignId || !markerModalState) return;
    setSavingMarker(true);
    try {
      const editing = markerModalState.editingMarker;
      const saved = await saveCampaignMarker({
        id: editing?.campaignMarkerRecordId,
        campaignId,
        mapKey: activeMap.id,
        baseMarkerId: editing?.isOfficial ? editing.id : null,
        name: values.name,
        category: values.category,
        x: values.x,
        y: values.y,
        region: values.region || null,
        summary: values.summary || null,
        description: values.description || null,
        color: values.color,
        linkedMapKey: isMaster ? values.linkedMapId : null,
        hiddenFromPlayers: isMaster ? values.hiddenFromPlayers : false,
        deletedOverride: false,
      });

      await loadCampaignBundle();
      setMarkerModalState(null);
      setSelectedMarkerId(editing?.isOfficial ? editing.id : saved.id);
      showToast(editing ? 'Marcador atualizado!' : 'Marcador adicionado ao mapa!');
    } finally {
      setSavingMarker(false);
    }
  };

  const handleRestoreOfficialMarker = async () => {
    const editing = markerModalState?.editingMarker;
    if (!editing?.campaignMarkerRecordId) return;
    setSavingMarker(true);
    try {
      await deleteCampaignMarker(editing.campaignMarkerRecordId);
      await loadCampaignBundle();
      setMarkerModalState(null);
      showToast('Marcador restaurado para os dados oficiais.');
    } finally {
      setSavingMarker(false);
    }
  };

  const handleDeleteMarker = async (marker: MapMarker) => {
    if (!campaignId) return;
    if (marker.isOfficial) {
      if (!isMaster) return;
      if (
        !window.confirm(
          `Ocultar o local oficial "${marker.name}" para os jogadores desta campanha?`
        )
      ) {
        return;
      }
      await saveCampaignMarker({
        id: marker.campaignMarkerRecordId,
        campaignId,
        mapKey: activeMap.id,
        baseMarkerId: marker.id,
        name: marker.name,
        category: marker.category,
        x: marker.x,
        y: marker.y,
        hiddenFromPlayers: true,
        deletedOverride: true,
      });
      await loadCampaignBundle();
      showToast(`"${marker.name}" ocultado dos jogadores.`);
      return;
    }

    if (!marker.campaignMarkerRecordId) return;
    if (!isMaster && marker.createdByMaster) return;
    if (!window.confirm(`Excluir permanentemente o marcador "${marker.name}"?`)) {
      return;
    }
    await deleteCampaignMarker(marker.campaignMarkerRecordId);
    setSelectedMarkerId(null);
    await loadCampaignBundle();
    showToast(`Marcador "${marker.name}" removido.`);
  };

  // ==================== EDITOR DE ROTAS (DEV NO ATLAS OU MESTRE NA CAMPANHA) ====================
  const handleAddDevRouteFromDraft = useCallback(async () => {
    if (
      !draftRoute.fromMarkerId ||
      !draftRoute.toMarkerId ||
      draftRoute.fromMarkerId === draftRoute.toMarkerId
    ) {
      return;
    }
    const fromM = activeMapMarkers.find((m) => m.id === draftRoute.fromMarkerId);
    const toM = activeMapMarkers.find((m) => m.id === draftRoute.toMarkerId);
    const autoName =
      draftRoute.name.trim() ||
      `${ROUTE_KIND_META[draftRoute.kind].label} (${fromM?.name ?? 'Origem'} – ${toM?.name ?? 'Destino'})`;

    if (isCampaignMasterStudio && campaignId) {
      setSavingDevRoutes(true);
      setStatusError(null);
      try {
        await saveCampaignRoute({
          campaignId,
          mapKey: activeMap.id,
          name: autoName,
          fromMarkerId: draftRoute.fromMarkerId,
          toMarkerId: draftRoute.toMarkerId,
          kind: draftRoute.kind,
          waypoints: draftRoute.waypoints,
          hazard: draftRoute.hazard.trim() || null,
          speedMultiplier: draftRoute.speedMultiplier,
        });
        await loadCampaignBundle();
        setDraftRoute((prev) => ({
          ...prev,
          fromMarkerId: draftRoute.toMarkerId,
          toMarkerId: '',
          name: '',
          hazard: '',
          waypoints: [],
        }));
        showToast(`Rota "${autoName}" salva na campanha!`);
      } catch (err) {
        setStatusError(
          err instanceof Error ? err.message : 'Erro ao salvar rota na campanha.'
        );
      } finally {
        setSavingDevRoutes(false);
      }
      return;
    }

    const newEdge: MapRouteEdge = {
      id: `traced-${activeMap.id}-${Date.now()}`,
      mapId: activeMap.id,
      name: autoName,
      fromMarkerId: draftRoute.fromMarkerId,
      toMarkerId: draftRoute.toMarkerId,
      kind: draftRoute.kind,
      ...(draftRoute.waypoints.length > 0 ? { waypoints: draftRoute.waypoints } : {}),
      ...(draftRoute.hazard.trim() ? { hazard: draftRoute.hazard.trim() } : {}),
      speedMultiplier: draftRoute.speedMultiplier,
    };

    setDevRoutesByMap((prev) => ({
      ...prev,
      [activeMap.id]: [...activeMapRoutes, newEdge],
    }));
    setDevDirtyRoutes((prev) => ({ ...prev, [activeMap.id]: true }));
    setDraftRoute((prev) => ({
      ...prev,
      fromMarkerId: draftRoute.toMarkerId,
      toMarkerId: '',
      name: '',
      hazard: '',
      waypoints: [],
    }));
    showToast(`Rota "${autoName}" adicionada!`);
  }, [
    activeMap.id,
    activeMapMarkers,
    activeMapRoutes,
    campaignId,
    draftRoute,
    isCampaignMasterStudio,
    loadCampaignBundle,
    showToast,
  ]);

  const handleDeleteDevRoute = useCallback(
    async (routeId: string) => {
      if (isCampaignMasterStudio && campaignId) {
        const target = activeMapRoutes.find((r) => r.id === routeId);
        if (!target) return;
        setSavingDevRoutes(true);
        setStatusError(null);
        try {
          if (target.isOfficial) {
            await saveCampaignRoute({
              id: target.campaignRouteRecordId,
              campaignId,
              mapKey: activeMap.id,
              baseRouteId: target.id,
              name: target.name,
              fromMarkerId: target.fromMarkerId,
              toMarkerId: target.toMarkerId,
              kind: target.kind,
              waypoints: target.waypoints ?? [],
              hazard: target.hazard ?? null,
              speedMultiplier: target.speedMultiplier ?? 1,
              deletedOverride: true,
            });
          } else if (target.campaignRouteRecordId) {
            await deleteCampaignRoute(target.campaignRouteRecordId);
          }
          await loadCampaignBundle();
          showToast(`Rota "${target.name}" removida da campanha.`);
        } catch (err) {
          setStatusError(
            err instanceof Error ? err.message : 'Erro ao remover rota.'
          );
        } finally {
          setSavingDevRoutes(false);
        }
        return;
      }

      setDevRoutesByMap((prev) => ({
        ...prev,
        [activeMap.id]: activeMapRoutes.filter((r) => r.id !== routeId),
      }));
      setDevDirtyRoutes((prev) => ({ ...prev, [activeMap.id]: true }));
    },
    [
      activeMap.id,
      activeMapRoutes,
      campaignId,
      isCampaignMasterStudio,
      loadCampaignBundle,
      showToast,
    ]
  );

  const handleClearAllDevRoutes = useCallback(async () => {
    if (
      !window.confirm(
        `Remover todas as ${activeMapRoutes.length} rotas atuais de "${activeMap.name}" para começar a desenhar do zero?`
      )
    ) {
      return;
    }

    if (isCampaignMasterStudio && campaignId) {
      setSavingDevRoutes(true);
      setStatusError(null);
      try {
        await Promise.all(
          activeMapRoutes.map((rt) =>
            rt.isOfficial
              ? saveCampaignRoute({
                  id: rt.campaignRouteRecordId,
                  campaignId,
                  mapKey: activeMap.id,
                  baseRouteId: rt.id,
                  name: rt.name,
                  fromMarkerId: rt.fromMarkerId,
                  toMarkerId: rt.toMarkerId,
                  kind: rt.kind,
                  waypoints: rt.waypoints ?? [],
                  hazard: rt.hazard ?? null,
                  speedMultiplier: rt.speedMultiplier ?? 1,
                  deletedOverride: true,
                })
              : rt.campaignRouteRecordId
                ? deleteCampaignRoute(rt.campaignRouteRecordId)
                : Promise.resolve()
          )
        );
        await loadCampaignBundle();
        showToast('Todas as rotas deste mapa foram removidas na campanha.');
      } catch (err) {
        setStatusError(
          err instanceof Error ? err.message : 'Erro ao limpar rotas da campanha.'
        );
      } finally {
        setSavingDevRoutes(false);
      }
      return;
    }

    setDevRoutesByMap((prev) => ({ ...prev, [activeMap.id]: [] }));
    setDevDirtyRoutes((prev) => ({ ...prev, [activeMap.id]: true }));
  }, [
    activeMap.id,
    activeMap.name,
    activeMapRoutes,
    campaignId,
    isCampaignMasterStudio,
    loadCampaignBundle,
    showToast,
  ]);

  const handleSaveDevRoutesToProject = useCallback(async () => {
    if (!isDevAtlasStudio) return;
    setSavingDevRoutes(true);
    try {
      const res = await fetch('/__dev/save-atlas-routes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mapId: activeMap.id,
          routes: activeMapRoutes,
        }),
      });
      if (!res.ok) {
        const text = await res.text();
        throw new Error(text || `HTTP ${res.status}`);
      }
      setDevDirtyRoutes((prev) => ({ ...prev, [activeMap.id]: false }));
      showToast(
        `${activeMapRoutes.length} rota(s) salvas como padrão no Atlas!`
      );
    } catch (err) {
      setStatusError(
        err instanceof Error
          ? `Falha ao salvar rotas no projeto: ${err.message}`
          : 'Falha ao salvar rotas no projeto.'
      );
    } finally {
      setSavingDevRoutes(false);
    }
  }, [activeMap.id, activeMapRoutes, isDevAtlasStudio, showToast]);

  const handleResetDevRoutesToBuiltin = useCallback(async () => {
    if (
      !window.confirm(
        isCampaignMasterStudio
          ? `Restaurar as rotas padrão do Atlas para "${activeMap.name}" nesta campanha?`
          : `Restaurar as rotas embutidas originais de "${activeMap.name}"?`
      )
    ) {
      return;
    }
    setSavingDevRoutes(true);
    setStatusError(null);
    try {
      if (isCampaignMasterStudio && campaignId) {
        await resetCampaignRoutesForMap(campaignId, activeMap.id);
        await loadCampaignBundle();
        showToast('Rotas restauradas para o padrão mais recente do Atlas.');
        return;
      }

      await fetch('/__dev/save-atlas-routes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mapId: activeMap.id, routes: null }),
      });
      setDevRoutesByMap((prev) => {
        const next = { ...prev };
        delete next[activeMap.id];
        return next;
      });
      setDevDirtyRoutes((prev) => ({ ...prev, [activeMap.id]: false }));
      showToast('Rotas originais restauradas.');
    } catch (err) {
      setStatusError(
        err instanceof Error ? err.message : 'Erro ao restaurar rotas.'
      );
    } finally {
      setSavingDevRoutes(false);
    }
  }, [
    activeMap.id,
    activeMap.name,
    campaignId,
    isCampaignMasterStudio,
    loadCampaignBundle,
    showToast,
  ]);

  // ==================== EDITOR DE MARCADORES (DEV NO ATLAS OU MESTRE NA CAMPANHA) ====================
  const handleStartNewDevMarker = useCallback(() => {
    setDevMarkerDraft({
      editingId: null,
      name: '',
      category: 'landmark',
      x: 50,
      y: 50,
      region: '',
      summary: '',
      description: '',
      tradeGoods: '',
      population: '',
      tagsText: '',
      color: '',
      linkedMapId: '',
      hiddenFromPlayers: false,
      pickingPosition: true,
    });
  }, []);

  const handleStartEditDevMarker = useCallback((mk: MapMarker) => {
    setDevMarkerDraft({
      editingId: mk.id,
      name: mk.name,
      category: mk.category,
      x: mk.x,
      y: mk.y,
      region: mk.region ?? '',
      summary: mk.summary ?? '',
      description: mk.description ?? '',
      tradeGoods: mk.tradeGoods ?? '',
      population: mk.population ?? '',
      tagsText: (mk.tags ?? []).join(', '),
      color: mk.color ?? '',
      linkedMapId: mk.linkedMapId ?? '',
      hiddenFromPlayers: Boolean(mk.hiddenFromPlayers),
      pickingPosition: false,
    });
    setFocusRequest({ x: mk.x, y: mk.y, nonce: Date.now(), zoomBoost: 0.75 });
  }, []);

  const handleCommitDevMarker = useCallback(async () => {
    if (!devMarkerDraft || !devMarkerDraft.name.trim()) return;

    const existing = devMarkerDraft.editingId
      ? activeMapMarkers.find((m) => m.id === devMarkerDraft.editingId)
      : undefined;

    if (isCampaignMasterStudio && campaignId) {
      setSavingDevMarkers(true);
      setStatusError(null);
      try {
        await saveCampaignMarker({
          id: existing?.campaignMarkerRecordId,
          campaignId,
          mapKey: activeMap.id,
          baseMarkerId: existing?.isOfficial ? existing.id : null,
          name: devMarkerDraft.name.trim(),
          category: devMarkerDraft.category,
          x: Number(devMarkerDraft.x.toFixed(2)),
          y: Number(devMarkerDraft.y.toFixed(2)),
          region: devMarkerDraft.region.trim() || null,
          summary: devMarkerDraft.summary.trim() || null,
          description: devMarkerDraft.description.trim() || null,
          color: devMarkerDraft.color || null,
          linkedMapKey: devMarkerDraft.linkedMapId || null,
          hiddenFromPlayers: Boolean(devMarkerDraft.hiddenFromPlayers),
          deletedOverride: false,
        });
        await loadCampaignBundle();
        setDevMarkerDraft(null);
        showToast(
          existing
            ? `Marcador "${devMarkerDraft.name.trim()}" salvo na campanha!`
            : `Marcador "${devMarkerDraft.name.trim()}" adicionado à campanha!`
        );
      } catch (err) {
        setStatusError(
          err instanceof Error
            ? err.message
            : 'Erro ao salvar marcador na campanha.'
        );
      } finally {
        setSavingDevMarkers(false);
      }
      return;
    }

    const tags = devMarkerDraft.tagsText
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    const nextMarker: MapMarker = {
      ...(existing ?? {}),
      id:
        devMarkerDraft.editingId ??
        `${activeMap.id}-mk-${Date.now().toString(36)}`,
      mapId: activeMap.id,
      name: devMarkerDraft.name.trim(),
      category: devMarkerDraft.category,
      x: Number(devMarkerDraft.x.toFixed(2)),
      y: Number(devMarkerDraft.y.toFixed(2)),
      ...(devMarkerDraft.region.trim()
        ? { region: devMarkerDraft.region.trim() }
        : { region: undefined }),
      ...(devMarkerDraft.summary.trim()
        ? { summary: devMarkerDraft.summary.trim() }
        : { summary: undefined }),
      ...(devMarkerDraft.description.trim()
        ? { description: devMarkerDraft.description.trim() }
        : { description: undefined }),
      ...(devMarkerDraft.tradeGoods.trim()
        ? { tradeGoods: devMarkerDraft.tradeGoods.trim() }
        : { tradeGoods: undefined }),
      ...(devMarkerDraft.population.trim()
        ? { population: devMarkerDraft.population.trim() }
        : { population: undefined }),
      ...(tags.length > 0 ? { tags } : { tags: undefined }),
      ...(devMarkerDraft.color ? { color: devMarkerDraft.color } : { color: undefined }),
      linkedMapId: devMarkerDraft.linkedMapId || null,
      isOfficial: true,
    };

    const nextList = devMarkerDraft.editingId
      ? activeMapMarkers.map((m) =>
          m.id === devMarkerDraft.editingId ? nextMarker : m
        )
      : [...activeMapMarkers, nextMarker];

    setDevMarkersByMap((prev) => ({ ...prev, [activeMap.id]: nextList }));
    setDevDirtyMarkers((prev) => ({ ...prev, [activeMap.id]: true }));
    setDevMarkerDraft(null);
    showToast(
      devMarkerDraft.editingId
        ? `Marcador "${nextMarker.name}" atualizado!`
        : `Marcador "${nextMarker.name}" adicionado!`
    );
  }, [
    activeMap.id,
    activeMapMarkers,
    campaignId,
    devMarkerDraft,
    isCampaignMasterStudio,
    loadCampaignBundle,
    showToast,
  ]);

  const handleDeleteDevMarker = useCallback(
    async (markerId: string) => {
      const target = activeMapMarkers.find((m) => m.id === markerId);
      if (!target) return;

      if (isCampaignMasterStudio && campaignId) {
        setSavingDevMarkers(true);
        setStatusError(null);
        try {
          if (target.isOfficial) {
            if (
              !window.confirm(
                `Ocultar o local oficial "${target.name}" para os jogadores desta campanha?`
              )
            ) {
              return;
            }
            await saveCampaignMarker({
              id: target.campaignMarkerRecordId,
              campaignId,
              mapKey: activeMap.id,
              baseMarkerId: target.id,
              name: target.name,
              category: target.category,
              x: target.x,
              y: target.y,
              hiddenFromPlayers: true,
              deletedOverride: true,
            });
            await loadCampaignBundle();
            showToast(`"${target.name}" ocultado dos jogadores.`);
          } else if (target.campaignMarkerRecordId) {
            if (
              !window.confirm(
                `Excluir permanentemente o marcador "${target.name}"?`
              )
            ) {
              return;
            }
            await deleteCampaignMarker(target.campaignMarkerRecordId);
            await loadCampaignBundle();
            showToast(`Marcador "${target.name}" removido.`);
          }
          if (devMarkerDraft?.editingId === markerId) setDevMarkerDraft(null);
        } catch (err) {
          setStatusError(
            err instanceof Error ? err.message : 'Erro ao remover marcador.'
          );
        } finally {
          setSavingDevMarkers(false);
        }
        return;
      }

      if (!window.confirm(`Remover o marcador "${target.name}" deste mapa?`)) {
        return;
      }
      setDevMarkersByMap((prev) => ({
        ...prev,
        [activeMap.id]: activeMapMarkers.filter((m) => m.id !== markerId),
      }));
      setDevDirtyMarkers((prev) => ({ ...prev, [activeMap.id]: true }));
      if (devMarkerDraft?.editingId === markerId) setDevMarkerDraft(null);
    },
    [
      activeMap.id,
      activeMapMarkers,
      campaignId,
      devMarkerDraft?.editingId,
      isCampaignMasterStudio,
      loadCampaignBundle,
      showToast,
    ]
  );

  const handleSaveDevMarkersToProject = useCallback(async () => {
    if (!isDevAtlasStudio) return;
    setSavingDevMarkers(true);
    try {
      const res = await fetch('/__dev/save-atlas-markers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mapId: activeMap.id,
          markers: activeMapMarkers,
        }),
      });
      if (!res.ok) throw new Error((await res.text()) || `HTTP ${res.status}`);
      setDevDirtyMarkers((prev) => ({ ...prev, [activeMap.id]: false }));
      showToast(`${activeMapMarkers.length} marcador(es) salvos no Atlas!`);
    } catch (err) {
      setStatusError(
        err instanceof Error
          ? `Falha ao salvar marcadores: ${err.message}`
          : 'Falha ao salvar marcadores.'
      );
    } finally {
      setSavingDevMarkers(false);
    }
  }, [activeMap.id, activeMapMarkers, isDevAtlasStudio, showToast]);

  const handleResetDevMarkersToBuiltin = useCallback(async () => {
    if (
      !window.confirm(
        isCampaignMasterStudio
          ? `Restaurar os marcadores oficiais do Atlas em "${activeMap.name}"? (Marcadores criados por jogadores serão mantidos.)`
          : `Restaurar os marcadores embutidos originais de "${activeMap.name}"?`
      )
    ) {
      return;
    }
    setSavingDevMarkers(true);
    setStatusError(null);
    try {
      if (isCampaignMasterStudio && campaignId) {
        await resetCampaignOfficialMarkersForMap(campaignId, activeMap.id);
        await loadCampaignBundle();
        setDevMarkerDraft(null);
        showToast('Marcadores oficiais restaurados para o Atlas mais recente.');
        return;
      }

      await fetch('/__dev/save-atlas-markers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mapId: activeMap.id, markers: null }),
      });
      setDevMarkersByMap((prev) => {
        const next = { ...prev };
        delete next[activeMap.id];
        return next;
      });
      setDevDirtyMarkers((prev) => ({ ...prev, [activeMap.id]: false }));
      setDevMarkerDraft(null);
      showToast('Marcadores originais restaurados.');
    } catch (err) {
      setStatusError(
        err instanceof Error ? err.message : 'Erro ao restaurar marcadores.'
      );
    } finally {
      setSavingDevMarkers(false);
    }
  }, [
    activeMap.id,
    activeMap.name,
    campaignId,
    isCampaignMasterStudio,
    loadCampaignBundle,
    showToast,
  ]);

  // ==================== EDITOR DE REGIÕES OFICIAIS (MODO DEV) ====================
  const handleStartNewDevRegion = useCallback(() => {
    setDevRegionDraft({
      editingId: null,
      name: '',
      color: '#7a9a36',
      capital: '',
      summary: '',
      tradeGoods: '',
      population: '',
      linkedMapId: '',
      points: [],
      drawingVertices: true,
    });
  }, []);

  const handleStartEditDevRegion = useCallback((rg: MapRegionOverlay) => {
    setDevRegionDraft({
      editingId: rg.id,
      name: rg.name,
      color: rg.color,
      capital: rg.capital ?? '',
      summary: rg.summary,
      tradeGoods: rg.tradeGoods ?? '',
      population: rg.population ?? '',
      linkedMapId: rg.linkedMapId ?? '',
      points: [...rg.points],
      drawingVertices: false,
    });
  }, []);

  const handleMoveDraftRegionVertex = useCallback(
    (index: number, coords: { x: number; y: number }) => {
      setDevRegionDraft((prev) => {
        if (!prev || index < 0 || index >= prev.points.length) return prev;
        const nextPoints = [...prev.points];
        nextPoints[index] = [coords.x, coords.y];
        return { ...prev, points: nextPoints };
      });
    },
    []
  );

  const handleDeleteDraftRegionVertex = useCallback((index: number) => {
    setDevRegionDraft((prev) => {
      if (!prev || index < 0 || index >= prev.points.length) return prev;
      return {
        ...prev,
        points: prev.points.filter((_, i) => i !== index),
      };
    });
  }, []);

  const handleInsertDraftRegionVertex = useCallback(
    (afterIndex: number, coords: { x: number; y: number }) => {
      setDevRegionDraft((prev) => {
        if (!prev || afterIndex < 0 || afterIndex >= prev.points.length) {
          return prev;
        }
        const nextPoints = [...prev.points];
        nextPoints.splice(afterIndex + 1, 0, [coords.x, coords.y]);
        return { ...prev, points: nextPoints };
      });
    },
    []
  );

  const handleCommitDevRegion = useCallback(async () => {
    if (
      !devRegionDraft ||
      !devRegionDraft.name.trim() ||
      devRegionDraft.points.length < 3
    ) {
      return;
    }

    const existing = devRegionDraft.editingId
      ? activeMapRegions.find((r) => r.id === devRegionDraft.editingId)
      : undefined;

    if (isCampaignMasterStudio && campaignId) {
      setSavingDevRegions(true);
      setStatusError(null);
      try {
        await saveCampaignRegion({
          id: existing?.campaignRegionRecordId,
          campaignId,
          mapKey: activeMap.id,
          baseRegionId: existing?.isOfficial ? existing.id : null,
          name: devRegionDraft.name.trim(),
          color: devRegionDraft.color,
          capital: devRegionDraft.capital.trim() || null,
          tradeGoods: devRegionDraft.tradeGoods.trim() || null,
          population: devRegionDraft.population.trim() || null,
          summary: devRegionDraft.summary.trim() || devRegionDraft.name.trim(),
          linkedMapKey: devRegionDraft.linkedMapId || null,
          points: devRegionDraft.points,
          deletedOverride: false,
        });
        await loadCampaignBundle();
        setDevRegionDraft(null);
        showToast(
          existing
            ? `Região "${devRegionDraft.name.trim()}" salva na campanha!`
            : `Região "${devRegionDraft.name.trim()}" criada na campanha!`
        );
      } catch (err) {
        setStatusError(
          err instanceof Error
            ? err.message
            : 'Erro ao salvar região na campanha.'
        );
      } finally {
        setSavingDevRegions(false);
      }
      return;
    }

    const nextRegion: MapRegionOverlay = {
      id:
        devRegionDraft.editingId ??
        `${activeMap.id}-reg-${Date.now().toString(36)}`,
      mapId: activeMap.id,
      name: devRegionDraft.name.trim(),
      color: devRegionDraft.color,
      ...(devRegionDraft.capital.trim()
        ? { capital: devRegionDraft.capital.trim() }
        : {}),
      ...(devRegionDraft.tradeGoods.trim()
        ? { tradeGoods: devRegionDraft.tradeGoods.trim() }
        : {}),
      ...(devRegionDraft.population.trim()
        ? { population: devRegionDraft.population.trim() }
        : {}),
      summary: devRegionDraft.summary.trim() || devRegionDraft.name.trim(),
      linkedMapId: devRegionDraft.linkedMapId || null,
      points: devRegionDraft.points,
    };

    const nextList = devRegionDraft.editingId
      ? activeMapRegions.map((r) =>
          r.id === devRegionDraft.editingId ? nextRegion : r
        )
      : [...activeMapRegions, nextRegion];

    setDevRegionsByMap((prev) => ({ ...prev, [activeMap.id]: nextList }));
    setDevDirtyRegions((prev) => ({ ...prev, [activeMap.id]: true }));
    setDevRegionDraft(null);
    showToast(
      devRegionDraft.editingId
        ? `Região "${nextRegion.name}" atualizada!`
        : `Região "${nextRegion.name}" criada!`
    );
  }, [
    activeMap.id,
    activeMapRegions,
    campaignId,
    devRegionDraft,
    isCampaignMasterStudio,
    loadCampaignBundle,
    showToast,
  ]);

  const handleDeleteDevRegion = useCallback(
    async (regionId: string) => {
      const target = activeMapRegions.find((r) => r.id === regionId);
      if (!target) return;
      if (!window.confirm(`Remover a região "${target.name}" deste mapa?`)) {
        return;
      }

      if (isCampaignMasterStudio && campaignId) {
        setSavingDevRegions(true);
        setStatusError(null);
        try {
          if (target.isOfficial) {
            await saveCampaignRegion({
              id: target.campaignRegionRecordId,
              campaignId,
              mapKey: activeMap.id,
              baseRegionId: target.id,
              name: target.name,
              color: target.color,
              points: target.points,
              deletedOverride: true,
            });
          } else if (target.campaignRegionRecordId) {
            await deleteCampaignRegion(target.campaignRegionRecordId);
          }
          await loadCampaignBundle();
          if (devRegionDraft?.editingId === regionId) setDevRegionDraft(null);
          showToast(`Região "${target.name}" removida da campanha.`);
        } catch (err) {
          setStatusError(
            err instanceof Error ? err.message : 'Erro ao remover região.'
          );
        } finally {
          setSavingDevRegions(false);
        }
        return;
      }

      setDevRegionsByMap((prev) => ({
        ...prev,
        [activeMap.id]: activeMapRegions.filter((r) => r.id !== regionId),
      }));
      setDevDirtyRegions((prev) => ({ ...prev, [activeMap.id]: true }));
      if (devRegionDraft?.editingId === regionId) setDevRegionDraft(null);
    },
    [
      activeMap.id,
      activeMapRegions,
      campaignId,
      devRegionDraft?.editingId,
      isCampaignMasterStudio,
      loadCampaignBundle,
      showToast,
    ]
  );

  const handleSaveDevRegionsToProject = useCallback(async () => {
    if (!isDevAtlasStudio) return;
    setSavingDevRegions(true);
    try {
      const res = await fetch('/__dev/save-atlas-regions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mapId: activeMap.id,
          regions: activeMapRegions,
        }),
      });
      if (!res.ok) throw new Error((await res.text()) || `HTTP ${res.status}`);
      setDevDirtyRegions((prev) => ({ ...prev, [activeMap.id]: false }));
      showToast(`${activeMapRegions.length} região(ões) salvas no Atlas!`);
    } catch (err) {
      setStatusError(
        err instanceof Error
          ? `Falha ao salvar regiões: ${err.message}`
          : 'Falha ao salvar regiões.'
      );
    } finally {
      setSavingDevRegions(false);
    }
  }, [activeMap.id, activeMapRegions, isDevAtlasStudio, showToast]);

  const handleResetDevRegionsToBuiltin = useCallback(async () => {
    if (
      !window.confirm(
        isCampaignMasterStudio
          ? `Restaurar as regiões padrão do Atlas em "${activeMap.name}" nesta campanha?`
          : `Restaurar as regiões embutidas originais de "${activeMap.name}"?`
      )
    ) {
      return;
    }
    setSavingDevRegions(true);
    setStatusError(null);
    try {
      if (isCampaignMasterStudio && campaignId) {
        await resetCampaignRegionsForMap(campaignId, activeMap.id);
        await loadCampaignBundle();
        setDevRegionDraft(null);
        showToast('Regiões restauradas para o padrão mais recente do Atlas.');
        return;
      }

      await fetch('/__dev/save-atlas-regions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mapId: activeMap.id, regions: null }),
      });
      setDevRegionsByMap((prev) => {
        const next = { ...prev };
        delete next[activeMap.id];
        return next;
      });
      setDevDirtyRegions((prev) => ({ ...prev, [activeMap.id]: false }));
      setDevRegionDraft(null);
      showToast('Regiões originais restauradas.');
    } catch (err) {
      setStatusError(
        err instanceof Error ? err.message : 'Erro ao restaurar regiões.'
      );
    } finally {
      setSavingDevRegions(false);
    }
  }, [
    activeMap.id,
    activeMap.name,
    campaignId,
    isCampaignMasterStudio,
    loadCampaignBundle,
    showToast,
  ]);

  return (
    <div
      className={`relative w-full ${heightClassName} overflow-hidden rounded-xl border border-border bg-[#0e1522] shadow-lg`}
    >
      {!hasAnyMap ? (
        <div className="h-full w-full flex flex-col items-center justify-center p-6 text-center bg-surface/95">
          {loadingCampaign ? (
            <div className="flex items-center gap-2 text-sm text-muted">
              <Loader2 className="w-4 h-4 animate-spin text-primary dark:text-accent" />
              Carregando mapas da campanha...
            </div>
          ) : (
            <div className="max-w-md space-y-4">
              <div className="w-14 h-14 rounded-2xl bg-primary/15 border border-primary/40 mx-auto flex items-center justify-center text-primary dark:text-accent">
                <MapIcon className="w-7 h-7" />
              </div>
              <div className="space-y-1.5">
                <h3 className="font-display text-lg font-bold text-foreground">
                  {isMaster
                    ? 'Configure o mapa do seu Cenário Próprio'
                    : 'Nenhum mapa configurado ainda'}
                </h3>
                <p className="text-xs text-muted leading-relaxed">
                  {isMaster
                    ? 'Esta campanha utiliza mapas próprios no lugar dos mapas padrão de Opath. Envie a imagem do seu continente, região ou cidade para começar a adicionar marcadores, regiões e rotas.'
                    : 'O Mestre optou por usar um mapa próprio neste cenário e ainda não enviou o mapa principal da campanha.'}
                </p>
              </div>
              {isMaster && campaignId && (
                <button
                  type="button"
                  onClick={() =>
                    setMapManagerState({
                      initialTab: 'attach',
                      parentMarker: null,
                    })
                  }
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-primary hover:bg-primary/90 text-primary-foreground text-xs font-bold shadow cursor-pointer"
                >
                  <ImagePlus className="w-4 h-4" />
                  Configurar Mapa Principal
                </button>
              )}
            </div>
          )}
        </div>
      ) : (
        <>
          <InteractiveMapCanvas
            map={activeMap}
            markers={activeMapMarkers}
            regions={activeMapRegions}
            routes={activeMapRoutes}
            layers={layers}
            selectedMarkerId={selectedMarkerId}
            selectedRegionId={selectedRegionId}
            activeTool={activeTool}
            rulerPoints={rulerPoints}
            rulerKmPerHour={
              travelSpeed.kmPerHour * (difficultTerrain ? 0.5 : 1)
            }
            draftRoutePoints={draftRoutePoints}
            draftMarkerCoord={
              activeTool === 'draw-route' &&
              devStudioTab === 'markers' &&
              devMarkerDraft
                ? {
                    x: devMarkerDraft.x,
                    y: devMarkerDraft.y,
                    color: devMarkerDraft.color || undefined,
                  }
                : null
            }
            draftRegionPoints={
              activeTool === 'draw-route' &&
              devStudioTab === 'regions' &&
              devRegionDraft
                ? devRegionDraft.points
                : undefined
            }
            draftRegionColor={devRegionDraft?.color}
            onMoveDraftRegionVertex={handleMoveDraftRegionVertex}
            onDeleteDraftRegionVertex={handleDeleteDraftRegionVertex}
            onInsertDraftRegionVertex={handleInsertDraftRegionVertex}
            computedRoute={computedRoute}
            alternativeRoutes={routeAlternatives}
            selectedRouteIndex={selectedRouteIndex}
            onSelectAlternativeRoute={setSelectedRouteIndex}
            routeOrigin={routeOrigin}
            routeDestination={routeDestination}
            focusRequest={focusRequest}
            onSelectMarker={handleSelectMarker}
            onSelectRegion={handleSelectRegion}
            onMapClick={handleMapClick}
          />

          <MapOverlays
            mode={mode}
            isMaster={isMaster}
            currentUserId={currentUserId}
            activeMap={activeMap}
            allMaps={atlas.maps}
            breadcrumbMaps={breadcrumbMaps}
            activeMapMarkers={activeMapMarkers}
            activeMapRegions={activeMapRegions}
            layers={layers}
            onToggleLayer={handleToggleLayer}
            activeTool={activeTool}
            onChangeTool={handleChangeTool}
            selectedMarker={selectedMarker}
            selectedRegion={selectedRegion}
            onClearSelection={() => {
              setSelectedMarkerId(null);
              setSelectedRegionId(null);
            }}
            onSelectMarkerFromList={handleSelectMarkerFromList}
            onSelectRegionFromList={handleSelectRegionFromList}
            onNavigateToMap={handleNavigateToMap}
            onNavigateBreadcrumb={handleNavigateBreadcrumb}
            rulerPoints={rulerPoints}
            onUndoRulerPoint={() => setRulerPoints((prev) => prev.slice(0, -1))}
            onClearRuler={() => setRulerPoints([])}
            routeOrigin={routeOrigin}
            routeDestination={routeDestination}
            routePickSlot={routePickSlot}
            onSetRoutePickSlot={setRoutePickSlot}
            onSetRouteOrigin={setRouteOrigin}
            onSetRouteDestination={setRouteDestination}
            onSwapRouteEndpoints={() => {
              setRouteOrigin(routeDestination);
              setRouteDestination(routeOrigin);
            }}
            onStartRouteToMarker={handleStartRouteToMarker}
            travelSpeed={travelSpeed}
            onChangeTravelSpeed={setTravelSpeed}
            difficultTerrain={difficultTerrain}
            onToggleDifficultTerrain={() => setDifficultTerrain((v) => !v)}
            allowAirships={allowAirships}
            onToggleAllowAirships={() => setAllowAirships((v) => !v)}
            allowPortals={allowPortals}
            onToggleAllowPortals={() => setAllowPortals((v) => !v)}
            computedRoute={computedRoute}
            routeAlternatives={routeAlternatives}
            selectedRouteIndex={selectedRouteIndex}
            onSelectRouteIndex={setSelectedRouteIndex}
            onEditMarker={(marker) =>
              setMarkerModalState({
                editingMarker: marker,
                coords: { x: marker.x, y: marker.y },
              })
            }
            onDeleteMarker={(marker) => void handleDeleteMarker(marker)}
            onAttachSubmapToMarker={(marker) =>
              setMapManagerState({
                initialTab: 'attach',
                parentMarker: marker,
              })
            }
            onOpenMapManager={() =>
              setMapManagerState({
                initialTab: 'attach',
                parentMarker: null,
              })
            }
            devStudio={
              isDevAtlasStudio || isCampaignMasterStudio
                ? {
                    studioMode: isCampaignMasterStudio
                      ? 'campaign-master'
                      : 'dev-atlas',
                    tab: devStudioTab,
                    onChangeTab: (nextTab) => {
                      setDevStudioTab(nextTab);
                      if (nextTab !== 'markers') setDevMarkerDraft(null);
                      if (nextTab !== 'regions') setDevRegionDraft(null);
                    },
                    routes: activeMapRoutes,
                    draftRoute,
                    dirtyRoutes: Boolean(devDirtyRoutes[activeMap.id]),
                    savingRoutes: savingDevRoutes,
                    onChangeDraftRoute: setDraftRoute,
                    onAddRouteFromDraft: () => void handleAddDevRouteFromDraft(),
                    onDeleteRoute: (id) => void handleDeleteDevRoute(id),
                    onClearAllRoutes: () => void handleClearAllDevRoutes(),
                    onSaveRoutesToProject: handleSaveDevRoutesToProject,
                    onResetRoutesToBuiltin: handleResetDevRoutesToBuiltin,
                    markerDraft: devMarkerDraft,
                    dirtyMarkers: Boolean(devDirtyMarkers[activeMap.id]),
                    savingMarkers: savingDevMarkers,
                    onStartNewMarker: handleStartNewDevMarker,
                    onStartEditMarker: handleStartEditDevMarker,
                    onChangeMarkerDraft: setDevMarkerDraft,
                    onCommitMarkerDraft: () => void handleCommitDevMarker(),
                    onDeleteMarker: (id) => void handleDeleteDevMarker(id),
                    onSaveMarkersToProject: handleSaveDevMarkersToProject,
                    onResetMarkersToBuiltin: handleResetDevMarkersToBuiltin,
                    regionDraft: devRegionDraft,
                    dirtyRegions: Boolean(devDirtyRegions[activeMap.id]),
                    savingRegions: savingDevRegions,
                    onStartNewRegion: handleStartNewDevRegion,
                    onStartEditRegion: handleStartEditDevRegion,
                    onChangeRegionDraft: setDevRegionDraft,
                    onCommitRegionDraft: () => void handleCommitDevRegion(),
                    onDeleteRegion: (id) => void handleDeleteDevRegion(id),
                    onSaveRegionsToProject: handleSaveDevRegionsToProject,
                    onResetRegionsToBuiltin: handleResetDevRegionsToBuiltin,
                  }
                : undefined
            }
          />
        </>
      )}

      {/* Loading & Status Badges */}
      {loadingCampaign && (
        <div className="absolute bottom-3 left-14 z-[600] rounded-lg border border-border bg-surface/95 px-3 py-1.5 text-xs text-muted flex items-center gap-2 shadow">
          <Loader2 className="w-3.5 h-3.5 animate-spin text-primary dark:text-accent" />
          Sincronizando mapa da campanha...
        </div>
      )}

      {statusError && (
        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-[600] skyfall-alert-danger rounded-lg px-3.5 py-2 text-xs font-medium shadow-lg max-w-md">
          {statusError}
        </div>
      )}

      {toast && (
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-[600] rounded-lg bg-primary text-primary-foreground px-4 py-2 text-xs font-semibold shadow-xl">
          {toast}
        </div>
      )}

      {/* Modal de Marcador (Mestre e Jogadores da Campanha) */}
      {mode === 'campaign' && markerModalState && (
        <MarkerEditorModal
          isMaster={isMaster}
          editingMarker={markerModalState.editingMarker}
          initialCoords={markerModalState.coords}
          availableMaps={atlas.maps}
          activeMapId={activeMap.id}
          saving={savingMarker}
          onClose={() => setMarkerModalState(null)}
          onSubmit={handleSaveMarkerForm}
          onRestoreOfficial={
            isMaster && markerModalState.editingMarker?.isOfficial
              ? handleRestoreOfficialMarker
              : undefined
          }
          onRequestAttachNewSubmap={
            isMaster && markerModalState.editingMarker
              ? () => {
                  const target = markerModalState.editingMarker;
                  setMarkerModalState(null);
                  setMapManagerState({
                    initialTab: 'attach',
                    parentMarker: target,
                  });
                }
              : undefined
          }
        />
      )}

      {/* Modal de Gerenciamento de Mapas da Campanha (Somente Mestre) */}
      {mode === 'campaign' && isMaster && campaignId && mapManagerState && (
        <CampaignMapManagerModal
          campaignId={campaignId}
          activeMap={hasAnyMap ? activeMap : null}
          activeMapMarkers={hasAnyMap ? activeMapMarkers : []}
          allMaps={atlas.maps}
          campaignMapRecords={campaignBundle?.maps ?? []}
          initialParentMarker={mapManagerState.parentMarker}
          initialTab={mapManagerState.initialTab}
          onClose={() => setMapManagerState(null)}
          onSaved={async (targetMapId) => {
            await loadCampaignBundle();
            if (targetMapId) {
              handleNavigateToMap(targetMapId, !hasAnyMap);
            }
            showToast('Mapas da campanha atualizados!');
          }}
        />
      )}
    </div>
  );
}
