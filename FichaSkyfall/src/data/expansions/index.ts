import type {
  CampaignScenarioId,
  ContentPackId,
  EquipmentItemDefinition,
  ExpansionPackId,
  HeritageDefinition,
  LegacyDefinition,
  SpecialMaterialDefinition,
  UniverseLoreDefinition,
} from '@/types';
import {
  SANGUE_MACABRO_EQUIPMENT,
  SANGUE_MACABRO_LEGACIES,
  SANGUE_MACABRO_LORE,
  SANGUE_MACABRO_SPECIAL_MATERIALS,
} from './sangueMacabro';
import {
  CODINOME_AMPULHETA_HERITAGES,
  CODINOME_AMPULHETA_LEGACIES,
  CODINOME_AMPULHETA_LEGACY_ART,
  CODINOME_AMPULHETA_LORE,
} from './codinomeAmpulheta';

export interface ExpansionPackMetadata {
  id: ExpansionPackId;
  name: string;
  shortName: string;
  universeCode: string;
  scenarioId: CampaignScenarioId;
  summary: string;
}

export const EXPANSION_PACKS_META: readonly ExpansionPackMetadata[] = [
  {
    id: 'sangue-macabro',
    name: 'Sinfonia do Sangue Macabro',
    shortName: 'Sangue Macabro',
    universeCode: '37:34',
    scenarioId: 'sinfonia-sangue-macabro',
    summary:
      'Universo 37:34 pós-Terceira Grande Queda: Legados Herculen e Petalin, material Sangue Bruto e 15 equipamentos lendários.',
  },
  {
    id: 'codinome-ampulheta',
    name: 'Codinome Ampulheta',
    shortName: 'Codinome Ampulheta',
    universeCode: '12:34',
    scenarioId: 'codinome-ampulheta',
    summary:
      'Universo 12:34 sob a Corte do Crepúsculo: nova herança Elfe do Crepúsculo e os Legados Jotun, Naga e Querub.',
  },
];

export const CANONICAL_UNIVERSE_LORE: UniverseLoreDefinition = {
  id: 'universo-canonico',
  code: '20:00',
  name: 'Opath Canônico (Livro Básico)',
  packId: 'core',
  tagline: 'O continente de Opath frente ao fim, após duas Grandes Quedas.',
  paragraphs: [
    'Cada universo de Skyfall RPG é composto por duas duplas de números separados por “:”. A primeira dupla representa quantas Grandes Quedas aconteceram naquele universo e a variação da última Grande Queda; os dois últimos números representam a variação particular de eventos daquele universo.',
    'O universo canônico apresentado no Livro Básico de Skyfall RPG (Capítulo 6) é numerado como 20:00 — um mundo que já sobreviveu a duas Grandes Quedas e aguarda, em fantasia trágica, pelos sinais da Terceira.',
  ],
  highlights: [
    '11 Legados do Livro Básico, 4 Maldições, 3 Classes e 18 Trilhas',
    'Continente de Opath antes da Terceira Grande Queda',
  ],
};

export const ALL_UNIVERSE_LORE: readonly UniverseLoreDefinition[] = [
  CANONICAL_UNIVERSE_LORE,
  SANGUE_MACABRO_LORE,
  CODINOME_AMPULHETA_LORE,
];

export const EXPANSION_LEGACIES: readonly LegacyDefinition[] = [
  ...SANGUE_MACABRO_LEGACIES,
  ...CODINOME_AMPULHETA_LEGACIES,
];

export const EXPANSION_HERITAGES: readonly HeritageDefinition[] = [
  ...CODINOME_AMPULHETA_HERITAGES,
];

export const EXPANSION_LEGACY_ART = [...CODINOME_AMPULHETA_LEGACY_ART] as const;

export const EXPANSION_EQUIPMENT: readonly EquipmentItemDefinition[] = [
  ...SANGUE_MACABRO_EQUIPMENT,
];

export const EXPANSION_SPECIAL_MATERIALS: readonly SpecialMaterialDefinition[] = [
  ...SANGUE_MACABRO_SPECIAL_MATERIALS,
];

export function getExpansionPackMeta(
  packId: ContentPackId
): ExpansionPackMetadata | undefined {
  if (packId === 'core') return undefined;
  return EXPANSION_PACKS_META.find((p) => p.id === packId);
}

export function getRequiredPackForScenario(
  scenario: CampaignScenarioId = 'padrao'
): ExpansionPackId | null {
  if (scenario === 'sinfonia-sangue-macabro') return 'sangue-macabro';
  if (scenario === 'codinome-ampulheta') return 'codinome-ampulheta';
  return null;
}

export function getScenarioDefaultPacks(
  scenario: CampaignScenarioId = 'padrao'
): ContentPackId[] {
  const req = getRequiredPackForScenario(scenario);
  return req ? ['core', req] : ['core'];
}

export {
  SANGUE_MACABRO_LORE,
  SANGUE_MACABRO_LEGACIES,
  SANGUE_MACABRO_EQUIPMENT,
  SANGUE_MACABRO_SPECIAL_MATERIALS,
  CODINOME_AMPULHETA_LORE,
  CODINOME_AMPULHETA_LEGACIES,
  CODINOME_AMPULHETA_HERITAGES,
  CODINOME_AMPULHETA_LEGACY_ART,
};
