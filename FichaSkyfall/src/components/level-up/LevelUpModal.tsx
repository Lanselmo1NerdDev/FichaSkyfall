import { useEffect, useState } from 'react';
import { ArrowUpCircle, Check, Loader2, X } from 'lucide-react';
import { dataRegistry } from '@/data/registry';
import { rulesApi } from '@/services';
import type {
  AttributeKey,
  ClassId,
  LevelUpOptionsResult,
  LevelUpSelection,
  OccultistTraditionId,
  SkyfallSheet,
  SpellcastingAttributeKey,
} from '@/types';
import { ATTRIBUTE_KEYS } from '@/types';

interface Props {
  sheet: SkyfallSheet;
  onConfirm: (next: SkyfallSheet) => void | Promise<void>;
  onClose: () => void;
}

export function LevelUpModal({ sheet, onConfirm, onClose }: Props) {
  const initialClassId = sheet.classLevels[0]?.classId ?? 'combatente';
  const [chosenClassId, setChosenClassId] = useState<ClassId>(initialClassId);
  const [hpGainMethod, setHpGainMethod] = useState<'fixed' | 'roll'>('fixed');
  const [hpRollValue, setHpRollValue] = useState<number>(6);
  const [chosenPathId, setChosenPathId] = useState<string>('');
  const [advancedMode, setAdvancedMode] = useState<'advance' | 'second_path'>('advance');
  const [heroiAttr, setHeroiAttr] = useState<AttributeKey>('CON');
  const [chosenTalentId, setChosenTalentId] = useState<string>('');
  const [talentAttr, setTalentAttr] = useState<AttributeKey>('FOR');
  const [occultistTradition, setOccultistTradition] =
    useState<OccultistTraditionId>('foco');
  const [spellcastingAttr, setSpellcastingAttr] =
    useState<SpellcastingAttributeKey>('INT');
  const [selectedSpells, setSelectedSpells] = useState<string[]>([]);

  const [options, setOptions] = useState<LevelUpOptionsResult | null>(null);
  const [loadingReqs, setLoadingReqs] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoadingReqs(true);
    setError(null);
    rulesApi
      .getLevelUpOptions(sheet, chosenClassId)
      .then((res) => {
        if (!cancelled) setOptions(res);
      })
      .catch((err) => {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : 'Erro ao carregar regras de subida de nível.'
          );
        }
      })
      .finally(() => {
        if (!cancelled) setLoadingReqs(false);
      });
    return () => {
      cancelled = true;
    };
  }, [sheet, chosenClassId]);

  const reqs = options?.requirements;
  const availableTalents = options?.eligibleTalents ?? [];
  const allPaths = options?.availablePaths ?? dataRegistry.getPaths();
  const clsDef = dataRegistry.getClassById(chosenClassId);
  const isAttrTalent = chosenTalentId.includes('aumento-atributo');

  const canSubmit = (() => {
    if (!reqs || loadingReqs || submitting) return false;
    if (reqs.needsPathSelection && !chosenPathId) return false;
    if (
      reqs.needsAdvancedOrSecondPath &&
      advancedMode === 'second_path' &&
      !chosenPathId
    ) {
      return false;
    }
    if (reqs.needsTalentSelection && !chosenTalentId) return false;
    return true;
  })();

  const handleConfirm = async () => {
    if (!reqs || !canSubmit) return;
    setSubmitting(true);
    setError(null);
    try {
      const selection: LevelUpSelection = {
        classId: chosenClassId,
        hpGainMethod,
        hpRollValue: hpGainMethod === 'roll' ? hpRollValue : undefined,
        chosenPathId:
          reqs.needsPathSelection ||
          (reqs.needsAdvancedOrSecondPath && advancedMode === 'second_path')
            ? chosenPathId
            : undefined,
        advancedPathId:
          reqs.needsAdvancedOrSecondPath && advancedMode === 'advance'
            ? sheet.pathIds[0]
            : undefined,
        heroiAvancadoAttribute:
          reqs.needsAdvancedOrSecondPath && advancedMode === 'advance'
            ? heroiAttr
            : undefined,
        chosenTalentId: reqs.needsTalentSelection ? chosenTalentId : undefined,
        talentAttributeIncrease:
          reqs.needsTalentSelection && isAttrTalent ? talentAttr : undefined,
        occultistTradition: reqs.needsOccultistSetup ? occultistTradition : undefined,
        spellcastingAttribute: reqs.needsOccultistSetup ? spellcastingAttr : undefined,
        learnedSpellIds: selectedSpells,
      };

      const next = await rulesApi.applyLevelUp(sheet, selection);
      await onConfirm(next);
      onClose();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Erro ao aplicar subida de nível no backend.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-xs">
      <div className="w-full max-w-2xl max-h-[90vh] flex flex-col rounded-lg border border-border bg-surface shadow-2xl">
        <header className="flex items-center justify-between px-5 py-4 border-b border-border bg-surface-elevated">
          <div className="flex items-center gap-2">
            <ArrowUpCircle className="w-5 h-5 text-accent" />
            <div>
              <h2 className="font-display text-lg font-bold">
                Subir para o Nível {reqs?.nextCharacterLevel ?? sheet.level + 1}
              </h2>
              <p className="text-xs text-muted">
                +3 Pontos de Ênfase · Novo Dado de Vida · Regras oficiais do Livro 1.0
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-muted hover:text-foreground cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </header>

        <div className="flex-1 overflow-y-auto p-5 space-y-5 text-sm">
          {error && (
            <p className="text-xs text-red-400 bg-red-950/30 border border-red-500/40 rounded p-2.5">
              {error}
            </p>
          )}

          {loadingReqs && !reqs ? (
            <div className="py-12 flex items-center justify-center gap-2 text-xs text-muted">
              <Loader2 className="w-4 h-4 animate-spin text-accent" />
              Consultando requisitos de nível no backend...
            </div>
          ) : (
            reqs && (
              <>
                {/* Escolha de Classe (Multiclasse liberada no nv.3+) */}
                <div className="space-y-2">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-accent">
                    Classe deste Nível{' '}
                    {reqs.canMulticlass
                      ? '(Multiclasse liberada!)'
                      : '(Multiclasse libera no nv. 3)'}
                  </h3>
                  <div className="grid grid-cols-3 gap-2">
                    {dataRegistry.getClasses().map((cls) => {
                      const disabled = !reqs.canMulticlass && cls.id !== initialClassId;
                      const active = chosenClassId === cls.id;
                      return (
                        <button
                          key={cls.id}
                          type="button"
                          disabled={disabled}
                          onClick={() => setChosenClassId(cls.id)}
                          className={`rounded-md border p-3 text-left transition ${
                            active
                              ? 'border-accent bg-primary/25'
                              : disabled
                                ? 'opacity-40 border-border cursor-not-allowed'
                                : 'border-border bg-surface-elevated hover:border-accent/50 cursor-pointer'
                          }`}
                        >
                          <div className="font-display font-bold text-sm">{cls.name}</div>
                          <div className="text-[11px] text-muted">
                            DV 1d{cls.hitDie} (fixo +{cls.hpPerLevelFixed})
                          </div>
                        </button>
                      );
                    })}
                  </div>
                  {reqs.isFirstLevelInMulticlass && clsDef && (
                    <p className="text-xs text-accent bg-accent/10 border border-accent/30 rounded p-2.5">
                      <strong>Benefício de 1º Nível (Multiclasse):</strong>{' '}
                      {clsDef.multiclassFirstLevelBenefit}
                    </p>
                  )}
                </div>

                {/* Ganho de PV */}
                {clsDef && (
                  <div className="space-y-2">
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-accent">
                      Pontos de Vida (+ CON{' '}
                      {sheet.computed.effectiveAttributes.CON >= 0
                        ? `+${sheet.computed.effectiveAttributes.CON}`
                        : sheet.computed.effectiveAttributes.CON}
                      )
                    </h3>
                    <div className="flex flex-wrap gap-2 items-center">
                      <button
                        type="button"
                        onClick={() => setHpGainMethod('fixed')}
                        className={`px-3 py-1.5 rounded border text-xs font-semibold cursor-pointer ${
                          hpGainMethod === 'fixed'
                            ? 'bg-primary text-primary-foreground border-accent'
                            : 'bg-surface-elevated border-border'
                        }`}
                      >
                        Valor Fixo (+{clsDef.hpPerLevelFixed})
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          setHpGainMethod('roll');
                          try {
                            const roll = await rulesApi.rollDice({
                              label: `PV 1d${clsDef.hitDie}`,
                              kind: 'custom',
                              modifier: 0,
                              diceCount: 1,
                              diceSides: clsDef.hitDie,
                            });
                            setHpRollValue(roll.chosenRoll);
                          } catch {
                            setHpRollValue(clsDef.hpPerLevelFixed);
                          }
                        }}
                        className={`px-3 py-1.5 rounded border text-xs font-semibold cursor-pointer ${
                          hpGainMethod === 'roll'
                            ? 'bg-primary text-primary-foreground border-accent'
                            : 'bg-surface-elevated border-border'
                        }`}
                      >
                        Rolar 1d{clsDef.hitDie}
                      </button>
                      {hpGainMethod === 'roll' && (
                        <input
                          type="number"
                          min={1}
                          max={clsDef.hitDie}
                          value={hpRollValue}
                          onChange={(e) => setHpRollValue(Number(e.target.value) || 1)}
                          className="w-16 rounded border border-border bg-surface-elevated px-2 py-1 text-center font-bold text-xs"
                        />
                      )}
                    </div>
                  </div>
                )}

                {/* Setup de Ocultista em Multiclasse */}
                {reqs.needsOccultistSetup && (
                  <div className="rounded-lg border border-accent/40 bg-surface-elevated p-3 space-y-3">
                    <h3 className="text-xs font-semibold uppercase text-accent">
                      Configuração de Ocultista (1º Nível)
                    </h3>
                    <div className="flex flex-wrap gap-3 text-xs">
                      <label className="space-y-1">
                        <span className="text-muted block">Atributo-Chave</span>
                        <select
                          value={spellcastingAttr}
                          onChange={(e) =>
                            setSpellcastingAttr(e.target.value as SpellcastingAttributeKey)
                          }
                          className="rounded border border-border bg-surface px-2 py-1"
                        >
                          <option value="INT">INT</option>
                          <option value="SAB">SAB</option>
                          <option value="CAR">CAR</option>
                        </select>
                      </label>
                      <label className="space-y-1">
                        <span className="text-muted block">Tradição Ocultista</span>
                        <select
                          value={occultistTradition}
                          onChange={(e) =>
                            setOccultistTradition(e.target.value as OccultistTraditionId)
                          }
                          className="rounded border border-border bg-surface px-2 py-1"
                        >
                          <option value="foco">Tradição do Foco</option>
                          <option value="inata">Tradição Inata</option>
                          <option value="invocacao">Tradição da Invocação</option>
                        </select>
                      </label>
                    </div>
                  </div>
                )}

                {/* Escolha de Trilha (Nv. 2) */}
                {reqs.needsPathSelection && (
                  <div className="space-y-2">
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-accent">
                      Escolha sua Trilha (Obrigatória no 2º Nível — 18 Trilhas Modulares)
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-56 overflow-y-auto pr-1">
                      {allPaths.map((p) => (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => setChosenPathId(p.id)}
                          className={`text-left rounded border p-2.5 text-xs cursor-pointer ${
                            chosenPathId === p.id
                              ? 'border-accent bg-primary/25'
                              : 'border-border bg-surface-elevated hover:border-accent/50'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <strong className="text-sm">{p.name}</strong>
                            <span className="capitalize text-[10px] text-muted">
                              {p.category}
                            </span>
                          </div>
                          <p className="text-muted mt-1 line-clamp-2">{p.summary}</p>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Nível 7: Trilha Avançada OU 2ª Trilha */}
                {reqs.needsAdvancedOrSecondPath && (
                  <div className="space-y-3 rounded-lg border border-accent/40 bg-surface-elevated p-3.5">
                    <h3 className="text-xs font-semibold uppercase text-accent">
                      Nível 7 — Trilha Avançada ou Multitrilha
                    </h3>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setAdvancedMode('advance')}
                        className={`px-3 py-1.5 rounded border text-xs font-semibold cursor-pointer ${
                          advancedMode === 'advance'
                            ? 'bg-primary text-primary-foreground border-accent'
                            : 'bg-surface border-border'
                        }`}
                      >
                        Aprofundar Trilha Atual (+1 Atributo)
                      </button>
                      <button
                        type="button"
                        onClick={() => setAdvancedMode('second_path')}
                        className={`px-3 py-1.5 rounded border text-xs font-semibold cursor-pointer ${
                          advancedMode === 'second_path'
                            ? 'bg-primary text-primary-foreground border-accent'
                            : 'bg-surface border-border'
                        }`}
                      >
                        Escolher 2ª Trilha (Multitrilha)
                      </button>
                    </div>

                    {advancedMode === 'advance' ? (
                      <label className="text-xs flex items-center gap-2">
                        Herói Avançado (+1 em um atributo, máx. +5):
                        <select
                          value={heroiAttr}
                          onChange={(e) => setHeroiAttr(e.target.value as AttributeKey)}
                          className="rounded border border-border bg-surface px-2 py-1 font-bold"
                        >
                          {ATTRIBUTE_KEYS.map((a) => (
                            <option key={a} value={a}>
                              {a} ({sheet.baseAttributes[a]})
                            </option>
                          ))}
                        </select>
                      </label>
                    ) : (
                      <select
                        value={chosenPathId}
                        onChange={(e) => setChosenPathId(e.target.value)}
                        className="w-full rounded border border-border bg-surface px-2.5 py-2 text-xs"
                      >
                        <option value="">Selecione a 2ª Trilha...</option>
                        {allPaths
                          .filter((p) => !sheet.pathIds.includes(p.id))
                          .map((p) => (
                            <option key={p.id} value={p.id}>
                              {p.name} ({p.category})
                            </option>
                          ))}
                      </select>
                    )}
                  </div>
                )}

                {/* Talento Adquirido / Talento Expandido */}
                {reqs.needsTalentSelection && (
                  <div className="space-y-2">
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-accent">
                      {reqs.grantsExpandedTalent
                        ? 'Talento Expandido (2º nível em Multiclasse)'
                        : 'Talento Adquirido'}
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-52 overflow-y-auto pr-1">
                      {availableTalents.map((t) => (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => setChosenTalentId(t.id)}
                          className={`text-left rounded border p-2.5 text-xs cursor-pointer ${
                            chosenTalentId === t.id
                              ? 'border-accent bg-primary/25'
                              : 'border-border bg-surface-elevated hover:border-accent/50'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-1">
                            <strong>{t.name}</strong>
                            {chosenTalentId === t.id && (
                              <Check className="w-3.5 h-3.5 text-accent" />
                            )}
                          </div>
                          <p className="text-muted mt-0.5 line-clamp-2">{t.description}</p>
                        </button>
                      ))}
                    </div>
                    {isAttrTalent && (
                      <label className="text-xs flex items-center gap-2 pt-1">
                        Escolha o atributo para +1 (máx. +5):
                        <select
                          value={talentAttr}
                          onChange={(e) => setTalentAttr(e.target.value as AttributeKey)}
                          className="rounded border border-border bg-surface-elevated px-2 py-1 font-bold"
                        >
                          {ATTRIBUTE_KEYS.map((a) => (
                            <option key={a} value={a}>
                              {a} ({sheet.baseAttributes[a]})
                            </option>
                          ))}
                        </select>
                      </label>
                    )}
                  </div>
                )}

                {/* Novas Magias de Ocultista */}
                {reqs.newSpellsCount > 0 && (
                  <div className="space-y-2">
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-accent">
                      Novas Magias ({selectedSpells.length}/{reqs.newSpellsCount} — até Camada{' '}
                      {reqs.maxSpellLayerAvailable})
                    </h3>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 max-h-40 overflow-y-auto">
                      {dataRegistry
                        .getSpells()
                        .filter(
                          (s) =>
                            s.layer !== 'truque' &&
                            !sheet.spellIds.includes(s.id) &&
                            (reqs.maxSpellLayerAvailable === 'profunda' ||
                              (reqs.maxSpellLayerAvailable === 'rasa' &&
                                s.layer !== 'profunda') ||
                              s.layer === 'superficial')
                        )
                        .map((s) => {
                          const picked = selectedSpells.includes(s.id);
                          return (
                            <button
                              key={s.id}
                              type="button"
                              onClick={() =>
                                setSelectedSpells((prev) =>
                                  picked
                                    ? prev.filter((id) => id !== s.id)
                                    : prev.length < reqs.newSpellsCount
                                      ? [...prev, s.id]
                                      : prev
                                )
                              }
                              className={`text-left rounded border p-2 text-xs cursor-pointer ${
                                picked
                                  ? 'border-accent bg-primary/25'
                                  : 'border-border bg-surface-elevated'
                              }`}
                            >
                              <div className="font-semibold truncate">{s.name}</div>
                              <div className="text-[10px] text-muted capitalize">
                                {s.layer}
                              </div>
                            </button>
                          );
                        })}
                    </div>
                  </div>
                )}
              </>
            )
          )}
        </div>

        <footer className="p-4 border-t border-border bg-surface-elevated flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded border border-border text-xs font-semibold cursor-pointer"
          >
            Cancelar
          </button>
          <button
            type="button"
            disabled={!canSubmit}
            onClick={() => void handleConfirm()}
            className="inline-flex items-center gap-1.5 px-5 py-2 rounded bg-accent text-accent-foreground text-xs font-bold disabled:opacity-40 cursor-pointer"
          >
            {submitting ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <ArrowUpCircle className="w-4 h-4" />
            )}
            Confirmar Nível {reqs?.nextCharacterLevel ?? sheet.level + 1}
          </button>
        </footer>
      </div>
    </div>
  );
}
