import type { AbilityBlock } from '@/types';

/**
 * Cards oficiais de habilidades extraídos do Capítulo 2 do Livro Básico de Skyfall RPG (págs. 131–215),
 * usados na visualização detalhada de Trilhas e Talentos durante a criação e progressão.
 */
export const OFFICIAL_PATH_ABILITY_CARDS: Readonly<Record<string, readonly AbilityBlock[]>> = {
  "assassino": [
    {
      "id": "card-assassino-0",
      "name": "Armamento Tóxico",
      "execution": "acao_bonus",
      "epCost": 1,
      "descriptors": [
        "ASSASSINO"
      ],
      "effect": "você consome uma de suas toxinas para imbuí-la em uma ARMA que esteja empunhando. Ela fornece +1 em testes de ATAQUE. Além disso, você pode aplicar uma ou mais modificações da lista de Incrementos Tóxicos aos seus ATAQUES com a arma (escolhidos quando você imbui a toxina na arma).",
      "summary": "você consome uma de suas toxinas para imbuí-la em uma ARMA que esteja empunhando. Ela fornece +1 em testes de ATAQUE. Além disso, você pode aplicar uma ou mais modificações da lista de Incrementos Tóxicos aos seus ATAQUES com a arma (escolhidos quando você imbui a toxina na arma)."
    },
    {
      "id": "card-assassino-1",
      "name": "Encarada Mortífera",
      "execution": "acao_livre",
      "epCost": 2,
      "descriptors": [
        "ASSASSINO",
        "MEDO"
      ],
      "range": "9 m (6 q).",
      "target": "uma criatura que esteja Envenenada ou Desprotegida",
      "duration": "até o final do seu próximo turno",
      "attack": "mágico vs SAB",
      "hit": "o alvo fica Amedrontado até o final do seu próximo turno. Só é possível usar essa habilidade uma vez por rodada",
      "summary": "o alvo fica Amedrontado até o final do seu próximo turno. Só é possível usar essa habilidade uma vez por rodada"
    }
  ],
  "cavaleiro-toptero": [
    {
      "id": "card-cavaleiro-toptero-0",
      "name": "Coaxado de Invocação",
      "execution": "acao_bonus",
      "epCost": 2,
      "descriptors": [
        "CAVALEIRO",
        "TÓPTERO"
      ],
      "range": "pessoal.",
      "target": "você",
      "duration": "instantânea",
      "effect": "sua libélula gigante pousa em um espaço adjacente ao seu. Apenas você pode usá-la como montaria e não pode ser derrubado dela. Caso ela ou você fiquem Incapacitados, sua libélula foge do campo de batalha e deve ser chamada novamente.",
      "summary": "sua libélula gigante pousa em um espaço adjacente ao seu. Apenas você pode usá-la como montaria e não pode ser derrubado dela. Caso ela ou você fiquem Incapacitados, sua libélula foge do campo de batalha e deve ser chamada novamente."
    },
    {
      "id": "card-cavaleiro-toptero-1",
      "name": "Carregar",
      "execution": "acao",
      "epCost": 2,
      "descriptors": [
        "CAVALEIRO",
        "COMANDO",
        "MONTARIA",
        "TÓPTERO"
      ],
      "range": "1,5 m (1 q)",
      "target": "um aliado",
      "effect": "sua libélula carrega o alvo até o final do turno. Ao final do turno, ele é colocado em um espaço adjacente ao seu.",
      "summary": "sua libélula carrega o alvo até o final do turno. Ao final do turno, ele é colocado em um espaço adjacente ao seu."
    },
    {
      "id": "card-cavaleiro-toptero-2",
      "name": "Capturar",
      "execution": "acao_bonus",
      "epCost": 2,
      "descriptors": [
        "CAVALEIRO",
        "COMANDO",
        "MONTARIA",
        "TÓPTERO"
      ],
      "range": "1,5 m (1 q)",
      "target": "uma criatura",
      "duration": "instantânea",
      "attack": "mandíbulas vs. FOR",
      "hit": "sua libélula captura um inimigo. O alvo está Agarrado. Você deve soltá-lo até o final do turno. Ao soltá-lo, o alvo cai (podendo sofrer dano de queda).",
      "summary": "sua libélula captura um inimigo. O alvo está Agarrado. Você deve soltá-lo até o final do turno. Ao soltá-lo, o alvo cai (podendo sofrer dano de queda)."
    },
    {
      "id": "card-cavaleiro-toptero-3",
      "name": "Ataque Tóptero",
      "execution": "acao_livre",
      "epCost": 1,
      "descriptors": [
        "CAVALEIRO",
        "COMANDO",
        "MONTARIA",
        "TÓPTERO",
        "ATAQUE"
      ],
      "range": "1,5m (1 q)",
      "target": "uma criatura",
      "duration": "instantânea",
      "effect": "sua libélula faz um ataque de Mandíbulas. Libélula, posição!: você pode usar a habilidade “Ameaçar”.",
      "summary": "sua libélula faz um ataque de Mandíbulas. Libélula, posição!: você pode usar a habilidade “Ameaçar”."
    },
    {
      "id": "card-cavaleiro-toptero-4",
      "name": "Ameaçar",
      "execution": "acao_livre",
      "epCost": 1,
      "descriptors": [
        "CAVALEIRO",
        "COMANDO",
        "MONTARIA",
        "TÓPTERO",
        "MEDO"
      ],
      "range": "toque",
      "target": "sua libélula gigante",
      "effect": "você assume uma postura ameaçadora de combate com sua libélula. Todos os ataques feitos por ela até o final da rodada são feitos com vantagem.",
      "summary": "você assume uma postura ameaçadora de combate com sua libélula. Todos os ataques feitos por ela até o final da rodada são feitos com vantagem."
    },
    {
      "id": "card-cavaleiro-toptero-5",
      "name": "Avançar",
      "execution": "acao_bonus",
      "epCost": 1,
      "descriptors": [
        "CAVALEIRO",
        "COMANDO",
        "MONTARIA",
        "TÓPTERO"
      ],
      "range": "toque",
      "target": "sua libélula gigante",
      "effect": "você aumenta a adrenalina de sua libélula. O deslocamento dela aumenta +3 m (2 q) até o final da rodada. Libélula, fuja!: você pode usar a habilidade “Fuga Estratégica”.",
      "summary": "você aumenta a adrenalina de sua libélula. O deslocamento dela aumenta +3 m (2 q) até o final da rodada. Libélula, fuja!: você pode usar a habilidade “Fuga Estratégica”."
    },
    {
      "id": "card-cavaleiro-toptero-6",
      "name": "Fuga Estratégica",
      "execution": "acao_bonus",
      "epCost": 1,
      "descriptors": [
        "CAVALEIRO",
        "COMANDO",
        "MONTARIA",
        "TÓPTERO"
      ],
      "range": "toque",
      "target": "você e sua libélula gigante",
      "effect": "você e sua libélula gigante usam a ação “Desengajar”.",
      "summary": "você e sua libélula gigante usam a ação “Desengajar”."
    }
  ],
  "comandante": [
    {
      "id": "card-comandante-0",
      "name": "Comando Tático",
      "execution": "acao_bonus",
      "epCost": 0,
      "descriptors": [
        "COMANDANTE",
        "VOZ"
      ],
      "range": "9 m (6 q).",
      "target": "uma criatura voluntária que possa ouvi-lo.",
      "duration": "instantânea",
      "effect": "o alvo pode movimentar-se metade de seu deslocamento. Ele não gera ataques de oportunidade em decorrência desse movimento.",
      "summary": "o alvo pode movimentar-se metade de seu deslocamento. Ele não gera ataques de oportunidade em decorrência desse movimento.",
      "modifications": [
        {
          "costLabel": "Ataque Comandado +1 PE",
          "kind": "ADICIONA",
          "headerLabel": "Ataque Comandado +1 PE [ADICIONA]",
          "text": "Efeito: o alvo usa uma [[EXEC:reacao]] reação para realizar um “Ataque Corpo a Corpo”, “Ataque à Distância”, “Ataque de Superioridade” ou conjurar um truque. Ele pode usar seu CAR em vez do atributo padrão para realizar o ataque (mas causa dano normalmente)."
        },
        {
          "costLabel": "Uso Comandado +1 PE",
          "kind": "ADICIONA",
          "headerLabel": "Uso Comandado +1 PE [ADICIONA]",
          "text": "Efeito: o alvo usa uma [[EXEC:reacao]] reação para utilizar um item que esteja no local em que ele está."
        }
      ]
    },
    {
      "id": "card-comandante-1",
      "name": "Provocação Tática",
      "execution": "reacao",
      "epCost": 1,
      "descriptors": [
        "COMANDANTE",
        "VOZ"
      ],
      "range": "3 m (2 q).",
      "target": "uma criatura.",
      "duration": "até o início do seu próximo turno",
      "trigger": "o alvo realiza um ATAQUE que não inclua você como alvo",
      "hit": "o alvo fica Provocado. Enquanto o alvo estiver Provocado dessa maneira ele sofre dano adicional igual seu bônus de proficiência.",
      "summary": "o alvo fica Provocado. Enquanto o alvo estiver Provocado dessa maneira ele sofre dano adicional igual seu bônus de proficiência."
    },
    {
      "id": "card-comandante-2",
      "name": "Reforço Tático",
      "execution": "reacao",
      "epCost": 2,
      "descriptors": [
        "COMANDANTE",
        "VOZ"
      ],
      "range": "9 m (6 q).",
      "target": "uma criatura",
      "duration": "instantânea",
      "trigger": "o alvo falha em um teste de ATAQUE",
      "effect": "o alvo pode fazer o ATAQUE novamente.",
      "special": "você só pode usar essa habilidade uma vez por alvo na mesma cena.",
      "summary": "o alvo pode fazer o ATAQUE novamente."
    }
  ],
  "devoto": [
    {
      "id": "card-devoto-0",
      "name": "Aura Divina",
      "execution": "acao_bonus",
      "epCost": 1,
      "descriptors": [
        "DEVOTO",
        "DIVINA",
        "AURA",
        "ASPECTO"
      ],
      "range": "pessoal.",
      "target": "você",
      "duration": "uma cena",
      "effect": "você cria uma aura de 3 m de raio a partir de você. Aliados dentro da aura recebem +1 em suas Proteções (mentais)",
      "special": "enquanto essa habilidade estiver ativa, você deve usar 1 ponto de ênfase no começo do seu turno para manter a aura ativa.",
      "summary": "você cria uma aura de 3 m de raio a partir de você. Aliados dentro da aura recebem +1 em suas Proteções (mentais)"
    }
  ],
  "elementalista": [
    {
      "id": "card-elementalista-0",
      "name": "Afinidade Elemental",
      "execution": "acao_bonus",
      "epCost": 2,
      "descriptors": [
        "ELEMENTALISTA",
        "ELEMENTAL",
        "ASPECTO"
      ],
      "range": "pessoal.",
      "target": "você",
      "duration": "uma cena",
      "effect": "você entra em estado de afinidade com o elemento escolhido. Enquanto estiver em afinidade com ele, você se torna proficiente em ATAQUES com o descritor ELEMENTAL e recebe resistência ao dano associado ao elemento e soma seu bônus de proficiência como dano extra em todos os ATAQUES e habilidades que causem dano desse tipo, conforme a tabela:",
      "summary": "você entra em estado de afinidade com o elemento escolhido. Enquanto estiver em afinidade com ele, você se torna proficiente em ATAQUES com o descritor ELEMENTAL e recebe resistência ao dano associado ao elemento e soma seu bônus de proficiência como dano extra em todos os ATAQUES e habilidades que causem dano desse tipo, conforme a tabela:"
    },
    {
      "id": "card-elementalista-1",
      "name": "Disparo Elemental",
      "execution": "acao_bonus",
      "epCost": 0,
      "descriptors": [
        "ELEMENTALISTA",
        "ATAQUE",
        "ELEMENTAL",
        "MANOBRA",
        "MÁGICO"
      ],
      "range": "9 m (6 q).",
      "target": "uma criatura em alcance",
      "duration": "instantânea",
      "attack": "mágico vs DES.",
      "hit": "1d10 pontos de dano do tipo do elemento com o qual você está em afinidade.",
      "miss": "metade do dano.",
      "special": "você precisa estar em afinidade elemental para usar essa habilidade.",
      "summary": "1d10 pontos de dano do tipo do elemento com o qual você está em afinidade."
    },
    {
      "id": "card-elementalista-2",
      "name": "Engolfo Elemental",
      "execution": "acao_bonus",
      "epCost": 0,
      "descriptors": [
        "MANOBRA",
        "ELEMENTALISTA",
        "ELEMENTAL"
      ],
      "target": "você.",
      "duration": "até o final do seu próximo turno",
      "effect": "sempre que for acertado por um ATAQUE corpo a corpo, a criatura que o atacou sofre 2d6 pontos de dano do tipo do elemento com o qual você está em afinidade.",
      "special": "você precisa estar em afinidade elemental para usar essa habilidade.",
      "summary": "sempre que for acertado por um ATAQUE corpo a corpo, a criatura que o atacou sofre 2d6 pontos de dano do tipo do elemento com o qual você está em afinidade."
    },
    {
      "id": "card-elementalista-3",
      "name": "Expandir Aura Elemental",
      "execution": "acao_bonus",
      "epCost": 0,
      "descriptors": [
        "ELEMENTALISTA",
        "ELEMENTAL",
        "ASPECTO"
      ],
      "range": "pessoal.",
      "target": "você",
      "duration": "instantânea",
      "effect": "você manifesta uma aura elemental de 3 m (2 q) de raio enquanto estiver em afinidade com o elemento. Todos os aliados dentro da aura recebem resistência ao elemento que você está em afinidade elemental. No começo do seu turno você precisa usar 1 ponto de ênfase para manter a aura ativada.",
      "special": "você precisa estar em afinidade elemental para usar essa habilidade. Você só pode usar essa habilidade uma vez por cena.",
      "summary": "você manifesta uma aura elemental de 3 m (2 q) de raio enquanto estiver em afinidade com o elemento. Todos os aliados dentro da aura recebem resistência ao elemento que você está em afinidade elemental. No começo do seu turno você precisa usar 1 ponto de ênfase para manter a aura ativada."
    },
    {
      "id": "card-elementalista-4",
      "name": "Golpe Energizado",
      "execution": "acao_bonus",
      "epCost": 0,
      "descriptors": [
        "MANOBRA",
        "ELEMENTALISTA",
        "ELEMENTAL"
      ],
      "range": "9 m (6 q).",
      "target": "uma criatura voluntária",
      "duration": "até o final do seu próximo turno",
      "effect": "o próximo ATAQUE que a criatura acertar causa +1d8 pontos de dano do tipo do elemento com o qual você está em afinidade.",
      "special": "você precisa estar em afinidade elemental para usar essa habilidade.",
      "summary": "o próximo ATAQUE que a criatura acertar causa +1d8 pontos de dano do tipo do elemento com o qual você está em afinidade."
    },
    {
      "id": "card-elementalista-5",
      "name": "Arma Elemental",
      "execution": "acao_bonus",
      "epCost": 0,
      "descriptors": [
        "MANOBRA",
        "ELEMENTALISTA",
        "ELEMENTAL"
      ],
      "range": "pessoal.",
      "target": "você",
      "duration": "uma cena",
      "effect": "você invoca uma arma na qual seja proficiente. Ela é considerada MÁGICA e tem o sigilo de 2º Grau ELEMENTAL (do tipo do elemento em afinidade), como se tivesse um fragmento imbuído. Além disso, ao acertar um ataque com ela, pode usar 1 ponto de ênfase para aumentar o dano extra causado naquele ataque em +1d6. A arma dura até o final da cena, quando se desfaz em uma inofensiva explosão do elemento da qual é feita.",
      "special": "você precisa estar em afinidade elemental para usar essa habilidade.",
      "summary": "você invoca uma arma na qual seja proficiente. Ela é considerada MÁGICA e tem o sigilo de 2º Grau ELEMENTAL (do tipo do elemento em afinidade), como se tivesse um fragmento imbuído. Além disso, ao acertar um ataque com ela, pode usar 1 ponto de ênfase para aumentar o dano extra causado naquele ataque em +1d6. A arma dura até o final da cena, quando se desfaz em uma inofensiva explosão do elemento da qual é feita."
    },
    {
      "id": "card-elementalista-6",
      "name": "Disparo de Superioridade Elemental",
      "execution": "acao_bonus",
      "epCost": 0,
      "descriptors": [
        "ELEMENTALISTA",
        "ATAQUE",
        "ELEMENTAL",
        "MANOBRA",
        "MÁGICO"
      ],
      "range": "9 m (6 q).",
      "target": "uma criatura em alcance",
      "duration": "instantânea",
      "effect": "você faz um “Ataque de Superioridade” contra o alvo, usando seu atributo-chave de conjuração em vez de FOR no ataque.",
      "special": "você precisa estar em afinidade elemental para usar essa habilidade.",
      "summary": "você faz um “Ataque de Superioridade” contra o alvo, usando seu atributo-chave de conjuração em vez de FOR no ataque."
    }
  ],
  "guerreiro-koi": [
    {
      "id": "card-guerreiro-koi-0",
      "name": "Estado de Fluidez",
      "execution": "acao_bonus",
      "epCost": 2,
      "descriptors": [
        "ESTADO DE FLUIDEZ",
        "GUERREIRO KOI",
        "ASPECTO"
      ],
      "range": "pessoal.",
      "target": "você",
      "duration": "uma cena",
      "effect": "você entra em um estado de fluidez. Enquanto estiver nesse estado, recebe os seguintes benefícios: • você pode usar CAR em vez de FOR ou DES para realizar ATAQUES com ARMAS e calcular o dano desses ataques; • você recebe proficiência em Preparo Físico; • você não pode ser alvo de “Ataques de Oportunidade” de criaturas que foram acertadas por um ATAQUE seu nesse turno.",
      "special": "você termina esse estado de fluidez se você não se movimentou pelo menos 3 m (2 q) até o final do seu turno.",
      "summary": "você entra em um estado de fluidez. Enquanto estiver nesse estado, recebe os seguintes benefícios: • você pode usar CAR em vez de FOR ou DES para realizar ATAQUES com ARMAS e calcular o dano desses ataques; • você recebe proficiência em Preparo Físico; • você não pode ser alvo de “Ataques de Oportunidade” de criaturas que foram acertadas por um ATAQUE seu nesse turno."
    },
    {
      "id": "card-guerreiro-koi-1",
      "name": "Reluzentes da Carpa",
      "execution": "reacao",
      "epCost": 1,
      "repeatableCost": true,
      "descriptors": [
        "GUERREIRO KOI",
        "TÉCNICA SECRETA"
      ],
      "range": "pessoal.",
      "target": "você.",
      "duration": "instantânea",
      "trigger": "você é alvo de um ataque contra uma de suas Proteções físicas",
      "effect": "a Proteção atacada muda para CAR.",
      "summary": "a Proteção atacada muda para CAR."
    },
    {
      "id": "card-guerreiro-koi-2",
      "name": "O Voo da Carpa",
      "execution": "acao_bonus",
      "epCost": 1,
      "repeatableCost": true,
      "descriptors": [
        "GUERREIRO KOI",
        "TÉCNICA SECRETA"
      ],
      "duration": "instantânea",
      "effect": "você se desloca até o dobro do seu deslocamento em uma direção, ganhando velocidade de vôo. Pode atravessar espaços ocupados por criaturas e objetos, desde que tenha espaço livre para pousar. Ao fazer isso, você reduz sua movimentação a 0 m até o final da rodada.",
      "summary": "você se desloca até o dobro do seu deslocamento em uma direção, ganhando velocidade de vôo. Pode atravessar espaços ocupados por criaturas e objetos, desde que tenha espaço livre para pousar. Ao fazer isso, você reduz sua movimentação a 0 m até o final da rodada.",
      "modifications": [
        {
          "costLabel": "+2 PE",
          "kind": "ADICIONA",
          "headerLabel": "+2 PE [ADICIONA]",
          "text": "Efeito: ao pousar, você faz um “Ataque Corpo a Corpo” contra uma criatura adjacente como [[EXEC:acao_livre]] ação livre."
        }
      ]
    },
    {
      "id": "card-guerreiro-koi-3",
      "name": "Invocação Carpal",
      "execution": "reacao",
      "epCost": 3,
      "descriptors": [
        "GUERREIRO KOI"
      ],
      "range": "pessoal.",
      "target": "você.",
      "duration": "instantânea",
      "trigger": "quando for alvo de um ATAQUE",
      "effect": "você aumenta a Proteção escolhida de acordo com seu bônus de proficiência. Caso o atacante erre o ataque, você se move rapidamente para um espaço desocupado adjacente ao seu, sem provocar “Ataques de Oportunidade”. No seu lugar, fica uma grande carpa esculpida em madeira, evitando um ataque que você sofreria.",
      "special": "você só pode utilizar essa habilidade uma vez por cena.",
      "summary": "você aumenta a Proteção escolhida de acordo com seu bônus de proficiência. Caso o atacante erre o ataque, você se move rapidamente para um espaço desocupado adjacente ao seu, sem provocar “Ataques de Oportunidade”. No seu lugar, fica uma grande carpa esculpida em madeira, evitando um ataque que você sofreria."
    }
  ],
  "herdeiro-ancestral": [
    {
      "id": "card-herdeiro-ancestral-0",
      "name": "Empoderamento Ancestral",
      "execution": "acao_bonus",
      "epCost": 1,
      "descriptors": [
        "HERDEIRO",
        "ASPECTO",
        "ANCESTRAL"
      ],
      "range": "pessoal.",
      "target": "você",
      "duration": "até o início do seu próximo turno",
      "effect": "você pode usar seu atributo-chave de conjuração ao invés do atributo padrão em todos os testes de atributo e ATAQUES até o início do seu próximo turno. Além disso, ataques contra suas Proteções mentais são feitas contra seu atributo-chave de conjuração.",
      "summary": "você pode usar seu atributo-chave de conjuração ao invés do atributo padrão em todos os testes de atributo e ATAQUES até o início do seu próximo turno. Além disso, ataques contra suas Proteções mentais são feitas contra seu atributo-chave de conjuração."
    },
    {
      "id": "card-herdeiro-ancestral-1",
      "name": "Dividir Herança",
      "execution": "reacao",
      "epCost": 2,
      "descriptors": [
        "HERDEIRO",
        "ANCESTRAL"
      ],
      "range": "9 m (6 q).",
      "target": "um aliado.",
      "duration": "instantânea",
      "trigger": "um aliado realiza um teste ou ATAQUE",
      "effect": "você soma o seu atributo-chave de conjuração no resultado do teste ou ATAQUE.",
      "special": "você só pode usar essa habilidade enquanto estiver sob efeito do “Empoderamento Ancestral”.",
      "summary": "você soma o seu atributo-chave de conjuração no resultado do teste ou ATAQUE."
    },
    {
      "id": "card-herdeiro-ancestral-2",
      "name": "Copiar Ancestral",
      "execution": "reacao",
      "epCost": 1,
      "descriptors": [
        "HERDEIRO",
        "ANCESTRAL"
      ],
      "range": "pessoal.",
      "target": "você.",
      "duration": "instantânea",
      "trigger": "você é alvo de um ataque de uma criatura de sua linhagem ancestral",
      "effect": "a criatura realiza o ataque com desvantagem.",
      "special": "Se o ataque falhar, você recupera o uso de sua [[EXEC:reacao]] reação.",
      "summary": "a criatura realiza o ataque com desvantagem."
    }
  ],
  "magitecnico": [
    {
      "id": "card-magitecnico-0",
      "name": "Empoderamento Magitec",
      "execution": "acao_bonus",
      "epCost": 0,
      "descriptors": [
        "MAGITÉCNICO"
      ],
      "range": "toque.",
      "target": "um objeto mundano",
      "duration": "até o final do próximo descanso longo",
      "effect": "você toca um objeto mundano e empodera-o com energia magitec. O objeto torna-se uma engenhoca magitec a sua escolha (ver Capítulo 3). Se for uma arma, recebe o descritor MÁGICA.",
      "special": "você só pode usar essa habilidade uma vez por cena.",
      "summary": "você toca um objeto mundano e empodera-o com energia magitec. O objeto torna-se uma engenhoca magitec a sua escolha (ver Capítulo 3). Se for uma arma, recebe o descritor MÁGICA."
    },
    {
      "id": "card-magitecnico-1",
      "name": "Construção Rápida de Magibot",
      "execution": "acao_bonus",
      "epCost": 1,
      "descriptors": [
        "MAGITÉCNICO",
        "PROTÓTIPO",
        "CRIAÇÃO"
      ],
      "range": "9 m (6 q).",
      "target": "espaço desocupado",
      "duration": "uma cena",
      "effect": "você empodera peças magitec para criar um pequeno autômato chamado magibot. Ao ser criado, ele recupera uma carga de um item com sigilo que esteja em um espaço adjacente ao seu. Ele não age por conta própria e pode ser comandado usando uma [[EXEC:acao_bonus]] ação bônus. Ao ser comandado, o magibot desloca-se até um ponto em alcance e distrai um inimigo adjacente, concedendo vantagem para a próxima criatura que atacar o inimigo até o começo do seu próximo turno.",
      "special": "Caso tenha a “Tradição da Invocação”, você pode considerar seu magibot como sua Invocação Sintonizada.",
      "summary": "você empodera peças magitec para criar um pequeno autômato chamado magibot. Ao ser criado, ele recupera uma carga de um item com sigilo que esteja em um espaço adjacente ao seu. Ele não age por conta própria e pode ser comandado usando uma [[EXEC:acao_bonus]] ação bônus. Ao ser comandado, o magibot desloca-se até um ponto em alcance e distrai um inimigo adjacente, concedendo vantagem para a próxima criatura que atacar o inimigo até o começo do seu próximo turno."
    },
    {
      "id": "card-magitecnico-2",
      "name": "Transformação em Revólver Laminar",
      "execution": "acao_bonus",
      "epCost": 1,
      "descriptors": [
        "MAGITÉCNICO",
        "PROTÓTIPO"
      ],
      "range": "toque.",
      "target": "um revólver",
      "duration": "uma cena",
      "effect": "você transforma um revólver em uma lâmina explosiva. Enquanto estiver nesse estado, a arma tem 1,5 m (1 q) de alcance, causa 1d8 de dano e tem os descritores CORTANTE, LEVE e LETAL.",
      "special": "pela duração dessa habilidade, você pode usar uma [[EXEC:acao_bonus]] ação bônus para trocar entre a forma de revólver e lâmina explosiva. Sempre que voltar para a forma de revólver, você recarrega a arma sem consumir munição.",
      "summary": "você transforma um revólver em uma lâmina explosiva. Enquanto estiver nesse estado, a arma tem 1,5 m (1 q) de alcance, causa 1d8 de dano e tem os descritores CORTANTE, LEVE e LETAL."
    },
    {
      "id": "card-magitecnico-3",
      "name": "Acoplar Gancho de Deslocamento",
      "execution": "acao_bonus",
      "epCost": 1,
      "descriptors": [
        "MAGITÉCNICO",
        "PROTÓTIPO"
      ],
      "range": "toque.",
      "target": "uma arma que você é proficiente, com o descritor DISPARÁVEL ou ARREMESSÁVEL.",
      "duration": "uma cena",
      "effect": "você acopla uma corda mágica de 12 metros à arma ou à munição. Ao realizar um ATAQUE com a ARMA, é possível, como parte da ação de ataque, mover-se na direção do disparo da mesma forma que faria se estivesse utilizando seu deslocamento normal. Se o alvo estiver a até 12 metros e você acertá-lo, a corda fixa-se nele, permitindo que você execute um “Ataque de Superioridade” para derrubá-lo como uma [[EXEC:acao_livre]] ação livre. O alvo pode soltar-se da corda com uma [[EXEC:acao_bonus]] ação bônus.",
      "summary": "você acopla uma corda mágica de 12 metros à arma ou à munição. Ao realizar um ATAQUE com a ARMA, é possível, como parte da ação de ataque, mover-se na direção do disparo da mesma forma que faria se estivesse utilizando seu deslocamento normal. Se o alvo estiver a até 12 metros e você acertá-lo, a corda fixa-se nele, permitindo que você execute um “Ataque de Superioridade” para derrubá-lo como uma [[EXEC:acao_livre]] ação livre. O alvo pode soltar-se da corda com uma [[EXEC:acao_bonus]] ação bônus."
    }
  ],
  "malandro": [
    {
      "id": "card-malandro-0",
      "name": "Finta Maliciosa",
      "execution": "acao_bonus",
      "epCost": 1,
      "descriptors": [
        "MALANDRO"
      ],
      "range": "9 m (6 q)",
      "target": "uma criatura",
      "duration": "até o início do seu próximo turno",
      "attack": "CAR (Malandragem) vs SAB.",
      "hit": "o alvo fica Desprotegido (físico).",
      "special": "o alvo só recebe essa condição contra seus ATAQUES.",
      "summary": "o alvo fica Desprotegido (físico)."
    }
  ],
  "mestre-das-feras": [
    {
      "id": "card-mestre-das-feras-0",
      "name": "Comandar Companheiro",
      "execution": "acao_bonus",
      "epCost": 1,
      "descriptors": [
        "MESTRE DAS FERAS",
        "VOZ"
      ],
      "range": "18 m (12 q).",
      "target": "um companheiro animal em alcance",
      "summary": "você comanda um companheiro animal em alcance usando um de seus Comandos Ferais (como Atacar e Machucar).",
      "modifications": [
        {
          "costLabel": "Atacar e Machucar +0 PE",
          "kind": "MUDA",
          "headerLabel": "Atacar e Machucar +0 PE [MUDA]",
          "text": "Ataque: mágico vs DES. Dano: 1d10 pontos de dano de acordo com o ataque do companheiro. Efeito: seu companheiro realiza um ataque contra uma criatura adjacente. Especial: esse ataque é modificado de acordo com a criatura escolhida (ver Capítulo 8)."
        }
      ]
    },
    {
      "id": "card-mestre-das-feras-1",
      "name": "Acalmar ou atormentar (Criatura)",
      "execution": "acao",
      "epCost": 2,
      "descriptors": [
        "MESTRE DAS FERAS",
        "ENCANTAMENTO",
        "VOZ"
      ],
      "range": "9 m (6 q).",
      "target": "uma criatura do tipo escolhido em alcance",
      "duration": "uma cena",
      "attack": "mágico vs. SAB.",
      "effect": "o alvo fica Enfeitiçado ou Amedrontado.",
      "summary": "o alvo fica Enfeitiçado ou Amedrontado."
    },
    {
      "id": "card-mestre-das-feras-2",
      "name": "Conexão Poderosa",
      "execution": "acao",
      "epCost": 4,
      "descriptors": [
        "MESTRE DAS FERAS"
      ],
      "range": "toque.",
      "target": "um companheiro animal.",
      "duration": "uma cena",
      "effect": "enquanto o alvo estiver em até 18 m (12 q) de você, ele ganha um bônus de +1 em todas as Proteções e 2 cargas de vida adicionais. Além disso, ele causa dano adicional igual ao seu bônus de proficiência.",
      "special": "o efeito termina se você ficar Inconsciente ou se o alvo estiver a mais de 18 m (12 q) de você.",
      "summary": "enquanto o alvo estiver em até 18 m (12 q) de você, ele ganha um bônus de +1 em todas as Proteções e 2 cargas de vida adicionais. Além disso, ele causa dano adicional igual ao seu bônus de proficiência."
    }
  ],
  "necromante": [
    {
      "id": "card-necromante-0",
      "name": "Reanimar Corpos",
      "execution": "acao_bonus",
      "epCost": 1,
      "descriptors": [
        "NECROMANTE",
        "MÁGICO",
        "CRIAÇÃO"
      ],
      "range": "6 m (4 q).",
      "target": "um espaço desocupado no alcance.",
      "duration": "até ser destruído",
      "effect": "você invoca uma criatura morta-viva chamada reanimado e ela recebe a condição Marcado.",
      "special": "Se tiver a “Tradição da Invocação”, pode considerá-lo como sua Invocação Sintonizada.",
      "summary": "você invoca uma criatura morta-viva chamada reanimado e ela recebe a condição Marcado.",
      "modifications": [
        {
          "costLabel": "+1 PE",
          "kind": "ADICIONA",
          "headerLabel": "+1 PE [ADICIONA]",
          "text": "Efeito: É possível gastar uma marca de uma criatura Marcada dentro do alcance para invocar um reanimado adicional dentro do alcance. Você pode controlar um máximo de reanimados igual ao seu bônus de proficiência."
        },
        {
          "costLabel": "+2 PE",
          "kind": "ADICIONA",
          "headerLabel": "+2 PE [ADICIONA]",
          "text": "Efeito: você usa a habilidade \"Comandar Corpos\" como [[EXEC:acao_livre]] ação livre para comandar um reanimado dentro do alcance (podendo ser inclusive um recém invocado)."
        }
      ]
    },
    {
      "id": "card-necromante-1",
      "name": "Comandar Corpos",
      "execution": "acao_bonus",
      "epCost": 0,
      "descriptors": [
        "NECROMANTE",
        "MÁGICO"
      ],
      "range": "9 m (6 q).",
      "target": "um reanimado controlado por você.",
      "duration": "uma cena",
      "attack": "mágico vs CON.",
      "hit": "1d8 pontos de dano NECRÓTICO.",
      "effect": "o reanimado realiza um ataque contra uma criatura adjacente.",
      "summary": "o reanimado realiza um ataque contra uma criatura adjacente.",
      "modifications": [
        {
          "costLabel": "+1 PE",
          "kind": "ADICIONA",
          "headerLabel": "+1 PE [ADICIONA]",
          "text": "Alvo: você afeta mais um reanimado controlado por você. É possível aplicar essa modificação mais de uma vez."
        }
      ]
    },
    {
      "id": "card-necromante-2",
      "name": "Necromancia Aprimorada",
      "execution": "acao_bonus",
      "epCost": 2,
      "descriptors": [
        "NECROMANTE",
        "MÁGICO"
      ],
      "range": "9 m (6 q).",
      "target": "um reanimado controlado por você",
      "effect": "você pode consumir qualquer número de marcas de criaturas em até 18 m (12 q) de você para aprimorar qualquer número de reanimados que você controle. Você escolhe como distribuir as melhorias por marca. Veja a tabela “Reanimado Aprimorado” para mais informações.",
      "summary": "você pode consumir qualquer número de marcas de criaturas em até 18 m (12 q) de você para aprimorar qualquer número de reanimados que você controle. Você escolhe como distribuir as melhorias por marca. Veja a tabela “Reanimado Aprimorado” para mais informações."
    },
    {
      "id": "card-necromante-3",
      "name": "Absorver Trevas",
      "execution": "acao",
      "epCost": 1,
      "repeatableCost": true,
      "descriptors": [
        "NECROMANTE",
        "MÁGICO"
      ],
      "range": "9 m (6 q).",
      "target": "Qualquer quantidade de Reanimados no alcance",
      "effect": "você destrói os reanimados e recebe um número de pontos de vida temporários igual à 5 vezes a quantidade de marcas aplicadas neles.",
      "summary": "você destrói os reanimados e recebe um número de pontos de vida temporários igual à 5 vezes a quantidade de marcas aplicadas neles."
    },
    {
      "id": "card-necromante-4",
      "name": "Armadura de Ossos",
      "execution": "acao_livre",
      "epCost": 2,
      "descriptors": [
        "NECROMANTE",
        "MÁGICO"
      ],
      "range": "18 m (12 q).",
      "target": "um reanimado",
      "duration": "uma cena",
      "effect": "você consome o alvo. Ele é destruído automaticamente e você recebe +1 de redução para cada marca gasta nele. Esse valor é limitado pelo seu bônus de proficiência e não acumula com a redução fornecida por armaduras e escudos.",
      "special": "você só pode usar essa habilidade uma vez por cena.",
      "summary": "você consome o alvo. Ele é destruído automaticamente e você recebe +1 de redução para cada marca gasta nele. Esse valor é limitado pelo seu bônus de proficiência e não acumula com a redução fornecida por armaduras e escudos."
    },
    {
      "id": "card-necromante-5",
      "name": "Explosão de Cadáver",
      "execution": "reacao",
      "epCost": 1,
      "descriptors": [
        "NECROMANTE",
        "MÁGICO",
        "ATAQUE",
        "NECRÓTICO"
      ],
      "range": "18 m (12 q).",
      "target": "criaturas em até 3 m do reanimado destruído.",
      "duration": "instantânea",
      "trigger": "um reanimado dentro do alcance perde sua última carga de vida.",
      "attack": "mágico vs CON",
      "hit": "5d6 pontos de dano necrótico.",
      "summary": "5d6 pontos de dano necrótico."
    }
  ],
  "pactuado": [
    {
      "id": "card-pactuado-0",
      "name": "Transmutar Pacto em Arma",
      "execution": "acao_bonus",
      "epCost": 2,
      "descriptors": [
        "PACTUADO",
        "MÁGICO"
      ],
      "range": "toque.",
      "target": "um objeto mundano que você esteja empunhando.",
      "duration": "uma cena",
      "effect": "você canaliza a força do seu patrono no objeto. Ele se transforma numa arma que você seja proficiente e você pode usar seu atributo-chave de conjuração, em vez de FOR ou DES, para as jogadas de ATAQUE e dano com ela.",
      "summary": "você canaliza a força do seu patrono no objeto. Ele se transforma numa arma que você seja proficiente e você pode usar seu atributo-chave de conjuração, em vez de FOR ou DES, para as jogadas de ATAQUE e dano com ela.",
      "modifications": [
        {
          "costLabel": "+0 PE",
          "kind": "ADICIONA",
          "headerLabel": "+0 PE [ADICIONA]",
          "text": "Efeito: você pode dever mais uma obrigação menor para receber vantagem no primeiro ataque que fizer com a arma na cena."
        },
        {
          "costLabel": "+0 PE",
          "kind": "MUDA",
          "headerLabel": "+0 PE [MUDA]",
          "text": "Efeito: você toca uma arma mágica em que seja proficiente. Ela é consumida por chamas sinistras e sempre que usar essa habilidade, o objeto se transforma nela. Caso ela possua cargas, você recupera 1 carga da arma."
        }
      ]
    },
    {
      "id": "card-pactuado-1",
      "name": "Alvo do Pacto",
      "execution": "acao_bonus",
      "epCost": 3,
      "descriptors": [
        "PACTUADO",
        "MÁGICO"
      ],
      "range": "9 m (6 q).",
      "target": "uma criatura",
      "duration": "uma cena",
      "effect": "o alvo fica Marcado. seus ataques contra alvos Marcados recebem alguns benefícios: • você soma seu bônus de proficiência ao dano de ATAQUES com ARMA que tenham ele como alvo; • qualquer ATAQUE que fizer contra ele considera um resultado de 19 ou 20 no dado como crítico;",
      "special": "Se usar essa habilidade novamente, o alvo do uso anterior deixa de estar Marcado.",
      "summary": "o alvo fica Marcado. seus ataques contra alvos Marcados recebem alguns benefícios: • você soma seu bônus de proficiência ao dano de ATAQUES com ARMA que tenham ele como alvo; • qualquer ATAQUE que fizer contra ele considera um resultado de 19 ou 20 no dado como crítico;"
    }
  ],
  "protetor-dos-ermos": [
    {
      "id": "card-protetor-dos-ermos-0",
      "name": "Forma Híbrida",
      "execution": "acao_bonus",
      "epCost": 1,
      "descriptors": [
        "PROTETOR DOS ERMOS",
        "ASPECTO"
      ],
      "range": "pessoal.",
      "target": "você",
      "duration": "uma cena",
      "effect": "você transforma seu corpo em uma forma híbrida. Enquanto está nessa forma, você recebe uma quantidade das seguintes características animalescas igual ao seu bônus de proficiência: • +2 em testes de ATAQUE; • Você manifesta armas naturais. Elas causam 1d8 pontos de dano PERFURANTE e têm os descritores LEVE e SUPERIOR. • +10 pontos de vida temporários; • Vantagem em testes de SAB para rastrear; • Vantagem em testes de DES para esgueirar-se furtivamente; • Seu deslocamento aumenta em +3 m (2 q); • Sua área de ameaça e alcance de magias de toque aumenta em +1,5 m (1 q).",
      "summary": "você transforma seu corpo em uma forma híbrida. Enquanto está nessa forma, você recebe uma quantidade das seguintes características animalescas igual ao seu bônus de proficiência: • +2 em testes de ATAQUE; • Você manifesta armas naturais. Elas causam 1d8 pontos de dano PERFURANTE e têm os descritores LEVE e SUPERIOR. • +10 pontos de vida temporários; • Vantagem em testes de SAB para rastrear; • Vantagem em testes de DES para esgueirar-se furtivamente; • Seu deslocamento aumenta em +3 m (2 q); • Sua área de ameaça e alcance de magias de toque aumenta em +1,5 m (1 q)."
    },
    {
      "id": "card-protetor-dos-ermos-1",
      "name": "Marca de Caça",
      "execution": "acao_bonus",
      "epCost": 2,
      "descriptors": [
        "PROTETOR DOS ERMOS"
      ],
      "range": "9 m (6 q).",
      "target": "uma criatura",
      "duration": "uma cena",
      "effect": "você deixa o alvo Marcado.",
      "special": "se o alvo Marcado dessa maneira for eliminado, você pode usar uma [[EXEC:acao_livre]] ação livre para deixar outra criatura em até 9 m (6 q) Marcada.",
      "summary": "você deixa o alvo Marcado.",
      "modifications": [
        {
          "costLabel": "+2 PE",
          "kind": "ADICIONA",
          "headerLabel": "+2 PE [ADICIONA]",
          "text": "Especial: Os dados de danos mudam para 1d8 (1d10 se estiver em um terreno escolhido)."
        },
        {
          "costLabel": "+3 PE",
          "kind": "ADICIONA",
          "headerLabel": "+3 PE [ADICIONA]",
          "text": "Especial: você dobra os dados de dano adicionados por essa habilidade caso o alvo esteja Machucado."
        }
      ]
    }
  ],
  "pugilista": [
    {
      "id": "card-pugilista-0",
      "name": "Rápido como um Raio",
      "execution": "acao_livre",
      "epCost": 1,
      "descriptors": [
        "PUGILISTA"
      ],
      "range": "pessoal.",
      "target": "você",
      "trigger": "você faz um ATAQUE com seu ataque desarmado",
      "effect": "você realiza um “Ataque corpo a corpo” adicional com seu ataque desarmado como uma [[EXEC:acao_livre]] ação livre contra uma criatura dentro da sua área de ameaça.",
      "special": "só é possível realizar esse ataque extra uma quantidade de vezes por rodada igual ao seu bônus de proficiência e seu custo aumenta em 1 ponto de ênfase para cada vez que for utilizado na mesma rodada.",
      "summary": "você realiza um “Ataque corpo a corpo” adicional com seu ataque desarmado como uma [[EXEC:acao_livre]] ação livre contra uma criatura dentro da sua área de ameaça."
    },
    {
      "id": "card-pugilista-1",
      "name": "Apanhar e Continuar",
      "execution": "reacao",
      "epCost": 1,
      "repeatableCost": true,
      "descriptors": [
        "PUGILISTA"
      ],
      "range": "pessoal.",
      "target": "você",
      "trigger": "você é alvo de um ATAQUE contra sua CON ou DES",
      "effect": "o ATAQUE é feito contra sua FOR.",
      "summary": "o ATAQUE é feito contra sua FOR."
    },
    {
      "id": "card-pugilista-2",
      "name": "Voadora!",
      "execution": "acao",
      "epCost": 2,
      "descriptors": [
        "PUGILISTA",
        "ATAQUE"
      ],
      "range": "seu deslocamento",
      "target": "uma criatura",
      "attack": "desarmado vs DES.",
      "hit": "você causa dano de acordo com seu ataque desarmado e o alvo fica Caído. Caso tenha a característica “Ataque em Sequência” você pode fazer um ou mais ataques adicionais depois que o alvo cair (de acordo com a quantidade de ataques dessa habilidade).",
      "summary": "você causa dano de acordo com seu ataque desarmado e o alvo fica Caído. Caso tenha a característica “Ataque em Sequência” você pode fazer um ou mais ataques adicionais depois que o alvo cair (de acordo com a quantidade de ataques dessa habilidade)."
    }
  ],
  "vendedor-ambulante": [
    {
      "id": "card-vendedor-ambulante-0",
      "name": "Manipular Treco",
      "execution": "acao_bonus",
      "epCost": 1,
      "descriptors": [
        "VENDEDOR AMBULANTE"
      ],
      "range": "toque.",
      "target": "um treco",
      "duration": "instantânea",
      "effect": "você saca e usa um treco. A não ser que esteja especificado o contrário, o efeito do treco dura até o final da cena e qualquer ATAQUE feito com ele é um ATAQUE MÁGICO.",
      "special": "você é proficiente nesses ataques.",
      "summary": "você saca e usa um treco. A não ser que esteja especificado o contrário, o efeito do treco dura até o final da cena e qualquer ATAQUE feito com ele é um ATAQUE MÁGICO."
    }
  ]
};

