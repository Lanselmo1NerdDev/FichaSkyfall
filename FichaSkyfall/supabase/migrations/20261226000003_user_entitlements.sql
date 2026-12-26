-- ============================================================================
-- FichaSkyfall · Desbloqueio de Expansões por Usuário (user_entitlements)
-- Somente leitura para o próprio usuário autenticado via RLS; concessão e
-- revogação ficam restritas ao backend / service_role (fluxo de compra/chave).
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.user_entitlements (
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  pack_id text NOT NULL CHECK (pack_id IN ('sangue-macabro', 'codinome-ampulheta')),
  source text NOT NULL DEFAULT 'manual',
  granted_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, pack_id)
);

CREATE INDEX IF NOT EXISTS idx_user_entitlements_user_id
  ON public.user_entitlements(user_id);

ALTER TABLE public.user_entitlements ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "user_entitlements_select_own" ON public.user_entitlements;
CREATE POLICY "user_entitlements_select_own" ON public.user_entitlements
  FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

CREATE OR REPLACE FUNCTION public.user_has_pack(p_user_id uuid, p_pack_id text)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT p_pack_id = 'core' OR EXISTS (
    SELECT 1 FROM public.user_entitlements
    WHERE user_id = p_user_id AND pack_id = p_pack_id
  );
$$;
