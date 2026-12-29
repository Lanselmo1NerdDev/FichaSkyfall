import type {
  AbilityBlock,
  ActiveEffect,
  ActiveEffectBonus,
  ActiveEffectBonusDamage,
  ActiveEffectRollBonus,
  ActiveEffectRollModifier,
  ActiveEffectSourceKind,
  ActiveEffectSpecialMovement,
  AttributeKey,
  ClassId,
  ComputedAttack,
  CustomEffectTemplate,
  DamageType,
  InventoryItem,
  SkillId,
  SkyfallSheet,
  SpellcastingAttributeKey,
  SpellDefinition,
  StatModifierTarget,
  TalentDefinition,
} from '@/types';
import { dataRegistry } from './registry';
import {
  formatRollBonusBadge,
  formatRollModifierBadge,
  getEspecialistaDieFormula,
} from './rollEffects';
import { SKILLS_BY_ID } from './skills';

export interface ActiveEffectEnhancementRule {
  minLevel?: number;
  requiredClassLevel?: { classId: ClassId; minLevel: number };
  requiredPathId?: string;
  requiredAdvancedPathId?: string;
  requiredTalentId?: string;
  requiredHeritageId?: string;
  requiredDeityId?: string;
  /** Por padrão true quando extraEpCost > 0: exige extraEpCost <= sheet.computed.maxModificationEp */
  respectModLimit?: boolean;
}

export interface ActiveEffectEnhancement {
  id: string;
  /** Texto exibido na opção de escolha (radio) */
  label: string;
  /** Sufixo curto exibido no nome do efeito ativo (ex.: "+2 RD") */
  nameSuffix?: string;
  /** Custo adicional de PE sobre o custo base */
  extraEpCost: number;
  /** Quando definido, substitui o custo total de PE em vez de somar ao custo base */
  overrideEpCost?: number;
  description?: string;
  duration?: string;
  instantOnly?: boolean;
  /** Se true, substitui os bônus base; se false (padrão), soma aos bônus base */
  replaceBonuses?: boolean;
  bonuses?: ActiveEffectBonus[];
  replaceRollModifiers?: boolean;
  rollModifiers?: ActiveEffectRollModifier[];
  replaceRollBonuses?: boolean;
  rollBonuses?: ActiveEffectRollBonus[];
  replaceBonusDamageDice?: boolean;
  bonusDamageDice?: ActiveEffectBonusDamage[];
  grantedConditionIds?: string[];
  displacementMultiplier?: number;
  minPhysicalProtection?: number;
  specialMovements?: ActiveEffectSpecialMovement[];
  meleeReachBonus?: number;
  useSpellcastingAttrForWeapons?: boolean;
  abilityEpCostReduction?: number;
  consumeOnRoll?: boolean;
  extraBadges?: string[];
  tempHpGranted?: number;
  /** Fórmula de dados de cura de PV rolados ao usar (ex.: "1d6", "2d6") */
  healDiceFormula?: string;
  /** Condições removidas da ficha do alvo ao aplicar o efeito (ex.: ["envenenado"]) */
  removeConditionIds?: string[];
  /** Sobrescreve campos do ataque instantâneo (ex.: dano 2d6 -> 3d6 e nota de efeito) */
  instantAttackPatch?: Partial<CatalogInstantAttackConfig>;
  unlockRule?: ActiveEffectEnhancementRule;
}

export type ActiveEffectTargetMode = 'self_only' | 'choose_target';

export type SecondaryWeaponAttackMode = 'unequipped_light';

export interface SecondaryWeaponCandidate {
  item: InventoryItem;
  attack: ComputedAttack;
  /** Fórmula de dano de ataque secundário (sem somar atributo positivo, salvo Combate com Duas Armas) */
  secondaryDamageFormula: string;
  addsAttributeToDamage: boolean;
  /** True quando o item empilhado está equipado em uma mão, mas há cópia(s) extra(s) na mochila */
  isExtraCopy: boolean;
}

export interface CatalogInstantAttackConfig {
  kind: 'spell' | 'weapon';
  attributeMode: 'spellcasting_or_highest_mental' | AttributeKey;
  alwaysProficient?: boolean;
  /** Quando definido, herda ataque, dano, Ampliar e dados extras de um ataque natural já calculado em `computed.attacks` */
  useNaturalAttackId?: string;
  /** Quando o personagem possui este talento, o dado de dano base d6 do ataque muda automaticamente para d8 (sem alterar dados extras de herança) */
  upgradeDieToD8TalentId?: string;
  damageFormula?: string;
  damageType?: DamageType;
  damageTypeFromDracoHeritage?: boolean;
  /** Dados extras adicionais (ex.: +1d6 da modificação Sangue da Herança, que permanece d6 mesmo com Sopro Aprimorado) */
  extraDamageDice?: ComputedAttack['extraDamageDice'];
  note?: string;
}

export interface CatalogAreaShapeChoice {
  id: string;
  label: string;
  shortLabel: string;
  note: string;
  requiredTalentId?: string;
}

export interface ResolvedInstantAttack {
  kind: 'spell' | 'weapon';
  attribute: AttributeKey;
  attackBonus: number;
  isProficient: boolean;
  damageFormula?: string;
  damageType?: DamageType;
  amplifyNote?: string;
  amplifyThreshold?: number;
  amplifyBonusDice?: string;
  extraDamageDice?: ComputedAttack['extraDamageDice'];
  note?: string;
}

export interface AbilityUsesLimitConfig {
  mode: 'proficiency' | 'fixed';
  fixedValue?: number;
  /** Descrição curta do ciclo de recarga (ex.: "por cidade", "por descanso longo", "por cena") */
  resetLabel: string;
}

export interface AbilityUsesState {
  max: number;
  used: number;
  remaining: number;
  resetLabel: string;
}

export interface CatalogActiveEffectSpec {
  sourceId: string;
  sourceKind: ActiveEffectSourceKind;
  name: string;
  sourceLabel?: string;
  description: string;
  duration?: string;
  epCost: number;
  /** Contador de usos limitados da habilidade/talento (ex.: Eu Tenho ume Parente = proficiência por cidade) */
  usesLimit?: AbilityUsesLimitConfig;
  /** Se true, apenas gasta PE / aplica efeito instantâneo (PV/PE temp/cura/condições) sem permanecer em Efeitos Ativos */
  instantOnly?: boolean;
  /** Define se o usuário deve escolher em quem aplicar (você mesmo, aliado da campanha ou outro alvo) em vez de aplicar direto em si */
  targetMode?: ActiveEffectTargetMode;
  /** Quando definido, permite escolher uma arma compatível no modal para rolar um ataque secundário imediato */
  secondaryWeaponAttackMode?: SecondaryWeaponAttackMode;
  /** Quando definido, usar esta habilidade rola um ataque imediato no Dice Tray (e aparece na aba Ataques se causar dano) */
  instantAttack?: CatalogInstantAttackConfig;
  /** Opções de formato/área selecionáveis no modal (ex.: Cone / Esfera 3 m / Linha 9 m com Sopro Dracônico Aprimorado) */
  areaShapeChoices?: CatalogAreaShapeChoice[];
  /** Exige que outro efeito (pelo `sourceId`) já esteja ativo na ficha para poder usar/ativar */
  requiredActiveEffectSourceId?: string;
  /** Rótulo amigável do efeito pré-requisito (ex.: "Inflar") */
  requiredActiveEffectLabel?: string;
  /** Aplica penalidade arcana de armadura ao conjurar magia (camada superficial+) */
  isArcaneSpell?: boolean;
  bonuses: ActiveEffectBonus[];
  rollModifiers?: ActiveEffectRollModifier[];
  rollBonuses?: ActiveEffectRollBonus[];
  bonusDamageDice?: ActiveEffectBonusDamage[];
  grantedConditionIds?: string[];
  removeConditionIds?: string[];
  displacementMultiplier?: number;
  minPhysicalProtection?: number;
  specialMovements?: ActiveEffectSpecialMovement[];
  meleeReachBonus?: number;
  useSpellcastingAttrForWeapons?: boolean;
  abilityEpCostReduction?: number;
  consumeOnRoll?: boolean;
  extraBadges?: string[];
  tempHpGranted?: number;
  tempHpFromClassLevel?: ClassId;
  tempEpFromProficiency?: boolean;
  healDiceFormula?: string;
  /** Rótulo da versão base quando houver opções de aumento */
  baseOptionLabel?: string;
  /** Opções de aumento/modificação liberáveis por nível, trilha avançada, talento, deusa ou limite de modificação */
  enhancements?: ActiveEffectEnhancement[];
}

export interface ResolvedActivationOption {
  id: string;
  label: string;
  isBase: boolean;
  extraEpCost: number;
  totalCost: number;
  canAfford: boolean;
  resolvedSpec: CatalogActiveEffectSpec;
}

export const DAMAGE_TYPES_LIST: readonly DamageType[] = [
  'Ácido',
  'Contundente',
  'Cortante',
  'Elétrico',
  'Energético',
  'Especial',
  'Gélido',
  'Ígneo',
  'Necrótico',
  'Perfurante',
  'Psíquico',
  'Radiante',
  'Sônico',
  'Venenoso',
] as const;

/**
 * Habilidades temporárias de Herança cuja regra está descrita no bloco da Herança
 * (sem item separado em `heritage.traits`), para exibição e ativação na ficha.
 */
const HERITAGE_ACTIVATABLE_TRAITS: Record<string, readonly AbilityBlock[]> = {
  'humani-mortalha': [
    {
      id: 'humani-mortalha-companheira',
      name: 'A Morte é Minha Companheira',
      execution: 'reacao',
      epCost: 0,
      descriptors: ['HUMANI', 'MORTALHA'],
      duration: 'Instantânea',
      summary:
        'Quando uma criatura cai a 0 PV em combate, recebe PE temporários iguais ao seu bônus de proficiência.',
    },
  ],
  'kishin-lideranca': [
    {
      id: 'kishin-lideranca-inspirar',
      name: 'Inspirar Aliados (Liderança Alada)',
      execution: 'acao_bonus',
      epCost: 0,
      descriptors: ['KISHIN', 'INSPIRAÇÃO'],
      duration: 'Uma cena',
      summary: 'Inspira aliados em até 9 m com sua presença de liderança.',
    },
  ],
  'sanguir-alquimista-vitae': [
    {
      id: 'sanguir-alquimista-modificar',
      name: 'Modificar com Sangue',
      execution: 'acao_bonus',
      epCost: 0,
      descriptors: ['SANGUIR', 'VITAE'],
      duration: 'Uma cena',
      summary: 'Concede um descritor extra a uma arma empunhada por uma cena.',
    },
  ],
  'sanguir-superpredador': [
    {
      id: 'sanguir-superpredador-cacada',
      name: 'Finalizar a Caçada',
      execution: 'passiva',
      epCost: 0,
      descriptors: ['SANGUIR', 'SUPERPREDADOR'],
      duration: 'Enquanto Machucado',
      summary: 'Recebe vantagem em testes e ataques enquanto estiver Machucado.',
    },
  ],
  'tatsunoko-kobo': [
    {
      id: 'tatsunoko-kobo-juiz',
      name: 'Juiz da Kobo',
      execution: 'passiva',
      epCost: 0,
      descriptors: ['TATSUNOKO', 'KOBO'],
      duration: 'Próximo teste',
      summary:
        'Recebe vantagem em testes de Diplomacia, Intuição ou Intimidação para arbitrar e julgar.',
    },
  ],
};

/**
 * Catálogo estruturado de modificações temporárias das habilidades, talentos e magias
 * oficiais do Livro Básico de Skyfall RPG 1.0.
 */
const CATALOG_EFFECTS_BY_ID: Record<
  string,
  Omit<CatalogActiveEffectSpec, 'sourceId' | 'sourceLabel'>
