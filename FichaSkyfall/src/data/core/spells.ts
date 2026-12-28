import type { SpellDefinition } from '@/types';

/** Catálogo oficial das 90 magias do Livro Básico de Skyfall RPG 1.0 (Capítulo 4, p. 269–302). */
export const CORE_SPELLS: readonly SpellDefinition[] = [
  {
    "id": "abraco-da-noite",
    "name": "Abraço da Noite",
    "layer": "truque",
    "type": "controle",
    "packId": "core",
    "epCost": 0,
    "execution": "acao",
    "range": "toque.",
    "target": "uma criatura",
    "duration": "uma cena (concentração)",
    "components": "V, S, M.",
    "descriptors": [
      "TRUQUE",
      "CONTROLE",
      "MÁGICO"
    ],
    "flavor": "Você invoca poderes da noite e das sombras criando um vínculo entre a criatura afetada e a escuridão.",
    "effect": "a criatura afetada recebe vantagem em testes de DES relacionados à furtividade pela duração da magia.",
    "description": "Efeito: a criatura afetada recebe vantagem em testes de DES relacionados à furtividade pela duração da magia.",
    "modifications": [
      {
        "costLabel": "+1 PC",
        "kind": "MUDA",
        "text": "Duração: uma cena"
      }
    ]
  },
  {
    "id": "barreira-de-protecao",
    "name": "Barreira de Proteção",
    "layer": "truque",
    "type": "controle",
    "packId": "core",
    "epCost": 0,
    "execution": "acao",
    "range": "toque.",
    "target": "uma criatura voluntária",
    "duration": "uma cena",
    "components": "V, S, M",
    "descriptors": [
      "TRUQUE",
      "CONTROLE",
      "SUPORTE",
      "MÁGICO"
    ],
    "flavor": "Uma barreira mágica de proteção se forma em volta da criatura, protegendo-a de ataques.",
    "effect": "o alvo fica Protegido contra o próximo ataque que sofrer.",
    "description": "Efeito: o alvo fica Protegido contra o próximo ataque que sofrer.",
    "modifications": [
      {
        "costLabel": "+1 PC",
        "kind": "MUDA",
        "text": "Execução: [[EXEC:acao_bonus]] ação bônus Alcance: 3 m (2 q)"
      }
    ]
  },
  {
    "id": "drenar-fortitude",
    "name": "Drenar Fortitude",
    "layer": "truque",
    "type": "controle",
    "packId": "core",
    "epCost": 0,
    "execution": "reacao",
    "range": "9 m (6 q).",
    "target": "você.",
    "duration": "instantânea.",
    "components": "V, S",
    "trigger": "uma criatura em alcance morreu",
    "descriptors": [
      "TRUQUE",
      "CONTROLE",
      "MÁGICO"
    ],
    "flavor": "Você evoca uma névoa necrótica na direção do corpo de uma criatura e drena o que resta de sua vitalidade.",
    "effect": "o alvo recebe 5 pontos de vida temporários.",
    "special": "uma criatura só pode ser alvo deste truque uma vez por descanso.",
    "description": "Efeito: o alvo recebe 5 pontos de vida temporários. Especial: uma criatura só pode ser alvo deste truque uma vez por descanso.",
    "modifications": [
      {
        "costLabel": "+1 PC",
        "kind": "MUDA",
        "text": "Alvo: criaturas à sua escolha."
      }
    ]
  },
  {
    "id": "orientacao",
    "name": "Orientação",
    "layer": "truque",
    "type": "controle",
    "packId": "core",
    "epCost": 0,
    "execution": "acao",
    "range": "toque.",
    "target": "uma criatura voluntária",
    "duration": "uma cena (concentração)",
    "components": "V, S.",
    "descriptors": [
      "TRUQUE",
      "CONTROLE",
      "MÁGICO",
      "SUPORTE"
    ],
    "flavor": "Você usa sua magia para prestar auxílio em um momento de dificuldade.",
    "effect": "uma vez antes de a magia terminar, o alvo pode jogar um d4 e somar o número obtido a um teste de atributo à escolha dele. Ele pode jogar o dado antes ou depois de fazer o teste. A magia, então, encerra.",
    "description": "Efeito: uma vez antes de a magia terminar, o alvo pode jogar um d4 e somar o número obtido a um teste de atributo à escolha dele. Ele pode jogar o dado antes ou depois de fazer o teste. A magia, então, encerra.",
    "modifications": [
      {
        "costLabel": "+1 PC",
        "kind": "MUDA",
        "text": "Alcance: 9 m (6 q). Duração: uma cena."
      }
    ]
  },
  {
    "id": "resistencia-de-ruedim",
    "name": "Resistência de Ruedim",
    "layer": "truque",
    "type": "controle",
    "packId": "core",
    "epCost": 0,
    "execution": "acao",
    "range": "toque.",
    "target": "uma criatura voluntária",
    "duration": "uma cena (concentração)",
    "components": "V, S, M.",
    "descriptors": [
      "TRUQUE",
      "CONTROLE",
      "MÁGICO",
      "SUPORTE"
    ],
    "flavor": "A força protetora de Ruedim é manifestada por meio do Arcanum, protegendo você ou um aliado.",
    "effect": "você toca uma criatura voluntária. Uma vez antes da magia terminar, o alvo pode jogar 1d4 e subtrair o número obtido de um ATAQUE que sofreria. Ele pode jogar o dado antes ou depois de saber o resultado do ataque. A magia, então, se encerra.",
    "description": "Efeito: você toca uma criatura voluntária. Uma vez antes da magia terminar, o alvo pode jogar 1d4 e subtrair o número obtido de um ATAQUE que sofreria. Ele pode jogar o dado antes ou depois de saber o resultado do ataque. A magia, então, se encerra.",
    "modifications": [
      {
        "costLabel": "+ 1 PC :",
        "kind": "MUDA",
        "text": "Alcance: 9 m (6 q). Duração: uma cena."
      }
    ]
  },
  {
    "id": "sorriso-de-sa-al",
    "name": "Sorriso de Sa’Al",
    "layer": "truque",
    "type": "controle",
    "packId": "core",
    "epCost": 0,
    "execution": "acao",
    "range": "toque.",
    "target": "uma criatura",
    "duration": "uma cena",
    "components": "V, S.",
    "descriptors": [
      "TRUQUE",
      "CONTROLE",
      "MÁGICO"
    ],
    "flavor": "Você toca uma criatura voluntária para encantá-la com a beleza da titã Sa’al’Lima.",
    "effect": "a criatura recebe vantagem no seu próximo teste de CAR.",
    "special": "uma criatura só pode receber esse benefício uma vez por cena.",
    "description": "Efeito: a criatura recebe vantagem no seu próximo teste de CAR. Especial: uma criatura só pode receber esse benefício uma vez por cena.",
    "modifications": [
      {
        "costLabel": "+1 PC :",
        "kind": "MUDA",
        "text": "Especial: a criatura recebe vantagem em todos os seus testes de CAR. A magia encerra mais cedo caso o alvo falhe em um teste de CAR."
      }
    ]
  },
  {
    "id": "corrente-psionica",
    "name": "Corrente Psiônica",
    "layer": "truque",
    "type": "ofensivo",
    "packId": "core",
    "epCost": 0,
    "execution": "acao",
    "range": "18 m (12 q).",
    "target": "uma criatura.",
    "duration": "instantânea. Ataque: mágico vs SAB",
    "components": "V",
    "descriptors": [
      "TRUQUE",
      "OFENSIVO",
      "ATAQUE",
      "PSÍQUICO",
      "MÁGICO"
    ],
    "flavor": "Você dispara uma corrente de energia psiônica que afeta a mente do alvo.",
    "hit": "o alvo sofre 1d6 de dano PSÍQUICO.",
    "description": "Acerto: o alvo sofre 1d6 de dano PSÍQUICO.",
    "modifications": [
      {
        "costLabel": ":",
        "kind": "AMPLIAR",
        "amplifyThreshold": 15,
        "text": "Acerto: além do dano você comanda o alvo a realizar uma das ações a seguir: • Pasmar: o próximo ataque que o alvo realizar até final do seu próximo turno é feito com desvantagem. • Sentar: o alvo senta no chão e fica Caído. • Largar: o alvo solta quaisquer itens que esteja empunhando."
      },
      {
        "costLabel": "[RASA]:",
        "kind": "ADICIONA",
        "text": "Acerto: +1d6 pontos de dano PSÍQUICO"
      },
      {
        "costLabel": "[PROFUNDA]:",
        "kind": "ADICIONA",
        "text": "Acerto: +2d6 pontos de dano PSÍQUICO"
      },
      {
        "costLabel": "+1 PC :",
        "kind": "MUDA",
        "text": "Ampliar 10+"
      }
    ]
  },
  {
    "id": "disparo-arcano",
    "name": "Disparo Arcano",
    "layer": "truque",
    "type": "ofensivo",
    "packId": "core",
    "epCost": 0,
    "execution": "acao",
    "range": "18 m (12 q).",
    "target": "uma criatura.",
    "duration": "instantânea. Ataque: mágico vs FOR",
    "components": "V, S, M",
    "descriptors": [
      "TRUQUE",
      "OFENSIVO",
      "ATAQUE",
      "MÁGICO",
      "ENERGÉTICO"
    ],
    "flavor": "Você atira força mágica, na forma de um disparo arcano.",
    "hit": "1d10 pontos de dano ENERGÉTICO.",
    "description": "Acerto: 1d10 pontos de dano ENERGÉTICO.",
    "modifications": [
      {
        "costLabel": "[RASA]",
        "kind": "ADICIONA",
        "text": "Especial: você pode lançar um disparo adicional logo após lançar o primeiro, como parte da mesma ação. É necessário repetir o teste de ataque e é permitido escolher um novo alvo."
      },
      {
        "costLabel": "[PROFUNDA]",
        "kind": "ADICIONA",
        "text": "Especial: você pode lançar dois disparos adicionais logo após lançar o primeiro, como parte da mesma ação. É necessário repetir o teste de ataque para cada disparo e é permitido escolher um novo alvo para cada um."
      },
      {
        "costLabel": "+1 PC",
        "kind": "ADICIONA",
        "text": "Acerto: o alvo é empurrado 3 m (2 q) ou tem seu deslocamento reduzido em 3 m (2 q) até o final de seu próximo turno."
      }
    ]
  },
  {
    "id": "lamina-cosmica",
    "name": "Lâmina Cósmica",
    "layer": "truque",
    "type": "ofensivo",
    "packId": "core",
    "epCost": 0,
    "execution": "acao",
    "range": "toque.",
    "target": "uma arma que você esteja empunhando",
    "duration": "instantânea",
    "components": "V, M.",
    "descriptors": [
      "TRUQUE",
      "OFENSIVO",
      "MÁGICO"
    ],
    "flavor": "Você empodera uma arma que está empunhando e desfere um golpe capaz de recuperar sua energia vital.",
    "effect": "como parte da execução da magia, você realiza um ATAQUE com a ARMA. Se acertar, você recebe pontos de vida temporários igual a 1d4 + o atributo-chave de conjuração (além de causar dano e outros efeitos que aplicaria normalmente).",
    "description": "Efeito: como parte da execução da magia, você realiza um ATAQUE com a ARMA. Se acertar, você recebe pontos de vida temporários igual a 1d4 + o atributo-chave de conjuração (além de causar dano e outros efeitos que aplicaria normalmente).",
    "modifications": [
      {
        "costLabel": "[RASA]",
        "kind": "ADICIONA",
        "text": "Efeito: Aumenta o dano causado pela arma em +1d4 pontos de dano TROVEJANTE e os pontos de vida temporários aumentam para 1d6 + o atributo-chave de conjuração."
      },
      {
        "costLabel": "[PROFUNDA]",
        "kind": "ADICIONA",
        "text": "Efeito: Aumenta o dano causado pela arma em +1d6 pontos de dano de TROVEJANTE e os pontos de vida temporários aumentam para 1d8 + o atributo- -chave de conjuração."
      },
      {
        "costLabel": "1 PC  [AMPLIAR 15+]:",
        "kind": "ADICIONA",
        "text": "Especial: Você pode atacar uma segunda criatura no alcance da arma, também recebendo pontos de vida temporários (não cumulativos com os do primeiro ataque). Você pode aplicar essa modificação após realizar o ataque."
      }
    ]
  },
  {
    "id": "mao-esqueletica-de-brunhil",
    "name": "Mão Esquelética de Brunhil",
    "layer": "truque",
    "type": "ofensivo",
    "packId": "core",
    "epCost": 0,
    "execution": "acao",
    "range": "36 m (24 q).",
    "target": "uma criatura.",
    "duration": "uma rodada. Ataque: mágico vs CON",
    "components": "V, S",
    "descriptors": [
      "TRUQUE",
      "OFENSIVO",
      "ATAQUE",
      "NECRÓTICO",
      "MÁGICO"
    ],
    "flavor": "Você cria uma mão esquelética e fantasmagórica que se agarra uma criatura.",
    "hit": "1d8 pontos de dano NECRÓTICO e o alvo não pode recuperar pontos de vida até o final do seu próximo turno",
    "description": "Acerto: 1d8 pontos de dano NECRÓTICO e o alvo não pode recuperar pontos de vida até o final do seu próximo turno",
    "modifications": [
      {
        "costLabel": "[RASA]",
        "kind": "ADICIONA",
        "text": "Acerto: aumenta o dano causado em +1d8 pontos de dano do mesmo tipo."
      },
      {
        "costLabel": "[PROFUNDA]",
        "kind": "ADICIONA",
        "text": "Acerto: aumenta o dano causado em +2d8 pontos de dano do mesmo tipo."
      },
      {
        "costLabel": "+1 PC :",
        "kind": "MUDA",
        "text": "Duração: uma cena (concentração). Especial: no final de cada um de seus turnos, você pode refazer o ATAQUE contra uma criatura que esteja no espaço ocupado pela mão no momento em que ela foi conjurada, repetindo assim o efeito da magia A mão da Dragonesa Preta, Brunhil."
      }
    ]
  },
  {
    "id": "palminha-sagrada",
    "name": "Palminha Sagrada",
    "layer": "truque",
    "type": "ofensivo",
    "packId": "core",
    "epCost": 0,
    "execution": "acao",
    "range": "1,5 m (1 q).",
    "target": "criaturas à sua escolha",
    "duration": "instantânea. Ataque: mágico vs SAB",
    "components": "V, S.",
    "descriptors": [
      "TRUQUE",
      "OFENSIVO",
      "ATAQUE",
      "RADIANTE",
      "DIVINO",
      "MÁGICO"
    ],
    "flavor": "Você bate suas mãos acima da cabeça criando um clarão mágico de luz divina",
    "hit": "1d6 pontos de dano RADIANTE.",
    "description": "Acerto: 1d6 pontos de dano RADIANTE.",
    "modifications": [
      {
        "costLabel": "[RASA]:",
        "kind": "ADICIONA",
        "text": "Acerto: o dano muda para 1d8 pontos de dano RADIANTE e o ampliar da modificação muda para 12+."
      },
      {
        "costLabel": "[PROFUNDA]:",
        "kind": "ADICIONA",
        "text": "Acerto: o dano muda para 1d8 pontos de dano RADIANTE e o Ampliar da modificação muda para 10+."
      },
      {
        "costLabel": "+1 PC  [Ampliar 15+]:",
        "kind": "ADICIONA",
        "text": "Acerto: os alvos ficam Desorientados até o início do seu próximo turno."
      }
    ]
  },
  {
    "id": "raio-elemental",
    "name": "Raio Elemental",
    "layer": "truque",
    "type": "ofensivo",
    "packId": "core",
    "epCost": 0,
    "execution": "acao",
    "range": "18 m (12 q).",
    "target": "uma criatura.",
    "duration": "instantânea. Ataque: mágico vs DES",
    "components": "V, S",
    "descriptors": [
      "TRUQUE",
      "OFENSIVO",
      "ATAQUE",
      "ELEMENTAL",
      "MÁGICO"
    ],
    "flavor": "Você invoca a força dos elementos contra o alvo.",
    "hit": "1d8 pontos de dano do tipo escolhido. o alvo é afetado magicamente pelo elemento escolhido: • Água: O alvo tem seu deslocamento reduzido em 3 m (2 q) até o final do seu próximo turno. • Ar: o próximo ATAQUE bem-sucedido contra o alvo até final do seu próximo turno causa +1d6 pontos de dano ELÉTRICO • Fogo: o alvo fica Em Chamas. • Terra: o alvo fica Desprotegido (físico) contra o próximo ataque contra uma Proteção física que sofrer até o final do seu próximo turno.",
    "special": "ao aprender essa magia, escolha um elemento. O dano e efeito são do tipo desse elemento.",
    "description": "Acerto: 1d8 pontos de dano do tipo escolhido. o alvo é afetado magicamente pelo elemento escolhido: • Água: O alvo tem seu deslocamento reduzido em 3 m (2 q) até o final do seu próximo turno. • Ar: o próximo ATAQUE bem-sucedido contra o alvo até final do seu próximo turno causa +1d6 pontos de dano ELÉTRICO • Fogo: o alvo fica Em Chamas. • Terra: o alvo fica Desprotegido (físico) contra o próximo ataque contra uma Proteção física que sofrer até o final do seu próximo turno. Especial: ao aprender essa magia, escolha um elemento. O dano e efeito são do tipo desse elemento.",
    "modifications": [
      {
        "costLabel": "[RASA]:",
        "kind": "ADICIONA",
        "text": "Acerto: aumenta o dano causado em +1d8"
      },
      {
        "costLabel": "[PROFUNDA]:",
        "kind": "ADICIONA",
        "text": "Acerto: aumenta o dano causado em +2d8. O dano do efeito adicional muda pra 1d8 (se houver)."
      },
      {
        "costLabel": "+1 PC :",
        "kind": "ADICIONA",
        "text": "Especial: na primeira vez que o efeito adicional for acabar, você pode gastar uma [[EXEC:reacao]] reação para fazer com que ele dure mais uma rodada."
      }
    ]
  },
  {
    "id": "ilusao-menor",
    "name": "Ilusão Menor",
    "layer": "truque",
    "type": "utilitario",
    "packId": "core",
    "epCost": 0,
    "execution": "acao",
    "range": "9 m (6 q).",
    "target": "um ponto no alcance",
    "duration": "uma cena",
    "components": "S, M.",
    "descriptors": [
      "TRUQUE",
      "UTILITÁRIO",
      "CRIAÇÃO",
      "ILUSÃO",
      "MÁGICO"
    ],
    "flavor": "Você invoca uma pequena ilusão, para efeitos discretos.",
    "effect": "você cria um som ou uma imagem de um objeto. Pode ser criado um som cujo volume pode ir de um sussurro a um grito, podendo ser sua voz, a voz de outra pessoa, o som de uma criatura, um instrumento musical etc.",
    "special": "a ilusão termina se for dissipada com uma ação ou se for conjurada novamente.",
    "description": "Efeito: você cria um som ou uma imagem de um objeto. Pode ser criado um som cujo volume pode ir de um sussurro a um grito, podendo ser sua voz, a voz de outra pessoa, o som de uma criatura, um instrumento musical etc. Especial: a ilusão termina se for dissipada com uma ação ou se for conjurada novamente.",
    "modifications": [
      {
        "costLabel": "+1 PC :",
        "kind": "MUDA",
        "text": "Efeito: como o normal, mas você pode escolher criar imagem e som simultaneamente. Se uma criatura tentar examinar o som ou a imagem, ela pode usar uma [[EXEC:acao_bonus]] ação bônus para fazer um ataque de INT contra a Proteção do seu atributo-chave de conjuração. Se vencer, a criatura descobre que é uma ilusão. 4"
      }
    ]
  },
  {
    "id": "luz",
    "name": "Luz",
    "layer": "truque",
    "type": "utilitario",
    "packId": "core",
    "epCost": 0,
    "execution": "acao",
    "range": "toque.",
    "target": "um objeto que não seja maior do que 3 m (2 q) em qualquer direção",
    "duration": "até o final do próximo descanso",
    "components": "V, M.",
    "descriptors": [
      "TRUQUE",
      "UTILITÁRIO",
      "MÁGICO"
    ],
    "flavor": "Você deposita energia arcana em um objeto, fazendo com que ele passe a emitir luz.",
    "effect": "objeto emite luz plena em um raio de 6 m (4 q) e penumbra por 6 m (4 q) adicionais. A luz pode ser da cor de sua preferência. Cobrir completamente o objeto com algo opaco bloqueia a luz. O feitiço termina se você conjurá-lo novamente ou se o dissipar com uma [[EXEC:acao]] ação. Se você designar como alvo um objeto sendo carregado ou usado por uma criatura hostil, você deve acertar um ataque mágico contra a DES da criatura.",
    "description": "Efeito: objeto emite luz plena em um raio de 6 m (4 q) e penumbra por 6 m (4 q) adicionais. A luz pode ser da cor de sua preferência. Cobrir completamente o objeto com algo opaco bloqueia a luz. O feitiço termina se você conjurá-lo novamente ou se o dissipar com uma ação. Se você designar como alvo um objeto sendo carregado ou usado por uma criatura hostil, você deve acertar um ataque mágico contra a DES da criatura.",
    "modifications": [
      {
        "costLabel": "1 PC :",
        "kind": "MUDA",
        "text": "Alcance: 9 m (6 q). Alvo: quatro pontos no alcance. Efeito: você cria quatro pontos luminosos flutuantes, que se parecem com tochas, lanternas ou esferas luminosas. Eles iluminam um raio de 3 m (2 q) e podem ser movidos para um novo local a até 18 m (12 q) de você com uma [[EXEC:acao_bonus]] ação bônus. Além disso, você pode unificar ou separar os pontos como uma [[EXEC:acao_livre]] ação livre. Ao fazer isso, o raio iluminado pelos pontos é somado ou subtraído, não podendo haver mais do que quatro pontos luminosos."
      }
    ]
  },
  {
    "id": "maos-magicas",
    "name": "Mãos Mágicas",
    "layer": "truque",
    "type": "utilitario",
    "packId": "core",
    "epCost": 0,
    "execution": "acao",
    "range": "9 m (6 q).",
    "target": "ponto no alcance",
    "duration": "uma cena",
    "components": "V, S.",
    "descriptors": [
      "TRUQUE",
      "UTILITÁRIO",
      "MÁGICO",
      "CRIAÇÃO"
    ],
    "flavor": "Você cria uma mão flutuante e espectral.",
    "effect": "a mão permanece pela duração da magia ou até você dispensar com uma ação. Você pode usar sua ação para controlar a mão, que pode interagir com itens e com o ambiente. Você também pode mover ela a até 9 m (6 q) cada vez que for utilizada.",
    "special": "a mão não pode atacar, ativar itens mágicos ou carregar mais que 6 de volume. Além disso, ela desaparece se ficar a mais de 9 m (6 q) do conjurador ou se você conjurar a magia novamente.",
    "description": "Efeito: a mão permanece pela duração da magia ou até você dispensar com uma ação. Você pode usar sua ação para controlar a mão, que pode interagir com itens e com o ambiente. Você também pode mover ela a até 9 m (6 q) cada vez que for utilizada. Especial: a mão não pode atacar, ativar itens mágicos ou carregar mais que 6 de volume. Além disso, ela desaparece se ficar a mais de 9 m (6 q) do conjurador ou se você conjurar a magia novamente.",
    "modifications": [
      {
        "costLabel": "+1 PC :",
        "kind": "ADICIONA",
        "text": "Especial: a mão é Invisível a outras criaturas que não sejam você."
      }
    ]
  },
  {
    "id": "marca-de-sangue",
    "name": "Marca de Sangue",
    "layer": "truque",
    "type": "utilitario",
    "packId": "core",
    "epCost": 0,
    "execution": "especial",
    "range": "toque.",
    "target": "um objeto com até 5 de volume",
    "duration": "ver Efeito",
    "components": "V, S, M.",
    "executionDetail": "1 minuto.",
    "descriptors": [
      "TRUQUE",
      "UTILITÁRIO",
      "MÁGICO"
    ],
    "flavor": "Você toca um objeto e marca ele com um pouco de seu sangue, criando um vínculo que facilita a localização. 4",
    "effect": "enquanto o objeto estiver em até 9 m (6 q), você sabe sua localização exata, mesmo que não consiga vê-lo. A duração da marca depende de um teste de ATAQUE feito no momento que conjura a magia (CD 10 para um dia e mais um dia para cada 5 pontos que superarem a CD).",
    "description": "Efeito: enquanto o objeto estiver em até 9 m (6 q), você sabe sua localização exata, mesmo que não consiga vê-lo. A duração da marca depende de um teste de ATAQUE feito no momento que conjura a magia (CD 10 para um dia e mais um dia para cada 5 pontos que superarem a CD).",
    "modifications": [
      {
        "costLabel": "+1 PC :",
        "kind": "ADICIONA",
        "text": "Especial: se for pequeno ou menor e estiver a até 24 m (16 q), você pode usar uma reação para fazer com que ele venha voando até você (caso esteja sendo segurado, é necessário fazer um ataque mágico contra FOR do alvo). Se tiver uma mão livre, você pode pegá-lo como parte da [[EXEC:reacao]] reação, senão ele cai no mesmo espaço que você."
      }
    ]
  },
  {
    "id": "reparar",
    "name": "Reparar",
    "layer": "truque",
    "type": "utilitario",
    "packId": "core",
    "epCost": 0,
    "execution": "especial",
    "range": "toque.",
    "target": "um objeto de até 3 de volume ou criatura do tipo Constructo",
    "duration": "instantânea",
    "components": "V, S.",
    "executionDetail": "1 minuto.",
    "descriptors": [
      "TRUQUE",
      "UTILITÁRIO",
      "MÁGICO"
    ],
    "flavor": "Luzes mágicas cobrem um objeto para repará-lo ou causar fissuras a ponto de quebrá-lo.",
    "effect": "repara uma quebra ou ruptura em um objeto que você toque, como um elo de corrente quebrado, duas metades de uma chave quebrada, um manto rasgado ou um odre vazando. Se a quebra ou ruptura não for maior do que 30 centímetros em qualquer direção, é reparada sem deixar traços do dano anterior. Se usada em uma criatura do tipo Constructo, ela recupera 1d4 pontos de vida.",
    "description": "Efeito: repara uma quebra ou ruptura em um objeto que você toque, como um elo de corrente quebrado, duas metades de uma chave quebrada, um manto rasgado ou um odre vazando. Se a quebra ou ruptura não for maior do que 30 centímetros em qualquer direção, é reparada sem deixar traços do dano anterior. Se usada em uma criatura do tipo Constructo, ela recupera 1d4 pontos de vida.",
    "modifications": [
      {
        "costLabel": "+1 PC  e [ADICIONA]",
        "kind": "MUDA",
        "text": "[MUDA] Execução: [[EXEC:acao_bonus]] ação bônus. [ADICIONA] Efeito: remove o descritor QUEBRADIÇO de um equipamento."
      }
    ]
  },
  {
    "id": "transmutar-em-arma",
    "name": "Transmutar em Arma",
    "layer": "truque",
    "type": "utilitario",
    "packId": "core",
    "epCost": 0,
    "execution": "acao_bonus",
    "range": "toque",
    "target": "pedaço de madeira ou metal com até 2 de volume",
    "duration": "uma cena",
    "components": "V, S.",
    "descriptors": [
      "TRUQUE",
      "UTILITÁRIO",
      "MÁGICO"
    ],
    "flavor": "Você consegue transmutar pedaços de matéria-prima em armamentos que podem ser aprimorados.",
    "effect": "você toca um pedaço de madeira ou metal 4 para transformá-lo em uma arma simples. Pela duração da magia, o objeto é transformado em uma arma simples (à sua escolha). Ela carrega as mesmas características e descritores que a original, mas não possui valor de venda e seu dano não pode ser maior que 1d6. Seu atributo-chave de conjuração pode ser usado em vez de FOR ou DES para as jogadas de ATAQUE e dano. A magia termina se for conjurada novamente ou se você soltar a arma (mas após terminar sua ação).",
    "description": "Efeito: você toca um pedaço de madeira ou metal 4 para transformá-lo em uma arma simples. Pela duração da magia, o objeto é transformado em uma arma simples (à sua escolha). Ela carrega as mesmas características e descritores que a original, mas não possui valor de venda e seu dano não pode ser maior que 1d6. Seu atributo-chave de conjuração pode ser usado em vez de FOR ou DES para as jogadas de ATAQUE e dano. A magia termina se for conjurada novamente ou se você soltar a arma (mas após terminar sua ação).",
    "modifications": [
      {
        "costLabel": "+1 PC :",
        "kind": "ADICIONA",
        "text": "Efeito: além do normal, a arma recebe um descritor não-mágico de equipamento (à sua escolha)."
      }
    ]
  },
  {
    "id": "curar-ferimentos",
    "name": "Curar Ferimentos",
    "layer": "superficial",
    "type": "controle",
    "packId": "core",
    "epCost": 1,
    "execution": "acao",
    "range": "toque.",
    "target": "uma criatura",
    "duration": "instantânea",
    "components": "V, S.",
    "descriptors": [
      "SUPERFICIAL",
      "CONTROLE",
      "CURA",
      "MÁGICO"
    ],
    "effect": "o alvo recupera uma quantidade de pontos de vida igual a 1d8 + o seu atributo-chave de conjuração.",
    "special": "essa magia não tem efeito sobre mortos-vivos ou constructos.",
    "description": "Efeito: o alvo recupera uma quantidade de pontos de vida igual a 1d8 + o seu atributo-chave de conjuração. Especial: essa magia não tem efeito sobre mortos-vivos ou constructos.",
    "modifications": [
      {
        "costLabel": "+2 PE :",
        "kind": "ADICIONA",
        "text": "Efeito: o alvo recupera +1d8+1 pontos de vida adicionais. Você pode aplicar essa modificação quantas vezes quiser quiser"
      },
      {
        "costLabel": "+2 PE :",
        "kind": "MUDA",
        "text": "Alvo: 9 m (6 q). Biso usa a magia \"Curar Ferminetos\"."
      }
    ]
  },
  {
    "id": "elo-do-destino-de-talyiesin",
    "name": "Elo do Destino de Talyiesin",
    "layer": "superficial",
    "type": "controle",
    "packId": "core",
    "epCost": 2,
    "execution": "acao",
    "range": "toque.",
    "target": "uma criatura voluntária",
    "duration": "uma cena",
    "components": "V, S.",
    "descriptors": [
      "SUPERFICIAL",
      "CONTROLE",
      "MÁGICO"
    ],
    "flavor": "Essa magia protege uma criatura, criando uma conexão mística entre o conjurador e ela.",
    "effect": "cria-se uma conexão mística entre você e o alvo. Enquanto ele estiver a até 18 m (12 q) de você, ele ganha um bônus de +1 em todas as Proteções e tem resistência a todo tipo de dano.",
    "special": "sempre que ele sofrer dano, você sofre a mesma quantidade de dano. A magia termina se você cair a 0 pontos de vida ou se o alvo estiver a mais de 18 m (12 q) de você. Ela também termina se essa magia for conjurada novamente em qualquer uma das criaturas conectadas.",
    "description": "Efeito: cria-se uma conexão mística entre você e o alvo. Enquanto ele estiver a até 18 m (12 q) de você, ele ganha um bônus de +1 em todas as Proteções e tem resistência a todo tipo de dano. Especial: sempre que ele sofrer dano, você sofre a mesma quantidade de dano. A magia termina se você cair a 0 pontos de vida ou se o alvo estiver a mais de 18 m (12 q) de você. Ela também termina se essa magia for conjurada novamente em qualquer uma das criaturas conectadas.",
    "modifications": [
      {
        "costLabel": "+3 PE :",
        "kind": "MUDA",
        "text": "Especial: você passa a receber os mesmos bônus da magia que o alvo recebe, também causando dano a ele caso sofra dano. Além disso, sempre que uma das criaturas conectadas for alvo de um efeito que recupera pontos de vida, a outra criatura também os recupera."
      },
      {
        "costLabel": "+2 PE :",
        "kind": "MUDA",
        "text": "Alvo: duas criaturas. Efeito: em vez de você, duas criaturas são conectadas. A conjurar a magia você define qual criatura recebe os bônus e qual criatura recebe dano sem receber benefícios."
      }
    ]
  },
  {
    "id": "escudo-arcano",
    "name": "Escudo Arcano",
    "layer": "superficial",
    "type": "controle",
    "packId": "core",
    "epCost": 1,
    "execution": "reacao",
    "range": "pessoal.",
    "target": "você",
    "duration": "até o final do turno",
    "components": "V, S.",
    "descriptors": [
      "SUPERFICIAL",
      "CONTROLE",
      "MÁGICO"
    ],
    "flavor": "Um escudo de energia se materializa, te protegendo do perigo.",
    "effect": "você recebe +2 em todas as Proteções.",
    "description": "Efeito: você recebe +2 em todas as Proteções.",
    "modifications": [
      {
        "costLabel": "+2 PE :",
        "kind": "MUDA",
        "text": "Efeito: você recebe +5 em todas as Proteções."
      }
    ]
  },
  {
    "id": "escuridao",
    "name": "Escuridão",
    "layer": "superficial",
    "type": "controle",
    "packId": "core",
    "epCost": 2,
    "execution": "acao",
    "range": "18 m (12 q).",
    "target": "um ponto em alcance",
    "duration": "uma cena (concentração)",
    "components": "V, M.",
    "descriptors": [
      "SUPERFICIAL",
      "CONTROLE",
      "MÁGICO"
    ],
    "flavor": "Uma escuridão mágica se espalha pela área.",
    "effect": "uma escuridão mágica espalha-se dentro de uma esfera de 4,5 m (3 q).",
    "special": "uma criatura com visão no escuro não pode ver através da escuridão mágica. A área não pode ser iluminada por fontes não mágicas e uma luz criada por uma magia de camada igual ou mais profunda dissipa o efeito dessa magia.",
    "description": "Efeito: uma escuridão mágica espalha-se dentro de uma esfera de 4,5 m (3 q). Especial: uma criatura com visão no escuro não pode ver através da escuridão mágica. A área não pode ser iluminada por fontes não mágicas e uma luz criada por uma magia de camada igual ou mais profunda dissipa o efeito dessa magia.",
    "modifications": [
      {
        "costLabel": "+1 PE :",
        "kind": "ADICIONA",
        "text": "Efeito: o raio da esfera aumenta em +1,5 m. Você pode aplicar essa modificação quantas vezes quiser."
      },
      {
        "costLabel": "+2 PE :",
        "kind": "MUDA",
        "text": "Alvo: um objeto. Ataque: mágico vs DES de quem estiver empunhando, segurando ou vestindo o objeto. Acerto: escuridão mágica emana a partir do alvo, em uma esfera de 4,5 m (3 q) que se move junto com ele. Especial: cobrir completamente a origem da escuridão com um objeto opaco, como uma tigela ou elmo, bloqueia a escuridão. Criaturas voluntá- 4 rias e objetos soltos têm um acerto automático."
      }
    ]
  },
  {
    "id": "inspiracao-heroica",
    "name": "Inspiração Heroica",
    "layer": "superficial",
    "type": "controle",
    "packId": "core",
    "epCost": 2,
    "execution": "acao",
    "range": "9 m (6 q).",
    "target": "até três criaturas voluntárias",
    "duration": "uma cena (concentração)",
    "components": "V.",
    "descriptors": [
      "SUPERFICIAL",
      "CONTROLE",
      "INSPIRAÇÃO",
      "MÁGICO",
      "SUPORTE"
    ],
    "flavor": "O conjurador reconta um feito heróico e as imagens conjuradas do Arcanum inspiram seus aliados.",
    "effect": "o alvo fica Inspirado. Enquanto estiver inspirado dessa maneira, ele pode jogar 1d4 e adicionar em um teste de atributo ou teste de morte. Além disso, ao ser alvo de um ataque, ele pode escolher jogar 1d4 e adicionar o resultado à Proteção atacada até o final do turno, deixando de estar Inspirado.",
    "description": "Efeito: o alvo fica Inspirado. Enquanto estiver inspirado dessa maneira, ele pode jogar 1d4 e adicionar em um teste de atributo ou teste de morte. Além disso, ao ser alvo de um ataque, ele pode escolher jogar 1d4 e adicionar o resultado à Proteção atacada até o final do turno, deixando de estar Inspirado.",
    "modifications": [
      {
        "costLabel": "+2 PE :",
        "kind": "MUDA",
        "text": "Efeito: o dado muda de 1d4 para 1d6."
      }
    ]
  },
  {
    "id": "pele-casca",
    "name": "Pele-Casca",
    "layer": "superficial",
    "type": "controle",
    "packId": "core",
    "epCost": 2,
    "execution": "acao",
    "range": "toque.",
    "target": "uma criatura voluntária",
    "duration": "cena (concentração)",
    "components": "V, S, M.",
    "descriptors": [
      "SUPERFICIAL",
      "CONTROLE",
      "ASPECTO",
      "SUPORTE",
      "MÁGICO"
    ],
    "flavor": "A pele da criatura afetada por essa magia fica áspera e com aparência de uma casca de árvore, tornando-se tão resistente quanto as árvores de Sarfo.",
    "effect": "as Proteções físicas do alvo não poderão ser menores do que 16, independentemente de seus atributos.",
    "description": "Efeito: as Proteções físicas do alvo não poderão ser menores do que 16, independentemente de seus atributos."
  },
  {
    "id": "profanar-solo",
    "name": "Profanar Solo",
    "layer": "superficial",
    "type": "controle",
    "packId": "core",
    "epCost": 1,
    "execution": "acao",
    "range": "toque.",
    "target": "criaturas em uma esfera de 6 m (4 q) de raio",
    "duration": "uma cena (concentração)",
    "components": "V, S, M.",
    "descriptors": [
      "SUPERFICIAL",
      "CONTROLE",
      "MÁGICO"
    ],
    "flavor": "Você toca o solo e cria uma zona de magia necrótica",
    "effect": "qualquer ATAQUE com o descritor NECRÓTICO realizado na área é feito com vantagem.",
    "special": "além disso, qualquer criatura imune a dano NECRÓTICO torna-se resistente e qualquer criatura resistente a dano desse tipo perde sua resistência (enquanto estiver dentro da área).",
    "description": "Efeito: qualquer ATAQUE com o descritor NECRÓTICO realizado na área é feito com vantagem. Especial: além disso, qualquer criatura imune a dano NECRÓTICO torna-se resistente e qualquer criatura resistente a dano desse tipo perde sua resistência (enquanto estiver dentro da área).",
    "modifications": [
      {
        "costLabel": "+2 PE :",
        "kind": "MUDA",
        "text": "Alvo: criaturas em uma esfera de 9 m (6 q) de raio."
      }
    ]
  },
  {
    "id": "reflexos-de-thyesba",
    "name": "Reflexos de Thyesba",
    "layer": "superficial",
    "type": "controle",
    "packId": "core",
    "epCost": 2,
    "execution": "acao_bonus",
    "range": "pessoal.",
    "target": "você",
    "duration": "uma cena",
    "components": "V, S, M. 4",
    "descriptors": [
      "SUPERFICIAL",
      "CONTROLE",
      "ILUSÃO",
      "MÁGICO"
    ],
    "flavor": "Você conjura diversas imagens espelhadas suas, gerando confusão em qualquer um que tente acertá-lo.",
    "effect": "os próximos 2 ataques contra você são realizados com desvantagem. Após o segundo ataque, encerre o efeito da magia.",
    "description": "Efeito: os próximos 2 ataques contra você são realizados com desvantagem. Após o segundo ataque, encerre o efeito da magia.",
    "modifications": [
      {
        "costLabel": "+2 PE :",
        "kind": "ADICIONA",
        "text": "Efeito: você aumenta a quantidade de ataques que pode receber antes de encerra o efeito da magia em +1. Você pode aplicar essa modificação quantas vezes quiser."
      }
    ]
  },
  {
    "id": "restauracao-menor",
    "name": "Restauração Menor",
    "layer": "superficial",
    "type": "controle",
    "packId": "core",
    "epCost": 2,
    "execution": "acao",
    "range": "toque.",
    "target": "uma criatura voluntária",
    "duration": "instantânea",
    "components": "V, S",
    "descriptors": [
      "SUPERFICIAL",
      "CONTROLE",
      "MÁGICO",
      "SUPORTE"
    ],
    "flavor": "Você toca uma criatura e pode tanto curar uma doença ou uma condição que a aflija.",
    "effect": "escolha uma doença, um veneno ou uma condição (entre Atordoado, Desorientado, Encantado, Envenenado ou Paralisado) que esteja afetando o alvo. Você encerra o efeito",
    "description": "Efeito: escolha uma doença, um veneno ou uma condição (entre Atordoado, Desorientado, Encantado, Envenenado ou Paralisado) que esteja afetando o alvo. Você encerra o efeito"
  },
  {
    "id": "silencio-sepulcral",
    "name": "Silêncio Sepulcral",
    "layer": "superficial",
    "type": "controle",
    "packId": "core",
    "epCost": 2,
    "execution": "acao",
    "range": "36 m (24 q).",
    "target": "uma esfera de 6 m (4 q) de raio",
    "duration": "uma cena (concentração)",
    "components": "V,S.",
    "descriptors": [
      "SUPERFICIAL",
      "CONTROLE",
      "MÁGICO"
    ],
    "flavor": "Você conjura uma zona mágica que dissipa os barulhos dentro dela e expulsa sons externos.",
    "effect": "nenhum som pode ser criado dentro ou entrar na área, impedindo comunicação, uso de habilidades com o descritor VOZ e magias com componentes verbais.",
    "description": "Efeito: nenhum som pode ser criado dentro ou entrar na área, impedindo comunicação, uso de habilidades com o descritor VOZ e magias com componentes verbais.",
    "modifications": [
      {
        "costLabel": "+1 PE",
        "kind": "ADICIONA",
        "text": "Efeito: criaturas e objetos dentro da área recebem imunidade a dano TROVEJANTE."
      },
      {
        "costLabel": "+2 PE :",
        "kind": "ADICIONA",
        "text": "Alvo: aumenta a área em +3 m (2 q). Você pode aplicar essa modificação quantas vezes quiser. Jack é alvo da magia \"Sono de Notzferah\"."
      }
    ]
  },
  {
    "id": "sono-de-notzferah",
    "name": "Sono de Notzferah",
    "layer": "superficial",
    "type": "controle",
    "packId": "core",
    "epCost": 2,
    "execution": "acao",
    "range": "27 m (18 q).",
    "target": "criaturas em uma esfera de 6 m (4 q) de raio",
    "duration": "uma cena",
    "components": "V, S, M.",
    "descriptors": [
      "SUPERFICIAL",
      "CONTROLE",
      "ENCANTAMENTO",
      "MÁGICO"
    ],
    "flavor": "O pó mágico do titã da passagem é invocado a partir do Arcanum, adormecendo os alvos.",
    "effect": "jogue 5d8; o total é a quantidade de pontos de vida que a magia vai afetar. Começando pela criatura que tem os pontos de vida atuais mais baixos (ignorando criaturas Inconscientes) subtraia os pontos de vida atuais de cada alvo do total antes de passar para o próximo alvo, em ordem crescente. Os pontos de vida de uma criatura devem ser iguais ou menores que o total restante para que ela seja afetada. Um alvo afetado fica Inconsciente até que a magia termine, ele sofra dano ou alguém use uma [[EXEC:acao]] ação para acordá-lo.",
    "description": "Efeito: jogue 5d8; o total é a quantidade de pontos de vida que a magia vai afetar. Começando pela criatura que tem os pontos de vida atuais mais baixos (ignorando criaturas Inconscientes) subtraia os pontos de vida atuais de cada alvo do total antes de passar para o próximo alvo, em ordem crescente. Os pontos de vida de uma criatura devem ser iguais ou menores que o total restante para que ela seja afetada. Um alvo afetado fica Inconsciente até que a magia termine, ele sofra dano ou alguém use uma ação para acordá-lo.",
    "modifications": [
      {
        "costLabel": "+2 PE :",
        "kind": "ADICIONA",
        "text": "Efeito: aumenta os dados jogados em +2d8. Você pode aplicar essa modificação quantas vezes quiser."
      }
    ]
  },
  {
    "id": "sugestao",
    "name": "Sugestão",
    "layer": "superficial",
    "type": "controle",
    "packId": "core",
    "epCost": 2,
    "execution": "acao",
    "range": "toque.",
    "target": "uma criatura humanóide.",
    "duration": "8 horas (concentração). Ataque: Mágico vs CAR",
    "components": "V, M.",
    "descriptors": [
      "SUPERFICIAL",
      "CONTROLE",
      "ENCANTAMENTO",
      "MÁGICO"
    ],
    "flavor": "Você lança palavras de comando pelo Arcanum que afetam a mente do alvo para obedecer a um comando.",
    "hit": "você sugere um curso de ação (limitado a uma sentença ou duas) e influencia magicamente uma criatura à sua vista no alcance da magia e que possa ouvi-lo e compreendê-lo. A sugestão precisa ser dita de uma forma que faça o curso de ação parecer razoável. Pedir à pessoa para realizar um ato evidentemente danoso contra ela mesma encerra a magia. O alvo segue os atos sugeridos da melhor forma dentro de suas habilidades.",
    "special": "a magia se encerra caso o alvo sofra dano enquanto está afetado por ela, ou se ele concluir a atividade sugerida.",
    "description": "Acerto: você sugere um curso de ação (limitado a uma sentença ou duas) e influencia magicamente uma criatura à sua vista no alcance da magia e que possa ouvi-lo e compreendê-lo. A sugestão precisa ser dita de uma forma que faça o curso de ação parecer razoável. Pedir à pessoa para realizar um ato evidentemente danoso contra ela mesma encerra a magia. O alvo segue os atos sugeridos da melhor forma dentro de suas habilidades. Especial: a magia se encerra caso o alvo sofra dano enquanto está afetado por ela, ou se ele concluir a atividade sugerida.",
    "modifications": [
      {
        "costLabel": "+4 PE :",
        "kind": "MUDA",
        "text": "Alcance: 18 m (12 q). Duração: 24 horas. Alvo: até 3d6 criaturas humanoides. 4 Jack é alvo da magia \"Sono de Notzferah\"... de novo."
      }
    ]
  },
  {
    "id": "ariete-elemental",
    "name": "Aríete Elemental",
    "layer": "superficial",
    "type": "ofensivo",
    "packId": "core",
    "epCost": 2,
    "execution": "acao",
    "range": "3 m (2 q).",
    "target": "uma criatura.",
    "duration": "instantânea. Ataque: mágico vs FOR",
    "components": "V, S, M",
    "descriptors": [
      "SUPERFICIAL",
      "OFENSIVO",
      "ATAQUE",
      "ELEMENTAL",
      "MÁGICO"
    ],
    "flavor": "Você invoca um aríete mágico com alta potência arcana.",
    "hit": "3d10 pontos de dano do tipo do elemento escolhido. 3d10 pontos de dano do tipo escolhido. O alvo também sofre um efeito adicional de acordo com o elemento escolhido • Água: a duração aumenta em um turno. Você pode aplicar essa modificação quantas vezes quiser. • Ar: o alvo flutua 3 m (2 q) acima do chão até o final de seu próximo turno, reduzindo seu movimento a 0 m. Ao final do efeito, ele sofre dano de queda e fica Caído. Criaturas com deslocamento de voo são imunes • Fogo: o alvo fica Em Chamas. • Terra: o alvo é empurrado 3 m (2 q).",
    "miss": "metade do dano e não sofre o efeito adicional.",
    "special": "ao aprender essa magia, escolha um elemento. O dano e efeito são do tipo desse elemento.",
    "description": "Acerto: 3d10 pontos de dano do tipo do elemento escolhido. 3d10 pontos de dano do tipo escolhido. O alvo também sofre um efeito adicional de acordo com o elemento escolhido • Água: a duração aumenta em um turno. Você pode aplicar essa modificação quantas vezes quiser. • Ar: o alvo flutua 3 m (2 q) acima do chão até o final de seu próximo turno, reduzindo seu movimento a 0 m. Ao final do efeito, ele sofre dano de queda e fica Caído. Criaturas com deslocamento de voo são imunes • Fogo: o alvo fica Em Chamas. • Terra: o alvo é empurrado 3 m (2 q). Erro: metade do dano e não sofre o efeito adicional. Especial: ao aprender essa magia, escolha um elemento. O dano e efeito são do tipo desse elemento.",
    "modifications": [
      {
        "costLabel": "+1 PE",
        "kind": "ADICIONA",
        "text": "Acerto: aumenta o dano em +1d10. Você pode aplicar essa modificação quantas vezes quiser."
      },
      {
        "costLabel": "+2 PE",
        "kind": "ADICIONA",
        "text": "Acerto: o efeito adicional é aprimorado. • Água: a duração aumenta em um turno. • Ar: aumenta a distância do chão em +3 m (2 q). Você pode aplicar essa modificação quantas vezes quiser. • Fogo: o dano de Em Chama s aumenta em uma categoria (ver tabela 3-17). Você pode aplicar essa modificação quantas vezes quiser. • Terra: aumenta o empurrão em +3 m (2 q). Você pode aplicar essa modificação quantas vezes quiser."
      },
      {
        "costLabel": "+2 PE",
        "kind": "ADICIONA",
        "text": "Especial: o dano causado contra objetos e constructos é dobrado, desde que você tenha se movido pelo menos 3 m (2 q) neste turno."
      },
      {
        "costLabel": "+3 PE",
        "kind": "MUDA",
        "text": "Descritores: SUPERFICIAL | OFENSIVO | ATAQUE | ENERGÉTICO | MÁGICO Acerto: você e o alvo se movem até um espaço desocupado em 9 m (6 q). O alvo sofre 4d10 pontos de dano ENERGÉTICO e fica Desprotegido (físico) até o final do seu próximo turno. Erro: metade do dano e não sofre o efeito adicional."
      }
    ]
  },
  {
    "id": "arma-elemental",
    "name": "Arma Elemental",
    "layer": "superficial",
    "type": "ofensivo",
    "packId": "core",
    "epCost": 2,
    "execution": "acao_bonus",
    "range": "toque.",
    "target": "uma arma",
    "duration": "cena (concentração)",
    "components": "V, S.",
    "descriptors": [
      "SUPERFICIAL",
      "OFENSIVO",
      "ENERGÉTICO",
      "MÁGICO",
      "SUPORTE"
    ],
    "flavor": "Você deposita energia arcana na arma, fazendo com que ela pulse com poder elemental.",
    "effect": "a arma recebe o descritor MÁGICO e ELEMENTAL e causa 1d4 pontos de dano adicionais do tipo escolhido.",
    "special": "ao aprender essa magia, escolha um elemento. O dano é do tipo desse elemento.",
    "description": "Efeito: a arma recebe o descritor MÁGICO e ELEMENTAL e causa 1d4 pontos de dano adicionais do tipo escolhido. Especial: ao aprender essa magia, escolha um elemento. O dano é do tipo desse elemento.",
    "modifications": [
      {
        "costLabel": "+2 PE",
        "kind": "MUDA",
        "text": "Acerto: o dano adicional muda para 1d6."
      }
    ]
  },
  {
    "id": "armamento-espectral",
    "name": "Armamento Espectral",
    "layer": "superficial",
    "type": "ofensivo",
    "packId": "core",
    "epCost": 2,
    "execution": "acao_bonus",
    "range": "18 m (12 q).",
    "target": "espaço vazio no alcance",
    "duration": "uma cena (concentração)",
    "components": "V, S.",
    "descriptors": [
      "SUPERFICIAL",
      "OFENSIVO",
      "CRIAÇÃO",
      "MÁGICO"
    ],
    "flavor": "Você cria uma arma espectral flutuante.",
    "effect": "você cria uma arma espectral flutuante. Você pode usar uma [[EXEC:acao_bonus]] ação bônus para utilizar a habilidade “Golpe Espectral” dela. Essa magia se encerra caso você a conjure novamente.",
    "description": "Efeito: você cria uma arma espectral flutuante. Você pode usar uma ação bônus para utilizar a habilidade “Golpe Espectral” dela. Essa magia se encerra caso você a conjure novamente.",
    "modifications": [
      {
        "costLabel": "+1 PE",
        "kind": "MUDA",
        "text": "Duração: uma cena."
      }
    ],
    "subAbilities": [
      {
        "name": "Golpe Espectral",
        "execution": "acao_bonus",
        "epCost": 0,
        "descriptors": [
          "SUPERFICIAL",
          "OFENSIVO",
          "ATAQUE",
          "ARMA",
          "CRIAÇÃO",
          "MÁGICO"
        ],
        "range": "1,5 m (1 q).",
        "target": "uma criatura",
        "hit": "1d8 + o seu atributo-chave de conjuração pontos de dano do tipo escolhido.",
        "special": "a arma pode se mover para um ponto em até 6 m (4 q) antes ou depois de atacar. Ao ser conjurada, você deve escolher o tipo de dano causado pela arma (entre CONTUNDENTE, CORTANTE, e PERFURANTE) e a execução da habilidade muda para [[EXEC:acao_livre]] ação livre, até o final do turno.",
        "summary": "Acerto: 1d8 + o seu atributo-chave de conjuração pontos de dano do tipo escolhido. Especial: a arma pode se mover para um ponto em até 6 m (4 q) antes ou depois de atacar. Ao ser conjurada, você deve escolher o tipo de dano causado pela arma (entre CONTUNDENTE, CORTANTE, e PERFURANTE) e a execução da habilidade muda para [[EXEC:acao_livre]] ação livre, até o final do turno.",
        "modifications": []
      }
    ]
  },
  {
    "id": "grito-agonizante-de-warpinier",
    "name": "Grito Agonizante de Warpinier",
    "layer": "superficial",
    "type": "ofensivo",
    "packId": "core",
    "epCost": 1,
    "execution": "reacao",
    "range": "18 m (12 q).",
    "target": "a criatura que lhe causou dano.",
    "duration": "instantânea.",
    "components": "V, S, M",
    "trigger": "ao sofrer dano. Ataque: mágico vs DES",
    "descriptors": [
      "SUPERFICIAL",
      "OFENSIVO",
      "ATAQUE",
      "TROVEJANTE",
      "MÁGICO"
    ],
    "flavor": "Você urra de dor, retaliando um dano que sofrer",
    "hit": "2d10 pontos de dano TROVEJANTE.",
    "miss": "o alvo sofre metade do dano.",
    "description": "Acerto: 2d10 pontos de dano TROVEJANTE. Erro: o alvo sofre metade do dano.",
    "modifications": [
      {
        "costLabel": "+2 PE",
        "kind": "ADICIONA",
        "text": "Acerto: aumenta o dano em +1d10. Você pode aplicar essa modificação quantas vezes quiser."
      }
    ]
  },
  {
    "id": "infligir-ferimentos",
    "name": "Infligir Ferimentos",
    "layer": "superficial",
    "type": "ofensivo",
    "packId": "core",
    "epCost": 1,
    "execution": "acao",
    "range": "toque.",
    "target": "uma criatura.",
    "duration": "instantânea. Ataque: mágico vs CON",
    "components": "V, S",
    "descriptors": [
      "SUPERFICIAL",
      "OFENSIVO",
      "ATAQUE",
      "NECRÓTICO",
      "MÁGICO"
    ],
    "flavor": "Você condensa energia negativa na ponta de seu dedo e transfere rapidamente para o alvo, que sofre uma dor excruciante.",
    "hit": "2d10 pontos de dano NECRÓTICO.",
    "miss": "o alvo sofre metade do dano.",
    "description": "Acerto: 2d10 pontos de dano NECRÓTICO. Erro: o alvo sofre metade do dano.",
    "modifications": [
      {
        "costLabel": "+2 PE :",
        "kind": "ADICIONA",
        "text": "Acerto: aumenta o dano adicional em +2d10. Você pode aplicar essa modificação quantas vezes quiser."
      }
    ]
  },
  {
    "id": "malicia-mental-de-fofuxa",
    "name": "Malícia Mental de Fofuxa",
    "layer": "superficial",
    "type": "ofensivo",
    "packId": "core",
    "epCost": 2,
    "execution": "acao",
    "range": "36 m (24 q).",
    "target": "uma criatura.",
    "duration": "cena (concentração). Ataque: mágico vs. SAB",
    "components": "V",
    "descriptors": [
      "SUPERFICIAL",
      "OFENSIVO",
      "ATAQUE",
      "PSÍQUICO",
      "ENCANTAMENTO",
      "MÁGICO"
    ],
    "flavor": "Você penetra na mente do alvo, aumentando seu sofrimento sempre que ele sofrer dano.",
    "hit": "o alvo sofre 2d6 pontos de dano PSÍQUICO. Além disso, ATAQUES contra o alvo causam +1d6 pontos de dano PSÍQUICO.",
    "description": "Acerto: o alvo sofre 2d6 pontos de dano PSÍQUICO. Além disso, ATAQUES contra o alvo causam +1d6 pontos de dano PSÍQUICO.",
    "modifications": [
      {
        "costLabel": "+2 PE",
        "kind": "ADICIONA",
        "text": "Acerto: o dano base e o adicional aumenta em +1d6. Você pode aplicar essa modificação quantas vezes quiser."
      }
    ]
  },
  {
    "id": "manifestacao-das-profundezas",
    "name": "Manifestação das Profundezas",
    "layer": "superficial",
    "type": "ofensivo",
    "packId": "core",
    "epCost": 1,
    "execution": "acao",
    "range": "6 m (4 q).",
    "target": "até duas criaturas.",
    "duration": "instantânea. Ataque: mágico vs DES",
    "components": "V, S, M",
    "descriptors": [
      "SUPERFICIAL",
      "OFENSIVO",
      "ATAQUE",
      "GÉLIDO",
      "ELEMENTAL",
      "MÁGICO"
    ],
    "flavor": "Você manifesta o poder dos profundos, invocando dois tentáculos espectrais.",
    "hit": "2d6 pontos de dano GÉLIDO e a criatura não pode realizar [[EXEC:reacao]] reações até o começo do seu próximo turno.",
    "miss": "metade do dano e não perde sua reação.",
    "description": "Acerto: 2d6 pontos de dano GÉLIDO e a criatura não pode realizar Reação reações até o começo do seu próximo turno. Erro: metade do dano e não perde sua reação.",
    "modifications": [
      {
        "costLabel": "+1 PE :",
        "kind": "ADICIONA",
        "text": "Alvo: mais uma criatura. Você pode aplicar essa modificação quantas vezes quiser."
      },
      {
        "costLabel": "+1 PE :",
        "kind": "ADICIONA",
        "text": "Acerto: aumenta o dano em +1d6 Você pode aplicar essa modificação quantas vezes quiser."
      }
    ]
  },
  {
    "id": "misseis-magicos-de-clebinho",
    "name": "Mísseis Mágicos de Clebinho",
    "layer": "superficial",
    "type": "ofensivo",
    "packId": "core",
    "epCost": 1,
    "execution": "acao",
    "range": "36 m (24 q).",
    "target": "até três criaturas",
    "duration": "instantânea",
    "components": "V, S.",
    "descriptors": [
      "4",
      "SUPERFICIAL",
      "OFENSIVO",
      "ENERGÉTICO",
      "MÁGICO"
    ],
    "flavor": "O conjurador cria dardos mágicos de pura energia arcana, que são disparados contra inimigos.",
    "effect": "você dispara três dardos. Cada dardo causa 1d4+1 pontos de dano ESPECIAL automaticamente no seu alvo. Os dardos acertam ao mesmo tempo e você pode direcioná-los para uma criatura ou várias.",
    "description": "Efeito: você dispara três dardos. Cada dardo causa 1d4+1 pontos de dano ESPECIAL automaticamente no seu alvo. Os dardos acertam ao mesmo tempo e você pode direcioná-los para uma criatura ou várias.",
    "modifications": [
      {
        "costLabel": "+2 PE :",
        "kind": "ADICIONA",
        "text": "Efeito: aumenta a quantidade de dardos criados em +2 (para um total de cinco dardos). Você pode aplicar essa modificação uma segunda vez (para um total de sete dardos)."
      }
    ]
  },
  {
    "id": "presas",
    "name": "Presas",
    "layer": "superficial",
    "type": "ofensivo",
    "packId": "core",
    "epCost": 1,
    "execution": "acao",
    "range": "toque.",
    "target": "uma criatura.",
    "duration": "uma cena (concentração). Ataque: mágico vs CON",
    "components": "V, S, M",
    "descriptors": [
      "SUPERFICIAL",
      "OFENSIVO",
      "ATAQUE",
      "VENENOSO",
      "ELEMENTAL"
    ],
    "flavor": "As unhas crescem rapidamente e atacam como presas peçonhentas.",
    "hit": "2d8+2 pontos de dano VENENOSO. Além disso, suas unhas ficam cravadas na criatura pela duração. Enquanto estiverem cravadas dessa maneira, você pode usar uma [[EXEC:acao_bonus]] ação bônus em cada um de seus turnos para causar 1d8+1 pontos de dano VENENOSO no alvo.",
    "miss": "metade do dano e suas unhas não ficam cravadas nele.",
    "description": "Acerto: 2d8+2 pontos de dano VENENOSO. Além disso, suas unhas ficam cravadas na criatura pela duração. Enquanto estiverem cravadas dessa maneira, você pode usar uma ação bônus em cada um de seus turnos para causar 1d8+1 pontos de dano VENENOSO no alvo. Erro: metade do dano e suas unhas não ficam cravadas nele.",
    "modifications": [
      {
        "costLabel": "+2 PE :",
        "kind": "ADICIONA",
        "text": "Acerto: aumenta o dano causado em ambos os efeitos em +1d8+1. Você pode aplicar essa modificação quantas vezes quiser."
      }
    ]
  },
  {
    "id": "raio-brilhoso-da-fe",
    "name": "Raio Brilhoso da Fé",
    "layer": "superficial",
    "type": "ofensivo",
    "packId": "core",
    "epCost": 1,
    "execution": "acao",
    "range": "36 m (24 q).",
    "target": "uma criatura.",
    "duration": "instantânea. Ataque: mágico vs. CAR",
    "components": "V, S",
    "descriptors": [
      "SUPERFICIAL",
      "OFENSIVO",
      "ATAQUE",
      "RADIANTE",
      "MÁGICO"
    ],
    "flavor": "O conjurador condensa uma luz cegante que abala as estruturas dos mais fracos.",
    "hit": "3d6 pontos de dano RADIANTE e o alvo fica Desprotegido contra o próximo ATAQUE que sofrer (até final da cena).",
    "miss": "metade do dano.",
    "description": "Acerto: 3d6 pontos de dano RADIANTE e o alvo fica Desprotegido contra o próximo ATAQUE que sofrer (até final da cena). Erro: metade do dano.",
    "modifications": [
      {
        "costLabel": "+1 PE :",
        "kind": "ADICIONA",
        "text": "Acerto: aumenta o dano causado em +1d6. Você pode aplicar essa modificação quantas vezes quiser."
      }
    ]
  },
  {
    "id": "raio-do-enfraquecimento",
    "name": "Raio do Enfraquecimento",
    "layer": "superficial",
    "type": "ofensivo",
    "packId": "core",
    "epCost": 2,
    "execution": "acao",
    "range": "18 m (12 q).",
    "target": "uma criatura.",
    "duration": "uma cena (concentração). Ataque: mágico vs CON",
    "components": "V, S",
    "descriptors": [
      "SUPERFICIAL",
      "OFENSIVO",
      "ATAQUE",
      "MÁGICO"
    ],
    "flavor": "Um feixe negro surge em suas mãos, pulsando com energia debilitante.",
    "hit": "o alvo causa apenas metade do dano em ATAQUES não-mágicos. No final de cada um dos turnos do alvo, repita o ataque. Se falhar, a magia se encerra.",
    "description": "Acerto: o alvo causa apenas metade do dano em ATAQUES não-mágicos. No final de cada um dos turnos do alvo, repita o ataque. Se falhar, a magia se encerra.",
    "modifications": [
      {
        "costLabel": "+2 PE :",
        "kind": "MUDA",
        "text": "Acerto: o alvo causa apenas metade do dano em ATAQUES."
      }
    ]
  },
  {
    "id": "tufao",
    "name": "Tufão",
    "layer": "superficial",
    "type": "ofensivo",
    "packId": "core",
    "epCost": 0,
    "execution": "acao_bonus",
    "range": "zona mágica.",
    "target": "uma criatura dentro da zona ou adjacente a ela",
    "duration": "uma cena",
    "components": "V, S, M",
    "descriptors": [
      "SUPERFICIAL",
      "OFENSIVO",
      "ATAQUE",
      "ELÉTRICO",
      "ELEMENTAL",
      "MÁGICO"
    ],
    "attack": "mágico vs DES.",
    "hit": "1d6 + atributo-chave de conjuração pontos de dano ELÉTRICO.",
    "special": "você pode escolher movimentar a zona mágica em até 3 m (2 q) antes ou depois de atacar.",
    "description": "Ataque: mágico vs DES. Acerto: 1d6 + atributo-chave de conjuração pontos de dano ELÉTRICO. Especial: você pode escolher movimentar a zona mágica em até 3 m (2 q) antes ou depois de atacar."
  },
  {
    "id": "alarme",
    "name": "Alarme",
    "layer": "superficial",
    "type": "utilitario",
    "packId": "core",
    "epCost": 1,
    "execution": "especial",
    "range": "9 m (6 q).",
    "target": "um objeto, passagem ou área igual ou menor que um cubo de 6 m (4 q) de lado",
    "duration": "até o final do próximo descanso",
    "components": "V, S, M.",
    "executionDetail": "um minuto.",
    "descriptors": [
      "SUPERFICIAL",
      "UTILITÁRIO",
      "MÁGICO"
    ],
    "flavor": "Você monta um alarme contra intrusos indesejados.",
    "effect": "quando uma criatura tocar ou entrar na área afetada, um alarme alerta você. Você pode escolher como esse alarme funciona: • Um alarme mental avisa com um sibilo em sua mente se você estiver a 1,5 km do alcance da área afetada, lhe despertando caso esteja dormindo. • Um alarme audível produz o som de uma sineta durante 10 segundos no alcance de 18 m (12 q).",
    "special": "ao conjurar a magia, você pode escolher criaturas que não dispararão o alarme.",
    "description": "Efeito: quando uma criatura tocar ou entrar na área afetada, um alarme alerta você. Você pode escolher como esse alarme funciona: • Um alarme mental avisa com um sibilo em sua mente se você estiver a 1,5 km do alcance da área afetada, lhe despertando caso esteja dormindo. • Um alarme audível produz o som de uma sineta durante 10 segundos no alcance de 18 m (12 q). Especial: ao conjurar a magia, você pode escolher criaturas que não dispararão o alarme."
  },
  {
    "id": "augurio",
    "name": "Augúrio",
    "layer": "superficial",
    "type": "utilitario",
    "packId": "core",
    "epCost": 1,
    "execution": "especial",
    "range": "pessoal.",
    "target": "você",
    "duration": "instantânea",
    "components": "V, S, M.",
    "executionDetail": "1 minuto.",
    "descriptors": [
      "SUPERFICIAL",
      "UTILITÁRIA",
      "MÁGICO"
    ],
    "flavor": "Você recebe um presságio de uma entidade que vaga pelo Arcanum sobre os resultados de uma ação que planeja tomar.",
    "effect": "você recebe um presságio sobre os resultados de um determinado curso de ação que 4 planeja tomar dentro dessa cena ou na próxima (à sua escolha). A Mestre escolhe entre os presságios possíveis a seguir: • prosperidade, para bons resultados • infortúnio, para maus resultados; • prosperidade e infortúnio, para resultados bons e maus; • nada, para resultados que não são especialmente bons ou maus. A magia não leva em conta quaisquer circunstâncias possíveis que possam mudar o resultado futuro, como a conjuração de magias adicionais ou a perda ou ganho de um companheiro.",
    "special": "se você executar a magia duas ou mais vezes antes de concluir seu próximo descanso longo, há uma chance cumulativa de 25% para cada conjuração após a primeira de obter uma resposta aleatória. A Mestre faz esta jogada em segredo.",
    "description": "Efeito: você recebe um presságio sobre os resultados de um determinado curso de ação que 4 planeja tomar dentro dessa cena ou na próxima (à sua escolha). A Mestre escolhe entre os presságios possíveis a seguir: • prosperidade, para bons resultados • infortúnio, para maus resultados; • prosperidade e infortúnio, para resultados bons e maus; • nada, para resultados que não são especialmente bons ou maus. A magia não leva em conta quaisquer circunstâncias possíveis que possam mudar o resultado futuro, como a conjuração de magias adicionais ou a perda ou ganho de um companheiro. Especial: se você executar a magia duas ou mais vezes antes de concluir seu próximo descanso longo, há uma chance cumulativa de 25% para cada conjuração após a primeira de obter uma resposta aleatória. A Mestre faz esta jogada em segredo."
  },
  {
    "id": "compreensao",
    "name": "Compreensão",
    "layer": "superficial",
    "type": "utilitario",
    "packId": "core",
    "epCost": 1,
    "execution": "acao",
    "range": "pessoal.",
    "target": "você",
    "duration": "uma cena",
    "components": "V, S, M.",
    "descriptors": [
      "SUPERFICIAL",
      "OFENSIVO",
      "MÁGICO",
      "CRIAÇÃO"
    ],
    "effect": "pela duração da magia, você consegue entender qualquer idioma escrito ou falado e recebe vantagem em todos os testes de INT para interpretar informações.",
    "special": "esta magia não decodifica mensagens secretas em um texto, ou um glifo – como um símbolo arcano – que não faça parte de um idioma escrito. Além disso, ela não permite que você fale um idioma que não tenha aprendido.",
    "description": "Efeito: pela duração da magia, você consegue entender qualquer idioma escrito ou falado e recebe vantagem em todos os testes de INT para interpretar informações. Especial: esta magia não decodifica mensagens secretas em um texto, ou um glifo – como um símbolo arcano – que não faça parte de um idioma escrito. Além disso, ela não permite que você fale um idioma que não tenha aprendido."
  },
  {
    "id": "detectar-magia",
    "name": "Detectar Magia",
    "layer": "superficial",
    "type": "utilitario",
    "packId": "core",
    "epCost": 1,
    "execution": "acao_bonus",
    "range": "pessoal.",
    "target": "você",
    "duration": "cena (concentração)",
    "components": "V, S.",
    "descriptors": [
      "SUPERFICIAL",
      "UTILITÁRIO",
      "MÁGICO"
    ],
    "flavor": "Você sente a presença de energia mágica ao seu redor.",
    "effect": "você pode usar sua [[EXEC:acao_bonus]] ação bônus para ver uma tênue aura ao redor de qualquer criatura ou objeto que estejam afetados por magia (ou que sejam naturalmente mágicos) e até 9 m (6 q) de você. Você sabe a camada, tipo e um descritor da magia que esteja afetando o alvo. Se for um objeto mágico, você sabe todos os prefixos e sufixos dele.",
    "special": "Essa magia pode atravessar a maioria das barreiras, mas é bloqueada por 30 centímetros de pedra, 2,5 centímetros de metal comum, uma folha fina de chumbo ou por 1 metro de madeira ou terra.",
    "description": "Efeito: você pode usar sua ação bônus para ver uma tênue aura ao redor de qualquer criatura ou objeto que estejam afetados por magia (ou que sejam naturalmente mágicos) e até 9 m (6 q) de você. Você sabe a camada, tipo e um descritor da magia que esteja afetando o alvo. Se for um objeto mágico, você sabe todos os prefixos e sufixos dele. Especial: Essa magia pode atravessar a maioria das barreiras, mas é bloqueada por 30 centímetros de pedra, 2,5 centímetros de metal comum, uma folha fina de chumbo ou por 1 metro de madeira ou terra.",
    "modifications": [
      {
        "costLabel": "+2 PE :",
        "kind": "ADICIONA",
        "text": "Efeito: além do normal, você recebe vantagem em todos os testes que envolvam detectar armadilhas, passagens secretas ou locais escondidos."
      }
    ]
  },
  {
    "id": "forca-anuro",
    "name": "Força Anuro",
    "layer": "superficial",
    "type": "utilitario",
    "packId": "core",
    "epCost": 1,
    "execution": "acao",
    "range": "toque.",
    "target": "uma criatura",
    "duration": "uma cena",
    "components": "V, S.",
    "descriptors": [
      "SUPERFICIAL",
      "UTILITÁRIO",
      "MÁGICO",
      "SUPORTE"
    ],
    "flavor": "Uma criatura tem suas pernas torneadas e fortalecidas, tornando-se uma exímia saltadora.",
    "effect": "o alvo pode saltar o triplo da distância normal.",
    "description": "Efeito: o alvo pode saltar o triplo da distância normal."
  },
  {
    "id": "imagem-silenciosa",
    "name": "Imagem Silenciosa",
    "layer": "superficial",
    "type": "utilitario",
    "packId": "core",
    "epCost": 2,
    "execution": "acao",
    "range": "18 m (12 q).",
    "target": "um ponto no alcance",
    "duration": "uma cena (concentração)",
    "components": "V, S, M.",
    "descriptors": [
      "SUPERFICIAL",
      "UTILITÁRIO",
      "CRIAÇÃO",
      "ILUSÃO",
      "MÁGICO"
    ],
    "flavor": "Você manifesta uma ilusão visual média.",
    "effect": "você cria a imagem de um objeto, criatura ou algum fenômeno visual que não seja maior que um cubo de 4,5 m (3 q) de lado. A imagem é puramente visual e intangível.",
    "special": "criaturas que toquem a imagem percebem que se trata de uma ilusão. Outras criaturas podem fazer testes para tentar percebê-la, de acordo com decisão da Mestre. Nesses casos, a CD é igual a 8 + seu bônus de proficiência + seu atributo-chave de conjuração.",
    "description": "Efeito: você cria a imagem de um objeto, criatura ou algum fenômeno visual que não seja maior que um cubo de 4,5 m (3 q) de lado. A imagem é puramente visual e intangível. Especial: criaturas que toquem a imagem percebem que se trata de uma ilusão. Outras criaturas podem fazer testes para tentar percebê-la, de acordo com decisão da Mestre. Nesses casos, a CD é igual a 8 + seu bônus de proficiência + seu atributo-chave de conjuração.",
    "modifications": [
      {
        "costLabel": "+1 PE :",
        "kind": "ADICIONA",
        "text": "Especial: você pode usar uma [[EXEC:acao_bonus]] ação bônus para fazer a imagem se deslocar para qualquer lugar dentro do alcance da magia. À medida que a imagem muda de lugar, você pode alterar sua aparência para que seus movimentos pareçam naturais (como fazer com que uma criatura esteja andando, por exemplo)."
      }
    ]
  },
  {
    "id": "manifestar-familiar",
    "name": "Manifestar Familiar",
    "layer": "superficial",
    "type": "utilitario",
    "packId": "core",
    "epCost": 2,
    "execution": "especial",
    "range": "9 m (6 q).",
    "target": "espaço vazio no alcance",
    "duration": "instantânea",
    "components": "V, S, M.",
    "executionDetail": "1 minuto.",
    "descriptors": [
      "SUPERFICIAL",
      "UTILITÁRIO",
      "MÁGICO",
      "CRIAÇÃO"
    ],
    "flavor": "Você desenha um pequeno círculo de conjuração e, depois de esperar um pouco, uma pequena criatura é conjurada.",
    "effect": "quando conjurar essa magia, escolha um tipo de familiar. Você pode usar uma [[EXEC:acao_bonus]] ação bônus para comandá-lo: • Bruto: o familiar ataca uma criatura adjacente. Faça um ATAQUE Mágico vs DES. Se acertar, causa 1d6 + seu bônus de proficiência pontos de dano ENERGÉTICO. • Defensor: o familiar protege você e seus aliados adjacentes ao familiar, que recebem 5 pontos de vida temporários. • Viajante: o familiar abre uma pequena fissura no Arcanum. Você e seu familiar trocam de lugar.",
    "description": "Efeito: quando conjurar essa magia, escolha um tipo de familiar. Você pode usar uma ação bônus para comandá-lo: • Bruto: o familiar ataca uma criatura adjacente. Faça um ATAQUE Mágico vs DES. Se acertar, causa 1d6 + seu bônus de proficiência pontos de dano ENERGÉTICO. • Defensor: o familiar protege você e seus aliados adjacentes ao familiar, que recebem 5 pontos de vida temporários. • Viajante: o familiar abre uma pequena fissura no Arcanum. Você e seu familiar trocam de lugar.",
    "modifications": [
      {
        "costLabel": "+1 PE :",
        "kind": "MUDA",
        "text": "Execução: [[EXEC:acao]] uma ação."
      }
    ]
  },
  {
    "id": "passo-nebuloso",
    "name": "Passo Nebuloso",
    "layer": "superficial",
    "type": "utilitario",
    "packId": "core",
    "epCost": 1,
    "execution": "acao_bonus",
    "range": "pessoal.",
    "target": "você",
    "duration": "instantânea",
    "components": "V.",
    "descriptors": [
      "SUPERFICIAL",
      "UTILITÁRIO",
      "MÁGICO"
    ],
    "flavor": "Uma rápida névoa prateada forma-se em volta do conjurador, que desaparece e reaparece em outro local próximo.",
    "effect": "você se teletransporta para um espaço vazio que possa ver em até 9 m (6 q). Esse movimento não provoca “Ataques de Oportunidade”.",
    "description": "Efeito: você se teletransporta para um espaço vazio que possa ver em até 9 m (6 q). Esse movimento não provoca “Ataques de Oportunidade”.",
    "modifications": [
      {
        "costLabel": "+2 PE :",
        "kind": "ADICIONA",
        "text": "Efeito: além do normal, você pode levar consigo uma criatura voluntária adjacente. Você pode aplicar essa modificação quantas vezes quiser."
      }
    ]
  },
  {
    "id": "queda-suave",
    "name": "Queda Suave",
    "layer": "superficial",
    "type": "utilitario",
    "packId": "core",
    "epCost": 1,
    "execution": "reacao",
    "range": "18 m (12 q).",
    "target": "três criaturas no alcance.",
    "duration": "até o final da cena ou quando o alvo tocar o chão.",
    "components": "V, M",
    "trigger": "você ou uma criatura no alcance começam a cair",
    "descriptors": [
      "SUPERFICIAL",
      "UTILITÁRIO",
      "MÁGICO",
      "SUPORTE"
    ],
    "flavor": "Ventos mágicos sopram rapidamente para evitar que criaturas sofram dano de queda.",
    "effect": "criaturas afetadas não sofrem dano de queda.",
    "description": "Efeito: criaturas afetadas não sofrem dano de queda.",
    "modifications": [
      {
        "costLabel": "+1 PE :",
        "kind": "ADICIONA",
        "text": "Alvo: aumenta o número de criaturas em +1. Você pode aplicar essa modificação quantas vezes quiser."
      }
    ]
  },
  {
    "id": "simpatia-animal",
    "name": "Simpatia Animal",
    "layer": "superficial",
    "type": "utilitario",
    "packId": "core",
    "epCost": 1,
    "execution": "acao",
    "range": "pessoal.",
    "target": "você",
    "duration": "uma cena",
    "components": "V, M",
    "descriptors": [
      "SUPERFICIAL",
      "UTILITÁRIO",
      "MÁGICO"
    ],
    "flavor": "Você passa a entender e consegue se comunicar com animais, feras e outras bestas.",
    "effect": "você se torna capaz de conversar com qualquer criatura do tipo Fera. A comunicação é limitada por sua compreensão da linguagem do animal, mas você pode fazer perguntas simples e receber respostas simples.",
    "description": "Efeito: você se torna capaz de conversar com qualquer criatura do tipo Fera. A comunicação é limitada por sua compreensão da linguagem do animal, mas você pode fazer perguntas simples e receber respostas simples.",
    "modifications": [
      {
        "costLabel": "+2 PE :",
        "kind": "MUDA",
        "text": "Duração: instantânea. Efeito: você escolhe um animal dentro do alcance da magia e convence-o a entregar uma mensagem. Ele viaja até o destinatário especificado, entregando a mensagem assim que o encontrar. O animal viaja uma quantidade de quilômetros igual a 100 vezes o seu bônus de proficiência. Se o animal for morto, a mensagem será perdida."
      },
      {
        "costLabel": "+1 PE :",
        "kind": "MUDA",
        "text": "Efeito: você escolhe um animal amigável dentro do alcance da magia. Ele fará o que puder para ajudá-lo pela duração, desde que não coloque em risco sua vida ou bem-estar ou seja ameaçado por você ou um de seus companheiros. Você pode aplicar essa modificação quantas vezes quiser, para afetar animais adicionais."
      }
    ]
  },
  {
    "id": "tele-entrega",
    "name": "Tele-entrega",
    "layer": "superficial",
    "type": "utilitario",
    "packId": "core",
    "epCost": 1,
    "execution": "acao_bonus",
    "range": "9 m (6 q).",
    "target": "uma criatura voluntária",
    "duration": "instantânea",
    "components": "V, S.",
    "descriptors": [
      "SUPERFICIAL",
      "UTILITÁRIO",
      "MÁGICO"
    ],
    "flavor": "Uma pequena fenda no Arcanum é aberta, possibilitando transportar objetos pequenos.",
    "effect": "você envia um objeto de até 3 de volume que esteja vestindo ou empunhando para uma criatura voluntária no alcance da magia. Caso tenha uma mão livre, ela pode escolher segurar o objeto, senão ele cai no mesmo espaço ocupado pela criatura.",
    "description": "Efeito: você envia um objeto de até 3 de volume que esteja vestindo ou empunhando para uma criatura voluntária no alcance da magia. Caso tenha uma mão livre, ela pode escolher segurar o objeto, senão ele cai no mesmo espaço ocupado pela criatura.",
    "modifications": [
      {
        "costLabel": "+1 PE :",
        "kind": "ADICIONA",
        "text": "Alcance: aumenta em +9 m (6 q). Você pode aplicar essa modificação quantas vezes quiser."
      },
      {
        "costLabel": "+1 PE :",
        "kind": "ADICIONA",
        "text": "Especial: aumenta o volume máximo do objeto transportado em +2. Você pode aplicar essa modificação quantas vezes quiser."
      },
      {
        "costLabel": "+3 PE [MUDA & ADICIONA]:",
        "kind": "ADICIONA",
        "text": "MUDA: Execução: [[EXEC:reacao]] Reação. ADICIONA: Gatilho: você saca um item. Efeito: o item sacado é enviado."
      }
    ]
  },
  {
    "id": "ventriloquismo",
    "name": "Ventriloquismo",
    "layer": "superficial",
    "type": "utilitario",
    "packId": "core",
    "epCost": 2,
    "execution": "acao_bonus",
    "range": "36 m (24 q).",
    "target": "ponto no alcance",
    "duration": "uma cena (concentração)",
    "components": "V, M.",
    "descriptors": [
      "SUPERFICIAL",
      "UTILITÁRIO",
      "ILUSÃO",
      "MÁGICO"
    ],
    "flavor": "Você projeta sua voz em um ponto distante.",
    "effect": "criaturas que estão no local conseguem ouvir sua voz como se você estivesse naquele ponto. Você pode falar até 25 palavras por vez e pode usar habilidades com o descritor VOZ a partir daquele ponto (não é possível conjurar magias a partir daquele ponto). Uma criatura pode usar sua [[EXEC:acao_bonus]] ação bônus para fazer um teste de INT contra a Proteção do seu atributo-chave de conjuração. Em um sucesso, ela percebe que é uma ilusão e não pode ser afetada por habilidades de VOZ usadas a partir daquele ponto.",
    "description": "Efeito: criaturas que estão no local conseguem ouvir sua voz como se você estivesse naquele ponto. Você pode falar até 25 palavras por vez e pode usar habilidades com o descritor VOZ a partir daquele ponto (não é possível conjurar magias a partir daquele ponto). Uma criatura pode usar sua ação bônus para fazer um teste de INT contra a Proteção do seu atributo-chave de conjuração. Em um sucesso, ela percebe que é uma ilusão e não pode ser afetada por habilidades de VOZ usadas a partir daquele ponto."
  },
  {
    "id": "acalma-multidao",
    "name": "Acalma-multidão",
    "layer": "rasa",
    "type": "controle",
    "packId": "core",
    "epCost": 3,
    "execution": "acao",
    "range": "18 m (12 q).",
    "target": "humanóides dentro de uma esfera de 6 m (4 q) de raio",
    "duration": "uma cena (concentração). Ataque: mágico vs SAB",
    "components": "V,S.",
    "descriptors": [
      "RASA",
      "CONTROLE",
      "ATAQUE",
      "ENCANTAMENTO",
      "MÁGICO"
    ],
    "flavor": "Você tenta suprimir emoções fortes em um grupo.",
    "hit": "escolha um dos efeitos a seguir: • você remove a condição Encantado ou Amedrontado do alvo e encerra a magia. • você torna o alvo Indiferente a criaturas hostis à sua escolha. Essa indiferença termina se o alvo for atacado ou se testemunhar quaisquer de seus aliados sendo atacados. Ao final da magia, o alvo percebe que havia sido afetado. • você melhora a atitude do alvo em uma categoria.",
    "miss": "o alvo percebe que tentou ser afetado.",
    "special": "o alvo pode escolher ser acertado, sem necessidade de teste.",
    "description": "Acerto: escolha um dos efeitos a seguir: • você remove a condição Encantado ou Amedrontado do alvo e encerra a magia. • você torna o alvo Indiferente a criaturas hostis à sua escolha. Essa indiferença termina se o alvo for atacado ou se testemunhar quaisquer de seus aliados sendo atacados. Ao final da magia, o alvo percebe que havia sido afetado. • você melhora a atitude do alvo em uma categoria. Erro: o alvo percebe que tentou ser afetado. Especial: o alvo pode escolher ser acertado, sem necessidade de teste.",
    "modifications": [
      {
        "costLabel": "+2 PE",
        "kind": "MUDA",
        "text": "Componentes: V. 4"
      },
      {
        "costLabel": "+2 PE",
        "kind": "MUDA",
        "text": "Componentes: S."
      },
      {
        "costLabel": "+4 PE",
        "kind": "MUDA",
        "text": "Acerto: atitude do alvo melhora para a categoria Aliado. Caso falhe no teste, o alvo percebe que tentou ser afetado e tem sua atitude diminuída em uma categoria. Kwame não permite que a magia \"Ventriloquismo\" o distraia."
      }
    ]
  },
  {
    "id": "aspecto-aracnoide",
    "name": "Aspecto Aracnoide",
    "layer": "rasa",
    "type": "controle",
    "packId": "core",
    "epCost": 3,
    "execution": "acao",
    "range": "toque.",
    "target": "uma criatura",
    "duration": "uma cena",
    "components": "V, S, M.",
    "descriptors": [
      "RASA",
      "CONTROLE",
      "ASPECTO",
      "MÁGICO"
    ],
    "flavor": "Você toca uma criatura, fazendo com que ela manifeste poderes como uma aranha humanoide.",
    "effect": "o alvo recebe deslocamento de escalada igual ao seu deslocamento terrestre. Além disso, ele pode usar as habilidades “Bola de Teia” e “Tecer Teia”.",
    "description": "Efeito: o alvo recebe deslocamento de escalada igual ao seu deslocamento terrestre. Além disso, ele pode usar as habilidades “Bola de Teia” e “Tecer Teia”.",
    "subAbilities": [
      {
        "name": "Bola de Teia",
        "execution": "acao_bonus",
        "epCost": 0,
        "descriptors": [
          "RASA",
          "CONTROLE",
          "ATAQUE",
          "CONTUNDENTE",
          "MÁGICO"
        ],
        "range": "18 m (12 q).",
        "target": "uma criatura",
        "hit": "escolha um dos efeitos: • 1d8 pontos de dano CONTUNDENTE • o alvo fica Contido até o final da cena. • O alvo fica silenciado (não pode usar habilidades com o descritor VOZ ou magias com componentes verbais) até o final do seu próximo turno.",
        "summary": "Acerto: escolha um dos efeitos: • 1d8 pontos de dano CONTUNDENTE • o alvo fica Contido até o final da cena. • O alvo fica silenciado (não pode usar habilidades com o descritor VOZ ou magias com componentes verbais) até o final do seu próximo turno.",
        "modifications": []
      },
      {
        "name": "Tecer teia",
        "execution": "acao",
        "epCost": 0,
        "descriptors": [
          "RASA",
          "ATAQUE",
          "MÁGICO"
        ],
        "range": "9 m (6 q).",
        "target": "espaço vazio no alcance",
        "effect": "você cria uma rede de teia em uma área de 4,5 m (3 q) de raio em alcance, tornando a área terreno difícil. Sempre que criaturas entrarem na área ou começarem seu turno nela, você pode fazer um ATAQUE mágico vs DES delas. Em um acerto, a criatura fica presa na teia até o final do seu próximo turno. Uma criatura presa pode usar uma [[EXEC:acao]] ação para tentar libertar-se, realizando um ATAQUE contra a Proteção de seu atributo- -chave de conjuração. Se a criatura acertar, ela solta-se e pode mover-se normalmente.",
        "summary": "Efeito: você cria uma rede de teia em uma área de 4,5 m (3 q) de raio em alcance, tornando a área terreno difícil. Sempre que criaturas entrarem na área ou começarem seu turno nela, você pode fazer um ATAQUE mágico vs DES delas. Em um acerto, a criatura fica presa na teia até o final do seu próximo turno. Uma criatura presa pode usar uma [[EXEC:acao]] ação para tentar libertar-se, realizando um ATAQUE contra a Proteção de seu atributo- -chave de conjuração. Se a criatura acertar, ela solta-se e pode mover-se normalmente.",
        "modifications": []
      }
    ]
  },
  {
    "id": "cubo-gentil",
    "name": "Cubo Gentil",
    "layer": "rasa",
    "type": "controle",
    "packId": "core",
    "epCost": 3,
    "execution": "acao",
    "range": "9 m (6 q).",
    "target": "espaço vazio no alcance",
    "duration": "uma cena",
    "components": "V, S.",
    "descriptors": [
      "RASA",
      "CONTROLE",
      "CRIAÇÃO",
      "CURA",
      "MÁGICO"
    ],
    "flavor": "Você busca energias positivas do Arcanum, que se condensam em um cubo de cores vibrantes.",
    "effect": "um cubo colorido de 1,5 m (1 q) de lado é invocado no espaço. Ele tem uma quantidade de cargas igual a 2d6 + o atributo-chave de conjuração. Você pode escolher quais criaturas podem tocá-lo para recuperar pontos de vida. Elas podem gastar uma [[EXEC:acao]] ação e duas cargas para recuperar 2d4+2 pontos de vida, ou uma [[EXEC:acao_bonus]] ação bônus e uma carga para recuperar 1d4+1 pontos de vida. Essa magia não tem efeito sobre mortos-vivos ou constructos.",
    "special": "você pode usar uma [[EXEC:acao_bonus]] ação bônus para mover o cubo para um espaço desocupado em até 6 m (4 q), desde que você esteja a até 9 m (6 q) dele. Quando a última carga for gasta, o cubo desfaz-se em purpurina.",
    "description": "Efeito: um cubo colorido de 1,5 m (1 q) de lado é invocado no espaço. Ele tem uma quantidade de cargas igual a 2d6 + o atributo-chave de conjuração. Você pode escolher quais criaturas podem tocá-lo para recuperar pontos de vida. Elas podem gastar uma ação e duas cargas para recuperar 2d4+2 pontos de vida, ou uma ação bônus e uma carga para recuperar 1d4+1 pontos de vida. Essa magia não tem efeito sobre mortos-vivos ou constructos. Especial: você pode usar uma ação bônus para mover o cubo para um espaço desocupado em até 6 m (4 q), desde que você esteja a até 9 m (6 q) dele. Quando a última carga for gasta, o cubo desfaz-se em purpurina.",
    "modifications": [
      {
        "costLabel": "+1 PE",
        "kind": "ADICIONA",
        "text": "Efeito: aumenta a quantidade de cargas em +1d6+1. Você pode aplicar essa modificação quantas vezes quiser."
      },
      {
        "costLabel": "+2 PE",
        "kind": "MUDA",
        "text": "Efeito: a criatura recupera 1d6+1 pontos de vida com uma [[EXEC:acao_bonus]] ação bônus e 2d6+2 pontos de vida com uma [[EXEC:acao]] ação."
      },
      {
        "costLabel": "+2 PE  e [ADICIONA]",
        "kind": "MUDA",
        "text": "[MUDA] Duração: cena (concentração). [ADICIONA] Efeito: escolha uma quantidade de criaturas adjacentes ao cubo. Elas imediatamente recuperam 1d4+1 pontos de vida. No começo do seu turno, você pode gastar uma quantidade de cargas a sua escolha. Para cada carga que gastar, você pode escolher uma criatura adjacente ao cubo para recuperar 1d4+1 pontos de vida."
      }
    ]
  },
  {
    "id": "imobilizar-criatura",
    "name": "Imobilizar Criatura",
    "layer": "rasa",
    "type": "controle",
    "packId": "core",
    "epCost": 4,
    "execution": "acao",
    "range": "toque.",
    "target": "uma criatura do tipo humanoide, animal, planta ou morto-vivo à sua vista no alcance da magia",
    "duration": "uma cena (concentração). Ataque: mágico vs FOR",
    "components": "V, S, M.",
    "descriptors": [
      "RASA",
      "CONTROLE",
      "ATAQUE",
      "MÁGICO"
    ],
    "flavor": "Uma rajada de energia mental é disparada contra uma criatura que pode ficar paralisada.",
    "hit": "o alvo fica Paralisado. Você deve repetir o ataque no início de cada um de seus turnos, encerrando a magia em uma falha.",
    "description": "Acerto: o alvo fica Paralisado. Você deve repetir o ataque no início de cada um de seus turnos, encerrando a magia em uma falha.",
    "modifications": [
      {
        "costLabel": "+2 :",
        "kind": "MUDA",
        "text": "Ataque: mágico vs SAB."
      },
      {
        "costLabel": "+2 :",
        "kind": "ADICIONA",
        "text": "Alvo: você também pode escolher uma criatura dos tipos celestial, constructo, gosma e feérico."
      },
      {
        "costLabel": "+4 :",
        "kind": "ADICIONA",
        "text": "Alvo: você também pode escolher uma criatura dos tipos elemental, ínfero, gigante e monstro."
      }
    ]
  },
  {
    "id": "invisibilidade-da-testemunha",
    "name": "Invisibilidade da Testemunha",
    "layer": "rasa",
    "type": "controle",
    "packId": "core",
    "epCost": 3,
    "execution": "acao",
    "range": "toque.",
    "target": "uma criatura",
    "duration": "uma cena (concentração)",
    "components": "V, S, M",
    "descriptors": [
      "RASA",
      "CONTROLE",
      "ASPECTO",
      "MÁGICO"
    ],
    "flavor": "Você toca uma criatura, que se torna invisível.",
    "effect": "o alvo fica Invisível. Qualquer coisa que ele estiver usando ou carregando torna-se invisível enquanto estiver em sua posse.",
    "special": "se o alvo efetuar um ATAQUE ou conjurar uma magia, o efeito encerra-se, assim como a magia.",
    "description": "Efeito: o alvo fica Invisível. Qualquer coisa que ele estiver usando ou carregando torna-se invisível enquanto estiver em sua posse. Especial: se o alvo efetuar um ATAQUE ou conjurar uma magia, o efeito encerra-se, assim como a magia.",
    "modifications": [
      {
        "costLabel": "+1 PE :",
        "kind": "ADICIONA",
        "text": "Alvo: a magia afeta uma criatura adicional. Você pode aplicar essa modificação quantas vezes quiser."
      },
      {
        "costLabel": "+3 PE",
        "kind": "REMOVE",
        "text": "Especial: se o alvo realizar um ATAQUE ou conjurar uma magia, o efeito encerra-se, assim como a magia."
      }
    ]
  },
  {
    "id": "pele-de-urodelo",
    "name": "Pele de Urodelo",
    "layer": "rasa",
    "type": "controle",
    "packId": "core",
    "epCost": 4,
    "execution": "acao",
    "range": "toque.",
    "target": "uma criatura",
    "duration": "uma cena (concentração)",
    "components": "V, S.",
    "descriptors": [
      "RASA",
      "CONTROLE",
      "ELEMENTAL",
      "MÁGICO",
      "SUPORTE"
    ],
    "flavor": "O alvo afetado por essa magia fica com a pele coberta por pintinhas mágicas capazes de ampliar a resistência contra dano elemental.",
    "effect": "escolha um elemento. O alvo fica Protegido contra todos os ataques com que causem dano do mesmo tipo que o elemento ou que tenham o descritor ELEMENTAL. Além disso, o alvo ganha resistência ao tipo de dano do elemento escolhido.",
    "description": "Efeito: escolha um elemento. O alvo fica Protegido contra todos os ataques com que causem dano do mesmo tipo que o elemento ou que tenham o descritor ELEMENTAL. Além disso, o alvo ganha resistência ao tipo de dano do elemento escolhido.",
    "modifications": [
      {
        "costLabel": "+1 PE :",
        "kind": "ADICIONA",
        "text": "Alvo: uma criatura adicional é afetada. Você pode aplicar essa modificação quantas vezes quiser."
      },
      {
        "costLabel": "+2 PE :",
        "kind": "MUDA",
        "text": "Duração: uma cena."
      },
      {
        "costLabel": "+3 PE :",
        "kind": "ADICIONA",
        "text": "Efeito: o alvo passa a ter vantagem em ataques contra criaturas do tipo ELEMENTAL."
      }
    ]
  },
  {
    "id": "psionismo",
    "name": "Psionismo",
    "layer": "rasa",
    "type": "controle",
    "packId": "core",
    "epCost": 4,
    "execution": "acao",
    "range": "36 m (24 q).",
    "target": "criaturas dentro de um cubo de 9 m (6 q) de lado",
    "duration": "uma cena (concentração). Ataque: mágico vs SAB",
    "components": "S, M.",
    "descriptors": [
      "RASA",
      "CONTROLE",
      "MÁGICO"
    ],
    "flavor": "Você cria um padrão distorcido de cores que serpenteia no ar, hipnotizando os alvos.",
    "hit": "o alvo fica Enfeitiçado. Enquanto estiver assim, ele também fica Incapacitado e têm deslocamento igual a 0 m",
    "special": "a magia se encerra caso o alvo sofra dano enquanto está afetado por ela, ou se alguém usar uma ação para sacudi-lo.",
    "description": "Acerto: o alvo fica Enfeitiçado. Enquanto estiver assim, ele também fica Incapacitado e têm deslocamento igual a 0 m Especial: a magia se encerra caso o alvo sofra dano enquanto está afetado por ela, ou se alguém usar uma ação para sacudi-lo.",
    "modifications": [
      {
        "costLabel": "+2 PE :",
        "kind": "ADICIONA",
        "text": "Você projeta sua mente para um local, podendo ver e ouvir a partir de lá. Execução: 10 minutos. Alcance: 1,5 km. Alvo: um local famíliar (um lugar que visitou ou que já tenha visto), ou um local óbvio, mas que não lhe seja familiar (como atrás de uma porta, contornando uma esquina ou em um bosque). Efeito: você cria um sensor invisível no local e pode ver e ouvir como se estivesse no espaço ocupado por ele. Especial: o sensor não pode ser atacado nem ser alvo de qualquer outro tipo de interação, mas 4 uma criatura que possa ver objetos invisíveis o vê, enxergando um orbe luminoso e intangível do tamanho de um punho."
      }
    ]
  },
  {
    "id": "velocidade-de-enoch",
    "name": "Velocidade de Enoch",
    "layer": "rasa",
    "type": "controle",
    "packId": "core",
    "epCost": 3,
    "execution": "acao",
    "range": "9 m (6 q).",
    "target": "uma criatura voluntária",
    "duration": "uma cena (concentração)",
    "components": "V, S, M.",
    "descriptors": [
      "RASA",
      "CONTROLE",
      "MÁGICO",
      "SUPORTE"
    ],
    "flavor": "Você concentra a energia cinética de Enoch que paira pelo Arcanum em uma criatura singular, expandindo sua capacidade de movimento e ação.",
    "effect": "o deslocamento do alvo é dobrado, ganhando +2 em Proteções físicas e uma [[EXEC:acao_bonus]] ação bônus adicional em cada um de seus turnos. Essa ação não pode ser usada para conjurar magias.",
    "special": "quando a magia termina, o alvo não pode mover-se ou executar ações até o final de seu próximo turno, por conta da onda de letargia que o domina.",
    "description": "Efeito: o deslocamento do alvo é dobrado, ganhando +2 em Proteções físicas e uma ação bônus adicional em cada um de seus turnos. Essa ação não pode ser usada para conjurar magias. Especial: quando a magia termina, o alvo não pode mover-se ou executar ações até o final de seu próximo turno, por conta da onda de letargia que o domina.",
    "modifications": [
      {
        "costLabel": "+2 PE :",
        "kind": "ADICIONA",
        "text": "Efeito: o alvo recebe uma [[EXEC:acao]] ação adicional em vez de uma [[EXEC:acao_bonus]] ação bônus."
      },
      {
        "costLabel": "+2 PE :",
        "kind": "MUDA",
        "text": "Duração: uma cena."
      },
      {
        "costLabel": "+4 PE :",
        "kind": "ADICIONA",
        "text": "Efeito: o alvo recebe uma [[EXEC:acao]] ação adicional, além da [[EXEC:acao_bonus]] ação bônus adicional. Ao final da magia, ele também fica Desprotegido até o final do seu próximo turno."
      }
    ]
  },
  {
    "id": "amarras-elementais",
    "name": "Amarras Elementais",
    "layer": "rasa",
    "type": "ofensivo",
    "packId": "core",
    "epCost": 3,
    "execution": "acao",
    "range": "9 m (6 q).",
    "target": "uma criatura",
    "duration": "uma cena (concentração)",
    "components": "V, S.",
    "descriptors": [
      "RASA",
      "OFENSIVO",
      "ATAQUE",
      "ELEMENTAL",
      "MÁGICO"
    ],
    "flavor": "Você conjura uma série de correntes espectrais que prendem a criatura",
    "effect": "o alvo fica Agarrado. Ele pode usar uma [[EXEC:acao]] ação para fazer um teste de FOR contra a Proteção do seu atributo-chave de conjuração para soltar-se. Em um sucesso, ele sofre 3d6 pontos de dano do tipo escolhido e rompe as correntes, encerrando a condição. O dano é reduzido em 1d6 para cada 5 pontos que superar sua Proteção.",
    "special": "ao aprender essa magia, escolha um elemento. O dano é do tipo desse elemento.",
    "description": "Efeito: o alvo fica Agarrado. Ele pode usar uma ação para fazer um teste de FOR contra a Proteção do seu atributo-chave de conjuração para soltar-se. Em um sucesso, ele sofre 3d6 pontos de dano do tipo escolhido e rompe as correntes, encerrando a condição. O dano é reduzido em 1d6 para cada 5 pontos que superar sua Proteção. Especial: ao aprender essa magia, escolha um elemento. O dano é do tipo desse elemento.",
    "modifications": [
      {
        "costLabel": "+2 PE",
        "kind": "MUDA",
        "text": "Alcance: 18 m (12 q)."
      },
      {
        "costLabel": "+2 PE",
        "kind": "ADICIONA",
        "text": "Efeito: aumenta o dano causado em +1d6 pontos de dano do mesmo tipo, criando mais uma corrente. Você pode aplicar essa modificação quantas vezes quiser."
      }
    ]
  },
  {
    "id": "asas-douradas-de-seraph",
    "name": "Asas Douradas de Seraph",
    "layer": "rasa",
    "type": "ofensivo",
    "packId": "core",
    "epCost": 3,
    "execution": "acao",
    "range": "pessoal.",
    "target": "você",
    "duration": "uma cena (concentração)",
    "components": "V, S, M.",
    "descriptors": [
      "RASA",
      "OFENSIVO",
      "RADIANTE",
      "DIVINO",
      "MÁGICO"
    ],
    "flavor": "Você invoca um par de asas douradas carregadas de energia divina, permitindo que você arranque e arremesse as penas para atacar.",
    "effect": "você ilumina uma esfera de 9 m (6 q) centrada em você. Enquanto a magia estiver ativa, você pode usar a habilidade “Arrancar Penas”.",
    "special": "ao conjurar essa magia, todas as criaturas adjacentes a você sofrem 1d8 pontos de dano RADIANTE.",
    "description": "Efeito: você ilumina uma esfera de 9 m (6 q) centrada em você. Enquanto a magia estiver ativa, você pode usar a habilidade “Arrancar Penas”. Especial: ao conjurar essa magia, todas as criaturas adjacentes a você sofrem 1d8 pontos de dano RADIANTE.",
    "subAbilities": [
      {
        "name": "Arrancar Penas",
        "execution": "acao_bonus",
        "epCost": 0,
        "descriptors": [
          "RASA",
          "OFENSIVO",
          "ATAQUE",
          "RADIANTE",
          "DIVINO",
          "MÁGICO"
        ],
        "range": "9 m (24 q).",
        "target": "um criatura",
        "hit": "escolha um dos efeitos: • 2d6 pontos de dano RADIANTE. • o alvo fica Desorientado. • o alvo recupera 1d6 pontos de vida. Ele pode escolher ser acertado neste ataque.",
        "summary": "Acerto: escolha um dos efeitos: • 2d6 pontos de dano RADIANTE. • o alvo fica Desorientado. • o alvo recupera 1d6 pontos de vida. Ele pode escolher ser acertado neste ataque.",
        "modifications": []
      }
    ]
  },
  {
    "id": "bola-de-fogo",
    "name": "Bola de Fogo",
    "layer": "rasa",
    "type": "ofensivo",
    "packId": "core",
    "epCost": 4,
    "execution": "acao",
    "range": "27 m (18 q).",
    "target": "criaturas dentro de uma esfera de 6 m (4 q) raio",
    "duration": "instantânea. Ataque: mágico vs DES",
    "components": "V,S,M",
    "descriptors": [
      "RASA",
      "OFENSIVO",
      "ÍGNEO",
      "ATAQUE",
      "ELEMENTAL",
      "MÁGICO"
    ],
    "flavor": "Um rastro brilhante lampeja de seu dedo, desabrochando em uma explosão de chamas.",
    "hit": "8d6 pontos de dano ÍGNEO.",
    "miss": "metade do dano.",
    "description": "Acerto: 8d6 pontos de dano ÍGNEO. Erro: metade do dano.",
    "modifications": [
      {
        "costLabel": "+1 PE",
        "kind": "ADICIONA",
        "text": "Acerto: aumenta o dano causado em +1d6. Você pode aplicar essa modificação quantas vezes quiser."
      },
      {
        "costLabel": "+4 PE",
        "kind": "MUDA",
        "text": "A magia não explode instantaneamente, sendo concentrada em uma esfera elemental minúscula. Duração: uma cena (concentração). Acerto: 12d6 pontos de dano ÍGNEO. Especial: ao final do seu turno, o dano da magia aumenta em +1d6. Você pode detonar a esfera com uma [[EXEC:reacao]] reação, encerrando o efeito. Se a esfera for tocada, ela é detonada e encerra o efeito."
      }
    ]
  },
  {
    "id": "derreter-mente",
    "name": "Derreter Mente",
    "layer": "rasa",
    "type": "ofensivo",
    "packId": "core",
    "epCost": 5,
    "execution": "acao",
    "range": "toque.",
    "target": "uma criatura.",
    "duration": "instantânea. Ataque: mágico vs SAB",
    "components": "V, S, M",
    "descriptors": [
      "RASA",
      "CONTROLE",
      "ATAQUE",
      "PSÍQUICO",
      "MÁGICO"
    ],
    "flavor": "Você emana uma forte sobrecarga mental no alvo, quebrando seus bloqueios mentais",
    "hit": "10d6 pontos de dano PSÍQUICO. Além disso, escolha um atributo mental do alvo. O alvo fica Desprotegido naquele atributo até seu próximo descanso.",
    "miss": "metade do dano e não fica Desprotegido.",
    "description": "Acerto: 10d6 pontos de dano PSÍQUICO. Além disso, escolha um atributo mental do alvo. O alvo fica Desprotegido naquele atributo até seu próximo descanso. Erro: metade do dano e não fica Desprotegido.",
    "modifications": [
      {
        "costLabel": "+2 PE",
        "kind": "ADICIONA",
        "text": "Acerto: aumenta o dano causado em +2d6."
      },
      {
        "costLabel": "+4 PE",
        "kind": "MUDA",
        "text": "Efeito: 10d6 pontos de dano PSÍQUICO. Além disso, fica permanentemente Desprotegido (mental). Especial: você deve sacrificar 2 pontos de ênfase totais para conjurar essa magia. Um poderoso Ocultista, em conexão com o Arcanum."
      }
    ]
  },
  {
    "id": "desespero-das-almas-perdidas",
    "name": "Desespero das Almas Perdidas",
    "layer": "rasa",
    "type": "ofensivo",
    "packId": "core",
    "epCost": 3,
    "execution": "acao",
    "range": "27 m (18 q).",
    "target": "criaturas dentro de uma esfera de 6 m (4 q) de raio",
    "duration": "instantânea. Ataque: mágico vs CON",
    "components": "V, S, M.",
    "descriptors": [
      "RASA",
      "OFENSIVO",
      "ATAQUE",
      "MÁGICO",
      "NECRÓTICO"
    ],
    "flavor": "Você rompe a realidade para buscar gritos e lamentos de almas no Corredor d’A Morte, condensando-as em uma esfera de energia negativa.",
    "hit": "6d6 pontos de dano NECRÓTICO.",
    "miss": "metade do dano.",
    "special": "mortos-vivos e criaturas não vivas são imunes a essa magia.",
    "description": "Acerto: 6d6 pontos de dano NECRÓTICO. Erro: metade do dano. Especial: mortos-vivos e criaturas não vivas são imunes a essa magia.",
    "modifications": [
      {
        "costLabel": "+2 PE",
        "kind": "ADICIONA",
        "text": "Alvo: aumenta o raio da esfera em +3 m (2 q). Você pode aplicar essa modificação quantas vezes quiser."
      },
      {
        "costLabel": "+2 PE",
        "kind": "ADICIONA",
        "text": "Acerto: o alvo fica Amedrontado até o final do seu próximo turno."
      },
      {
        "costLabel": "+4 PE",
        "kind": "MUDA",
        "text": "Duração: uma cena (concentração). Efeito: a esfera de energia negativa permanece no local pela duração. No início de cada um dos seus 4 turnos, você pode fazer um ataque contra as criaturas na área. Especial: você pode mover a esfera até 9 m (6 q) em um local à sua escolha com uma [[EXEC:acao_bonus]] ação bônus."
      }
    ]
  },
  {
    "id": "gosma-acida-amigavel",
    "name": "Gosma Ácida Amigável",
    "layer": "rasa",
    "type": "ofensivo",
    "packId": "core",
    "epCost": 4,
    "execution": "acao",
    "range": "18 m (12 q).",
    "target": "espaço vazio no alcance.",
    "duration": "uma cena (concentração). Ataque: mágico vs FOR",
    "components": "V, S, M",
    "descriptors": [
      "RASA",
      "OFENSIVO",
      "ÁCIDO",
      "CRIAÇÃO",
      "ELEMENTAL",
      "MÁGICO"
    ],
    "flavor": "Você invoca uma gosma ácida amorfa ácida que é nojenta, fedida e pegajosa, aterrorizando seus inimigos.",
    "hit": "criaturas em um cubo de 3 m (2 q) em que a gosma foi invocada ou adjacentes à ela sofrem 4d10 pontos de dano ÁCIDO.",
    "effect": "esta magia invoca uma gosma ácida (tamanho Grande). Enquanto ela estiver ativa, você pode usar a habilidade “Comandar Gosma”.",
    "description": "Acerto: criaturas em um cubo de 3 m (2 q) em que a gosma foi invocada ou adjacentes à ela sofrem 4d10 pontos de dano ÁCIDO. Efeito: esta magia invoca uma gosma ácida (tamanho Grande). Enquanto ela estiver ativa, você pode usar a habilidade “Comandar Gosma”.",
    "modifications": [
      {
        "costLabel": "+2 PE",
        "kind": "ADICIONA",
        "text": "Efeito: aumenta o dano causado pela magia e pelo ataque da habilidade “Comandar Gosma” em +1d10 pontos de dano do mesmo tipo. Você pode aplicar essa modificação quantas vezes quiser."
      }
    ],
    "subAbilities": [
      {
        "name": "Comandar Gosma",
        "execution": "acao_bonus",
        "epCost": 0,
        "descriptors": [
          "RASA",
          "ATAQUE",
          "ÁCIDO",
          "ELEMENTAL",
          "MÁGICO"
        ],
        "range": "36 m (24 q).",
        "target": "1 criatura dentro da gosma ou adjacente a ela",
        "attack": "mágico vs FOR.",
        "hit": "Escolha um dos efeitos: • 1d10 pontos de dano ÁCIDO; • o alvo tem sua movimentação reduzida pela metade até o início de seu próximo turno; • o alvo fica Agarrado e a gosma fica Agarrando o alvo. Ela usa seu atributo-chave de conjuração em testes opostos para continuar agarrando um alvo.",
        "special": "você pode escolher movimentar a gosma 6 m (4 q) antes ou depois do ataque.",
        "summary": "Ataque: mágico vs FOR. Acerto: Escolha um dos efeitos: • 1d10 pontos de dano ÁCIDO; • o alvo tem sua movimentação reduzida pela metade até o início de seu próximo turno; • o alvo fica Agarrado e a gosma fica Agarrando o alvo. Ela usa seu atributo-chave de conjuração em testes opostos para continuar agarrando um alvo. Especial: você pode escolher movimentar a gosma 6 m (4 q) antes ou depois do ataque.",
        "modifications": [
          {
            "costLabel": "+2 PE",
            "kind": "MUDA",
            "text": "Alvo: uma criatura Agarrada pela gosma. Acerto: 4d10 pontos de dano ácido e o alvo fica Desprotegido até o início do seu próximo turno."
          }
        ]
      }
    ]
  },
  {
    "id": "maldicao-fungica-de-simon",
    "name": "Maldição Fúngica de Simon",
    "layer": "rasa",
    "type": "ofensivo",
    "packId": "core",
    "epCost": 4,
    "execution": "acao",
    "range": "18 m (12 q).",
    "target": "uma criatura",
    "duration": "instantânea",
    "components": "V, S, M.",
    "descriptors": [
      "RASA",
      "OFENSIVO",
      "ATAQUE",
      "VENENO",
      "MÁGICO"
    ],
    "flavor": "Você faz com que cogumelos cresçam e prejudiquem as articulações do alvo.",
    "attack": "mágico vs CON.",
    "hit": "10d6 pontos de dano VENENOSO e o alvo tem desvantagem em testes com atributos físicos até o início do seu próximo turno.",
    "miss": "metade do dano e não sofre desvantagem.",
    "description": "Ataque: mágico vs CON. Acerto: 10d6 pontos de dano VENENOSO e o alvo tem desvantagem em testes com atributos físicos até o início do seu próximo turno. Erro: metade do dano e não sofre desvantagem.",
    "modifications": [
      {
        "costLabel": "+2 PE",
        "kind": "ADICIONA",
        "text": "Alcance: aumenta o dano causado em +2d6."
      }
    ]
  },
  {
    "id": "po-ruidoso-catalisado",
    "name": "Pó Ruidoso Catalisado",
    "layer": "rasa",
    "type": "ofensivo",
    "packId": "core",
    "epCost": 3,
    "execution": "acao_bonus",
    "range": "toque.",
    "target": "Uma arma com o descritor DISPARÁVEL ou ARREMESSÁVEL",
    "duration": "uma cena",
    "components": "S.",
    "descriptors": [
      "RASA",
      "OFENSIVO",
      "TROVEJANTE",
      "MÁGICO"
    ],
    "flavor": "Você invoca um punhado de pó ruidoso catalisado diretamente do Arcanum.",
    "effect": "ao acertar um ataque com essa arma, você pode detonar o pó em um estrondo barulhento para causar +2d6 pontos de dano adicional TROVEJANTE e pode usar a habilidade “Detonação Ruidosa”.",
    "special": "ao usar a habilidade “Detonação Ruidosa”, o efeito da magia é encerrado.",
    "description": "Efeito: ao acertar um ataque com essa arma, você pode detonar o pó em um estrondo barulhento para causar +2d6 pontos de dano adicional TROVEJANTE e pode usar a habilidade “Detonação Ruidosa”. Especial: ao usar a habilidade “Detonação Ruidosa”, o efeito da magia é encerrado.",
    "modifications": [
      {
        "costLabel": "+1 PE :",
        "kind": "ADICIONA",
        "text": "Efeito: aumenta o dano causado pela magia e pela habilidade “Detonação Ruidosa” em +1d6. Você pode aplicar essa modificação quantas vezes quiser."
      },
      {
        "costLabel": "+2 PE :",
        "kind": "ADICIONA",
        "text": "Efeito: além do normal, em um acerto você empurra os alvos em uma direção a sua escolha. Eles são empurrados 1,5 m (1 q) para cada d6 de dano que sofrerem (tanto pela magia quanto pela habilidade “Detonação Ruidosa”)."
      },
      {
        "costLabel": "+3 PE :",
        "kind": "REMOVE",
        "text": "Especial: ao usar a habilidade “Detonação Ruidosa”, o efeito da magia é encerrado."
      }
    ],
    "subAbilities": [
      {
        "name": "Detonação Ruidosa",
        "execution": "acao_livre",
        "epCost": 0,
        "descriptors": [
          "RASA",
          "TROVEJANTE",
          "ATAQUE",
          "MÁGICO"
        ],
        "target": "criaturas em uma esfera de raio 4,5 m (3 q) centrada no alvo do ataque",
        "duration": "instantânea. Ataque: mágico vs CON",
        "hit": "2d6 pontos de dano TROVEJANTE.",
        "miss": "metade do dano.",
        "special": "a detonação é centrada no alvo do ataque que você aplicou o “Pó Ruidoso Catalisado”. Você só pode usar essa habilidade uma vez por rodada e não pode utilizá-la duas rodadas seguidas.",
        "summary": "Acerto: 2d6 pontos de dano TROVEJANTE. Erro: metade do dano. Especial: a detonação é centrada no alvo do ataque que você aplicou o “Pó Ruidoso Catalisado”. Você só pode usar essa habilidade uma vez por rodada e não pode utilizá-la duas rodadas seguidas.",
        "modifications": []
      }
    ]
  },
  {
    "id": "atoleiro-magico-de-dom-guilherme",
    "name": "Atoleiro Mágico de Dom Guilherme",
    "layer": "rasa",
    "type": "utilitario",
    "packId": "core",
    "epCost": 3,
    "execution": "acao",
    "range": "9 m (6 q).",
    "target": "espaço vazio no alcance",
    "duration": "uma cena (concentração)",
    "components": "V, S, M.",
    "descriptors": [
      "RASA",
      "UTILITÁRIO",
      "MÁGICO"
    ],
    "flavor": "Usando as poderosas forças do Arcanum, você manifesta parte do atoleiro mágico que está sob cuidados de Dom Guilherme das Vieiras, o Dragão Verde da Nova Alvorada.",
    "effect": "você cria uma poça elemental no alvo. Ela tem até doze cubos de 1,5 m (1 q) de lado, que você pode organizar como preferir. Cada cubo deve ter pelo menos uma face adjacente a outro cubo. Inimigos que começarem o turno dentro da poça sofrem 4d10 pontos de dano ÁCIDO. Durante seu turno, você pode usar uma [[EXEC:acao_bonus]] ação bônus para reposicionar uma quantidade de cubos da poça igual ao seu bônus de proficiência.",
    "special": "ao conjurar a magia e sempre que uma nova criatura entrar na poça, você pode escolher quais criaturas na área não irão sofrer o dano ÁCIDO ao começar o turno dentro da poça. Se fizer isso, enquanto elas estiverem dentro da poça seus ATAQUES causam +2d6 pontos de dano VENENOSO.",
    "description": "Efeito: você cria uma poça elemental no alvo. Ela tem até doze cubos de 1,5 m (1 q) de lado, que você pode organizar como preferir. Cada cubo deve ter pelo menos uma face adjacente a outro cubo. Inimigos que começarem o turno dentro da poça sofrem 4d10 pontos de dano ÁCIDO. Durante seu turno, você pode usar uma ação bônus para reposicionar uma quantidade de cubos da poça igual ao seu bônus de proficiência. Especial: ao conjurar a magia e sempre que uma nova criatura entrar na poça, você pode escolher quais criaturas na área não irão sofrer o dano ÁCIDO ao começar o turno dentro da poça. Se fizer isso, enquanto elas estiverem dentro da poça seus ATAQUES causam +2d6 pontos de dano VENENOSO.",
    "modifications": [
      {
        "costLabel": "+1 PE",
        "kind": "ADICIONA",
        "text": "4 Efeito: aumenta o número de cubos da poça em +2. Você pode escolher essa modificação quantas vezes quiser."
      }
    ]
  },
  {
    "id": "carroca-astral",
    "name": "Carroça Astral",
    "layer": "rasa",
    "type": "utilitario",
    "packId": "core",
    "epCost": 3,
    "execution": "especial",
    "range": "9 m (6 q).",
    "target": "espaço vazio no alcance",
    "duration": "até o final do próximo descanso longo",
    "components": "V, S, M.",
    "executionDetail": "1 turno completo.",
    "descriptors": [
      "RASA",
      "UTILITÁRIO",
      "CRIAÇÃO",
      "MÁGICO"
    ],
    "flavor": "Você convoca uma carroça vinda diretamente do Arcanum.",
    "effect": "você uma carroça mágica. Ela é grande o suficiente para transportar 6 criaturas médias de maneira confortável, ignora terreno difícil e se movimenta ao seu comando, ignorando a necessidade de um piloto. Ela tem deslocamento de 12 m (8 q) e reduz as consequências de deslocamento em Cenas de Exploração em uma categoria.",
    "special": "caso seja necessário um teste para conduzi- -la, você pode usar Arcanismo nesse teste.",
    "description": "Efeito: você uma carroça mágica. Ela é grande o suficiente para transportar 6 criaturas médias de maneira confortável, ignora terreno difícil e se movimenta ao seu comando, ignorando a necessidade de um piloto. Ela tem deslocamento de 12 m (8 q) e reduz as consequências de deslocamento em Cenas de Exploração em uma categoria. Especial: caso seja necessário um teste para conduzi- -la, você pode usar Arcanismo nesse teste.",
    "modifications": [
      {
        "costLabel": "+2 PE",
        "kind": "ADICIONA",
        "text": "Efeito: aumenta a capacidade da carroça em +2 criaturas. Você pode aplicar essa modificação quantas vezes quiser."
      }
    ]
  },
  {
    "id": "ligacao-telepatica",
    "name": "Ligação Telepática",
    "layer": "rasa",
    "type": "utilitario",
    "packId": "core",
    "epCost": 3,
    "execution": "acao",
    "range": "toque.",
    "target": "duas criaturas voluntárias",
    "duration": "até o final do próximo descanso longo",
    "components": "S.",
    "descriptors": [
      "RASA",
      "UTILITÁRIO",
      "MÁGICO",
      "SUPORTE"
    ],
    "flavor": "Você une as consciências através de energia psíquica, criando um elo mental entre os alvos.",
    "effect": "os alvos podem se comunicar telepaticamente, sem dependerem de idioma ou distância, mas não podendo estar em mundos diferentes.",
    "description": "Efeito: os alvos podem se comunicar telepaticamente, sem dependerem de idioma ou distância, mas não podendo estar em mundos diferentes.",
    "modifications": [
      {
        "costLabel": "+1 PE :",
        "kind": "ADICIONA",
        "text": "Alvo: aumenta o número de criaturas afetadas em +1. Você pode aplicar essa modificação quantas vezes quiser."
      },
      {
        "costLabel": "+1 PE",
        "kind": "MUDA",
        "text": "Alcance: 6 m (4 q)."
      },
      {
        "costLabel": "+2 :",
        "kind": "ADICIONA",
        "text": "Efeito: além disso, os idiomas conhecidos pelas criaturas passam a ser compartilhados."
      }
    ]
  },
  {
    "id": "mapeamento-de-brunmul",
    "name": "Mapeamento de Brunmul",
    "layer": "rasa",
    "type": "utilitario",
    "packId": "core",
    "epCost": 3,
    "execution": "especial",
    "range": "15 km.",
    "target": "um pedaço de papel que você esteja segurando",
    "duration": "uma cena",
    "components": "V, S, M.",
    "executionDetail": "um minuto.",
    "descriptors": [
      "RASA",
      "UTILITÁRIO",
      "MÁGICO"
    ],
    "flavor": "A magia começa a fluir pelo seu corpo, mapeando em um pedaço de papel a região.",
    "effect": "você transforma o papel em um mapa de toda a região no alcance da magia. Enquanto estiver dentro da região mapeada, qualquer criatura que estiver segurando o mapa recebe +10 em testes realizados em Cenas de Exploração.",
    "special": "se usado em ambientes fechados, a magia não tem efeito.",
    "description": "Efeito: você transforma o papel em um mapa de toda a região no alcance da magia. Enquanto estiver dentro da região mapeada, qualquer criatura que estiver segurando o mapa recebe +10 em testes realizados em Cenas de Exploração. Especial: se usado em ambientes fechados, a magia não tem efeito.",
    "modifications": [
      {
        "costLabel": "+1 PE :",
        "kind": "MUDA",
        "text": "Especial: a magia funciona em ambientes fechados, revelando as portas secretas do andar. O papel não mostra a localização das portas, mas brilha quando você está próximo de uma."
      },
      {
        "costLabel": "+2 PE :",
        "kind": "ADICIONA",
        "text": "Alcance: aumenta o alcance da magia em +15 km. Você pode aplicar essa modificação quantas vezes quiser."
      },
      {
        "costLabel": "+4 PE :",
        "kind": "MUDA",
        "text": "4 Duração: uma cena (concentração). Efeito: a magia não desenha um mapa estático, mas, sim, um mapa dinâmico de uma região menor (até 5 km), que se atualiza conforme você se move pela área. Você pode ver as mudanças no terreno, no clima e na presença de criaturas em tempo real."
      }
    ]
  },
  {
    "id": "montaria-arcana",
    "name": "Montaria Arcana",
    "layer": "rasa",
    "type": "utilitario",
    "packId": "core",
    "epCost": 4,
    "execution": "especial",
    "range": "9 m (6 q).",
    "target": "espaço vazio no alcance.",
    "duration": "até o final de seu próximo descanso longo",
    "components": "V, M.",
    "executionDetail": "1 minuto",
    "descriptors": [
      "RASA",
      "UTILITÁRIO",
      "CRIAÇÃO",
      "MÁGICA"
    ],
    "flavor": "Você invoca uma montaria diretamente do Arcanum.",
    "effect": "você invoca uma criatura que tenha benefícios de montaria com ND igual ou menor a 2. Enquanto estiver montado nela, você tem acesso a todos os seus benefícios de montaria e não precisa fazer testes para conjurar magias.",
    "special": "você pode usar seu atributo-chave de conjuração em testes que envolvam conduzi-la.",
    "description": "Efeito: você invoca uma criatura que tenha benefícios de montaria com ND igual ou menor a 2. Enquanto estiver montado nela, você tem acesso a todos os seus benefícios de montaria e não precisa fazer testes para conjurar magias. Especial: você pode usar seu atributo-chave de conjuração em testes que envolvam conduzi-la.",
    "modifications": [
      {
        "costLabel": "+1 PE :",
        "kind": "ADICIONA",
        "text": "Efeito: você aumenta o ND da criatura em +1. Você pode aplicar essa modificação quantas vezes quiser."
      }
    ]
  },
  {
    "id": "portal-dimensional",
    "name": "Portal Dimensional",
    "layer": "rasa",
    "type": "utilitario",
    "packId": "core",
    "epCost": 4,
    "execution": "acao",
    "range": "18 m (12 q).",
    "target": "dois espaços vazios no alcance",
    "duration": "até o final do seu próximo turno",
    "components": "V, S, M.",
    "descriptors": [
      "RASA",
      "UTILITÁRIO",
      "MÁGICO"
    ],
    "flavor": "Você rompe o Arcanum temporariamente, criando portais interconectados.",
    "effect": "você cria dois portais de 1,5 m (1 q) de diâmetro, um dentro do alcance e outro em qualquer lugar que possa ver, desde que não esteja ocupado por uma criatura ou um objeto. Os portais são conectados por um túnel extradimensional que dura até o final do seu próximo turno. Qualquer criatura que entrar em um dos portais sai pelo outro, e vice-versa. Você pode usar sua [[EXEC:acao_bonus]] ação bônus para fechar um dos portais, encerrando a magia.",
    "description": "Efeito: você cria dois portais de 1,5 m (1 q) de diâmetro, um dentro do alcance e outro em qualquer lugar que possa ver, desde que não esteja ocupado por uma criatura ou um objeto. Os portais são conectados por um túnel extradimensional que dura até o final do seu próximo turno. Qualquer criatura que entrar em um dos portais sai pelo outro, e vice-versa. Você pode usar sua ação bônus para fechar um dos portais, encerrando a magia.",
    "modifications": [
      {
        "costLabel": "+2 PE :",
        "kind": "ADICIONA",
        "text": "Efeito: aumenta o diâmetro dos portais em +1,5 m (1 q). Você pode aplicar essa modificação quantas vezes quiser."
      },
      {
        "costLabel": "+2 PE :",
        "kind": "ADICIONA",
        "text": "Efeito: você pode criar um portal adicional em um lugar que possa ver, desde que não esteja ocupado por uma criatura ou um objeto. Pode conectar os portais da forma que quiser, como [[EXEC:acao_livre]] ação livre, desde que cada portal tenha apenas uma saída. Você pode aplicar essa modificação quantas vezes quiser."
      },
      {
        "costLabel": "+4 PE [MUDA & ADICIONA]:",
        "kind": "ADICIONA",
        "text": "[MUDA]: Duração: uma cena (concentração). [ADICIONA]: Especial: os portais não se fecham após o seu próximo turno, permanecendo abertos. Você pode usar sua [[EXEC:acao_bonus]] ação bônus para abrir ou fechar um dos portais, sem encerrar a magia. Também pode mudar a localização de um dos portais com sua [[EXEC:acao_bonus]] ação bônus para um lugar que possa ver, desde que não esteja ocupado por uma criatura ou um objeto."
      }
    ]
  },
  {
    "id": "revelar-motivacao-oculta",
    "name": "Revelar Motivação Oculta",
    "layer": "rasa",
    "type": "utilitario",
    "packId": "core",
    "epCost": 2,
    "execution": "acao",
    "range": "18 m (12 q).",
    "target": "uma criatura.",
    "duration": "instantânea. Ataque: mágico vs CAR",
    "components": "V, S, M",
    "descriptors": [
      "RASA",
      "UTILITÁRIO",
      "MÁGICO"
    ],
    "flavor": "Você usa os buracos do Arcanum para entrar na mente do seu alvo e procurar informações importantes.",
    "hit": "escolha dois efeitos: • Amor ou Desejo: revela o nome da criatura ou objeto de grande afeto. • Intenção: revela o curso de ações nas próximas rodadas (pode mudar de acordo com ações futuras). • Origens: revela o tipo da criatura, além da hierarquia e arquétipos se tiver. • Habilidades: revela todas as informações de 1d4 habilidades, iniciando por aquelas com recarga e seguindo por ordem da ficha • Passos da Morte: revela quantas falhas em testes de morte a criatura já teve. • Pontos de Sombra: revela quantos pontos de sombra a criatura ainda tem disponíveis.",
    "miss": "escolha apenas um dos efeitos.",
    "description": "Acerto: escolha dois efeitos: • Amor ou Desejo: revela o nome da criatura ou objeto de grande afeto. • Intenção: revela o curso de ações nas próximas rodadas (pode mudar de acordo com ações futuras). • Origens: revela o tipo da criatura, além da hierarquia e arquétipos se tiver. • Habilidades: revela todas as informações de 1d4 habilidades, iniciando por aquelas com recarga e seguindo por ordem da ficha • Passos da Morte: revela quantas falhas em testes de morte a criatura já teve. • Pontos de Sombra: revela quantos pontos de sombra a criatura ainda tem disponíveis. Erro: escolha apenas um dos efeitos.",
    "modifications": [
      {
        "costLabel": "+2 PE :",
        "kind": "ADICIONA",
        "text": "Acerto: escolha +1 dentre as opções."
      }
    ]
  },
  {
    "id": "seraph-da-guarda",
    "name": "Seraph da Guarda",
    "layer": "rasa",
    "type": "utilitario",
    "packId": "core",
    "epCost": 3,
    "execution": "acao",
    "range": "9 m (6 q).",
    "target": "espaço vazio no alcance",
    "duration": "uma cena",
    "components": "V, S, M.",
    "descriptors": [
      "RASA",
      "UTILITÁRIA",
      "ATAQUE",
      "CRIAÇÃO",
      "DIVINO",
      "MÁGICO"
    ],
    "flavor": "Você convoca um corifeu menor para sua proteção.",
    "effect": "você invoca um Seraph, que o acompanha. Enquanto estiver adjacente a você, você fica Protegido (físico). você pode usar uma [[EXEC:acao_bonus]] ação bônus para mover o corifeu para um espaço desocupado a até 9 m (6 q) de uma criatura, que passa a ser acompanhada por ele, recebendo seus benefícios. O anjo desloca-se junto da criatura que está acompanhando.",
    "description": "Efeito: você invoca um Seraph, que o acompanha. Enquanto estiver adjacente a você, você fica Protegido (físico). você pode usar uma ação bônus para mover o corifeu para um espaço desocupado a até 9 m (6 q) de uma criatura, que passa a ser acompanhada por ele, recebendo seus benefícios. O anjo desloca-se junto da criatura que está acompanhando.",
    "modifications": [
      {
        "costLabel": "+1 PE :",
        "kind": "MUDA",
        "text": "Efeito: o corifeu deixa a criatura acompanhada Protegida (mental)."
      },
      {
        "costLabel": "+4 PE :",
        "kind": "ADICIONA",
        "text": "Efeito: sempre que a criatura acompanhada for alvo de uma magia com o descritor CURA, ela recebe +1 de redução, cumulativo. O máximo de redução que pode ser obtido dessa maneira é igual ao seu atributo-chave de conjuração. Althea Ralel usa o poder de sua herança ancestral."
      }
    ]
  },
  {
    "id": "escolher-a-protecao",
    "name": "Escolher a Proteção",
    "layer": "profunda",
    "type": "controle",
    "packId": "core",
    "epCost": 9,
    "execution": "acao",
    "range": "9 m (6 q).",
    "target": "uma criatura",
    "duration": "uma cena",
    "components": "V,S",
    "descriptors": [
      "PROFUNDA",
      "CONTROLE",
      "MÁGICO"
    ],
    "flavor": "Você controla como o combate se desenrola, escolhendo como o alvo é acertado.",
    "attack": "mágico vs (Ver o Especial).",
    "hit": "escolha uma Proteção. Todos os ataques feitos contra Proteções do mesmo tipo (física ou mental) deverão ser feitos contra ela.",
    "special": "o ataque dessa magia é feito contra a Proteção escolhida. aliados são acertados automaticamente por essa magia e ela recebe o descritor ASPECTO.",
    "description": "Ataque: mágico vs (Ver o Especial). Acerto: escolha uma Proteção. Todos os ataques feitos contra Proteções do mesmo tipo (física ou mental) deverão ser feitos contra ela. Especial: o ataque dessa magia é feito contra a Proteção escolhida. aliados são acertados automaticamente por essa magia e ela recebe o descritor ASPECTO.",
    "modifications": [
      {
        "costLabel": "+3 PE",
        "kind": "ADICIONA",
        "text": "Acerto: todos os ataques feitos contra o alvo são feitos contra a Proteção escolhida."
      }
    ]
  },
  {
    "id": "quarteto-de-sopro-da-ordem",
    "name": "Quarteto de Sopro da Ordem",
    "layer": "profunda",
    "type": "controle",
    "packId": "core",
    "epCost": 6,
    "execution": "acao",
    "range": "36 m (24 q).",
    "target": "criaturas à sua escolha.",
    "duration": "uma cena (concentração). Ataque: mágico vs. CAR",
    "components": "V, M",
    "descriptors": [
      "PROFUNDA",
      "CONTROLE",
      "TROVEJANTE",
      "MÁGICO"
    ],
    "flavor": "Trompetas mágicas repletas de olhos e asas angelicais formam-se ao seu redor e, quando sopram os cânticos d’A Ordem, as criaturas à sua volta têm suas mentes despedaçadas.",
    "hit": "12d6 pontos de dano TROVEJANTE.",
    "miss": "metade do dano.",
    "effect": "o quarteto fica flutuando à sua volta. Durante seus turnos, você pode usar uma ação bônus para conjurar a magia “Sugestão” sem usar pontos de ênfase. Você pode fazer isso quatro vezes antes de a magia dissipar.",
    "description": "Acerto: 12d6 pontos de dano TROVEJANTE. Erro: metade do dano. Efeito: o quarteto fica flutuando à sua volta. Durante seus turnos, você pode usar uma ação bônus para conjurar a magia “Sugestão” sem usar pontos de ênfase. Você pode fazer isso quatro vezes antes de a magia dissipar."
  },
  {
    "id": "palavras-de-poder",
    "name": "Palavras de Poder",
    "layer": "profunda",
    "type": "controle",
    "packId": "core",
    "epCost": 8,
    "execution": "acao",
    "range": "18 m (12 q).",
    "target": "uma criatura que possa ouvi-lo",
    "duration": "instantânea. Ataque: mágico vs SAB",
    "components": "V.",
    "descriptors": [
      "PROFUNDA",
      "CONTROLE",
      "MÁGICO"
    ],
    "flavor": "Você evoca palavras ancestrais, afetando o alvo de maneira brutal.",
    "hit": "o alvo fica Machucado e seus pontos de vida são diminuídos de acordo.",
    "miss": "10d12 pontos de dano ESPECIAL.",
    "special": "você deve sacrificar 1 ponto de ênfase permanentemente para conjurar essa magia.",
    "description": "Acerto: o alvo fica Machucado e seus pontos de vida são diminuídos de acordo. Erro: 10d12 pontos de dano ESPECIAL. Especial: você deve sacrificar 1 ponto de ênfase permanentemente para conjurar essa magia.",
    "modifications": [
      {
        "costLabel": "+3 PE",
        "kind": "MUDA",
        "text": "Alvo: uma criatura Duração: até o início do Machucada que possa seu próximo turno. ouvi-lo. Alvo: o alvo fica Atordoado. Especial: você não precisa sacrificar pontos de ênfase permanentemente para conjurar essa magia."
      },
      {
        "costLabel": "+4 PE",
        "kind": "MUDA",
        "text": "Alvo: uma criatura Machucada. Acerto: o alvo morre. Especial: você deve sacrificar 3 pontos de ênfase permanentemente para conjurar essa magia."
      }
    ]
  },
  {
    "id": "regeneracao-de-mirandinha",
    "name": "Regeneração de Mirandinha",
    "layer": "profunda",
    "type": "controle",
    "packId": "core",
    "epCost": 8,
    "execution": "acao",
    "range": "toque.",
    "target": "uma criatura.",
    "duration": "cena (concentração)",
    "components": "V, S, M",
    "descriptors": [
      "PROFUNDA",
      "CONTROLE",
      "CURA",
      "MÁGICO"
    ],
    "flavor": "Você toca uma criatura e estimula a capacidade de cura natural dela",
    "hit": "o alvo recupera 20 pontos de vida. Além disso, no início de cada um dos seus turnos, o alvo recupera 1 ponto de vida.",
    "special": "membros amputados do corpo do alvo (dedos, pernas, cauda e assim por diante) há menos de um dia são restaurados após 2 minutos. Se você tiver a parte amputada do corpo e segurar ela no coto, a magia instantaneamente faz com que o membro se conecte. se conjurada fora de uma cena de desafio ou combate, a duração dessa magia muda para 1 hora.",
    "description": "Acerto: o alvo recupera 20 pontos de vida. Além disso, no início de cada um dos seus turnos, o alvo recupera 1 ponto de vida. Especial: membros amputados do corpo do alvo (dedos, pernas, cauda e assim por diante) há menos de um dia são restaurados após 2 minutos. Se você tiver a parte amputada do corpo e segurar ela no coto, a magia instantaneamente faz com que o membro se conecte. se conjurada fora de uma cena de desafio ou combate, a duração dessa magia muda para 1 hora.",
    "modifications": [
      {
        "costLabel": "+1 PE",
        "kind": "ADICIONA",
        "text": "Efeito: aumenta a quantidade de pontos de vida recuperados ao ser afetado em +5 e no início do turno em +1. Você pode aplicar essa modificação quantas vezes quiser 4"
      }
    ]
  },
  {
    "id": "carruagem-elemental-de-ruedim",
    "name": "Carruagem Elemental de Ruedim",
    "layer": "profunda",
    "type": "ofensivo",
    "packId": "core",
    "epCost": 7,
    "execution": "acao",
    "range": "9 m (6 q).",
    "target": "criaturas em uma linha reta de 9 m (6 q) no caminho da carruagem",
    "duration": "instantânea. Ataque: mágico vs DES",
    "components": "V, S, M.",
    "descriptors": [
      "PROFUNDA",
      "OFENSIVO",
      "ATAQUE",
      "ELEMENTAL",
      "MÁGICO"
    ],
    "flavor": "Você manifesta poderosa energia arcana e evoca uma carruagem elemental voadora, que bombardeia as criaturas na área.",
    "hit": "15d6 pontos de dano do elemento escolhido.",
    "miss": "metade do dano.",
    "effect": "uma carruagem elemental de tamanho Grande é invocada a até 3 m (2 q) de altura e desloca-se em linha reta.",
    "special": "ao aprender essa magia, escolha um elemento. O dano é do tipo desse elemento.",
    "description": "Acerto: 15d6 pontos de dano do elemento escolhido. Erro: metade do dano. Efeito: uma carruagem elemental de tamanho Grande é invocada a até 3 m (2 q) de altura e desloca-se em linha reta. Especial: ao aprender essa magia, escolha um elemento. O dano é do tipo desse elemento.",
    "modifications": [
      {
        "costLabel": "+1 PE",
        "kind": "ADICIONA",
        "text": "Acerto: aumenta o dano causado em +1d6 pontos de dano do mesmo tipo. Você pode aplicar essa modificação quantas vezes quiser."
      },
      {
        "costLabel": "+1 PE",
        "kind": "ADICIONA",
        "text": "Alvo: a largura da linha aumenta em +1,5 m (1 q). Você pode aplicar essa modificação quantas vezes quiser."
      },
      {
        "costLabel": "+2 PE",
        "kind": "ADICIONA",
        "text": "Descritor: MOVIMENTO Especial: escolha um aliado no caminho da carruagem. Ele não sofre o dano da magia e é transportado com ela. No final do movimento dela, o aliado escolhe um espaço adjacente ao da carruagem para ficar."
      }
    ]
  },
  {
    "id": "ilha-cadente",
    "name": "Ilha Cadente",
    "layer": "profunda",
    "type": "ofensivo",
    "packId": "core",
    "epCost": 8,
    "execution": "especial",
    "range": "72 m (48 q).",
    "target": "criaturas dentro de uma esfera de 18 m (12 q) de raio",
    "duration": "instantânea",
    "components": "V, S, M.",
    "executionDetail": "1 hora.",
    "descriptors": [
      "PROFUNDA",
      "OFENSIVO",
      "ESPECIAL",
      "MÁGICO"
    ],
    "flavor": "Contrário a todo e qualquer bom-senso, você consegue raptar um grande pedaço de terra do Arcanum e fazê-lo colidir com Opath.",
    "effect": "10d12+60 pontos de dano ESPECIAL.",
    "special": "o esforço necessário para conjurar essa magia faz com que você sacrifique 3 pontos de ênfase permanentemente.",
    "description": "Efeito: 10d12+60 pontos de dano ESPECIAL. Especial: o esforço necessário para conjurar essa magia faz com que você sacrifique 3 pontos de ênfase permanentemente."
  },
  {
    "id": "cone-de-peste",
    "name": "Cone de Peste",
    "layer": "profunda",
    "type": "ofensivo",
    "packId": "core",
    "epCost": 6,
    "execution": "acao",
    "range": "pessoal.",
    "target": "criaturas dentro de um cone de 18 m (12 q) de comprimento",
    "duration": "instantânea. Ataque: mágico vs CON",
    "components": "V, S, M.",
    "descriptors": [
      "PROFUNDA",
      "OFENSIVO",
      "ATAQUE",
      "NECRÓTICO",
      "MÁGICO"
    ],
    "flavor": "Você espalha um miasma de morte.",
    "hit": "8d8 pontos de dano NECRÓTICO. Além disso, o alvo fica Envenenado até o final da cena.",
    "miss": "metade do dano e não sofre a condição.",
    "description": "Acerto: 8d8 pontos de dano NECRÓTICO. Além disso, o alvo fica Envenenado até o final da cena. Erro: metade do dano e não sofre a condição.",
    "modifications": [
      {
        "costLabel": "+1 PE",
        "kind": "ADICIONA",
        "text": "Acerto: aumenta o dano causado em +2d8 pontos de dano."
      }
    ]
  },
  {
    "id": "raio-ricocheteante-de-roberto",
    "name": "Raio Ricocheteante de Roberto",
    "layer": "profunda",
    "type": "ofensivo",
    "packId": "core",
    "epCost": 7,
    "execution": "acao",
    "range": "27 m (18 q).",
    "target": "uma criatura.",
    "duration": "instantânea. Ataque: mágico vs CON",
    "components": "V, S, M",
    "descriptors": [
      "PROFUNDA",
      "OFENSIVO",
      "TROVEJANTE",
      "ATAQUE",
      "MÁGICO"
    ],
    "flavor": "Você invoca uma reação em cadeia para derrubar vários inimigos.",
    "hit": "8d8 pontos de dano TROVEJANTE.",
    "miss": "metade do dano.",
    "effect": "quatro raios saltam do alvo, afetando quatro criaturas a até 9 m (6 q) do alvo à sua escolha.",
    "special": "uma criatura só pode ser atingida por um raio por turno.",
    "description": "Acerto: 8d8 pontos de dano TROVEJANTE. Erro: metade do dano. Efeito: quatro raios saltam do alvo, afetando quatro criaturas a até 9 m (6 q) do alvo à sua escolha. Especial: uma criatura só pode ser atingida por um raio por turno.",
    "modifications": [
      {
        "costLabel": "+2 PE",
        "kind": "ADICIONA",
        "text": "Efeito: um raio adicional salta do alvo. Você pode aplicar essa modificação quantas vezes quiser."
      }
    ]
  },
  {
    "id": "atracao-gravitacional-de-carminha",
    "name": "Atração Gravitacional de Carminha",
    "layer": "profunda",
    "type": "utilitario",
    "packId": "core",
    "epCost": 6,
    "execution": "acao",
    "range": "pessoal.",
    "target": "você",
    "duration": "uma cena (concentração)",
    "components": "V, S.",
    "descriptors": [
      "PROFUNDA",
      "UTILITÁRIO",
      "MÁGICO"
    ],
    "effect": "você pode usar a habilidade “Controle Gravitacional”. Controle - [[EXEC:acao_bonus]] Gravitacional PROFUNDA UTILITÁRIO ATAQUE MÁGICO Alcance: 18 m (12 q). Alvo: um objeto que não pese mais do que 500 quilos e não esteja sendo empunhado, vestido ou carregado Duração: instantânea. você pode mover o alvo a até 9 m (6 q) em qualquer direção, dentro do alcance da magia.",
    "special": "você é capaz de exercer um controle preciso sobre objetos afetados por essa habilidade, podendo interagir com ele como se estivesse empunhando ele e ignorasse o seu peso. Ao ser conjurada, a execução da habilidade muda para [[EXEC:acao_livre]] ação livre, até o final do turno.",
    "description": "Efeito: você pode usar a habilidade “Controle Gravitacional”. Controle - Ação Bônus Gravitacional PROFUNDA UTILITÁRIO ATAQUE MÁGICO Alcance: 18 m (12 q). Alvo: um objeto que não pese mais do que 500 quilos e não esteja sendo empunhado, vestido ou carregado Duração: instantânea. você pode mover o alvo a até 9 m (6 q) em qualquer direção, dentro do alcance da magia. Especial: você é capaz de exercer um controle preciso sobre objetos afetados por essa habilidade, podendo interagir com ele como se estivesse empunhando ele e ignorasse o seu peso. Ao ser conjurada, a execução da habilidade muda para ação livre, até o final do turno.",
    "modifications": [
      {
        "costLabel": "+0 PE",
        "kind": "MUDA",
        "text": "Alvo: uma criatura. Ataque: mágico vs CON. 4 Duração: instantânea. Acerto: 9d6 pontos de dano CONTUNDENTE."
      },
      {
        "costLabel": "+0 PE",
        "kind": "MUDA",
        "text": "Alvo: uma criatura. Ataque: mágico vs FOR. Duração: até o final do seu próximo turno. Acerto: o alvo fica Agarrado e é movido 9 m (6 q) em qualquer direção (inclusive para cima), ficando suspenso no ar. Ele não pode ser movido para além do alcance da habilidade desta forma."
      },
      {
        "costLabel": "+0 PE",
        "kind": "MUDA",
        "text": "Alvo: uma criatura. Ataque: mágico vs DES. Duração: instantânea. Acerto: você puxa um objeto que não pesa mais do que 500 quilos em posse do alvo, movendo-o para até 9 m (6 q) em qualquer direção, dentro do alcance."
      }
    ]
  },
  {
    "id": "familiar-maior-de-telaril",
    "name": "Familiar Maior de Telaril",
    "layer": "profunda",
    "type": "utilitario",
    "packId": "core",
    "epCost": 6,
    "execution": "especial",
    "range": "toque.",
    "target": "uma criatura do tipo Fera ou um objeto inanimado de até 20 de volume",
    "duration": "até o final do próximo descanso",
    "components": "V, S, M.",
    "executionDetail": "8 horas.",
    "descriptors": [
      "PROFUNDA",
      "UTILITÁRIO",
      "CRIAÇÃO",
      "MÁGICO"
    ],
    "flavor": "Você toca uma criatura ou objeto sem consciência e o desperta temporariamente através do conhecimento obtido pelos dos labirintos do Arcanum.",
    "effect": "você desperta consciência no alvo. Se for um objeto inanimado, primeiro ele é transformado em uma Fera com ND igual ou inferior ao seu bônus de proficiência. Se o alvo for uma Fera (ou foi transformado em Fera), é transformado em um familiar (veja a magia Manifestar Familiar). Ele retém todas as características e estatísticas da criatura e recebe os benefícios de familiar, além de: • seus ataques causam +1d6 pontos de dano por bônus de proficiência; • ele recebe o dobro de cargas de vida; • ele tem todos os tipos de um familiar.",
    "description": "Efeito: você desperta consciência no alvo. Se for um objeto inanimado, primeiro ele é transformado em uma Fera com ND igual ou inferior ao seu bônus de proficiência. Se o alvo for uma Fera (ou foi transformado em Fera), é transformado em um familiar (veja a magia Manifestar Familiar). Ele retém todas as características e estatísticas da criatura e recebe os benefícios de familiar, além de: • seus ataques causam +1d6 pontos de dano por bônus de proficiência; • ele recebe o dobro de cargas de vida; • ele tem todos os tipos de um familiar.",
    "modifications": [
      {
        "costLabel": "+4 PE  e [ADICIONA]",
        "kind": "MUDA",
        "text": "[MUDA] Duração: permanente. [ADICIONA] Especial: você só pode ter um familiar permanente por vez. Quando conjurar essa 4 magia novamente com essa modificação, o familiar antigo é destruído."
      }
    ]
  },
  {
    "id": "grande-mao-arcana",
    "name": "Grande Mão Arcana",
    "layer": "profunda",
    "type": "utilitario",
    "packId": "core",
    "epCost": 6,
    "execution": "acao",
    "range": "36 m (24 q).",
    "target": "espaço vazio no alcance",
    "duration": "uma cena (concentração)",
    "components": "V, S, M.",
    "descriptors": [
      "PROFUNDA",
      "UTILITÁRIO",
      "CRIAÇÃO",
      "MÁGICO"
    ],
    "flavor": "Você invoca uma mão imensa para agarrar e esmagar seus inimigos.",
    "effect": "você cria e controla uma mão de tamanho grande. Enquanto estiver ativa, pode usar a habilidade “Punho Cerrado”. Além disso, pode fazer “Ataques de Superioridade” a partir da mão, tendo vantagem em testes contra alvos de tamanho médio ou menor.",
    "special": "Você pode movê-la 18 m (12 q) com uma [[EXEC:acao_bonus]] ação bônus.",
    "description": "Efeito: você cria e controla uma mão de tamanho grande. Enquanto estiver ativa, pode usar a habilidade “Punho Cerrado”. Além disso, pode fazer “Ataques de Superioridade” a partir da mão, tendo vantagem em testes contra alvos de tamanho médio ou menor. Especial: Você pode movê-la 18 m (12 q) com uma ação bônus.",
    "modifications": [
      {
        "costLabel": "+2 PE",
        "kind": "ADICIONA",
        "text": "Especial: aumenta o dano causado pela mão em mais dois dados do mesmo tipo. Você pode aplicar essa modificação quantas vezes quiser."
      }
    ],
    "subAbilities": [
      {
        "name": "Punho Cerrado",
        "execution": "acao",
        "epCost": 0,
        "descriptors": [
          "PROFUNDA",
          "UTILITÁRIO",
          "ENERGÉTICO",
          "ATAQUE",
          "CRIAÇÃO",
          "MÁGICO"
        ],
        "range": "3 m (2 q)",
        "target": "uma criatura.",
        "hit": "4d8 pontos de dano ENERGÉTICO.",
        "summary": "Acerto: 4d8 pontos de dano ENERGÉTICO.",
        "modifications": [
          {
            "costLabel": "+0 PE",
            "kind": "MUDA",
            "text": "Execução: [[EXEC:acao_bonus]] ação bônus. Acerto: 1d8 pontos de dano energético e o alvo fica Agarrado."
          },
          {
            "costLabel": "+0 PE",
            "kind": "MUDA",
            "text": "Execução: [[EXEC:acao_bonus]] ação bônus. Alvo: uma criatura que a mão esteja Agarrando. Efeito: 2d6 + o atributo-chave de conjuração pontos de dano CONTUNDENTE."
          }
        ]
      }
    ]
  },
  {
    "id": "porta-com-p-maiusculo",
    "name": "Porta com P Maiúsculo",
    "layer": "profunda",
    "type": "utilitario",
    "packId": "core",
    "epCost": 7,
    "execution": "especial",
    "range": "90 m (60 q).",
    "duration": "24 horas",
    "components": "V, S, M.",
    "executionDetail": "um minuto",
    "descriptors": [
      "PROFUNDA",
      "UTILITÁRIA",
      "MÁGICO"
    ],
    "flavor": "Você invoca uma Porta, que dá acesso a uma Sala (lembre-se de requerer autorização da DIPS para sua Saleta).",
    "effect": "você conjura uma sala extradimensional. Você escolhe onde a única entrada está localizada – ela pode ser de qualquer tipo e forma, podendo ser acessada com uma palavra de comando ou ativação manual específica. Dentro da Porta existe uma Sala.",
    "special": "o local pode ter a configuração que você preferir, com no máximo 100 cubos (considerando que cada cubo tem 1,5 m (1 q) de lado). O lugar é mobiliado e decorado à escolha de quem conjura a magia. Mobiliário e outros objetos criados por esta magia dissipam-se em fumaça se forem retirados da Sala. quando a magia termina, quaisquer criaturas dentro do espaço extradimensional são expelidas em espaços abertos o mais próximo da entrada.",
    "description": "Efeito: você conjura uma sala extradimensional. Você escolhe onde a única entrada está localizada – ela pode ser de qualquer tipo e forma, podendo ser acessada com uma palavra de comando ou ativação manual específica. Dentro da Porta existe uma Sala. Especial: o local pode ter a configuração que você preferir, com no máximo 100 cubos (considerando que cada cubo tem 1,5 m (1 q) de lado). O lugar é mobiliado e decorado à escolha de quem conjura a magia. Mobiliário e outros objetos criados por esta magia dissipam-se em fumaça se forem retirados da Sala. quando a magia termina, quaisquer criaturas dentro do espaço extradimensional são expelidas em espaços abertos o mais próximo da entrada.",
    "modifications": [
      {
        "costLabel": "+1 PE",
        "kind": "ADICIONA",
        "text": "Efeito: se conjurar essa magia na mesma sala por uma lua (5 dias), a Porta torna-se permanente. Especial: é preciso sacrificar 1 ponto de ênfase para torná-la permanente."
      }
    ]
  }
];
