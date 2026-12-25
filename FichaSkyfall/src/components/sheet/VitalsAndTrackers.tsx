import { useEffect, useState } from 'react';
import { AlertTriangle, Flame, Minus, Plus, Shield, Skull, Sparkles, X } from 'lucide-react';
import { dataRegistry, summarizeActiveEffectBadges } from '@/data';
import { useDiceStore } from '@/store/useDiceStore';
import { DiamondDivider, SkyfallDisplayText } from '@/components/ui/SkyfallOrnaments';
import type { SkyfallSheet } from '@/types';

interface Props {
  sheet: SkyfallSheet;
  onUpdate: (next: SkyfallSheet) => void;
  onOpenActiveEffects?: (tab?: 'active' | 'add' | 'custom') => void;
  onDeactivateEffect?: (idOrSourceId: string) => void;
}

/**
 * Emblema estilhaçado inspirado na identidade visual do Livro Básico de Skyfall RPG
 * e em placas icônicas de vitais de ficha de RPG (coração facetado para PV,
 * centelha/ênfase astral para PE).
 */
function VitalEmblem({
  variant,
  critical = false,
}: {
  variant: 'hp' | 'ep';
  critical?: boolean;
}) {
  const isHp = variant === 'hp';
  const gradId = isHp ? 'skyfall-hp-emblem-grad' : 'skyfall-ep-emblem-grad';

  return (
    <div
      aria-hidden="true"
      className={`skyfall-vital-emblem relative shrink-0 w-14 h-[60px] sm:w-[62px] sm:h-[66px] select-none transition-transform duration-200 ${
        critical ? 'scale-[1.03]' : ''
      }`}
    >
      <svg
        viewBox="0 0 64 68"
        fill="none"
        className="w-full h-full drop-shadow-[0_4px_8px_rgba(36,10,28,0.28)] dark:drop-shadow-[0_5px_12px_rgba(0,0,0,0.6)]"
      >
        <defs>
          {isHp ? (
            <linearGradient id={gradId} x1="8" y1="4" x2="58" y2="62" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#c72d44" />
              <stop offset="55%" stopColor="#94192e" />
              <stop offset="100%" stopColor="#560f20" />
            </linearGradient>
          ) : (
            <linearGradient id={gradId} x1="8" y1="4" x2="58" y2="62" gradientUnits="userSpaceOnUse">
              <stop offset="0%" style={{ stopColor: 'var(--color-primary)' }} />
              <stop offset="58%" style={{ stopColor: 'var(--color-plum-box)' }} />
              <stop offset="100%" style={{ stopColor: 'var(--color-plum-box-deep)' }} />
            </linearGradient>
          )}
        </defs>

        {/* Estilhaços orbitais da identidade Skyfall */}
        <polygon
          points="2,15 9,9 7,19"
          className={isHp ? 'fill-danger/85' : 'fill-primary/85 dark:fill-accent/80'}
        />
        <polygon
          points="54,3 63,8 57,14"
          className={isHp ? 'fill-danger/75' : 'fill-primary/75 dark:fill-accent/75'}
        />
        <polygon
          points="8,58 17,61 12,67"
          className={isHp ? 'fill-danger/70' : 'fill-primary/70 dark:fill-accent/70'}
        />
        <polygon
          points="49,56 59,51 56,62"
          className={isHp ? 'fill-danger/80' : 'fill-primary/80 dark:fill-accent/75'}
        />

        {/* Contorno externo claro de recorte (como selo editorial destacado) */}
        <polygon
          points="10,7 34,3 56,11 60,44 43,58 13,54 6,27"
          className={
            isHp
              ? 'fill-crimson-box stroke-crimson-ribbon dark:stroke-crimson-ribbon/90'
              : 'fill-plum-box stroke-plum-ribbon dark:stroke-plum-ribbon/90'
          }
          strokeWidth="2.5"
          strokeLinejoin="miter"
        />

        {/* Corpo interno estilhaçado */}
        <polygon
          points="12,10 34,6.5 53.5,13.5 57,42.5 42,54.5 15,51 9,27.5"
          fill={`url(#${gradId})`}
        />

        {/* Brilho diagonal sutil */}
        <polygon
          points="12,10 34,6.5 23,52 15,51 9,27.5"
          fill="white"
          fillOpacity="0.09"
        />

        {isHp ? (
          /* Coração geométrico facetado com estilhaço editorial */
          <g>
            <path
              d="M33 47.5L19.5 34.8C15.8 31.3 15.8 25.1 19.6 21.6C23 18.4 28.4 18.8 31.6 22.3L33 23.9L34.4 22.3C37.6 18.8 43 18.4 46.4 21.6C50.2 25.1 50.2 31.3 46.5 34.8L33 47.5Z"
              fill="#FFF8FA"
            />
            {/* Faceta/fenda geométrica de Skyfall no coração */}
            <path
              d="M33 24.5L30.5 31.5L35 34L32 42.5"
              stroke={critical ? '#94192e' : '#7d1527'}
              strokeWidth="2"
              strokeLinecap="square"
              strokeLinejoin="miter"
            />
            <polygon points="33,13.5 35.5,16 33,18.5 30.5,16" fill="#F3D7DE" />
          </g>
        ) : (
          /* Centelha/raio astral de Ênfase (Opath) */
          <g>
            <polygon
              points="36.5,13 21.5,33.5 31.5,33.5 28.5,50 45,28.5 34.8,28.5"
              fill="#FCF7FB"
            />
            {/* Estrela-losango astral orbitando o raio */}
            <polygon points="46,16 48.2,18.2 46,20.4 43.8,18.2" fill="#E3D6E0" />
            <polygon points="19,42 21,44 19,46 17,44" fill="#E3D6E0" />
          </g>
        )}
      </svg>
    </div>
  );
}

