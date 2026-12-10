import type {
  AttributeKey,
  AttributePoolResult,
  AttributeRecord,
  CampaignRestrictions,
  ClassId,
  CreationWizardState,
  DiceRollResult,
  DiceRollSpec,
  LevelUpOptionsResult,
  LevelUpSelection,
  LongRestResult,
  SheetSummaryPayload,
  SheetValidationResult,
  ShortRestResult,
  SkyfallSheet,
  StoredSkyfallSheet,
  WizardEvaluationResult,
} from '@/types';

export interface RulesApiErrorPayload {
  error?: {
    code?: string;
    message?: string;
    details?: unknown;
  };
}

export class RulesApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly code: string,
    public readonly details?: unknown
  ) {
    super(message);
    this.name = 'RulesApiError';
  }
}

type FetchLike = (input: RequestInfo | URL, init?: RequestInit) => Promise<Response>;

let customFetch: FetchLike | null = null;

/** Permite injetar um fetcher customizado (ex.: em testes integrados com o app Hono). */
export function setRulesApiFetch(fetcher: FetchLike | null): void {
  customFetch = fetcher;
}

export function getApiBaseUrl(): string {
  const raw = import.meta.env.VITE_API_BASE_URL as string | undefined;
  if (!raw) return '';
  return raw.replace(/\/+$/, '');
}

async function requestJson<T>(
  path: string,
  init: RequestInit = {}
): Promise<T> {
  const baseUrl = getApiBaseUrl();
  const url = `${baseUrl}${path}`;
  const fetcher = customFetch ?? globalThis.fetch.bind(globalThis);

  let response: Response;
  try {
    response = await fetcher(url, {
      ...init,
      headers: {
        'Content-Type': 'application/json',
        ...(init.headers ?? {}),
      },
    });
  } catch (err) {
    throw new RulesApiError(
      'Não foi possível conectar ao servidor de regras (backend). Verifique se a API está ativa e configurada em VITE_API_BASE_URL.',
      0,
      'NETWORK_ERROR',
      err instanceof Error ? err.message : undefined
    );
  }

  let payload: unknown = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok) {
    const errBody = (payload ?? {}) as RulesApiErrorPayload;
    throw new RulesApiError(
      errBody.error?.message ?? `Erro na API de regras (HTTP ${response.status}).`,
      response.status,
      errBody.error?.code ?? 'API_ERROR',
      errBody.error?.details
    );
  }

  return payload as T;
}

