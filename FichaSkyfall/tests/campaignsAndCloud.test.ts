import { afterEach, describe, expect, it, vi } from 'vitest';
import { dataRegistry } from '@/data/registry';
import {
  isSupabaseConfigured,
  normalizeRestrictions,
  resolveEffectiveMapScenario,
  rulesApi,
  setRulesApiFetch,
} from '@/services';

describe('Campanhas, Restrições Granulares e Cliente de API de Regras', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    setRulesApiFetch(null);
  });

  it('retorna false em isSupabaseConfigured quando variáveis do Supabase estão vazias', () => {
    vi.stubEnv('VITE_SUPABASE_URL', '');
    vi.stubEnv('VITE_SUPABASE_ANON_KEY', '');
    expect(isSupabaseConfigured()).toBe(false);
  });

  it('normaliza restrições parciais vindas do JSONB do banco com defaults seguros', () => {
    const normalized = normalizeRestrictions({
      allowCurses: false,
      blockedLegacyIds: ['anuro'],
    });
    expect(normalized.allowCurses).toBe(false);
    expect(normalized.blockedLegacyIds).toEqual(['anuro']);
    expect(normalized.blockedClassIds).toEqual([]);
    expect(normalized.blockedPathIds).toEqual([]);
    expect(normalized.enabledPacks).toEqual(['core']);
  });

  it('filtra Legados, Maldições, Classes e Trilhas no DataRegistry com restrições granulares da campanha', () => {
    const restrictions = normalizeRestrictions({
      allowCurses: false,
      blockedLegacyIds: ['anuro', 'sanguir'],
      blockedClassIds: ['ocultista'],
      blockedPathIds: ['arcanista'],
    });

    const legacies = dataRegistry.getLegacies(restrictions);
    expect(legacies.some((l) => l.id === 'anuro')).toBe(false);
    expect(legacies.some((l) => l.id === 'sanguir')).toBe(false);
    expect(legacies.length).toBe(dataRegistry.getLegacies().length - 2);

    expect(dataRegistry.getCurses(restrictions)).toHaveLength(0);

    const classes = dataRegistry.getClasses(restrictions);
    expect(classes.some((c) => c.id === 'ocultista')).toBe(false);
    expect(classes).toHaveLength(2);

    const paths = dataRegistry.getPaths(restrictions);
    expect(paths.some((p) => p.id === 'arcanista')).toBe(false);
  });

  it('normaliza corretamente Cenário Próprio com mapa padrão ou mapa próprio', () => {
    const withDefaultMap = normalizeRestrictions({
      worldScenario: 'proprio',
      useOfficialMaps: true,
      officialMapScenario: 'codinome-ampulheta',
    });
    expect(withDefaultMap.worldScenario).toBe('proprio');
    expect(withDefaultMap.useOfficialMaps).toBe(true);
    expect(withDefaultMap.officialMapScenario).toBe('codinome-ampulheta');
    expect(resolveEffectiveMapScenario(withDefaultMap)).toBe('codinome-ampulheta');

    const withCustomMap = normalizeRestrictions({
      worldScenario: 'proprio',
      useOfficialMaps: false,
    });
    expect(withCustomMap.worldScenario).toBe('proprio');
    expect(withCustomMap.useOfficialMaps).toBe(false);
    expect(withCustomMap.officialMapScenario).toBeUndefined();
    expect(resolveEffectiveMapScenario(withCustomMap)).toBeNull();

    const standard = normalizeRestrictions({
      worldScenario: 'sinfonia-sangue-macabro',
      useOfficialMaps: false,
    });
    expect(standard.useOfficialMaps).toBe(true);
    expect(resolveEffectiveMapScenario(standard)).toBe('sinfonia-sangue-macabro');
  });

  it('envia requisição estruturada para /api/v1/health e propaga RulesApiError em falhas', async () => {
    setRulesApiFetch(
      vi.fn(async () =>
        new Response(
          JSON.stringify({
            status: 'ok',
            service: 'ficha-skyfall-backend',
            rulesVersion: 'skyfall-1.0',
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        )
      )
    );

    const health = await rulesApi.health();
    expect(health.status).toBe('ok');
    expect(health.rulesVersion).toBe('skyfall-1.0');

    setRulesApiFetch(
      vi.fn(async () =>
        new Response(
          JSON.stringify({
            error: {
              code: 'LEVEL_UP_VALIDATION_FAILED',
              message: 'Multiclasse só é permitida a partir do 3º nível.',
            },
          }),
          { status: 422, headers: { 'Content-Type': 'application/json' } }
        )
      )
    );

    await expect(rulesApi.health()).rejects.toThrow(
      /Multiclasse só é permitida/
    );
  });
});
