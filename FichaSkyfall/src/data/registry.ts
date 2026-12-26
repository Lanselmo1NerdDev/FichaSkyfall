import type {
  BackgroundDefinition,
  CampaignRestrictions,
  ClassDefinition,
  ClassId,
  ConditionDefinition,
  ContentPackId,
  CurseDefinition,
  DeityDefinition,
  EquipmentItemDefinition,
  LegacyDefinition,
  PathDefinition,
  SpecialMaterialDefinition,
  SpellDefinition,
  SpellLayer,
  TalentDefinition,
  UniverseLoreDefinition,
} from '@/types';
import { DEFAULT_CAMPAIGN_RESTRICTIONS } from '@/types';
import { CORE_LEGACIES } from './core/legacies';
import { CORE_CURSES } from './core/curses';
import { CORE_BACKGROUNDS } from './core/backgrounds';
import { CORE_CLASSES } from './core/classes';
import { CORE_PATHS } from './core/paths';
import { CORE_DEITIES } from './core/deities';
import { CORE_EQUIPMENT } from './core/equipment';
import { CORE_SPELLS } from './core/spells';
import { CORE_CONDITIONS } from './conditions';
import {
  ALL_UNIVERSE_LORE,
  EXPANSION_EQUIPMENT,
  EXPANSION_HERITAGES,
  EXPANSION_LEGACIES,
  EXPANSION_LEGACY_ART,
  EXPANSION_SPECIAL_MATERIALS,
} from './expansions';

export interface RuntimeContentPack {
  id: string;
  name: string;
  legacies?: LegacyDefinition[];
  curses?: CurseDefinition[];
  backgrounds?: BackgroundDefinition[];
  paths?: PathDefinition[];
  spells?: SpellDefinition[];
  equipment?: EquipmentItemDefinition[];
}

export interface CatalogSummary {
  legacies: number;
  curses: number;
  backgrounds: number;
  classes: number;
  paths: number;
  deities: number;
  spells: number;
  equipment: number;
  conditions: number;
}

class DataRegistry {
  private runtimePacks = new Map<string, RuntimeContentPack>();

  registerRuntimePack(pack: RuntimeContentPack): void {
    this.runtimePacks.set(pack.id, pack);
  }

  unregisterRuntimePack(id: string): void {
    this.runtimePacks.delete(id);
  }

  clearRuntimePacks(): void {
    this.runtimePacks.clear();
  }

  private isPackEnabled(
    packId: ContentPackId,
    enabledPacks: readonly ContentPackId[]
  ): boolean {
    return packId === 'core' || enabledPacks.includes(packId);
  }

  private hydrateLegacy(
    legacy: LegacyDefinition,
    enabledPacks?: readonly ContentPackId[]
  ): LegacyDefinition {
    const extraHeritages = EXPANSION_HERITAGES.filter(
      (h) =>
        h.legacyId === legacy.id &&
        (!enabledPacks ||
          !h.packId ||
          this.isPackEnabled(h.packId, enabledPacks))
    );
    const baseHeritages = enabledPacks
      ? legacy.heritages.filter(
          (h) => !h.packId || this.isPackEnabled(h.packId, enabledPacks)
        )
      : legacy.heritages;

    const extraArt = EXPANSION_LEGACY_ART.filter(
      (entry) =>
        entry.legacyId === legacy.id &&
        (!enabledPacks || this.isPackEnabled(entry.packId, enabledPacks))
    ).map((entry) => entry.art);

    if (
      extraHeritages.length === 0 &&
      extraArt.length === 0 &&
      baseHeritages.length === legacy.heritages.length
    ) {
      return legacy;
    }

    return {
      ...legacy,
      heritages: [...baseHeritages, ...extraHeritages],
      referenceArt:
        legacy.referenceArt || extraArt.length > 0
          ? [...(legacy.referenceArt ?? []), ...extraArt]
          : undefined,
    };
  }

