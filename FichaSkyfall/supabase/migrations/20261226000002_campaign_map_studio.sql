-- ============================================================================
-- FichaSkyfall · Editor de Mapa da Campanha (Regiões, Rotas e Permissões)
-- Extensão da Arquitetura Híbrida:
--   • Campanhas herdam SEMPRE a versão mais recente do Atlas Oficial em tempo real
--   • Somente o Mestre cria/edita/remove regiões, rotas, mapas e marcadores oficiais
--   • Jogadores criam marcadores e gerenciam apenas marcadores criados por jogadores
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. REGIÕES DA CAMPANHA E OVERRIDES DE REGIÕES OFICIAIS (somente Mestre edita)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.campaign_map_regions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  campaign_id uuid NOT NULL REFERENCES public.campaigns(id) ON DELETE CASCADE,
  map_key text NOT NULL CHECK (char_length(trim(map_key)) BETWEEN 1 AND 120),
  base_region_id text,
  name text NOT NULL CHECK (char_length(trim(name)) BETWEEN 1 AND 120),
  color text NOT NULL DEFAULT '#7a9a36',
  capital text,
  trade_goods text,
  population text,
  summary text,
  linked_map_key text,
  points jsonb NOT NULL DEFAULT '[]'::jsonb,
  deleted_override boolean NOT NULL DEFAULT false,
  created_by uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_campaign_map_regions_campaign_map
  ON public.campaign_map_regions(campaign_id, map_key);

CREATE UNIQUE INDEX IF NOT EXISTS idx_campaign_map_regions_unique_override
  ON public.campaign_map_regions(campaign_id, map_key, base_region_id)
  WHERE base_region_id IS NOT NULL;

ALTER TABLE public.campaign_map_regions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "campaign_map_regions_select" ON public.campaign_map_regions;
CREATE POLICY "campaign_map_regions_select" ON public.campaign_map_regions
  FOR SELECT TO authenticated
  USING (
    public.is_campaign_owner(campaign_id, auth.uid())
    OR public.is_campaign_member(campaign_id, auth.uid())
  );

DROP POLICY IF EXISTS "campaign_map_regions_insert_master" ON public.campaign_map_regions;
CREATE POLICY "campaign_map_regions_insert_master" ON public.campaign_map_regions
  FOR INSERT TO authenticated
  WITH CHECK (
    public.is_campaign_owner(campaign_id, auth.uid())
    AND created_by = auth.uid()
  );

DROP POLICY IF EXISTS "campaign_map_regions_update_master" ON public.campaign_map_regions;
CREATE POLICY "campaign_map_regions_update_master" ON public.campaign_map_regions
  FOR UPDATE TO authenticated
  USING (public.is_campaign_owner(campaign_id, auth.uid()))
  WITH CHECK (public.is_campaign_owner(campaign_id, auth.uid()));

DROP POLICY IF EXISTS "campaign_map_regions_delete_master" ON public.campaign_map_regions;
CREATE POLICY "campaign_map_regions_delete_master" ON public.campaign_map_regions
  FOR DELETE TO authenticated
  USING (public.is_campaign_owner(campaign_id, auth.uid()));

-- ----------------------------------------------------------------------------
-- 2. ROTAS DA CAMPANHA E OVERRIDES DE ROTAS OFICIAIS (somente Mestre edita)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.campaign_map_routes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  campaign_id uuid NOT NULL REFERENCES public.campaigns(id) ON DELETE CASCADE,
  map_key text NOT NULL CHECK (char_length(trim(map_key)) BETWEEN 1 AND 120),
  base_route_id text,
  name text NOT NULL CHECK (char_length(trim(name)) BETWEEN 1 AND 120),
  from_marker_id text NOT NULL,
  to_marker_id text NOT NULL,
  kind text NOT NULL DEFAULT 'road' CHECK (
    kind IN ('road', 'sea', 'river', 'airship', 'portal', 'wilderness')
  ),
  waypoints jsonb NOT NULL DEFAULT '[]'::jsonb,
  hazard text,
  speed_multiplier numeric NOT NULL DEFAULT 1.0 CHECK (speed_multiplier > 0),
  deleted_override boolean NOT NULL DEFAULT false,
  created_by uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_campaign_map_routes_campaign_map
  ON public.campaign_map_routes(campaign_id, map_key);

