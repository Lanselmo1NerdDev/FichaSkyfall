-- ============================================================================
-- Corrige erro "column reference \"campaign_id\" is ambiguous" na RPC
-- public.join_campaign_by_token(p_token uuid).
--
-- Causa: em PL/pgSQL, colunas declaradas em RETURNS TABLE (campaign_id, ...)
-- criam variáveis OUT implícitas no escopo da função, colidindo com a coluna
-- campaign_id da tabela public.campaign_members na cláusula ON CONFLICT.
-- ============================================================================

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
