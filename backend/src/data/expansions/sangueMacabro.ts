import type {
  EquipmentItemDefinition,
  LegacyDefinition,
  SpecialMaterialDefinition,
  UniverseLoreDefinition,
} from '@/types';

export const SANGUE_MACABRO_LORE: UniverseLoreDefinition = {
  id: 'universo-sangue-macabro',
  code: '37:34',
  name: 'Sinfonia do Sangue Macabro',
  packId: 'sangue-macabro',
  tagline: 'Tudo mudou com a chegada da Terceira Grande Queda.',
  paragraphs: [
    'O universo gerado após A Terceira Grande Queda foi numerado 37:34 (a trigésima quarta variação do sétimo universo criado com a Terceira Queda). Nesse universo, Petalins e Herculens uniram-se aos legados que vivem em Opath. O Sangue Macabro, seita secreta e perigosa que buscava invocar o Senhor do Sangue Macabro, continua com seus planos escusos, e muita coisa mudou desde que Vallen assumiu o poder na Corte do Inverno por 10 anéis, mudando para sempre a cara do continente de Opath.',
    'Uma corajosa guilda de aventureiros, conhecida apenas como A Guilda, enfrentou as ameaças do continente, dando um fim ao poder de Vallen e aos planos do Senhor do Sangue Macabro.',
    'Ainda assim, o continente de Opath está longe de estar seguro. Um conflito armado está prestes a estourar entre o Reino de Blurgh’ta e o Arquipélago de Huma, o que colocará todo o mar oeste em perigo. Como se isso não fosse o bastante, o vácuo de poder deixado por Vallen mostra-se um grande problema para toda a região leste e tudo parece ruir quando sussurros distantes anunciam a chegada de um novo Senhor do Sangue Macabro.',
  ],
  highlights: [
    '2 novos Legados jogáveis: Herculens e Petalins',
    'Novo Material Especial: Sangue Bruto',
    '15 Equipamentos Lendários empunhados pelos heróis da saga do Sangue Macabro',
    'Mapa continental pós-Terceira Grande Queda + sub-mapa hexagonal da Terceira Grande Queda',
  ],
};

export const SANGUE_MACABRO_SPECIAL_MATERIALS: readonly SpecialMaterialDefinition[] = [
  {
    id: 'sangue-bruto',
    name: 'Sangue Bruto',
    packId: 'sangue-macabro',
    summary:
      'A energia vital do Senhor do Sangue Macabro transformada em matéria-prima para fabricação de armas, armaduras e escudos. Após sua morte, diversos equipamentos com esse material foram encontrados por Opath.',
    weaponEffect:
      'Enquanto estiver Machucado, armas de Sangue Bruto causam dano adicional igual ao seu dado de vida mais alto.',
    armorShieldEffect:
      'Enquanto estiver Machucado, armaduras e escudos de Sangue Bruto ignoram acertos críticos.',
  },
];

