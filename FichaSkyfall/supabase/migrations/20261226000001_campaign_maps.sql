-- ============================================================================
-- FichaSkyfall · Mapas Interativos de Campanha (Postgres + RLS + Storage)
-- Arquitetura Híbrida: Atlas Oficial estático + Overlays/Deltas por Campanha
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. MAPAS CUSTOMIZADOS E SUBSTITUIÇÕES DA CAMPANHA (somente Mestre gerencia)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.campaign_maps (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  campaign_id uuid NOT NULL REFERENCES public.campaigns(id) ON DELETE CASCADE,
  map_key text NOT NULL CHECK (char_length(trim(map_key)) BETWEEN 1 AND 120),
  replaces_official_map_id text,
  parent_map_key text,
  parent_marker_id text,
  name text NOT NULL CHECK (char_length(trim(name)) BETWEEN 1 AND 120),
  subtitle text,
  description text,
  image_url text NOT NULL,
  storage_path text,
  width int NOT NULL DEFAULT 1600 CHECK (width BETWEEN 100 AND 16000),
  height int NOT NULL DEFAULT 1200 CHECK (height BETWEEN 100 AND 16000),
  distance_unit text NOT NULL DEFAULT 'km' CHECK (distance_unit IN ('km', 'm')),
  scale_width_units numeric NOT NULL DEFAULT 1000 CHECK (scale_width_units > 0),
  hidden_from_players boolean NOT NULL DEFAULT false,
  created_by uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (campaign_id, map_key)
);

CREATE INDEX IF NOT EXISTS idx_campaign_maps_campaign_id
  ON public.campaign_maps(campaign_id);

CREATE INDEX IF NOT EXISTS idx_campaign_maps_parent_marker
  ON public.campaign_maps(campaign_id, parent_marker_id)
  WHERE parent_marker_id IS NOT NULL;

-- ----------------------------------------------------------------------------
-- 2. MARCADORES DA CAMPANHA E OVERRIDES DE MARCADORES OFICIAIS
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.campaign_map_markers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  campaign_id uuid NOT NULL REFERENCES public.campaigns(id) ON DELETE CASCADE,
  map_key text NOT NULL CHECK (char_length(trim(map_key)) BETWEEN 1 AND 120),
  base_marker_id text,
  name text NOT NULL CHECK (char_length(trim(name)) BETWEEN 1 AND 120),
  category text NOT NULL DEFAULT 'campaign' CHECK (
    category IN ('region', 'capital', 'city', 'landmark', 'fall', 'dungeon', 'campaign')
  ),
  x numeric NOT NULL CHECK (x >= 0 AND x <= 100),
  y numeric NOT NULL CHECK (y >= 0 AND y <= 100),
  region text,
  summary text,
  description text,
  banner_url text,
  color text,
  linked_map_key text,
  hidden_from_players boolean NOT NULL DEFAULT false,
  deleted_override boolean NOT NULL DEFAULT false,
  created_by uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_campaign_map_markers_campaign_map
  ON public.campaign_map_markers(campaign_id, map_key);

CREATE UNIQUE INDEX IF NOT EXISTS idx_campaign_map_markers_unique_override
  ON public.campaign_map_markers(campaign_id, map_key, base_marker_id)
  WHERE base_marker_id IS NOT NULL;

-- ----------------------------------------------------------------------------
-- 3. ROW LEVEL SECURITY (RLS)
-- ----------------------------------------------------------------------------
ALTER TABLE public.campaign_maps ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.campaign_map_markers ENABLE ROW LEVEL SECURITY;

-- CAMPAIGN_MAPS: Mestre tem CRUD completo; Jogadores leem mapas visíveis
DROP POLICY IF EXISTS "campaign_maps_select" ON public.campaign_maps;
CREATE POLICY "campaign_maps_select" ON public.campaign_maps
  FOR SELECT TO authenticated
  USING (
    public.is_campaign_owner(campaign_id, auth.uid())
    OR (
      public.is_campaign_member(campaign_id, auth.uid())
      AND hidden_from_players = false
    )
  );

DROP POLICY IF EXISTS "campaign_maps_insert_master" ON public.campaign_maps;
CREATE POLICY "campaign_maps_insert_master" ON public.campaign_maps
  FOR INSERT TO authenticated
  WITH CHECK (
    public.is_campaign_owner(campaign_id, auth.uid())
    AND created_by = auth.uid()
  );

DROP POLICY IF EXISTS "campaign_maps_update_master" ON public.campaign_maps;
CREATE POLICY "campaign_maps_update_master" ON public.campaign_maps
  FOR UPDATE TO authenticated
  USING (public.is_campaign_owner(campaign_id, auth.uid()))
  WITH CHECK (public.is_campaign_owner(campaign_id, auth.uid()));

