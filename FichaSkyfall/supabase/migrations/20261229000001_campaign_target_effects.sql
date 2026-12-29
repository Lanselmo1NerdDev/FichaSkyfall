-- ============================================================================
-- FichaSkyfall · Aplicação de Efeitos / Curas / Remoção de Condições em Aliados
-- Permite que membros da mesma campanha listem colegas como alvos e apliquem
-- efeitos ativos, curas de PV, PV/PE temporários e remoção de condições de
-- forma segura (apenas na seção `session` da ficha alvo dentro da campanha).
-- ============================================================================

CREATE OR REPLACE FUNCTION public.list_campaign_ally_targets(p_campaign_id uuid)
RETURNS TABLE (
  sheet_id uuid,
  owner_id uuid,
  name text,
  level int,
  legacy_name text,
  class_label text,
  player_name text,
  hp_current int,
  hp_max int,
  active_condition_ids jsonb
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid uuid := auth.uid();
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Autenticação necessária.';
  END IF;

  IF NOT (
    public.is_campaign_owner(p_campaign_id, v_uid)
    OR public.is_campaign_member(p_campaign_id, v_uid)
  ) THEN
    RAISE EXCEPTION 'Você não tem acesso a esta campanha.';
  END IF;

  RETURN QUERY
  SELECT
    s.id AS sheet_id,
    s.owner_id,
    s.name,
    COALESCE((s.summary ->> 'level')::int, 1) AS level,
    COALESCE(s.summary ->> 'legacyName', '—') AS legacy_name,
    COALESCE(s.summary ->> 'classLabel', '—') AS class_label,
    s.summary ->> 'playerName' AS player_name,
    COALESCE(
      (s.sheet_data -> 'session' ->> 'currentHp')::int,
      (s.summary ->> 'hpCurrent')::int,
      0
    ) AS hp_current,
    COALESCE((s.summary ->> 'hpMax')::int, 0) AS hp_max,
    COALESCE(s.sheet_data -> 'session' -> 'activeConditionIds', '[]'::jsonb) AS active_condition_ids
  FROM public.sheets s
  WHERE s.campaign_id = p_campaign_id
  ORDER BY s.name ASC;
END;
$$;

GRANT EXECUTE ON FUNCTION public.list_campaign_ally_targets(uuid) TO authenticated;

CREATE OR REPLACE FUNCTION public.apply_campaign_sheet_effect(
  p_campaign_id uuid,
  p_target_sheet_id uuid,
  p_effect jsonb DEFAULT NULL,
  p_heal_hp int DEFAULT 0,
  p_temp_hp int DEFAULT 0,
  p_temp_ep int DEFAULT 0,
  p_remove_condition_ids text[] DEFAULT '{}'::text[]
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_row public.sheets%ROWTYPE;
  v_session jsonb;
  v_summary jsonb;
  v_hp_current int;
  v_hp_max int;
  v_new_hp int;
  v_temp_hp int;
  v_temp_ep int;
  v_conds jsonb;
  v_new_conds jsonb;
  v_effects jsonb;
  v_source_id text;
  v_now timestamptz := now();
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Autenticação necessária.';
  END IF;

  IF NOT (
    public.is_campaign_owner(p_campaign_id, v_uid)
    OR public.is_campaign_member(p_campaign_id, v_uid)
  ) THEN
    RAISE EXCEPTION 'Você não participa desta campanha.';
  END IF;

  SELECT *
  INTO v_row
  FROM public.sheets
  WHERE id = p_target_sheet_id
    AND campaign_id = p_campaign_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Ficha alvo não encontrada nesta campanha.';
  END IF;

  v_session := COALESCE(v_row.sheet_data -> 'session', '{}'::jsonb);
  v_summary := COALESCE(v_row.summary, '{}'::jsonb);

  v_hp_current := COALESCE(
    (v_session ->> 'currentHp')::int,
    (v_summary ->> 'hpCurrent')::int,
    0
  );
  v_hp_max := COALESCE((v_summary ->> 'hpMax')::int, 0);

  IF COALESCE(p_heal_hp, 0) > 0 THEN
    IF v_hp_max > 0 THEN
      v_new_hp := LEAST(v_hp_max, v_hp_current + p_heal_hp);
    ELSE
      v_new_hp := v_hp_current + p_heal_hp;
    END IF;
    v_session := jsonb_set(v_session, '{currentHp}', to_jsonb(v_new_hp), true);
    v_summary := jsonb_set(v_summary, '{hpCurrent}', to_jsonb(v_new_hp), true);
  ELSE
    v_new_hp := v_hp_current;
  END IF;

  IF COALESCE(p_temp_hp, 0) > 0 THEN
    v_temp_hp := GREATEST(COALESCE((v_session ->> 'tempHp')::int, 0), p_temp_hp);
    v_session := jsonb_set(v_session, '{tempHp}', to_jsonb(v_temp_hp), true);
  END IF;

  IF COALESCE(p_temp_ep, 0) > 0 THEN
    v_temp_ep := GREATEST(COALESCE((v_session ->> 'tempEp')::int, 0), p_temp_ep);
    v_session := jsonb_set(v_session, '{tempEp}', to_jsonb(v_temp_ep), true);
  END IF;

  IF p_remove_condition_ids IS NOT NULL AND array_length(p_remove_condition_ids, 1) > 0 THEN
    v_conds := COALESCE(v_session -> 'activeConditionIds', '[]'::jsonb);
    SELECT COALESCE(jsonb_agg(elem), '[]'::jsonb)
    INTO v_new_conds
    FROM jsonb_array_elements_text(v_conds) AS elem
    WHERE NOT (elem = ANY(p_remove_condition_ids));
    v_session := jsonb_set(v_session, '{activeConditionIds}', v_new_conds, true);
  END IF;

  IF p_effect IS NOT NULL THEN
    v_effects := COALESCE(v_session -> 'activeEffects', '[]'::jsonb);
    v_source_id := p_effect ->> 'sourceId';
    IF v_source_id IS NOT NULL AND v_source_id <> '' THEN
      SELECT COALESCE(jsonb_agg(elem), '[]'::jsonb)
      INTO v_effects
      FROM jsonb_array_elements(v_effects) AS elem
      WHERE COALESCE(elem ->> 'sourceId', '') <> v_source_id;
    END IF;
    v_effects := v_effects || jsonb_build_array(p_effect);
    v_session := jsonb_set(v_session, '{activeEffects}', v_effects, true);
  END IF;

  UPDATE public.sheets
  SET
    sheet_data = jsonb_set(
      jsonb_set(v_row.sheet_data, '{session}', v_session, true),
      '{updatedAt}',
      to_jsonb(v_now),
      true
    ),
    summary = v_summary,
    last_edited_by = v_uid,
    last_edited_at = v_now,
    updated_at = v_now
  WHERE id = v_row.id;

  RETURN jsonb_build_object(
    'applied', true,
    'targetSheetId', v_row.id,
    'targetName', v_row.name,
    'hpCurrent', v_new_hp,
    'hpMax', v_hp_max
  );
END;
$$;

GRANT EXECUTE ON FUNCTION public.apply_campaign_sheet_effect(
  uuid, uuid, jsonb, int, int, int, text[]
) TO authenticated;
