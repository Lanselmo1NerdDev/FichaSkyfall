-- ============================================================================
-- FichaSkyfall · Schema Inicial Supabase (PostgreSQL + RLS + RPCs de Convite)
-- Compatível com Skyfall RPG 1.0 · Arquitetura Local-First + Nuvem Opcional
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- ----------------------------------------------------------------------------
-- 1. PERFIS DE USUÁRIO
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name text NOT NULL DEFAULT 'Aventureiro',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Cria perfil automaticamente ao cadastrar usuário no Supabase Auth
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, display_name)
  VALUES (
    NEW.id,
    COALESCE(
      NULLIF(trim(NEW.raw_user_meta_data ->> 'display_name'), ''),
      NULLIF(split_part(COALESCE(NEW.email, ''), '@', 1), ''),
      'Aventureiro'
    )
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ----------------------------------------------------------------------------
-- 2. CAMPANHAS DO MESTRE
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.campaigns (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name text NOT NULL CHECK (char_length(trim(name)) BETWEEN 1 AND 100),
  starting_level int NOT NULL DEFAULT 1 CHECK (starting_level BETWEEN 1 AND 12),
  restrictions jsonb NOT NULL DEFAULT '{
    "allowCurses": true,
    "blockedLegacyIds": [],
    "blockedCurseIds": [],
    "blockedClassIds": [],
    "blockedPathIds": [],
    "enabledPacks": ["core"]
  }'::jsonb,
  invite_token uuid NOT NULL UNIQUE DEFAULT gen_random_uuid(),
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'archived')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_campaigns_owner_id ON public.campaigns(owner_id);
CREATE INDEX IF NOT EXISTS idx_campaigns_invite_token ON public.campaigns(invite_token);