export const SANGUE_MACABRO_LEGACIES: readonly LegacyDefinition[] = [
  {
    id: 'herculen',
    name: 'Herculen',
    packId: 'sangue-macabro',
    summary:
      'Besouros humanoides feitos de uma liga metálica misteriosa, oriundos do Assolado Infértil no coração da Terceira Grande Queda. Resistentes e intrépidos, lutam contra a falta de propósito.',
    ageText: 'Tornam-se adultos com 4 anéis e vivem em torno de 30 anéis.',
    size: 'Médio',
    displacement: 9,
    referenceArt: [
      {
        src: '/images/legacies/herculen-1.webp',
        alt: 'Ilustração oficial de Herculen (Dona Joana)',
        caption: 'Ninguém duvida do poder da Dona Joana — Herculen',
        wizardOrder: 1,
        encyclopediaOrder: 4,
      },
      {
        src: '/images/legacies/herculen-3.webp',
        alt: 'Estudo de frente e verso da carapaça metálica de Herculen',
        caption: 'Herculen — Estudo de carapaça metálica',
        wizardOrder: 2,
        encyclopediaOrder: 3,
      },
      {
        src: '/images/legacies/herculen-myxo.webp',
        alt: 'Ilustração de Herculen alado em voo (Herança Myxo)',
        caption: 'Herculen — Variação alada (Myxo)',
        contexts: ['encyclopedia'],
        encyclopediaOrder: 1,
      },
      {
        src: '/images/legacies/herculen-2.webp',
        alt: 'Retrato detalhado de Herculen com grande chifre metálico',
        caption: 'Herculen — Retrato detalhado (Polyph)',
        contexts: ['encyclopedia'],
        encyclopediaOrder: 2,
      },
      {
        src: '/images/curses/sombrio-herculen.webp',
        alt: 'Ilustração de Herculen afetado pela maldição Sombrio',
        caption: 'Herculen — Sombrio',
        curseId: 'sombrio',
        contexts: ['wizard'],
        wizardOrder: 0,
        onlyWhenMatched: true,
      },
    ],
    melancholy: {
      name: 'O Medo Daquilo que Está Ausente',
      quote:
        '“De todas as coisas que existem, você teme aquilo que não pode ser visto, tocado ou sentido. Você teme aquilo que se faz ausente.”',
      description:
        'Herculens têm medo da ausência — seja da luz, do ar ou de algo de grande valor pessoal que simplesmente não se faz presente.',
    },
    traits: [
      {
        id: 'herculen-carapaca-metalica',
        name: 'Carapaça Metálica',
        execution: 'passiva',
        descriptors: ['HERCULEN'],
        summary:
          'Você aumenta sua redução de dano (RD) em +2. Além disso, ignora penalidades para conjurar magias enquanto veste armadura.',
      },
    ],
    sheetBonuses: [
      {
        source: {
          type: 'legacy',
          id: 'herculen-carapaca-metalica',
          label: 'Carapaça Metálica (Herculen)',
        },
        target: { type: 'DamageReduction' },
        modifier: { type: 'Fixed', value: 2 },
      },
    ],
    heritages: [
      {
        id: 'herculen-polyph',
        legacyId: 'herculen',
        packId: 'sangue-macabro',
        name: 'Herança Polyph',
        description:
          'Possuem grandes chifres metálicos usados como armas naturais (1d8, LEVE, LETAL) e canalizam sua resiliência física para igualar uma Proteção mental a uma física.',
        traits: [
          {
            id: 'herculen-chifres-metalicos',
            name: 'Chifres Metálicos',
            execution: 'passiva',
            descriptors: ['HERCULEN', 'ARMA', 'LEVE', 'LETAL'],
            summary:
              'Arma natural com descritores ARMA, LEVE e LETAL. Escolha entre CONTUNDENTE, PERFURANTE e CORTANTE; causa 1d8 de dano do tipo escolhido.',
          },
          {
            id: 'herculen-forca-vontade-maior',
            name: 'Força de Vontade Maior',
            execution: 'passiva',
            descriptors: ['HERCULEN'],
            summary:
              'Escolha um atributo físico e um atributo mental. A Proteção do atributo mental escolhido será sempre igual à Proteção do atributo físico escolhido.',
          },
        ],
      },
      {
        id: 'herculen-myxo',
        legacyId: 'herculen',
        packId: 'sangue-macabro',
        name: 'Herança Myxo',
        description:
          'Adaptados a qualquer ambiente extremo: não precisam respirar, comer ou beber, têm resistência a dano ESPECIAL e possuem asas metálicas para voos curtos.',
        traits: [
          {
            id: 'herculen-propulsao-alada',
            name: 'Propulsão Alada',
            execution: 'acao_bonus',
            epCost: 1,
            descriptors: ['HERCULEN', 'MOVIMENTO'],
            range: 'Pessoal',
            target: 'Você',
            duration: 'Até o final do turno',
            summary:
              'Recebe velocidade de voo igual ao seu deslocamento até o final do turno. Se interromper o deslocamento para realizar uma ação ou ação bônus, ou terminar o turno fora do chão, fica Caído.',
          },
          {
            id: 'herculen-adaptado-limite',
            name: 'Adaptado ao Limite',
            execution: 'passiva',
            descriptors: ['HERCULEN'],
            summary:
              'Você não precisa respirar, beber água ou comer. Além disso, possui resistência contra dano do tipo ESPECIAL.',
          },
        ],
        sheetBonuses: [
          {
            source: {
              type: 'heritage',
              id: 'herculen-myxo',
              label: 'Adaptado ao Limite (Herculen Myxo)',
            },
            target: { type: 'DamageResistance', damageType: 'Especial' },
            modifier: { type: 'Fixed', value: 1 },
          },
        ],
      },
    ],
    talents: [
      {
        id: 'herculen-peso-do-metal',
        name: 'Peso do Metal',
        sourceType: 'legacy',
        sourceId: 'herculen',
        description:
          'Ignora todas as penalidades por carregar equipamentos além do limite de volume (até o dobro do seu limite). Também ignora penalidade para conjurar magias enquanto empunha escudos.',
      },
      {
        id: 'herculen-metal-elemental',
        name: 'Metal Elemental',
        sourceType: 'legacy',
        sourceId: 'herculen',
        description:
          'Escolha ÍGNEO, GÉLIDO, ÁCIDO ou ELÉTRICO. Você recebe resistência ao dano escolhido e causa +1 ponto de dano adicional para cada dado de dano desse tipo.',
      },
      {
        id: 'herculen-metal-inquebravel',
        name: 'Metal Inquebrável',
        sourceType: 'legacy',
        sourceId: 'herculen',
        description:
          'Permite usar a reação Resistir até o Fim (2 PE, 1×/Arco de Aventura): ao ser reduzido a 0 PV ou menos, jogue 1d20; se o resultado for igual ou menor à sua redução (RD), fica com 1 PV em vez disso.',
        ability: {
          id: 'herculen-resistir-ate-o-fim',
          name: 'Resistir até o Fim',
          execution: 'reacao',
          epCost: 2,
          descriptors: ['HERCULEN'],
          range: 'Pessoal',
          target: 'Você',
          duration: 'Instantânea',
          trigger: 'Você é reduzido a 0 pontos de vida ou menos.',
          special: '1× por Arco de Aventura.',
          summary:
            'Jogue 1d20. Se o resultado for igual ou menor ao seu valor de redução (RD), você fica com 1 ponto de vida em vez disso.',
        },
      },
    ],
  },
  {
    id: 'petalin',
    name: 'Petalin',
    packId: 'sangue-macabro',
    summary:
      'Flores humanoides aristocratas de Pyuakesh, no coração da Terceira Grande Queda. Combinam células vegetais e animais e moldam a própria seiva vital em equipamentos durante o combate.',
    ageText: 'Tornam-se adultos com 1 anel e vivem em torno de 60 anéis.',
    size: 'Médio',
    displacement: 9,
    referenceArt: [
      {
        src: '/images/legacies/petalin-1.webp',
        alt: 'Retrato em alta resolução de Petalin (Berenice)',
        caption: 'Berenice — Petalin (Retrato)',
      },
      {
        src: '/images/legacies/petalin-2.webp',
        alt: 'Ilustração oficial de corpo inteiro de Petalin (Berenice)',
        caption: 'Berenice — Petalin (Corpo inteiro)',
      },
    ],
    melancholy: {
      name: 'E Assim Choram as Flores',
      quote:
        '“Sensíveis ao seu ambiente, as flores choram e murcham com a mudança das estações. Você é como as flores: fortemente afetado pelo clima à sua volta.”',
      description:
        'Petalins sofrem intensamente com mudanças bruscas de clima físico ou emocional, podendo perder sua força vital de forma repentina.',
    },
    traits: [
      {
        id: 'petalin-metamorfose-seiva',
        name: 'Coração Verde — Metamorfose de Seiva',
        execution: 'acao_bonus',
        epCost: 0,
        descriptors: ['PETALIN', 'ASPECTO'],
        range: 'Pessoal',
        target: 'Você',
        duration: 'Uma cena',
        special: '1× por cena.',
        summary:
          'Jogue um ou mais Dados de Vida e multiplique o resultado por 10: essa é a quantidade de T$ temporários para criar armas, armaduras e/ou escudos não-mágicos sem material especial a partir de seu corpo (volume ignorado; desaparecem ao final da cena).',
        modifications: [
          {
            costLabel: '+2 PE',
            kind: 'ADICIONA',
            text: 'Você é considerado proficiente com os equipamentos criados a partir dessa habilidade.',
          },
        ],
      },
    ],
    heritages: [
      {
        id: 'petalin-gemni',
        legacyId: 'petalin',
        packId: 'sangue-macabro',
        name: 'Herança Gemni',
        description:
          'Petalins mais rígidos e resistentes, capazes de mesclar materiais especiais à Metamorfose de Seiva e recuperar Dados de Vida temporários em ambientes hostis.',
        traits: [
          {
            id: 'petalin-mod-vinhas',
            name: 'Modificação Em Vinhas',
            execution: 'passiva',
            descriptors: ['PETALIN'],
            summary:
              'Adiciona à Metamorfose de Seiva: +2 PE [ADICIONA] — cria um dos equipamentos com material especial (precisa empunhar o material especial e pagar metade do T$ dele).',
          },
          {
            id: 'petalin-reposicao-energia',
            name: 'Reposição de Energia',
            execution: 'passiva',
            descriptors: ['PETALIN'],
            summary:
              'Escolha 2 ambientes entre ártico, deserto, montanha ou subterrâneo. Ao final de um descanso longo em um deles, recebe Dados de Vida temporários (d6) igual ao seu bônus de proficiência.',
          },
        ],
      },
      {
        id: 'petalin-angio',
        legacyId: 'petalin',
        packId: 'sangue-macabro',
        name: 'Herança Angio',
        description:
          'Flores de cores vivas e múltiplas camadas, capazes de moldar frutos mágicos que funcionam como poções e absorver energia vital de ambientes férteis.',
        traits: [
          {
            id: 'petalin-mod-frutos',
            name: 'Modificação em Frutos',
            execution: 'passiva',
            descriptors: ['PETALIN'],
            summary:
              'Adiciona à Metamorfose de Seiva: +2 PE [ADICIONA] — os equipamentos criados também podem ser poções, tomando a forma de frutos mágicos com efeito idêntico.',
          },
          {
            id: 'petalin-energia-verde',
            name: 'Energia Verde',
            execution: 'passiva',
            descriptors: ['PETALIN'],
            summary:
              'Escolha 2 ambientes entre aquático, colina, floresta, pântano ou planície. Ao final de um descanso longo em um deles, recebe Dados de Vida temporários (d6) igual ao seu bônus de proficiência.',
          },
        ],
      },
    ],
    talents: [
      {
        id: 'petalin-folhas-outono',
        name: 'Folhas que Caem no Outono',
        sourceType: 'legacy',
        sourceId: 'petalin',
        description:
          'Ao final de um descanso curto, recebe pontos de vida temporários iguais ao seu bônus de proficiência multiplicado pela quantidade de Dados de Vida usados desde o último descanso longo.',
      },
      {
        id: 'petalin-flores-primavera',
        name: 'Flores que Nascem na Primavera',
        sourceType: 'legacy',
        sourceId: 'petalin',
        description:
          'Enquanto estiver vestindo ou empunhando um equipamento criado pela habilidade Metamorfose de Seiva, reduz o custo de suas magias em -1 PE.',
      },
      {
        id: 'petalin-cravo-que-briga',
        name: 'O Cravo que Briga',
        sourceType: 'legacy',
        sourceId: 'petalin',
        description:
          'Adiciona à Metamorfose de Seiva: +2 PE [ADICIONA] — as armas criadas a partir dessa habilidade causam +1d4 pontos de dano.',
      },
    ],
  },
];