> = {
  // === ANTECEDENTES ===
  'bg-sempre-em-fuga': {
    sourceKind: 'ability',
    name: 'Sempre em Fuga',
    description:
      'No começo do turno, aumenta seu deslocamento em +3 m até o fim do turno.',
    duration: 'Até o fim do turno',
    epCost: 1,
    bonuses: [{ target: { type: 'Displacement' }, modifier: { type: 'Fixed', value: 3 } }],
  },
  'bg-mascaras': {
    sourceKind: 'ability',
    name: 'Esconder-se na Multidão',
    description:
      'Fica Invisível enquanto estiver em meio a uma multidão (Protegido e vantagem em ataques).',
    duration: 'Até o fim do próximo turno',
    epCost: 1,
    bonuses: [],
    grantedConditionIds: ['invisivel'],
  },
  'bg-marcas-terriveis': {
    sourceKind: 'ability',
    name: 'Marcas Terríveis',
    description: 'Recebe resistência a dano Necrótico contra o ataque disparador.',
    duration: 'Até o fim do turno',
    epCost: 1,
    bonuses: [
      {
        target: { type: 'DamageResistance', damageType: 'Necrótico' },
        modifier: { type: 'Fixed', value: 1 },
      },
    ],
  },
  'bg-animar-plateia': {
    sourceKind: 'ability',
    name: 'Animar a Plateia',
    description:
      'Performance ativa: criaturas em 9 m ficam Encantadas enquanto mantiver a apresentação.',
    duration: 'Enquanto mantiver',
    epCost: 1,
    bonuses: [],
    extraBadges: ['Criaturas em 9 m: Encantadas'],
  },
  'bg-oferta-relampago': {
    sourceKind: 'ability',
    name: 'Oferta Relâmpago',
    description:
      'Ao gastar 1 ponto de catarse, reduz em -1 PE o custo de todas as suas habilidades até o fim do turno (mínimo 1 PE).',
    duration: 'Até o fim do turno',
    epCost: 0,
    bonuses: [],
    abilityEpCostReduction: 1,
  },
  'bg-investigacao-precisa': {
    sourceKind: 'ability',
    name: 'Investigação Precisa',
    description:
      '1×/rodada, recebe vantagem em testes de INT, SAB ou CAR para investigar uma cena ou descobrir informações.',
    duration: 'Próximo teste (1×/rodada)',
    epCost: 0,
    bonuses: [],
    consumeOnRoll: true,
    rollModifiers: [
      {
        mode: 'advantage',
        scope: { type: 'attributes', attributes: ['INT', 'SAB', 'CAR'] },
        label: 'Vantagem: INT/SAB/CAR',
      },
    ],
  },
  'bg-eureka': {
    sourceKind: 'ability',
    name: 'Eureka',
    description:
      'Vantagem no próximo teste de INT ou SAB para pesquisar ou descobrir informações.',
    duration: 'Próximo teste',
    epCost: 1,
    bonuses: [],
    consumeOnRoll: true,
    rollModifiers: [
      {
        mode: 'advantage',
        scope: { type: 'attributes', attributes: ['INT', 'SAB'] },
        label: 'Vantagem: INT/SAB',
      },
    ],
  },
  'bg-veterano-campo': {
    sourceKind: 'ability',
    name: 'Veterano de Campo',
    description:
      'Vantagem em todos os testes e ataques durante a 1ª rodada de combate.',
    duration: '1ª rodada',
    epCost: 1,
    bonuses: [],
    rollModifiers: [
      {
        mode: 'advantage',
        scope: { type: 'all_rolls' },
        label: 'Vantagem: Todos os testes e ataques',
      },
    ],
  },
  'bg-carteira-opathiana': {
    sourceKind: 'ability',
    name: 'Carteira Opathiana de Habilitação',
    description:
      'Proficiência (ou Expert se já proficiente) na Aptidão de condução do veículo.',
    duration: 'Uma cena',
    epCost: 1,
    bonuses: [],
    extraBadges: ['Prof./Expert em Condução'],
  },

  // === LEGADOS, HERANÇAS & TALENTOS DE LEGADO ===
  'anuro-bufonin-inflar': {
    sourceKind: 'ability',
    name: 'Inflar',
    description:
      'Vantagem em CAR (Intimidação/Diplomacia) e +1,5 m de alcance nos ataques corpo a corpo.',
    duration: 'Uma cena',
    epCost: 1,
    bonuses: [],
    meleeReachBonus: 1.5,
    rollModifiers: [
      {
        mode: 'advantage',
        scope: {
          type: 'skills',
          skillIds: ['intimidacao', 'diplomacia'],
          attribute: 'CAR',
        },
        label: 'Vantagem: CAR (Intimidação/Diplomacia)',
      },
    ],
  },
  'anuro-ranin-soro': {
    sourceKind: 'ability',
    name: 'Produzir Soro',
    description:
      'Cura condição Envenenado ou reduz doença em 1 nível no alvo tocado. Com o talento Soro Restaurador, pode gastar +1 PE (repetível) para curar +1d6 PV.',
    duration: 'Instantânea',
    epCost: 1,
    instantOnly: true,
    targetMode: 'choose_target',
    removeConditionIds: ['envenenado'],
    bonuses: [],
    baseOptionLabel: 'Soro base (remove Envenenado ou reduz doença em 1 nível)',
    enhancements: [
      {
        id: 'soro-1d6',
        label: 'Soro Restaurador (+1 PE: cura +1d6 PV)',
        nameSuffix: '+1d6 PV',
        extraEpCost: 1,
        healDiceFormula: '1d6',
        description: 'Remove Envenenado/reduz doença em 1 nível e recupera 1d6 PV.',
        unlockRule: { requiredTalentId: 'anuro-soro-restaurador' },
      },
      {
        id: 'soro-2d6',
        label: 'Soro Restaurador (+2 PE: cura +2d6 PV)',
        nameSuffix: '+2d6 PV',
        extraEpCost: 2,
        healDiceFormula: '2d6',
        description: 'Remove Envenenado/reduz doença em 1 nível e recupera 2d6 PV.',
        unlockRule: { requiredTalentId: 'anuro-soro-restaurador' },
      },
      {
        id: 'soro-3d6',
        label: 'Soro Restaurador (+3 PE: cura +3d6 PV)',
        nameSuffix: '+3d6 PV',
        extraEpCost: 3,
        healDiceFormula: '3d6',
        description: 'Remove Envenenado/reduz doença em 1 nível e recupera 3d6 PV.',
        unlockRule: { requiredTalentId: 'anuro-soro-restaurador' },
      },
      {
        id: 'soro-4d6',
        label: 'Soro Restaurador (+4 PE: cura +4d6 PV)',
        nameSuffix: '+4d6 PV',
        extraEpCost: 4,
        healDiceFormula: '4d6',
        description: 'Remove Envenenado/reduz doença em 1 nível e recupera 4d6 PV.',
        unlockRule: { requiredTalentId: 'anuro-soro-restaurador' },
      },
      {
        id: 'soro-5d6',
        label: 'Soro Restaurador (+5 PE: cura +5d6 PV)',
        nameSuffix: '+5d6 PV',
        extraEpCost: 5,
        healDiceFormula: '5d6',
        description: 'Remove Envenenado/reduz doença em 1 nível e recupera 5d6 PV.',
        unlockRule: { requiredTalentId: 'anuro-soro-restaurador' },
      },
    ],
  },
  'anuro-bolota-devastadora': {
    sourceKind: 'talent',
    name: 'Esfera Anuri da Destruição',
    description:
      'Ação (enquanto inflado): seu movimento não provoca ataques de oportunidade e você pode realizar um ataque corpo a corpo ao passar por inimigos.',
    duration: 'Até o fim do turno',
    epCost: 1,
    requiredActiveEffectSourceId: 'anuro-bufonin-inflar',
    requiredActiveEffectLabel: 'Inflar',
    bonuses: [],
    extraBadges: ['Sem Ataque de Oportunidade', 'Requer Inflar'],
  },
  'anuro-derme-catalisadora': {
    sourceKind: 'talent',
    name: 'Derme Catalisadora de Elementos',
    description:
      'Resistência ao elemento sofrido pela cena e +1d6 ESPECIAL no próximo ataque (arma ou magia; apenas o dado extra é consumido ao atacar).',
    duration: 'Uma cena',
    epCost: 1,
    bonuses: [
      {
        target: { type: 'DamageResistance', damageType: 'Ácido' },
        modifier: { type: 'Fixed', value: 1 },
      },
    ],
    bonusDamageDice: [
      {
        formula: '1d6',
        damageType: 'Especial',
        includeSpells: true,
        consumeOnAttack: true,
      },
    ],
    baseOptionLabel:
      'Elemento Ácido (Resistência a Ácido pela cena + 1d6 Especial no próximo ataque)',
    enhancements: [
      {
        id: 'derme-eletrico',
        label:
          'Elemento Elétrico (Resistência a Elétrico pela cena + 1d6 Especial no próximo ataque)',
        nameSuffix: 'Elétrico',
        extraEpCost: 0,
        replaceBonuses: true,
        bonuses: [
          {
            target: { type: 'DamageResistance', damageType: 'Elétrico' },
            modifier: { type: 'Fixed', value: 1 },
          },
        ],
      },
      {
        id: 'derme-gelido',
        label:
          'Elemento Gélido (Resistência a Gélido pela cena + 1d6 Especial no próximo ataque)',
        nameSuffix: 'Gélido',
        extraEpCost: 0,
        replaceBonuses: true,
        bonuses: [
          {
            target: { type: 'DamageResistance', damageType: 'Gélido' },
            modifier: { type: 'Fixed', value: 1 },
          },
        ],
      },
      {
        id: 'derme-igneo',
        label:
          'Elemento Ígneo (Resistência a Ígneo pela cena + 1d6 Especial no próximo ataque)',
        nameSuffix: 'Ígneo',
        extraEpCost: 0,
        replaceBonuses: true,
        bonuses: [
          {
            target: { type: 'DamageResistance', damageType: 'Ígneo' },
            modifier: { type: 'Fixed', value: 1 },
          },
        ],
      },
    ],
  },
  'anuro-deslocamento-perigoso': {
    sourceKind: 'talent',
    name: 'Deslocamento Perigoso (Ataque)',
    description:
      'Durante deslocamento especial (natação/escalada/salto), seu próximo ataque (arma ou magia) causa +1d8 de dano adicional.',
    duration: 'Próximo ataque',
    epCost: 0,
    bonuses: [],
    bonusDamageDice: [
      {
        formula: '1d8',
        includeSpells: true,
        consumeOnAttack: true,
        label: '+1d8 (Desloc. Especial — próximo ataque)',
      },
    ],
  },
  'anuro-linguada-mortal': {
    sourceKind: 'talent',
    name: 'Linguada Mortal',
    description:
      'Ação Livre (+2 PE nas ações de Língua Versátil, 1×/turno): saca e realiza um ataque secundário com uma arma LEVE que não esteja equipada.',
    duration: 'Instantânea',
    epCost: 2,
    instantOnly: true,
    secondaryWeaponAttackMode: 'unequipped_light',
    bonuses: [],
  },
  'draco-sangue-draconico': {
    sourceKind: 'ability',
    name: 'Sopro Dracônico',
    description:
      'Sopro elemental em cone/área com proficiência garantida (2d6 de dano do elemento da herança; erro metade).',
    duration: 'Instantânea',
    epCost: 1,
    instantOnly: true,
    baseOptionLabel: 'Sopro Dracônico base (2d6 do elemento da herança · erro metade)',
    instantAttack: {
      kind: 'spell',
      attributeMode: 'spellcasting_or_highest_mental',
      alwaysProficient: true,
      upgradeDieToD8TalentId: 'draco-sopro-aprimorado',
      damageFormula: '2d6',
      damageTypeFromDracoHeritage: true,
      note: 'Cone/Área · Erro: metade do dano',
    },
    areaShapeChoices: [
      {
        id: 'cone',
        label: 'Cone padrão (+0 PE)',
        shortLabel: 'Cone',
        note: 'Cone · Erro: metade do dano',
      },
      {
        id: 'esfera',
        label: '+0 PE [MUDA] Alcance 9 m (6 q) · Esfera de 3 m (2 q) de raio',
        shortLabel: 'Esfera 3 m (9 m)',
        note: 'Alcance 9 m (6 q) · Esfera de 3 m (2 q) de raio · Erro: metade do dano',
        requiredTalentId: 'draco-sopro-aprimorado',
      },
      {
        id: 'linha',
        label: '+0 PE [MUDA] Linha de 9 m (6 q) de comprimento',
        shortLabel: 'Linha 9 m',
        note: 'Linha de 9 m (6 q) de comprimento · Erro: metade do dano',
        requiredTalentId: 'draco-sopro-aprimorado',
      },
    ],
    bonuses: [],
    enhancements: [
      {
        id: 'draco-sangue-eletrico',
        label:
          'Sangue Elétrico (+1 PE: +1d6 Elétrico [2d6+1d6] e pode movimentar 1 criatura afetada dentro do alcance)',
        nameSuffix: 'Sangue Elétrico',
        extraEpCost: 1,
        instantAttackPatch: {
          extraDamageDice: [
            { formula: '1d6', damageType: 'Elétrico', sourceName: 'Sangue Elétrico' },
          ],
          note: 'Cone/Área · Erro: metade do dano · Move 1 criatura afetada para outro ponto dentro do alcance',
        },
        extraBadges: ['2d6+1d6 Elétrico', 'Move 1 criatura na área'],
        unlockRule: {
          requiredHeritageId: 'draco-azuis',
          respectModLimit: true,
        },
      },
      {
        id: 'draco-sangue-necrotico',
        label:
          'Sangue Necrótico (+1 PE: Acerto +1d6 Necrótico [2d6+1d6] e deixa 1 alvo Envenenado até o começo do seu próximo turno)',
        nameSuffix: 'Sangue Necrótico',
        extraEpCost: 1,
        instantAttackPatch: {
          extraDamageDice: [
            { formula: '1d6', damageType: 'Necrótico', sourceName: 'Sangue Necrótico' },
          ],
          note: 'Cone/Área · Erro: metade do dano · Acerto: deixa 1 criatura alvo Envenenada até o começo do seu próximo turno',
        },
        extraBadges: ['2d6+1d6 Necrótico', 'Alvo Envenenado (acerto)'],
        unlockRule: {
          requiredHeritageId: 'draco-pretas',
          respectModLimit: true,
        },
      },
      {
        id: 'draco-sangue-frio',
        label:
          'Sangue Frio (+1 PE: Acerto +1d6 Gélido [2d6+1d6] e deixa 1 alvo Desprotegido (DES) contra o próximo ATAQUE)',
        nameSuffix: 'Sangue Frio',
        extraEpCost: 1,
        instantAttackPatch: {
          extraDamageDice: [
            { formula: '1d6', damageType: 'Gélido', sourceName: 'Sangue Frio' },
          ],
          note: 'Cone/Área · Erro: metade do dano · Acerto: deixa 1 criatura alvo Desprotegida (DES) contra o próximo ATAQUE',
        },
        extraBadges: ['2d6+1d6 Gélido', 'Desprotegido (DES) no próximo ataque'],
        unlockRule: {
          requiredHeritageId: 'draco-brancas',
          respectModLimit: true,
        },
      },
      {
        id: 'draco-sangue-acido',
        label:
          'Sangue Ácido (+1 PE: Acerto +1d6 Ácido [2d6+1d6] e deixa 1 alvo Desprotegido (CON) até o começo do seu próximo turno)',
        nameSuffix: 'Sangue Ácido',
        extraEpCost: 1,
        instantAttackPatch: {
          extraDamageDice: [
            { formula: '1d6', damageType: 'Ácido', sourceName: 'Sangue Ácido' },
          ],
          note: 'Cone/Área · Erro: metade do dano · Acerto: deixa 1 criatura alvo Desprotegida (CON) até o começo do seu próximo turno',
        },
        extraBadges: ['2d6+1d6 Ácido', 'Alvo Desprotegido (CON)'],
        unlockRule: {
          requiredHeritageId: 'draco-verdes',
          respectModLimit: true,
        },
      },
      {
        id: 'draco-sangue-igneo',
        label:
          'Sangue Ígneo (+1 PE: Acerto +1d6 Ígneo [2d6+1d6] e deixa 1 alvo Em Chamas)',
        nameSuffix: 'Sangue Ígneo',
        extraEpCost: 1,
        instantAttackPatch: {
          extraDamageDice: [
            { formula: '1d6', damageType: 'Ígneo', sourceName: 'Sangue Ígneo' },
          ],
          note: 'Cone/Área · Erro: metade do dano · Acerto: deixa 1 criatura alvo Em Chamas',
        },
        extraBadges: ['2d6+1d6 Ígneo', 'Alvo Em Chamas (acerto)'],
        unlockRule: {
          requiredHeritageId: 'draco-vermelhas',
          respectModLimit: true,
        },
      },
    ],
  },
  'draco-frenesi': {
    sourceKind: 'talent',
    name: 'Frenesi Dracônico',
    description:
      'Modificação (+2 PE [ADICIONA]) em ataques com o descritor ARMA: após o ataque, realiza um Ataque Corpo a Corpo com suas Armas Dracônicas como ação livre causando dano do elemento da sua herança.',
    duration: 'Instantânea',
    epCost: 2,
    instantOnly: true,
    instantAttack: {
      kind: 'weapon',
      useNaturalAttackId: 'natural-draco-armas-draconicas',
      attributeMode: 'FOR',
      alwaysProficient: true,
      damageFormula: '1d6',
      damageTypeFromDracoHeritage: true,
      note: 'Ação Livre após ataque com ARMA · Armas Dracônicas com dano do tipo da herança',
    },
    bonuses: [],
  },
  'draco-presenca': {
    sourceKind: 'ability',
    name: 'Impor Presença Dracônica',
    description:
      'Reação (1 PE, gatilho: você joga iniciativa) · 9 m (6 q) · criaturas à sua escolha · Ataque mágico vs CAR (proficiente). Acerto: alvo fica Amedrontado até o final do seu primeiro turno.',
    duration: 'Instantânea',
    epCost: 1,
    instantOnly: true,
    instantAttack: {
      kind: 'spell',
      attributeMode: 'spellcasting_or_highest_mental',
      alwaysProficient: true,
      note: 'Reação (gatilho: jogar iniciativa) · 9 m (6 q) · Mágico vs CAR · Acerto: Amedrontado até o final do seu 1º turno',
    },
    bonuses: [],
  },
  // === EXPANSÃO: SINFONIA DO SANGUE MACABRO (37:34) ===
  'herculen-propulsao-alada': {
    sourceKind: 'ability',
    name: 'Propulsão Alada',
    description:
      'Recebe velocidade de voo igual ao seu deslocamento até o final do turno. Deve terminar o turno (ou interromper movimento para ação/ação bônus) no chão, ou fica Caído.',
    duration: 'Até o final do turno',
    epCost: 1,
    bonuses: [],
    specialMovements: [{ kind: 'voo', matchTerrestrial: true }],
  },
  'herculen-resistir-ate-o-fim': {
    sourceKind: 'ability',
    name: 'Resistir até o Fim',
    description:
      'Reação (1×/Arco de Aventura): ao ser reduzido a 0 PV ou menos, jogue 1d20; se o resultado for ≤ sua redução (RD), fica com 1 PV em vez disso.',
    duration: 'Instantânea',
    epCost: 2,
    instantOnly: true,
    bonuses: [],
  },
  'herculen-metal-inquebravel': {
    sourceKind: 'talent',
    name: 'Resistir até o Fim',
    description:
      'Reação (1×/Arco de Aventura): ao ser reduzido a 0 PV ou menos, jogue 1d20; se o resultado for ≤ sua redução (RD), fica com 1 PV em vez disso.',
    duration: 'Instantânea',
    epCost: 2,
    instantOnly: true,
    bonuses: [],
  },
  'petalin-metamorfose-seiva': {
    sourceKind: 'ability',
    name: 'Metamorfose de Seiva',
    description:
      'Transforma seiva vital (Dados de Vida × 10 em T$ temporários) em armas, armaduras e/ou escudos sem volume até o final da cena (1×/cena).',
    duration: 'Uma cena',
    epCost: 0,
    bonuses: [],
    enhancements: [
      {
        id: 'petalin-seiva-proficiente',
        label: '+2 PE [ADICIONA]: Proficiência nos equipamentos criados',
        nameSuffix: 'Proficiente',
        extraEpCost: 2,
        extraBadges: ['Proficiente nos itens de seiva'],
      },
      {
        id: 'petalin-seiva-vinhas',
        label: '+2 PE [ADICIONA] (Gemni): Criar 1 equipamento com material especial',
        nameSuffix: 'Em Vinhas',
        extraEpCost: 2,
        extraBadges: ['Material Especial (Gemni)'],
        unlockRule: { requiredHeritageId: 'petalin-gemni' },
      },
      {
        id: 'petalin-seiva-frutos',
        label: '+2 PE [ADICIONA] (Angio): Criar poções em forma de frutos mágicos',
        nameSuffix: 'Em Frutos',
        extraEpCost: 2,
        extraBadges: ['Frutos Mágicos / Poções (Angio)'],
        unlockRule: { requiredHeritageId: 'petalin-angio' },
      },
      {
        id: 'petalin-seiva-cravo',
        label: '+2 PE [ADICIONA] (O Cravo que Briga): Armas criadas causam +1d4 de dano',
        nameSuffix: 'Espinhos (+1d4)',
        extraEpCost: 2,
        bonusDamageDice: [{ formula: '1d4', label: '+1d4 (O Cravo que Briga)' }],
        unlockRule: { requiredTalentId: 'petalin-cravo-que-briga' },
      },
    ],
  },
  // === EXPANSÃO: CODINOME AMPULHETA (12:34) ===
  'elfe-crepusculo-sorte': {
    sourceKind: 'ability',
    name: 'Elfo do Crepúsculo',
    description:
      'Gasta 1 PE (a até 9 m do aliado escolhido no descanso) para substituir o resultado de 1d20 por um dos resultados anotados.',
    duration: 'Instantânea',
    epCost: 1,
    instantOnly: true,
    bonuses: [],
  },
  'jotun-transformar-em-bloco': {
    sourceKind: 'ability',
    name: 'Transformar em Bloco',
    description:
      'Reação (1×/cena): transforma-se em bloco de gelo até o começo do próximo turno. Fica Marcada e recebe vulnerabilidade a dano ÍGNEO.',
    duration: 'Começo do próximo turno',
    epCost: 2,
    bonuses: [
      {
        target: { type: 'DamageVulnerability', damageType: 'Ígneo' },
        modifier: { type: 'Fixed', value: 1 },
      },
    ],
    grantedConditionIds: ['marcado'],
  },
  'jotun-bloco-de-gelo': {
    sourceKind: 'talent',
    name: 'Transformar em Bloco',
    description:
      'Reação (1×/cena): transforma-se em bloco de gelo até o começo do próximo turno. Fica Marcada e recebe vulnerabilidade a dano ÍGNEO.',
    duration: 'Começo do próximo turno',
    epCost: 2,
    bonuses: [
      {
        target: { type: 'DamageVulnerability', damageType: 'Ígneo' },
        modifier: { type: 'Fixed', value: 1 },
      },
    ],
    grantedConditionIds: ['marcado'],
  },
  'naga-mudar-forma': {
    sourceKind: 'ability',
    name: 'Mudar a Forma da Serpente',
    description:
      'Alterna entre Forma Lua (bípede: +1,5 m deslocamento e +2 Proteção de DES) e Forma Pó (serpente: escalada e +2 Proteção de FOR).',
    duration: 'Uma cena (até alternar)',
    epCost: 0,
    bonuses: [],
    enhancements: [
      {
        id: 'naga-forma-lua',
        label: 'Forma Lua (Bípede): +1,5 m deslocamento e +2 Proteção de DES',
        nameSuffix: 'Forma Lua',
        extraEpCost: 0,
        replaceBonuses: true,
        bonuses: [
          { target: { type: 'Displacement' }, modifier: { type: 'Fixed', value: 1.5 } },
          {
            target: { type: 'Protection', attribute: 'DES' },
            modifier: { type: 'Fixed', value: 2 },
          },
        ],
      },
      {
        id: 'naga-forma-po',
        label: 'Forma Pó (Serpente): Escalada e +2 Proteção de FOR',
        nameSuffix: 'Forma Pó',
        extraEpCost: 0,
        replaceBonuses: true,
        bonuses: [
          {
            target: { type: 'Protection', attribute: 'FOR' },
            modifier: { type: 'Fixed', value: 2 },
          },
        ],
        specialMovements: [{ kind: 'escalada', matchTerrestrial: true }],
      },
      {
        id: 'naga-forma-po-rd',
        label: '+1 PE [ADICIONA] (Filho do Pó): Forma Pó +2 RD até o próximo turno',
        nameSuffix: 'Forma Pó (+2 RD)',
        extraEpCost: 1,
        replaceBonuses: true,
        bonuses: [
          {
            target: { type: 'Protection', attribute: 'FOR' },
            modifier: { type: 'Fixed', value: 2 },
          },
          { target: { type: 'DamageReduction' }, modifier: { type: 'Fixed', value: 2 } },
        ],
        specialMovements: [{ kind: 'escalada', matchTerrestrial: true }],
        unlockRule: { requiredHeritageId: 'naga-rastejadora' },
      },
      {
        id: 'naga-forma-lua-passo',
        label: '+1 PE [ADICIONA] (Filho da Lua): Forma Lua + move 3 m sem AdO',
        nameSuffix: 'Forma Lua (+3 m)',
        extraEpCost: 1,
        replaceBonuses: true,
        bonuses: [
          { target: { type: 'Displacement' }, modifier: { type: 'Fixed', value: 1.5 } },
          {
            target: { type: 'Protection', attribute: 'DES' },
            modifier: { type: 'Fixed', value: 2 },
          },
        ],
        extraBadges: ['Move 3 m sem AdO'],
        unlockRule: { requiredHeritageId: 'naga-altiva' },
      },
    ],
  },
  'querub-canto-angelical': {
    sourceKind: 'ability',
    name: 'Canto Angelical',
    description:
      'Ataque mágico à distância (9 m, mágico vs CON): no acerto causa 1d10 de dano TROVEJANTE e recupera 1 PE (1×/turno).',
    duration: 'Instantânea',
    epCost: 2,
    instantOnly: true,
    bonuses: [],
    enhancements: [
      {
        id: 'querub-marca-vinganca',
        label: '+1 PE [ADICIONA] (Dominari): Alvo fica Marcado ou aumenta em +1',
        nameSuffix: 'Marca da Vingança',
        extraEpCost: 1,
        instantOnly: true,
        unlockRule: { requiredHeritageId: 'querub-dominari' },
      },
    ],
  },
  'querub-manifestar-asas': {
    sourceKind: 'ability',
    name: 'Manifestar Asas da Virtude',
    description: 'Recebe velocidade de voo até o final do turno.',
    duration: 'Final do turno',
    epCost: 1,
    bonuses: [],
    specialMovements: [{ kind: 'voo', matchTerrestrial: true }],
  },
  'elfe-parente': {
    sourceKind: 'talent',
    name: 'Eu Tenho ume Parente',
    description:
      'Sempre há ume parente pronte para te ajudar quando você chega em uma cidade. Durante cenas de interação social, desafio ou exploração, você pode escolher ter vantagem em testes graças a essa pessoa famosa (usos = bônus de proficiência).',
    duration: 'Próximo teste',
    epCost: 0,
    usesLimit: {
      mode: 'proficiency',
      resetLabel: 'por cidade',
    },
    bonuses: [],
    consumeOnRoll: true,
    rollModifiers: [
      {
        mode: 'advantage',
        scope: { type: 'all_tests' },
        label: 'Vantagem: Testes em cidades',
      },
    ],
  },
  'elfe-persistencia': {
    sourceKind: 'talent',
    name: 'Persistência Élfica',
    description:
      'No próximo teste ou ataque com vantagem, joga 1 dado de vantagem adicional (3d20 mantendo o maior).',
    duration: 'Próximo teste',
    epCost: 1,
    bonuses: [],
    consumeOnRoll: true,
    rollModifiers: [
      {
        mode: 'advantage',
        scope: { type: 'all_rolls' },
        extraDice: 1,
        label: 'Vantagem +1 dado extra (3d20)',
      },
    ],
  },
  'elfe-voz-saal': {
    sourceKind: 'talent',
    name: 'Voz Encantadora de Sa’Al',
    description:
      'Inspira aliado a 9 m para somar dados de catarse ao dano do próximo ataque.',
    duration: 'Uma cena',
    epCost: 1,
    bonuses: [],
    grantedConditionIds: ['inspirado'],
    extraBadges: ['Soma Catarse ao dano'],
  },
  'humani-mortalha-companheira': {
    sourceKind: 'ability',
    name: 'A Morte é Minha Companheira',
    description:
      'Recebe PE temporários iguais ao seu bônus de proficiência quando uma criatura cai a 0 PV.',
    duration: 'Instantânea',
    epCost: 0,
    instantOnly: true,
    tempEpFromProficiency: true,
    bonuses: [],
  },
  'humani-vantagem-derradeira': {
    sourceKind: 'talent',
    name: 'Vantagem Derradeira',
    description: 'Recebe vantagem em ataques contra alvos Machucados.',
    duration: 'Enquanto alvo Machucado',
    epCost: 0,
    bonuses: [],
    rollModifiers: [
      {
        mode: 'advantage',
        scope: { type: 'attacks' },
        label: 'Vantagem: Ataques (alvo Machucado)',
      },
    ],
  },
  'kishin-colera-ardente': {
    sourceKind: 'ability',
    name: 'Cólera Ardente',
    description:
      'Imbui seus ataques com chamas da Fúria, causando +1d6 de dano ÍGNEO adicional (+2d6 no 5º nível).',
    duration: 'Até o fim do turno',
    epCost: 1,
    bonuses: [],
    bonusDamageDice: [{ formula: '1d6', damageType: 'Ígneo' }],
    baseOptionLabel: 'Cólera Ardente (+1d6 de dano Ígneo)',
    enhancements: [
      {
        id: 'kishin-colera-nv5',
        label: 'Cólera Ardente Aprimorada — Nv. 5+ (+2d6 de dano Ígneo)',
        nameSuffix: '2d6 Ígneo',
        extraEpCost: 0,
        replaceBonusDamageDice: true,
        bonusDamageDice: [{ formula: '2d6', damageType: 'Ígneo' }],
        description:
          'Imbui seus ataques com chamas intensificadas (5º nível+): +2d6 de dano ÍGNEO adicional.',
        unlockRule: { minLevel: 5, respectModLimit: false },
      },
    ],
  },
  'kishin-lideranca-inspirar': {
    sourceKind: 'ability',
    name: 'Inspirar Aliados (Liderança Alada)',
    description: 'Aliados em 9 m ficam Inspirados pela sua liderança.',
    duration: 'Uma cena',
    epCost: 0,
    bonuses: [],
    grantedConditionIds: ['inspirado'],
  },
  'sanguir-alquimista-modificar': {
    sourceKind: 'ability',
    name: 'Modificar com Sangue',
    description:
      'Sua arma recebe um descritor adicional impregnado de Vitae pela cena.',
    duration: 'Uma cena',
    epCost: 0,
    bonuses: [],
    extraBadges: ['Arma +1 Descritor'],
  },
  'sanguir-superpredador-cacada': {
    sourceKind: 'ability',
    name: 'Finalizar a Caçada',
    description:
      'Enquanto estiver Machucado, recebe vantagem em todos os seus testes e ataques.',
    duration: 'Enquanto Machucado',
    epCost: 0,
    bonuses: [],
    rollModifiers: [
      {
        mode: 'advantage',
        scope: { type: 'all_rolls' },
        label: 'Vantagem: Testes e Ataques (Machucado)',
      },
    ],
  },
  'sanguir-vitae-arma': {
    sourceKind: 'talent',
    name: 'Vitae em Arma',
    description: 'Imbui sangue na arma para ignorar Redução de Dano do alvo.',
    duration: 'Uma cena',
    epCost: 0,
    bonuses: [],
    extraBadges: ['Ataques ignoram RD'],
  },
  'tatsunoko-kobo-juiz': {
    sourceKind: 'ability',
    name: 'Juiz da Kobo',
    description:
      'Vantagem em testes de Diplomacia, Intuição ou Intimidação para arbitrar e julgar.',
    duration: 'Próximo teste',
    epCost: 0,
    bonuses: [],
    consumeOnRoll: true,
    rollModifiers: [
      {
        mode: 'advantage',
        scope: {
          type: 'skills',
          skillIds: ['diplomacia', 'intuicao', 'intimidacao'],
        },
        label: 'Vantagem: Diplomacia/Intuição/Intimidação',
      },
    ],
  },
  'urodelo-regeneracao': {
    sourceKind: 'ability',
    name: 'Regeneração da Salamandra',
    description:
      'Joga d6s iguais ao bônus de proficiência para recuperar PV ao ficar Machucado.',
    duration: 'Instantânea',
    epCost: 1,
    instantOnly: true,
    bonuses: [],
  },
  'walshie-sortudo': {
    sourceKind: 'ability',
    name: 'Acredite, é Minha Sorte!',
    description: 'Influencia resultados de dados pela sorte.',
    duration: 'Instantânea',
    epCost: 1,
    instantOnly: true,
    bonuses: [],
  },

  // === MALDIÇÕES & TALENTOS DE MALDIÇÃO ===
  'gorgon-olhar-petrificante': {
    sourceKind: 'ability',
    name: 'Olhar Petrificante',
    description:
      'Ataque mágico vs CON que deixa o alvo Desorientado (Ampliar 20+: Paralisado).',
    duration: 'Instantânea',
    epCost: 2,
    instantOnly: true,
    bonuses: [],
  },
  'gorgon-forca-cardumes': {
    sourceKind: 'talent',
    name: 'Força dos Cardumes',
    description:
      'Enquanto lutar em maior número, recebe +1 na Proteção de DES e +2 em testes de ATAQUE.',
    duration: 'Enquanto em maior número',
    epCost: 0,
    bonuses: [
      {
        target: { type: 'Protection', attribute: 'DES' },
        modifier: { type: 'Fixed', value: 1 },
      },
      { target: { type: 'WeaponAttack' }, modifier: { type: 'Fixed', value: 2 } },
      { target: { type: 'SpellAttack' }, modifier: { type: 'Fixed', value: 2 } },
    ],
  },
  'retornado-memorias-vida-passada': {
    sourceKind: 'talent',
    name: 'Memórias da Vida Passada',
    description:
      'Torna-se proficiente em uma perícia, arma, armadura, escudo ou Proteção até o fim da cena.',
    duration: 'Uma cena',
    epCost: 2,
    bonuses: [],
    extraBadges: ['Proficiência temporária'],
  },
  'retornado-pilha-ossos': {
    sourceKind: 'talent',
    name: 'Virar uma Pilha de Ossos',
    description: 'Desmonta o esqueleto para se defender até o próximo turno.',
    duration: 'Até o próximo turno',
    epCost: 2,
    bonuses: [],
    grantedConditionIds: ['protegido'],
  },
  'sombrio-presenca-sombria': {
    sourceKind: 'ability',
    name: 'Presença Sombria',
    description:
      'Todos os ataques contra você na 1ª rodada de combate são feitos com desvantagem (Protegido).',
    duration: '1ª rodada',
    epCost: 0,
    bonuses: [],
    grantedConditionIds: ['protegido'],
  },
  'sombrio-manto-mae-sombra': {
    sourceKind: 'talent',
    name: 'Manto da Mãe Sombra',
    description:
      'Fica Inspirado (vantagem em testes/ataques e +1d6 dano ESPECIAL) até o fim do próximo turno.',
    duration: 'Até o fim do próximo turno',
    epCost: 0,
    bonuses: [],
    grantedConditionIds: ['inspirado'],
    rollModifiers: [
      {
        mode: 'advantage',
        scope: { type: 'all_rolls' },
        label: 'Vantagem: Testes e Ataques',
      },
    ],
    bonusDamageDice: [{ formula: '1d6', damageType: 'Especial' }],
  },

  // === CLASSES & SUB-ESCOLHAS ===
  'combatente-so-um-arranhao': {
    sourceKind: 'ability',
    name: 'Só um Arranhão',
    description:
      'Gasta Dados de Vida no início do turno para recuperar PV e recupera a reação.',
    duration: 'Instantânea',
    epCost: 1,
    instantOnly: true,
    bonuses: [],
  },
  'combatente-ataque-sequencia': {
    sourceKind: 'ability',
    name: 'Ataque em Sequência',
    description: 'Realiza dois ataques na mesma ação.',
    duration: 'Instantânea',
    epCost: 2,
    instantOnly: true,
    bonuses: [],
  },
  'combatente-puro-musculo': {
    sourceKind: 'talent',
    name: 'Puro Músculo',
    description:
      'Recebe PV temporários iguais ao seu nível de Combatente ao rolar iniciativa ou descansar.',
    duration: 'Instantânea',
    epCost: 0,
    instantOnly: true,
    tempHpFromClassLevel: 'combatente',
    bonuses: [],
  },
  'especialista-ataque-especializado': {
    sourceKind: 'ability',
    name: 'Ataque Especializado',
    description:
      '1×/turno em ataques com vantagem: adiciona seu dado de Ataque Especializado (1d6 a 1d12) ao dano.',
    duration: 'Ataque com vantagem (1×/turno)',
    epCost: 0,
    bonuses: [],
    bonusDamageDice: [{ formula: 'specialized_die', label: '+Dado Especializado' }],
  },
  'especialista-cambalhota': {
    sourceKind: 'ability',
    name: 'Cambalhota!',
    description:
      'Reação ao ser atingido: fica Caído e recebe resistência contra o dano do ataque.',
    duration: 'Até levantar',
    epCost: 0,
    bonuses: [],
    grantedConditionIds: ['caido'],
    extraBadges: ['Resistência ao golpe disparador'],
  },
  'esp-medidor-palavras': {
    sourceKind: 'ability',
    name: 'Medidor de Palavras',
    description:
      'Inspira aliado a 18 m para somar seu dado de Ataque Especializado num teste.',
    duration: 'Instantânea',
    epCost: 1,
    instantOnly: true,
    bonuses: [],
  },
  'esp-rato-biblioteca': {
    sourceKind: 'ability',
    name: 'Rato de Biblioteca',
    description:
      'Soma seu dado de Ataque Especializado no próximo teste de INT (exceto ataques).',
    duration: 'Próximo teste de INT',
    epCost: 1,
    bonuses: [],
    consumeOnRoll: true,
    rollBonuses: [
      {
        formula: 'specialized_die',
        scope: { type: 'attributes', attributes: ['INT'] },
        label: '+Dado Esp. em INT',
      },
    ],
  },
  'esp-sexto-sentido': {
    sourceKind: 'ability',
    name: 'Sexto Sentido',
    description:
      'Soma seu dado de Ataque Especializado no próximo teste de SAB (exceto ataques).',
    duration: 'Próximo teste de SAB',
    epCost: 1,
    bonuses: [],
    consumeOnRoll: true,
    rollBonuses: [
      {
        formula: 'specialized_die',
        scope: { type: 'attributes', attributes: ['SAB'] },
        label: '+Dado Esp. em SAB',
      },
    ],
  },
  'esp-unhas-dentes': {
    sourceKind: 'ability',
    name: 'Unhas e Dentes',
    description:
      'Soma seu dado de Ataque Especializado à Redução de Dano contra o ataque.',
    duration: 'Instantânea',
    epCost: 1,
    instantOnly: true,
    bonuses: [],
  },
  'ocultista-convergencia-estelar': {
    sourceKind: 'ability',
    name: 'Vislumbre Arcano / Convergência Estelar',
    description:
      'Recebe PE temporários iguais ao bônus de proficiência (dobro com Convergência Galáctica).',
    duration: 'Instantânea',
    epCost: 0,
    instantOnly: true,
    tempEpFromProficiency: true,
    bonuses: [],
  },
  'ocultista-cadencia-magica': {
    sourceKind: 'talent',
    name: 'Cadência Mágica de Combate',
    description:
      'Usa seu atributo-chave de conjuração para ataque e dano de armas até o fim do turno.',
    duration: 'Até o fim do turno',
    epCost: 0,
    bonuses: [],
    useSpellcastingAttrForWeapons: true,
  },
  'ocultista-mente-tranquila': {
    sourceKind: 'talent',
    name: 'Mente Tranquila (Concentração)',
    description: 'Vantagem no próximo teste de CON para manter concentração.',
    duration: 'Próximo teste de CON',
    epCost: 0,
    bonuses: [],
    consumeOnRoll: true,
    rollModifiers: [
      {
        mode: 'advantage',
        scope: { type: 'attributes', attributes: ['CON'] },
        label: 'Vantagem: Concentração (CON)',
      },
    ],
  },

  // === TRILHAS ===
  'magitecnico-init': {
    sourceKind: 'ability',
    name: 'O Poder da Magetécnica & Protótipos',
    description: 'Empodera objetos mundanos ou ativa protótipo magitec pela cena.',
    duration: 'Uma cena',
    epCost: 1,
    bonuses: [],
    extraBadges: ['Protótipo Magitec ativo'],
  },
  'malandro-init': {
    sourceKind: 'ability',
    name: 'Finta Maliciosa',
    description:
      'Deixa o alvo Desprotegido (físico) contra seus ataques: você realiza ataques contra ele com vantagem até o fim do turno.',
    duration: 'Até o fim do turno',
    epCost: 1,
    bonuses: [],
    rollModifiers: [
      {
        mode: 'advantage',
        scope: { type: 'attacks' },
        label: 'Vantagem: Ataques (alvo Desprotegido)',
      },
    ],
  },
  'malandro-finta-avantajada': {
    sourceKind: 'talent',
    name: 'Finta Avantajada',
    description: 'Recebe vantagem no teste de CAR para realizar Finta Maliciosa.',
    duration: 'Próximo teste de CAR',
    epCost: 0,
    bonuses: [],
    consumeOnRoll: true,
    rollModifiers: [
      {
        mode: 'advantage',
        scope: { type: 'attributes', attributes: ['CAR'] },
        label: 'Vantagem: CAR (Finta Maliciosa)',
      },
    ],
  },
  'feras-init': {
    sourceKind: 'ability',
    name: 'Comando de Companheiro Animal',
    description: 'Comanda seu companheiro animal em combate.',
    duration: 'Instantânea',
    epCost: 1,
    instantOnly: true,
    bonuses: [],
  },
  'ermos-init': {
    sourceKind: 'ability',
    name: 'Adaptabilidade Natural',
    description:
      'Transformação adaptativa ligada ao terreno escolhido pela cena. Com Trilha Avançada (Conexão Intrínseca), pode gastar +PE para receber +2 RD e/ou característica extra.',
    duration: 'Uma cena',
    epCost: 1,
    bonuses: [],
    baseOptionLabel: 'Transformação adaptativa base (terreno escolhido)',
    enhancements: [
      {
        id: 'ermos-rd',
        label: '+2 de Redução de Dano física (Conexão Intrínseca)',
        nameSuffix: '+2 RD',
        extraEpCost: 1,
        description:
          'Transformação adaptativa ativa com +2 de Redução de Dano física pela cena.',
        bonuses: [
          { target: { type: 'DamageReduction' }, modifier: { type: 'Fixed', value: 2 } },
        ],
        unlockRule: { requiredAdvancedPathId: 'protetor-dos-ermos' },
      },
      {
        id: 'ermos-extra',
        label: 'Característica adicional de terreno (Conexão Intrínseca)',
        nameSuffix: 'Característica Extra',
        extraEpCost: 2,
        description:
          'Transformação adaptativa ativa com uma característica adicional de terreno pela cena.',
        unlockRule: { requiredAdvancedPathId: 'protetor-dos-ermos' },
      },
      {
        id: 'ermos-rd-extra',
        label: '+2 de Redução de Dano física e Característica adicional',
        nameSuffix: '+2 RD e Extra',
        extraEpCost: 3,
        description:
          'Transformação adaptativa completa: +2 de Redução de Dano física e característica extra pela cena.',
        bonuses: [
          { target: { type: 'DamageReduction' }, modifier: { type: 'Fixed', value: 2 } },
        ],
        unlockRule: { requiredAdvancedPathId: 'protetor-dos-ermos' },
      },
    ],
  },
  'ermos-adv': {
    sourceKind: 'ability',
    name: 'Conexão Intrínseca (+2 RD)',
    description:
      'Modificação da Adaptabilidade Natural: recebe +2 de Redução de Dano física.',
    duration: 'Uma cena',
    epCost: 1,
    bonuses: [
      { target: { type: 'DamageReduction' }, modifier: { type: 'Fixed', value: 2 } },
    ],
  },
  'assassino-init': {
    sourceKind: 'ability',
    name: 'Golpe Tóxico & Preparado Para Ação',
    description:
      'Imbui sua arma com toxinas em combate ou ativa Preparado Para Ação na abertura do combate.',
    duration: 'Uma cena',
    epCost: 1,
    bonuses: [],
    baseOptionLabel: 'Golpe Tóxico base (arma imbuída com toxina)',
    enhancements: [
      {
        id: 'assassino-preparado',
        label: 'Preparado Para Ação (Vantagem em Iniciativa e ataques na 1ª rodada)',
        nameSuffix: 'Preparado Para Ação',
        extraEpCost: 0,
        overrideEpCost: 0,
        duration: '1ª rodada',
        description:
          'Age com vantagem na abertura do combate (Iniciativa e ataques na 1ª rodada).',
        rollModifiers: [
          {
            mode: 'advantage',
            scope: { type: 'initiative' },
            label: 'Vantagem: Iniciativa',
          },
          {
            mode: 'advantage',
            scope: { type: 'attacks' },
            label: 'Vantagem: Ataques (1ª rodada)',
          },
        ],
      },
      {
        id: 'assassino-doloroso',
        label: 'Incremento Doloroso (+1d6 de dano adicional)',
        nameSuffix: 'Doloroso +1d6',
        extraEpCost: 1,
        description:
          'Arma imbuída com toxina Dolorosa: causa +1d6 de dano adicional.',
        bonusDamageDice: [{ formula: '1d6', damageType: 'Venenoso' }],
      },
      {
        id: 'assassino-veneno-verdadeiro',
        label: 'Injeção Venenosa (aplica veneno persistente)',
        nameSuffix: 'Injeção Venenosa',
        extraEpCost: 1,
        description:
          'Arma imbuída com Injeção Venenosa: aplica veneno persistente no alvo.',
        extraBadges: ['Aplica Envenenado'],
        unlockRule: { requiredTalentId: 'assassino-veneno-verdadeiro' },
      },
      {
        id: 'assassino-debilitante',
        label: 'Incremento Debilitante (deixa alvo Desprotegido → Vantagem em ataques)',
        nameSuffix: 'Debilitante',
        extraEpCost: 2,
        description:
          'Arma imbuída com toxina Debilitante: deixa o alvo Desprotegido contra seus ataques.',
        rollModifiers: [
          {
            mode: 'advantage',
            scope: { type: 'attacks' },
            label: 'Vantagem: Ataques (alvo Desprotegido)',
          },
        ],
      },
      {
        id: 'assassino-critico',
        label: 'Incremento Crítico / Enfraquecedor (Trilha Avançada)',
        nameSuffix: 'Avançado',
        extraEpCost: 3,
        description:
          'Toxina avançada com incremento Crítico ou Enfraquecedor ativa na arma.',
        extraBadges: ['Toxina Avançada'],
        unlockRule: { requiredAdvancedPathId: 'assassino' },
      },
    ],
  },
  'comandante-init': {
    sourceKind: 'ability',
    name: 'Comandante de Campo',
    description:
      'Concede movimento, ataque ou uso de item como reação a um aliado em 9 m. Talentos e Trilha Avançada liberam comandos aprimorados.',
    duration: 'Instantânea',
    epCost: 1,
    instantOnly: true,
    bonuses: [],
    baseOptionLabel: 'Comando básico (mover, atacar ou usar item como reação)',
    enhancements: [
      {
        id: 'comandante-combativos',
        label: 'Aliados Combativos (concede bônus em testes de ataque)',
        nameSuffix: 'Aliados Combativos',
        extraEpCost: 1,
        description:
          'Comando aprimorado: concede bônus em testes de ataque ao aliado.',
        unlockRule: { requiredTalentId: 'comandante-aliados-combativos' },
      },
      {
        id: 'comandante-protegidos',
        label: 'Aliados Protegidos (aumenta Redução de Dano do aliado)',
        nameSuffix: 'Aliados Protegidos',
        extraEpCost: 2,
        description:
          'Comando aprimorado: aumenta a Redução de Dano do aliado.',
        unlockRule: { requiredTalentId: 'comandante-aliados-protegidos' },
      },
      {
        id: 'comandante-uso-avancado',
        label: 'Uso Avançado / Movimento Total (General da Tática)',
        nameSuffix: 'Uso Avançado',
        extraEpCost: 2,
        description:
          'Comando avançado de General da Tática (movimento total ou uso avançado).',
        unlockRule: { requiredAdvancedPathId: 'comandante' },
      },
      {
        id: 'comandante-ataque-avancado',
        label: 'Ataque Avançado (General da Tática)',
        nameSuffix: 'Ataque Avançado',
        extraEpCost: 3,
        description:
          'Comando avançado de General da Tática: aliado realiza ataque avançado como reação.',
        unlockRule: { requiredAdvancedPathId: 'comandante' },
      },
    ],
  },
  'koi-init': {
    sourceKind: 'ability',
    name: 'Estado de Fluidez',
    description:
      'Entra em Estado de Fluidez pela cena, habilitando suas Técnicas Secretas da Carpa. Com Trilha Avançada (Guarda Koi de Honra), pode gastar +1 PE para fortalecer defesa e ataque.',
    duration: 'Uma cena',
    epCost: 1,
    bonuses: [],
    baseOptionLabel: 'Estado de Fluidez base (habilita Técnicas Secretas)',
    enhancements: [
      {
        id: 'koi-guarda-honra',
        label: 'Guarda Koi de Honra (+1 Proteções físicas e +1 Ataque com armas)',
        nameSuffix: 'Guarda de Honra',
        extraEpCost: 1,
        description:
          'Estado de Fluidez aprimorado pela Guarda Koi de Honra: +1 em Proteções físicas e +1 em ataques com armas pela cena.',
        bonuses: [
          {
            target: { type: 'PhysicalProtections' },
            modifier: { type: 'Fixed', value: 1 },
          },
          { target: { type: 'WeaponAttack' }, modifier: { type: 'Fixed', value: 1 } },
        ],
        unlockRule: { requiredAdvancedPathId: 'guerreiro-koi' },
      },
    ],
  },
  'mestre-armas-init': {
    sourceKind: 'ability',
    name: 'Ativações de Descritor',
    description:
      'Ativa uma propriedade tática do descritor da sua arma. Com Maestria Bélica (Trilha Avançada), pode combinar ativações.',
    duration: 'Até o fim do turno',
    epCost: 1,
    bonuses: [
      { target: { type: 'Displacement' }, modifier: { type: 'Fixed', value: 3 } },
    ],
    baseOptionLabel: 'Arma Leve (+3 m de deslocamento até o fim do turno)',
    enhancements: [
      {
        id: 'mestre-armas-reducao',
        label: 'Cortante / Perfurante / Contundente (-2 Proteção no alvo)',
        nameSuffix: '-2 Proteção',
        extraEpCost: 0,
        replaceBonuses: true,
        bonuses: [],
        extraBadges: ['-2 Proteção no alvo'],
        description:
          'Ativação de descritor ativa: impõe -2 na Proteção do alvo.',
      },
      {
        id: 'mestre-armas-dano',
        label: 'Arma Pesada (+1 dado de dano) ou Versátil (+1d6)',
        nameSuffix: 'Dano Extra',
        extraEpCost: 0,
        replaceBonuses: true,
        bonuses: [],
        bonusDamageDice: [{ formula: '1d6', label: '+1d6 (Descritor)' }],
        description:
          'Ativação de descritor de impacto: +1 dado de dano (Pesada) ou +1d6 (Versátil).',
      },
      {
        id: 'mestre-armas-combinada',
        label:
          'Maestria Bélica: Ativação Combinada (+3 m deslocamento e +1 Ataque)',
        nameSuffix: 'Combinada',
        extraEpCost: 1,
        replaceBonuses: true,
        bonuses: [
          { target: { type: 'Displacement' }, modifier: { type: 'Fixed', value: 3 } },
          { target: { type: 'WeaponAttack' }, modifier: { type: 'Fixed', value: 1 } },
        ],
        description:
          'Maestria Bélica (Trilha Avançada): combina ativações de descritores (+3 m deslocamento e +1 em ataques com armas).',
        unlockRule: { requiredAdvancedPathId: 'mestre-das-armas' },
      },
    ],
  },
  'pugilista-init': {
    sourceKind: 'ability',
    name: 'Punhos de Ferro',
    description: 'Desfere golpes desarmados rápidos em sequência.',
    duration: 'Instantânea',
    epCost: 1,
    instantOnly: true,
    bonuses: [],
  },
  'alquimista-init': {
    sourceKind: 'ability',
    name: 'Alquimia Básica',
    description: 'Prepara e utiliza elixir ou granada alquímica.',
    duration: 'Instantânea',
    epCost: 1,
    instantOnly: true,
    bonuses: [],
  },
  'devoto-init': {
    sourceKind: 'ability',
    name: 'Aura Divina (Canalizar Divindade)',
    description: 'Aura Divina de 3 m com o efeito da sua Deusa ativa pela cena.',
    duration: 'Uma cena',
    epCost: 1,
    bonuses: [],
    baseOptionLabel: 'Aura Divina base (3 m pela cena)',
    enhancements: [
      {
        id: 'devoto-aura-mare',
        label: 'Aura d’A Maré (+1,5 m de deslocamento para aliados na Aura)',
        nameSuffix: 'A Maré',
        extraEpCost: 1,
        description:
          'Aura Divina d’A Maré ativa: você e aliados em 3 m ganham +1,5 m de deslocamento.',
        bonuses: [
          { target: { type: 'Displacement' }, modifier: { type: 'Fixed', value: 1.5 } },
        ],
        unlockRule: { requiredDeityId: 'mare' },
      },
      {
        id: 'devoto-aura-ordem',
        label: 'Aura d’A Ordem (+1 de Redução de Dano para aliados na Aura)',
        nameSuffix: 'A Ordem',
        extraEpCost: 1,
        description:
          'Aura Divina d’A Ordem ativa: você e aliados em 3 m recebem +1 de Redução de Dano.',
        bonuses: [
          { target: { type: 'DamageReduction' }, modifier: { type: 'Fixed', value: 1 } },
        ],
        unlockRule: { requiredDeityId: 'ordem' },
      },
      {
        id: 'devoto-aura-terra',
        label: 'Aura d’A Terra (+1 em Proteções físicas na Aura)',
        nameSuffix: 'A Terra',
        extraEpCost: 1,
        description:
          'Aura Divina d’A Terra ativa: você e aliados em 3 m recebem +1 em todas as Proteções físicas.',
        bonuses: [
          {
            target: { type: 'PhysicalProtections' },
            modifier: { type: 'Fixed', value: 1 },
          },
        ],
        unlockRule: { requiredDeityId: 'terra' },
      },
      {
        id: 'devoto-aura-vida',
        label: 'Aura d’A Vida (Resistência a Necrótico e Radiante na Aura)',
        nameSuffix: 'A Vida',
        extraEpCost: 1,
        description:
          'Aura Divina d’A Vida ativa: você e aliados em 3 m recebem resistência a dano Necrótico e Radiante.',
        bonuses: [
          {
            target: { type: 'DamageResistance', damageType: 'Necrótico' },
            modifier: { type: 'Fixed', value: 1 },
          },
          {
            target: { type: 'DamageResistance', damageType: 'Radiante' },
            modifier: { type: 'Fixed', value: 1 },
          },
        ],
        unlockRule: { requiredDeityId: 'vida' },
      },
      {
        id: 'devoto-aura-monitor',
        label: 'Aura d’O Monitor (Resistência Elemental na Aura)',
        nameSuffix: 'O Monitor',
        extraEpCost: 2,
        description:
          'Aura Divina d’O Monitor ativa: você e aliados em 3 m recebem resistência a dano elemental (Ácido, Elétrico, Gélido e Ígneo).',
        bonuses: [
          {
            target: { type: 'DamageResistance', damageType: 'Ácido' },
            modifier: { type: 'Fixed', value: 1 },
          },
          {
            target: { type: 'DamageResistance', damageType: 'Elétrico' },
            modifier: { type: 'Fixed', value: 1 },
          },
          {
            target: { type: 'DamageResistance', damageType: 'Gélido' },
            modifier: { type: 'Fixed', value: 1 },
          },
          {
            target: { type: 'DamageResistance', damageType: 'Ígneo' },
            modifier: { type: 'Fixed', value: 1 },
          },
        ],
        unlockRule: { requiredDeityId: 'monitor' },
      },
      {
        id: 'devoto-aura-caridade',
        label: 'Aura d’A Caridade (+1d6 PV em curas na Aura)',
        nameSuffix: 'A Caridade',
        extraEpCost: 1,
        description:
          'Aura Divina d’A Caridade ativa: aliados recuperam +1d6 PV sempre que forem alvo de CURA.',
        extraBadges: ['+1d6 PV em Curas'],
        unlockRule: { requiredDeityId: 'caridade' },
      },
      {
        id: 'devoto-aura-furia',
        label: 'Aura d’A Fúria (Ignora resistência e imunidade a Ígneo)',
        nameSuffix: 'A Fúria',
        extraEpCost: 1,
        description:
          'Aura Divina d’A Fúria ativa: aliados ignoram resistência e imunidade a dano Ígneo.',
        extraBadges: ['Ignora Resist./Imun. Ígneo'],
        unlockRule: { requiredDeityId: 'furia' },
      },
      {
        id: 'devoto-aura-sorte',
        label: 'Aura d’A Sorte (Dado de Catarse adicional)',
        nameSuffix: 'A Sorte',
        extraEpCost: 1,
        description:
          'Aura Divina d’A Sorte ativa: aliados na Aura jogam um dado de catarse adicional e escolhem o resultado.',
        extraBadges: ['Catarse com 2d6 (melhor)'],
        unlockRule: { requiredDeityId: 'sorte' },
      },
      {
        id: 'devoto-golpe',
        label: 'Aura Divina + Golpe Divino (+1d6 dano Radiante no acerto)',
        nameSuffix: 'Golpe Divino',
        extraEpCost: 1,
        description:
          'Aura Divina de 3 m ativa com Golpe Divino (+1d6 dano Radiante).',
        bonusDamageDice: [{ formula: '1d6', damageType: 'Radiante' }],
        unlockRule: { requiredTalentId: 'devoto-golpe-divino' },
      },
    ],
  },
  'elementalista-init': {
    sourceKind: 'ability',
    name: 'Afinidade Elemental',
    description:
      'Canalização elemental ativa pela cena (aura 3 m / empoderamento elemental).',
    duration: 'Uma cena',
    epCost: 1,
    bonuses: [],
    baseOptionLabel: 'Afinidade Elemental base (aura 3 m)',
    enhancements: [
      {
        id: 'elementalista-frenesi-opt',
        label: 'Frenesi Elemental (+1d6 dano elemental e aplica Marcado +1)',
        nameSuffix: 'Frenesi Elemental',
        extraEpCost: 1,
        description:
          'Afinidade Elemental em Frenesi: +1d6 de dano elemental e aplica Marcado +1.',
        bonusDamageDice: [{ formula: '1d6', label: '+1d6 Elemental' }],
        extraBadges: ['Aplica Marcado +1'],
        unlockRule: { requiredTalentId: 'elementalista-frenesi' },
      },
      {
        id: 'elementalista-mestre-opt',
        label: 'Mestre do Elemento (arma/manobra elemental invocada)',
        nameSuffix: 'Mestre do Elemento',
        extraEpCost: 1,
        description:
          'Afinidade Elemental avançada com arma ou manobra elemental invocada pela cena.',
        extraBadges: ['Arma Elemental Invocada'],
        unlockRule: { requiredAdvancedPathId: 'elementalista' },
      },
    ],
  },
  'herdeiro-init': {
    sourceKind: 'ability',
    name: 'Empoderamento de Linhagem',
    description:
      'Empodera seus ataques e habilidades com seu atributo-chave de linhagem.',
    duration: 'Uma cena',
    epCost: 1,
    bonuses: [],
    extraBadges: ['Linhagem Empoderada'],
  },
  'herdeiro-imitacao': {
    sourceKind: 'talent',
    name: 'Imitação Ancestral',
    description: 'Reação: impõe desvantagem a um ataque contra você (Protegido).',
    duration: 'Próximo ataque sofrido',
    epCost: 0,
    bonuses: [],
    grantedConditionIds: ['protegido'],
  },
  'necromante-init': {
    sourceKind: 'ability',
    name: 'Exército de Ossos & Comandar Corpos',
    description: 'Reanimado de ossos invocado e sob seu comando.',
    duration: 'Uma cena',
    epCost: 1,
    bonuses: [],
    extraBadges: ['Reanimado ativo'],
  },
  'necromante-protecao-ossea': {
    sourceKind: 'talent',
    name: 'Proteção Óssea',
    description: 'Consome Reanimado para erguer barreira óssea defensiva.',
    duration: 'Uma cena',
    epCost: 0,
    bonuses: [],
    grantedConditionIds: ['protegido'],
  },
  'pactuado-marcado': {
    sourceKind: 'talent',
    name: 'Marcado pelo Pacto',
    description: 'Marca um alvo em 9 m ampliando seus ataques contra ele.',
    duration: 'Uma cena',
    epCost: 0,
    bonuses: [],
    extraBadges: ['Alvo Marcado pelo Pacto'],
  },

  // === BUFFS RECEBIDOS DE ALIADOS (Habilidades de outros personagens) ===
  'ally-medidor-palavras': {
    sourceKind: 'ability',
    name: 'Medidor de Palavras (Aliado)',
    description:
      'Inspirado por um Especialista aliado: soma 1d6 no próximo teste de atributo.',
    duration: 'Próximo teste',
    epCost: 0,
    bonuses: [],
    grantedConditionIds: ['inspirado'],
    consumeOnRoll: true,
    rollBonuses: [
      {
        formula: '1d6',
        scope: { type: 'all_tests' },
        label: '+1d6 em teste',
      },
    ],
  },
  'ally-comandante-combativos': {
    sourceKind: 'ability',
    name: 'Aliados Combativos (Comandante)',
    description:
      'Sob comando tático de um Comandante: recebe +2 em testes de ataque.',
    duration: 'Até o fim do turno',
    epCost: 0,
    bonuses: [
      { target: { type: 'WeaponAttack' }, modifier: { type: 'Fixed', value: 2 } },
      { target: { type: 'SpellAttack' }, modifier: { type: 'Fixed', value: 2 } },
    ],
  },
  'ally-comandante-protegidos': {
    sourceKind: 'ability',
    name: 'Aliados Protegidos (Comandante)',
    description:
      'Sob comando tático de um Comandante: recebe +2 de Redução de Dano física.',
    duration: 'Até o próximo turno',
    epCost: 0,
    bonuses: [
      { target: { type: 'DamageReduction' }, modifier: { type: 'Fixed', value: 2 } },
    ],
  },

  // === MAGIAS COM EFEITOS TEMPORÁRIOS ===
  'escudo-arcano': {
    sourceKind: 'spell',
    name: 'Escudo Arcano',
    description:
      'Um escudo de energia se materializa: +2 em todas as Proteções até o final do turno.',
    duration: 'Até o final do turno',
    epCost: 1,
    isArcaneSpell: true,
    bonuses: [
      { target: { type: 'AllProtections' }, modifier: { type: 'Fixed', value: 2 } },
    ],
  },
  'pele-casca': {
    sourceKind: 'spell',
    name: 'Pele-Casca',
    description:
      'As Proteções físicas (FOR, DES, CON) não podem ser menores do que 16.',
    duration: 'Cena (concentração)',
    epCost: 2,
    isArcaneSpell: true,
    bonuses: [],
    minPhysicalProtection: 16,
  },
  'velocidade-de-enoch': {
    sourceKind: 'spell',
    name: 'Velocidade de Enoch',
    description:
      'Deslocamento dobrado, +2 em Proteções físicas e uma ação bônus adicional por turno. Com +2 PE, concede uma ação padrão adicional em vez de ação bônus.',
    duration: 'Uma cena',
    epCost: 3,
    isArcaneSpell: true,
    bonuses: [
      {
        target: { type: 'PhysicalProtections' },
        modifier: { type: 'Fixed', value: 2 },
      },
    ],
    displacementMultiplier: 2,
    baseOptionLabel:
      'Deslocamento ×2, +2 Proteções físicas e +1 Ação Bônus por turno',
    enhancements: [
      {
        id: 'enoch-acao-padrao',
        label:
          'Deslocamento ×2, +2 Proteções físicas e +1 Ação Padrão adicional (+2 PE)',
        nameSuffix: 'Ação Padrão',
        extraEpCost: 2,
        description:
          'Deslocamento dobrado, +2 em Proteções físicas e recebe uma Ação Padrão adicional em cada turno.',
      },
    ],
  },
  'aspecto-aracnoide': {
    sourceKind: 'spell',
    name: 'Aspecto Aracnoide',
    description:
      'Recebe deslocamento de escalada igual ao deslocamento terrestre e habilidades de teia.',
    duration: 'Uma cena',
    epCost: 3,
    isArcaneSpell: true,
    bonuses: [],
    specialMovements: [{ kind: 'escalada', matchTerrestrial: true }],
  },
  'invisibilidade-da-testemunha': {
    sourceKind: 'spell',
    name: 'Invisibilidade da Testemunha',
    description:
      'Fica Invisível pela cena (Protegido e vantagem em ataques; encerra ao atacar ou conjurar). Pode gastar +PE para afetar mais criaturas ou remover a restrição de ataque.',
    duration: 'Uma cena',
    epCost: 3,
    isArcaneSpell: true,
    bonuses: [],
    grantedConditionIds: ['invisivel'],
    baseOptionLabel: 'Invisível (1 criatura; encerra ao atacar ou conjurar)',
    enhancements: [
      {
        id: 'invis-extra-alvo',
        label: 'Afeta +1 criatura adicional (+1 PE)',
        nameSuffix: '+1 Alvo',
        extraEpCost: 1,
        description:
          'Invisível pela cena afetando uma criatura adicional (encerra ao atacar ou conjurar).',
      },
      {
        id: 'invis-superior',
        label:
          'Invisibilidade Superior — não encerra ao atacar ou conjurar (+3 PE)',
        nameSuffix: 'Superior',
        extraEpCost: 3,
        description:
          'Fica Invisível pela cena inteira sem encerrar ao realizar ataques ou conjurar magias.',
      },
    ],
  },
  'barreira-de-protecao': {
    sourceKind: 'spell',
    name: 'Barreira de Proteção',
    description: 'Fica Protegido contra o próximo ataque que sofrer.',
    duration: 'Uma cena',
    epCost: 0,
    bonuses: [],
    grantedConditionIds: ['protegido'],
  },
  'seraph-da-guarda': {
    sourceKind: 'spell',
    name: 'Seraph da Guarda',
    description:
      'Enquanto o Seraph estiver adjacente, você fica Protegido (físico).',
    duration: 'Uma cena',
    epCost: 2,
    isArcaneSpell: true,
    bonuses: [],
    grantedConditionIds: ['protegido'],
  },
  'inspiracao-heroica': {
    sourceKind: 'spell',
    name: 'Inspiração Heroica',
    description:
      'Fica Inspirado: soma 1d4 no próximo teste de atributo/morte ou em uma Proteção atacada. Com +2 PE, o dado aumenta para 1d6.',
    duration: 'Uma cena',
    epCost: 2,
    isArcaneSpell: true,
    bonuses: [],
    grantedConditionIds: ['inspirado'],
    consumeOnRoll: true,
    rollBonuses: [
      { formula: '1d4', scope: { type: 'all_tests' }, label: '+1d4 em teste' },
    ],
    baseOptionLabel: 'Inspirado (dado +1d4 para teste ou Proteção)',
    enhancements: [
      {
        id: 'inspiracao-1d6',
        label: 'Inspirado Aprimorado (dado +1d6 para teste ou Proteção) (+2 PE)',
        nameSuffix: '1d6',
        extraEpCost: 2,
        replaceRollBonuses: true,
        rollBonuses: [
          {
            formula: '1d6',
            scope: { type: 'all_tests' },
            label: '+1d6 em teste',
          },
        ],
        description:
          'Fica Inspirado: soma 1d6 no próximo teste de atributo, morte ou em uma Proteção atacada.',
      },
    ],
  },
  'drenar-fortitude': {
    sourceKind: 'spell',
    name: 'Drenar Fortitude',
    description:
      'Concede 5 pontos de vida temporários (1× por descanso por criatura).',
    duration: 'Instantânea',
    epCost: 0,
    instantOnly: true,
    tempHpGranted: 5,
    bonuses: [],
  },
  escuridao: {
    sourceKind: 'spell',
    name: 'Escuridão',
    description:
      'Recebe vantagem em testes de DES relacionados à Furtividade pela duração da magia.',
    duration: 'Uma cena',
    epCost: 1,
    isArcaneSpell: true,
    bonuses: [],
    rollModifiers: [
      {
        mode: 'advantage',
        scope: {
          type: 'skills',
          skillIds: ['furtividade'],
          attribute: 'DES',
        },
        label: 'Vantagem: DES (Furtividade)',
      },
    ],
  },
  'reflexos-de-thyesba': {
    sourceKind: 'spell',
    name: 'Reflexos de Thyesba',
    description:
      'Os próximos 2 ataques contra você são realizados com desvantagem (Protegido). Pode gastar +2 PE (repetível) para aumentar a quantidade de ataques.',
    duration: 'Uma cena',
    epCost: 2,
    isArcaneSpell: true,
    bonuses: [],
    grantedConditionIds: ['protegido'],
    baseOptionLabel: 'Próximos 2 ataques contra você têm desvantagem',
    enhancements: [
      {
        id: 'reflexos-3',
        label: 'Próximos 3 ataques contra você têm desvantagem (+2 PE)',
        nameSuffix: '3 ataques',
        extraEpCost: 2,
        description:
          'Os próximos 3 ataques contra você são realizados com desvantagem.',
      },
      {
        id: 'reflexos-4',
        label: 'Próximos 4 ataques contra você têm desvantagem (+4 PE)',
        nameSuffix: '4 ataques',
        extraEpCost: 4,
        description:
          'Os próximos 4 ataques contra você são realizados com desvantagem.',
      },
    ],
  },
  'arma-elemental': {
    sourceKind: 'spell',
    name: 'Arma Elemental',
    description:
      'Arma recebe descritores MÁGICO e ELEMENTAL e causa +1d4 de dano elemental. Com +2 PE, o dano adicional muda para +1d6.',
    duration: 'Cena (concentração)',
    epCost: 2,
    isArcaneSpell: true,
    bonuses: [],
    bonusDamageDice: [{ formula: '1d4', label: '+1d4 Elemental' }],
    baseOptionLabel: 'Arma MÁGICO/ELEMENTAL (+1d4 de dano elemental)',
    enhancements: [
      {
        id: 'arma-elemental-1d6',
        label: 'Arma MÁGICO/ELEMENTAL (+1d6 de dano elemental) (+2 PE)',
        nameSuffix: '+1d6',
        extraEpCost: 2,
        replaceBonusDamageDice: true,
        bonusDamageDice: [{ formula: '1d6', label: '+1d6 Elemental' }],
        description:
          'Arma recebe descritores MÁGICO e ELEMENTAL e causa +1d6 de dano elemental adicional.',
      },
    ],
  },
  'po-ruidoso-catalisado': {
    sourceKind: 'spell',
    name: 'Pó Ruidoso Catalisado',
    description:
      'Ao acertar ataque com a arma encantada, detona o pó causando +2d6 de dano Sônico/Trovejante adicional (+1d6 por +1 PE).',
    duration: 'Uma cena',
    epCost: 3,
    isArcaneSpell: true,
    bonuses: [],
    bonusDamageDice: [{ formula: '2d6', damageType: 'Sônico' }],
    baseOptionLabel: 'Detonação base (+2d6 de dano Sônico)',
    enhancements: [
      {
        id: 'po-ruidoso-3d6',
        label: 'Detonação ampliada (+3d6 de dano Sônico) (+1 PE)',
        nameSuffix: '+3d6',
        extraEpCost: 1,
        replaceBonusDamageDice: true,
        bonusDamageDice: [{ formula: '3d6', damageType: 'Sônico' }],
        description: 'Arma carregada com Pó Ruidoso Catalisado (+3d6 de dano Sônico).',
      },
      {
        id: 'po-ruidoso-4d6',
        label: 'Detonação máxima (+4d6 de dano Sônico) (+2 PE)',
        nameSuffix: '+4d6',
        extraEpCost: 2,
        replaceBonusDamageDice: true,
        bonusDamageDice: [{ formula: '4d6', damageType: 'Sônico' }],
        description: 'Arma carregada com Pó Ruidoso Catalisado (+4d6 de dano Sônico).',
      },
    ],
  },
  'silencio-sepulcral': {
    sourceKind: 'spell',
    name: 'Silêncio Sepulcral',
    description:
      'Zona de silêncio absoluto impedindo comunicação, descritor VOZ e componentes verbais. Com +1 PE, concede Imunidade a dano Sônico/Trovejante na área.',
    duration: 'Uma cena (concentração)',
    epCost: 2,
    isArcaneSpell: true,
    bonuses: [],
    baseOptionLabel:
      'Zona de silêncio absoluto (sem VOZ / componentes verbais)',
    enhancements: [
      {
        id: 'silencio-imune-sonico',
        label: 'Zona de silêncio + Imunidade a dano Sônico (+1 PE)',
        nameSuffix: 'Imune Sônico',
        extraEpCost: 1,
        description:
          'Zona de silêncio absoluto e imunidade a dano Sônico/Trovejante.',
        bonuses: [
          {
            target: { type: 'DamageImmunity', damageType: 'Sônico' },
            modifier: { type: 'Fixed', value: 1 },
          },
        ],
      },
    ],
  },
  'armamento-espectral': {
    sourceKind: 'spell',
    name: 'Armamento Espectral',
    description:
      'Cria uma arma espectral flutuante (ação bônus para Golpe Espectral). Com +1 PE, não exige concentração.',
    duration: 'Uma cena (concentração)',
    epCost: 2,
    isArcaneSpell: true,
    bonuses: [],
    baseOptionLabel: 'Arma espectral flutuante (uma cena, concentração)',
    enhancements: [
      {
        id: 'armamento-sem-conc',
        label: 'Arma espectral sem concentração (+1 PE)',
        nameSuffix: 'Sem Concentração',
        extraEpCost: 1,
        duration: 'Uma cena',
        description:
          'Cria uma arma espectral flutuante pela cena sem exigir concentração.',
      },
    ],
  },
  orientacao: {
    sourceKind: 'spell',
    name: 'Orientação',
    description:
      'Soma +1d4 no próximo teste de atributo antes do fim da cena (encerra após usar).',
    duration: 'Uma cena',
    epCost: 0,
    bonuses: [],
    consumeOnRoll: true,
    rollBonuses: [
      { formula: '1d4', scope: { type: 'all_tests' }, label: '+1d4 em teste' },
    ],
  },
  'resistencia-de-ruedim': {
    sourceKind: 'spell',
    name: 'Resistência de Ruedim',
    description:
      'Pode jogar 1d4 e subtrair de um ataque sofrido antes do fim da cena.',
    duration: 'Uma cena',
    epCost: 0,
    bonuses: [],
    extraBadges: ['-1d4 em 1 ataque sofrido'],
  },
  'sorriso-de-sa-al': {
    sourceKind: 'spell',
    name: 'Sorriso de Sa’Al',
    description:
      'Recebe vantagem no próximo teste de CAR (ou em todos os testes de CAR até falhar gastando +1 PC).',
    duration: 'Uma cena',
    epCost: 0,
    bonuses: [],
    consumeOnRoll: true,
    rollModifiers: [
      {
        mode: 'advantage',
        scope: { type: 'attributes', attributes: ['CAR'] },
        label: 'Vantagem: CAR',
      },
    ],
    baseOptionLabel: 'Vantagem no próximo teste de CAR (consome ao rolar)',
    enhancements: [
      {
        id: 'sorriso-continuo',
        label:
          'Modificação +1 PC: Vantagem em todos os testes de CAR (até falhar)',
        nameSuffix: 'Contínuo',
        extraEpCost: 0,
        consumeOnRoll: false,
        description:
          'Recebe vantagem em todos os testes de CAR pela cena (encerra ao falhar em um teste de CAR).',
      },
    ],
  },
  'transmutar-em-arma': {
    sourceKind: 'spell',
    name: 'Transmutar em Arma',
    description:
      'Transforma madeira ou metal em arma simples (até 1d6). Permite usar seu atributo-chave de conjuração em ataque e dano de armas pela cena.',
    duration: 'Uma cena',
    epCost: 0,
    bonuses: [],
    useSpellcastingAttrForWeapons: true,
  },
  compreensao: {
    sourceKind: 'spell',
    name: 'Compreensão',
    description:
      'Entende qualquer idioma escrito/falado e tem vantagem em todos os testes de INT para interpretar informações.',
    duration: 'Uma cena',
    epCost: 1,
    isArcaneSpell: true,
    bonuses: [],
    rollModifiers: [
      {
        mode: 'advantage',
        scope: { type: 'attributes', attributes: ['INT'] },
        label: 'Vantagem: Testes de INT',
      },
    ],
    extraBadges: ['Entende todos os idiomas'],
  },
  'forca-anuro': {
    sourceKind: 'spell',
    name: 'Força Anuro',
    description: 'Salta o triplo da distância normal pela cena.',
    duration: 'Uma cena',
    epCost: 1,
    isArcaneSpell: true,
    bonuses: [],
    extraBadges: ['Salto ×3'],
  },
  'detectar-magia': {
    sourceKind: 'spell',
    name: 'Detectar Magia',
    description: 'Vê auras mágicas a até 9 m como ação bônus.',
    duration: 'Cena (concentração)',
    epCost: 2,
    isArcaneSpell: true,
    bonuses: [],
    extraBadges: ['Vê auras mágicas (9 m)'],
  },
  'manifestar-familiar': {
    sourceKind: 'spell',
    name: 'Manifestar Familiar',
    description:
      'Invoca um familiar (Bruto, Defensor ou Viajante) comandado com ação bônus.',
    duration: 'Uma cena',
    epCost: 2,
    isArcaneSpell: true,
    bonuses: [],
    baseOptionLabel: 'Familiar Bruto ou Viajante ativo',
    enhancements: [
      {
        id: 'familiar-defensor',
        label: 'Familiar Defensor (concede +5 PV temporários)',
        nameSuffix: 'Defensor',
        extraEpCost: 0,
        tempHpGranted: 5,
        description:
          'Familiar Defensor ativo: protege você e aliados adjacentes (+5 PV temporários).',
        extraBadges: ['+5 PV temp (Defensor)'],
      },
    ],
  },
  'queda-suave': {
    sourceKind: 'spell',
    name: 'Queda Suave',
    description: 'Criaturas afetadas não sofrem dano de queda.',
    duration: 'Até o final da queda',
    epCost: 2,
    isArcaneSpell: true,
    bonuses: [],
    extraBadges: ['Imune a dano de queda'],
  },
  'pele-de-urodelo': {
    sourceKind: 'spell',
    name: 'Pele de Urodelo',
    description:
      'Pele protegida por pintinhas mágicas que concedem resistência contra dano elemental pela cena.',
    duration: 'Uma cena',
    epCost: 4,
    isArcaneSpell: true,
    bonuses: [
      {
        target: { type: 'DamageResistance', damageType: 'Ácido' },
        modifier: { type: 'Fixed', value: 1 },
      },
      {
        target: { type: 'DamageResistance', damageType: 'Elétrico' },
        modifier: { type: 'Fixed', value: 1 },
      },
      {
        target: { type: 'DamageResistance', damageType: 'Gélido' },
        modifier: { type: 'Fixed', value: 1 },
      },
      {
        target: { type: 'DamageResistance', damageType: 'Ígneo' },
        modifier: { type: 'Fixed', value: 1 },
      },
    ],
    baseOptionLabel:
      'Resistência a dano Elemental (Ácido, Elétrico, Gélido e Ígneo)',
    enhancements: [
      {
        id: 'urodelo-acido',
        label: 'Apenas Resistência a Ácido',
        nameSuffix: 'Ácido',
        extraEpCost: 0,
        replaceBonuses: true,
        bonuses: [
          {
            target: { type: 'DamageResistance', damageType: 'Ácido' },
            modifier: { type: 'Fixed', value: 1 },
          },
        ],
      },
      {
        id: 'urodelo-eletrico',
        label: 'Apenas Resistência a Elétrico',
        nameSuffix: 'Elétrico',
        extraEpCost: 0,
        replaceBonuses: true,
        bonuses: [
          {
            target: { type: 'DamageResistance', damageType: 'Elétrico' },
            modifier: { type: 'Fixed', value: 1 },
          },
        ],
      },
      {
        id: 'urodelo-gelido',
        label: 'Apenas Resistência a Gélido',
        nameSuffix: 'Gélido',
        extraEpCost: 0,
        replaceBonuses: true,
        bonuses: [
          {
            target: { type: 'DamageResistance', damageType: 'Gélido' },
            modifier: { type: 'Fixed', value: 1 },
          },
        ],
      },
      {
        id: 'urodelo-igneo',
        label: 'Apenas Resistência a Ígneo',
        nameSuffix: 'Ígneo',
        extraEpCost: 0,
        replaceBonuses: true,
        bonuses: [
          {
            target: { type: 'DamageResistance', damageType: 'Ígneo' },
            modifier: { type: 'Fixed', value: 1 },
          },
        ],
      },
    ],
  },
  'asas-douradas-de-seraph': {
    sourceKind: 'spell',
    name: 'Asas Douradas de Seraph',
    description: 'Ilumina esfera de 9 m e libera a habilidade Arrancar Penas.',
    duration: 'Cena (concentração)',
    epCost: 3,
    isArcaneSpell: true,
    bonuses: [],
    extraBadges: ['Luz 9 m · Arrancar Penas'],
  },
  'mapeamento-de-brunmul': {
    sourceKind: 'spell',
    name: 'Mapeamento de Brunmul',
    description:
      '+10 em testes realizados em Cenas de Exploração na região mapeada.',
    duration: 'Uma cena',
    epCost: 3,
    isArcaneSpell: true,
    bonuses: [],
    rollBonuses: [
      {
        formula: '+10',
        scope: { type: 'all_tests' },
        label: '+10 em Testes (Exploração)',
      },
    ],
  },
  'regeneracao-de-mirandinha': {
    sourceKind: 'spell',
    name: 'Regeneração de Mirandinha',
    description:
      'Recupera 20 PV ao conjurar e +1 PV no início de cada turno pela cena.',
    duration: 'Cena (concentração)',
    epCost: 8,
    isArcaneSpell: true,
    bonuses: [],
    extraBadges: ['+1 PV / início do turno'],
  },
  'grande-mao-arcana': {
    sourceKind: 'spell',
    name: 'Grande Mão Arcana',
    description:
      'Cria e controla uma mão grande (Punho Cerrado e Ataques de Superioridade com vantagem contra alvos Médios ou menores).',
    duration: 'Uma cena',
    epCost: 6,
    isArcaneSpell: true,
    bonuses: [],
    baseOptionLabel: 'Grande Mão Arcana ativa (Punho Cerrado)',
    enhancements: [
      {
        id: 'grande-mao-superioridade',
        label:
          'Ataques de Superioridade da Mão (Vantagem contra alvos Médios ou menores)',
        nameSuffix: 'Superioridade',
        extraEpCost: 0,
        rollModifiers: [
          {
            mode: 'advantage',
            scope: { type: 'attacks' },
            label: 'Vantagem: Ataques (Mão Arcana)',
          },
        ],
      },
    ],
  },
};