CREATE UNIQUE INDEX IF NOT EXISTS idx_campaign_map_routes_unique_override
  ON public.campaign_map_routes(campaign_id, map_key, base_route_id)
  WHERE base_route_id IS NOT NULL;

ALTER TABLE public.campaign_map_routes ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "campaign_map_routes_select" ON public.campaign_map_routes;
CREATE POLICY "campaign_map_routes_select" ON public.campaign_map_routes
  FOR SELECT TO authenticated
  USING (
    public.is_campaign_owner(campaign_id, auth.uid())
    OR public.is_campaign_member(campaign_id, auth.uid())
  );

DROP POLICY IF EXISTS "campaign_map_routes_insert_master" ON public.campaign_map_routes;
CREATE POLICY "campaign_map_routes_insert_master" ON public.campaign_map_routes
  FOR INSERT TO authenticated
  WITH CHECK (
    public.is_campaign_owner(campaign_id, auth.uid())
    AND created_by = auth.uid()
  );

DROP POLICY IF EXISTS "campaign_map_routes_update_master" ON public.campaign_map_routes;
CREATE POLICY "campaign_map_routes_update_master" ON public.campaign_map_routes
  FOR UPDATE TO authenticated
  USING (public.is_campaign_owner(campaign_id, auth.uid()))
  WITH CHECK (public.is_campaign_owner(campaign_id, auth.uid()));

DROP POLICY IF EXISTS "campaign_map_routes_delete_master" ON public.campaign_map_routes;
CREATE POLICY "campaign_map_routes_delete_master" ON public.campaign_map_routes
  FOR DELETE TO authenticated
  USING (public.is_campaign_owner(campaign_id, auth.uid()));

-- ----------------------------------------------------------------------------
-- 3. ATUALIZAÇÃO DE PERMISSÕES DE JOGADORES EM CAMPAIGN_MAP_MARKERS
-- Jogadores podem criar marcadores e editar/remover apenas marcadores criados
-- por jogadores (não podem alterar marcadores oficiais nem do Mestre).
-- Overrides oficiais ocultados pelo Mestre também são lidos para esconder o pin oficial.
-- ----------------------------------------------------------------------------
DROP POLICY IF EXISTS "campaign_map_markers_select" ON public.campaign_map_markers;
CREATE POLICY "campaign_map_markers_select" ON public.campaign_map_markers
  FOR SELECT TO authenticated
  USING (
    public.is_campaign_owner(campaign_id, auth.uid())
    OR (
      public.is_campaign_member(campaign_id, auth.uid())
      AND (
        hidden_from_players = false
        OR base_marker_id IS NOT NULL
      )
    )
  );

DROP POLICY IF EXISTS "campaign_map_markers_update" ON public.campaign_map_markers;
CREATE POLICY "campaign_map_markers_update" ON public.campaign_map_markers
  FOR UPDATE TO authenticated
  USING (
    public.is_campaign_owner(campaign_id, auth.uid())
    OR (
      public.is_campaign_member(campaign_id, auth.uid())
      AND base_marker_id IS NULL
      AND hidden_from_players = false
      AND NOT public.is_campaign_owner(campaign_id, created_by)
    )
  )
  WITH CHECK (
    public.is_campaign_owner(campaign_id, auth.uid())
    OR (
      public.is_campaign_member(campaign_id, auth.uid())
      AND base_marker_id IS NULL
      AND linked_map_key IS NULL
      AND hidden_from_players = false
      AND deleted_override = false
      AND NOT public.is_campaign_owner(campaign_id, created_by)
    )
  );

DROP POLICY IF EXISTS "campaign_map_markers_delete" ON public.campaign_map_markers;
CREATE POLICY "campaign_map_markers_delete" ON public.campaign_map_markers
  FOR DELETE TO authenticated
  USING (
    public.is_campaign_owner(campaign_id, auth.uid())
    OR (
      public.is_campaign_member(campaign_id, auth.uid())
      AND base_marker_id IS NULL
      AND hidden_from_players = false
      AND NOT public.is_campaign_owner(campaign_id, created_by)
    )
  );