-- ----------------------------------------------------------------------------
-- 3. MEMBROS DA CAMPANHA
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.campaign_members (
  campaign_id uuid NOT NULL REFERENCES public.campaigns(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role text NOT NULL DEFAULT 'player' CHECK (role IN ('master', 'player')),
  joined_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (campaign_id, user_id)
);

CREATE INDEX IF NOT EXISTS idx_campaign_members_user_id ON public.campaign_members(user_id);

-- ----------------------------------------------------------------------------
-- 4. FICHAS EM NUVEM (armazenadas em formato stripped)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.sheets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  campaign_id uuid REFERENCES public.campaigns(id) ON DELETE SET NULL,
  name text NOT NULL,
  status text NOT NULL DEFAULT 'complete' CHECK (status IN ('draft', 'complete')),
  summary jsonb NOT NULL DEFAULT '{}'::jsonb,
  sheet_data jsonb NOT NULL,
  last_edited_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  last_edited_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_sheets_owner_id ON public.sheets(owner_id);
CREATE INDEX IF NOT EXISTS idx_sheets_campaign_id ON public.sheets(campaign_id);
CREATE INDEX IF NOT EXISTS idx_sheets_updated_at ON public.sheets(updated_at DESC);

-- ----------------------------------------------------------------------------
-- 5. FUNÇÕES AUXILIARES DE SEGURANÇA (evitam recursão de RLS)
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.is_campaign_owner(p_campaign_id uuid, p_user_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.campaigns
    WHERE id = p_campaign_id AND owner_id = p_user_id
  );
$$;

CREATE OR REPLACE FUNCTION public.is_campaign_member(p_campaign_id uuid, p_user_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.campaign_members
    WHERE campaign_id = p_campaign_id AND user_id = p_user_id
  );
$$;

-- ----------------------------------------------------------------------------
-- 6. ROW LEVEL SECURITY (RLS)
-- ----------------------------------------------------------------------------
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.campaigns ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.campaign_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sheets ENABLE ROW LEVEL SECURITY;

-- PROFILES: qualquer usuário autenticado pode ver display_name de colegas de mesa; apenas o dono edita
DROP POLICY IF EXISTS "profiles_select_authenticated" ON public.profiles;
CREATE POLICY "profiles_select_authenticated" ON public.profiles
  FOR SELECT TO authenticated
  USING (true);

DROP POLICY IF EXISTS "profiles_insert_self" ON public.profiles;
CREATE POLICY "profiles_insert_self" ON public.profiles
  FOR INSERT TO authenticated
  WITH CHECK (id = auth.uid());

DROP POLICY IF EXISTS "profiles_update_self" ON public.profiles;
CREATE POLICY "profiles_update_self" ON public.profiles
  FOR UPDATE TO authenticated
  USING (id = auth.uid())
  WITH CHECK (id = auth.uid());

-- CAMPAIGNS: dono tem CRUD completo; membros têm SELECT
DROP POLICY IF EXISTS "campaigns_select_owner_or_member" ON public.campaigns;
CREATE POLICY "campaigns_select_owner_or_member" ON public.campaigns
  FOR SELECT TO authenticated
  USING (
    owner_id = auth.uid()
    OR public.is_campaign_member(id, auth.uid())
  );

DROP POLICY IF EXISTS "campaigns_insert_owner" ON public.campaigns;
CREATE POLICY "campaigns_insert_owner" ON public.campaigns
  FOR INSERT TO authenticated
  WITH CHECK (owner_id = auth.uid());

DROP POLICY IF EXISTS "campaigns_update_owner" ON public.campaigns;
CREATE POLICY "campaigns_update_owner" ON public.campaigns
  FOR UPDATE TO authenticated
  USING (owner_id = auth.uid())
  WITH CHECK (owner_id = auth.uid());

DROP POLICY IF EXISTS "campaigns_delete_owner" ON public.campaigns;
CREATE POLICY "campaigns_delete_owner" ON public.campaigns
  FOR DELETE TO authenticated
  USING (owner_id = auth.uid());

-- CAMPAIGN_MEMBERS: membros e mestre podem listar; mestre gerencia; jogador pode sair
DROP POLICY IF EXISTS "campaign_members_select_member_or_owner" ON public.campaign_members;
CREATE POLICY "campaign_members_select_member_or_owner" ON public.campaign_members
  FOR SELECT TO authenticated
  USING (
    user_id = auth.uid()
    OR public.is_campaign_owner(campaign_id, auth.uid())
    OR public.is_campaign_member(campaign_id, auth.uid())
  );

DROP POLICY IF EXISTS "campaign_members_insert_owner" ON public.campaign_members;
CREATE POLICY "campaign_members_insert_owner" ON public.campaign_members
  FOR INSERT TO authenticated
  WITH CHECK (public.is_campaign_owner(campaign_id, auth.uid()));

DROP POLICY IF EXISTS "campaign_members_delete_owner_or_self" ON public.campaign_members;
CREATE POLICY "campaign_members_delete_owner_or_self" ON public.campaign_members
  FOR DELETE TO authenticated
  USING (
    user_id = auth.uid()
    OR public.is_campaign_owner(campaign_id, auth.uid())
  );

-- SHEETS: jogador tem CRUD nas próprias fichas; Mestre tem SELECT e UPDATE nas fichas da sua campanha
DROP POLICY IF EXISTS "sheets_select_owner_or_master" ON public.sheets;
CREATE POLICY "sheets_select_owner_or_master" ON public.sheets
  FOR SELECT TO authenticated
  USING (
    owner_id = auth.uid()
    OR (campaign_id IS NOT NULL AND public.is_campaign_owner(campaign_id, auth.uid()))
  );

DROP POLICY IF EXISTS "sheets_insert_owner" ON public.sheets;
CREATE POLICY "sheets_insert_owner" ON public.sheets
  FOR INSERT TO authenticated
  WITH CHECK (
    owner_id = auth.uid()
    AND (
      campaign_id IS NULL
      OR public.is_campaign_owner(campaign_id, auth.uid())
      OR public.is_campaign_member(campaign_id, auth.uid())
    )
  );

DROP POLICY IF EXISTS "sheets_update_owner_or_master" ON public.sheets;
CREATE POLICY "sheets_update_owner_or_master" ON public.sheets
  FOR UPDATE TO authenticated
  USING (
    owner_id = auth.uid()
    OR (campaign_id IS NOT NULL AND public.is_campaign_owner(campaign_id, auth.uid()))
  )
  WITH CHECK (
    owner_id = auth.uid()
    OR (campaign_id IS NOT NULL AND public.is_campaign_owner(campaign_id, auth.uid()))
  );

DROP POLICY IF EXISTS "sheets_delete_owner" ON public.sheets;
CREATE POLICY "sheets_delete_owner" ON public.sheets
  FOR DELETE TO authenticated
  USING (owner_id = auth.uid());

-- ----------------------------------------------------------------------------
-- 7. RPCs DE CONVITE (/join/:token)
-- ----------------------------------------------------------------------------

-- Pré-visualização segura do convite (não expõe membros, fichas nem tokens de outras mesas)
CREATE OR REPLACE FUNCTION public.get_campaign_invite_preview(p_token uuid)
RETURNS TABLE (
  campaign_id uuid,
  campaign_name text,
  starting_level int,
  restrictions jsonb,
  master_name text,
  status text
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    c.id AS campaign_id,
    c.name AS campaign_name,
    c.starting_level,
    c.restrictions,
    COALESCE(p.display_name, 'Mestre') AS master_name,
    c.status
  FROM public.campaigns c
  LEFT JOIN public.profiles p ON p.id = c.owner_id
  WHERE c.invite_token = p_token
  LIMIT 1;
$$;

GRANT EXECUTE ON FUNCTION public.get_campaign_invite_preview(uuid) TO anon, authenticated;

-- Entrada idempotente na campanha por token de convite
CREATE OR REPLACE FUNCTION public.join_campaign_by_token(p_token uuid)
RETURNS TABLE (
  campaign_id uuid,
  campaign_name text,
  role text
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
#variable_conflict use_column
DECLARE
  v_uid uuid := auth.uid();
  v_campaign public.campaigns%ROWTYPE;
  v_role text;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Autenticação obrigatória para entrar na campanha.';
  END IF;

  SELECT * INTO v_campaign
  FROM public.campaigns
  WHERE invite_token = p_token
  LIMIT 1;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Link de convite inválido ou expirado.';
  END IF;

  IF v_campaign.status <> 'active' THEN
    RAISE EXCEPTION 'Esta campanha está arquivada e não aceita novos jogadores.';
  END IF;

  v_role := CASE WHEN v_campaign.owner_id = v_uid THEN 'master' ELSE 'player' END;

  INSERT INTO public.campaign_members (campaign_id, user_id, role)
  VALUES (v_campaign.id, v_uid, v_role)
  ON CONFLICT (campaign_id, user_id) DO NOTHING;

  RETURN QUERY SELECT v_campaign.id, v_campaign.name, v_role;
END;
$$;

GRANT EXECUTE ON FUNCTION public.join_campaign_by_token(uuid) TO authenticated;

-- Rotação de link de convite (somente Mestre)
CREATE OR REPLACE FUNCTION public.regenerate_campaign_invite_token(p_campaign_id uuid)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_new_token uuid := gen_random_uuid();
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Autenticação obrigatória.';
  END IF;

  UPDATE public.campaigns
  SET invite_token = v_new_token,
      updated_at = now()
  WHERE id = p_campaign_id AND owner_id = v_uid;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Apenas o Mestre da campanha pode gerar um novo link de convite.';
  END IF;

  RETURN v_new_token;
END;
$$;

GRANT EXECUTE ON FUNCTION public.regenerate_campaign_invite_token(uuid) TO authenticated;