export function VitalsAndTrackers({
  sheet,
  onUpdate,
  onOpenActiveEffects,
  onDeactivateEffect,
}: Props) {
  const { roll } = useDiceStore();
  const [showConditions, setShowConditions] = useState(false);
  const [pendingShadowRemaining, setPendingShadowRemaining] = useState<number | null>(null);
  const allConditions = dataRegistry.getConditions();

  useEffect(() => {
    if (pendingShadowRemaining === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setPendingShadowRemaining(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [pendingShadowRemaining]);

  const { session, computed } = sheet;
  const activeEffects = session.activeEffects ?? [];
  const effectGrantedConditions = Array.from(
    new Set(activeEffects.flatMap((e) => e.grantedConditionIds ?? []))
  ).filter((cid) => !session.activeConditionIds.includes(cid));
  const isMachucada = session.currentHp <= Math.floor(computed.maxHp / 2);

  const hpPercent =
    computed.maxHp > 0
      ? Math.max(0, Math.min(100, (session.currentHp / computed.maxHp) * 100))
      : 0;
  const hpTempPercent =
    computed.maxHp > 0 && session.tempHp > 0
      ? Math.max(8, Math.min(100, (session.tempHp / computed.maxHp) * 100))
      : 0;

  const epPercent =
    computed.maxEp > 0
      ? Math.max(0, Math.min(100, (session.currentEp / computed.maxEp) * 100))
      : 0;
  const epTempPercent =
    computed.maxEp > 0 && session.tempEp > 0
      ? Math.max(8, Math.min(100, (session.tempEp / computed.maxEp) * 100))
      : 0;

  const hitDiceRemaining = computed.totalHitDice - session.hitDiceUsed;
  const shadowPointsRemaining = Math.max(0, Math.min(5, 5 - session.shadowPointsSpent));

  const patchSession = (patch: Partial<SkyfallSheet['session']>) => {
    onUpdate({
      ...sheet,
      session: { ...session, ...patch },
    });
  };

  const adjustHp = (delta: number) => {
    if (delta < 0) {
      // Dano consome PV temporário primeiro (p. 22)
      let dmg = Math.abs(delta);
      let tempHp = session.tempHp;
      if (tempHp > 0) {
        const absorbed = Math.min(tempHp, dmg);
        tempHp -= absorbed;
        dmg -= absorbed;
      }
      patchSession({
        tempHp,
        currentHp: Math.max(0, session.currentHp - dmg),
      });
    } else {
      patchSession({
        currentHp: Math.min(computed.maxHp, session.currentHp + delta),
      });
    }
  };

  const adjustEp = (delta: number) => {
    if (delta < 0) {
      let cost = Math.abs(delta);
      let tempEp = session.tempEp;
      if (tempEp > 0) {
        const absorbed = Math.min(tempEp, cost);
        tempEp -= absorbed;
        cost -= absorbed;
      }
      patchSession({
        tempEp,
        currentEp: Math.max(0, session.currentEp - cost),
      });
    } else {
      patchSession({
        currentEp: Math.min(computed.maxEp, session.currentEp + delta),
      });
    }
  };

  const spendCatharsisForTempEp = async () => {
    if (session.catharsis <= 0) return;
    try {
      const res = await roll({
        label: 'Catarse → PE Temporários (1d6)',
        kind: 'catharsis',
        diceCount: 1,
        diceSides: 6,
        modifier: 0,
      });
      patchSession({
        catharsis: session.catharsis - 1,
        // Pontos temporários não acumulam — mantém o maior (p. 22)
        tempEp: Math.max(session.tempEp, res.total),
      });
    } catch {
      // Erro exibido no estado da bandeja de dados
    }
  };

  const toggleCondition = (id: string) => {
    const exists = session.activeConditionIds.includes(id);
    patchSession({
      activeConditionIds: exists
        ? session.activeConditionIds.filter((c) => c !== id)
        : [...session.activeConditionIds, id],
    });
  };

  return (
    <div className="space-y-3">
      {/* Linha Principal de Vitais: PV e PE lado a lado com identidade Skyfall */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* PV + PV Temp + Dados de Vida */}
        <section
          aria-label="Pontos de Vida"
          className={`skyfall-vital-card skyfall-vital-card-hp rounded-xl p-3.5 sm:p-4 flex flex-col justify-between gap-2.5 ${
            isMachucada ? 'ring-1 ring-danger/60' : ''
          }`}
        >
          {/* Cabeçalho acoplado ao topo da barra */}
          <div className="flex flex-wrap items-center justify-between gap-2 pl-1">
            <div className="flex items-center gap-2 min-w-0">
              <span
                aria-hidden="true"
                className="w-2 h-2 rotate-45 border border-danger bg-danger/20 shrink-0"
              />
              <SkyfallDisplayText
                text="Pontos de Vida"
                className="text-xs font-extrabold text-danger truncate"
              />
              {isMachucada && (
                <span className="skyfall-angled-tag bg-danger text-white px-2.5 py-0.5 text-[10px] font-display font-extrabold uppercase tracking-wider shadow-xs">
                  Machucada
                </span>
              )}
            </div>

            {/* Selo inclinado de Dados de Vida (DV) */}
            <div className="skyfall-angled-tag bg-crimson-box dark:bg-[#611529] text-crimson-box-foreground border-y border-crimson-ribbon/45 px-3 py-0.5 inline-flex items-center gap-1.5 text-[11px] font-display tracking-wider shadow-xs shrink-0">
              <span className="uppercase opacity-85 font-semibold">DV</span>
              <strong className="font-extrabold tabular-nums text-crimson-ribbon">
                {hitDiceRemaining}/{computed.totalHitDice}
              </strong>
            </div>
          </div>

          {/* Bloco Heroico: Emblema estilhaçado + Barra oblíqua de PV */}
          <div className="flex items-center gap-2.5 sm:gap-3">
            <VitalEmblem variant="hp" critical={isMachucada} />

            <div className="flex-1 min-w-0 skyfall-gauge-shadow">
              <div
                role="progressbar"
                aria-label="Pontos de Vida atuais"
                aria-valuenow={session.currentHp}
                aria-valuemin={0}
                aria-valuemax={computed.maxHp}
                className="skyfall-gauge-frame bg-crimson-box dark:bg-crimson-ribbon/80 p-[2.5px]"
              >
                <div className="skyfall-gauge-inner skyfall-gauge-track-hp relative h-[50px] sm:h-[54px] w-full overflow-hidden flex items-center justify-center">
                  {/* Preenchimento proporcional de PV */}
                  <div
                    className={`absolute inset-y-0 left-0 transition-all duration-300 ease-out ${
                      isMachucada
                        ? 'skyfall-gauge-fill-hp-critical'
                        : 'skyfall-gauge-fill-hp'
                    } ${hpPercent > 0 && hpPercent < 100 ? 'border-r border-rose-200/40' : ''}`}
                    style={{ width: `${hpPercent}%` }}
                  />

                  {/* Filete luminoso de PV Temporários */}
                  {hpTempPercent > 0 && (
                    <div
                      className="absolute bottom-0 left-0 h-[4px] bg-sky-300/95 shadow-[0_0_8px_rgba(125,211,252,0.85)] transition-all duration-300"
                      style={{ width: `${hpTempPercent}%` }}
                    />
                  )}

                  {/* Leitura central em alto contraste */}
                  <div className="relative z-10 flex items-baseline justify-center gap-1.5 text-[#fff9fb] [text-shadow:0_1px_4px_rgba(18,4,10,0.95)] select-none">
                    <span className="font-display text-xs sm:text-sm font-extrabold uppercase tracking-[0.14em] text-crimson-ribbon">
                      PV
                    </span>
                    <span className="font-display text-2xl sm:text-[26px] font-extrabold tabular-nums leading-none">
                      {session.currentHp}
                    </span>
                    <span className="font-display text-sm sm:text-base font-bold text-crimson-ribbon/90 tabular-nums">
                      /{computed.maxHp}
                    </span>
                    {session.tempHp > 0 && (
                      <span className="ml-1 inline-flex items-center gap-0.5 rounded bg-sky-400/25 border border-sky-200/70 px-1.5 py-0.5 text-[10px] font-display font-bold text-sky-100 leading-none">
                        <Shield className="w-2.5 h-2.5" />+{session.tempHp}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Controles rápidos angulares + PV Temporários */}
          <div className="flex items-center gap-1.5 pt-0.5">
            {[-5, -1, 1, 5].map((delta) => {
              const isDamage = delta < 0;
              return (
                <button
                  key={delta}
                  type="button"
                  onClick={() => adjustHp(delta)}
                  aria-label={`${isDamage ? 'Reduzir' : 'Aumentar'} ${Math.abs(delta)} PV`}
                  className={`skyfall-vital-btn flex-1 py-1.5 text-xs font-display font-bold tabular-nums transition cursor-pointer ${
                    isDamage
                      ? 'bg-danger/15 dark:bg-[#5e1427] text-danger dark:text-crimson-ribbon hover:bg-danger hover:text-white'
                      : 'bg-surface-elevated dark:bg-[#3a2033] text-foreground dark:text-emerald-200 hover:bg-emerald-700 hover:text-white dark:hover:bg-emerald-600'
                  }`}
                >
                  {delta > 0 ? `+${delta}` : delta}
                </button>
              );
            })}
            <label
              className="inline-flex items-center gap-1 rounded border border-danger/30 bg-surface-elevated/90 px-2 py-1 text-[10px] font-display font-bold uppercase tracking-wider text-muted focus-within:border-danger shrink-0"
              title="PV Temporários"
            >
              <span className="hidden sm:inline">Temp</span>
              <input
                type="number"
                min={0}
                value={session.tempHp}
                onChange={(e) =>
                  patchSession({ tempHp: Math.max(0, Number(e.target.value) || 0) })
                }
                aria-label="PV Temporários"
                className="w-10 bg-transparent text-xs font-bold text-foreground text-center tabular-nums focus:outline-none"
              />
            </label>
          </div>
        </section>

        {/* PE + PE Temp + Limite de Modificações */}
        <section
          aria-label="Pontos de Ênfase"
          className="skyfall-vital-card skyfall-vital-card-ep rounded-xl p-3.5 sm:p-4 flex flex-col justify-between gap-2.5"
        >
          {/* Cabeçalho acoplado ao topo da barra */}
          <div className="flex flex-wrap items-center justify-between gap-2 pl-1">
            <div className="flex items-center gap-2 min-w-0">
              <span
                aria-hidden="true"
                className="w-2 h-2 rotate-45 border border-primary dark:border-accent bg-primary/20 dark:bg-accent/20 shrink-0"
              />
              <SkyfallDisplayText
                text="Pontos de Ênfase"
                className="text-xs font-extrabold text-primary dark:text-accent truncate"
              />
            </div>

            {/* Selo inclinado de Modificação Máxima */}
            <div className="skyfall-angled-tag bg-plum-box dark:bg-primary/55 text-plum-box-foreground border-y border-plum-ribbon/45 px-3 py-0.5 inline-flex items-center gap-1.5 text-[11px] font-display tracking-wider shadow-xs shrink-0">
              <span className="uppercase opacity-85 font-semibold">Mod máx</span>
              <strong className="font-extrabold tabular-nums text-plum-ribbon">
                +{computed.maxModificationEp} PE
              </strong>
            </div>
          </div>

          {/* Bloco Heroico: Emblema estilhaçado + Barra oblíqua de PE */}
          <div className="flex items-center gap-2.5 sm:gap-3">
            <VitalEmblem variant="ep" />

            <div className="flex-1 min-w-0 skyfall-gauge-shadow">
              <div
                role="progressbar"
                aria-label="Pontos de Ênfase atuais"
                aria-valuenow={session.currentEp}
                aria-valuemin={0}
                aria-valuemax={computed.maxEp}
                className="skyfall-gauge-frame bg-plum-box dark:bg-plum-ribbon/80 p-[2.5px]"
              >
                <div className="skyfall-gauge-inner skyfall-gauge-track-ep relative h-[50px] sm:h-[54px] w-full overflow-hidden flex items-center justify-center">
                  {/* Preenchimento proporcional de PE */}
                  <div
                    className={`skyfall-gauge-fill-ep absolute inset-y-0 left-0 transition-all duration-300 ease-out ${
                      epPercent > 0 && epPercent < 100 ? 'border-r border-plum-ribbon/50' : ''
                    }`}
                    style={{ width: `${epPercent}%` }}
                  />

                  {/* Filete luminoso de PE Temporários */}
                  {epTempPercent > 0 && (
                    <div
                      className="absolute bottom-0 left-0 h-[4px] bg-amber-300/95 shadow-[0_0_8px_rgba(252,211,77,0.85)] transition-all duration-300"
                      style={{ width: `${epTempPercent}%` }}
                    />
                  )}

                  {/* Leitura central em alto contraste */}
                  <div className="relative z-10 flex items-baseline justify-center gap-1.5 text-[#fcf8fb] [text-shadow:0_1px_4px_rgba(18,5,18,0.95)] select-none">
                    <span className="font-display text-xs sm:text-sm font-extrabold uppercase tracking-[0.14em] text-plum-ribbon">
                      PE
                    </span>
                    <span className="font-display text-2xl sm:text-[26px] font-extrabold tabular-nums leading-none">
                      {session.currentEp}
                    </span>
                    <span className="font-display text-sm sm:text-base font-bold text-plum-ribbon/90 tabular-nums">
                      /{computed.maxEp}
                    </span>
                    {session.tempEp > 0 && (
                      <span className="ml-1 inline-flex items-center gap-0.5 rounded bg-amber-400/25 border border-amber-200/70 px-1.5 py-0.5 text-[10px] font-display font-bold text-amber-100 leading-none">
                        <Sparkles className="w-2.5 h-2.5" />+{session.tempEp}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Controles rápidos angulares + PE Temporários */}
          <div className="flex items-center gap-1.5 pt-0.5">
            {[-2, -1, 1, 2].map((delta) => {
              const isSpend = delta < 0;
              return (
                <button
                  key={delta}
                  type="button"
                  onClick={() => adjustEp(delta)}
                  aria-label={`${isSpend ? 'Gastar' : 'Recuperar'} ${Math.abs(delta)} PE`}
                  className={`skyfall-vital-btn flex-1 py-1.5 text-xs font-display font-bold tabular-nums transition cursor-pointer ${
                    isSpend
                      ? 'bg-primary/14 dark:bg-primary/45 text-primary dark:text-plum-ribbon hover:bg-primary hover:text-primary-foreground'
                      : 'bg-surface-elevated dark:bg-surface-elevated text-foreground dark:text-amber-200 hover:bg-plum-box hover:text-plum-box-foreground dark:hover:bg-primary'
                  }`}
                >
                  {delta > 0 ? `+${delta}` : delta}
                </button>
              );
            })}
            <label
              className="inline-flex items-center gap-1 rounded border border-primary/30 dark:border-accent/35 bg-surface-elevated/90 px-2 py-1 text-[10px] font-display font-bold uppercase tracking-wider text-muted focus-within:border-primary dark:focus-within:border-accent shrink-0"
              title="PE Temporários"
            >
              <span className="hidden sm:inline">Temp</span>
              <input
                type="number"
                min={0}
                value={session.tempEp}
                onChange={(e) =>
                  patchSession({ tempEp: Math.max(0, Number(e.target.value) || 0) })
                }
                aria-label="PE Temporários"
                className="w-10 bg-transparent text-xs font-bold text-foreground text-center tabular-nums focus:outline-none"
              />
            </label>
          </div>
        </section>
      </div>

      {/* Catarse + Sombra + Morte em faixa editorial horizontal */}
      <div className="skyfall-card rounded-xl px-4 py-3 space-y-2.5">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 md:gap-4 items-center">
          {/* Catarse */}
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs uppercase tracking-wider font-semibold text-accent">
              <Flame className="w-4 h-4" /> Catarse ({session.catharsis}/5)
            </span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                disabled={session.catharsis <= 0}
                onClick={() => patchSession({ catharsis: session.catharsis - 1 })}
                className="p-1 rounded border border-border bg-surface-elevated disabled:opacity-40 cursor-pointer"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                disabled={session.catharsis >= 5}
                onClick={() => patchSession({ catharsis: session.catharsis + 1 })}
                className="p-1 rounded border border-border bg-surface-elevated disabled:opacity-40 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                disabled={session.catharsis <= 0}
                onClick={spendCatharsisForTempEp}
                title="Gastar 1 Catarse para ganhar 1d6 PE Temporários (ação livre)"
                className="px-2 py-1 rounded bg-accent text-accent-foreground text-[11px] font-bold disabled:opacity-40 cursor-pointer"
              >
                → 1d6 PE
              </button>
            </div>
          </div>

          {/* Pontos de Sombra (começa em 5/5 e diminui irreversivelmente conforme usa) */}
          <div className="flex items-center justify-between md:justify-center gap-3 md:border-x md:border-border/60 md:px-4">
            <span className="text-[11px] font-semibold text-muted flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-primary dark:text-accent" /> Sombra (
              {shadowPointsRemaining}/5)
            </span>
            <div className="flex gap-1.5">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  aria-label={`Ponto de Sombra ${n}`}
                  aria-pressed={n <= shadowPointsRemaining}
                  onClick={() => {
                    const nextRemaining = shadowPointsRemaining === n ? n - 1 : n;
                    if (nextRemaining < shadowPointsRemaining) {
                      setPendingShadowRemaining(nextRemaining);
                    } else {
                      patchSession({
                        shadowPointsSpent: 5 - nextRemaining,
                      });
                    }
                  }}
                  className={`w-5 h-5 rounded-full border transition cursor-pointer ${
                    n <= shadowPointsRemaining
                      ? 'bg-purple-600 border-purple-300'
                      : 'bg-surface-elevated border-border hover:border-purple-400'
                  }`}
                  title={
                    shadowPointsRemaining === n
                      ? `Usar 1 Ponto de Sombra (${n - 1}/5 restantes)`
                      : `Definir Pontos de Sombra em ${n}/5`
                  }
                />
              ))}
            </div>
          </div>

          {/* Testes de Morte (3) */}
          <div className="flex items-center justify-between md:justify-end gap-3">
            <span className="text-[11px] font-semibold text-muted flex items-center gap-1">
              <Skull className="w-3.5 h-3.5 text-danger" /> Morte ({session.deathSavesFailed}/3)
            </span>
            <div className="flex gap-1.5">
              {[1, 2, 3].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() =>
                    patchSession({
                      deathSavesFailed: session.deathSavesFailed === n ? n - 1 : n,
                    })
                  }
                  className={`w-5 h-5 rounded-full border transition cursor-pointer ${
                    n <= session.deathSavesFailed
                      ? 'bg-red-600 border-red-300'
                      : 'bg-surface-elevated border-border hover:border-red-400'
                  }`}
                  title={`Falha de Morte ${n}`}
                />
              ))}
            </div>
          </div>
        </div>

        {computed.shadowHealingStatus !== 'normal' && (
          <p className="text-[11px] text-primary dark:text-purple-300 font-semibold flex items-center gap-1 pt-1 border-t border-border/50">
            <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
            {computed.shadowHealingStatus === 'blocked'
              ? 'Sombra em 0/5 (5 pontos gastos): não recupera PV por fontes mágicas!'
              : `Sombra em ${shadowPointsRemaining}/5 (${session.shadowPointsSpent} pontos gastos): cura mágica reduzida à metade.`}
          </p>
        )}
      </div>

      {/* Campo de Efeitos Ativos */}
      <section
        aria-label="Efeitos Ativos"
        className={`skyfall-card rounded-xl px-4 py-2.5 flex flex-wrap items-center gap-2 transition ${
          activeEffects.length > 0
            ? 'border-primary/50 dark:border-accent/55 bg-primary/5 dark:bg-primary/15'
            : ''
        }`}
      >
        <button
          type="button"
          onClick={() => onOpenActiveEffects?.('active')}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-primary dark:text-accent hover:underline cursor-pointer"
        >
          <span
            aria-hidden="true"
            className="w-1.5 h-1.5 rotate-45 border border-primary dark:border-accent bg-primary/20 dark:bg-accent/20 shrink-0"
          />
          <Sparkles className="w-3.5 h-3.5 text-primary dark:text-accent" />
          Efeitos Ativos ({activeEffects.length})
        </button>

        {activeEffects.length === 0 ? (
          <span className="text-xs text-muted">
            Nenhum efeito temporário ativo.
          </span>
        ) : (
          activeEffects.map((effect) => {
            const badges = summarizeActiveEffectBadges(effect);
            const summary = badges.length > 0 ? ` (${badges.join(', ')})` : '';
            return (
              <span
                key={effect.id}
                title={effect.description || effect.name}
                className="inline-flex items-center gap-1.5 pl-2.5 pr-1.5 py-0.5 rounded-full bg-primary text-primary-foreground border border-accent/50 text-xs font-semibold shadow-xs"
              >
                <span>
                  {effect.name}
                  {summary && (
                    <span className="opacity-90 font-normal">{summary}</span>
                  )}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    onDeactivateEffect
                      ? onDeactivateEffect(effect.id)
                      : patchSession({
                          activeEffects: activeEffects.filter((e) => e.id !== effect.id),
                        })
                  }
                  aria-label={`Desativar efeito ${effect.name}`}
                  title={`Desativar ${effect.name}`}
                  className="p-0.5 rounded-full hover:bg-black/20 cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            );
          })
        )}

        {onOpenActiveEffects && (
          <button
            type="button"
            onClick={() => onOpenActiveEffects(activeEffects.length > 0 ? 'active' : 'add')}
            className="ml-auto inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-border bg-surface-elevated text-[11px] font-semibold text-foreground hover:border-primary dark:hover:border-accent hover:text-primary dark:hover:text-accent transition cursor-pointer"
          >
            <Plus className="w-3 h-3" /> Gerenciar
          </button>
        )}
      </section>

      {/* Condições Ativas */}
      <div className="skyfall-card rounded-xl px-4 py-2.5 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setShowConditions((v) => !v)}
          className="text-xs font-semibold text-primary dark:text-accent hover:underline cursor-pointer"
        >
          Condições ({session.activeConditionIds.length + effectGrantedConditions.length}){' '}
          {showConditions ? '▲' : '▼'}
        </button>

        {session.activeConditionIds.map((id) => {
          const cond = dataRegistry.getConditionById(id);
          return (
            <button
              key={id}
              type="button"
              onClick={() => toggleCondition(id)}
              title={cond?.description}
              className="px-2 py-0.5 rounded-full bg-primary text-primary-foreground border border-accent/50 text-xs font-medium cursor-pointer"
            >
              {cond?.name ?? id} ×
            </button>
          );
        })}

        {effectGrantedConditions.map((id) => {
          const cond = dataRegistry.getConditionById(id);
          return (
            <button
              key={`fx-${id}`}
              type="button"
              onClick={() => onOpenActiveEffects?.('active')}
              title={`${cond?.description ?? ''} (Concedida por um Efeito Ativo)`}
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-plum-ribbon/85 text-plum-ribbon-foreground dark:bg-primary/30 dark:text-accent border border-primary/30 dark:border-accent/40 text-xs font-semibold cursor-pointer"
            >
              <Sparkles className="w-3 h-3 text-primary dark:text-accent" />
              {cond?.name ?? id}
            </button>
          );
        })}

        {showConditions && (
          <div className="w-full pt-2 mt-1 border-t border-border flex flex-wrap gap-1.5">
            {allConditions.map((cond) => {
              const active = session.activeConditionIds.includes(cond.id);
              return (
                <button
                  key={cond.id}
                  type="button"
                  onClick={() => toggleCondition(cond.id)}
                  title={cond.description}
                  className={`px-2.5 py-1 rounded text-xs border cursor-pointer ${
                    active
                      ? 'bg-primary text-primary-foreground border-accent'
                      : 'bg-surface-elevated border-border text-muted hover:text-foreground'
                  }`}
                >
                  {cond.name}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Modal de confirmação para gastar Ponto de Sombra */}
      {pendingShadowRemaining !== null && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/65 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="shadow-confirm-modal-title"
          onClick={() => setPendingShadowRemaining(null)}
        >
          <div
            className="skyfall-card w-full max-w-md rounded-xl shadow-2xl overflow-hidden border border-purple-500/40"
            onClick={(e) => e.stopPropagation()}
          >
            <header className="px-5 pt-4 pb-3 space-y-3 bg-surface">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 min-w-0">
                  <Sparkles className="w-4 h-4 text-purple-500 dark:text-purple-300 shrink-0" />
                  <h2
                    id="shadow-confirm-modal-title"
                    className="text-base sm:text-lg font-extrabold text-primary dark:text-accent truncate"
                  >
                    <SkyfallDisplayText text="Ceder Ponto de Sombra" />
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setPendingShadowRemaining(null)}
                  aria-label="Fechar confirmação de Sombra"
                  className="p-1 text-muted hover:text-foreground cursor-pointer shrink-0"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <DiamondDivider className="opacity-65" />
            </header>

            <div className="px-5 py-4 space-y-3 bg-surface">
              <p className="text-sm font-medium text-foreground leading-relaxed">
                Tem certeza que deseja ceder uma parte da sua sombra para a Mãe do Coração Ardente?
              </p>
              <p className="font-book italic text-xs text-muted">
                “Afinal de contas, qual uso você tem para sua sombra?”
              </p>
              <p className="text-xs text-muted">
                Pontos de Sombra:{' '}
                <strong className="text-foreground tabular-nums">
                  {shadowPointsRemaining}/5 → {pendingShadowRemaining}/5
                </strong>
              </p>
              {pendingShadowRemaining === 0 ? (
                <p className="text-xs text-primary dark:text-purple-300 font-semibold flex items-center gap-1.5 rounded-md border border-purple-500/35 bg-purple-500/10 px-3 py-2">
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                  Ao chegar em 0/5, você não poderá mais recuperar PV por fontes mágicas!
                </p>
              ) : pendingShadowRemaining <= 2 ? (
                <p className="text-xs text-primary dark:text-purple-300 font-semibold flex items-center gap-1.5 rounded-md border border-purple-500/35 bg-purple-500/10 px-3 py-2">
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                  Com 2/5 ou menos de Sombra, sua cura mágica é reduzida à metade.
                </p>
              ) : null}
            </div>

            <footer className="px-5 py-3 border-t border-border bg-surface-elevated/60 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setPendingShadowRemaining(null)}
                className="px-4 py-1.5 rounded-md border border-border bg-surface text-xs font-semibold text-muted hover:text-foreground hover:border-primary/40 dark:hover:border-accent/40 transition cursor-pointer"
              >
                Não
              </button>
              <button
                type="button"
                onClick={() => {
                  patchSession({
                    shadowPointsSpent: 5 - pendingShadowRemaining,
                  });
                  setPendingShadowRemaining(null);
                }}
                className="inline-flex items-center gap-1.5 px-5 py-1.5 rounded-md bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold shadow-xs transition cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                Sim
              </button>
            </footer>
          </div>
        </div>
      )}
    </div>
  );
}