  getLegacies(
    restrictions: CampaignRestrictions = DEFAULT_CAMPAIGN_RESTRICTIONS
  ): LegacyDefinition[] {
    const blocked = new Set(restrictions.blockedLegacyIds);
    const runtime = Array.from(this.runtimePacks.values()).flatMap(
      (p) => p.legacies ?? []
    );
    return [...CORE_LEGACIES, ...EXPANSION_LEGACIES, ...runtime]
      .filter(
        (item) =>
          this.isPackEnabled(item.packId, restrictions.enabledPacks) &&
          !blocked.has(item.id)
      )
      .map((item) => this.hydrateLegacy(item, restrictions.enabledPacks));
  }

  getLegacyById(id: string): LegacyDefinition | undefined {
    const runtime = Array.from(this.runtimePacks.values()).flatMap(
      (p) => p.legacies ?? []
    );
    const found = [...CORE_LEGACIES, ...EXPANSION_LEGACIES, ...runtime].find(
      (item) => item.id === id
    );
    return found ? this.hydrateLegacy(found) : undefined;
  }

  getCurses(
    restrictions: CampaignRestrictions = DEFAULT_CAMPAIGN_RESTRICTIONS
  ): CurseDefinition[] {
    if (!restrictions.allowCurses) return [];
    const blocked = new Set(restrictions.blockedCurseIds);
    const runtime = Array.from(this.runtimePacks.values()).flatMap(
      (p) => p.curses ?? []
    );
    return [...CORE_CURSES, ...runtime].filter(
      (item) =>
        this.isPackEnabled(item.packId, restrictions.enabledPacks) &&
        !blocked.has(item.id)
    );
  }

  getCurseById(id: string): CurseDefinition | undefined {
    const runtime = Array.from(this.runtimePacks.values()).flatMap(
      (p) => p.curses ?? []
    );
    return [...CORE_CURSES, ...runtime].find((item) => item.id === id);
  }

  getBackgrounds(
    restrictions: CampaignRestrictions = DEFAULT_CAMPAIGN_RESTRICTIONS
  ): BackgroundDefinition[] {
    const runtime = Array.from(this.runtimePacks.values()).flatMap(
      (p) => p.backgrounds ?? []
    );
    return [...CORE_BACKGROUNDS, ...runtime].filter((item) =>
      this.isPackEnabled(item.packId, restrictions.enabledPacks)
    );
  }

  getBackgroundById(id: string): BackgroundDefinition | undefined {
    const runtime = Array.from(this.runtimePacks.values()).flatMap(
      (p) => p.backgrounds ?? []
    );
    return [...CORE_BACKGROUNDS, ...runtime].find((item) => item.id === id);
  }

  getClasses(
    restrictions: CampaignRestrictions = DEFAULT_CAMPAIGN_RESTRICTIONS
  ): ClassDefinition[] {
    const blocked = new Set(restrictions.blockedClassIds);
    return CORE_CLASSES.filter((item) => !blocked.has(item.id));
  }

  getClassById(id: ClassId): ClassDefinition | undefined {
    return CORE_CLASSES.find((item) => item.id === id);
  }

  getPaths(
    restrictions: CampaignRestrictions = DEFAULT_CAMPAIGN_RESTRICTIONS
  ): PathDefinition[] {
    const blocked = new Set(restrictions.blockedPathIds);
    const runtime = Array.from(this.runtimePacks.values()).flatMap(
      (p) => p.paths ?? []
    );
    return [...CORE_PATHS, ...runtime].filter(
      (item) =>
        this.isPackEnabled(item.packId, restrictions.enabledPacks) &&
        !blocked.has(item.id)
    );
  }

  getPathById(id: string): PathDefinition | undefined {
    const runtime = Array.from(this.runtimePacks.values()).flatMap(
      (p) => p.paths ?? []
    );
    return [...CORE_PATHS, ...runtime].find((item) => item.id === id);
  }

  getDeities(): DeityDefinition[] {
    return [...CORE_DEITIES];
  }

  getDeityById(id: string): DeityDefinition | undefined {
    return CORE_DEITIES.find((d) => d.id === id);
  }