const ALLY_BUFF_PRESET_IDS: readonly string[] = [
  'escudo-arcano',
  'velocidade-de-enoch',
  'pele-casca',
  'invisibilidade-da-testemunha',
  'inspiracao-heroica',
  'barreira-de-protecao',
  'seraph-da-guarda',
  'aspecto-aracnoide',
  'escuridao',
  'reflexos-de-thyesba',
  'arma-elemental',
  'po-ruidoso-catalisado',
  'orientacao',
  'resistencia-de-ruedim',
  'sorriso-de-sa-al',
  'forca-anuro',
  'pele-de-urodelo',
  'mapeamento-de-brunmul',
  'regeneracao-de-mirandinha',
  'drenar-fortitude',
  'ally-medidor-palavras',
  'ally-comandante-combativos',
  'ally-comandante-protegidos',
  'elfe-voz-saal',
];

/**
 * Habilidades e magias cujo efeito pode ser aplicado em você mesmo, em um aliado da
 * campanha ou em um alvo externo (nunca ativam automaticamente no próprio conjurador).
 */
const TARGETABLE_EFFECT_IDS = new Set<string>([
  'anuro-ranin-soro',
  'elfe-voz-saal',
  'kishin-lideranca-inspirar',
  'barreira-de-protecao',
  'orientacao',
  'resistencia-de-ruedim',
  'sorriso-de-sa-al',
  'inspiracao-heroica',
  'pele-casca',
  'forca-anuro',
  'arma-elemental',
  'aspecto-aracnoide',
  'invisibilidade-da-testemunha',
  'pele-de-urodelo',
  'velocidade-de-enoch',
  'po-ruidoso-catalisado',
  'seraph-da-guarda',
  'regeneracao-de-mirandinha',
  'queda-suave',
]);