export const SANGUE_MACABRO_EQUIPMENT: readonly EquipmentItemDefinition[] = [
  {
    id: 'bumerangue-dragonesa-preta',
    name: 'Bumerangue da Dragonesa Preta (Nadja)',
    category: 'item_lendario',
    packId: 'sangue-macabro',
    priceTrocados: 0,
    volume: 1,
    hands: 1,
    damage: '1d6+2',
    damageType: 'Contundente',
    range: '12 m',
    isRanged: true,
    arcaneFragments: 8,
    chargesLabel: '3 cargas (recarregável)',
    descriptors: ['LENDÁRIO', 'ARREMESSÁVEL', 'RETORNÁVEL', 'ÁCIDO', 'NECRÓTICO', 'CONTUNDENTE'],
    description:
      'Bumerangue Marcador +2 usado por Nadja durante toda a saga do Senhor do Sangue Macabro. Além dos sigilos, pode causar dano ÁCIDO, NECRÓTICO ou CONTUNDENTE à escolha do usuário no momento do ataque. Todos os sigilos estão imbuídos.',
  },
  {
    id: 'cachimbo-detetive-kwame',
    name: 'Cachimbo do Detetive (Kwame)',
    category: 'item_lendario',
    packId: 'sangue-macabro',
    priceTrocados: 0,
    volume: 1,
    arcaneFragments: 6,
    chargesLabel: '2 cargas (recarregável)',
    imageUrl: '/images/equipment/cachimbo-detetive.webp',
    descriptors: ['LENDÁRIO', 'CONJURADOR', 'INVESTIGAÇÃO'],
    description:
      'Cachimbo Conjurador especial de Kwame Nwamko. Qualquer personagem empunhando o cachimbo é considerado expert em testes de investigação e interrogatório. Pode gastar 1 carga para conjurar "Revelar Motivação Oculta" sem gastar PE (sem modificações). Todos os sigilos estão imbuídos.',
  },
  {
    id: 'capa-assassino-solitario-echo',
    name: 'Capa do Assassino Solitário (Echo)',
    category: 'item_lendario',
    packId: 'sangue-macabro',
    priceTrocados: 0,
    volume: 1,
    clothingSlot: 'torso',
    arcaneFragments: 7,
    chargesLabel: '2 cargas (recarregável)',
    descriptors: ['LENDÁRIO', 'VESTIMENTA', 'INVISIBILIDADE'],
    description:
      'Capa da Invisibilidade Combateletal de Echo. Concede +2 em todos os testes de ATAQUE e permite usar 1 carga e uma ação bônus para ficar invisível até o final da cena (ou até terminar um turno adjacente a outra criatura). Todos os sigilos estão imbuídos.',
    sheetBonuses: [
      {
        source: {
          type: 'equipment',
          id: 'capa-assassino-solitario-echo',
          label: 'Capa do Assassino Solitário (Echo)',
        },
        target: { type: 'WeaponAttack' },
        modifier: { type: 'Fixed', value: 2 },
      },
    ],
  },
  {
    id: 'disparador-de-kona-mawar',
    name: 'Disparador de Kona (Mawar)',
    category: 'item_lendario',
    packId: 'sangue-macabro',
    priceTrocados: 0,
    volume: 2,
    hands: 1,
    damage: '1d6+3',
    damageType: 'Ígneo',
    arcaneFragments: 10,
    chargesLabel: 'Permanente',
    descriptors: ['LENDÁRIO', 'CHICOTE', 'ALCANCE', 'ÍGNEO'],
    description:
      'Chicote de Explosão de Fogo +3 empoderado por Mawar com forças dracônica e titânica. Além dos benefícios normais e mágicos, ignora redução, resistências e imunidades de criaturas do tipo Dragão. Todos os sigilos estão imbuídos.',
  },
  {
    id: 'escudo-do-esquecido',
    name: 'Escudo do Esquecido (?)',
    category: 'item_lendario',
    packId: 'sangue-macabro',
    priceTrocados: 0,
    volume: 3,
    damageReduction: 4,
    arcaneFragments: 7,
    chargesLabel: '2 cargas (recarregável)',
    descriptors: ['LENDÁRIO', 'ESCUDO PESADO', 'OSSADA DE SAURO', 'REPULSÃO'],
    description:
      'Escudo Pesado de Ossada de Sauro da Repulsão +3 entregue pelo Imperador de Sodori à Guilda em homenagem ao herói kishin esquecido responsável pela queda do Senhor do Sangue Macabro. Todos os sigilos estão imbuídos.',
  },
  {
    id: 'frigideira-cozinheiro-arcano-bufo',
    name: 'Frigideira do Cozinheiro Arcano (Bufô)',
    category: 'item_lendario',
    packId: 'sangue-macabro',
    priceTrocados: 0,
    volume: 2,
    hands: 1,
    damage: '1d6',
    damageType: 'Contundente',
    arcaneFragments: 10,
    chargesLabel: '6 cargas (recarregável)',
    descriptors: ['LENDÁRIO', 'CLAVA', 'NÁCAR', 'CONJURADORA'],
    description:
      'Clava de Nácar Conjuradora Ofensiva (Tufão) da Retaliação Mágica criada pelo Professor Bufô (inventor do Pão com Alho). Torna o portador expert em Aptidão (Culinária) e reduz o custo da magia "Tufão" em -2 PE. Todos os sigilos estão imbuídos.',
  },
  {
    id: 'kazu-amigo-distante-kain',
    name: 'Kazu do Amigo Distante (Kain)',
    category: 'item_lendario',
    packId: 'sangue-macabro',
    priceTrocados: 0,
    volume: 1,
    arcaneFragments: 10,
    chargesLabel: '3 cargas (não recarrega)',
    imageUrl: '/images/equipment/kazu-amigo-distante.webp',
    descriptors: ['LENDÁRIO', 'INSTRUMENTO', 'SOMBRA'],
    description:
      'Kazu de madeira recebido por Kain de seu amigo Stranger Th’Fangs. O portador pode usar uma ação bônus e 1 carga para receber 1 Ponto de Sombra temporário que deve ser usado até o final da cena. Todos os sigilos estão imbuídos.',
  },
  {
    id: 'kimono-protetora-sodori-piedade',
    name: 'Kimono da Protetora de Sodori (Piedade)',
    category: 'item_lendario',
    packId: 'sangue-macabro',
    priceTrocados: 0,
    volume: 4,
    damageReduction: 6,
    arcaneFragments: 7,
    chargesLabel: 'Permanente',
    descriptors: ['LENDÁRIO', 'ARMADURA COMPLETA', 'BRONZE CELESTIAL', 'PROTETORA'],
    description:
      'Armadura Completa de Bronze Celestial Protetora +2 desenvolvida por Piedade em Sodori. Empodera habilidades de um Devoto, mudando o dado de dano da característica Golpe Divino para 1d8 e 1d10, respectivamente. Todos os sigilos estão imbuídos.',
  },
  {
    id: 'lamina-sangue-bruto-sylvaria',
    name: 'Lâmina de Sangue Bruto (Sylvaria)',
    category: 'item_lendario',
    packId: 'sangue-macabro',
    priceTrocados: 0,
    volume: 2,
    hands: 1,
    damage: '1d8+3',
    damageType: 'Ácido',
    arcaneFragments: 7,
    chargesLabel: 'Permanente',
    descriptors: ['LENDÁRIO', 'ESPADA LONGA', 'SANGUE BRUTO', 'ÁCIDO'],
    description:
      'Espada Longa de Sangue Bruto Elemental (Ácido) +3 forjada a partir do próprio sangue macabro. Além dos efeitos normais (incluindo o material Sangue Bruto), pode ser equipada com uma ação livre desde que esteja ao alcance do portador. Todos os sigilos estão imbuídos.',
  },
  {
    id: 'leque-de-laminas-liesel',
    name: 'Leque de Lâminas (Liesel)',
    category: 'item_lendario',
    packId: 'sangue-macabro',
    priceTrocados: 0,
    volume: 1,
    hands: 1,
    damage: '1d6+2',
    damageType: 'Cortante',
    range: '9 m',
    isRanged: true,
    arcaneFragments: 6,
    chargesLabel: 'Permanente',
    descriptors: ['LENDÁRIO', 'ARREMESSÁVEL', 'RETORNÁVEL', 'FURTIVIDADE'],
    description:
      'Leque Arremessável Retornável +2 desenvolvido por uma companhia de ladrões. Seu portador é considerado expert em Furtividade, e criaturas que sofrerem dano dessa arma recebem desvantagem em testes de SAB para procurar e encontrar até o final da cena. Todos os sigilos estão imbuídos.',
  },
  {
    id: 'livro-da-vida-rainor',
    name: 'Livro d’A Vida (Rainor)',
    category: 'item_lendario',
    packId: 'sangue-macabro',
    priceTrocados: 0,
    volume: 1,
    arcaneFragments: 10,
    chargesLabel: 'Permanente',
    descriptors: ['LENDÁRIO', 'TOMO DIVINO', 'A VIDA'],
    description:
      'Entregue pela própria divindade para Rainor. Ao realizar um descanso longo meditando sobre os ensinamentos d’A Vida, aumenta seus valores de CON, SAB e CAR em +2 (podendo ultrapassar o limite de +5) até o começo do próximo descanso longo. Todos os sigilos estão imbuídos.',
  },
  {
    id: 'livro-da-sombra-temor',
    name: 'Livro da Sombra (Temor)',
    category: 'item_lendario',
    packId: 'sangue-macabro',
    priceTrocados: 0,
    volume: 1,
    arcaneFragments: 10,
    chargesLabel: 'Permanente',
    imageUrl: '/images/equipment/livro-da-sombra.webp',
    descriptors: ['LENDÁRIO', 'TOMO DIVINO', 'A SOMBRA'],
    description:
      'Escrito por Temor, o necromante que elevou A Sombra à divindade. Ao realizar um descanso longo meditando sobre seus ensinamentos, recebe 2 Pontos de Sombra temporários que duram até o começo do próximo descanso longo. Todos os sigilos estão imbuídos.',
  },
  {
    id: 'mascara-dancarino-da-lua-entsu-o',
    name: 'Máscara do Dançarino da Lua (Entsu-o)',
    category: 'item_lendario',
    packId: 'sangue-macabro',
    priceTrocados: 0,
    volume: 1,
    clothingSlot: 'cabeca',
    arcaneFragments: 5,
    chargesLabel: 'Permanente',
    descriptors: ['LENDÁRIO', 'VESTIMENTA', 'MÁSCARA'],
    description:
      'Obra-prima dos artesãos de Sodori. Pode ser vestida com uma ação bônus. Enquanto a estiver vestindo, você é imune a efeitos de medo e aumenta suas proteções mentais em +2. Todos os sigilos estão imbuídos.',
    sheetBonuses: [
      {
        source: {
          type: 'equipment',
          id: 'mascara-dancarino-da-lua-entsu-o',
          label: 'Máscara do Dançarino da Lua (Entsu-o)',
        },
        target: { type: 'MentalProtections' },
        modifier: { type: 'Fixed', value: 2 },
      },
    ],
  },
  {
    id: 'pena-nunca-seca-jack',
    name: 'Pena Nunca-Seca (Jack)',
    category: 'item_lendario',
    packId: 'sangue-macabro',
    priceTrocados: 0,
    volume: 0,
    arcaneFragments: 3,
    chargesLabel: '3 cargas (recarregável)',
    imageUrl: '/images/equipment/pena-nunca-seca.webp',
    descriptors: ['LENDÁRIO', 'FABRICAÇÃO ARCANA', 'SIGILOS'],
    description:
      'Criação arcana de Jack Frost. Você pode usar uma ação e 1 carga para transferir um sigilo de um item para outro de mesma categoria. Todos os sigilos estão imbuídos.',
  },
  {
    id: 'piolet-exploradora-intrepida-oriana',
    name: 'Piolet da Exploradora Intrépida (Oriana)',
    category: 'item_lendario',
    packId: 'sangue-macabro',
    priceTrocados: 0,
    volume: 2,
    hands: 1,
    damage: '1d6+2',
    damageType: 'Perfurante',
    arcaneFragments: 7,
    chargesLabel: '3 cargas (recarregável)',
    descriptors: ['LENDÁRIO', 'BRONZE CELESTIAL', 'SALTADOR', 'EXPLORAÇÃO'],
    description:
      'Piolet de Bronze Celestial Saltador +2 usado pela professora Oriana em suas jornadas por ruínas. Além dos efeitos mágicos, torna seu portador expert em Preparo Físico. Todos os sigilos estão imbuídos.',
  },
];