DROP POLICY IF EXISTS "campaign_maps_delete_master" ON public.campaign_maps;
CREATE POLICY "campaign_maps_delete_master" ON public.campaign_maps
  FOR DELETE TO authenticated
  USING (public.is_campaign_owner(campaign_id, auth.uid()));

-- CAMPAIGN_MAP_MARKERS:
-- SELECT: Mestre vê tudo; Jogadores veem marcadores visíveis + overrides de pins oficiais (para aplicar ocultações/exclusões no Atlas)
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

-- INSERT: Mestre insere qualquer marcador/override; Jogadores criam apenas marcadores próprios da campanha
DROP POLICY IF EXISTS "campaign_map_markers_insert" ON public.campaign_map_markers;
CREATE POLICY "campaign_map_markers_insert" ON public.campaign_map_markers
  FOR INSERT TO authenticated
  WITH CHECK (
    created_by = auth.uid()
    AND (
      public.is_campaign_owner(campaign_id, auth.uid())
      OR (
        public.is_campaign_member(campaign_id, auth.uid())
        AND base_marker_id IS NULL
        AND linked_map_key IS NULL
        AND hidden_from_players = false
        AND deleted_override = false
      )
    )
  );

-- UPDATE: Mestre edita qualquer marcador; Jogadores editam apenas seus próprios marcadores customizados
DROP POLICY IF EXISTS "campaign_map_markers_update" ON public.campaign_map_markers;
CREATE POLICY "campaign_map_markers_update" ON public.campaign_map_markers
  FOR UPDATE TO authenticated
  USING (
    public.is_campaign_owner(campaign_id, auth.uid())
    OR (
      public.is_campaign_member(campaign_id, auth.uid())
      AND created_by = auth.uid()
      AND base_marker_id IS NULL
    )
  )
  WITH CHECK (
    public.is_campaign_owner(campaign_id, auth.uid())
    OR (
      public.is_campaign_member(campaign_id, auth.uid())
      AND created_by = auth.uid()
      AND base_marker_id IS NULL
      AND linked_map_key IS NULL
      AND hidden_from_players = false
      AND deleted_override = false
    )
  );

-- DELETE: Mestre remove qualquer marcador; Jogadores removem apenas os próprios marcadores customizados
DROP POLICY IF EXISTS "campaign_map_markers_delete" ON public.campaign_map_markers;
CREATE POLICY "campaign_map_markers_delete" ON public.campaign_map_markers
  FOR DELETE TO authenticated
  USING (
    public.is_campaign_owner(campaign_id, auth.uid())
    OR (
      public.is_campaign_member(campaign_id, auth.uid())
      AND created_by = auth.uid()
      AND base_marker_id IS NULL
    )
  );

-- ----------------------------------------------------------------------------
-- 4. SUPABASE STORAGE BUCKET PARA IMAGENS DE MAPAS DE CAMPANHA
-- ----------------------------------------------------------------------------
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'campaign-maps',
  'campaign-maps',
  true,
  10485760,
  ARRAY['image/png', 'image/jpeg', 'image/webp', 'image/gif']
)
ON CONFLICT (id) DO NOTHING;

-- Leitura de imagens do bucket campaign-maps
DROP POLICY IF EXISTS "campaign_maps_storage_select" ON storage.objects;
CREATE POLICY "campaign_maps_storage_select" ON storage.objects
  FOR SELECT TO public
  USING (bucket_id = 'campaign-maps');

-- Upload apenas pelo Mestre da campanha (pasta raiz = {campaign_id}/...)
DROP POLICY IF EXISTS "campaign_maps_storage_insert_master" ON storage.objects;
CREATE POLICY "campaign_maps_storage_insert_master" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (
    bucket_id = 'campaign-maps'
    AND (storage.foldername(name))[1] ~ '^[0-9a-fA-F-]{36}$'
    AND public.is_campaign_owner(((storage.foldername(name))[1])::uuid, auth.uid())
  );

-- Atualização apenas pelo Mestre da campanha
DROP POLICY IF EXISTS "campaign_maps_storage_update_master" ON storage.objects;
CREATE POLICY "campaign_maps_storage_update_master" ON storage.objects
  FOR UPDATE TO authenticated
  USING (
    bucket_id = 'campaign-maps'
    AND (storage.foldername(name))[1] ~ '^[0-9a-fA-F-]{36}$'
    AND public.is_campaign_owner(((storage.foldername(name))[1])::uuid, auth.uid())
  );

-- Remoção apenas pelo Mestre da campanha
DROP POLICY IF EXISTS "campaign_maps_storage_delete_master" ON storage.objects;
CREATE POLICY "campaign_maps_storage_delete_master" ON storage.objects
  FOR DELETE TO authenticated
  USING (
    bucket_id = 'campaign-maps'
    AND (storage.foldername(name))[1] ~ '^[0-9a-fA-F-]{36}$'
    AND public.is_campaign_owner(((storage.foldername(name))[1])::uuid, auth.uid())
  );