export const rulesApi = {
  async health(): Promise<{
    status: string;
    service: string;
    rulesVersion: string;
  }> {
    return requestJson('/api/v1/health', { method: 'GET' });
  },

  async recalculateSheet(sheet: SkyfallSheet): Promise<{
    sheet: SkyfallSheet;
    validation: SheetValidationResult;
  }> {
    return requestJson('/api/v1/sheets/recalculate', {
      method: 'POST',
      body: JSON.stringify({ sheet }),
    });
  },

  async validateSheet(sheet: SkyfallSheet): Promise<SheetValidationResult> {
    return requestJson('/api/v1/sheets/validate', {
      method: 'POST',
      body: JSON.stringify({ sheet }),
    });
  },

  async validateAndSaveSheet(
    sheet: SkyfallSheet,
    baseline?: StoredSkyfallSheet
  ): Promise<{
    sheet: SkyfallSheet;
    stored: StoredSkyfallSheet;
    summary: SheetSummaryPayload;
    validation: SheetValidationResult;
  }> {
    return requestJson('/api/v1/sheets/validate-and-save', {
      method: 'POST',
      body: JSON.stringify({ sheet, baseline }),
    });
  },

  async prepareSheetStorage(
    sheet: SkyfallSheet,
    baseline?: StoredSkyfallSheet
  ): Promise<{
    stored: StoredSkyfallSheet;
    summary: SheetSummaryPayload;
    sheet: SkyfallSheet;
  }> {
    return requestJson('/api/v1/sheets/prepare-storage', {
      method: 'POST',
      body: JSON.stringify({ sheet, baseline }),
    });
  },

  async rehydrateSheet(
    stored: StoredSkyfallSheet | SkyfallSheet
  ): Promise<SkyfallSheet> {
    const res = await requestJson<{ sheet: SkyfallSheet }>(
      '/api/v1/sheets/rehydrate',
      {
        method: 'POST',
        body: JSON.stringify({ sheet: stored }),
      }
    );
    return res.sheet;
  },

  async rehydrateBatch(
    sheets: Array<StoredSkyfallSheet | SkyfallSheet>
  ): Promise<SkyfallSheet[]> {
    if (sheets.length === 0) return [];
    const res = await requestJson<{ sheets: SkyfallSheet[] }>(
      '/api/v1/sheets/rehydrate-batch',
      {
        method: 'POST',
        body: JSON.stringify({ sheets }),
      }
    );
    return res.sheets;
  },

  async evaluateWizard(
    state: CreationWizardState
  ): Promise<WizardEvaluationResult> {
    return requestJson('/api/v1/wizard/evaluate', {
      method: 'POST',
      body: JSON.stringify({ state }),
    });
  },

  async validateFixedAttributes(
    baseAttributes: AttributeRecord,
    bonusAttribute?: AttributeKey
  ): Promise<{ valid: boolean; reason?: string; intBonusAllowed: number }> {
    return requestJson('/api/v1/wizard/validate-attributes', {
      method: 'POST',
      body: JSON.stringify({ baseAttributes, bonusAttribute }),
    });
  },

  async buildInitialSheet(
    state: CreationWizardState,
    options?: { id?: string; skipCompletenessCheck?: boolean }
  ): Promise<SkyfallSheet> {
    const res = await requestJson<{ sheet: SkyfallSheet }>(
      '/api/v1/wizard/build',
      {
        method: 'POST',
        body: JSON.stringify({
          state,
          id: options?.id,
          skipCompletenessCheck: options?.skipCompletenessCheck,
        }),
      }
    );
    return res.sheet;
  },

  async getLevelUpOptions(
    sheet: SkyfallSheet,
    classId: ClassId,
    restrictions?: Partial<CampaignRestrictions>
  ): Promise<LevelUpOptionsResult> {
    return requestJson('/api/v1/level-up/requirements', {
      method: 'POST',
      body: JSON.stringify({ sheet, classId, restrictions }),
    });
  },

  async applyLevelUp(
    sheet: SkyfallSheet,
    selection: LevelUpSelection
  ): Promise<SkyfallSheet> {
    const res = await requestJson<{ sheet: SkyfallSheet }>(
      '/api/v1/level-up/apply',
      {
        method: 'POST',
        body: JSON.stringify({ sheet, selection }),
      }
    );
    return res.sheet;
  },

  async revertLastLevel(sheet: SkyfallSheet): Promise<SkyfallSheet> {
    const res = await requestJson<{ sheet: SkyfallSheet }>(
      '/api/v1/level-up/revert',
      {
        method: 'POST',
        body: JSON.stringify({ sheet }),
      }
    );
    return res.sheet;
  },

  async applyShortRest(
    sheet: SkyfallSheet,
    hitDiceToSpend: number,
    rolledHitDiceValues?: readonly number[]
  ): Promise<ShortRestResult> {
    return requestJson('/api/v1/rest/short', {
      method: 'POST',
      body: JSON.stringify({
        sheet,
        hitDiceToSpend,
        rolledHitDiceValues,
      }),
    });
  },

  async applyLongRest(sheet: SkyfallSheet): Promise<LongRestResult> {
    return requestJson('/api/v1/rest/long', {
      method: 'POST',
      body: JSON.stringify({ sheet }),
    });
  },

  async rollDice(spec: DiceRollSpec): Promise<DiceRollResult> {
    const res = await requestJson<{ result: DiceRollResult }>(
      '/api/v1/dice/roll',
      {
        method: 'POST',
        body: JSON.stringify(spec),
      }
    );
    return res.result;
  },

  async applyCatharsisToRoll(
    result: DiceRollResult,
    mode: 'add' | 'subtract'
  ): Promise<DiceRollResult> {
    const res = await requestJson<{ result: DiceRollResult }>(
      '/api/v1/dice/catharsis',
      {
        method: 'POST',
        body: JSON.stringify({ result, mode }),
      }
    );
    return res.result;
  },

  async rollAttributePool(
    method: 'rolled' | 'in_order'
  ): Promise<AttributePoolResult> {
    return requestJson('/api/v1/dice/attribute-pool', {
      method: 'POST',
      body: JSON.stringify({ method }),
    });
  },
};