/**
 * Talentos que existem apenas como modificação/aprimoramento dentro de outra habilidade
 * do catálogo (para não gerar botão duplicado pelo fallback de regex em `buildEffectSpecFromTalent`).
 */
const TALENT_IDS_USED_AS_ENHANCEMENTS = new Set<string>(
  Object.values(CATALOG_EFFECTS_BY_ID).flatMap((entry) => [
    ...(entry.enhancements ?? [])
      .map((enh) => enh.unlockRule?.requiredTalentId)
      .filter((id): id is string => Boolean(id)),
    ...(entry.areaShapeChoices ?? [])
      .map((shape) => shape.requiredTalentId)
      .filter((id): id is string => Boolean(id)),
    ...(entry.instantAttack?.upgradeDieToD8TalentId
      ? [entry.instantAttack.upgradeDieToD8TalentId]
      : []),
  ])
);

function resolveTargetMode(
  id: string,
  explicit?: ActiveEffectTargetMode
): ActiveEffectTargetMode | undefined {
  if (explicit) return explicit;
  return TARGETABLE_EFFECT_IDS.has(id) ? 'choose_target' : undefined;
}

export function getCatalogActiveEffectSpec(
  id: string
): CatalogActiveEffectSpec | undefined {
  const entry = CATALOG_EFFECTS_BY_ID[id];
  if (!entry) return undefined;
  return {
    sourceId: id,
    ...entry,
    targetMode: resolveTargetMode(id, entry.targetMode),
  };
}

