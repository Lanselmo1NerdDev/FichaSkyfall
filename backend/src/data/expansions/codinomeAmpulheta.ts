import type {
  HeritageDefinition,
  LegacyDefinition,
  ReferenceArt,
  UniverseLoreDefinition,
} from '@/types';

export const CODINOME_AMPULHETA_LORE: UniverseLoreDefinition = {
  id: 'universo-codinome-ampulheta',
  code: '12:34',
  name: 'Codinome Ampulheta',
  packId: 'codinome-ampulheta',
  tagline: 'Noites eternas, povos de Aboth e viagens através da Ampulheta Borboleta.',
  paragraphs: [
    'Neste universo alternativo, a Corte do Crepúsculo tomou o controle de Opath, fazendo com que as noites se tornassem extremamente longas e a Guarda da Noite Eterna se tornasse uma força poderosa no continente. Para aumentar seu poder, a Corte do Crepúsculo conseguiu prender A Sombra e drena seus poderes para tornar sua guarda ainda mais formidável, acelerando seu plano de dominação continental.',
    'A partir disso, uma série de eventos catastróficos tomou o continente e causou grandes mudanças, fazendo inclusive com que legados fossem abraçados por outras entidades e A Guerra se tornasse uma das Deusas mais poderosas e cultuadas em Opath. Legados do extremo sul, vindos do continente de Aboth, atravessaram a garoa e chegaram em Opath. As nagas retomaram a cidade de Sodori e espalharam-se por outras regiões do continente.',
    'Mas tudo estava prestes a mudar com a descoberta de um artefato poderoso: a Ampulheta Borboleta. Feita com uma areia mágica retirada das asas de uma borboleta azul, ela é capaz de fazer grupos inteiros viajarem pelo tempo e espaço, causando alterações perigosas na linha do tempo desse universo.',
  ],
  highlights: [
    'Nova Herança para Elfe: Corte do Crepúsculo',
    '3 novos Legados jogáveis: Jotuns, Nagas e Querubs',
    'Mapa continental hexagonal de estradas arcanas, comuns e territórios de Codinome Ampulheta',
  ],
};

export const CODINOME_AMPULHETA_HERITAGES: readonly HeritageDefinition[] = [
  {
    id: 'elfe-crepusculo',
    legacyId: 'elfe',
    packId: 'codinome-ampulheta',
    name: 'Corte do Crepúsculo',
    description:
      'Elfes da Corte do Crepúsculo possuem conexão poderosa com a noite e os astros do Arcanum, lendo e substituindo a sorte de um aliado.',
    traits: [
      {
        id: 'elfe-crepusculo-sorte',
        name: 'Elfo do Crepúsculo',
        execution: 'reacao',
        epCost: 1,
        descriptors: ['ELFE', 'CREPÚSCULO'],
        range: '9 m (6 q)',
        target: 'Você ou aliado escolhido',
        duration: 'Instantânea',
        summary:
          'Após um descanso, escolha um aliado e jogue uma quantidade de d20 igual ao seu bônus de proficiência, anotando os resultados. A qualquer momento, enquanto estiver a até 9 m (6 q) dele, você ou o aliado podem gastar 1 PE para substituir o resultado de 1d20 por um dos resultados anotados.',
      },
    ],
  },
];

export const CODINOME_AMPULHETA_LEGACY_ART: readonly {
  legacyId: string;
  packId: 'codinome-ampulheta';
  art: ReferenceArt;
}[] = [
  {
    legacyId: 'elfe',
    packId: 'codinome-ampulheta',
    art: {
      src: '/images/legacies/elfe-crepusculo.webp',
      alt: 'Ilustração oficial de Elfe da Corte do Crepúsculo',
      caption: 'Elfe da Corte do Crepúsculo (Codinome Ampulheta)',
      heritageId: 'elfe-crepusculo',
      contexts: ['wizard'],
      wizardOrder: 6,
      onlyWhenMatched: true,
    },
  },
];