export const OFFICIAL_TALENT_ABILITY_CARDS: Readonly<Record<string, AbilityBlock>> = {
  "assassino-reputado": {
    "id": "card-assassino-reputado",
    "name": "Encarada Mortífera",
    "execution": "acao_livre",
    "epCost": 2,
    "descriptors": [
      "ASSASSINO",
      "MEDO"
    ],
    "range": "9 m (6 q).",
    "target": "uma criatura que esteja Envenenada ou Desprotegida",
    "duration": "até o final do seu próximo turno",
    "attack": "mágico vs SAB",
    "hit": "o alvo fica Amedrontado até o final do seu próximo turno. Só é possível usar essa habilidade uma vez por rodada",
    "summary": "o alvo fica Amedrontado até o final do seu próximo turno. Só é possível usar essa habilidade uma vez por rodada"
  },
  "comandante-do-jeito-treinou": {
    "id": "card-comandante-do-jeito-treinou",
    "name": "Provocação Tática",
    "execution": "reacao",
    "epCost": 1,
    "descriptors": [
      "COMANDANTE",
      "VOZ"
    ],
    "range": "3 m (2 q).",
    "target": "uma criatura.",
    "duration": "até o início do seu próximo turno",
    "trigger": "o alvo realiza um ATAQUE que não inclua você como alvo",
    "hit": "o alvo fica Provocado. Enquanto o alvo estiver Provocado dessa maneira ele sofre dano adicional igual seu bônus de proficiência.",
    "summary": "o alvo fica Provocado. Enquanto o alvo estiver Provocado dessa maneira ele sofre dano adicional igual seu bônus de proficiência."
  },
  "comandante-aliados-protegidos": {
    "id": "card-comandante-aliados-protegidos",
    "name": "Reforço Tático",
    "execution": "reacao",
    "epCost": 2,
    "descriptors": [
      "COMANDANTE",
      "VOZ"
    ],
    "range": "9 m (6 q).",
    "target": "uma criatura",
    "duration": "instantânea",
    "trigger": "o alvo falha em um teste de ATAQUE",
    "effect": "o alvo pode fazer o ATAQUE novamente.",
    "special": "você só pode usar essa habilidade uma vez por alvo na mesma cena.",
    "summary": "o alvo pode fazer o ATAQUE novamente."
  },
  "koi-olhos-puro": {
    "id": "card-koi-olhos-puro",
    "name": "Invocação Carpal",
    "execution": "reacao",
    "epCost": 3,
    "descriptors": [
      "GUERREIRO KOI"
    ],
    "range": "pessoal.",
    "target": "você.",
    "duration": "instantânea",
    "trigger": "quando for alvo de um ATAQUE",
    "effect": "você aumenta a Proteção escolhida de acordo com seu bônus de proficiência. Caso o atacante erre o ataque, você se move rapidamente para um espaço desocupado adjacente ao seu, sem provocar “Ataques de Oportunidade”. No seu lugar, fica uma grande carpa esculpida em madeira, evitando um ataque que você sofreria.",
    "special": "você só pode utilizar essa habilidade uma vez por cena.",
    "summary": "você aumenta a Proteção escolhida de acordo com seu bônus de proficiência. Caso o atacante erre o ataque, você se move rapidamente para um espaço desocupado adjacente ao seu, sem provocar “Ataques de Oportunidade”. No seu lugar, fica uma grande carpa esculpida em madeira, evitando um ataque que você sofreria."
  },
  "herdeiro-heranca-compartilhada": {
    "id": "card-herdeiro-heranca-compartilhada",
    "name": "Dividir Herança",
    "execution": "reacao",
    "epCost": 2,
    "descriptors": [
      "HERDEIRO",
      "ANCESTRAL"
    ],
    "range": "9 m (6 q).",
    "target": "um aliado.",
    "duration": "instantânea",
    "trigger": "um aliado realiza um teste ou ATAQUE",
    "effect": "você soma o seu atributo-chave de conjuração no resultado do teste ou ATAQUE.",
    "special": "você só pode usar essa habilidade enquanto estiver sob efeito do “Empoderamento Ancestral”.",
    "summary": "você soma o seu atributo-chave de conjuração no resultado do teste ou ATAQUE."
  },
  "herdeiro-imitacao": {
    "id": "card-herdeiro-imitacao",
    "name": "Copiar Ancestral",
    "execution": "reacao",
    "epCost": 1,
    "descriptors": [
      "HERDEIRO",
      "ANCESTRAL"
    ],
    "range": "pessoal.",
    "target": "você.",
    "duration": "instantânea",
    "trigger": "você é alvo de um ataque de uma criatura de sua linhagem ancestral",
    "effect": "a criatura realiza o ataque com desvantagem.",
    "special": "Se o ataque falhar, você recupera o uso de sua [[EXEC:reacao]] reação.",
    "summary": "a criatura realiza o ataque com desvantagem."
  },
  "necromante-drenar": {
    "id": "card-necromante-drenar",
    "name": "Absorver Trevas",
    "execution": "acao",
    "epCost": 1,
    "repeatableCost": true,
    "descriptors": [
      "NECROMANTE",
      "MÁGICO"
    ],
    "range": "9 m (6 q).",
    "target": "Qualquer quantidade de Reanimados no alcance",
    "effect": "você destrói os reanimados e recebe um número de pontos de vida temporários igual à 5 vezes a quantidade de marcas aplicadas neles.",
    "summary": "você destrói os reanimados e recebe um número de pontos de vida temporários igual à 5 vezes a quantidade de marcas aplicadas neles."
  },
  "necromante-protecao-ossea": {
    "id": "card-necromante-protecao-ossea",
    "name": "Armadura de Ossos",
    "execution": "acao_livre",
    "epCost": 2,
    "descriptors": [
      "NECROMANTE",
      "MÁGICO"
    ],
    "range": "18 m (12 q).",
    "target": "um reanimado",
    "duration": "uma cena",
    "effect": "você consome o alvo. Ele é destruído automaticamente e você recebe +1 de redução para cada marca gasta nele. Esse valor é limitado pelo seu bônus de proficiência e não acumula com a redução fornecida por armaduras e escudos.",
    "special": "você só pode usar essa habilidade uma vez por cena.",
    "summary": "você consome o alvo. Ele é destruído automaticamente e você recebe +1 de redução para cada marca gasta nele. Esse valor é limitado pelo seu bônus de proficiência e não acumula com a redução fornecida por armaduras e escudos."
  },
  "necromante-explosivo": {
    "id": "card-necromante-explosivo",
    "name": "Explosão de Cadáver",
    "execution": "reacao",
    "epCost": 1,
    "descriptors": [
      "NECROMANTE",
      "MÁGICO",
      "ATAQUE",
      "NECRÓTICO"
    ],
    "range": "18 m (12 q).",
    "target": "criaturas em até 3 m do reanimado destruído.",
    "duration": "instantânea",
    "trigger": "um reanimado dentro do alcance perde sua última carga de vida.",
    "attack": "mágico vs CON",
    "hit": "5d6 pontos de dano necrótico.",
    "summary": "5d6 pontos de dano necrótico."
  },
  "pactuado-marcado": {
    "id": "card-pactuado-marcado",
    "name": "Alvo do Pacto",
    "execution": "acao_bonus",
    "epCost": 3,
    "descriptors": [
      "PACTUADO",
      "MÁGICO"
    ],
    "range": "9 m (6 q).",
    "target": "uma criatura",
    "duration": "uma cena",
    "effect": "o alvo fica Marcado. seus ataques contra alvos Marcados recebem alguns benefícios: • você soma seu bônus de proficiência ao dano de ATAQUES com ARMA que tenham ele como alvo; • qualquer ATAQUE que fizer contra ele considera um resultado de 19 ou 20 no dado como crítico;",
    "special": "Se usar essa habilidade novamente, o alvo do uso anterior deixa de estar Marcado.",
    "summary": "o alvo fica Marcado. seus ataques contra alvos Marcados recebem alguns benefícios: • você soma seu bônus de proficiência ao dano de ATAQUES com ARMA que tenham ele como alvo; • qualquer ATAQUE que fizer contra ele considera um resultado de 19 ou 20 no dado como crítico;"
  },
  "pugilista-chutao": {
    "id": "card-pugilista-chutao",
    "name": "Voadora!",
    "execution": "acao",
    "epCost": 2,
    "descriptors": [
      "PUGILISTA",
      "ATAQUE"
    ],
    "range": "seu deslocamento",
    "target": "uma criatura",
    "attack": "desarmado vs DES.",
    "hit": "você causa dano de acordo com seu ataque desarmado e o alvo fica Caído. Caso tenha a característica “Ataque em Sequência” você pode fazer um ou mais ataques adicionais depois que o alvo cair (de acordo com a quantidade de ataques dessa habilidade).",
    "summary": "você causa dano de acordo com seu ataque desarmado e o alvo fica Caído. Caso tenha a característica “Ataque em Sequência” você pode fazer um ou mais ataques adicionais depois que o alvo cair (de acordo com a quantidade de ataques dessa habilidade)."
  }
};