export function buildEffectSpecFromAbility(
  ability: AbilityBlock,
  sourceLabel: string
): CatalogActiveEffectSpec | undefined {
  const preset = CATALOG_EFFECTS_BY_ID[ability.id];
  if (preset) {
    return {
      sourceId: ability.id,
      sourceLabel,
      ...preset,
      targetMode: resolveTargetMode(ability.id, preset.targetMode),
      epCost: typeof ability.epCost === 'number' ? ability.epCost : preset.epCost,
    };
  }

  const hasCost = typeof ability.epCost === 'number' && ability.epCost > 0;
  const isNonPassive = ability.execution !== 'passiva';
  const durationLower = (ability.duration ?? '').toLowerCase();
  const isInstant = durationLower.includes('instant');

  if (!hasCost && !ability.duration) {
    return undefined;
  }

  return {
    sourceId: ability.id,
    sourceKind: 'ability',
    sourceLabel,
    name: ability.name,
    description: ability.summary,
    duration: ability.duration ?? (isNonPassive ? 'Cena / Turno' : undefined),
    epCost: ability.epCost ?? 0,
    instantOnly: isInstant && !ability.sheetBonuses?.length,
    bonuses: [],
  };
}

export function buildEffectSpecFromTalent(
  talent: TalentDefinition
): CatalogActiveEffectSpec | undefined {
  const preset = CATALOG_EFFECTS_BY_ID[talent.id];
  if (preset) {
    return {
      sourceId: talent.id,
      sourceLabel: `Talento (${talent.sourceType})`,
      ...preset,
      targetMode: resolveTargetMode(talent.id, preset.targetMode),
    };
  }

  if (talent.ability) {
    return buildEffectSpecFromAbility(
      talent.ability,
      `Talento (${talent.sourceType})`
    );
  }

  // Talentos que apenas desbloqueiam modificações em outra habilidade não devem gerar botão duplicado
  if (TALENT_IDS_USED_AS_ENHANCEMENTS.has(talent.id)) {
    return undefined;
  }

  // Detecta talentos com custo explícito em PE na descrição (ignora reduções negativas como "-1 PE")
  const peRegex = /([+-]?)\s*(\d+)\s*PE\b/gi;
  let peMatch: RegExpExecArray | null = null;
  let candidate: RegExpExecArray | null;
  while ((candidate = peRegex.exec(talent.description)) !== null) {
    if (candidate[1] === '-') continue;
    peMatch = candidate;
    break;
  }
  if (peMatch?.[2]) {
    const epCost = Number.parseInt(peMatch[2], 10);
    const hasDuration = /cena|turno|rodada|enquanto/i.test(talent.description);
    return {
      sourceId: talent.id,
      sourceKind: 'talent',
      sourceLabel: `Talento (${talent.sourceType})`,
      name: talent.name,
      description: talent.description,
      duration: hasDuration ? 'Temporário' : 'Instantânea',
      epCost,
      instantOnly: !hasDuration,
      bonuses: [],
    };
  }

  return undefined;
}