export const CODINOME_AMPULHETA_LEGACIES: readonly LegacyDefinition[] = [
  {
    id: 'jotun',
    name: 'Jotun',
    packId: 'codinome-ampulheta',
    summary:
      'Gigantes de gelo vindos de Aboth, no extremo sul. Corpulentos e marcados por protuberâncias ósseas e um Cristal Eterno no peito, seguem a lei do mais apto de Vi’Irmyl.',
    ageText: 'Tornam-se adultos com 70 anéis e vivem em torno de 600 anéis.',
    size: 'Médio',
    displacement: 9,
    referenceArt: [
      {
        src: '/images/legacies/jotun-1.webp',
        alt: 'Ilustração oficial de Jotun (Vhyurm)',
        caption: 'Vhyurm, arremessador de troncos — Jotun',
      },
    ],
    melancholy: {
      name: 'A Lei do Mais Apto',
      quote:
        '“Todas as criaturas seguem uma única lei: os mais aptos precisam prosperar e guiar aqueles em necessidade. Você sabe que nem sempre os outros vão enxergar da mesma forma...”',
      description:
        'Seguem à risca os ensinamentos de Vi’Irmyl sobre prosperidade e liderança dos mais aptos, visão frequentemente conflituosa com outros legados.',
    },
    traits: [
      {
        id: 'jotun-grande-como-bloco',
        name: 'Grande como um Bloco',
        execution: 'passiva',
        descriptors: ['JOTUN'],
        summary:
          'Aumente seu limite de volume em +5. Além disso, aumente sua área de ameaça e alcance de ataques corpo a corpo e magias de toque em +1,5 m (1 q).',
      },
    ],
    sheetBonuses: [
      {
        source: {
          type: 'legacy',
          id: 'jotun-grande-como-bloco',
          label: 'Grande como um Bloco (Jotun)',
        },
        target: { type: 'MaxVolume' },
        modifier: { type: 'Fixed', value: 5 },
      },
    ],
    heritages: [
      {
        id: 'jotun-ossea',
        legacyId: 'jotun',
        packId: 'codinome-ampulheta',
        name: 'Herança Óssea',
        description:
          'Usam suas protuberâncias ósseas como armas naturais poderosas (1d10, PESADA, LETAL) e possuem imunidade absoluta a dano GÉLIDO.',
        traits: [
          {
            id: 'jotun-armas-osseas',
            name: 'Armas Ósseas',
            execution: 'passiva',
            descriptors: ['JOTUN', 'ARMA', 'PESADA', 'LETAL'],
            summary:
              'Armas naturais com descritores ARMA, PESADA e LETAL. Escolha entre CONTUNDENTE, PERFURANTE e CORTANTE; causa 1d10 pontos de dano do tipo escolhido.',
          },
          {
            id: 'jotun-conexao-frio-eterno',
            name: 'Conexão com o Frio Eterno',
            execution: 'passiva',
            descriptors: ['JOTUN', 'GÉLIDA'],
            summary:
              'Imune a dano GÉLIDO. Pode aplicar em seus ataques com descritor GÉLIDO: +1 PE [ADICIONA] — Acerto: recebe PV temporários iguais ao dobro do bônus de proficiência.',
          },
        ],
        sheetBonuses: [
          {
            source: {
              type: 'heritage',
              id: 'jotun-ossea',
              label: 'Conexão com o Frio Eterno (Jotun Óssea)',
            },
            target: { type: 'DamageImmunity', damageType: 'Gélido' },
            modifier: { type: 'Fixed', value: 1 },
          },
        ],
      },
      {
        id: 'jotun-cristalizada',
        legacyId: 'jotun',
        packId: 'codinome-ampulheta',
        name: 'Herança Cristalizada',
        description:
          'O Cristal Eterno em seu peito manifesta magia inata e fortalece o Jotun cada vez que ele encara a morte.',
        traits: [
          {
            id: 'jotun-cristal-imortal',
            name: 'Cristal Imortal',
            execution: 'passiva',
            descriptors: ['JOTUN'],
            summary:
              'Você sabe conjurar um truque mágico à sua escolha. Além disso, sempre que falhar em um teste de morte, recebe +1 em dois atributos à sua escolha.',
          },
        ],
      },
    ],
    talents: [
      {
        id: 'jotun-bloco-de-gelo',
        name: 'Bloco de Gelo',
        sourceType: 'legacy',
        sourceId: 'jotun',
        description:
          'Permite usar a reação Transformar em Bloco (2 PE, 1×/cena): ao ser acertado por um ataque, transforma-se em bloco de gelo até o começo do próximo turno, ficando Marcada e com vulnerabilidade a dano ÍGNEO.',
        ability: {
          id: 'jotun-transformar-em-bloco',
          name: 'Transformar em Bloco',
          execution: 'reacao',
          epCost: 2,
          descriptors: ['JOTUN', 'GÉLIDA'],
          range: 'Pessoal',
          target: 'Você',
          duration: 'Começo do seu próximo turno',
          trigger: 'Você é acertado por um ataque.',
          special: '1× por cena.',
          summary:
            'Você se transforma em um bloco de gelo pela duração da habilidade. Fica Marcada e recebe vulnerabilidade a dano ÍGNEO.',
        },
      },
      {
        id: 'jotun-campeao-arremesso',
        name: 'Campeão de Arremesso',
        sourceType: 'legacy',
        sourceId: 'jotun',
        description:
          'Você é proficiente em Preparo Físico. Além disso, dobra o alcance de seus ataques com o descritor ARREMESSÁVEL e eles causam +1d6 pontos de dano.',
        sheetActions: [{ type: 'grantSkill', skillId: 'preparo_fisico' }],
      },
      {
        id: 'jotun-muitos-musculos',
        name: 'Muitos Músculos',
        sourceType: 'legacy',
        sourceId: 'jotun',
        description:
          'Aumente o dado de dano de seus ataques com arma em uma categoria (como Ossada de Sauro no Capítulo 3).',
      },
    ],
  },
  {
    id: 'naga',
    name: 'Naga',
    packId: 'codinome-ampulheta',
    summary:
      'Habitantes originais de Tatsumari que retomaram Sodori. Marcadas por sua natureza dualista entre a forma bípede (Lua) e a forma híbrida de serpente (Pó), trocam de pele diante de grandes mudanças.',
    ageText: 'Tornam-se adultos com 22 anéis e vivem em torno de 220 anéis.',
    size: 'Médio',
    displacement: 9,
    referenceArt: [
      {
        src: '/images/legacies/naga-1.webp',
        alt: 'Ilustração oficial de Naga (Swamori)',
        caption: 'Swamori, ume líder da retomada de Sodori — Naga',
      },
    ],
    melancholy: {
      name: 'O Velho e o Novo',
      quote:
        '“Assim como a pele velha que precisa descamar e cair, você abandona hábitos, crenças e vínculos para adotar novos comportamentos.”',
      description:
        'Sempre que passam por momentos de grande estresse, trauma ou mudança, trocam de pele e abandonam um hábito, crença ou vínculo para adotar um novo comportamento.',
    },
    traits: [
      {
        id: 'naga-mudar-forma',
        name: 'Filhos do Pó e da Lua — Mudar a Forma da Serpente',
        execution: 'acao_bonus',
        epCost: 0,
        descriptors: ['NAGA'],
        range: 'Pessoal',
        target: 'Você',
        duration: 'Uma cena',
        special: '1× por turno.',
        summary:
          'Alterna entre a forma bípede (Lua: +1,5 m de deslocamento e +2 na Proteção de DES) e a forma híbrida de serpente (Pó: deslocamento de escalada e +2 na Proteção de FOR). A forma dura até a habilidade ser usada novamente.',
      },
    ],
    heritages: [
      {
        id: 'naga-rastejadora',
        legacyId: 'naga',
        packId: 'codinome-ampulheta',
        name: 'Herança Rastejadora',
        description:
          'Nagas nascidas na forma de Pó, com cauda poderosa e domínio sobre agarrões e ataques de superioridade.',
        traits: [
          {
            id: 'naga-filho-do-po',
            name: 'Filho do Pó',
            execution: 'passiva',
            descriptors: ['NAGA'],
            summary:
              'Adiciona à habilidade Mudar a Forma da Serpente: +1 PE [ADICIONA] — ao entrar ou sair da forma de Pó, aumenta sua redução (RD) em +2 até o começo do próximo turno.',
          },
          {
            id: 'naga-serpente-esmagadora',
            name: 'Serpente Esmagadora',
            execution: 'passiva',
            descriptors: ['NAGA'],
            summary:
              'Vantagem em Ataques de Superioridade e vantagem em todos os testes que realizar contra criaturas Agarradas.',
          },
        ],
      },
      {
        id: 'naga-altiva',
        legacyId: 'naga',
        packId: 'codinome-ampulheta',
        name: 'Herança Altiva',
        description:
          'Nagas nascidas na forma de Lua, ágeis e conectadas aos astros para atravessar defesas sobrenaturais.',
        traits: [
          {
            id: 'naga-filho-da-lua',
            name: 'Filho da Lua',
            execution: 'passiva',
            descriptors: ['NAGA'],
            summary:
              'Adiciona à habilidade Mudar a Forma da Serpente: +1 PE [ADICIONA] — ao entrar ou sair da forma de Lua, pode movimentar-se 3 m (2 q) sem gerar ataques de oportunidade.',
          },
          {
            id: 'naga-guerreiro-lunar',
            name: 'Guerreiro Lunar',
            execution: 'passiva',
            descriptors: ['NAGA'],
            summary:
              'Você ignora redução (RD) de criaturas do tipo Celestial, Ínfero e Elemental.',
          },
        ],
      },
    ],
    talents: [
      {
        id: 'naga-errante',
        name: 'Errante',
        sourceType: 'legacy',
        sourceId: 'naga',
        description:
          'Aumenta seu deslocamento em +3 m (2 q). Além disso, pode fazer uma função adicional em Cenas de Exploração.',
        sheetBonuses: [
          {
            source: {
              type: 'talent',
              id: 'naga-errante',
              label: 'Errante (Naga)',
            },
            target: { type: 'Displacement' },
            modifier: { type: 'Fixed', value: 3 },
          },
        ],
      },
      {
        id: 'naga-proximo-da-terra',
        name: 'Próximo da Terra',
        sourceType: 'legacy',
        sourceId: 'naga',
        description:
          'Recebe +1 ponto de vida adicional por nível e resistência a dano ÁCIDO.',
        sheetBonuses: [
          {
            source: {
              type: 'talent',
              id: 'naga-proximo-da-terra',
              label: 'Próximo da Terra (Naga)',
            },
            target: { type: 'HP' },
            modifier: { type: 'PerLevel', valuePerLevel: 1 },
          },
          {
            source: {
              type: 'talent',
              id: 'naga-proximo-da-terra',
              label: 'Próximo da Terra (Naga)',
            },
            target: { type: 'DamageResistance', damageType: 'Ácido' },
            modifier: { type: 'Fixed', value: 1 },
          },
        ],
      },
      {
        id: 'naga-proximo-do-ceu',
        name: 'Próximo do Céu',
        sourceType: 'legacy',
        sourceId: 'naga',
        description:
          'Recebe proficiência em duas perícias à sua escolha e resistência a dano ELÉTRICO.',
        sheetBonuses: [
          {
            source: {
              type: 'talent',
              id: 'naga-proximo-do-ceu',
              label: 'Próximo do Céu (Naga)',
            },
            target: { type: 'DamageResistance', damageType: 'Elétrico' },
            modifier: { type: 'Fixed', value: 1 },
          },
        ],
      },
    ],
  },
  {
    id: 'querub',
    name: 'Querub',
    packId: 'codinome-ampulheta',
    summary:
      'Criados pelos Seraphs em Aboth como máquinas de guerra, atravessaram a Garoa e foram abraçados por A Ordem, tornando-se diplomatas, emissários e agentes da neutralidade.',
    ageText: 'Tornam-se adultos com 9 anéis e não morrem por idade avançada.',
    size: 'Médio',
    displacement: 9,
    referenceArt: [
      {
        src: '/images/legacies/querub-1.webp',
        alt: 'Ilustração oficial de Querub (Thariel)',
        caption: 'Thariel, desbravadora das Terras de Opath — Querub',
      },
    ],
    melancholy: {
      name: 'A Neutralidade da Ordem Natural',
      quote:
        '“Todas as coisas precisam retornar ao estado natural de neutralidade. Você é apenas um veículo do desejo de sua Deusa, que comanda que todas as coisas vivas sigam a Ordem Natural.”',
      description:
        'Buscam restabelecer a ordem natural das coisas e conduzi-las ao equilíbrio — interpretando o significado de neutralidade à sua própria maneira.',
    },
    traits: [
      {
        id: 'querub-canto-angelical',
        name: 'O Canto dos Anjos Caídos — Canto Angelical',
        execution: 'acao_bonus',
        epCost: 2,
        descriptors: ['QUERUB', 'ATAQUE', 'TROVEJANTE'],
        range: '9 m',
        target: 'Uma criatura',
        duration: 'Instantânea',
        attack: 'Mágico vs CON',
        hit: '1d10 pontos de dano TROVEJANTE e você recupera 1 ponto de ênfase.',
        special: '1× por turno.',
        summary:
          'Ataque mágico à distância (9 m) contra CON. No acerto, causa 1d10 de dano TROVEJANTE e você recupera 1 PE.',
      },
    ],
    heritages: [
      {
        id: 'querub-dominari',
        legacyId: 'querub',
        packId: 'codinome-ampulheta',
        name: 'Herança Dominari',
        description:
          'Descendentes diretos das primeiras criações dos Seraphs: instrumentos de ordem e vingança que punem criaturas Marcadas.',
        traits: [
          {
            id: 'querub-arcanjo-vingador',
            name: 'Arcanjo Vingador',
            execution: 'passiva',
            descriptors: ['QUERUB'],
            summary: 'Você causa +1d6 pontos de dano em criaturas Marcadas.',
          },
          {
            id: 'querub-marca-vinganca',
            name: 'Marca da Vingança',
            execution: 'passiva',
            descriptors: ['QUERUB'],
            summary:
              'Adiciona à habilidade Canto Angelical: +1 PE [ADICIONA] — o alvo fica Marcado ou aumenta essa condição em +1.',
          },
        ],
      },
      {
        id: 'querub-virturi',
        legacyId: 'querub',
        packId: 'codinome-ampulheta',
        name: 'Herança Virturi',
        description:
          'Querubs de segunda geração capazes de manifestar asas espectrais e infundir seus ataques com energia radiante em movimento.',
        traits: [
          {
            id: 'querub-manifestar-asas',
            name: 'Asas Angelicais — Manifestar Asas da Virtude',
            execution: 'acao_bonus',
            epCost: 1,
            descriptors: ['QUERUB', 'ASPECTO'],
            range: 'Pessoal',
            target: 'Você',
            duration: 'Final do turno',
            summary: 'Você ganha velocidade de voo até o final do turno.',
          },
          {
            id: 'querub-guerreiro-alado',
            name: 'Guerreiro Alado',
            execution: 'passiva',
            descriptors: ['QUERUB', 'RADIANTE'],
            summary:
              'Enquanto estiver realizando qualquer tipo de deslocamento especial, pode mudar o dano de seus ataques para RADIANTE.',
          },
        ],
      },
    ],
    talents: [
      {
        id: 'querub-apaziguador',
        name: 'Apaziguador',
        sourceType: 'legacy',
        sourceId: 'querub',
        description:
          'Você é proficiente em Diplomacia. Além disso, seu primeiro teste em Cenas de Interação Social é considerado um sucesso crítico.',
        sheetActions: [{ type: 'grantSkill', skillId: 'diplomacia' }],
      },
      {
        id: 'querub-canto-inspirador',
        name: 'Canto Inspirador',
        sourceType: 'legacy',
        sourceId: 'querub',
        description:
          'Você sabe conjurar a magia "Inspiração Heroica" e reduz o custo dessa magia em -1 PE.',
      },
      {
        id: 'querub-mente-fechada',
        name: 'Mente Fechada',
        sourceType: 'legacy',
        sourceId: 'querub',
        description:
          'Você é proficiente em uma Proteção mental à sua escolha e é imune à condição Encantado.',
      },
    ],
  },
];
