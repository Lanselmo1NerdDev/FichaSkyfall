import type {
  AbilityBlock,
  ActiveEffect,
  ActiveEffectBonus,
  ActiveEffectSourceKind,
  ActiveEffectSpecialMovement,
  AttributeKey,
  ClassId,
  CustomEffectTemplate,
  DamageType,
  SkillId,
  SkyfallSheet,
  SpellDefinition,
  StatModifierTarget,
  TalentDefinition,
} from '@/types';
import { dataRegistry } from './registry';
import { SKILLS_BY_ID } from './skills';

export interface ActiveEffectEnhancementRule {
  minLevel?: number;
  requiredClassLevel?: { classId: ClassId; minLevel: number };
  requiredPathId?: string;
  requiredAdvancedPathId?: string;
  requiredTalentId?: string;
  requiredHeritageId?: string;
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
  description?: string;
  duration?: string;
  instantOnly?: boolean;
  /** Se true, substitui os bônus base; se false (padrão), soma aos bônus base */
  replaceBonuses?: boolean;
  bonuses?: ActiveEffectBonus[];
  grantedConditionIds?: string[];
  displacementMultiplier?: number;
  minPhysicalProtection?: number;
  specialMovements?: ActiveEffectSpecialMovement[];
  tempHpGranted?: number;
  unlockRule?: ActiveEffectEnhancementRule;
}

export interface CatalogActiveEffectSpec {
  sourceId: string;
  sourceKind: ActiveEffectSourceKind;
  name: string;
  sourceLabel?: string;
  description: string;
  duration?: string;
  epCost: number;
  /** Se true, apenas gasta PE / aplica efeito instantâneo (PV/PE temp) sem permanecer em Efeitos Ativos */
  instantOnly?: boolean;
  /** Aplica penalidade arcana de armadura ao conjurar magia (camada superficial+) */
  isArcaneSpell?: boolean;
  bonuses: ActiveEffectBonus[];
  grantedConditionIds?: string[];
  displacementMultiplier?: number;
  minPhysicalProtection?: number;
  specialMovements?: ActiveEffectSpecialMovement[];
  tempHpGranted?: number;
  tempEpFromProficiency?: boolean;
  /** Rótulo da versão base quando houver opções de aumento */
  baseOptionLabel?: string;
  /** Opções de aumento/modificação liberáveis por nível, trilha avançada, talento ou limite de modificação */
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
 * Catálogo estruturado de modificações temporárias das habilidades, talentos e magias
 * oficiais do Livro Básico de Skyfall RPG 1.0.
 */
const CATALOG_EFFECTS_BY_ID: Record<string, Omit<CatalogActiveEffectSpec, 'sourceId' | 'sourceLabel'>> = {
  // === ANTECEDENTES ===
  'bg-sempre-em-fuga': {
    sourceKind: 'ability',
    name: 'Sempre em Fuga',
    description: 'No começo do turno, aumenta seu deslocamento em +3 m até o fim do turno.',
    duration: 'Até o fim do turno',
    epCost: 1,
    bonuses: [{ target: { type: 'Displacement' }, modifier: { type: 'Fixed', value: 3 } }],
  },
  'bg-mascaras': {
    sourceKind: 'ability',
    name: 'Esconder-se na Multidão',
    description: 'Fica Invisível enquanto estiver em meio a uma multidão.',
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
      { target: { type: 'DamageResistance', damageType: 'Necrótico' }, modifier: { type: 'Fixed', value: 1 } },
    ],
  },
  'bg-animar-plateia': {
    sourceKind: 'ability',
    name: 'Animar a Plateia',
    description: 'Performance ativa: criaturas em 9 m ficam Encantadas enquanto mantiver a apresentação.',
    duration: 'Enquanto mantiver',
    epCost: 1,
    bonuses: [],
  },
  'bg-eureka': {
    sourceKind: 'ability',
    name: 'Eureka',
    description: 'Vantagem em teste de INT ou SAB para pesquisar ou descobrir informações.',
    duration: 'Instantânea',
    epCost: 1,
    instantOnly: true,
    bonuses: [],
  },
  'bg-veterano-campo': {
    sourceKind: 'ability',
    name: 'Veterano de Campo',
    description: 'Vantagem em todos os testes durante a 1ª rodada de combate.',
    duration: '1ª rodada',
    epCost: 1,
    bonuses: [],
  },
  'bg-carteira-opathiana': {
    sourceKind: 'ability',
    name: 'Carteira Opathiana de Habilitação',
    description: 'Proficiência (ou Expert se já proficiente) na Aptidão de condução do veículo.',
    duration: 'Uma cena',
    epCost: 1,
    bonuses: [],
  },

