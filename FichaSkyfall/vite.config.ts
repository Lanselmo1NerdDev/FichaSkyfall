import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import fs from 'fs';
import path from 'path';

function atlasRouteDevWriter(): Plugin {
  const routesJsonPath = path.resolve(
    __dirname,
    './src/data/maps/tracedRoutes.json'
  );
  const routesTsPath = path.resolve(
    __dirname,
    './src/data/maps/tracedRoutes.ts'
  );
  const atlasJsonPath = path.resolve(
    __dirname,
    './src/data/maps/tracedAtlasData.json'
  );
  const atlasTsPath = path.resolve(
    __dirname,
    './src/data/maps/tracedAtlasData.ts'
  );

  const readBody = (req: NodeJS.ReadableStream): Promise<string> =>
    new Promise((resolve) => {
      let raw = '';
      req.on('data', (chunk) => {
        raw += chunk;
      });
      req.on('end', () => resolve(raw));
    });

  const writeAtlasTs = (store: {
    markers: Record<string, unknown[]>;
    regions: Record<string, unknown[]>;
  }) => {
    fs.writeFileSync(
      atlasJsonPath,
      JSON.stringify(store, null, 2) + '\n',
      'utf8'
    );
    const tsContent = `import type { MapMarker, MapRegionOverlay } from '@/types';

/**
 * Marcadores e Regiões oficiais editados manualmente pelo Editor do Atlas (modo Dev).
 * Quando uma chave \`mapId\` está presente aqui, ela substitui os dados embutidos
 * daquele mapa no Atlas oficial (em desenvolvimento e no build de produção).
 */
export const TRACED_OFFICIAL_MARKERS: Record<string, readonly MapMarker[]> = ${JSON.stringify(
      store.markers,
      null,
      2
    )};

export const TRACED_OFFICIAL_REGIONS: Record<string, readonly MapRegionOverlay[]> = ${JSON.stringify(
      store.regions,
      null,
      2
    )};
`;
    fs.writeFileSync(atlasTsPath, tsContent, 'utf8');
  };

  const readAtlasStore = (): {
    markers: Record<string, unknown[]>;
    regions: Record<string, unknown[]>;
  } => {
    if (fs.existsSync(atlasJsonPath)) {
      const parsed = JSON.parse(fs.readFileSync(atlasJsonPath, 'utf8')) as {
        markers?: Record<string, unknown[]>;
        regions?: Record<string, unknown[]>;
      };
      return {
        markers: parsed.markers ?? {},
        regions: parsed.regions ?? {},
      };
    }
    return { markers: {}, regions: {} };
  };

  return {
    name: 'skyfall-atlas-dev-writer',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use('/__dev/save-atlas-routes', async (req, res) => {
        if (req.method !== 'POST') {
          res.statusCode = 405;
          res.end(JSON.stringify({ error: 'Method not allowed' }));
          return;
        }
        try {
          const body = JSON.parse(await readBody(req)) as {
            mapId: string;
            routes: unknown[] | null;
          };
          if (!body.mapId || typeof body.mapId !== 'string') {
            res.statusCode = 400;
            res.end(JSON.stringify({ error: 'mapId inválido' }));
            return;
          }

          let current: Record<string, unknown[]> = {};
          if (fs.existsSync(routesJsonPath)) {
            current = JSON.parse(
              fs.readFileSync(routesJsonPath, 'utf8')
            ) as Record<string, unknown[]>;
          }

          if (body.routes === null) {
            delete current[body.mapId];
          } else {
            current[body.mapId] = body.routes;
          }

          fs.writeFileSync(
            routesJsonPath,
            JSON.stringify(current, null, 2) + '\n',
            'utf8'
          );

          const tsContent = `import type { MapRouteEdge } from '@/types';

/**
 * Rotas oficiais desenhadas manualmente pelo Editor de Rotas (modo Dev).
 * Quando uma chave \`mapId\` está presente aqui, ela substitui as rotas padrão
 * daquele mapa no Atlas oficial (em desenvolvimento e no build de produção).
 */
export const TRACED_OFFICIAL_ROUTES: Record<string, readonly MapRouteEdge[]> = ${JSON.stringify(
            current,
            null,
            2
          )};
`;
          fs.writeFileSync(routesTsPath, tsContent, 'utf8');

          res.setHeader('Content-Type', 'application/json');
          res.statusCode = 200;
          res.end(
            JSON.stringify({
              ok: true,
              mapId: body.mapId,
              count: Array.isArray(body.routes) ? body.routes.length : 0,
            })
          );
        } catch (err) {
          res.statusCode = 500;
          res.end(
            JSON.stringify({
              error: err instanceof Error ? err.message : 'Erro ao salvar rotas',
            })
          );
        }
      });

      server.middlewares.use('/__dev/save-atlas-markers', async (req, res) => {
        if (req.method !== 'POST') {
          res.statusCode = 405;
          res.end(JSON.stringify({ error: 'Method not allowed' }));
          return;
        }
        try {
          const body = JSON.parse(await readBody(req)) as {
            mapId: string;
            markers: unknown[] | null;
          };
          if (!body.mapId || typeof body.mapId !== 'string') {
            res.statusCode = 400;
            res.end(JSON.stringify({ error: 'mapId inválido' }));
            return;
          }
          const store = readAtlasStore();
          if (body.markers === null) {
            delete store.markers[body.mapId];
          } else {
            store.markers[body.mapId] = body.markers;
          }
          writeAtlasTs(store);

          res.setHeader('Content-Type', 'application/json');
          res.statusCode = 200;
          res.end(
            JSON.stringify({
              ok: true,
              mapId: body.mapId,
              count: Array.isArray(body.markers) ? body.markers.length : 0,
            })
          );
        } catch (err) {
          res.statusCode = 500;
          res.end(
            JSON.stringify({
              error:
                err instanceof Error ? err.message : 'Erro ao salvar marcadores',
            })
          );
        }
      });

      server.middlewares.use('/__dev/save-atlas-regions', async (req, res) => {
        if (req.method !== 'POST') {
          res.statusCode = 405;
          res.end(JSON.stringify({ error: 'Method not allowed' }));
          return;
        }
        try {
          const body = JSON.parse(await readBody(req)) as {
            mapId: string;
            regions: unknown[] | null;
          };
          if (!body.mapId || typeof body.mapId !== 'string') {
            res.statusCode = 400;
            res.end(JSON.stringify({ error: 'mapId inválido' }));
            return;
          }
          const store = readAtlasStore();
          if (body.regions === null) {
            delete store.regions[body.mapId];
          } else {
            store.regions[body.mapId] = body.regions;
          }
          writeAtlasTs(store);

          res.setHeader('Content-Type', 'application/json');
          res.statusCode = 200;
          res.end(
            JSON.stringify({
              ok: true,
              mapId: body.mapId,
              count: Array.isArray(body.regions) ? body.regions.length : 0,
            })
          );
        } catch (err) {
          res.statusCode = 500;
          res.end(
            JSON.stringify({
              error:
                err instanceof Error ? err.message : 'Erro ao salvar regiões',
            })
          );
        }
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), atlasRouteDevWriter()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    proxy: {
      '/api': {
        target: process.env.VITE_DEV_API_PROXY_TARGET ?? 'http://localhost:3001',
        changeOrigin: true,
      },
    },
  },
});