export function buildEffectSpecFromSpell(
  spell: SpellDefinition
): CatalogActiveEffectSpec | undefined {
  const preset = CATALOG_EFFECTS_BY_ID[spell.id];
  if (preset) {
    return {
      sourceId: spell.id,
      sourceLabel: `Magia (${spell.layer})`,
      ...preset,
      targetMode: resolveTargetMode(spell.id, preset.targetMode),
      epCost: spell.epCost,
      isArcaneSpell: spell.layer !== 'truque',
    };
  }

  const durationLower = spell.duration.toLowerCase();
  const isInstant = durationLower.includes('instant');
  if (isInstant) return undefined;

  return {
    sourceId: spell.id,
    sourceKind: 'spell',
    sourceLabel: `Magia (${spell.layer})`,
    name: spell.name,
    description: spell.description,
    duration: spell.duration,
    epCost: spell.epCost,
    isArcaneSpell: spell.layer !== 'truque',
    bonuses: [],
  };
}

export function buildEffectSpecFromCustomTemplate(
  tpl: CustomEffectTemplate
): CatalogActiveEffectSpec {
  const baseBadges = summarizeActiveEffectBadges({
    bonuses: tpl.bonuses,
    rollModifiers: tpl.rollModifiers,
  });
  return {
    sourceId: tpl.id,
    sourceKind: 'custom',
    sourceLabel: 'Meu Efeito',
    name: tpl.name,
    description: tpl.description ?? '',
    duration: tpl.duration,
    epCost: tpl.epCost ?? 0,
    bonuses: tpl.bonuses,
    rollModifiers: tpl.rollModifiers,
    baseOptionLabel:
      baseBadges.length > 0 ? baseBadges.join(', ') : tpl.description || tpl.name,
    enhancements: (tpl.enhancements ?? []).map((enh) => ({
      id: enh.id,
      label: enh.label,
      nameSuffix: enh.label,
      extraEpCost: enh.extraEpCost,
      description: enh.description,
      replaceBonuses: true,
      bonuses: enh.bonuses,
      replaceRollModifiers: Boolean(enh.rollModifiers?.length),
      rollModifiers: enh.rollModifiers,
      unlockRule: { respectModLimit: true },
    })),
  };
}

/**
 * Verifica se o personagem tem acesso a um aumento/modificação de habilidade:
 * respeita limite de modificações (`maxModificationEp`), nível, nível de classe,
 * Trilha base, Trilha Avançada, Talento, Herança e Deusa.
 */
export function isEnhancementUnlocked(
  sheet: SkyfallSheet,
  enhancement: ActiveEffectEnhancement
): boolean {
  const rule = enhancement.unlockRule;
  const respectModLimit = rule?.respectModLimit !== false;
  if (
    respectModLimit &&
    enhancement.extraEpCost > 0 &&
    enhancement.extraEpCost > sheet.computed.maxModificationEp
  ) {
    return false;
  }

  if (!rule) return true;

  if (typeof rule.minLevel === 'number' && sheet.level < rule.minLevel) {
    return false;
  }
  if (
    rule.requiredClassLevel &&
    (sheet.computed.classLevelsMap[rule.requiredClassLevel.classId] ?? 0) <
      rule.requiredClassLevel.minLevel
  ) {
    return false;
  }
  if (rule.requiredPathId && !sheet.pathIds.includes(rule.requiredPathId)) {
    return false;
  }
  if (
    rule.requiredAdvancedPathId &&
    !sheet.advancedPathIds.includes(rule.requiredAdvancedPathId)
  ) {
    return false;
  }
  if (rule.requiredTalentId && !sheet.talentIds.includes(rule.requiredTalentId)) {
    return false;
  }
  if (rule.requiredHeritageId && sheet.heritageId !== rule.requiredHeritageId) {
    return false;
  }
  if (rule.requiredDeityId && sheet.deityId !== rule.requiredDeityId) {
    return false;
  }

  return true;
}

function mergeEnhancementIntoSpec(
  baseSpec: CatalogActiveEffectSpec,
  enh: ActiveEffectEnhancement
): CatalogActiveEffectSpec {
  const mergedBonuses = enh.replaceBonuses
    ? (enh.bonuses ?? [])
    : [...baseSpec.bonuses, ...(enh.bonuses ?? [])];

  const mergedRollModifiers = enh.replaceRollModifiers
    ? (enh.rollModifiers ?? [])
    : [...(baseSpec.rollModifiers ?? []), ...(enh.rollModifiers ?? [])];

  const mergedRollBonuses = enh.replaceRollBonuses
    ? (enh.rollBonuses ?? [])
    : [...(baseSpec.rollBonuses ?? []), ...(enh.rollBonuses ?? [])];

  const mergedBonusDamageDice = enh.replaceBonusDamageDice
    ? (enh.bonusDamageDice ?? [])
    : [...(baseSpec.bonusDamageDice ?? []), ...(enh.bonusDamageDice ?? [])];

  const mergedConditions = Array.from(
    new Set([
      ...(baseSpec.grantedConditionIds ?? []),
      ...(enh.grantedConditionIds ?? []),
    ])
  );

  const mergedRemoveConditions = Array.from(
    new Set([
      ...(baseSpec.removeConditionIds ?? []),
      ...(enh.removeConditionIds ?? []),
    ])
  );

  const mergedSpecialMovements = [
    ...(baseSpec.specialMovements ?? []),
    ...(enh.specialMovements ?? []),
  ];

  const mergedExtraBadges = Array.from(
    new Set([...(baseSpec.extraBadges ?? []), ...(enh.extraBadges ?? [])])
  );

  const nextEpCost =
    typeof enh.overrideEpCost === 'number'
      ? Math.max(0, enh.overrideEpCost)
      : Math.max(0, baseSpec.epCost + enh.extraEpCost);

  return {
    ...baseSpec,
    name: enh.nameSuffix ? `${baseSpec.name} (${enh.nameSuffix})` : baseSpec.name,
    description: enh.description ?? baseSpec.description,
    duration: enh.duration ?? baseSpec.duration,
    epCost: nextEpCost,
    instantOnly: enh.instantOnly ?? baseSpec.instantOnly,
    bonuses: mergedBonuses,
    rollModifiers:
      mergedRollModifiers.length > 0 ? mergedRollModifiers : undefined,
    rollBonuses: mergedRollBonuses.length > 0 ? mergedRollBonuses : undefined,
    bonusDamageDice:
      mergedBonusDamageDice.length > 0 ? mergedBonusDamageDice : undefined,
    grantedConditionIds:
      mergedConditions.length > 0 ? mergedConditions : undefined,
    removeConditionIds:
      mergedRemoveConditions.length > 0 ? mergedRemoveConditions : undefined,
    displacementMultiplier:
      enh.displacementMultiplier ?? baseSpec.displacementMultiplier,
    minPhysicalProtection:
      enh.minPhysicalProtection ?? baseSpec.minPhysicalProtection,
    specialMovements:
      mergedSpecialMovements.length > 0 ? mergedSpecialMovements : undefined,
    meleeReachBonus: enh.meleeReachBonus ?? baseSpec.meleeReachBonus,
    useSpellcastingAttrForWeapons:
      enh.useSpellcastingAttrForWeapons ?? baseSpec.useSpellcastingAttrForWeapons,
    abilityEpCostReduction:
      enh.abilityEpCostReduction ?? baseSpec.abilityEpCostReduction,
    consumeOnRoll:
      typeof enh.consumeOnRoll === 'boolean'
        ? enh.consumeOnRoll
        : baseSpec.consumeOnRoll,
    extraBadges: mergedExtraBadges.length > 0 ? mergedExtraBadges : undefined,
    tempHpGranted: enh.tempHpGranted ?? baseSpec.tempHpGranted,
    healDiceFormula: enh.healDiceFormula ?? baseSpec.healDiceFormula,
    instantAttack: baseSpec.instantAttack
      ? { ...baseSpec.instantAttack, ...(enh.instantAttackPatch ?? {}) }
      : undefined,
    enhancements: undefined,
  };
}

/**
 * Resolve todas as opções de ativação às quais o personagem tem acesso
 * (opção base + aumentos desbloqueados). Se retornar 2+ opções, a UI deve
 * exibir o modal de seleção antes de gastar PE e ativar o efeito.
 */
export function getUnlockedAreaShapeChoices(
  sheet: SkyfallSheet,
  spec: CatalogActiveEffectSpec
): CatalogAreaShapeChoice[] {
  const choices = spec.areaShapeChoices ?? [];
  return choices.filter(
    (c) => !c.requiredTalentId || sheet.talentIds.includes(c.requiredTalentId)
  );
}

export function resolveActivationOptions(
  sheet: SkyfallSheet,
  spec: CatalogActiveEffectSpec,
  options: { spendEp?: boolean } = {}
): ResolvedActivationOption[] {
  const shouldSpendEp = options.spendEp !== false;
  const availableEp = getAvailableEp(sheet);
  const upgradeD6ToD8 = Boolean(
    spec.instantAttack?.upgradeDieToD8TalentId &&
      sheet.talentIds.includes(spec.instantAttack.upgradeDieToD8TalentId)
  );
  // Sopro Dracônico Aprimorado altera apenas o dado base (2d6 -> 2d8), mantendo o +1d6 da herança em d6
  const formatD8 = (text: string): string =>
    upgradeD6ToD8 ? text.replace(/\b2d6\b/g, '2d8') : text;

  const baseBadges = summarizeActiveEffectBadges(spec);
  const baseLabel = formatD8(
    spec.baseOptionLabel ??
      (baseBadges.length > 0 ? baseBadges.join(', ') : `${spec.name} (efeito base)`)
  );
  const baseTotalCost = shouldSpendEp
    ? computeEffectiveActivationCost(sheet, spec)
    : 0;

  const baseSpecClean: CatalogActiveEffectSpec = {
    ...spec,
    enhancements: undefined,
  };

  const result: ResolvedActivationOption[] = [
    {
      id: 'base',
      label: baseLabel,
      isBase: true,
      extraEpCost: 0,
      totalCost: baseTotalCost,
      canAfford: !shouldSpendEp || baseTotalCost <= availableEp,
      resolvedSpec: baseSpecClean,
    },
  ];

  for (const enh of spec.enhancements ?? []) {
    if (!isEnhancementUnlocked(sheet, enh)) continue;
    const mergedSpec = mergeEnhancementIntoSpec(spec, enh);
    const displaySpec: CatalogActiveEffectSpec = upgradeD6ToD8
      ? {
          ...mergedSpec,
          extraBadges: mergedSpec.extraBadges?.map(formatD8),
        }
      : mergedSpec;
    const totalCost = shouldSpendEp
      ? computeEffectiveActivationCost(sheet, displaySpec)
      : 0;
    result.push({
      id: enh.id,
      label: formatD8(enh.label),
      isBase: false,
      extraEpCost: enh.extraEpCost,
      totalCost,
      canAfford: !shouldSpendEp || totalCost <= availableEp,
      resolvedSpec: displaySpec,
    });
  }

  return result;
}

export function hasUnlockedEnhancements(
  sheet: SkyfallSheet,
  spec: CatalogActiveEffectSpec
): boolean {
  return resolveActivationOptions(sheet, spec).length > 1;
}

/**
 * Coleta todas as habilidades do personagem (incluindo classes, sub-escolhas e heranças)
 * com metadados de origem para exibição na aba Habilidades & Talentos.
 */