  // === LEGADOS, HERANÇAS & TALENTOS DE LEGADO ===
  'anuro-bufonin-inflar': {
    sourceKind: 'ability',
    name: 'Inflar',
    description: 'Vantagem em CAR (Intimidação/Diplomacia) e +1,5 m de alcance nos ataques.',
    duration: 'Uma cena',
    epCost: 1,
    bonuses: [],
  },
  'anuro-ranin-soro': {
    sourceKind: 'ability',
    name: 'Produzir Soro',
    description: 'Cura condição Envenenado ou reduz doença em 1 nível. Com o talento Soro Restaurador, pode gastar +1 PE (repetível) para curar +1d6 PV.',
    duration: 'Instantânea',
    epCost: 1,
    instantOnly: true,
    bonuses: [],
    baseOptionLabel: 'Soro base (cura Envenenado ou reduz doença em 1 nível)',
    enhancements: [
      {
        id: 'soro-1d6',
        label: 'Soro Restaurador (+1d6 PV curados)',
        nameSuffix: '+1d6 PV',
        extraEpCost: 1,
        description: 'Cura Envenenado/doença e recupera +1d6 PV.',
        unlockRule: { requiredTalentId: 'anuro-soro-restaurador' },
      },
      {
        id: 'soro-2d6',
        label: 'Soro Restaurador (+2d6 PV curados)',
        nameSuffix: '+2d6 PV',
        extraEpCost: 2,
        description: 'Cura Envenenado/doença e recupera +2d6 PV.',
        unlockRule: { requiredTalentId: 'anuro-soro-restaurador' },
      },
      {
        id: 'soro-3d6',
        label: 'Soro Restaurador (+3d6 PV curados)',
        nameSuffix: '+3d6 PV',
        extraEpCost: 3,
        description: 'Cura Envenenado/doença e recupera +3d6 PV.',
        unlockRule: { requiredTalentId: 'anuro-soro-restaurador' },
      },
      {
        id: 'soro-4d6',
        label: 'Soro Restaurador (+4d6 PV curados)',
        nameSuffix: '+4d6 PV',
        extraEpCost: 4,
        description: 'Cura Envenenado/doença e recupera +4d6 PV.',
        unlockRule: { requiredTalentId: 'anuro-soro-restaurador' },
      },
    ],
  },
  'anuro-bolota-devastadora': {
    sourceKind: 'talent',
    name: 'Esfera Anuri da Destruição',
    description: 'Enquanto inflado, não provoca ataques de oportunidade e realiza ataque livre ao passar por inimigos.',
    duration: 'Até o fim do turno',
    epCost: 1,
    bonuses: [],
  },
  'anuro-derme-catalisadora': {
    sourceKind: 'talent',
    name: 'Derme Catalisadora de Elementos',
    description: 'Resistência ao elemento sofrido e +1d6 ESPECIAL no próximo ataque.',
    duration: 'Até o próximo ataque',
    epCost: 1,
    bonuses: [],
  },
  'draco-sangue-draconico': {
    sourceKind: 'ability',
    name: 'Sopro Dracônico',
    description: 'Sopro elemental em cone/área (2d6 do elemento da herança).',
    duration: 'Instantânea',
    epCost: 1,
    instantOnly: true,
    bonuses: [],
  },
  'elfe-voz-saal': {
    sourceKind: 'talent',
    name: 'Voz Encantadora de Sa’Al',
    description: 'Inspira aliado a 9 m para somar dados de catarse ao dano do próximo ataque.',
    duration: 'Uma cena',
    epCost: 1,
    bonuses: [],
  },
  'urodelo-regeneracao': {
    sourceKind: 'ability',
    name: 'Regeneração da Salamandra',
    description: 'Joga d6s iguais ao bônus de proficiência para recuperar PV ao ficar Machucado.',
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
    description: 'Ataque mágico vs CON que deixa o alvo Desorientado (Ampliar 20+: Paralisado).',
    duration: 'Instantânea',
    epCost: 2,
    instantOnly: true,
    bonuses: [],
  },
  'gorgon-forca-cardumes': {
    sourceKind: 'talent',
    name: 'Força dos Cardumes',
    description: 'Enquanto lutar em maior número, recebe +1 na Proteção de DES e +2 em testes de ATAQUE.',
    duration: 'Enquanto em maior número',
    epCost: 0,
    bonuses: [
      { target: { type: 'Protection', attribute: 'DES' }, modifier: { type: 'Fixed', value: 1 } },
      { target: { type: 'WeaponAttack' }, modifier: { type: 'Fixed', value: 2 } },
      { target: { type: 'SpellAttack' }, modifier: { type: 'Fixed', value: 2 } },
    ],
  },
  'retornado-memorias-vida-passada': {
    sourceKind: 'talent',
    name: 'Memórias da Vida Passada',
    description: 'Torna-se proficiente em uma perícia, arma, armadura, escudo ou Proteção até o fim da cena.',
    duration: 'Uma cena',
    epCost: 2,
    bonuses: [],
  },
  'retornado-pilha-ossos': {
    sourceKind: 'talent',
    name: 'Virar uma Pilha de Ossos',
    description: 'Desmonta o esqueleto para se defender até o próximo turno.',
    duration: 'Até o próximo turno',
    epCost: 2,
    bonuses: [],
  },
  'sombrio-manto-mae-sombra': {
    sourceKind: 'talent',
    name: 'Manto da Mãe Sombra',
    description: 'Fica Inspirado (vantagem em testes e +1d6 dano ESPECIAL) até o fim do próximo turno.',
    duration: 'Até o fim do próximo turno',
    epCost: 0,
    bonuses: [],
    grantedConditionIds: ['inspirado'],
  },

