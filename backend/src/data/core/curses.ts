import type { CurseDefinition } from '@/types';
import { CURSE_REFERENCE_ART } from './referenceArt';

const RAW_CORE_CURSES: readonly CurseDefinition[] = [
  {
    id: 'aetherideo',
    name: 'Aetherídeo',
    packId: 'core',
    summary:
      'Exposto ao minério aetherium, seu corpo desenvolve cristais azulados instáveis: mais resistente fisicamente, porém volátil à magia.',
    curseDrawback:
      'Aetherídeo (Maldição): sempre que for alvo de um ATAQUE com o descritor MÁGICO, ele é realizado com vantagem.',
    traits: [
      {
        id: 'aetherideo-maldicao',
        name: 'Aetherídeo (Maldição)',
        execution: 'passiva',
        descriptors: ['AETHERÍDEO', 'MALDIÇÃO'],
        summary:
          'Você é suscetível à magia. Sempre que for alvo de um ATAQUE com o descritor MÁGICO, ele é realizado com vantagem.',
      },
      {
        id: 'aetherideo-resistir-praga',
        name: 'Resistir à Praga',
        execution: 'passiva',
        descriptors: ['AETHERÍDEO'],
        summary:
          'Você inicia sua jornada com +3 pontos de vida adicionais e recebe +1 ponto de vida adicional por nível.',
      },
      {
        id: 'aetherideo-combustivel-arcano',
        name: 'Combustível Arcano',
        execution: 'acao_bonus',
        epCost: 0,
        descriptors: ['AETHERÍDEO'],
        range: 'Pessoal',
        target: 'Você',
        duration: 'Instantânea',
        effect:
          'Você perde 1d4 PV (1d6 no 5º nível, 1d8 no 9º nível) e ganha a mesma quantidade de pontos de ênfase temporários.',
        special: 'Uma vez por descanso.',
        summary:
          'Converte 1d4/1d6/1d8 PV em pontos de ênfase temporários (1× por descanso).',
      },
    ],
    sheetBonuses: [
      {
        source: { type: 'curse', id: 'aetherideo', label: 'Resistir à Praga (Aetherídeo)' },
        target: { type: 'HP' },
        modifier: { type: 'Fixed', value: 3 },
      },
      {
        source: { type: 'curse', id: 'aetherideo', label: 'Resistir à Praga (Aetherídeo)' },
        target: { type: 'HP' },
        modifier: { type: 'PerLevel', valuePerLevel: 1 },
      },
    ],
    talents: [
      {
        id: 'aetherideo-manifestacao-arcana',
        name: 'Manifestação Arcana',
        sourceType: 'curse',
        sourceId: 'aetherideo',
        description:
          'Você aprende 1 truque mágico e 1 magia de camada superficial (+1 magia de camada superficial para cada outro talento de aetherídeo).',
        requirements: [[{ type: 'curse', curseId: 'aetherideo' }]],
      },
      {
        id: 'aetherideo-protuberancias-cristalizadas',
        name: 'Protuberâncias Cristalizadas',
        sourceType: 'curse',
        sourceId: 'aetherideo',
        description:
          'Seus ataques desarmados causam dano ENERGÉTICO e +1d4 de dano (+1d4 para cada outro talento de aetherídeo).',
        requirements: [[{ type: 'curse', curseId: 'aetherideo' }]],
      },
      {
        id: 'aetherideo-sinapses-naturais',
        name: 'Sinapses Naturais',
        sourceType: 'curse',
        sourceId: 'aetherideo',
        description:
          'Recebe a reação Propagador Arcano (1 PE, alcance 9 m): torna-se o novo ponto de origem de um truque ou magia de um aliado.',
        requirements: [[{ type: 'curse', curseId: 'aetherideo' }]],
      },
    ],
  },
  {
    id: 'gorgon',
    name: 'Górgon',
    packId: 'core',
    summary:
      'Marcado por uma Erínea protetora desde o nascimento, carrega serpentes nos cabelos, sangue imune a veneno e um olhar petrificante.',
    curseDrawback:
      'Górgon (Maldição): ao ser confrontado com sua própria imagem, fica Paralisado até o fim do próximo turno (criatura a 9 m pode usar ação bônus em DES vs CON).',
    traits: [
      {
        id: 'gorgon-maldicao',
        name: 'Górgon (Maldição)',
        execution: 'passiva',
        descriptors: ['GÓRGON', 'MALDIÇÃO'],
        summary:
          'Sempre que confrontado com sua própria imagem em cena, fica Paralisado até o fim do próximo turno.',
      },
      {
        id: 'gorgon-sangue-verde',
        name: 'Sangue Verde',
        execution: 'passiva',
        descriptors: ['GÓRGON'],
        summary:
          'Imune a dano VENENOSO. Se já for imune a veneno, recebe resistência a dano ÁCIDO.',
      },
      {
        id: 'gorgon-olhar-petrificante',
        name: 'Olhar Petrificante',
        execution: 'acao_bonus',
        epCost: 2,
        descriptors: ['GÓRGON', 'ATAQUE', 'MÁGICO'],
        range: '9 m (6 q)',
        target: 'Uma criatura',
        duration: 'Instantânea',
        attack: 'Mágico vs CON',
        hit: 'Alvo fica Desorientado até o fim do próximo turno.',
        special: 'Proficiente neste ataque. 1× por descanso longo.',
        summary: 'Ataque mágico vs CON que deixa o alvo Desorientado (Ampliar 20+: Paralisado).',
        modifications: [
          {
            costLabel: 'Ampliar 20+',
            kind: 'AMPLIAR',
            amplifyThreshold: 20,
            text: 'Pode escolher deixar o alvo Paralisado até o fim do próximo turno.',
          },
        ],
      },
    ],
    sheetBonuses: [
      {
        source: { type: 'curse', id: 'gorgon', label: 'Sangue Verde (Górgon)' },
        target: { type: 'DamageImmunity', damageType: 'Venenoso' },
        modifier: { type: 'Fixed', value: 1 },
      },
    ],
    talents: [
      {
        id: 'gorgon-envenenar-corpo-mente',
        name: 'Envenenar Corpo e Mente',
        sourceType: 'curse',
        sourceId: 'gorgon',
        description:
          'Aprende os truques Raio Elemental (Terra) e Corrente Psiônica; no 5º nível aplicam modificações de camada rasa.',
        requirements: [[{ type: 'curse', curseId: 'gorgon' }]],
      },
      {
        id: 'gorgon-ate-ultimo-suspiro',
        name: 'Até o Último Suspiro',
        sourceType: 'curse',
        sourceId: 'gorgon',
        description:
          'No começo do seu turno, se seus PV atuais forem iguais ou menores ao seu nível, recebe 1 ponto de catarse.',
        requirements: [[{ type: 'curse', curseId: 'gorgon' }]],
      },
      {
        id: 'gorgon-forca-cardumes',
        name: 'Força dos Cardumes',
        sourceType: 'curse',
        sourceId: 'gorgon',
        description:
          'Enquanto lutar em maior número, recebe +1 na Proteção de DES e +2 em testes de ATAQUE.',
        requirements: [[{ type: 'curse', curseId: 'gorgon' }]],
      },
    ],
  },
  {
    id: 'retornado',
    name: 'Retornado',
    packId: 'core',
    summary:
      'Morto-vivo esquelético reanimado no Refúgio de Ônix sem memória completa do passado, imune a veneno mas vulnerável a impacto.',
    curseDrawback:
      'Retornado (Maldição): desvantagem em testes de morte e vulnerabilidade a dano CONTUNDENTE.',
    traits: [
      {
        id: 'retornado-maldicao',
        name: 'Retornado (Maldição)',
        execution: 'passiva',
        descriptors: ['RETORNADO', 'MALDIÇÃO'],
        summary:
          'Desvantagem em testes de morte e vulnerabilidade a dano CONTUNDENTE.',
      },
      {
        id: 'retornado-natureza-esqueletica',
        name: 'Natureza Esquelética',
        execution: 'passiva',
        descriptors: ['RETORNADO'],
        summary:
          'Imune a dano VENENOSO e à condição Envenenado; não precisa comer ou beber; tipo muda para Morto-vivo.',
      },
      {
        id: 'retornado-forca-alem',
        name: 'Força do Além',
        execution: 'passiva',
        descriptors: ['RETORNADO'],
        summary:
          'Sempre que ganhar PV temporários, pode gastar 1 PE para dobrar a quantidade recebida.',
      },
    ],
    sheetBonuses: [
      {
        source: { type: 'curse', id: 'retornado', label: 'Natureza Esquelética (Retornado)' },
        target: { type: 'DamageImmunity', damageType: 'Venenoso' },
        modifier: { type: 'Fixed', value: 1 },
      },
      {
        source: { type: 'curse', id: 'retornado', label: 'Retornado (Maldição)' },
        target: { type: 'DamageVulnerability', damageType: 'Contundente' },
        modifier: { type: 'Fixed', value: 1 },
      },
    ],
    talents: [
      {
        id: 'retornado-calcificado',
        name: 'Calcificado',
        sourceType: 'curse',
        sourceId: 'retornado',
        description: 'Torna-se resistente a dano CORTANTE e PERFURANTE.',
        requirements: [[{ type: 'curse', curseId: 'retornado' }]],
        sheetBonuses: [
          {
            source: { type: 'talent', id: 'retornado-calcificado', label: 'Calcificado' },
            target: { type: 'DamageResistance', damageType: 'Cortante' },
            modifier: { type: 'Fixed', value: 1 },
          },
          {
            source: { type: 'talent', id: 'retornado-calcificado', label: 'Calcificado' },
            target: { type: 'DamageResistance', damageType: 'Perfurante' },
            modifier: { type: 'Fixed', value: 1 },
          },
        ],
      },
      {
        id: 'retornado-memorias-vida-passada',
        name: 'Memórias da Vida Passada',
        sourceType: 'curse',
        sourceId: 'retornado',
        description:
          'Ação Livre (2 PE, 1×/cena): torna-se proficiente em uma perícia, arma, armadura, escudo ou Proteção até o fim da cena.',
        requirements: [[{ type: 'curse', curseId: 'retornado' }]],
      },
      {
        id: 'retornado-pilha-ossos',
        name: 'Pilha de Ossos',
        sourceType: 'curse',
        sourceId: 'retornado',
        description:
          'Precisa de apenas 4h para Descanso Longo (acordado). Recebe a reação Virar uma Pilha de Ossos (2 PE, 1×/descanso).',
        requirements: [[{ type: 'curse', curseId: 'retornado' }]],
      },
    ],
  },
  {
    id: 'sombrio',
    name: 'Sombrio',
    packId: 'core',
    summary:
      'Nascido sob o pacto do vulcão Tief com A Sombra, carrega chifres e grilhões de alma em troca de visão no escuro e aura intimidadora.',
    curseDrawback:
      'Sombrio (Maldição): inicia a jornada com 2 falhas permanentes em testes de morte (pode romper 1 grilhão por nível).',
    traits: [
      {
        id: 'sombrio-maldicao',
        name: 'Sombrio (Maldição)',
        execution: 'passiva',
        descriptors: ['SOMBRIO', 'MALDIÇÃO'],
        summary:
          'Sua jornada inicia com 2 falhas em testes de morte (pode romper grilhão e apagar 1 falha até 1× por nível).',
      },
      {
        id: 'sombrio-visao-escuro',
        name: 'Visão no Escuro',
        execution: 'passiva',
        descriptors: ['SOMBRIO'],
        summary: 'Enxerga na escuridão completa como se fosse luz do dia.',
      },
      {
        id: 'sombrio-presenca-sombria',
        name: 'Presença Sombria',
        execution: 'passiva',
        descriptors: ['SOMBRIO'],
        summary:
          'Todos os ataques contra você na primeira rodada de um combate são feitos com desvantagem.',
      },
    ],
    talents: [
      {
        id: 'sombrio-cauda-funcional',
        name: 'Cauda Funcional',
        sourceType: 'curse',
        sourceId: 'sombrio',
        description:
          'Sua cauda realiza ações livres e pode empunhar um escudo leve ou uma arma LEVE (inclusive para ataque secundário).',
        requirements: [[{ type: 'curse', curseId: 'sombrio' }]],
      },
      {
        id: 'sombrio-contrato-sombras',
        name: 'Contrato das Sombras',
        sourceType: 'curse',
        sourceId: 'sombrio',
        description:
          'Ritual de 5 min (3 PE): outra criatura gasta 1 Ponto de Sombra para um objetivo e você recebe 2 Pontos de Sombra temporários para esse fim.',
        requirements: [[{ type: 'curse', curseId: 'sombrio' }]],
      },
      {
        id: 'sombrio-manto-mae-sombra',
        name: 'Manto da Mãe Sombra',
        sourceType: 'curse',
        sourceId: 'sombrio',
        description:
          'Quando uma criatura a até 18 m gasta um Ponto de Sombra, você fica Inspirado até o fim do próximo turno (vantagem em testes e +1d6 dano ESPECIAL).',
        requirements: [[{ type: 'curse', curseId: 'sombrio' }]],
      },
    ],
  },
] as const;

export const CORE_CURSES: readonly CurseDefinition[] = RAW_CORE_CURSES.map(
  (curse) => ({
    ...curse,
    referenceArt: CURSE_REFERENCE_ART[curse.id],
  })
);
