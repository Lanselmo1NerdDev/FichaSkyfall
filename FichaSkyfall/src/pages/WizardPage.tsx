import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Image as ImageIcon,
  Loader2,
  RotateCcw,
  Shield,
} from 'lucide-react';
import type {
  Campaign,
  CampaignRestrictions,
  ContentPackId,
  CreationStepId,
  CreationWizardState,
  ExpansionPackId,
  WizardEvaluationResult,
} from '@/types';
import { DEFAULT_CAMPAIGN_RESTRICTIONS } from '@/types';
import { dataRegistry } from '@/data/registry';
import { getExpansionPackMeta } from '@/data/expansions';
import { getCampaignById, isSupabaseConfigured, rulesApi } from '@/services';
import { useAuthStore } from '@/store/useAuthStore';
import {
  resolveUnlockedExpansionPacks,
  useEntitlementsStore,
} from '@/store/useEntitlementsStore';
import { useSheetsStore } from '@/store/useSheetsStore';
import { SetupStep } from '@/components/wizard/steps/SetupStep';
import { LegacyStep } from '@/components/wizard/steps/LegacyStep';
import { BackgroundStep } from '@/components/wizard/steps/BackgroundStep';
import { ClassStep } from '@/components/wizard/steps/ClassStep';
import { AttributesStep } from '@/components/wizard/steps/AttributesStep';
import { SpellsStep } from '@/components/wizard/steps/SpellsStep';
import { ProgressionStep } from '@/components/wizard/steps/ProgressionStep';
import {
  DetailsStep,
  EquipmentStep,
} from '@/components/wizard/steps/EquipmentAndDetailsStep';
import { ReferenceArtViewer } from '@/components/shared/ReferenceArtViewer';
import {
  SkyfallFeatureCard,
  type InspectedWizardCard,
} from '@/components/shared/SkyfallFeatureCard';
import {
  DiamondDivider,
  ShatteredRibbon,
  SkyfallDisplayText,
} from '@/components/ui/SkyfallOrnaments';

const STEP_LABELS: Record<CreationStepId, string> = {
  setup: 'Configuração',
  legacy: 'Legado',
  background: 'Antecedente',
  class: 'Classe',
  attributes: 'Atributos',
  spells: 'Magias',
  progression: 'Progressão',
  equipment: 'Equipamento',
  details: 'Detalhes',
};

const DEFAULT_STEPS: CreationStepId[] = [
  'setup',
  'legacy',
  'background',
  'class',
  'attributes',
  'equipment',
  'details',
];

const INITIAL_DRAFT: CreationWizardState = {
  targetLevel: 1,
  attributeMethod: 'fixed',
  baseAttributes: { FOR: 3, DES: 2, CON: 2, INT: 1, SAB: 0, CAR: -1 },
  fixedBonusAttribute: 'CON',
};