  // === CLASSES & SUB-ESCOLHAS ===
  'combatente-so-um-arranhao': {
    sourceKind: 'ability',
    name: 'Só um Arranhão',
    description: 'Gasta Dados de Vida no início do turno para recuperar PV e recupera a reação.',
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
  'esp-medidor-palavras': {
    sourceKind: 'ability',
    name: 'Medidor de Palavras',
    description: 'Inspira aliado a 18 m para somar seu dado de Ataque Especializado num teste.',
    duration: 'Instantânea',
    epCost: 1,
    instantOnly: true,
    bonuses: [],
  },
  'esp-rato-biblioteca': {
    sourceKind: 'ability',
    name: 'Rato de Biblioteca',
    description: 'Soma seu dado de Ataque Especializado em teste de INT.',
    duration: 'Instantânea',
    epCost: 1,
    instantOnly: true,
    bonuses: [],
  },
  'esp-sexto-sentido': {
    sourceKind: 'ability',
    name: 'Sexto Sentido',
    description: 'Soma seu dado de Ataque Especializado em teste de SAB.',
    duration: 'Instantânea',
    epCost: 1,
    instantOnly: true,
    bonuses: [],
  },
  'esp-unhas-dentes': {
    sourceKind: 'ability',
    name: 'Unhas e Dentes',
    description: 'Soma seu dado de Ataque Especializado à Redução de Dano contra o ataque.',
    duration: 'Instantânea',
    epCost: 1,
    instantOnly: true,
    bonuses: [],
  },
  'ocultista-convergencia-estelar': {
    sourceKind: 'ability',
    name: 'Vislumbre Arcano / Convergência Estelar',
    description: 'Recebe PE temporários iguais ao bônus de proficiência (dobro com Convergência Galáctica).',
    duration: 'Instantânea',
    epCost: 0,
    instantOnly: true,
    tempEpFromProficiency: true,
    bonuses: [],
  },
  'ocultista-cadencia-magica': {
    sourceKind: 'talent',
    name: 'Cadência Mágica de Combate',
    description: 'Usa atributo-chave de conjuração para ataque e dano de armas até o fim do turno.',
    duration: 'Até o fim do turno',
    epCost: 0,
    bonuses: [],
  },

  // === TRILHAS ===
  'magitecnico-init': {
    sourceKind: 'ability',
    name: 'O Poder da Magetécnica & Protótipos',
    description: 'Empodera objetos mundanos ou ativa protótipo magitec pela cena.',
    duration: 'Uma cena',
    epCost: 1,
    bonuses: [],
  },
  'malandro-init': {
    sourceKind: 'ability',
    name: 'Finta Maliciosa',
    description: 'Deixa o alvo Desprotegido (físico) contra seus ataques.',
    duration: 'Até o fim do turno',
    epCost: 1,
    bonuses: [],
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
    description: 'Transformação adaptativa ligada ao terreno escolhido pela cena. Com Trilha Avançada (Conexão Intrínseca), pode gastar +PE para receber +2 RD e/ou característica extra.',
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
        description: 'Transformação adaptativa ativa com +2 de Redução de Dano física pela cena.',
        bonuses: [{ target: { type: 'DamageReduction' }, modifier: { type: 'Fixed', value: 2 } }],
        unlockRule: { requiredAdvancedPathId: 'protetor-dos-ermos' },
      },
      {
        id: 'ermos-extra',
        label: 'Característica adicional de terreno (Conexão Intrínseca)',
        nameSuffix: 'Característica Extra',
        extraEpCost: 2,
        description: 'Transformação adaptativa ativa com uma característica adicional de terreno pela cena.',
        unlockRule: { requiredAdvancedPathId: 'protetor-dos-ermos' },
      },
      {
        id: 'ermos-rd-extra',
        label: '+2 de Redução de Dano física e Característica adicional',
        nameSuffix: '+2 RD e Extra',
        extraEpCost: 3,
        description: 'Transformação adaptativa completa: +2 de Redução de Dano física e característica extra pela cena.',
        bonuses: [{ target: { type: 'DamageReduction' }, modifier: { type: 'Fixed', value: 2 } }],
        unlockRule: { requiredAdvancedPathId: 'protetor-dos-ermos' },
      },
    ],
  },
  'ermos-adv': {
    sourceKind: 'ability',
    name: 'Conexão Intrínseca (+2 RD)',
    description: 'Modificação da Adaptabilidade Natural: recebe +2 de Redução de Dano física.',
    duration: 'Uma cena',
    epCost: 1,
    bonuses: [{ target: { type: 'DamageReduction' }, modifier: { type: 'Fixed', value: 2 } }],
  },
  'assassino-init': {
    sourceKind: 'ability',
    name: 'Golpe Tóxico',
    description: 'Imbui sua arma com toxinas em combate. Pode gastar +PE em modificações para aplicar incrementos tóxicos mais poderosos.',
    duration: 'Uma cena',
    epCost: 1,
    bonuses: [],
    baseOptionLabel: 'Toxina base (arma imbuída)',
    enhancements: [
      {
        id: 'assassino-doloroso',
        label: 'Incremento Doloroso (+1d6 de dano adicional)',
        nameSuffix: 'Doloroso +1d6',
        extraEpCost: 1,
        description: 'Arma imbuída com toxina Dolorosa: causa +1d6 de dano adicional.',
      },
      {
        id: 'assassino-veneno-verdadeiro',
        label: 'Injeção Venenosa (aplica veneno persistente)',
        nameSuffix: 'Injeção Venenosa',
        extraEpCost: 1,
        description: 'Arma imbuída com Injeção Venenosa: aplica veneno persistente no alvo.',
        unlockRule: { requiredTalentId: 'assassino-veneno-verdadeiro' },
      },
      {
        id: 'assassino-debilitante',
        label: 'Incremento Debilitante (deixa alvo Desprotegido)',
        nameSuffix: 'Debilitante',
        extraEpCost: 2,
        description: 'Arma imbuída com toxina Debilitante: deixa o alvo Desprotegido.',
      },
      {
        id: 'assassino-critico',
        label: 'Incremento Crítico / Enfraquecedor (Trilha Avançada)',
        nameSuffix: 'Avançado',
        extraEpCost: 3,
        description: 'Toxina avançada com incremento Crítico ou Enfraquecedor ativa na arma.',
        unlockRule: { requiredAdvancedPathId: 'assassino' },
      },
    ],
  },
  'comandante-init': {
    sourceKind: 'ability',
    name: 'Comandante de Campo',
    description: 'Concede movimento, ataque ou uso de item como reação a um aliado em 9 m. Talentos e Trilha Avançada liberam comandos aprimorados.',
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
        description: 'Comando aprimorado: concede bônus em testes de ataque ao aliado.',
        unlockRule: { requiredTalentId: 'comandante-aliados-combativos' },
      },
      {
        id: 'comandante-protegidos',
        label: 'Aliados Protegidos (aumenta Redução de Dano do aliado)',
        nameSuffix: 'Aliados Protegidos',
        extraEpCost: 2,
        description: 'Comando aprimorado: aumenta a Redução de Dano do aliado.',
        unlockRule: { requiredTalentId: 'comandante-aliados-protegidos' },
      },
      {
        id: 'comandante-uso-avancado',
        label: 'Uso Avançado / Movimento Total (General da Tática)',
        nameSuffix: 'Uso Avançado',
        extraEpCost: 2,
        description: 'Comando avançado de General da Tática (movimento total ou uso avançado).',
        unlockRule: { requiredAdvancedPathId: 'comandante' },
      },
      {
        id: 'comandante-ataque-avancado',
        label: 'Ataque Avançado (General da Tática)',
        nameSuffix: 'Ataque Avançado',
        extraEpCost: 3,
        description: 'Comando avançado de General da Tática: aliado realiza ataque avançado como reação.',
        unlockRule: { requiredAdvancedPathId: 'comandante' },
      },
    ],
  },
  'koi-init': {
    sourceKind: 'ability',
    name: 'Estado de Fluidez',
    description: 'Entra em Estado de Fluidez pela cena, habilitando suas Técnicas Secretas da Carpa. Com Trilha Avançada (Guarda Koi de Honra), pode gastar +1 PE para fortalecer defesa e ataque.',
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
        description: 'Estado de Fluidez aprimorado pela Guarda Koi de Honra: +1 em Proteções físicas e +1 em ataques com armas pela cena.',
        bonuses: [
          { target: { type: 'PhysicalProtections' }, modifier: { type: 'Fixed', value: 1 } },
          { target: { type: 'WeaponAttack' }, modifier: { type: 'Fixed', value: 1 } },
        ],
        unlockRule: { requiredAdvancedPathId: 'guerreiro-koi' },
      },
    ],
  },
  'mestre-armas-init': {
    sourceKind: 'ability',
    name: 'Ativações de Descritor',
    description: 'Ativa uma propriedade tática do descritor da sua arma. Com Maestria Bélica (Trilha Avançada), pode combinar ativações.',
    duration: 'Até o fim do turno',
    epCost: 1,
    bonuses: [{ target: { type: 'Displacement' }, modifier: { type: 'Fixed', value: 3 } }],
    baseOptionLabel: 'Arma Leve (+3 m de deslocamento até o fim do turno)',
    enhancements: [
      {
        id: 'mestre-armas-reducao',
        label: 'Cortante / Perfurante / Contundente (-2 Proteção no alvo)',
        nameSuffix: '-2 Proteção',
        extraEpCost: 0,
        replaceBonuses: true,
        bonuses: [],
        description: 'Ativação de descritor ativa: impõe -2 na Proteção do alvo.',
      },
      {
        id: 'mestre-armas-dano',
        label: 'Arma Pesada (+1 dado de dano) ou Versátil (+1d6)',
        nameSuffix: 'Dano Extra',
        extraEpCost: 0,
        instantOnly: true,
        replaceBonuses: true,
        bonuses: [],
        description: 'Ativação de descritor de impacto: +1 dado de dano (Pesada) ou +1d6 (Versátil).',
      },
      {
        id: 'mestre-armas-combinada',
        label: 'Maestria Bélica: Ativação Combinada (+3 m deslocamento e +1 Ataque)',
        nameSuffix: 'Combinada',
        extraEpCost: 1,
        replaceBonuses: true,
        bonuses: [
          { target: { type: 'Displacement' }, modifier: { type: 'Fixed', value: 3 } },
          { target: { type: 'WeaponAttack' }, modifier: { type: 'Fixed', value: 1 } },
        ],
        description: 'Maestria Bélica (Trilha Avançada): combina ativações de descritores (+3 m deslocamento e +1 em ataques com armas).',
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
        id: 'devoto-golpe',
        label: 'Aura Divina + Golpe Divino (+1d6 dano radiante/divino no acerto)',
        nameSuffix: 'Golpe Divino',
        extraEpCost: 1,
        description: 'Aura Divina de 3 m ativa com Golpe Divino (+1d6 dano radiante/divino).',
        unlockRule: { requiredTalentId: 'devoto-golpe-divino' },
      },
    ],
  },
  'elementalista-init': {
    sourceKind: 'ability',
    name: 'Afinidade Elemental',
    description: 'Canalização elemental ativa pela cena (aura 3 m / empoderamento elemental).',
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
        description: 'Afinidade Elemental em Frenesi: +1d6 de dano elemental e aplica Marcado +1.',
        unlockRule: { requiredTalentId: 'elementalista-frenesi' },
      },
      {
        id: 'elementalista-mestre-opt',
        label: 'Mestre do Elemento (arma/manobra elemental invocada)',
        nameSuffix: 'Mestre do Elemento',
        extraEpCost: 1,
        description: 'Afinidade Elemental avançada com arma ou manobra elemental invocada pela cena.',
        unlockRule: { requiredAdvancedPathId: 'elementalista' },
      },
    ],
  },
  'herdeiro-init': {
    sourceKind: 'ability',
    name: 'Empoderamento de Linhagem',
    description: 'Empodera seus ataques e habilidades com seu atributo-chave de linhagem.',
    duration: 'Uma cena',
    epCost: 1,
    bonuses: [],
  },
  'necromante-init': {
    sourceKind: 'ability',
    name: 'Exército de Ossos & Comandar Corpos',
    description: 'Reanimado de ossos invocado e sob seu comando.',
    duration: 'Uma cena',
    epCost: 1,
    bonuses: [],
  },

  // === MAGIAS COM EFEITOS TEMPORÁRIOS ===
  'escudo-arcano': {
    sourceKind: 'spell',
    name: 'Escudo Arcano',
    description: 'Um escudo de energia se materializa: +2 em todas as Proteções até o final do turno.',
    duration: 'Até o final do turno',
    epCost: 1,
    isArcaneSpell: true,
    bonuses: [{ target: { type: 'AllProtections' }, modifier: { type: 'Fixed', value: 2 } }],
  },
  'pele-casca': {
    sourceKind: 'spell',
    name: 'Pele-Casca',
    description: 'As Proteções físicas (FOR, DES, CON) não podem ser menores do que 16.',
    duration: 'Cena (concentração)',
    epCost: 2,
    isArcaneSpell: true,
    bonuses: [],
    minPhysicalProtection: 16,
  },
  'velocidade-de-enoch': {
    sourceKind: 'spell',
    name: 'Velocidade de Enoch',
    description: 'Deslocamento dobrado, +2 em Proteções físicas e uma ação bônus adicional por turno. Com +2 PE, concede uma ação padrão adicional em vez de ação bônus.',
    duration: 'Uma cena',
    epCost: 3,
    isArcaneSpell: true,
    bonuses: [{ target: { type: 'PhysicalProtections' }, modifier: { type: 'Fixed', value: 2 } }],
    displacementMultiplier: 2,
    baseOptionLabel: 'Deslocamento ×2, +2 Proteções físicas e +1 Ação Bônus por turno',
    enhancements: [
      {
        id: 'enoch-acao-padrao',
        label: 'Deslocamento ×2, +2 Proteções físicas e +1 Ação Padrão adicional (+2 PE)',
        nameSuffix: 'Ação Padrão',
        extraEpCost: 2,
        description: 'Deslocamento dobrado, +2 em Proteções físicas e recebe uma Ação Padrão adicional em cada turno.',
      },
    ],
  },
  'aspecto-aracnoide': {
    sourceKind: 'spell',
    name: 'Aspecto Aracnoide',
    description: 'Recebe deslocamento de escalada igual ao deslocamento terrestre e habilidades de teia.',
    duration: 'Uma cena',
    epCost: 3,
    isArcaneSpell: true,
    bonuses: [],
    specialMovements: [{ kind: 'escalada', matchTerrestrial: true }],
  },
  'invisibilidade-da-testemunha': {
    sourceKind: 'spell',
    name: 'Invisibilidade da Testemunha',
    description: 'Fica Invisível pela cena (encerra ao atacar ou conjurar). Pode gastar +PE para afetar mais criaturas ou remover a restrição de ataque.',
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
        description: 'Invisível pela cena afetando uma criatura adicional (encerra ao atacar ou conjurar).',
      },
      {
        id: 'invis-superior',
        label: 'Invisibilidade Superior — não encerra ao atacar ou conjurar (+3 PE)',
        nameSuffix: 'Superior',
        extraEpCost: 3,
        description: 'Fica Invisível pela cena inteira sem encerrar ao realizar ataques ou conjurar magias.',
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
    description: 'Enquanto o Seraph estiver adjacente, você fica Protegido (físico).',
    duration: 'Uma cena',
    epCost: 2,
    isArcaneSpell: true,
    bonuses: [],
    grantedConditionIds: ['protegido'],
  },
  'inspiracao-heroica': {
    sourceKind: 'spell',
    name: 'Inspiração Heroica',
    description: 'Fica Inspirado: pode somar 1d4 em um teste ou em uma Proteção contra um ataque. Com +2 PE, o dado aumenta para 1d6.',
    duration: 'Uma cena',
    epCost: 2,
    isArcaneSpell: true,
    bonuses: [],
    grantedConditionIds: ['inspirado'],
    baseOptionLabel: 'Inspirado (dado 1d4 para teste ou Proteção)',
    enhancements: [
      {
        id: 'inspiracao-1d6',
        label: 'Inspirado Aprimorado (dado 1d6 para teste ou Proteção) (+2 PE)',
        nameSuffix: '1d6',
        extraEpCost: 2,
        description: 'Fica Inspirado: pode somar 1d6 em um teste de atributo, morte ou em uma Proteção atacada.',
      },
    ],
  },
  'drenar-fortitude': {
    sourceKind: 'spell',
    name: 'Drenar Fortitude',
    description: 'Concede 5 pontos de vida temporários (1× por descanso por criatura).',
    duration: 'Instantânea',
    epCost: 0,
    instantOnly: true,
    tempHpGranted: 5,
    bonuses: [],
  },
  escuridao: {
    sourceKind: 'spell',
    name: 'Escuridão',
    description: 'Recebe vantagem em testes de DES relacionados à Furtividade pela duração da magia.',
    duration: 'Uma cena',
    epCost: 1,
    isArcaneSpell: true,
    bonuses: [],
  },
  'reflexos-de-thyesba': {
    sourceKind: 'spell',
    name: 'Reflexos de Thyesba',
    description: 'Os próximos 2 ataques contra você são realizados com desvantagem. Pode gastar +2 PE (repetível) para aumentar a quantidade de ataques.',
    duration: 'Uma cena',
    epCost: 2,
    isArcaneSpell: true,
    bonuses: [],
    baseOptionLabel: 'Próximos 2 ataques contra você têm desvantagem',
    enhancements: [
      {
        id: 'reflexos-3',
        label: 'Próximos 3 ataques contra você têm desvantagem (+2 PE)',
        nameSuffix: '3 ataques',
        extraEpCost: 2,
        description: 'Os próximos 3 ataques contra você são realizados com desvantagem.',
      },
      {
        id: 'reflexos-4',
        label: 'Próximos 4 ataques contra você têm desvantagem (+4 PE)',
        nameSuffix: '4 ataques',
        extraEpCost: 4,
        description: 'Os próximos 4 ataques contra você são realizados com desvantagem.',
      },
    ],
  },
  'arma-elemental': {
    sourceKind: 'spell',
    name: 'Arma Elemental',
    description: 'Arma recebe descritores MÁGICO e ELEMENTAL e causa +1d4 de dano elemental. Com +2 PE, o dano adicional muda para +1d6.',
    duration: 'Cena (concentração)',
    epCost: 2,
    isArcaneSpell: true,
    bonuses: [],
    baseOptionLabel: 'Arma MÁGICO/ELEMENTAL (+1d4 de dano elemental)',
    enhancements: [
      {
        id: 'arma-elemental-1d6',
        label: 'Arma MÁGICO/ELEMENTAL (+1d6 de dano elemental) (+2 PE)',
        nameSuffix: '+1d6',
        extraEpCost: 2,
        description: 'Arma recebe descritores MÁGICO e ELEMENTAL e causa +1d6 de dano elemental adicional.',
      },
    ],
  },
  'silencio-sepulcral': {
    sourceKind: 'spell',
    name: 'Silêncio Sepulcral',
    description: 'Zona de silêncio absoluto impedindo comunicação, descritor VOZ e componentes verbais. Com +1 PE, concede Imunidade a dano Sônico/Trovejante na área.',
    duration: 'Uma cena (concentração)',
    epCost: 2,
    isArcaneSpell: true,
    bonuses: [],
    baseOptionLabel: 'Zona de silêncio absoluto (sem VOZ / componentes verbais)',
    enhancements: [
      {
        id: 'silencio-imune-sonico',
        label: 'Zona de silêncio + Imunidade a dano Sônico (+1 PE)',
        nameSuffix: 'Imune Sônico',
        extraEpCost: 1,
        description: 'Zona de silêncio absoluto e imunidade a dano Sônico/Trovejante.',
        bonuses: [
          { target: { type: 'DamageImmunity', damageType: 'Sônico' }, modifier: { type: 'Fixed', value: 1 } },
        ],
      },
    ],
  },
  'armamento-espectral': {
    sourceKind: 'spell',
    name: 'Armamento Espectral',
    description: 'Cria uma arma espectral flutuante (ação bônus para Golpe Espectral). Com +1 PE, não exige concentração.',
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
        description: 'Cria uma arma espectral flutuante pela cena sem exigir concentração.',
      },
    ],
  },
  orientacao: {
    sourceKind: 'spell',
    name: 'Orientação',
    description: 'Pode jogar 1d4 e somar a um teste de atributo antes do fim da cena.',
    duration: 'Uma cena',
    epCost: 0,
    bonuses: [],
  },
  'resistencia-de-ruedim': {
    sourceKind: 'spell',
    name: 'Resistência de Ruedim',
    description: 'Pode jogar 1d4 e subtrair de um ataque sofrido antes do fim da cena.',
    duration: 'Uma cena',
    epCost: 0,
    bonuses: [],
  },
  'sorriso-de-sa-al': {
    sourceKind: 'spell',
    name: 'Sorriso de Sa’Al',
    description: 'Recebe vantagem no próximo teste de CAR.',
    duration: 'Uma cena',
    epCost: 0,
    bonuses: [],
  },
  compreensao: {
    sourceKind: 'spell',
    name: 'Compreensão',
    description: 'Entende qualquer idioma escrito/falado e tem vantagem em INT para interpretar informações.',
    duration: 'Uma cena',
    epCost: 1,
    isArcaneSpell: true,
    bonuses: [],
  },
  'forca-anuro': {
    sourceKind: 'spell',
    name: 'Força Anuro',
    description: 'Salta o triplo da distância normal pela cena.',
    duration: 'Uma cena',
    epCost: 1,
    isArcaneSpell: true,
    bonuses: [],
  },
  'detectar-magia': {
    sourceKind: 'spell',
    name: 'Detectar Magia',
    description: 'Vê auras mágicas a até 9 m como ação bônus.',
    duration: 'Cena (concentração)',
    epCost: 2,
    isArcaneSpell: true,
    bonuses: [],
  },
  'pele-de-urodelo': {
    sourceKind: 'spell',
    name: 'Pele de Urodelo',
    description: 'Pele protegida por pintinhas mágicas que ampliam resistência contra dano elemental.',
    duration: 'Uma cena',
    epCost: 4,
    isArcaneSpell: true,
    bonuses: [],
  },
  'asas-douradas-de-seraph': {
    sourceKind: 'spell',
    name: 'Asas Douradas de Seraph',
    description: 'Ilumina esfera de 9 m e libera a habilidade Arrancar Penas.',
    duration: 'Cena (concentração)',
    epCost: 3,
    isArcaneSpell: true,
    bonuses: [],
  },
  'mapeamento-de-brunmul': {
    sourceKind: 'spell',
    name: 'Mapeamento de Brunmul',
    description: '+10 em testes realizados em Cenas de Exploração na região mapeada.',
    duration: 'Uma cena',
    epCost: 3,
    isArcaneSpell: true,
    bonuses: [],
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
  'orientacao',
  'resistencia-de-ruedim',
  'forca-anuro',
  'pele-de-urodelo',
  'drenar-fortitude',
];

