import { describe, expect, it } from 'vitest';
import {
  OFFICIAL_MAPS,
  OFFICIAL_MARKERS,
  OFFICIAL_REGIONS,
  OFFICIAL_ROUTES,
  SKYFALL_TRAVEL_SPEEDS,
  computeMapRoute,
  computeMapRouteAlternatives,
  distanceBetweenPercentPoints,
  latLngToPercent,
  percentToLatLng,
  resolveAtlasData,
} from '@/data/maps';
import type { CampaignMapBundle } from '@/types';

describe('Opath Interactive Atlas Engine', () => {
  const opathMap = OFFICIAL_MAPS.find((m) => m.id === 'opath-continente')!;
  const opathMarkers = OFFICIAL_MARKERS.filter((m) => m.mapId === opathMap.id);
  const opathRoutes = OFFICIAL_ROUTES.filter((r) => r.mapId === opathMap.id);

  it('converts percentage coordinates to Leaflet CRS.Simple and back accurately', () => {
    const [lat, lng] = percentToLatLng(53.3, 55.2, opathMap);
    const back = latLngToPercent(lat, lng, opathMap);
    expect(back.x).toBeCloseTo(53.3, 1);
    expect(back.y).toBeCloseTo(55.2, 1);
  });

  it('respects image aspect ratio when computing real-world distance', () => {
    const horiz = distanceBetweenPercentPoints([0, 50], [10, 50], opathMap);
    const vert = distanceBetweenPercentPoints([50, 0], [50, 10], opathMap);
    expect(horiz).toBeCloseTo(opathMap.scaleWidthUnits * 0.1, 3);
    expect(vert).toBeCloseTo(
      opathMap.scaleWidthUnits * (opathMap.height / opathMap.width) * 0.1,
      3
    );
  });

  it('computes road, Passarola (airship), and Portal routes between the 8 active capitals', () => {
    const alberich = opathMarkers.find((m) => m.id === 'opath-alberich')!;
    const foice = opathMarkers.find((m) => m.id === 'opath-foice')!;
    const salim = opathMarkers.find((m) => m.id === 'opath-salim')!;
    const speed9m = SKYFALL_TRAVEL_SPEEDS.find((s) => s.id === '9m')!;

    const overlandSea = computeMapRoute({
      map: opathMap,
      markers: opathMarkers,
      routes: opathRoutes,
      origin: { label: alberich.name, markerId: alberich.id, x: alberich.x, y: alberich.y },
      destination: { label: foice.name, markerId: foice.id, x: foice.x, y: foice.y },
      speed: speed9m,
      difficultTerrain: false,
      allowAirships: false,
      allowPortals: false,
    });

    const withAirship = computeMapRoute({
      map: opathMap,
      markers: opathMarkers,
      routes: opathRoutes,
      origin: { label: alberich.name, markerId: alberich.id, x: alberich.x, y: alberich.y },
      destination: { label: foice.name, markerId: foice.id, x: foice.x, y: foice.y },
      speed: speed9m,
      difficultTerrain: false,
      allowAirships: true,
      allowPortals: false,
    });

    const withPortal = computeMapRoute({
      map: opathMap,
      markers: opathMarkers,
      routes: opathRoutes,
      origin: { label: alberich.name, markerId: alberich.id, x: alberich.x, y: alberich.y },
      destination: { label: foice.name, markerId: foice.id, x: foice.x, y: foice.y },
      speed: speed9m,
      difficultTerrain: false,
      allowAirships: false,
      allowPortals: true,
    });

    // Salim (ruínas) NÃO tem portal direto — exige portal até Sarfo + estrada/mar
    const toSalimWithPortal = computeMapRoute({
      map: opathMap,
      markers: opathMarkers,
      routes: opathRoutes,
      origin: { label: alberich.name, markerId: alberich.id, x: alberich.x, y: alberich.y },
      destination: { label: salim.name, markerId: salim.id, x: salim.x, y: salim.y },
      speed: speed9m,
      difficultTerrain: false,
      allowAirships: false,
      allowPortals: true,
    });

    expect(overlandSea.usesAirship).toBe(false);
    expect(overlandSea.usesPortal).toBe(false);
    expect(withAirship.usesAirship).toBe(true);
    expect(withAirship.totalHours).toBeLessThan(overlandSea.totalHours);
    expect(withPortal.usesPortal).toBe(true);
    expect(withPortal.totalHours).toBeLessThan(1);
    expect(toSalimWithPortal.steps.length).toBeGreaterThan(1);
  });

  it('doubles travel time when difficult terrain is active', () => {
    const alberich = opathMarkers.find((m) => m.id === 'opath-alberich')!;
    const sodori = opathMarkers.find((m) => m.id === 'opath-sodori')!;
    const speed9m = SKYFALL_TRAVEL_SPEEDS.find((s) => s.id === '9m')!;

    const normal = computeMapRoute({
      map: opathMap,
      markers: opathMarkers,
      routes: opathRoutes,
      origin: { label: alberich.name, markerId: alberich.id, x: alberich.x, y: alberich.y },
      destination: { label: sodori.name, markerId: sodori.id, x: sodori.x, y: sodori.y },
      speed: speed9m,
      difficultTerrain: false,
      allowPortals: false,
    });

    const difficult = computeMapRoute({
      map: opathMap,
      markers: opathMarkers,
      routes: opathRoutes,
      origin: { label: alberich.name, markerId: alberich.id, x: alberich.x, y: alberich.y },
      destination: { label: sodori.name, markerId: sodori.id, x: sodori.x, y: sodori.y },
      speed: speed9m,
      difficultTerrain: true,
      allowPortals: false,
    });

    expect(difficult.totalHours).toBeCloseTo(normal.totalHours * 2, 2);
  });

  it('merges campaign map overrides, custom sub-maps, and respects Master vs Player visibility', () => {
    const bundle: CampaignMapBundle = {
      maps: [
        {
          id: 'rec-map-1',
          campaignId: 'camp-1',
          mapKey: 'opath-continente',
          replacesOfficialMapId: 'opath-continente',
          parentMapKey: null,
          parentMarkerId: null,
          name: 'Opath (Campanha Sombria)',
          subtitle: 'Versão modificada pelo Mestre',
          description: null,
          imageUrl: 'https://example.com/custom-opath.webp',
          storagePath: null,
          width: 2000,
          height: 1400,
          distanceUnit: 'km',
          scaleWidthUnits: 1350,
          hiddenFromPlayers: false,
          createdBy: 'master-1',
          createdAt: '2026-01-01T00:00:00Z',
          updatedAt: '2026-01-01T00:00:00Z',
        },
        {
          id: 'rec-map-2',
          campaignId: 'camp-1',
          mapKey: 'custom-maruma',
          replacesOfficialMapId: null,
          parentMapKey: 'opath-continente',
          parentMarkerId: 'opath-maruma',
          name: 'Cidade de Maruma (Custom)',
          subtitle: null,
          description: null,
          imageUrl: 'https://example.com/maruma.webp',
          storagePath: null,
          width: 1200,
          height: 900,
          distanceUnit: 'm',
          scaleWidthUnits: 1500,
          hiddenFromPlayers: false,
          createdBy: 'master-1',
          createdAt: '2026-01-01T00:00:00Z',
          updatedAt: '2026-01-01T00:00:00Z',
        },
      ],
      markers: [
        {
          id: 'mk-secret',
          campaignId: 'camp-1',
          mapKey: 'opath-continente',
          baseMarkerId: null,
          name: 'Covil Secreto do Vilão',
          category: 'dungeon',
          x: 60,
          y: 60,
          region: 'Thur Thur',
          summary: 'Apenas o Mestre vê',
          description: null,
          bannerUrl: null,
          color: '#b42336',
          linkedMapKey: null,
          hiddenFromPlayers: true,
          deletedOverride: false,
          createdBy: 'master-1',
          createdByName: 'Mestre',
          createdAt: '2026-01-01T00:00:00Z',
          updatedAt: '2026-01-01T00:00:00Z',
        },
        {
          id: 'mk-player',
          campaignId: 'camp-1',
          mapKey: 'opath-continente',
          baseMarkerId: null,
          name: 'Acampamento da Guilda',
          category: 'campaign',
          x: 50,
          y: 52,
          region: 'Thur Thur',
          summary: 'Base do grupo',
          description: null,
          bannerUrl: null,
          color: '#d95d24',
          linkedMapKey: null,
          hiddenFromPlayers: false,
          deletedOverride: false,
          createdBy: 'player-1',
          createdByName: 'Jogador',
          createdAt: '2026-01-01T00:00:00Z',
          updatedAt: '2026-01-01T00:00:00Z',
        },
      ],
    };

    const masterView = resolveAtlasData(bundle, true);
    const playerView = resolveAtlasData(bundle, false);

    // Substituição do mapa oficial aplicada
    const overridden = playerView.maps.find((m) => m.id === 'opath-continente')!;
    expect(overridden.isOverridden).toBe(true);
    expect(overridden.imageUrl).toBe('https://example.com/custom-opath.webp');

    // Sub-mapa customizado anexado automaticamente ao marcador oficial de Maruma
    const maruma = playerView.markers.find((m) => m.id === 'opath-maruma')!;
    expect(maruma.linkedMapId).toBe('custom-maruma');

    // Marcador secreto visível só para o Mestre
    expect(masterView.markers.some((m) => m.id === 'mk-secret')).toBe(true);
    expect(playerView.markers.some((m) => m.id === 'mk-secret')).toBe(false);

    // Marcador público da mesa visível para ambos
    expect(playerView.markers.some((m) => m.id === 'mk-player')).toBe(true);
  });

  it('has valid 3-level official sub-map hierarchy: Opath -> Alberich -> UAO', () => {
    const alberichPin = OFFICIAL_MARKERS.find((m) => m.id === 'opath-alberich')!;
    expect(alberichPin.linkedMapId).toBe('alberich');

    const uaoPin = OFFICIAL_MARKERS.find((m) => m.id === 'alberich-uao')!;
    expect(uaoPin.linkedMapId).toBe('uao');

    const uaoMap = OFFICIAL_MAPS.find((m) => m.id === 'uao')!;
    expect(uaoMap.parentMapId).toBe('alberich');
  });

  it('filters continental base maps strictly by scenario (Atlas default shows only Continente de Opath)', () => {
    const defaultAtlas = resolveAtlasData(null, false, 'padrao');
    const defaultRoots = defaultAtlas.maps.filter((m) => m.isRootAtlas);
    expect(defaultRoots).toHaveLength(1);
    expect(defaultRoots[0]?.id).toBe('opath-continente');
    expect(defaultRoots[0]?.name).toBe('Continente de Opath');
    expect(defaultAtlas.maps.some((m) => m.id === 'opath-estradas')).toBe(false);
    expect(defaultAtlas.maps.some((m) => m.id === 'opath-pos-terceira-queda')).toBe(false);
    expect(defaultAtlas.maps.some((m) => m.id === 'terceira-grande-queda')).toBe(false);

    const ampulheta = resolveAtlasData(null, false, 'codinome-ampulheta');
    const ampRoots = ampulheta.maps.filter((m) => m.isRootAtlas);
    expect(ampRoots).toHaveLength(1);
    expect(ampRoots[0]?.id).toBe('opath-estradas');
    expect(ampRoots[0]?.name).toBe('Opath - Versão Codinome Ampulheta');

    const sinfonia = resolveAtlasData(null, false, 'sinfonia-sangue-macabro');
    const sinfRoots = sinfonia.maps.filter((m) => m.isRootAtlas);
    expect(sinfRoots).toHaveLength(1);
    expect(sinfRoots[0]?.id).toBe('opath-pos-terceira-queda');
    expect(sinfRoots[0]?.name).toBe('Opath - Versão da Sinfonia do Sangue Macabro');
    expect(sinfonia.maps.some((m) => m.id === 'terceira-grande-queda')).toBe(true);
  });

  it('returns multiple selectable route alternatives when both road and river exist (Alberich -> Sodori)', () => {
    const resolved = resolveAtlasData(null, false, 'padrao');
    const map = resolved.maps.find((m) => m.id === 'opath-continente')!;
    const markers = resolved.markers.filter((m) => m.mapId === map.id);
    const routes = resolved.routes.filter((r) => r.mapId === map.id);
    const alberich = markers.find((m) => m.id === 'opath-alberich')!;
    const sodori = markers.find((m) => m.id === 'opath-sodori')!;
    const speed9m = SKYFALL_TRAVEL_SPEEDS.find((s) => s.id === '9m')!;

    const alternatives = computeMapRouteAlternatives({
      map,
      markers,
      routes,
      origin: { label: alberich.name, markerId: alberich.id, x: alberich.x, y: alberich.y },
      destination: { label: sodori.name, markerId: sodori.id, x: sodori.x, y: sodori.y },
      speed: speed9m,
      difficultTerrain: false,
      allowAirships: false,
      allowPortals: false,
    });

    expect(alternatives.length).toBeGreaterThanOrEqual(3);
    const kinds = new Set(alternatives.flatMap((a) => a.steps.map((s) => s.kind)));
    expect(kinds.has('road')).toBe(true);
    expect(kinds.has('river')).toBe(true);
  });

  it('has complete referential integrity and imports all official Atlas defaults into new campaigns', () => {
    const markerIdsByMap = new Map<string, Set<string>>();
    for (const mk of OFFICIAL_MARKERS) {
      if (!markerIdsByMap.has(mk.mapId)) markerIdsByMap.set(mk.mapId, new Set());
      markerIdsByMap.get(mk.mapId)!.add(mk.id);
    }

    for (const rt of OFFICIAL_ROUTES) {
      const ids = markerIdsByMap.get(rt.mapId);
      expect(ids?.has(rt.fromMarkerId)).toBe(true);
      expect(ids?.has(rt.toMarkerId)).toBe(true);
    }

    // Regiões oficiais normalizadas e completas
    const opathRegs = OFFICIAL_REGIONS.filter((r) => r.mapId === 'opath-continente');
    expect(opathRegs).toHaveLength(9);
    expect(opathRegs.find((r) => r.id === 'reg-thur-thur')?.name).toBe('Thur Thur');
    expect(opathRegs.find((r) => r.id === 'reg-huma')?.name).toBe('Arquipélago de Huma');

    const wmRegs = OFFICIAL_REGIONS.filter((r) => r.mapId === 'wam-mawina');
    expect(wmRegs).toHaveLength(4);

    // Nova campanha recém-criada herda integralmente os marcadores, regiões e rotas padrão do Atlas
    const freshCampaignBundle: CampaignMapBundle = { maps: [], markers: [] };
    const campaignAtlas = resolveAtlasData(freshCampaignBundle, true, 'padrao');

    expect(
      campaignAtlas.markers.some(
        (m) => m.id === 'opath-vulcao-tief' && m.name === 'Vulcão Tief'
      )
    ).toBe(true);
    expect(
      campaignAtlas.markers.find((m) => m.id === 'opath-alberich')?.color
    ).toBe('#0a087d');
    expect(
      campaignAtlas.regions.filter((r) => r.mapId === 'opath-continente')
    ).toHaveLength(9);
    expect(
      campaignAtlas.regions.filter((r) => r.mapId === 'wam-mawina')
    ).toHaveLength(4);
    expect(
      campaignAtlas.routes.filter((r) => r.mapId === 'opath-continente')
    ).toHaveLength(45);
    expect(
      campaignAtlas.routes.filter((r) => r.mapId === 'alberich')
    ).toHaveLength(26);
  });

  it('merges Master campaign region/route overrides & custom entries while keeping untouched Atlas items live-updated', () => {
    const bundle: CampaignMapBundle = {
      maps: [],
      markers: [
        {
          id: 'mk-master-custom',
          campaignId: 'camp-2',
          mapKey: 'opath-continente',
          baseMarkerId: null,
          name: 'Fortaleza do Mestre',
          category: 'dungeon',
          x: 42,
          y: 42,
          region: "Reino de Blurgh'ta",
          summary: 'Criado pelo Mestre',
          description: null,
          bannerUrl: null,
          color: '#b42336',
          linkedMapKey: null,
          hiddenFromPlayers: false,
          deletedOverride: false,
          createdBy: 'master-1',
          createdByName: 'Mestre',
          createdByMaster: true,
          createdAt: '2026-01-01T00:00:00Z',
          updatedAt: '2026-01-01T00:00:00Z',
        },
        {
          id: 'mk-player-custom',
          campaignId: 'camp-2',
          mapKey: 'opath-continente',
          baseMarkerId: null,
          name: 'Acampamento dos Jogadores',
          category: 'campaign',
          x: 44,
          y: 44,
          region: "Reino de Blurgh'ta",
          summary: 'Criado por jogador',
          description: null,
          bannerUrl: null,
          color: '#d95d24',
          linkedMapKey: null,
          hiddenFromPlayers: false,
          deletedOverride: false,
          createdBy: 'player-1',
          createdByName: 'Jogador A',
          createdByMaster: false,
          createdAt: '2026-01-01T00:00:00Z',
          updatedAt: '2026-01-01T00:00:00Z',
        },
      ],
      regions: [
        {
          id: 'reg-ov-1',
          campaignId: 'camp-2',
          mapKey: 'opath-continente',
          baseRegionId: 'reg-thur-thur',
          name: 'Thur Thur (Sob Cerco)',
          color: '#ff0000',
          capital: 'Alberich',
          tradeGoods: null,
          population: null,
          summary: 'Região modificada na campanha.',
          linkedMapKey: 'alberich',
          points: [
            [50, 50],
            [55, 50],
            [55, 55],
          ],
          deletedOverride: false,
          createdBy: 'master-1',
          createdAt: '2026-01-01T00:00:00Z',
          updatedAt: '2026-01-01T00:00:00Z',
        },
        {
          id: 'reg-del-1',
          campaignId: 'camp-2',
          mapKey: 'opath-continente',
          baseRegionId: 'reg-huma',
          name: 'Arquipélago de Huma',
          color: '#8a3b6e',
          capital: null,
          tradeGoods: null,
          population: null,
          summary: null,
          linkedMapKey: null,
          points: [],
          deletedOverride: true,
          createdBy: 'master-1',
          createdAt: '2026-01-01T00:00:00Z',
          updatedAt: '2026-01-01T00:00:00Z',
        },
        {
          id: 'reg-custom-1',
          campaignId: 'camp-2',
          mapKey: 'opath-continente',
          baseRegionId: null,
          name: 'Território da Guilda',
          color: '#22c55e',
          capital: null,
          tradeGoods: null,
          population: null,
          summary: 'Área exclusiva da campanha',
          linkedMapKey: null,
          points: [
            [20, 20],
            [25, 20],
            [22, 25],
          ],
          deletedOverride: false,
          createdBy: 'master-1',
          createdAt: '2026-01-01T00:00:00Z',
          updatedAt: '2026-01-01T00:00:00Z',
        },
      ],
      routes: [
        {
          id: 'rt-del-1',
          campaignId: 'camp-2',
          mapKey: 'opath-continente',
          baseRouteId: 'route-kravokia-atoleiro',
          name: 'Trilha das Dunas',
          fromMarkerId: 'opath-kravokia',
          toMarkerId: 'opath-atoleiro-kramboso',
          kind: 'wilderness',
          waypoints: [],
          hazard: null,
          speedMultiplier: 0.65,
          deletedOverride: true,
          createdBy: 'master-1',
          createdAt: '2026-01-01T00:00:00Z',
          updatedAt: '2026-01-01T00:00:00Z',
        },
        {
          id: 'rt-custom-1',
          campaignId: 'camp-2',
          mapKey: 'opath-continente',
          baseRouteId: null,
          name: 'Atalho Secreto da Campanha',
          fromMarkerId: 'opath-alberich',
          toMarkerId: 'mk-master-custom',
          kind: 'road',
          waypoints: [[48, 49]],
          hazard: 'Emboscadas',
          speedMultiplier: 1,
          deletedOverride: false,
          createdBy: 'master-1',
          createdAt: '2026-01-01T00:00:00Z',
          updatedAt: '2026-01-01T00:00:00Z',
        },
      ],
    };

    const resolved = resolveAtlasData(bundle, false, 'padrao');
    const opathRegs = resolved.regions.filter((r) => r.mapId === 'opath-continente');
    const opathRoutes = resolved.routes.filter((r) => r.mapId === 'opath-continente');

    // 9 oficiais - 1 removida (reg-huma) + 1 customizada = 9
    expect(opathRegs).toHaveLength(9);
    expect(opathRegs.find((r) => r.id === 'reg-thur-thur')?.name).toBe('Thur Thur (Sob Cerco)');
    expect(opathRegs.some((r) => r.id === 'reg-huma')).toBe(false);
    expect(opathRegs.some((r) => r.id === 'reg-custom-1')).toBe(true);
    // Região não alterada continua herdada do Atlas oficial mais recente
    expect(opathRegs.find((r) => r.id === 'reg-wam-mawina')?.points.length).toBe(88);

    // 45 oficiais - 1 removida + 1 customizada = 45
    expect(opathRoutes).toHaveLength(45);
    expect(opathRoutes.some((r) => r.id === 'route-kravokia-atoleiro')).toBe(false);
    expect(opathRoutes.some((r) => r.id === 'rt-custom-1')).toBe(true);

    // Distinção de autoria Mestre vs Jogador preservada
    expect(resolved.markers.find((m) => m.id === 'mk-master-custom')?.createdByMaster).toBe(true);
    expect(resolved.markers.find((m) => m.id === 'mk-player-custom')?.createdByMaster).toBe(false);
  });

  it('supports Cenário Próprio with official base map or exclusively custom maps (without official maps)', () => {
    const emptyCustom = resolveAtlasData(
      { maps: [], markers: [], regions: [], routes: [] },
      true,
      'proprio',
      { useOfficialMaps: false }
    );
    expect(emptyCustom.maps).toHaveLength(0);
    expect(emptyCustom.markers).toHaveLength(0);
    expect(emptyCustom.regions).toHaveLength(0);
    expect(emptyCustom.routes).toHaveLength(0);

    const customWithOwnMap = resolveAtlasData(
      {
        maps: [
          {
            id: 'rec-custom-world',
            campaignId: 'camp-custom',
            mapKey: 'custom-root-world',
            replacesOfficialMapId: null,
            parentMapKey: null,
            parentMarkerId: null,
            name: 'Continente de Aethelgard',
            subtitle: 'Cenário Próprio',
            description: null,
            imageUrl: 'https://example.com/aethelgard.webp',
            storagePath: null,
            width: 2400,
            height: 1600,
            distanceUnit: 'km',
            scaleWidthUnits: 1200,
            hiddenFromPlayers: false,
            createdBy: 'master-1',
            createdAt: '2026-01-01T00:00:00Z',
            updatedAt: '2026-01-01T00:00:00Z',
          },
        ],
        markers: [
          {
            id: 'mk-aethel-cap',
            campaignId: 'camp-custom',
            mapKey: 'custom-root-world',
            baseMarkerId: null,
            name: 'Cidadela Solar',
            category: 'capital',
            x: 45,
            y: 50,
            region: null,
            summary: 'Capital própria',
            description: null,
            bannerUrl: null,
            color: '#d49a2a',
            linkedMapKey: null,
            hiddenFromPlayers: false,
            deletedOverride: false,
            createdBy: 'master-1',
            createdByName: 'Mestre',
            createdByMaster: true,
            createdAt: '2026-01-01T00:00:00Z',
            updatedAt: '2026-01-01T00:00:00Z',
          },
        ],
      },
      true,
      'proprio',
      { useOfficialMaps: false }
    );

    expect(customWithOwnMap.maps).toHaveLength(1);
    expect(customWithOwnMap.maps[0]?.id).toBe('custom-root-world');
    expect(customWithOwnMap.maps[0]?.isRootAtlas).toBe(true);
    expect(customWithOwnMap.markers).toHaveLength(1);
    expect(customWithOwnMap.markers[0]?.name).toBe('Cidadela Solar');

    const customWithOfficialMap = resolveAtlasData(
      { maps: [], markers: [] },
      true,
      'proprio',
      { useOfficialMaps: true, officialMapScenario: 'codinome-ampulheta' }
    );
    const roots = customWithOfficialMap.maps.filter((m) => m.isRootAtlas);
    expect(roots).toHaveLength(1);
    expect(roots[0]?.id).toBe('opath-estradas');
  });
});