  getSpells(
    layer?: SpellLayer,
    restrictions: CampaignRestrictions = DEFAULT_CAMPAIGN_RESTRICTIONS
  ): SpellDefinition[] {
    const runtime = Array.from(this.runtimePacks.values()).flatMap(
      (p) => p.spells ?? []
    );
    return [...CORE_SPELLS, ...runtime].filter(
      (s) =>
        this.isPackEnabled(s.packId, restrictions.enabledPacks) &&
        (layer ? s.layer === layer : true)
    );
  }

  getSpellById(id: string): SpellDefinition | undefined {
    const runtime = Array.from(this.runtimePacks.values()).flatMap(
      (p) => p.spells ?? []
    );
    return [...CORE_SPELLS, ...runtime].find((s) => s.id === id);
  }

  getEquipment(
    restrictions: CampaignRestrictions = DEFAULT_CAMPAIGN_RESTRICTIONS
  ): EquipmentItemDefinition[] {
    const runtime = Array.from(this.runtimePacks.values()).flatMap(
      (p) => p.equipment ?? []
    );
    return [...CORE_EQUIPMENT, ...EXPANSION_EQUIPMENT, ...runtime].filter((item) =>
      this.isPackEnabled(item.packId, restrictions.enabledPacks)
    );
  }

  getEquipmentById(id: string): EquipmentItemDefinition | undefined {
    const runtime = Array.from(this.runtimePacks.values()).flatMap(
      (p) => p.equipment ?? []
    );
    return [...CORE_EQUIPMENT, ...EXPANSION_EQUIPMENT, ...runtime].find(
      (item) => item.id === id
    );
  }

  getSpecialMaterials(
    restrictions: CampaignRestrictions = DEFAULT_CAMPAIGN_RESTRICTIONS
  ): SpecialMaterialDefinition[] {
    return EXPANSION_SPECIAL_MATERIALS.filter((item) =>
      this.isPackEnabled(item.packId, restrictions.enabledPacks)
    );
  }

  getUniverses(
    restrictions: CampaignRestrictions = DEFAULT_CAMPAIGN_RESTRICTIONS
  ): UniverseLoreDefinition[] {
    return ALL_UNIVERSE_LORE.filter((item) =>
      this.isPackEnabled(item.packId, restrictions.enabledPacks)
    );
  }

  getConditions(): ConditionDefinition[] {
    return [...CORE_CONDITIONS];
  }

  getConditionById(id: string): ConditionDefinition | undefined {
    return CORE_CONDITIONS.find((c) => c.id === id);
  }

  getAllTalents(): TalentDefinition[] {
    const runtimeLegacies = Array.from(this.runtimePacks.values()).flatMap(
      (p) => p.legacies ?? []
    );
    const fromLegacies = [
      ...CORE_LEGACIES,
      ...EXPANSION_LEGACIES,
      ...runtimeLegacies,
    ].flatMap((l) => l.talents);
    const fromCurses = this.getCurses().flatMap((c) => c.talents);
    const fromClasses = CORE_CLASSES.flatMap((c) => c.talents);
    const fromPaths = this.getPaths().flatMap((p) => p.talents);
    return [...fromLegacies, ...fromCurses, ...fromClasses, ...fromPaths];
  }

  getTalentById(id: string): TalentDefinition | undefined {
    return this.getAllTalents().find((t) => t.id === id);
  }

  getCatalogSummary(
    restrictions: CampaignRestrictions = DEFAULT_CAMPAIGN_RESTRICTIONS
  ): CatalogSummary {
    return {
      legacies: this.getLegacies(restrictions).length,
      curses: this.getCurses(restrictions).length,
      backgrounds: this.getBackgrounds(restrictions).length,
      classes: this.getClasses(restrictions).length,
      paths: this.getPaths(restrictions).length,
      deities: CORE_DEITIES.length,
      spells: this.getSpells(undefined, restrictions).length,
      equipment: this.getEquipment(restrictions).length,
      conditions: CORE_CONDITIONS.length,
    };
  }
}

export const dataRegistry = new DataRegistry();
