import { useState } from 'react';
import {
  AlertTriangle,
  Globe,
  Loader2,
  Sparkles,
  Swords,
  User,
  Users,
  X,
} from 'lucide-react';
import type { SkyfallSheet } from '@/types';
import {
  dataRegistry,
  getAvailableEp,
  getEligibleSecondaryWeaponsForSheet,
  getUnlockedAreaShapeChoices,
  summarizeActiveEffectBadges,
  type CatalogActiveEffectSpec,
  type ResolvedActivationOption,
  type SecondaryWeaponCandidate,
} from '@/data';
import type { CampaignAllyTarget } from '@/services';
import {
  DiamondDivider,
  SkyfallDisplayText,
} from '@/components/ui/SkyfallOrnaments';

export type ActivationTargetChoice =
  | { kind: 'self' }
  | { kind: 'external' }
  | { kind: 'ally'; ally: CampaignAllyTarget };

interface Props {
  sheet: SkyfallSheet;
  spec: CatalogActiveEffectSpec;
  options: ResolvedActivationOption[];
  spendEp: boolean;
  campaignAllies?: CampaignAllyTarget[];
  loadingCampaignAllies?: boolean;
  onConfirm: (
    chosenOption: ResolvedActivationOption,
    chosenTarget: ActivationTargetChoice,
    chosenSecondaryWeapon?: SecondaryWeaponCandidate
  ) => void;
  onClose: () => void;
}