export function collectCharacterAbilities(
  sheet: SkyfallSheet
): Array<{ source: string; item: AbilityBlock }> {
  const list: Array<{ source: string; item: AbilityBlock }> = [];
  const legacy = dataRegistry.getLegacyById(sheet.legacyId);
  const heritage = legacy?.heritages.find((h) => h.id === sheet.heritageId);
  const curse = sheet.curseId ? dataRegistry.getCurseById(sheet.curseId) : undefined;
  const background = dataRegistry.getBackgroundById(sheet.backgroundId);
  const paths = sheet.pathIds
    .map((id) => dataRegistry.getPathById(id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  // Habilidades de classe e sub-escolha selecionada
  const seenClasses = new Set(sheet.classLevels.map((cl) => cl.classId));
  for (const classId of seenClasses) {
    const cls = dataRegistry.getClassById(classId);
    if (!cls) continue;
    const classLvl = sheet.computed.classLevelsMap[classId] ?? 1;
    for (const ability of cls.abilities) {
      // Filtra habilidades com menção de nível mínimo (ex: "Nv. 3 —", "Nv. 5 —", "Nv. 7 —")
      const minLvlMatch = ability.summary.match(/^Nv\.\s*(\d+)/i);
      const minLvl = minLvlMatch?.[1] ? Number.parseInt(minLvlMatch[1], 10) : 1;
      if (classLvl >= minLvl) {
        list.push({ source: `Classe (${cls.name})`, item: ability });
      }
    }
    const subOptions = cls.subChoices?.options ?? [];
    for (const opt of subOptions) {
      if (
        opt.id === sheet.fightingStyleId ||
        opt.id === sheet.specialtyId ||
        opt.id === sheet.occultistTradition
      ) {
        list.push({
          source: `${cls.subChoices?.label ?? 'Sub-escolha'} (${cls.name})`,
          item: opt,
        });
      }
    }
  }

  if (
    sheet.heritageFightingStyleId &&
    sheet.heritageFightingStyleId !== sheet.fightingStyleId
  ) {
    const combatente = dataRegistry.getClassById('combatente');
    const heritageStyle = combatente?.subChoices?.options.find(
      (opt) => opt.id === sheet.heritageFightingStyleId
    );
    if (heritageStyle) {
      list.push({
        source: `Estilo de Combate (${heritage?.name ?? 'Herança'})`,
        item: heritageStyle,
      });
    }
  }

  for (const t of legacy?.traits ?? []) {
    list.push({ source: `Legado (${legacy?.name})`, item: t });
  }
  const existingHeritageTraitIds = new Set(
    (heritage?.traits ?? []).map((t) => t.id)
  );
  for (const t of heritage?.traits ?? []) {
    list.push({ source: `Herança (${heritage?.name})`, item: t });
  }
  if (heritage) {
    for (const synthetic of HERITAGE_ACTIVATABLE_TRAITS[heritage.id] ?? []) {
      if (!existingHeritageTraitIds.has(synthetic.id)) {
        list.push({ source: `Herança (${heritage.name})`, item: synthetic });
      }
    }
  }
  for (const t of curse?.traits ?? []) {
    list.push({ source: `Maldição (${curse?.name})`, item: t });
  }
  if (background) {
    list.push({
      source: `Antecedente (${background.name})`,
      item: background.feature,
    });
  }
  for (const p of paths) {
    for (const f of p.initialFeatures) {
      list.push({ source: `Trilha (${p.name})`, item: f });
    }
    if (sheet.advancedPathIds.includes(p.id)) {
      for (const f of p.advancedFeatures) {
        list.push({ source: `Trilha Avançada (${p.name})`, item: f });
      }
    }
  }
  for (const custom of sheet.customAbilities ?? []) {
    list.push({ source: 'Habilidade Customizada', item: custom });
  }

  return list;
}

/** Lista todos os efeitos ativáveis que o personagem possui (habilidades, talentos e magias). */
export function listCharacterActivatableEffects(sheet: SkyfallSheet): {
  abilitiesAndTalents: CatalogActiveEffectSpec[];
  knownSpells: CatalogActiveEffectSpec[];
  allyPresets: CatalogActiveEffectSpec[];
} {
  const seenIds = new Set<string>();
  const abilitiesAndTalents: CatalogActiveEffectSpec[] = [];

  for (const { source, item } of collectCharacterAbilities(sheet)) {
    const spec = buildEffectSpecFromAbility(item, source);
    if (spec && !seenIds.has(spec.sourceId)) {
      seenIds.add(spec.sourceId);
      abilitiesAndTalents.push(spec);
    }
  }

  for (const talentId of sheet.talentIds) {
    const talent = dataRegistry.getTalentById(talentId);
    if (!talent) continue;
    const spec = buildEffectSpecFromTalent(talent);
    if (spec && !seenIds.has(spec.sourceId)) {
      seenIds.add(spec.sourceId);
      abilitiesAndTalents.push(spec);
    }
  }

  const knownSpells: CatalogActiveEffectSpec[] = [];
  const knownSpellIds = new Set([...sheet.trickIds, ...sheet.spellIds]);
  for (const spellId of knownSpellIds) {
    const spell = dataRegistry.getSpellById(spellId);
    if (!spell) continue;
    const spec = buildEffectSpecFromSpell(spell);
    if (spec && !seenIds.has(spec.sourceId)) {
      seenIds.add(spec.sourceId);
      knownSpells.push(spec);
    }
  }

  const allyPresets: CatalogActiveEffectSpec[] = [];
  for (const presetId of ALLY_BUFF_PRESET_IDS) {
    if (seenIds.has(presetId)) continue;
    const spec = getCatalogActiveEffectSpec(presetId);
    if (spec) {
      allyPresets.push({
        ...spec,
        sourceLabel: 'Efeito de Magia / Aliado',
      });
    }
  }

  return { abilitiesAndTalents, knownSpells, allyPresets };
}

export function getAvailableEp(sheet: SkyfallSheet): number {
  return Math.max(0, sheet.session.currentEp) + Math.max(0, sheet.session.tempEp);
}

const DRACO_HERITAGE_DAMAGE_TYPE: Readonly<Record<string, DamageType>> = {
  'draco-azuis': 'Elétrico',
  'draco-pretas': 'Necrótico',
  'draco-brancas': 'Gélido',
  'draco-verdes': 'Ácido',
  'draco-vermelhas': 'Ígneo',
};

export function resolveDracoHeritageDamageType(
  heritageId: string | undefined
): DamageType | undefined {
  if (!heritageId) return undefined;
  return DRACO_HERITAGE_DAMAGE_TYPE[heritageId];
}

/**
 * Resolve o atributo de conjuração da ficha; para classes sem atributo-chave definido
 * (não-Ocultistas), retorna o maior entre INT, SAB e CAR.
 */
export function resolveSpellcastingOrHighestMentalAttribute(
  sheet: SkyfallSheet
): SpellcastingAttributeKey {
  if (sheet.spellcastingAttribute) return sheet.spellcastingAttribute;
  const attrs = sheet.computed.effectiveAttributes;
  const mentalKeys: readonly SpellcastingAttributeKey[] = ['INT', 'SAB', 'CAR'];
  let best: SpellcastingAttributeKey = 'INT';
  for (const key of mentalKeys) {
    if (attrs[key] > attrs[best]) {
      best = key;
    }
  }
  return best;
}

/**
 * Calcula bônus de ataque, atributo e dano de uma habilidade de ataque instantâneo
 * (ex.: Sopro Dracônico).
 */
export function resolveInstantAttackForSheet(
  sheet: SkyfallSheet,
  spec: CatalogActiveEffectSpec
): ResolvedInstantAttack | undefined {
  const cfg = spec.instantAttack;
  if (!cfg) return undefined;

  const damageType = cfg.damageTypeFromDracoHeritage
    ? (resolveDracoHeritageDamageType(sheet.heritageId) ?? cfg.damageType)
    : cfg.damageType;

  if (cfg.useNaturalAttackId) {
    const natural = sheet.computed.attacks.find(
      (a) => a.itemInstanceId === cfg.useNaturalAttackId
    );
    if (natural) {
      return {
        kind: cfg.kind,
        attribute: natural.attackAttribute,
        attackBonus: natural.attackBonus,
        isProficient: natural.isProficient,
        damageFormula: natural.damageFormula,
        damageType: damageType ?? natural.damageType,
        amplifyNote: natural.amplifyNote,
        amplifyThreshold: natural.amplifyThreshold,
        amplifyBonusDice: natural.amplifyBonusDice,
        extraDamageDice: natural.extraDamageDice,
        note: cfg.note,
      };
    }
  }

  const attrs = sheet.computed.effectiveAttributes;
  const prof = sheet.computed.proficiencyBonus;
  const attribute: AttributeKey =
    cfg.attributeMode === 'spellcasting_or_highest_mental'
      ? resolveSpellcastingOrHighestMentalAttribute(sheet)
      : cfg.useNaturalAttackId
        ? attrs.DES > attrs.FOR
          ? 'DES'
          : 'FOR'
        : cfg.attributeMode;

  const isOcultista = (sheet.computed.classLevelsMap.ocultista ?? 0) > 0;
  const isProficient = Boolean(cfg.alwaysProficient) || (cfg.kind === 'spell' && isOcultista);

  let attackBonus = attrs[attribute] + (isProficient ? prof : 0);
  if (cfg.kind === 'spell') {
    const defaultSpellAttr: SpellcastingAttributeKey =
      resolveSpellcastingOrHighestMentalAttribute(sheet);
    const baseInComputed = attrs[defaultSpellAttr] + (isOcultista ? prof : 0);
    const extraSpellAttackBonuses = sheet.computed.spellAttackBonus - baseInComputed;
    attackBonus += extraSpellAttackBonuses;
  }

  let damageFormula = cfg.damageFormula;
  if (
    damageFormula &&
    cfg.upgradeDieToD8TalentId &&
    sheet.talentIds.includes(cfg.upgradeDieToD8TalentId)
  ) {
    damageFormula = damageFormula.replace(/\b(\d+)d6\b/g, '$1d8');
  }
  if (cfg.kind === 'weapon' && damageFormula && cfg.useNaturalAttackId) {
    const mod = attrs[attribute];
    if (mod !== 0) {
      damageFormula = `${damageFormula}${mod > 0 ? `+${mod}` : `${mod}`}`;
    }
  }

  const unlockedShapes = getUnlockedAreaShapeChoices(sheet, spec);
  const note =
    unlockedShapes.length > 1 && cfg.note === 'Cone/Área · Erro: metade do dano'
      ? `${unlockedShapes.map((s) => s.shortLabel).join(' / ')} · Erro: metade do dano`
      : cfg.note;

  return {
    kind: cfg.kind,
    attribute,
    attackBonus,
    isProficient,
    damageFormula,
    damageType,
    ...(cfg.extraDamageDice && cfg.extraDamageDice.length > 0
      ? { extraDamageDice: cfg.extraDamageDice }
      : {}),
    note,
  };
}

function stripPositiveAttributeFromDamageFormula(
  damageFormula: string,
  attrMod: number
): string {
  if (attrMod <= 0) return damageFormula;
  const trimmed = damageFormula.trim();
  const match = trimmed.match(/^(.*?)([+-]\s*\d+)$/);
  if (!match) return trimmed;
  const basePart = match[1]!.trim();
  const currentBonus = Number.parseInt(match[2]!.replace(/\s+/g, ''), 10);
  if (!Number.isFinite(currentBonus)) return trimmed;
  const adjusted = currentBonus - attrMod;
  if (adjusted === 0) return basePart;
  return `${basePart}${adjusted > 0 ? `+${adjusted}` : `${adjusted}`}`;
}

/**
 * Lista armas elegíveis na mochila para ataques secundários imediatos
 * (ex.: Linguada Mortal -> arma com descritor LEVE que não esteja equipada).
 */
export function getEligibleSecondaryWeaponsForSheet(
  sheet: SkyfallSheet,
  mode: SecondaryWeaponAttackMode = 'unequipped_light'
): SecondaryWeaponCandidate[] {
  if (mode !== 'unequipped_light') return [];

  const attacksByItemId = new Map(
    sheet.computed.attacks.map((atk) => [atk.itemInstanceId, atk])
  );
  const addsAttributeToDamage =
    sheet.fightingStyleId === 'estilo-duas-armas' ||
    sheet.heritageFightingStyleId === 'estilo-duas-armas';
  const candidates: SecondaryWeaponCandidate[] = [];

  for (const item of sheet.inventory) {
    if (item.catalogId === 'ataque-desarmado') continue;
    const attack = attacksByItemId.get(item.instanceId);
    if (!attack) continue;

    const catalogItem = item.catalogId
      ? dataRegistry.getEquipmentById(item.catalogId)
      : undefined;
    const allDescriptors = [
      ...(item.descriptors ?? []),
      ...(attack.descriptors ?? []),
      ...(catalogItem?.descriptors ?? []),
    ];
    const isLight = allDescriptors.some((d) => d.trim().toUpperCase() === 'LEVE');
    if (!isLight) continue;

    const isEquipped =
      sheet.wieldedMainHandId === item.instanceId ||
      sheet.wieldedOffHandId === item.instanceId;
    if (isEquipped && item.quantity <= 1) continue;

    const attrMod = sheet.computed.effectiveAttributes[attack.attackAttribute] ?? 0;
    const secondaryDamageFormula = addsAttributeToDamage
      ? attack.damageFormula
      : stripPositiveAttributeFromDamageFormula(attack.damageFormula, attrMod);

    candidates.push({
      item,
      attack,
      secondaryDamageFormula,
      addsAttributeToDamage,
      isExtraCopy: isEquipped && item.quantity > 1,
    });
  }

  return candidates;
}

export function computeEffectiveActivationCost(
  sheet: SkyfallSheet,
  spec: Pick<CatalogActiveEffectSpec, 'epCost' | 'isArcaneSpell' | 'sourceKind'> & {
    sourceId?: string;
  },
  includeArmorPenalty = true
): number {
  let base = Math.max(0, spec.epCost);

  // Redução de custo em habilidades (ex.: Oferta Relâmpago -> -1 PE, mínimo 1 PE)
  if (
    base > 1 &&
    (spec.sourceKind === 'ability' || spec.sourceKind === 'talent')
  ) {
    const reduction = (sheet.session.activeEffects ?? []).reduce(
      (sum, e) =>
        sum +
        (typeof e.abilityEpCostReduction === 'number'
          ? e.abilityEpCostReduction
          : 0),
      0
    );
    if (reduction > 0) {
      base = Math.max(1, base - reduction);
    }
  }

  // Magias aprendidas por Legado/Herança/Maldição não sofrem penalidade arcana de armaduras e escudos
  const isLegacySpell = Boolean(
    spec.sourceKind === 'spell' &&
      spec.sourceId &&
      (sheet.legacySpellIds ?? []).includes(spec.sourceId)
  );

  const armorPenalty =
    includeArmorPenalty && spec.isArcaneSpell && !isLegacySpell
      ? sheet.computed.armorArcanePenaltyEp
      : 0;
  return base + armorPenalty;
}

export function spendEpFromSession(
  session: SkyfallSheet['session'],
  cost: number
): SkyfallSheet['session'] {
  if (cost <= 0) return session;
  let remaining = cost;
  let tempEp = session.tempEp;
  if (tempEp > 0) {
    const absorbed = Math.min(tempEp, remaining);
    tempEp -= absorbed;
    remaining -= absorbed;
  }
  return {
    ...session,
    tempEp,
    currentEp: Math.max(0, session.currentEp - remaining),
  };
}

export function findActiveEffectBySourceId(
  sheet: SkyfallSheet,
  sourceId: string
): ActiveEffect | undefined {
  return (sheet.session.activeEffects ?? []).find((e) => e.sourceId === sourceId);
}

export interface ActivateEffectResult {
  ok: boolean;
  error?: string;
  sheet: SkyfallSheet;
  epSpent: number;
  addedEffect?: ActiveEffect;
  instantSummary?: string;
}

export interface SpendActivationCostResult {
  ok: boolean;
  error?: string;
  sheet: SkyfallSheet;
  epSpent: number;
}

/**
 * Retorna o nome do efeito pré-requisito ausente caso a habilidade exija outro efeito ativo
 * (ex.: Esfera Anuri da Destruição requer "Inflar" ativo).
 */
export function getMissingRequiredActiveEffect(
  sheet: SkyfallSheet,
  spec: Pick<
    CatalogActiveEffectSpec,
    'requiredActiveEffectSourceId' | 'requiredActiveEffectLabel'
  >
): string | undefined {
  if (!spec.requiredActiveEffectSourceId) return undefined;
  const hasRequired = (sheet.session.activeEffects ?? []).some(
    (e) => e.sourceId === spec.requiredActiveEffectSourceId
  );
  if (hasRequired) return undefined;
  return spec.requiredActiveEffectLabel ?? spec.requiredActiveEffectSourceId;
}

/**
 * Verifica e desconta apenas o custo em PE da ficha de quem usou a habilidade/magia
 * (útil quando o efeito será aplicado em outro alvo / aliado da campanha).
 */
export function getAbilityUsesState(
  sheet: SkyfallSheet,
  spec: CatalogActiveEffectSpec
): AbilityUsesState | null {
  if (!spec.usesLimit) return null;
  const max =
    spec.usesLimit.mode === 'proficiency'
      ? Math.max(1, sheet.computed.proficiencyBonus)
      : Math.max(1, spec.usesLimit.fixedValue ?? 1);
  const rawUsed = sheet.session.abilityUsesSpent?.[spec.sourceId] ?? 0;
  const used = Math.max(0, Math.min(max, rawUsed));
  return {
    max,
    used,
    remaining: Math.max(0, max - used),
    resetLabel: spec.usesLimit.resetLabel,
  };
}

export function setAbilityUsesSpentOnSheet(
  sheet: SkyfallSheet,
  sourceId: string,
  usedCount: number
): SkyfallSheet {
  const clamped = Math.max(0, Math.floor(usedCount));
  const current = { ...(sheet.session.abilityUsesSpent ?? {}) };
  if (clamped === 0) {
    delete current[sourceId];
  } else {
    current[sourceId] = clamped;
  }
  return {
    ...sheet,
    session: {
      ...sheet.session,
      abilityUsesSpent: Object.keys(current).length > 0 ? current : undefined,
    },
  };
}

export function spendActivationCostOnSheet(
  sheet: SkyfallSheet,
  spec: CatalogActiveEffectSpec,
  options: { spendEp?: boolean; includeArmorPenalty?: boolean } = {}
): SpendActivationCostResult {
  const missingReq = getMissingRequiredActiveEffect(sheet, spec);
  if (missingReq) {
    return {
      ok: false,
      error: `"${spec.name}" só pode ser usada enquanto "${missingReq}" estiver ativo na ficha.`,
      sheet,
      epSpent: 0,
    };
  }

  const usesState = getAbilityUsesState(sheet, spec);
  if (usesState && usesState.remaining <= 0) {
    return {
      ok: false,
      error: `Sem usos restantes de "${spec.name}" (0/${usesState.max} ${usesState.resetLabel}). Recarregue o contador quando aplicável.`,
      sheet,
      epSpent: 0,
    };
  }

  const shouldSpendEp = options.spendEp !== false;
  const totalCost = shouldSpendEp
    ? computeEffectiveActivationCost(
        sheet,
        spec,
        options.includeArmorPenalty !== false
      )
    : 0;

  const availableEp = getAvailableEp(sheet);
  if (shouldSpendEp && totalCost > availableEp) {
    return {
      ok: false,
      error: `PE insuficiente para ativar "${spec.name}" (precisa de ${totalCost} PE; disponível: ${availableEp} PE).`,
      sheet,
      epSpent: 0,
    };
  }

  const baseSession = shouldSpendEp
    ? spendEpFromSession(sheet.session, totalCost)
    : { ...sheet.session };

  const nextSession = usesState
    ? {
        ...baseSession,
        abilityUsesSpent: {
          ...(baseSession.abilityUsesSpent ?? {}),
          [spec.sourceId]: Math.min(usesState.max, usesState.used + 1),
        },
      }
    : baseSession;

  return {
    ok: true,
    sheet: {
      ...sheet,
      session: nextSession,
    },
    epSpent: totalCost,
  };
}

/**
 * Constrói o objeto `ActiveEffect` pronto para inserção em `session.activeEffects`
 * (seja na própria ficha ou em uma ficha aliada da campanha).
 */
export function buildActiveEffectFromSpec(
  casterSheet: SkyfallSheet,
  spec: CatalogActiveEffectSpec,
  epCostPaid: number,
  casterName?: string
): ActiveEffect {
  const especialistaLevel = casterSheet.computed.classLevelsMap.especialista ?? 1;
  const resolvedBonusDamageDice = spec.bonusDamageDice
    ? spec.bonusDamageDice.map((d) => ({
        ...d,
        formula:
          d.formula === 'specialized_die'
            ? getEspecialistaDieFormula(especialistaLevel)
            : d.formula,
      }))
    : undefined;

  const description = casterName
    ? `${spec.description} (Aplicado por ${casterName})`
    : spec.description;

  return {
    id: crypto.randomUUID(),
    sourceId: spec.sourceId,
    sourceKind: spec.sourceKind,
    name: spec.name,
    description,
    duration: spec.duration,
    epCostPaid,
    bonuses: spec.bonuses.map((b) => ({
      target: { ...b.target },
      modifier: { ...b.modifier },
    })),
    rollModifiers: spec.rollModifiers
      ? spec.rollModifiers.map((m) => ({
          ...m,
          scope: { ...m.scope },
        }))
      : undefined,
    rollBonuses: spec.rollBonuses
      ? spec.rollBonuses.map((rb) => ({
          ...rb,
          scope: { ...rb.scope },
        }))
      : undefined,
    bonusDamageDice: resolvedBonusDamageDice,
    grantedConditionIds: spec.grantedConditionIds
      ? [...spec.grantedConditionIds]
      : undefined,
    displacementMultiplier: spec.displacementMultiplier,
    minPhysicalProtection: spec.minPhysicalProtection,
    specialMovements: spec.specialMovements
      ? spec.specialMovements.map((m) => ({ ...m }))
      : undefined,
    meleeReachBonus: spec.meleeReachBonus,
    useSpellcastingAttrForWeapons: spec.useSpellcastingAttrForWeapons,
    abilityEpCostReduction: spec.abilityEpCostReduction,
    consumeOnRoll: spec.consumeOnRoll,
    extraBadges: spec.extraBadges ? [...spec.extraBadges] : undefined,
    activatedAt: new Date().toISOString(),
  };
}

export interface ApplyTargetEffectResult {
  sheet: SkyfallSheet;
  addedEffect?: ActiveEffect;
  instantSummary?: string;
  removedConditionNames: string[];
  healedHp: number;
  tempHpApplied: number;
  tempEpApplied: number;
}

/**
 * Aplica os efeitos mecânicos (remoção de condições, cura de PV, PV/PE temporários
 * e/ou efeito ativo) em uma ficha alvo sem descontar PE dela.
 */
export function applySpecEffectToTargetSheet(
  targetSheet: SkyfallSheet,
  spec: CatalogActiveEffectSpec,
  options: {
    casterSheet?: SkyfallSheet;
    epCostPaid?: number;
    rolledHealAmount?: number;
    casterName?: string;
  } = {}
): ApplyTargetEffectResult {
  const caster = options.casterSheet ?? targetSheet;
  let nextSession = { ...targetSheet.session };
  const instantNotes: string[] = [];
  const removedConditionNames: string[] = [];
  let healedHp = 0;
  let tempHpApplied = 0;
  let tempEpApplied = 0;

  if (spec.removeConditionIds && spec.removeConditionIds.length > 0) {
    const removeSet = new Set(spec.removeConditionIds);
    const activeConds = nextSession.activeConditionIds ?? [];
    const removed = activeConds.filter((cid) => removeSet.has(cid));
    if (removed.length > 0) {
      nextSession = {
        ...nextSession,
        activeConditionIds: activeConds.filter((cid) => !removeSet.has(cid)),
      };
      for (const cid of removed) {
        const condName = dataRegistry.getConditionById(cid)?.name ?? cid;
        removedConditionNames.push(condName);
      }
      instantNotes.push(`${removedConditionNames.join(', ')} removido`);
    }
  }

  if (typeof options.rolledHealAmount === 'number' && options.rolledHealAmount > 0) {
    const prevHp = nextSession.currentHp;
    const nextHp = Math.min(
      targetSheet.computed.maxHp,
      prevHp + options.rolledHealAmount
    );
    healedHp = Math.max(0, nextHp - prevHp);
    nextSession = {
      ...nextSession,
      currentHp: nextHp,
    };
    instantNotes.push(
      healedHp > 0
        ? `+${healedHp} PV curados`
        : `Cura ${options.rolledHealAmount} PV (já no máximo)`
    );
  }

  if (typeof spec.tempHpGranted === 'number' && spec.tempHpGranted > 0) {
    tempHpApplied = spec.tempHpGranted;
    nextSession = {
      ...nextSession,
      tempHp: Math.max(nextSession.tempHp, spec.tempHpGranted),
    };
    instantNotes.push(`+${spec.tempHpGranted} PV temp`);
  }

  if (spec.tempHpFromClassLevel) {
    const classLvl =
      caster.computed.classLevelsMap[spec.tempHpFromClassLevel] ?? caster.level;
    if (classLvl > 0) {
      tempHpApplied = Math.max(tempHpApplied, classLvl);
      nextSession = {
        ...nextSession,
        tempHp: Math.max(nextSession.tempHp, classLvl),
      };
      instantNotes.push(`+${classLvl} PV temp`);
    }
  }

  if (spec.tempEpFromProficiency) {
    const mult =
      spec.sourceId === 'ocultista-convergencia-estelar' &&
      caster.talentIds.includes('ocultista-convergencia-galactica')
        ? 2
        : 1;
    const gained = caster.computed.proficiencyBonus * mult;
    tempEpApplied = gained;
    nextSession = {
      ...nextSession,
      tempEp: Math.max(nextSession.tempEp, gained),
    };
    instantNotes.push(`+${gained} PE temp`);
  }

  if (spec.instantOnly) {
    return {
      sheet: {
        ...targetSheet,
        session: nextSession,
      },
      instantSummary:
        instantNotes.length > 0 ? instantNotes.join(' · ') : undefined,
      removedConditionNames,
      healedHp,
      tempHpApplied,
      tempEpApplied,
    };
  }

  const currentEffects = nextSession.activeEffects ?? [];
  const filtered = currentEffects.filter((e) => e.sourceId !== spec.sourceId);
  const addedEffect = buildActiveEffectFromSpec(
    caster,
    spec,
    options.epCostPaid ?? 0,
    options.casterName
  );

  return {
    sheet: {
      ...targetSheet,
      session: {
        ...nextSession,
        activeEffects: [...filtered, addedEffect],
      },
    },
    addedEffect,
    instantSummary:
      instantNotes.length > 0 ? instantNotes.join(' · ') : undefined,
    removedConditionNames,
    healedHp,
    tempHpApplied,
    tempEpApplied,
  };
}

/**
 * Ativa uma habilidade/magia/efeito na ficha:
 * 1. Verifica e consome PE automaticamente (tempEp primeiro, depois currentEp), caso `spendEp !== false`.
 * 2. Aplica remoção de condições, cura de PV e PV/PE temporários quando aplicável (sem acumular temp — p. 22).
 * 3. Registra o efeito em `session.activeEffects` (exceto quando `instantOnly` é verdadeiro).
 */
export function activateEffectOnSheet(
  sheet: SkyfallSheet,
  spec: CatalogActiveEffectSpec,
  options: {
    spendEp?: boolean;
    includeArmorPenalty?: boolean;
    rolledHealAmount?: number;
  } = {}
): ActivateEffectResult {
  const spent = spendActivationCostOnSheet(sheet, spec, options);
  if (!spent.ok) {
    return {
      ok: false,
      error: spent.error,
      sheet,
      epSpent: 0,
    };
  }

  const applied = applySpecEffectToTargetSheet(spent.sheet, spec, {
    casterSheet: spent.sheet,
    epCostPaid: spent.epSpent,
    rolledHealAmount: options.rolledHealAmount,
  });

  return {
    ok: true,
    sheet: applied.sheet,
    epSpent: spent.epSpent,
    addedEffect: applied.addedEffect,
    instantSummary: applied.instantSummary,
  };
}

export function deactivateEffectOnSheet(
  sheet: SkyfallSheet,
  idOrSourceId: string
): SkyfallSheet {
  const current = sheet.session.activeEffects ?? [];
  return {
    ...sheet,
    session: {
      ...sheet.session,
      activeEffects: current.filter(
        (e) => e.id !== idOrSourceId && e.sourceId !== idOrSourceId
      ),
    },
  };
}

export function deactivateEffectsByIdsOnSheet(
  sheet: SkyfallSheet,
  ids: readonly string[]
): SkyfallSheet {
  if (ids.length === 0) return sheet;
  const idSet = new Set(ids);
  const current = sheet.session.activeEffects ?? [];
  return {
    ...sheet,
    session: {
      ...sheet.session,
      activeEffects: current.filter(
        (e) => !idSet.has(e.id) && (!e.sourceId || !idSet.has(e.sourceId))
      ),
    },
  };
}

/**
 * Consome apenas os dados de dano extra marcados com `consumeOnAttack: true`
 * dos efeitos informados, preservando o restante do efeito ativo (ex.: resistência pela cena).
 * Se o efeito não tiver nenhum outro bônus/regra restante, ele é removido.
 */
export function consumeBonusDamageOnSheet(
  sheet: SkyfallSheet,
  effectIds: readonly string[]
): SkyfallSheet {
  if (effectIds.length === 0) return sheet;
  const idSet = new Set(effectIds);
  const current = sheet.session.activeEffects ?? [];
  const nextEffects: ActiveEffect[] = [];

  for (const effect of current) {
    if (!idSet.has(effect.id)) {
      nextEffects.push(effect);
      continue;
    }

    const remainingDamage = (effect.bonusDamageDice ?? []).filter(
      (d) => !d.consumeOnAttack
    );
    const hasOtherParts =
      effect.bonuses.length > 0 ||
      Boolean(effect.rollModifiers && effect.rollModifiers.length > 0) ||
      Boolean(effect.rollBonuses && effect.rollBonuses.length > 0) ||
      remainingDamage.length > 0 ||
      Boolean(effect.grantedConditionIds && effect.grantedConditionIds.length > 0) ||
      Boolean(effect.specialMovements && effect.specialMovements.length > 0) ||
      Boolean(effect.displacementMultiplier && effect.displacementMultiplier !== 1) ||
      typeof effect.minPhysicalProtection === 'number' ||
      Boolean(effect.meleeReachBonus && effect.meleeReachBonus > 0) ||
      Boolean(effect.useSpellcastingAttrForWeapons) ||
      Boolean(effect.abilityEpCostReduction && effect.abilityEpCostReduction > 0) ||
      Boolean(effect.extraBadges && effect.extraBadges.length > 0);

    if (hasOtherParts) {
      nextEffects.push({
        ...effect,
        bonusDamageDice: remainingDamage.length > 0 ? remainingDamage : undefined,
      });
    }
  }

  return {
    ...sheet,
    session: {
      ...sheet.session,
      activeEffects: nextEffects,
    },
  };
}

export function clearAllActiveEffects(sheet: SkyfallSheet): SkyfallSheet {
  return {
    ...sheet,
    session: {
      ...sheet.session,
      activeEffects: [],
    },
  };
}

function formatSigned(val: number): string {
  return val >= 0 ? `+${val}` : `${val}`;
}

export function formatTargetLabel(target: StatModifierTarget): string {
  switch (target.type) {
    case 'Displacement':
      return 'Deslocamento';
    case 'AllProtections':
      return 'Todas as Proteções';
    case 'PhysicalProtections':
      return 'Proteções Físicas';
    case 'MentalProtections':
      return 'Proteções Mentais';
    case 'Protection':
      return `Proteção de ${target.attribute}`;
    case 'DamageReduction':
      return 'Redução de Dano';
    case 'DamageResistance':
      return `Resistência: ${target.damageType}`;
    case 'DamageImmunity':
      return `Imunidade: ${target.damageType}`;
    case 'DamageVulnerability':
      return `Vulnerabilidade: ${target.damageType}`;
    case 'WeaponAttack':
      return target.meleeOnly
        ? 'Ataque Corpo a Corpo'
        : target.rangedOnly
          ? 'Ataque à Distância'
          : 'Ataque com Armas';
    case 'WeaponDamage':
      return target.meleeOnly
        ? 'Dano Corpo a Corpo'
        : target.rangedOnly
          ? 'Dano à Distância'
          : 'Dano com Armas';
    case 'SpellAttack':
      return 'Ataque Mágico';
    case 'Initiative':
      return 'Iniciativa';
    case 'Attribute':
      return `Atributo ${target.attribute}`;
    case 'Skill':
      return SKILLS_BY_ID[target.skillId]?.name ?? target.skillId;
    case 'HP':
      return 'PV Máximos';
    case 'EP':
      return 'PE Máximos';
    case 'EPModLimit':
      return 'Limite PE Mod.';
    case 'MaxVolume':
      return 'Volume Máximo';
    case 'ArcaneFragmentLimit':
      return 'Limite Frag. Arcanos';
  }
}

export function formatActiveEffectBonus(bonus: ActiveEffectBonus): string {
  if (
    bonus.target.type === 'DamageResistance' ||
    bonus.target.type === 'DamageImmunity' ||
    bonus.target.type === 'DamageVulnerability'
  ) {
    return formatTargetLabel(bonus.target);
  }

  let valLabel = '';
  if (bonus.modifier.type === 'Fixed') {
    valLabel =
      bonus.target.type === 'Displacement'
        ? `${formatSigned(bonus.modifier.value)} m`
        : formatSigned(bonus.modifier.value);
  } else if (bonus.modifier.type === 'ProficiencyBonus') {
    const mult = bonus.modifier.multiplier ?? 1;
    valLabel = mult === 1 ? '+Prof.' : `+${mult}×Prof.`;
  } else if (bonus.modifier.type === 'PerLevel') {
    valLabel = `${formatSigned(bonus.modifier.valuePerLevel)}/nível`;
  } else if (bonus.modifier.type === 'Attribute') {
    valLabel = `+${bonus.modifier.attribute}`;
  } else {
    valLabel = '+RD Escudo';
  }

  return `${valLabel} ${formatTargetLabel(bonus.target)}`;
}

export function summarizeActiveEffectBadges(
  effect: Pick<
    ActiveEffect,
    | 'bonuses'
    | 'rollModifiers'
    | 'rollBonuses'
    | 'bonusDamageDice'
    | 'displacementMultiplier'
    | 'minPhysicalProtection'
    | 'specialMovements'
    | 'grantedConditionIds'
    | 'meleeReachBonus'
    | 'useSpellcastingAttrForWeapons'
    | 'abilityEpCostReduction'
    | 'extraBadges'
  > & {
    healDiceFormula?: string;
    removeConditionIds?: string[];
  }
): string[] {
  const badges: string[] = [];

  for (const bonus of effect.bonuses) {
    badges.push(formatActiveEffectBonus(bonus));
  }

  for (const mod of effect.rollModifiers ?? []) {
    badges.push(formatRollModifierBadge(mod));
  }

  for (const rb of effect.rollBonuses ?? []) {
    badges.push(formatRollBonusBadge(rb));
  }

  for (const dmg of effect.bonusDamageDice ?? []) {
    if (dmg.label) {
      badges.push(dmg.label);
    } else {
      const formula =
        dmg.formula === 'specialized_die' ? 'Dado Esp.' : dmg.formula;
      badges.push(
        dmg.damageType ? `+${formula} Dano ${dmg.damageType}` : `+${formula} Dano`
      );
    }
  }

  if (typeof effect.meleeReachBonus === 'number' && effect.meleeReachBonus > 0) {
    const mStr = String(effect.meleeReachBonus).replace('.', ',');
    badges.push(`+${mStr} m Alcance`);
  }

  if (effect.useSpellcastingAttrForWeapons) {
    badges.push('Armas usam Atrib. Conjuração');
  }

  if (
    typeof effect.abilityEpCostReduction === 'number' &&
    effect.abilityEpCostReduction > 0
  ) {
    badges.push(`-${effect.abilityEpCostReduction} PE Habilidades (mín. 1)`);
  }

  if (effect.displacementMultiplier && effect.displacementMultiplier !== 1) {
    badges.push(`Deslocamento ×${effect.displacementMultiplier}`);
  }

  if (typeof effect.minPhysicalProtection === 'number') {
    badges.push(`Prot. Físicas mín. ${effect.minPhysicalProtection}`);
  }

  for (const mov of effect.specialMovements ?? []) {
    const labels: Record<ActiveEffectSpecialMovement['kind'], string> = {
      escalada: 'Escalada',
      natacao: 'Natação',
      voo: 'Voo',
      escavar: 'Escavar',
    };
    badges.push(
      mov.matchTerrestrial
        ? `${labels[mov.kind]} = Desloc.`
        : `${labels[mov.kind]} ${mov.value ?? 0} m`
    );
  }

  for (const condId of effect.grantedConditionIds ?? []) {
    const cond = dataRegistry.getConditionById(condId);
    badges.push(`Condição: ${cond?.name ?? condId}`);
  }

  for (const condId of effect.removeConditionIds ?? []) {
    const cond = dataRegistry.getConditionById(condId);
    badges.push(`Remove: ${cond?.name ?? condId}`);
  }

  if (effect.healDiceFormula) {
    badges.push(`Cura: +${effect.healDiceFormula} PV`);
  }

  for (const extra of effect.extraBadges ?? []) {
    badges.push(extra);
  }

  return badges;
}

export function createSimpleCustomBonus(
  kind: string,
  value: number,
  extra?: { attribute?: AttributeKey; skillId?: SkillId; damageType?: DamageType }
): ActiveEffectBonus {
  switch (kind) {
    case 'Displacement':
      return { target: { type: 'Displacement' }, modifier: { type: 'Fixed', value } };
    case 'AllProtections':
      return { target: { type: 'AllProtections' }, modifier: { type: 'Fixed', value } };
    case 'PhysicalProtections':
      return {
        target: { type: 'PhysicalProtections' },
        modifier: { type: 'Fixed', value },
      };
    case 'MentalProtections':
      return {
        target: { type: 'MentalProtections' },
        modifier: { type: 'Fixed', value },
      };
    case 'Protection':
      return {
        target: { type: 'Protection', attribute: extra?.attribute ?? 'DES' },
        modifier: { type: 'Fixed', value },
      };
    case 'DamageReduction':
      return {
        target: { type: 'DamageReduction' },
        modifier: { type: 'Fixed', value },
      };
    case 'WeaponAttack':
      return {
        target: { type: 'WeaponAttack' },
        modifier: { type: 'Fixed', value },
      };
    case 'WeaponDamage':
      return {
        target: { type: 'WeaponDamage' },
        modifier: { type: 'Fixed', value },
      };
    case 'SpellAttack':
      return { target: { type: 'SpellAttack' }, modifier: { type: 'Fixed', value } };
    case 'Initiative':
      return { target: { type: 'Initiative' }, modifier: { type: 'Fixed', value } };
    case 'Attribute':
      return {
        target: { type: 'Attribute', attribute: extra?.attribute ?? 'FOR' },
        modifier: { type: 'Fixed', value },
      };
    case 'Skill':
      return {
        target: { type: 'Skill', skillId: extra?.skillId ?? 'preparo_fisico' },
        modifier: { type: 'Fixed', value },
      };
    case 'HP':
      return { target: { type: 'HP' }, modifier: { type: 'Fixed', value } };
    case 'EP':
      return { target: { type: 'EP' }, modifier: { type: 'Fixed', value } };
    case 'MaxVolume':
      return { target: { type: 'MaxVolume' }, modifier: { type: 'Fixed', value } };
    case 'DamageResistance':
      return {
        target: {
          type: 'DamageResistance',
          damageType: extra?.damageType ?? 'Ígneo',
        },
        modifier: { type: 'Fixed', value: 1 },
      };
    case 'DamageImmunity':
      return {
        target: {
          type: 'DamageImmunity',
          damageType: extra?.damageType ?? 'Ígneo',
        },
        modifier: { type: 'Fixed', value: 1 },
      };
    default:
      return { target: { type: 'Displacement' }, modifier: { type: 'Fixed', value } };
  }
}