export function getCatalogActiveEffectSpec(
  id: string
): CatalogActiveEffectSpec | undefined {
  const entry = CATALOG_EFFECTS_BY_ID[id];
  if (!entry) return undefined;
  return { sourceId: id, ...entry };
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
    };
  }

  if (talent.ability) {
    return buildEffectSpecFromAbility(talent.ability, `Talento (${talent.sourceType})`);
  }

  // Detecta talentos com custo explícito em PE na descrição (ex: "+1 PE", "2 PE")
  const peMatch = talent.description.match(/\+?(\d+)\s*PE\b/i);
  if (peMatch?.[1]) {
    const epCost = Number.parseInt(peMatch[1], 10);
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
  const baseBadges = summarizeActiveEffectBadges({ bonuses: tpl.bonuses });
  return {
    sourceId: tpl.id,
    sourceKind: 'custom',
    sourceLabel: 'Meu Efeito',
    name: tpl.name,
    description: tpl.description ?? '',
    duration: tpl.duration,
    epCost: tpl.epCost ?? 0,
    bonuses: tpl.bonuses,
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
      unlockRule: { respectModLimit: true },
    })),
  };
}

/**
 * Verifica se o personagem tem acesso a um aumento/modificação de habilidade:
 * respeita limite de modificações (`maxModificationEp`), nível, nível de classe,
 * Trilha base, Trilha Avançada, Talento e Herança.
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

  return true;
}

function mergeEnhancementIntoSpec(
  baseSpec: CatalogActiveEffectSpec,
  enh: ActiveEffectEnhancement
): CatalogActiveEffectSpec {
  const mergedBonuses = enh.replaceBonuses
    ? (enh.bonuses ?? [])
    : [...baseSpec.bonuses, ...(enh.bonuses ?? [])];

  const mergedConditions = Array.from(
    new Set([
      ...(baseSpec.grantedConditionIds ?? []),
      ...(enh.grantedConditionIds ?? []),
    ])
  );

  const mergedSpecialMovements = [
    ...(baseSpec.specialMovements ?? []),
    ...(enh.specialMovements ?? []),
  ];

  return {
    ...baseSpec,
    name: enh.nameSuffix ? `${baseSpec.name} (${enh.nameSuffix})` : baseSpec.name,
    description: enh.description ?? baseSpec.description,
    duration: enh.duration ?? baseSpec.duration,
    epCost: Math.max(0, baseSpec.epCost + enh.extraEpCost),
    instantOnly: enh.instantOnly ?? baseSpec.instantOnly,
    bonuses: mergedBonuses,
    grantedConditionIds: mergedConditions.length > 0 ? mergedConditions : undefined,
    displacementMultiplier:
      enh.displacementMultiplier ?? baseSpec.displacementMultiplier,
    minPhysicalProtection:
      enh.minPhysicalProtection ?? baseSpec.minPhysicalProtection,
    specialMovements:
      mergedSpecialMovements.length > 0 ? mergedSpecialMovements : undefined,
    tempHpGranted: enh.tempHpGranted ?? baseSpec.tempHpGranted,
    enhancements: undefined,
  };
}

/**
 * Resolve todas as opções de ativação às quais o personagem tem acesso
 * (opção base + aumentos desbloqueados). Se retornar 2+ opções, a UI deve
 * exibir o modal de seleção antes de gastar PE e ativar o efeito.
 */