export function ActivationOptionsModal({
  sheet,
  spec,
  options,
  spendEp,
  campaignAllies = [],
  loadingCampaignAllies = false,
  onConfirm,
  onClose,
}: Props) {
  const isTargetable = spec.targetMode === 'choose_target';
  const isSecondaryWeaponAttack = Boolean(spec.secondaryWeaponAttackMode);
  const secondaryWeapons = spec.secondaryWeaponAttackMode
    ? getEligibleSecondaryWeaponsForSheet(sheet, spec.secondaryWeaponAttackMode)
    : [];
  const unlockedAreaShapes = getUnlockedAreaShapeChoices(sheet, spec);
  const hasAreaShapeSelector = unlockedAreaShapes.length > 1;
  const firstAffordable = options.find((o) => o.canAfford) ?? options[0];
  const [selectedId, setSelectedId] = useState<string>(firstAffordable?.id ?? 'base');
  const [selectedAreaShapeId, setSelectedAreaShapeId] = useState<string>(
    unlockedAreaShapes[0]?.id ?? ''
  );
  // Para habilidades/magias com escolha de alvo, nunca seleciona automaticamente o próprio usuário
  const [selectedTargetKey, setSelectedTargetKey] = useState<string>(
    isTargetable ? 'external' : 'self'
  );
  const [selectedWeaponId, setSelectedWeaponId] = useState<string>(
    secondaryWeapons[0]?.item.instanceId ?? ''
  );

  const selectedOption =
    options.find((o) => o.id === selectedId) ?? firstAffordable;
  const selectedSecondaryWeapon = isSecondaryWeaponAttack
    ? secondaryWeapons.find((w) => w.item.instanceId === selectedWeaponId) ??
      secondaryWeapons[0]
    : undefined;
  const availableEp = getAvailableEp(sheet);
  const hasPaidEnhancement = options.some((o) => o.extraEpCost > 0);
  const removableConditionIds = selectedOption?.resolvedSpec.removeConditionIds ?? spec.removeConditionIds ?? [];

  const getMatchingRemovableConditions = (activeConds: readonly string[]): string[] => {
    if (removableConditionIds.length === 0) return [];
    const set = new Set(activeConds);
    return removableConditionIds
      .filter((cid) => set.has(cid))
      .map((cid) => dataRegistry.getConditionById(cid)?.name ?? cid);
  };

  const selfRemovableMatches = getMatchingRemovableConditions(
    sheet.session.activeConditionIds ?? []
  );

  const resolveSelectedTarget = (): ActivationTargetChoice => {
    if (!isTargetable || selectedTargetKey === 'self') {
      return { kind: 'self' };
    }
    if (selectedTargetKey.startsWith('ally:')) {
      const targetSheetId = selectedTargetKey.slice('ally:'.length);
      const found = campaignAllies.find((a) => a.sheetId === targetSheetId);
      if (found) {
        return { kind: 'ally', ally: found };
      }
    }
    return { kind: 'external' };
  };

  const chosenTarget = resolveSelectedTarget();
  const canConfirm = Boolean(
    selectedOption &&
      selectedOption.canAfford &&
      (!isSecondaryWeaponAttack || selectedSecondaryWeapon)
  );
  const confirmButtonLabel = isSecondaryWeaponAttack
    ? 'Atacar com Arma Secundária'
    : chosenTarget.kind === 'ally'
      ? `Aplicar em ${chosenTarget.ally.name}`
      : chosenTarget.kind === 'self' && isTargetable
        ? 'Aplicar em Você'
        : 'Usar';

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 backdrop-blur-xs p-3 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="activation-options-modal-title"
    >
      <div className="skyfall-card w-full max-w-lg rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
        {/* Cabeçalho editorial Skyfall */}
        <header className="px-5 pt-4 pb-3 space-y-3 bg-surface">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 min-w-0">
              <Sparkles className="w-4 h-4 text-primary dark:text-accent shrink-0" />
              <h2
                id="activation-options-modal-title"
                className="text-base sm:text-lg font-extrabold text-primary dark:text-accent truncate"
              >
                <SkyfallDisplayText text={`Usar ${spec.name}`} />
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Fechar seleção de habilidade"
              className="p-1 text-muted hover:text-foreground cursor-pointer shrink-0"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          <DiamondDivider className="opacity-65" />
        </header>

        {/* Corpo: descrição, PE atual, seleção de alvo e opções/modificações */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
          {spec.description && (
            <p className="text-sm text-muted leading-relaxed">{spec.description}</p>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted">
            <span>
              PE atual:{' '}
              <strong className="text-primary dark:text-accent tabular-nums">
                {sheet.session.currentEp}
              </strong>
              {sheet.session.tempEp > 0 && (
                <span className="text-foreground font-semibold">
                  {' '}
                  (+{sheet.session.tempEp} temp · Total: {availableEp})
                </span>
              )}
            </span>

            {hasPaidEnhancement && (
              <span className="skyfall-angled-tag bg-plum-box dark:bg-[#531d47] text-plum-box-foreground border-y border-plum-ribbon/40 px-2.5 py-0.5 text-[10px] font-display font-bold uppercase tracking-wider">
                Mod máx +{sheet.computed.maxModificationEp} PE
              </span>
            )}
          </div>

          {/* Seleção de Alvo (quando aplicável a outra criatura / aliado) */}
          {isTargetable && (
            <div className="space-y-2 pt-1">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-display font-bold uppercase tracking-wider text-primary dark:text-accent flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5" />
                  Alvo da Habilidade
                </span>
                {loadingCampaignAllies && (
                  <span className="inline-flex items-center gap-1 text-[11px] text-muted">
                    <Loader2 className="w-3 h-3 animate-spin" />
                    Carregando aliados...
                  </span>
                )}
              </div>

              <div
                role="radiogroup"
                aria-label={`Escolher alvo para ${spec.name}`}
                className="space-y-1.5"
              >
                {/* Opção 1 (padrão): Outro alvo externo / mesa / NPC */}
                <label
                  className={`flex items-start gap-3 rounded-lg border p-2.5 transition cursor-pointer ${
                    selectedTargetKey === 'external'
                      ? 'border-primary/65 dark:border-accent/65 bg-primary/10 dark:bg-primary/25'
                      : 'border-border bg-surface-elevated/55 hover:border-primary/40 dark:hover:border-accent/40'
                  }`}
                >
                  <input
                    type="radio"
                    name={`activation-target-${spec.sourceId}`}
                    value="external"
                    checked={selectedTargetKey === 'external'}
                    onChange={() => setSelectedTargetKey('external')}
                    className="sr-only"
                  />
                  <span
                    aria-hidden="true"
                    className={`mt-0.5 w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 transition ${
                      selectedTargetKey === 'external'
                        ? 'border-primary dark:border-accent'
                        : 'border-muted/70'
                    }`}
                  >
                    {selectedTargetKey === 'external' && (
                      <span className="w-2 h-2 rounded-full bg-primary dark:bg-accent" />
                    )}
                  </span>
                  <span className="min-w-0 flex-1 space-y-0.5">
                    <span className="flex items-center gap-1.5 text-xs font-bold text-foreground">
                      <Globe className="w-3.5 h-3.5 text-muted shrink-0" />
                      Outro alvo (aliado / NPC na mesa)
                    </span>
                    <span className="block text-[11px] text-muted">
                      Gasta seu PE e rola os dados sem alterar sua própria ficha.
                    </span>
                  </span>
                </label>

                {/* Opção 2: Você mesmo */}
                <label
                  className={`flex items-start gap-3 rounded-lg border p-2.5 transition cursor-pointer ${
                    selectedTargetKey === 'self'
                      ? 'border-primary/65 dark:border-accent/65 bg-primary/10 dark:bg-primary/25'
                      : 'border-border bg-surface-elevated/55 hover:border-primary/40 dark:hover:border-accent/40'
                  }`}
                >
                  <input
                    type="radio"
                    name={`activation-target-${spec.sourceId}`}
                    value="self"
                    checked={selectedTargetKey === 'self'}
                    onChange={() => setSelectedTargetKey('self')}
                    className="sr-only"
                  />
                  <span
                    aria-hidden="true"
                    className={`mt-0.5 w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 transition ${
                      selectedTargetKey === 'self'
                        ? 'border-primary dark:border-accent'
                        : 'border-muted/70'
                    }`}
                  >
                    {selectedTargetKey === 'self' && (
                      <span className="w-2 h-2 rounded-full bg-primary dark:bg-accent" />
                    )}
                  </span>
                  <span className="min-w-0 flex-1 space-y-1">
                    <span className="flex flex-wrap items-center justify-between gap-1.5 text-xs font-bold text-foreground">
                      <span className="inline-flex items-center gap-1.5">
                        <User className="w-3.5 h-3.5 text-primary dark:text-accent shrink-0" />
                        Você mesmo ({sheet.name})
                      </span>
                      <span className="text-[11px] font-semibold text-muted tabular-nums">
                        PV {sheet.session.currentHp}/{sheet.computed.maxHp}
                      </span>
                    </span>
                    {selfRemovableMatches.length > 0 && (
                      <span className="flex flex-wrap gap-1">
                        {selfRemovableMatches.map((condName) => (
                          <span
                            key={condName}
                            className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-danger/15 text-danger border border-danger/35"
                          >
                            {condName} ativo (será removido)
                          </span>
                        ))}
                      </span>
                    )}
                  </span>
                </label>

                {/* Opção 3+: Outros personagens da mesma campanha */}
                {campaignAllies.map((ally) => {
                  const key = `ally:${ally.sheetId}`;
                  const isSelected = selectedTargetKey === key;
                  const allyRemovableMatches = getMatchingRemovableConditions(
                    ally.activeConditionIds
                  );
                  return (
                    <label
                      key={ally.sheetId}
                      className={`flex items-start gap-3 rounded-lg border p-2.5 transition cursor-pointer ${
                        isSelected
                          ? 'border-primary/65 dark:border-accent/65 bg-primary/10 dark:bg-primary/25'
                          : 'border-border bg-surface-elevated/55 hover:border-primary/40 dark:hover:border-accent/40'
                      }`}
                    >
                      <input
                        type="radio"
                        name={`activation-target-${spec.sourceId}`}
                        value={key}
                        checked={isSelected}
                        onChange={() => setSelectedTargetKey(key)}
                        className="sr-only"
                      />
                      <span
                        aria-hidden="true"
                        className={`mt-0.5 w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 transition ${
                          isSelected
                            ? 'border-primary dark:border-accent'
                            : 'border-muted/70'
                        }`}
                      >
                        {isSelected && (
                          <span className="w-2 h-2 rounded-full bg-primary dark:bg-accent" />
                        )}
                      </span>
                      <span className="min-w-0 flex-1 space-y-1">
                        <span className="flex flex-wrap items-center justify-between gap-1.5 text-xs font-bold text-foreground">
                          <span className="inline-flex items-center gap-1.5 truncate">
                            <Users className="w-3.5 h-3.5 text-primary dark:text-accent shrink-0" />
                            <span className="truncate">{ally.name}</span>
                            <span className="text-[10px] font-medium text-muted">
                              Nv. {ally.level}
                              {ally.legacyName && ally.legacyName !== '—'
                                ? ` · ${ally.legacyName}`
                                : ''}
                            </span>
                          </span>
                          {ally.hpMax > 0 && (
                            <span className="text-[11px] font-semibold text-muted tabular-nums">
                              PV {ally.hpCurrent}/{ally.hpMax}
                            </span>
                          )}
                        </span>
                        {allyRemovableMatches.length > 0 && (
                          <span className="flex flex-wrap gap-1">
                            {allyRemovableMatches.map((condName) => (
                              <span
                                key={condName}
                                className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-danger/15 text-danger border border-danger/35"
                              >
                                {condName} ativo (será removido)
                              </span>
                            ))}
                          </span>
                        )}
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>
          )}

          {/* Seleção de Arma Secundária (ex.: Linguada Mortal -> arma LEVE não equipada) */}
          {isSecondaryWeaponAttack && (
            <div className="space-y-2 pt-1">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-display font-bold uppercase tracking-wider text-primary dark:text-accent flex items-center gap-1.5">
                  <Swords className="w-3.5 h-3.5" />
                  Atacar com Arma Secundária (LEVE não equipada)
                </span>
                {selectedOption && (
                  <span className="text-[11px] text-muted tabular-nums">
                    {!spendEp ? '0 PE' : `Custo: ${selectedOption.totalCost} PE`}
                    {!selectedOption.canAfford && (
                      <span className="ml-1 text-danger font-semibold">
                        · PE insuficiente
                      </span>
                    )}
                  </span>
                )}
              </div>

              {secondaryWeapons.length === 0 ? (
                <div className="rounded-lg skyfall-alert-warning p-3 text-xs flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>
                    Nenhuma arma com o descritor <strong>LEVE</strong> não equipada foi
                    encontrada na sua mochila. Adicione ou desequipe uma arma leve (ex.:
                    Adaga, Espada Curta, Foice) na aba <strong>Mochila</strong> para usar{' '}
                    <strong>{spec.name}</strong>.
                  </span>
                </div>
              ) : (
                <div
                  role="radiogroup"
                  aria-label={`Escolher arma secundária para ${spec.name}`}
                  className="space-y-1.5"
                >
                  {secondaryWeapons.map((candidate) => {
                    const { item, attack, secondaryDamageFormula, addsAttributeToDamage, isExtraCopy } =
                      candidate;
                    const isSelected =
                      selectedSecondaryWeapon?.item.instanceId === item.instanceId;
                    const atkSign =
                      attack.attackBonus >= 0
                        ? `+${attack.attackBonus}`
                        : `${attack.attackBonus}`;

                    return (
                      <label
                        key={item.instanceId}
                        className={`flex items-start gap-3 rounded-lg border p-3 transition cursor-pointer ${
                          isSelected
                            ? 'border-primary/65 dark:border-accent/65 bg-primary/10 dark:bg-primary/25'
                            : 'border-border bg-surface-elevated/55 hover:border-primary/40 dark:hover:border-accent/40'
                        }`}
                      >
                        <input
                          type="radio"
                          name={`secondary-weapon-${spec.sourceId}`}
                          value={item.instanceId}
                          checked={isSelected}
                          onChange={() => setSelectedWeaponId(item.instanceId)}
                          className="sr-only"
                        />
                        <span
                          aria-hidden="true"
                          className={`mt-0.5 w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 transition ${
                            isSelected
                              ? 'border-primary dark:border-accent'
                              : 'border-muted/70'
                          }`}
                        >
                          {isSelected && (
                            <span className="w-2 h-2 rounded-full bg-primary dark:bg-accent" />
                          )}
                        </span>
                        <span className="min-w-0 flex-1 space-y-1">
                          <span className="flex flex-wrap items-center justify-between gap-2">
                            <span className="flex flex-wrap items-center gap-1.5">
                              <span className="text-sm font-bold text-foreground">
                                {attack.name}
                              </span>
                              <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-surface border border-border text-muted">
                                LEVE
                              </span>
                              {isExtraCopy && (
                                <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-primary/12 text-primary dark:text-accent border border-primary/25">
                                  Cópia extra na mochila
                                </span>
                              )}
                              {!attack.isProficient && (
                                <span className="text-[10px] font-semibold text-danger">
                                  (Sem prof.)
                                </span>
                              )}
                            </span>
                            <span className="text-xs font-extrabold px-2 py-0.5 rounded bg-primary text-primary-foreground tabular-nums">
                              Ataque {atkSign} ({attack.attackAttribute})
                            </span>
                          </span>
                          <span className="block text-xs text-muted">
                            Dano secundário:{' '}
                            <strong className="text-foreground">
                              {secondaryDamageFormula}
                            </strong>{' '}
                            {attack.damageType ?? ''}{' '}
                            <span className="text-[11px]">
                              (
                              {addsAttributeToDamage
                                ? 'inclui atributo — Combate com Duas Armas'
                                : 'sem atributo no dano'}
                              )
                            </span>
                            {attack.range ? ` · Alcance: ${attack.range}` : ''}
                          </span>
                          {(attack.extraDamageDice?.length ?? 0) > 0 && (
                            <span className="flex flex-wrap gap-1">
                              {attack.extraDamageDice!.map((d, idx) => (
                                <span
                                  key={`sec-ed-${idx}`}
                                  className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-plum-ribbon/75 text-plum-ribbon-foreground dark:bg-primary/25 dark:text-accent border border-primary/20"
                                >
                                  +{d.formula}
                                  {d.damageType ? ` ${d.damageType}` : ''} ({d.sourceName})
                                </span>
                              ))}
                            </span>
                          )}
                        </span>
                      </label>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* Seleção de Formato / Área (+0 PE [MUDA], ex.: Sopro Dracônico Aprimorado) */}
          {hasAreaShapeSelector && (
            <div className="space-y-2 pt-1">
              <span className="block text-xs font-display font-bold uppercase tracking-wider text-primary dark:text-accent">
                Formato da Área (+0 PE [MUDA])
              </span>
              <div
                role="radiogroup"
                aria-label={`Escolher área para ${spec.name}`}
                className="space-y-1.5"
              >
                {unlockedAreaShapes.map((shape) => {
                  const isSelected = selectedAreaShapeId === shape.id;
                  return (
                    <label
                      key={shape.id}
                      className={`flex items-start gap-3 rounded-lg border p-2.5 transition cursor-pointer ${
                        isSelected
                          ? 'border-primary/65 dark:border-accent/65 bg-primary/10 dark:bg-primary/25'
                          : 'border-border bg-surface-elevated/55 hover:border-primary/40 dark:hover:border-accent/40'
                      }`}
                    >
                      <input
                        type="radio"
                        name={`area-shape-${spec.sourceId}`}
                        value={shape.id}
                        checked={isSelected}
                        onChange={() => setSelectedAreaShapeId(shape.id)}
                        className="sr-only"
                      />
                      <span
                        aria-hidden="true"
                        className={`mt-0.5 w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 transition ${
                          isSelected
                            ? 'border-primary dark:border-accent'
                            : 'border-muted/70'
                        }`}
                      >
                        {isSelected && (
                          <span className="w-2 h-2 rounded-full bg-primary dark:bg-accent" />
                        )}
                      </span>
                      <span className="text-xs font-semibold text-foreground leading-snug">
                        {shape.label}
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>
          )}

          {/* Opções / Modificações da habilidade */}
          {(!isSecondaryWeaponAttack || options.length > 1) && (
            <div className="space-y-2 pt-1">
              {isTargetable && (
                <span className="block text-xs font-display font-bold uppercase tracking-wider text-primary dark:text-accent">
                  {options.length > 1 ? 'Opções e Modificações' : 'Efeito'}
                </span>
              )}

              <div
                role="radiogroup"
                aria-label={`Opções de ativação para ${spec.name}`}
                className="space-y-2"
              >
                {options.map((opt) => {
                  const isSelected = selectedOption?.id === opt.id;
                  const disabled = !opt.canAfford;
                  const badges = summarizeActiveEffectBadges(opt.resolvedSpec);
                  const costText = !spendEp
                    ? 'Custo: 0 PE (sem gastar PE)'
                    : `Custo: ${opt.totalCost} PE`;

                  return (
                    <label
                      key={opt.id}
                      className={`flex items-start gap-3 rounded-lg border p-3 transition ${
                        disabled
                          ? 'border-border/60 bg-surface-elevated/35 opacity-50 cursor-not-allowed'
                          : isSelected
                            ? 'border-primary/65 dark:border-accent/65 bg-primary/10 dark:bg-primary/25 cursor-pointer'
                            : 'border-border bg-surface-elevated/55 hover:border-primary/40 dark:hover:border-accent/40 cursor-pointer'
                      }`}
                    >
                      <input
                        type="radio"
                        name={`activation-option-${spec.sourceId}`}
                        value={opt.id}
                        checked={isSelected}
                        disabled={disabled}
                        onChange={() => setSelectedId(opt.id)}
                        className="sr-only"
                      />

                      {/* Indicador circular em ameixa editorial */}
                      <span
                        aria-hidden="true"
                        className={`mt-0.5 w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 transition ${
                          isSelected && !disabled
                            ? 'border-primary dark:border-accent'
                            : 'border-muted/70'
                        }`}
                      >
                        {isSelected && !disabled && (
                          <span className="w-2 h-2 rounded-full bg-primary dark:bg-accent" />
                        )}
                      </span>

                      <span className="space-y-1 min-w-0 flex-1">
                        <span className="block text-sm font-semibold text-foreground leading-snug">
                          {opt.label}
                        </span>

                        {badges.length > 0 && (
                          <span className="flex flex-wrap gap-1">
                            {badges.map((b) => (
                              <span
                                key={b}
                                className="text-[11px] font-semibold px-2 py-0.5 rounded bg-plum-ribbon/75 text-plum-ribbon-foreground dark:bg-primary/25 dark:text-accent border border-primary/20 dark:border-accent/30"
                              >
                                {b}
                              </span>
                            ))}
                          </span>
                        )}

                        <span className="block text-xs text-muted tabular-nums">
                          {costText}
                          {disabled && (
                            <span className="ml-1.5 text-danger font-semibold">
                              · PE insuficiente
                            </span>
                          )}
                        </span>
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Rodapé editorial com Cancelar e Usar */}
        <footer className="px-5 py-3 border-t border-border bg-surface-elevated/60 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 rounded-md border border-border bg-surface text-xs font-semibold text-muted hover:text-foreground hover:border-primary/40 dark:hover:border-accent/40 transition cursor-pointer"
          >
            Cancelar
          </button>
          <button
            type="button"
            disabled={!canConfirm}
            onClick={() => {
              if (canConfirm && selectedOption) {
                const chosenShape = hasAreaShapeSelector
                  ? unlockedAreaShapes.find((s) => s.id === selectedAreaShapeId)
                  : undefined;
                const finalOption: ResolvedActivationOption =
                  chosenShape && chosenShape.id !== unlockedAreaShapes[0]?.id
                    ? {
                        ...selectedOption,
                        resolvedSpec: {
                          ...selectedOption.resolvedSpec,
                          name: `${selectedOption.resolvedSpec.name} · ${chosenShape.shortLabel}`,
                          instantAttack: selectedOption.resolvedSpec.instantAttack
                            ? {
                                ...selectedOption.resolvedSpec.instantAttack,
                                note: chosenShape.note,
                              }
                            : undefined,
                        },
                      }
                    : selectedOption;
                onConfirm(finalOption, chosenTarget, selectedSecondaryWeapon);
              }
            }}
            className="inline-flex items-center gap-1.5 px-5 py-1.5 rounded-md bg-primary text-primary-foreground text-xs font-bold shadow-xs hover:brightness-110 transition cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
          >
            {isSecondaryWeaponAttack ? (
              <Swords className="w-3.5 h-3.5" />
            ) : (
              <Sparkles className="w-3.5 h-3.5" />
            )}
            {confirmButtonLabel}
          </button>
        </footer>
      </div>
    </div>
  );
}