export function WizardPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const campaignIdParam = searchParams.get('campaignId') ?? undefined;
  const { user } = useAuthStore();
  const ownedPacks = useEntitlementsStore((s) => s.ownedPacks);
  const devSimulateNormalUser = useEntitlementsStore(
    (s) => s.devSimulateNormalUser
  );
  const unlockedExpansions = useMemo(
    () =>
      resolveUnlockedExpansionPacks({ ownedPacks, devSimulateNormalUser }),
    [ownedPacks, devSimulateNormalUser]
  );
  const {
    wizardDraft,
    wizardDraftStep,
    setWizardDraft,
    clearWizardDraft,
    saveSheet,
    syncSheetToCloud,
  } = useSheetsStore();

  const [campaign, setCampaign] = useState<Campaign | null>(null);
  const [evaluation, setEvaluation] = useState<WizardEvaluationResult | null>(
    null
  );
  const [evalLoading, setEvalLoading] = useState(true);
  const [evalError, setEvalError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [sidebarArtTab, setSidebarArtTab] = useState<'legacy' | 'curse'>('legacy');
  const [inspectedCard, setInspectedCard] = useState<InspectedWizardCard | null>(null);

  useEffect(() => {
    const targetId = campaignIdParam ?? wizardDraft?.campaignId;
    if (!targetId || !isSupabaseConfigured() || !user) {
      setCampaign(null);
      return;
    }
    let active = true;
    getCampaignById(targetId)
      .then((c) => {
        if (active) setCampaign(c);
      })
      .catch(() => {
        if (active) setCampaign(null);
      });
    return () => {
      active = false;
    };
  }, [campaignIdParam, wizardDraft?.campaignId, user]);

  const state: CreationWizardState = useMemo(() => {
    const base = wizardDraft ?? INITIAL_DRAFT;
    const effectiveCampaignId = campaignIdParam ?? base.campaignId;
    const effectiveTargetLevel =
      wizardDraft?.targetLevel ?? campaign?.startingLevel ?? INITIAL_DRAFT.targetLevel ?? 1;
    if (campaign) {
      return {
        ...base,
        campaignId: campaign.id,
        enabledPacks: campaign.restrictions.enabledPacks,
        targetLevel: effectiveTargetLevel,
      };
    }
    const allowedStandalonePacks: ContentPackId[] = [
      'core',
      ...(base.enabledPacks ?? []).filter(
        (p): p is ExpansionPackId =>
          p !== 'core' && unlockedExpansions.includes(p)
      ),
    ];
    return {
      ...base,
      ...(effectiveCampaignId ? { campaignId: effectiveCampaignId } : {}),
      enabledPacks: allowedStandalonePacks,
      targetLevel: effectiveTargetLevel,
    };
  }, [wizardDraft, campaignIdParam, campaign, unlockedExpansions]);

  const effectiveRestrictions: CampaignRestrictions = useMemo(
    () =>
      campaign?.restrictions ?? {
        ...DEFAULT_CAMPAIGN_RESTRICTIONS,
        enabledPacks: state.enabledPacks ?? ['core'],
      },
    [campaign, state.enabledPacks]
  );

  const handleToggleStandaloneExpansion = (packId: ExpansionPackId) => {
    const current = state.enabledPacks ?? ['core'];
    const enabling = !current.includes(packId);
    const nextPacks: ContentPackId[] = enabling
      ? Array.from(new Set([...current, packId]))
      : current.filter((p) => p !== packId);

    const nextRestrictions: CampaignRestrictions = {
      ...DEFAULT_CAMPAIGN_RESTRICTIONS,
      enabledPacks: nextPacks,
    };
    const nextLegacies = dataRegistry.getLegacies(nextRestrictions);
    const patch: Partial<CreationWizardState> = { enabledPacks: nextPacks };

    if (state.legacyId) {
      const stillLegacy = nextLegacies.find((l) => l.id === state.legacyId);
      if (!stillLegacy) {
        patch.legacyId = undefined;
        patch.heritageId = undefined;
        patch.legacyTalentId = undefined;
      } else if (
        state.heritageId &&
        !stillLegacy.heritages.some((h) => h.id === state.heritageId)
      ) {
        patch.heritageId = undefined;
      }
    }

    updateState(patch);
  };

  // Avaliação completa das regras do Wizard no backend (passos, validações, limites e preview)
  useEffect(() => {
    let cancelled = false;
    setEvalLoading(true);
    const timer = window.setTimeout(() => {
      rulesApi
        .evaluateWizard(state)
        .then((res) => {
          if (!cancelled) {
            setEvaluation(res);
            setEvalError(null);
          }
        })
        .catch((err) => {
          if (!cancelled) {
            setEvalError(
              err instanceof Error
                ? err.message
                : 'Erro ao validar criação no backend.'
            );
          }
        })
        .finally(() => {
          if (!cancelled) setEvalLoading(false);
        });
    }, 60);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [state]);

  const steps = evaluation?.steps ?? DEFAULT_STEPS;
  const currentIdx = Math.min(wizardDraftStep, steps.length - 1);
  const currentStep = steps[currentIdx] ?? 'setup';

  const updateState = (patch: Partial<CreationWizardState>) => {
    const next = { ...state, ...patch };
    setWizardDraft(next, currentIdx);
  };

  const setStepIndex = (idx: number) => {
    setWizardDraft(state, Math.max(0, Math.min(steps.length - 1, idx)));
  };

  const selectedLegacy = state.legacyId
    ? dataRegistry
        .getLegacies(effectiveRestrictions)
        .find((l) => l.id === state.legacyId)
    : undefined;
  const selectedCurse = state.curseId
    ? dataRegistry
        .getCurses(effectiveRestrictions)
        .find((c) => c.id === state.curseId)
    : undefined;

  const hasRequiredHeritage =
    currentStep !== 'legacy' ||
    Boolean(
      selectedLegacy &&
        state.heritageId &&
        selectedLegacy.heritages.some((h) => h.id === state.heritageId)
    );

  const expectedExtraLevels = Math.max(0, (state.targetLevel ?? 1) - 1);
  const hasCompleteProgression =
    currentStep !== 'progression' ||
    Boolean(
      evaluation?.progressionLevels &&
        evaluation.progressionLevels.length === expectedExtraLevels &&
        evaluation.progressionLevels.every((lvl) => lvl.valid)
    );

  const canProceed =
    Boolean(evaluation?.stepStatuses[currentStep]) &&
    hasRequiredHeritage &&
    hasCompleteProgression;
  const isLastStep = currentIdx === steps.length - 1;
  const preview = evaluation?.preview ?? null;

  const hasLegacyCurseArt = Boolean(
    state.curseId &&
      selectedLegacy?.referenceArt?.some((art) => art.curseId === state.curseId)
  );

  useEffect(() => {
    if (!selectedCurse && sidebarArtTab === 'curse') {
      setSidebarArtTab('legacy');
    }
  }, [selectedCurse, sidebarArtTab]);

  useEffect(() => {
    if (state.curseId) {
      setSidebarArtTab(hasLegacyCurseArt ? 'legacy' : 'curse');
    }
  }, [state.curseId, hasLegacyCurseArt]);

  useEffect(() => {
    if (state.legacyId) {
      setSidebarArtTab('legacy');
    }
  }, [state.legacyId, state.heritageId]);

  useEffect(() => {
    setInspectedCard(null);
  }, [currentStep]);

  const activeArtChoices = useMemo(
    () => ({
      legacyId: state.legacyId,
      heritageId: state.heritageId,
      curseId: state.curseId,
      classId: state.classId,
      backgroundId: state.backgroundId,
      talentId: state.legacyTalentId,
    }),
    [
      state.legacyId,
      state.heritageId,
      state.curseId,
      state.classId,
      state.backgroundId,
      state.legacyTalentId,
    ]
  );

  const legacyName = selectedLegacy?.name ?? '—';
  const className = state.classId
    ? dataRegistry.getClassById(state.classId)?.name
    : '—';

  const handleFinish = async () => {
    if (!canProceed || submitting) return;
    setSubmitting(true);
    setEvalError(null);
    try {
      const sheet = await rulesApi.buildInitialSheet(state);
      // Auto-equipa primeira armadura/escudo/arma escolhidos para experiência imediata
      const firstArmor = sheet.inventory.find(
        (i) => i.category === 'armadura_leve' || i.category === 'armadura_pesada'
      );
      const firstShield = sheet.inventory.find((i) => i.category === 'escudo');
      const firstWeapon = sheet.inventory.find(
        (i) =>
          i.category === 'arma_simples' ||
          i.category === 'arma_marcial' ||
          i.category === 'arma_fogo' ||
          i.category === 'arma_regional'
      );
      const saved = await saveSheet({
        ...sheet,
        campaignId: campaign?.id ?? state.campaignId,
        equippedArmorId: firstArmor?.instanceId,
        equippedShieldId: firstShield?.instanceId,
        wieldedMainHandId: firstWeapon?.instanceId,
      });
      if (user && (campaign?.id || state.campaignId)) {
        void syncSheetToCloud(saved.id).catch(() => {});
      }
      clearWizardDraft();
      navigate(`/ficha/${saved.id}`);
    } catch (err) {
      setEvalError(
        err instanceof Error
          ? err.message
          : 'Erro ao finalizar a ficha no backend.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {campaign && (
        <div className="rounded-lg border border-accent/50 bg-accent/10 px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2 text-accent font-semibold">
            <Shield className="w-4 h-4" />
            Criando ficha para a campanha: <span>{campaign.name}</span>
          </div>
          <span className="text-muted">
            Nível inicial da mesa:{' '}
            <strong className="text-foreground">{campaign.startingLevel}</strong>
            {campaign.restrictions.enabledPacks.filter((p) => p !== 'core').length >
              0 && (
              <>
                {' · '}Expansões da mesa:{' '}
                <strong className="text-foreground">
                  {campaign.restrictions.enabledPacks
                    .filter((p) => p !== 'core')
                    .map((p) => getExpansionPackMeta(p)?.shortName ?? p)
                    .join(', ')}
                </strong>
              </>
            )}
            {' · '}Restrições do Mestre aplicadas automaticamente.
          </span>
        </div>
      )}

      {evalError && (
        <div className="rounded-lg skyfall-alert-danger px-4 py-3 flex items-center gap-2 text-xs">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{evalError}</span>
        </div>
      )}

      {/* Barra de Progresso */}
      <div className="skyfall-card rounded-xl p-4 sm:p-5 space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="-ml-5 sm:-ml-6">
            <ShatteredRibbon variant="plum" size="md">
              <SkyfallDisplayText
                text={`Assistente de Criação · Etapa ${currentIdx} de ${steps.length - 1}`}
              />
            </ShatteredRibbon>
          </div>
          <button
            type="button"
            onClick={() => {
              clearWizardDraft();
            }}
            className="inline-flex items-center gap-1 text-xs font-semibold text-muted hover:text-primary dark:hover:text-accent cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Recomeçar
          </button>
        </div>

        <DiamondDivider className="opacity-65" />

        <div className="flex flex-wrap gap-1.5">
          {steps.map((stepId, idx) => {
            const done =
              idx < currentIdx && Boolean(evaluation?.stepStatuses[stepId]);
            const active = idx === currentIdx;
            return (
              <button
                key={stepId}
                type="button"
                onClick={() => idx <= currentIdx && setStepIndex(idx)}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold transition ${
                  active
                    ? 'bg-primary text-primary-foreground shadow-xs'
                    : done
                      ? 'bg-primary/15 text-primary dark:text-accent border border-primary/40 dark:border-accent/40 cursor-pointer'
                      : 'bg-surface-elevated/60 text-muted border border-border'
                }`}
              >
                {idx}. {STEP_LABELS[stepId]}
              </button>
            );
          })}
        </div>
      </div>

      {/* Corpo + Preview Lateral */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section className="lg:col-span-8 skyfall-card rounded-xl p-5 sm:p-6">
          {currentStep === 'setup' && (
            <SetupStep
              state={state}
              onChange={updateState}
              unlockedExpansions={unlockedExpansions}
              onToggleExpansion={handleToggleStandaloneExpansion}
              campaign={campaign}
            />
          )}
          {currentStep === 'legacy' && (
            <LegacyStep
              state={state}
              onChange={updateState}
              restrictions={effectiveRestrictions}
            />
          )}
          {currentStep === 'background' && (
            <BackgroundStep state={state} onChange={updateState} />
          )}
          {currentStep === 'class' && (
            <ClassStep
              state={state}
              onChange={updateState}
              restrictions={effectiveRestrictions}
            />
          )}
          {currentStep === 'attributes' && (
            <AttributesStep
              state={state}
              onChange={updateState}
              fixedValidation={evaluation?.fixedAttributesValidation}
              intBonusAllowed={evaluation?.intBonusAllowed ?? 0}
              onInspectCard={setInspectedCard}
              inspectedCard={inspectedCard}
            />
          )}
          {currentStep === 'spells' && (
            <SpellsStep
              state={state}
              onChange={updateState}
              expectedSpells={evaluation?.occultistSpellsExpected}
              onInspectCard={setInspectedCard}
              inspectedCard={inspectedCard}
            />
          )}
          {currentStep === 'progression' && (
            <ProgressionStep
              state={state}
              onChange={updateState}
              progressionLevels={evaluation?.progressionLevels}
              restrictions={effectiveRestrictions}
              onInspectCard={setInspectedCard}
              inspectedCard={inspectedCard}
            />
          )}
          {currentStep === 'equipment' && (
            <EquipmentStep
              state={state}
              onChange={updateState}
              maxVolume={evaluation?.maxVolume}
              usedVolume={evaluation?.usedVolume}
              restrictions={effectiveRestrictions}
            />
          )}
          {currentStep === 'details' && (
            <DetailsStep state={state} onChange={updateState} />
          )}

          {/* Navegação inferior */}
          <div className="flex items-center justify-between gap-3 mt-8 pt-4 border-t border-border">
            <button
              type="button"
              disabled={currentIdx === 0}
              onClick={() => setStepIndex(currentIdx - 1)}
              className="inline-flex items-center gap-2 rounded-md border border-border bg-surface-elevated px-4 py-2.5 text-sm font-semibold disabled:opacity-40 hover:border-accent cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" /> Anterior
            </button>

            {isLastStep ? (
              <button
                type="button"
                disabled={!canProceed || submitting || evalLoading}
                onClick={() => void handleFinish()}
                className="inline-flex items-center gap-2 rounded-md bg-accent text-accent-foreground px-5 py-2.5 text-sm font-bold disabled:opacity-40 hover:brightness-110 cursor-pointer"
              >
                {submitting ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <CheckCircle2 className="w-4 h-4" />
                )}
                Finalizar Ficha
              </button>
            ) : (
              <button
                type="button"
                disabled={!canProceed || evalLoading}
                onClick={() => setStepIndex(currentIdx + 1)}
                className="inline-flex items-center gap-2 rounded-md bg-primary text-primary-foreground border border-accent/60 px-5 py-2.5 text-sm font-semibold disabled:opacity-40 hover:brightness-110 cursor-pointer"
              >
                Próximo <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </section>

        {/* Preview em Tempo Real (calculado pelo backend) */}
        <aside className="lg:col-span-4 skyfall-card rounded-xl p-5 space-y-4 lg:sticky lg:top-20">
          {currentStep === 'legacy' && (
            <div className="hidden lg:block space-y-2">
              {selectedLegacy && selectedCurse && (
                <div className="grid grid-cols-2 gap-1 p-1 rounded-md bg-surface-elevated border border-border">
                  <button
                    type="button"
                    onClick={() => setSidebarArtTab('legacy')}
                    className={`py-1 px-2 rounded text-[11px] font-semibold transition cursor-pointer ${
                      sidebarArtTab === 'legacy'
                        ? 'bg-primary text-primary-foreground'
                        : 'text-muted hover:text-foreground'
                    }`}
                  >
                    Legado
                  </button>
                  <button
                    type="button"
                    onClick={() => setSidebarArtTab('curse')}
                    className={`py-1 px-2 rounded text-[11px] font-semibold transition cursor-pointer ${
                      sidebarArtTab === 'curse'
                        ? 'bg-danger/85 text-white'
                        : 'text-muted hover:text-foreground'
                    }`}
                  >
                    Maldição
                  </button>
                </div>
              )}

              {sidebarArtTab === 'curse' && selectedCurse ? (
                <ReferenceArtViewer
                  artworks={selectedCurse.referenceArt}
                  title={selectedCurse.name}
                  subtitle="Referência Visual · Maldição"
                  activeChoices={activeArtChoices}
                  variant="sidebar"
                  accentTone="danger"
                />
              ) : selectedLegacy ? (
                <ReferenceArtViewer
                  artworks={selectedLegacy.referenceArt}
                  title={selectedLegacy.name}
                  subtitle="Referência Visual · Legado"
                  activeChoices={activeArtChoices}
                  variant="sidebar"
                />
              ) : (
                <div className="rounded-lg border border-dashed border-border bg-surface-elevated/40 h-52 p-4 flex flex-col items-center justify-center text-center gap-2">
                  <ImageIcon className="w-6 h-6 text-muted/80" />
                  <p className="text-xs text-muted max-w-[210px]">
                    Selecione um <strong className="text-foreground">Legado</strong> ao lado
                    para visualizar a arte de referência.
                  </p>
                </div>
              )}
            </div>
          )}

          {(currentStep === 'spells' ||
            currentStep === 'progression' ||
            (currentStep === 'attributes' && (evaluation?.intBonusAllowed ?? 0) > 0)) && (
            <div className="hidden lg:block space-y-2">
              {inspectedCard ? (
                <SkyfallFeatureCard card={inspectedCard} />
              ) : (
                <div className="rounded-lg border border-dashed border-border bg-surface-elevated/40 h-44 p-4 flex flex-col items-center justify-center text-center gap-2">
                  <BookOpen className="w-6 h-6 text-muted/80" />
                  <p className="text-xs text-muted max-w-[230px]">
                    {currentStep === 'attributes' ? (
                      <>
                        Clique em um <strong className="text-foreground">Truque Mágico</strong>{' '}
                        extra ao lado para visualizar o card completo.
                      </>
                    ) : currentStep === 'spells' ? (
                      <>
                        Clique em um <strong className="text-foreground">Truque</strong> ou{' '}
                        <strong className="text-foreground">Magia</strong> ao lado para
                        visualizar o card completo.
                      </>
                    ) : (
                      <>
                        Selecione uma <strong className="text-foreground">Trilha</strong>,{' '}
                        <strong className="text-foreground">Talento</strong> ou{' '}
                        <strong className="text-foreground">Magia</strong> ao lado para
                        visualizar o card completo.
                      </>
                    )}
                  </p>
                </div>
              )}
            </div>
          )}

          <div className="border-b border-border pb-3">
            <div className="flex items-center justify-between">
              <p className="text-[11px] uppercase tracking-widest text-accent font-semibold">
                Pré-visualização em Tempo Real
              </p>
              {evalLoading && (
                <Loader2 className="w-3.5 h-3.5 animate-spin text-accent" />
              )}
            </div>
            <h3 className="font-display text-lg font-bold mt-0.5">
              {state.name?.trim() || 'Nova Personagem'}
            </h3>
            <p className="text-xs text-muted">
              {legacyName} · {className} Nv. {state.targetLevel ?? 1}
            </p>
          </div>

          {preview ? (
            <>
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="rounded-md bg-surface-elevated border border-border p-2.5">
                  <div className="text-xl font-display font-bold text-accent">
                    {preview.computed.maxHp}
                  </div>
                  <div className="text-[10px] uppercase text-muted">PV Máx</div>
                </div>
                <div className="rounded-md bg-surface-elevated border border-border p-2.5">
                  <div className="text-xl font-display font-bold text-accent">
                    {preview.computed.maxEp}
                  </div>
                  <div className="text-[10px] uppercase text-muted">PE Máx</div>
                </div>
                <div className="rounded-md bg-surface-elevated border border-border p-2.5">
                  <div className="text-xl font-display font-bold text-accent">
                    +{preview.computed.proficiencyBonus}
                  </div>
                  <div className="text-[10px] uppercase text-muted">Prof.</div>
                </div>
              </div>

              <div className="space-y-1.5">
                <p className="text-[11px] uppercase tracking-wider text-muted font-semibold">
                  6 Proteções
                </p>
                <div className="grid grid-cols-3 gap-1.5 text-center text-xs">
                  {(['FOR', 'DES', 'CON', 'INT', 'SAB', 'CAR'] as const).map((k) => {
                    const p = preview.computed.protections[k];
                    return (
                      <div
                        key={k}
                        className={`rounded border py-1.5 ${
                          p.proficient
                            ? 'border-accent/60 bg-primary/20'
                            : 'border-border bg-surface-elevated'
                        }`}
                      >
                        <span className="text-[10px] text-muted block">{k}</span>
                        <span className="font-bold">{p.total}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="text-xs text-muted space-y-1 pt-2 border-t border-border">
                <div className="flex justify-between">
                  <span>Deslocamento:</span>
                  <strong className="text-foreground">
                    {preview.computed.effectiveDisplacement} m
                  </strong>
                </div>
                <div className="flex justify-between">
                  <span>Limite de Volume:</span>
                  <strong className="text-foreground">
                    {preview.computed.usedVolume}/{preview.computed.maxVolume}
                  </strong>
                </div>
                <div className="flex justify-between">
                  <span>Fragmentação Arcana:</span>
                  <strong className="text-foreground">
                    {preview.computed.arcaneFragmentLimit}
                  </strong>
                </div>
              </div>
            </>
          ) : (
            <div className="py-6 text-center text-xs text-muted">
              Calculando pré-visualização no servidor de regras...
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