export function resolveActivationOptions(
  sheet: SkyfallSheet,
  spec: CatalogActiveEffectSpec,
  options: { spendEp?: boolean } = {}
): ResolvedActivationOption[] {
  const shouldSpendEp = options.spendEp !== false;
  const availableEp = getAvailableEp(sheet);

  const baseBadges = summarizeActiveEffectBadges(spec);
  const baseLabel =
    spec.baseOptionLabel ??
    (baseBadges.length > 0 ? baseBadges.join(', ') : `${spec.name} (efeito base)`);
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
    const totalCost = shouldSpendEp
      ? computeEffectiveActivationCost(sheet, mergedSpec)
      : 0;
    result.push({
      id: enh.id,
      label: enh.label,
      isBase: false,
      extraEpCost: enh.extraEpCost,
      totalCost,
      canAfford: !shouldSpendEp || totalCost <= availableEp,
      resolvedSpec: mergedSpec,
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
 * Coleta todas as habilidades do personagem (incluindo classes e sub-escolhas)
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

  for (const t of legacy?.traits ?? []) {
    list.push({ source: `Legado (${legacy?.name})`, item: t });
  }
  for (const t of heritage?.traits ?? []) {
    list.push({ source: `Herança (${heritage?.name})`, item: t });
  }
  for (const t of curse?.traits ?? []) {
    list.push({ source: `Maldição (${curse?.name})`, item: t });
  }
  if (background) {
    list.push({ source: `Antecedente (${background.name})`, item: background.feature });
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

export function computeEffectiveActivationCost(
  sheet: SkyfallSheet,
  spec: Pick<CatalogActiveEffectSpec, 'epCost' | 'isArcaneSpell'>,
  includeArmorPenalty = true
): number {
  const base = Math.max(0, spec.epCost);
  const armorPenalty =
    includeArmorPenalty && spec.isArcaneSpell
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

/**
 * Ativa uma habilidade/magia/efeito na ficha:
 * 1. Verifica e consome PE automaticamente (tempEp primeiro, depois currentEp), caso `spendEp !== false`.
 * 2. Aplica PV/PE temporários instantâneos quando aplicável (sem acumular, mantendo o maior — p. 22).
 * 3. Registra o efeito em `session.activeEffects` (exceto quando `instantOnly` é verdadeiro).
 */
export function activateEffectOnSheet(
  sheet: SkyfallSheet,
  spec: CatalogActiveEffectSpec,
  options: { spendEp?: boolean; includeArmorPenalty?: boolean } = {}
): ActivateEffectResult {
  const shouldSpendEp = options.spendEp !== false;
  const totalCost = shouldSpendEp
    ? computeEffectiveActivationCost(sheet, spec, options.includeArmorPenalty !== false)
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

  let nextSession = shouldSpendEp
    ? spendEpFromSession(sheet.session, totalCost)
    : { ...sheet.session };

  const instantNotes: string[] = [];

  if (typeof spec.tempHpGranted === 'number' && spec.tempHpGranted > 0) {
    nextSession = {
      ...nextSession,
      tempHp: Math.max(nextSession.tempHp, spec.tempHpGranted),
    };
    instantNotes.push(`+${spec.tempHpGranted} PV temp`);
  }

  if (spec.tempEpFromProficiency) {
    const mult = sheet.talentIds.includes('ocultista-convergencia-galactica') ? 2 : 1;
    const gained = sheet.computed.proficiencyBonus * mult;
    nextSession = {
      ...nextSession,
      tempEp: Math.max(nextSession.tempEp, gained),
    };
    instantNotes.push(`+${gained} PE temp`);
  }

  if (spec.instantOnly) {
    return {
      ok: true,
      sheet: {
        ...sheet,
        session: nextSession,
      },
      epSpent: totalCost,
      instantSummary: instantNotes.length > 0 ? instantNotes.join(' · ') : undefined,
    };
  }

  const currentEffects = nextSession.activeEffects ?? [];
  const filtered = currentEffects.filter((e) => e.sourceId !== spec.sourceId);

  const addedEffect: ActiveEffect = {
    id: crypto.randomUUID(),
    sourceId: spec.sourceId,
    sourceKind: spec.sourceKind,
    name: spec.name,
    description: spec.description,
    duration: spec.duration,
    epCostPaid: totalCost,
    bonuses: spec.bonuses.map((b) => ({
      target: { ...b.target },
      modifier: { ...b.modifier },
    })),
    grantedConditionIds: spec.grantedConditionIds ? [...spec.grantedConditionIds] : undefined,
    displacementMultiplier: spec.displacementMultiplier,
    minPhysicalProtection: spec.minPhysicalProtection,
    specialMovements: spec.specialMovements
      ? spec.specialMovements.map((m) => ({ ...m }))
      : undefined,
    activatedAt: new Date().toISOString(),
  };

  return {
    ok: true,
    sheet: {
      ...sheet,
      session: {
        ...nextSession,
        activeEffects: [...filtered, addedEffect],
      },
    },
    epSpent: totalCost,
    addedEffect,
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
    | 'displacementMultiplier'
    | 'minPhysicalProtection'
    | 'specialMovements'
    | 'grantedConditionIds'
  >
): string[] {
  const badges: string[] = [];

  for (const bonus of effect.bonuses) {
    badges.push(formatActiveEffectBonus(bonus));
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
      return { target: { type: 'PhysicalProtections' }, modifier: { type: 'Fixed', value } };
    case 'MentalProtections':
      return { target: { type: 'MentalProtections' }, modifier: { type: 'Fixed', value } };
    case 'Protection':
      return {
        target: { type: 'Protection', attribute: extra?.attribute ?? 'DES' },
        modifier: { type: 'Fixed', value },
      };
    case 'DamageReduction':
      return { target: { type: 'DamageReduction' }, modifier: { type: 'Fixed', value } };
    case 'WeaponAttack':
      return { target: { type: 'WeaponAttack' }, modifier: { type: 'Fixed', value } };
    case 'WeaponDamage':
      return { target: { type: 'WeaponDamage' }, modifier: { type: 'Fixed', value } };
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
        target: { type: 'DamageResistance', damageType: extra?.damageType ?? 'Ígneo' },
        modifier: { type: 'Fixed', value: 1 },
      };
    case 'DamageImmunity':
      return {
        target: { type: 'DamageImmunity', damageType: extra?.damageType ?? 'Ígneo' },
        modifier: { type: 'Fixed', value: 1 },
      };
    default:
      return { target: { type: 'Displacement' }, modifier: { type: 'Fixed', value } };
  }
}
