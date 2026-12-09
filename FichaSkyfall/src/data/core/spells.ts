import type { SpellDefinition } from '@/types';

/** Catálogo oficial das 90 magias do Livro Básico de Skyfall RPG 1.0 (Capítulo 4, p. 269–303). */
export const CORE_SPELLS: readonly SpellDefinition[] = [
  {
    "id": "abraco-da-noite",
    "name": "Abraço da Noite",
    "layer": "truque",
    "type": "controle",
    "packId": "core",
    "epCost": 0,
    "execution": "acao",
    "range": "9 m (6 q)",
    "duration": "Instantânea",
    "components": "V, S",
    "descriptors": [
      "TRUQUE",
      "CONTROLE",
      "MÁGICO"
    ],
    "description": "Magia controle de camada truque. Consulte o Capítulo 4 do Livro Básico de Skyfall RPG."
  },
  {
    "id": "barreira-de-protecao",
    "name": "Barreira de Proteção",
    "layer": "truque",
    "type": "controle",
    "packId": "core",
    "epCost": 0,
    "execution": "acao",
    "range": "toque",
    "duration": "uma cena",
    "components": "V, S, M",
    "descriptors": [
      "TRUQUE",
      "CONTROLE",
      "SUPORTE"
    ],
    "description": "Efeito: o alvo fica Protegido contra o próximo ataque que sofrer. M +1 PC [MUDA] Execução: B ação bônus"
  },
  {
    "id": "drenar-fortitude",
    "name": "Drenar Fortitude",
    "layer": "truque",
    "type": "controle",
    "packId": "core",
    "epCost": 0,
    "execution": "reacao",
    "range": "9 m (6 q)",
    "duration": "instantânea",
    "components": "V, S",
    "descriptors": [
      "TRUQUE",
      "CONTROLE",
      "MÁGICO"
    ],
    "description": "Efeito: o alvo recebe 5 pontos de vida temporários. Especial: uma criatura só pode ser alvo deste truque uma vez por descanso. M +1 PC [MUDA]"
  },
  {
    "id": "orientacao",
    "name": "Orientação",
    "layer": "truque",
    "type": "controle",
    "packId": "core",
    "epCost": 0,
    "execution": "acao",
    "range": "toque",
    "duration": "uma cena",
    "components": "V, S",
    "descriptors": [
      "TRUQUE",
      "CONTROLE",
      "MÁGICO"
    ],
    "description": "Efeito: uma vez antes de a magia terminar, o alvo pode jogar um d4 e somar o número obtido a um teste de atributo à escolha dele. Ele pode jogar o dado antes ou depois de fazer o teste. A magia, então, encerra. M +1 PC [MUDA] Alcance: 9 m (6 q)."
  },
  {
    "id": "resistencia-de-ruedim",
    "name": "Resistência de Ruedim",
    "layer": "truque",
    "type": "controle",
    "packId": "core",
    "epCost": 0,
    "execution": "acao",
    "range": "toque",
    "duration": "uma cena",
    "components": "V, S, M",
    "descriptors": [
      "TRUQUE",
      "CONTROLE",
      "MÁGICO"
    ],
    "description": "Efeito: você toca uma criatura voluntária. Uma vez antes da magia terminar, o alvo pode jogar 1d4 e subtrair o número obtido de um ATAQUE que sofreria. Ele pode jogar o dado antes ou depois de saber o resultado do ataque. A magia, então, se encerra. M + 1 PC [MUDA]: Alcance: 9 m (6 q)."
  },
  {
    "id": "sorriso-de-sa-al",
    "name": "Sorriso de Sa’Al",
    "layer": "truque",
    "type": "controle",
    "packId": "core",
    "epCost": 0,
    "execution": "acao",
    "range": "9 m (6 q)",
    "duration": "uma cena",
    "components": "V, S",
    "descriptors": [
      "TRUQUE",
      "CONTROLE",
      "MÁGICO"
    ],
    "description": "Efeito: a criatura recebe vantagem no seu próximo teste de CAR . Especial: uma criatura só pode receber esse benefício uma vez por cena. M +1 PC [MUDA]: Especial: a criatura recebe vantagem em todos os seus testes de CAR . A magia encerra mais cedo caso o alvo falhe em um teste de CAR . B"
  },
  {
    "id": "corrente-psionica",
    "name": "Corrente Psiônica",
    "layer": "truque",
    "type": "ofensivo",
    "packId": "core",
    "epCost": 0,
    "execution": "acao",
    "range": "3 m (2 q)",
    "duration": "instantânea",
    "components": "V",
    "descriptors": [
      "TRUQUE",
      "OFENSIVO",
      "ATAQUE"
    ],
    "description": "Ataque: mágico vs SAB. Acerto: o alvo sofre 1d6 de dano PSÍQUICO . M [Ampliar 15+]: Acerto: além do dano você comanda o alvo a realizar uma das ações a seguir: • Pasmar: o próximo ataque que o alvo realizar até final do seu próximo turno é feito com desvantagem . • Sentar: o alvo senta no chão e fica Caído . • Largar: o alvo solta quaisquer itens que esteja empunhando. M [RASA]: Acerto: +1d6 pontos de dano PSÍQUIC..."
  },
  {
    "id": "disparo-arcano",
    "name": "Disparo Arcano",
    "layer": "truque",
    "type": "ofensivo",
    "packId": "core",
    "epCost": 0,
    "execution": "acao",
    "range": "18 m (12 q)",
    "duration": "instantânea",
    "components": "V, S, M",
    "descriptors": [
      "TRUQUE",
      "OFENSIVO",
      "ATAQUE"
    ],
    "description": "Ataque : mágico vs FOR. Acerto: 1d10 pontos de dano ENERGÉTICO . M [RASA] Especial: você pode lançar um disparo adicional logo após lançar o primeiro, como parte da mesma ação. É necessário repetir o teste de ataque e é permitido escolher um novo alvo. M [PROFUNDA] Especial: você pode lançar dois disparos adicionais logo após lançar o primeiro, como parte da mesma ação. É necessário repetir o teste de ataque para ..."
  },
  {
    "id": "lamina-cosmica",
    "name": "Lâmina Cósmica",
    "layer": "truque",
    "type": "ofensivo",
    "packId": "core",
    "epCost": 0,
    "execution": "acao",
    "range": "toque",
    "duration": "instantânea",
    "components": "V, M",
    "descriptors": [
      "TRUQUE",
      "OFENSIVO",
      "MÁGICO"
    ],
    "description": "Efeito : como parte da execução da magia, você realiza um ATAQUE com a ARMA . Se acertar, você recebe pontos de vida temporários igual a 1d4 + o atributo-chave de conjuração (além de causar dano e outros efeitos que aplicaria normalmente). M [RASA] Efeito : Aumenta o dano causado pela arma em +1d4 pontos de dano TROVEJANTE e os pontos de vida temporários aumentam para 1d6 + o atributo-chave de conjuração . M [PROF..."
  },
  {
    "id": "mao-esqueletica-de-brunhil",
    "name": "Mão Esquelética de Brunhil",
    "layer": "truque",
    "type": "ofensivo",
    "packId": "core",
    "epCost": 0,
    "execution": "acao",
    "range": "36 m (24 q)",
    "duration": "uma rodada",
    "components": "V, S",
    "descriptors": [
      "TRUQUE",
      "OFENSIVO",
      "ATAQUE"
    ],
    "description": "Ataque: mágico vs CON . Acerto: 1d8 pontos de dano NECRÓTICO e o alvo não pode recuperar pontos de vida até o final do seu próximo turno M [RASA] Acerto: aumenta o dano causado em +1d8 pontos de dano do mesmo tipo. M [PROFUNDA] Acerto: aumenta o dano causado em +2d8 pontos de dano do mesmo tipo. M +1 PC [MUDA]:"
  },
  {
    "id": "palminha-sagrada",
    "name": "Palminha Sagrada",
    "layer": "truque",
    "type": "ofensivo",
    "packId": "core",
    "epCost": 0,
    "execution": "acao",
    "range": "9 m (6 q)",
    "duration": "uma cena",
    "components": "V, S",
    "descriptors": [
      "TRUQUE",
      "OFENSIVO",
      "ATAQUE"
    ],
    "description": "Ataque: mágico vs SAB. Acerto: 1d6 pontos de dano RADIANTE . M [RASA]: Acerto: o dano muda para 1d8 pontos de dano RADIANTE e o ampliar da modificação muda para 12+. M [PROFUNDA]: Acerto: o dano muda para 1d8 pontos de dano RADIANTE e o Ampliar da modificação muda para 10+. M +1 PC [ADICIONA] [Ampliar 15+]: Acerto: os alvos ficam Desorientados até o início"
  },
  {
    "id": "raio-elemental",
    "name": "Raio Elemental",
    "layer": "truque",
    "type": "ofensivo",
    "packId": "core",
    "epCost": 0,
    "execution": "acao",
    "range": "18 m (12 q)",
    "duration": "instantânea",
    "components": "V, S",
    "descriptors": [
      "TRUQUE",
      "OFENSIVO",
      "ATAQUE"
    ],
    "description": "Acerto: os alvos ficam Desorientados até o início do seu próximo turno. A Raio Elemental 0 pe TRUQUE OFENSIVO ATAQUE ELEMENTAL MÁGICO Você invoca a força dos elementos contra o alvo. Alcance: 18 m (12 q). Alvo: uma criatura. Componentes: V, S. Duração: instantânea. Ataque: mágico vs DES. Acerto: 1d8 pontos de dano do tipo escolhido."
  },
  {
    "id": "ilusao-menor",
    "name": "Ilusão Menor",
    "layer": "truque",
    "type": "utilitario",
    "packId": "core",
    "epCost": 0,
    "execution": "acao",
    "range": "9 m (6 q)",
    "duration": "uma cena",
    "components": "S, M",
    "descriptors": [
      "TRUQUE",
      "UTILITÁRIO",
      "CRIAÇÃO"
    ],
    "description": "Efeito: você cria um som ou uma imagem de um objeto. Pode ser criado um som cujo volume pode ir de um sussurro a um grito, podendo ser sua voz, a voz de outra pessoa, o som de uma criatura, um instrumento musical etc. Especial: a ilusão termina se for dissipada com uma ação ou se for conjurada novamente. M +1 PC [MUDA]: Efeito: como o normal, mas você pode escolher criar imagem e som simultaneamente. Se uma criatu..."
  },
  {
    "id": "luz",
    "name": "Luz",
    "layer": "truque",
    "type": "utilitario",
    "packId": "core",
    "epCost": 0,
    "execution": "acao",
    "range": "toque",
    "duration": "até o final do",
    "components": "V, M",
    "descriptors": [
      "TRUQUE",
      "UTILITÁRIO",
      "MÁGICO"
    ],
    "description": "Efeito: objeto emite luz plena em um raio de 6 m (4 q) e penumbra por 6 m (4 q) adicionais. A luz pode ser da cor de sua preferência. Cobrir completamente o objeto com algo opaco bloqueia a luz. O feitiço termina se você conjurá-lo novamente ou se o dissipar com uma A ação. Se você designar como alvo um objeto sendo carregado ou usado por uma criatura hostil, você deve acertar um ataque mágico contra a DES da cria..."
  },
  {
    "id": "maos-magicas",
    "name": "Mãos Mágicas",
    "layer": "truque",
    "type": "utilitario",
    "packId": "core",
    "epCost": 0,
    "execution": "acao",
    "range": "9 m (6 q)",
    "duration": "uma cena",
    "components": "V, S",
    "descriptors": [
      "TRUQUE",
      "UTILITÁRIO",
      "MÁGICO"
    ],
    "description": "Efeito: a mão permanece pela duração da magia ou até você dispensar com uma ação. Você pode usar sua ação para controlar a mão, que pode interagir com itens e com o ambiente. Você também pode mover ela a até 9 m (6 q) cada vez que for utilizada. Especial: a mão não pode atacar, ativar itens mágicos ou carregar mais que 6 de volume. Além disso, ela desaparece se ficar a mais de 9 m (6 q) do conjurador ou se você co..."
  },
  {
    "id": "marca-de-sangue",
    "name": "Marca de Sangue",
    "layer": "truque",
    "type": "utilitario",
    "packId": "core",
    "epCost": 0,
    "execution": "especial",
    "range": "toque",
    "duration": "ver Efeito",
    "components": "V, S, M",
    "descriptors": [
      "TRUQUE",
      "UTILITÁRIO",
      "MÁGICO"
    ],
    "description": "Efeito: enquanto o objeto estiver em até 9 m (6 q), você sabe sua localização exata, mesmo que não consiga vê-lo. A duração da marca depende de um teste de ATAQUE feito no momento que conjura a magia (CD 10 para um dia e mais um dia para cada 5 pontos que superarem a CD). M +1 PC [ADICIONA]: Especial : se for pequeno ou menor e estiver a até 24 m (16 q), você pode usar uma reação para fazer com que ele venha voand..."
  },
  {
    "id": "reparar",
    "name": "Reparar",
    "layer": "truque",
    "type": "utilitario",
    "packId": "core",
    "epCost": 0,
    "execution": "especial",
    "range": "toque",
    "duration": "instantânea",
    "components": "V, S",
    "descriptors": [
      "TRUQUE",
      "UTILITÁRIO",
      "MÁGICO"
    ],
    "description": "Efeito: repara uma quebra ou ruptura em um objeto que você toque, como um elo de corrente quebrado, duas metades de uma chave quebrada, um manto rasgado ou um odre vazando. Se a quebra ou ruptura não for maior do que 30 centímetros em qualquer direção, é reparada sem deixar traços do dano anterior. Se usada em uma criatura do tipo Constructo , ela recupera 1d4 pontos de vida. M +1 PC [MUDA] e [ADICIONA] [MUDA] Exe..."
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
    "duration": "uma cena",
    "components": "V, S",
    "descriptors": [
      "TRUQUE",
      "UTILITÁRIO",
      "MÁGICO"
    ],
    "description": "Efeito: você toca um pedaço de madeira ou metal para transformá-lo em uma arma simples. Pela duração da magia, o objeto é transformado em uma arma simples (à sua escolha). Ela carrega as mesmas características e descritores que a original, mas não possui valor de venda e seu dano não pode ser maior que 1d6. Seu atributo-chave de conjuração pode ser usado em vez de FOR ou DES para as jogadas de ATAQUE e dano. A mag..."
  },
  {
    "id": "curar-ferimentos",
    "name": "Curar Ferimentos",
    "layer": "superficial",
    "type": "controle",
    "packId": "core",
    "epCost": 1,
    "execution": "acao",
    "range": "toque",
    "duration": "instantânea",
    "components": "V, S",
    "descriptors": [
      "SUPERFICIAL",
      "CONTROLE",
      "CURA"
    ],
    "description": "Efeito: o alvo recupera uma quantidade de pontos de vida igual a 1d8 + o seu atributo-chave de conjuração . Especial: essa magia não tem efeito sobre mortos-vivos ou constructos. M +2 PE [ADICIONA]: Efeito: o alvo recupera +1d8+1 pontos de vida adicionais. Você pode aplicar essa modificação quantas vezes quiser quiser M +2 PE [MUDA]:"
  },
  {
    "id": "elo-do-destino-de-talyiesin",
    "name": "Elo do Destino de Talyiesin",
    "layer": "superficial",
    "type": "controle",
    "packId": "core",
    "epCost": 1,
    "execution": "acao",
    "range": "9 m (6 q)",
    "duration": "Instantânea",
    "components": "V, S",
    "descriptors": [
      "SUPERFICIAL",
      "CONTROLE",
      "MÁGICO"
    ],
    "description": "Magia controle de camada superficial. Consulte o Capítulo 4 do Livro Básico de Skyfall RPG."
  },
  {
    "id": "escudo-arcano",
    "name": "Escudo Arcano",
    "layer": "superficial",
    "type": "controle",
    "packId": "core",
    "epCost": 1,
    "execution": "acao",
    "range": "pessoal",
    "duration": "até o final do",
    "components": "V, S",
    "descriptors": [
      "SUPERFICIAL",
      "CONTROLE",
      "MÁGICO"
    ],
    "description": "Efeito: em vez de você, duas criaturas são conectadas. A conjurar a magia você define qual criatura recebe os bônus e qual criatura recebe dano sem receber benefícios. R Escudo Arcano 1 PE SUPERFICIAL CONTROLE MÁGICO Um escudo de energia se materializa, te protegendo do perigo. Alcance: pessoal. Alvo: você. Componentes: V, S. Duração: até o final do turno. Efeito: você recebe +2 em todas as Proteções ."
  },
  {
    "id": "escuridao",
    "name": "Escuridão",
    "layer": "superficial",
    "type": "controle",
    "packId": "core",
    "epCost": 1,
    "execution": "acao",
    "range": "toque",
    "duration": "uma cena",
    "components": "V, S, M",
    "descriptors": [
      "SUPERFICIAL",
      "CONTROLE",
      "MÁGICO"
    ],
    "description": "Efeito : a criatura afetada recebe vantagem em testes de DES relacionados à furtividade pela duração da magia. M +1 PC [MUDA] Duração: uma cena A"
  },
  {
    "id": "inspiracao-heroica",
    "name": "Inspiração Heroica",
    "layer": "superficial",
    "type": "controle",
    "packId": "core",
    "epCost": 2,
    "execution": "acao",
    "range": "9 m (6 q)",
    "duration": "uma cena",
    "components": "V",
    "descriptors": [
      "SUPERFICIAL",
      "CONTROLE",
      "INSPIRAÇÃO"
    ],
    "description": "Efeito: o alvo fica Inspirado . Enquanto estiver inspirado dessa maneira, ele pode jogar 1d4 e adicionar em um teste de atributo ou teste de morte. Além disso, ao ser alvo de um ataque, ele pode escolher jogar 1d4 e adicionar o resultado à Proteção atacada até o final do turno, deixando de estar Inspirado . M +2 PE [MUDA]: Efeito: o dado muda de 1d4 para 1d6. A"
  },
  {
    "id": "pele-casca",
    "name": "Pele-Casca",
    "layer": "superficial",
    "type": "controle",
    "packId": "core",
    "epCost": 2,
    "execution": "acao",
    "range": "toque",
    "duration": "cena (concentração)",
    "components": "V, S, M",
    "descriptors": [
      "SUPERFICIAL",
      "CONTROLE",
      "ASPECTO"
    ],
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
    "range": "toque",
    "duration": "uma cena",
    "components": "V, S, M",
    "descriptors": [
      "SUPERFICIAL",
      "CONTROLE",
      "MÁGICO"
    ],
    "description": "Acerto: aumenta o dano causado em ambos os efeitos em +1d8+1. Você pode aplicar essa modificação quantas vezes quiser. A Profanar Solo 1 pe SUPERFICIAL CONTROLE MÁGICO Você toca o solo e cria uma zona de magia necrótica Alcance: toque. Alvo: criaturas em uma esfera de 6 m (4 q) de raio. Componentes: V, S, M. Duração: uma cena (concentração)."
  },
  {
    "id": "reflexos-de-thyesba",
    "name": "Reflexos de Thyesba",
    "layer": "superficial",
    "type": "controle",
    "packId": "core",
    "epCost": 2,
    "execution": "acao_bonus",
    "range": "pessoal",
    "duration": "uma cena",
    "components": "V, S, M",
    "descriptors": [
      "SUPERFICIAL",
      "CONTROLE",
      "ILUSÃO"
    ],
    "description": "Efeito: os próximos 2 ataques contra você são realizados com desvantagem . Após o segundo ataque, encerre o efeito da magia. M +2 PE [ADICIONA]: Efeito: você aumenta a quantidade de ataques que pode receber antes de encerra o efeito da magia em +1. Você pode aplicar essa modificação quantas vezes quiser. A"
  },
  {
    "id": "restauracao-menor",
    "name": "Restauração Menor",
    "layer": "superficial",
    "type": "controle",
    "packId": "core",
    "epCost": 2,
    "execution": "acao",
    "range": "toque",
    "duration": "instantânea",
    "components": "V, S",
    "descriptors": [
      "SUPERFICIAL",
      "CONTROLE",
      "MÁGICO"
    ],
    "description": "Efeito: escolha uma doença, um veneno ou uma condição (entre Atordoado , Desorientado , Encantado , Envenenado ou Paralisado ) que esteja afetando o alvo. Você encerra o efeito A"
  },
  {
    "id": "silencio-sepulcral",
    "name": "Silêncio Sepulcral",
    "layer": "superficial",
    "type": "controle",
    "packId": "core",
    "epCost": 2,
    "execution": "acao",
    "range": "36 m (24 q)",
    "duration": "uma cena (concentração)",
    "components": "V,S",
    "descriptors": [
      "SUPERFICIAL",
      "CONTROLE",
      "MÁGICO"
    ],
    "description": "Efeito: nenhum som pode ser criado dentro ou entrar na área, impedindo comunicação, uso de habilidades com o descritor VOZ e magias com componentes verbais. M +1 PE [ADICIONA] Efeito: criaturas e objetos dentro da área recebem imunidade a dano TROVEJANTE . M +2 PE [ADICIONA]: Alvo: aumenta a área em +3 m (2 q). Você pode"
  },
  {
    "id": "sono-de-notzferah",
    "name": "Sono de Notzferah",
    "layer": "superficial",
    "type": "controle",
    "packId": "core",
    "epCost": 2,
    "execution": "acao",
    "range": "27 m (18 q)",
    "duration": "uma cena",
    "components": "V, S, M",
    "descriptors": [
      "SUPERFICIAL",
      "CONTROLE",
      "MÁGICO"
    ],
    "description": "Efeito: jogue 5d8; o total é a quantidade de pontos de vida que a magia vai afetar. Começando pela criatura que tem os pontos de vida atuais mais baixos (ignorando criaturas Inconscientes ) subtraia os pontos de vida atuais de cada alvo do total antes de passar para o próximo alvo, em ordem crescente. Os pontos de vida de uma criatura devem ser iguais ou menores que o total restante para que ela seja afetada. Um a..."
  },
  {
    "id": "sugestao",
    "name": "Sugestão",
    "layer": "superficial",
    "type": "controle",
    "packId": "core",
    "epCost": 2,
    "execution": "acao",
    "range": "toque",
    "duration": "8 horas (concentração)",
    "components": "V, M",
    "descriptors": [
      "SUPERFICIAL",
      "CONTROLE",
      "ENCANTAMENTO"
    ],
    "description": "Ataque: Mágico vs CAR. Acerto: você sugere um curso de ação (limitado a uma sentença ou duas) e influencia magicamente uma criatura à sua vista no alcance da magia e que possa ouvi-lo e compreendê-lo. A sugestão precisa ser dita de uma forma que faça o curso de ação parecer razoável. Pedir à pessoa para realizar um ato evidentemente danoso contra ela mesma encerra a magia. O alvo segue os atos sugeridos da melhor ..."
  },
  {
    "id": "ariete-elemental",
    "name": "Aríete Elemental",
    "layer": "superficial",
    "type": "ofensivo",
    "packId": "core",
    "epCost": 2,
    "execution": "acao",
    "range": "3 m (2 q)",
    "duration": "instantânea",
    "components": "V, S, M",
    "descriptors": [
      "SUPERFICIAL",
      "OFENSIVO",
      "ATAQUE"
    ],
    "description": "Ataque: mágico vs FOR. Acerto: 3d10 pontos de dano do tipo do elemento escolhido. Acerto: 3d10 pontos de dano do tipo escolhido. O alvo também sofre um efeito adicional de acordo com o elemento escolhido • Água : a duração aumenta em um turno. Você pode aplicar essa modificação quantas vezes quiser. • Ar : o alvo flutua 3 m (2 q) acima do chão até o final de seu próximo turno, reduzindo seu movimento a 0 m. Ao fin..."
  },
  {
    "id": "arma-elemental",
    "name": "Arma Elemental",
    "layer": "superficial",
    "type": "ofensivo",
    "packId": "core",
    "epCost": 2,
    "execution": "acao_bonus",
    "range": "toque",
    "duration": "cena (concentração)",
    "components": "V, S",
    "descriptors": [
      "SUPERFICIAL",
      "OFENSIVO",
      "ENERGÉTICO"
    ],
    "description": "Efeito: a arma recebe o descritor MÁGICO e ELEMENTAL e causa 1d4 pontos de dano adicionais do tipo escolhido. Especial: ao aprender essa magia, escolha um elemento. O dano é do tipo desse elemento. M +2 PE [MUDA] Acerto: o dano adicional muda para 1d6. B"
  },
  {
    "id": "armamento-espectral",
    "name": "Armamento Espectral",
    "layer": "superficial",
    "type": "ofensivo",
    "packId": "core",
    "epCost": 2,
    "execution": "acao_bonus",
    "range": "18 m (12 q)",
    "duration": "uma cena (concentração)",
    "components": "V, S",
    "descriptors": [
      "SUPERFICIAL",
      "OFENSIVO",
      "CRIAÇÃO"
    ],
    "description": "Efeito: você cria uma arma espectral flutuante. Você pode usar uma B ação bônus para utilizar a habilidade “Golpe Espectral” dela. Essa magia se encerra caso você a conjure novamente. M +1 PE [MUDA] Duração: uma cena. B Golpe Espectral 0 pe SUPERFICIAL OFENSIVO ATAQUE ARMA CRIAÇÃO MÁGICO Alcance: 1,5 m (1 q). Alvo: uma criatura. Ataque: mágico vs DES."
  },
  {
    "id": "grito-agonizante-de-warpinier",
    "name": "Grito Agonizante de Warpinier",
    "layer": "superficial",
    "type": "ofensivo",
    "packId": "core",
    "epCost": 1,
    "execution": "reacao",
    "range": "18 m (12 q)",
    "duration": "instantânea",
    "components": "V, S, M",
    "descriptors": [
      "SUPERFICIAL",
      "OFENSIVO",
      "ATAQUE"
    ],
    "description": "Ataque : mágico vs DES. Acerto: 2d10 pontos de dano TROVEJANTE . Erro: o alvo sofre metade do dano. M +2 PE [ADICIONA] Acerto: aumenta o dano em +1d10. Você pode"
  },
  {
    "id": "infligir-ferimentos",
    "name": "Infligir Ferimentos",
    "layer": "superficial",
    "type": "ofensivo",
    "packId": "core",
    "epCost": 1,
    "execution": "acao",
    "range": "toque",
    "duration": "instantânea",
    "components": "V, S",
    "descriptors": [
      "SUPERFICIAL",
      "OFENSIVO",
      "ATAQUE"
    ],
    "description": "Ataque : mágico vs CON. Acerto: 2d10 pontos de dano NECRÓTICO . Erro: o alvo sofre metade do dano. M +2 PE [ADICIONA]: Acerto: aumenta o dano adicional em +2d10. Você pode aplicar essa modificação quantas vezes quiser. A"
  },
  {
    "id": "malicia-mental-de-fofuxa",
    "name": "Malícia Mental de Fofuxa",
    "layer": "superficial",
    "type": "ofensivo",
    "packId": "core",
    "epCost": 2,
    "execution": "acao",
    "range": "36 m (24 q)",
    "duration": "cena (concentração)",
    "components": "V",
    "descriptors": [
      "SUPERFICIAL",
      "OFENSIVO",
      "ATAQUE"
    ],
    "description": "Ataque: mágico vs. SAB. Acerto: o alvo sofre 2d6 pontos de dano PSÍQUICO . Além disso, ATAQUES contra o alvo causam +1d6 pontos de dano PSÍQUICO . M +2 PE [ADICIONA] Acerto: o dano base e o adicional aumenta em +1d6. Você pode aplicar essa modificação quantas vezes quiser. A"
  },
  {
    "id": "manifestacao-das-profundezas",
    "name": "Manifestação das Profundezas",
    "layer": "superficial",
    "type": "ofensivo",
    "packId": "core",
    "epCost": 1,
    "execution": "acao",
    "range": "6 m (4 q)",
    "duration": "instantânea",
    "components": "V, S, M",
    "descriptors": [
      "SUPERFICIAL",
      "OFENSIVO",
      "ATAQUE"
    ],
    "description": "Ataque: mágico vs DES. Acerto: 2d6 pontos de dano GÉLIDO e a criatura não pode realizar R reações até o começo do seu próximo turno. Erro: metade do dano e não perde sua reação. M +1 PE [ADICIONA]: Alvo: mais uma criatura. Você pode aplicar essa modificação quantas vezes quiser. M +1 PE [ADICIONA]: Acerto: aumenta o dano em +1d6 Você pode aplicar essa modificação quantas vezes quiser. N"
  },
  {
    "id": "misseis-magicos-de-clebinho",
    "name": "Mísseis Mágicos de Clebinho",
    "layer": "superficial",
    "type": "ofensivo",
    "packId": "core",
    "epCost": 1,
    "execution": "acao",
    "range": "36 m (24 q)",
    "duration": "instantânea",
    "components": "V, S",
    "descriptors": [
      "SUPERFICIAL",
      "OFENSIVO",
      "ENERGÉTICO"
    ],
    "description": "Efeito: você dispara três dardos. Cada dardo causa 1d4+1 pontos de dano ESPECIAL automaticamente no seu alvo. Os dardos acertam ao mesmo tempo e você pode direcioná-los para uma criatura ou várias. M +2 PE [ADICIONA]: Efeito: aumenta a quantidade de dardos criados em +2 (para um total de cinco dardos). Você pode aplicar essa modificação uma segunda vez (para"
  },
  {
    "id": "presas",
    "name": "Presas",
    "layer": "superficial",
    "type": "ofensivo",
    "packId": "core",
    "epCost": 1,
    "execution": "acao",
    "range": "toque",
    "duration": "uma cena",
    "components": "V, S, M",
    "descriptors": [
      "SUPERFICIAL",
      "OFENSIVO",
      "ATAQUE"
    ],
    "description": "Ataque: mágico vs CON . Acerto: 2d8+2 pontos de dano VENENOSO . Além disso, suas unhas ficam cravadas na criatura pela duração. Enquanto estiverem cravadas dessa maneira, você pode usar uma B ação bônus em cada um de seus turnos para causar 1d8+1 pontos de dano VENENOSO no alvo. Erro: metade do dano e suas unhas não ficam cravadas nele. M +2 PE [ADICIONA]: Acerto: aumenta o dano causado em ambos os"
  },
  {
    "id": "raio-brilhoso-da-fe",
    "name": "Raio Brilhoso da Fé",
    "layer": "superficial",
    "type": "ofensivo",
    "packId": "core",
    "epCost": 1,
    "execution": "acao",
    "range": "36 m (24 q)",
    "duration": "instantânea",
    "components": "V, S",
    "descriptors": [
      "SUPERFICIAL",
      "OFENSIVO",
      "ATAQUE"
    ],
    "description": "Ataque: mágico vs. CAR. Acerto: 3d6 pontos de dano RADIANTE e o alvo fica Desprotegido contra o próximo ATAQUE que sofrer (até final da cena). Erro: metade do dano. M +1 PE [ADICIONA]: Acerto: aumenta o dano causado em +1d6. Você pode aplicar essa modificação quantas vezes quiser. A"
  },
  {
    "id": "raio-do-enfraquecimento",
    "name": "Raio do Enfraquecimento",
    "layer": "superficial",
    "type": "ofensivo",
    "packId": "core",
    "epCost": 2,
    "execution": "acao",
    "range": "18 m (12 q)",
    "duration": "uma cena",
    "components": "V, S",
    "descriptors": [
      "SUPERFICIAL",
      "OFENSIVO",
      "ATAQUE"
    ],
    "description": "Ataque: mágico vs CON. Acerto: o alvo causa apenas metade do dano em ATAQUES não-mágicos. No final de cada um dos turnos do alvo, repita o ataque. Se falhar, a magia se encerra. M +2 PE [MUDA]: Acerto: o alvo causa apenas metade do dano em ATAQUES . B"
  },
  {
    "id": "tufao",
    "name": "Tufão",
    "layer": "superficial",
    "type": "ofensivo",
    "packId": "core",
    "epCost": 1,
    "execution": "acao",
    "range": "18 m (12 q)",
    "duration": "uma cena",
    "components": "V, S, M",
    "descriptors": [
      "SUPERFICIAL",
      "OFENSIVO",
      "CONTUNDENTE"
    ],
    "description": "Efeito: esta magia cria uma zona mágica circular de 3 m (2 q) de raio. Qualquer criatura que começar o turno dentro dela sofre 2d10 pontos de dano CONTUNDENTE e é empurrada 3 m (2 q). Enquanto a zona permanecer ativa, você pode usar a habilidade “Movimentar Tufão” . M +2 PE [ADICIONA]: Efeito: aumenta o dano causado pela magia em +1d10 e pela habilidade “Movimentar Tufão” em +1d6 pontos de dano do mesmo tipo (resp..."
  },
  {
    "id": "alarme",
    "name": "Alarme",
    "layer": "superficial",
    "type": "utilitario",
    "packId": "core",
    "epCost": 1,
    "execution": "especial",
    "range": "9 m (6 q)",
    "duration": "até o final do",
    "components": "V, S, M",
    "descriptors": [
      "SUPERFICIAL",
      "UTILITÁRIO",
      "MÁGICO"
    ],
    "description": "Efeito: quando uma criatura tocar ou entrar na área afetada, um alarme alerta você. Você pode escolher como esse alarme funciona: • Um alarme mental avisa com um sibilo em sua mente se você estiver a 1,5 km do alcance da área afetada, lhe despertando caso esteja dormindo. • Um alarme audível produz o som de uma sineta durante 10 segundos no alcance de 18 m (12 q)."
  },
  {
    "id": "augurio",
    "name": "Augúrio",
    "layer": "superficial",
    "type": "utilitario",
    "packId": "core",
    "epCost": 1,
    "execution": "acao_livre",
    "range": "pessoal",
    "duration": "instantânea",
    "components": "V, S, M",
    "descriptors": [
      "SUPERFICIAL",
      "UTILITÁRIA",
      "MÁGICO"
    ],
    "description": "Efeito: você recebe um presságio sobre os resultados de um determinado curso de ação que planeja tomar dentro dessa cena ou na próxima (à sua escolha). A Mestre escolhe entre os presságios possíveis a seguir: • prosperidade, para bons resultados • infortúnio, para maus resultados; • prosperidade e infortúnio, para resultados bons e maus; • nada, para resultados que não são especialmente bons ou maus. A magia não l..."
  },
  {
    "id": "compreensao",
    "name": "Compreensão",
    "layer": "superficial",
    "type": "utilitario",
    "packId": "core",
    "epCost": 1,
    "execution": "acao",
    "range": "pessoal",
    "duration": "uma cena",
    "components": "V, S, M",
    "descriptors": [
      "SUPERFICIAL",
      "OFENSIVO",
      "MÁGICO"
    ],
    "description": "Efeito: pela duração da magia, você consegue entender qualquer idioma escrito ou falado e recebe vantagem em todos os testes de INT para interpretar informações. Especial: esta magia não decodifica mensagens secretas em um texto, ou um glifo – como um símbolo arcano – que não faça parte de um idioma escrito. Além disso, ela não permite que você"
  },
  {
    "id": "detectar-magia",
    "name": "Detectar Magia",
    "layer": "superficial",
    "type": "utilitario",
    "packId": "core",
    "epCost": 2,
    "execution": "acao_bonus",
    "range": "pessoal",
    "duration": "cena (concentração)",
    "components": "V, S",
    "descriptors": [
      "SUPERFICIAL",
      "UTILITÁRIO",
      "MÁGICO"
    ],
    "description": "Efeito: você pode usar sua B ação bônus para ver uma tênue aura ao redor de qualquer criatura ou objeto que estejam afetados por magia (ou que sejam naturalmente mágicos) e até 9 m (6 q) de você. Você sabe a camada, tipo e um descritor da magia que esteja afetando o alvo. Se for um objeto mágico, você sabe todos os prefixos e sufixos dele. Especial: Essa magia pode atravessar a maioria das barreiras, mas é bloquea..."
  },
  {
    "id": "forca-anuro",
    "name": "Força Anuro",
    "layer": "superficial",
    "type": "utilitario",
    "packId": "core",
    "epCost": 1,
    "execution": "acao",
    "range": "toque",
    "duration": "uma cena",
    "components": "V, S",
    "descriptors": [
      "SUPERFICIAL",
      "UTILITÁRIO",
      "MÁGICO"
    ],
    "description": "Efeito: o alvo pode saltar o triplo da distância normal. R"
  },
  {
    "id": "imagem-silenciosa",
    "name": "Imagem Silenciosa",
    "layer": "superficial",
    "type": "utilitario",
    "packId": "core",
    "epCost": 2,
    "execution": "acao",
    "range": "18 m (12 q)",
    "duration": "uma cena (concentração)",
    "components": "V, S, M",
    "descriptors": [
      "SUPERFICIAL",
      "UTILITÁRIO",
      "CRIAÇÃO"
    ],
    "description": "Acerto: aumenta o dano em +1d10. Você pode aplicar essa modificação quantas vezes quiser. A Imagem Silenciosa 2 PE SUPERFICIAL UTILITÁRIO CRIAÇÃO ILUSÃO MÁGICO Você manifesta uma ilusão visual média. Alcance: 18 m (12 q). Alvo: um ponto no alcance. Componentes: V, S, M. Duração: uma cena (concentração). Efeito: você cria a imagem de um objeto, criatura ou algum fenômeno visual que não seja maior"
  },
  {
    "id": "manifestar-familiar",
    "name": "Manifestar Familiar",
    "layer": "superficial",
    "type": "utilitario",
    "packId": "core",
    "epCost": 2,
    "execution": "especial",
    "range": "9 m (6 q)",
    "duration": "instantânea",
    "components": "V, S, M",
    "descriptors": [
      "SUPERFICIAL",
      "UTILITÁRIO",
      "MÁGICO"
    ],
    "description": "Efeito : quando conjurar essa magia, escolha um tipo de familiar. Você pode usar uma B ação bônus para comandá-lo: • Bruto : o familiar ataca uma criatura adjacente. Faça um ATAQUE Mágico vs DES . Se acertar, causa 1d6 + seu bônus de proficiência pontos de dano ENERGÉTICO . • Defensor : o familiar protege você e seus aliados adjacentes ao familiar, que recebem 5 pontos de vida temporários. • Viajante : o familiar ..."
  },
  {
    "id": "passo-nebuloso",
    "name": "Passo Nebuloso",
    "layer": "superficial",
    "type": "utilitario",
    "packId": "core",
    "epCost": 1,
    "execution": "acao_bonus",
    "range": "pessoal",
    "duration": "instantânea",
    "components": "V",
    "descriptors": [
      "SUPERFICIAL",
      "UTILITÁRIO",
      "MÁGICO"
    ],
    "description": "Efeito: você se teletransporta para um espaço vazio que possa ver em até 9 m (6 q). Esse movimento não provoca “Ataques de Oportunidade” . M +2 PE [ADICIONA]: Efeito: além do normal, você pode levar consigo uma criatura voluntária adjacente. Você pode aplicar essa modificação quantas vezes quiser."
  },
  {
    "id": "queda-suave",
    "name": "Queda Suave",
    "layer": "superficial",
    "type": "utilitario",
    "packId": "core",
    "epCost": 2,
    "execution": "reacao",
    "range": "18 m (12 q)",
    "duration": "até o final da",
    "components": "V, M",
    "descriptors": [
      "SUPERFICIAL",
      "UTILITÁRIO",
      "MÁGICO"
    ],
    "description": "Efeito: criaturas afetadas não sofrem dano de queda. M +1 PE [ADICIONA]: Alvo: aumenta o número de criaturas em +1. Você pode aplicar essa modificação quantas vezes quiser. A"
  },
  {
    "id": "simpatia-animal",
    "name": "Simpatia Animal",
    "layer": "superficial",
    "type": "utilitario",
    "packId": "core",
    "epCost": 1,
    "execution": "acao",
    "range": "pessoal",
    "duration": "uma cena",
    "components": "V, M",
    "descriptors": [
      "SUPERFICIAL",
      "UTILITÁRIO",
      "MÁGICO"
    ],
    "description": "Efeito: você se torna capaz de conversar com qualquer criatura do tipo Fera. A comunicação é limitada por sua compreensão da linguagem do animal, mas você pode fazer perguntas simples e receber respostas simples. M +2 PE [MUDA]: Duração: instantânea. Efeito: você escolhe um animal dentro do alcance da magia e convence-o a entregar uma mensagem. Ele viaja até o destinatário especificado, entregando a mensagem assim..."
  },
  {
    "id": "tele-entrega",
    "name": "Tele-entrega",
    "layer": "superficial",
    "type": "utilitario",
    "packId": "core",
    "epCost": 1,
    "execution": "acao_bonus",
    "range": "9 m (6 q)",
    "duration": "instantânea",
    "components": "V, S",
    "descriptors": [
      "SUPERFICIAL",
      "UTILITÁRIO",
      "MÁGICO"
    ],
    "description": "Efeito: você envia um objeto de até 3 de volume que esteja vestindo ou empunhando para uma criatura voluntária no alcance da magia. Caso tenha uma mão livre, ela pode escolher segurar o objeto, senão ele cai no mesmo espaço ocupado pela criatura. M +1 PE [ADICIONA]: Alcance: aumenta em +9 m (6 q). Você pode aplicar essa modificação quantas vezes quiser. M +1 PE [ADICIONA]: Especial: aumenta o volume máximo do obje..."
  },
  {
    "id": "ventriloquismo",
    "name": "Ventriloquismo",
    "layer": "superficial",
    "type": "utilitario",
    "packId": "core",
    "epCost": 2,
    "execution": "acao_bonus",
    "range": "36 m (24 q)",
    "duration": "uma cena",
    "components": "V, M",
    "descriptors": [
      "SUPERFICIAL",
      "UTILITÁRIO",
      "ILUSÃO"
    ],
    "description": "Efeito: criaturas que estão no local conseguem ouvir sua voz como se você estivesse naquele ponto. Você pode falar até 25 palavras por vez e pode usar habilidades com o descritor VOZ a partir daquele ponto (não é possível conjurar magias a partir daquele ponto). Uma criatura pode usar sua B ação bônus para fazer um teste de INT contra a Proteção do seu atributo-chave de conjuração . Em um sucesso, ela percebe que ..."
  },
  {
    "id": "acalma-multidao",
    "name": "Acalma-multidão",
    "layer": "rasa",
    "type": "controle",
    "packId": "core",
    "epCost": 3,
    "execution": "acao",
    "range": "18 m (12 q)",
    "duration": "uma cena",
    "components": "V,S",
    "descriptors": [
      "RASA",
      "CONTROLE",
      "ATAQUE"
    ],
    "description": "Ataque: mágico vs SAB. Acerto: escolha um dos efeitos a seguir: • você remove a condição Encantado ou Amedrontado do alvo e encerra a magia. • você torna o alvo Indiferente a criaturas hostis à sua escolha. Essa indiferença termina se o alvo for atacado ou se testemunhar quaisquer de seus aliados sendo atacados. Ao final da magia, o alvo percebe que havia sido afetado. • você melhora a atitude do alvo em uma categ..."
  },
  {
    "id": "aspecto-aracnoide",
    "name": "Aspecto Aracnoide",
    "layer": "rasa",
    "type": "controle",
    "packId": "core",
    "epCost": 3,
    "execution": "acao",
    "range": "toque",
    "duration": "uma cena",
    "components": "V, S, M",
    "descriptors": [
      "RASA",
      "CONTROLE",
      "ASPECTO"
    ],
    "description": "Efeito: o alvo recebe deslocamento de escalada igual ao seu deslocamento terrestre. Além disso, ele pode usar as habilidades “Bola de Teia” e “Tecer Teia” . B Bola de Teia 0 pe RASA CONTROLE ATAQUE CONTUNDENTE MÁGICO Alcance: 18 m (12 q). Alvo: uma criatura. Ataque: mágico vs DES. Acerto: escolha um dos efeitos: • 1d8 pontos de dano CONTUNDENTE • o alvo fica Contido até o final da cena."
  },
  {
    "id": "cubo-gentil",
    "name": "Cubo Gentil",
    "layer": "rasa",
    "type": "controle",
    "packId": "core",
    "epCost": 3,
    "execution": "acao",
    "range": "9 m (6 q)",
    "duration": "uma cena",
    "components": "V, S",
    "descriptors": [
      "RASA",
      "CONTROLE",
      "CRIAÇÃO"
    ],
    "description": "Efeito: aumenta a capacidade da carroça em +2 criaturas. Você pode aplicar essa modificação quantas vezes quiser. A Cubo gentil 3 PE RASA CONTROLE CRIAÇÃO CURA MÁGICO Você busca energias positivas do Arcanum, que se condensam em um cubo de cores vibrantes. Alcance: 9 m (6 q). Alvo: espaço vazio no alcance. Componentes: V, S. Duração: uma cena."
  },
  {
    "id": "imobilizar-criatura",
    "name": "Imobilizar Criatura",
    "layer": "rasa",
    "type": "controle",
    "packId": "core",
    "epCost": 4,
    "execution": "acao",
    "range": "toque",
    "duration": "uma cena",
    "components": "V, S, M",
    "descriptors": [
      "RASA",
      "CONTROLE",
      "ATAQUE"
    ],
    "description": "Ataque: mágico vs FOR. Acerto: o alvo fica Paralisado . Você deve repetir o ataque no início de cada um de seus turnos, encerrando a magia em uma falha. M +2 [MUDA]: Ataque: mágico vs SAB . M +2 [ADICIONA]: Alvo: você também pode escolher uma criatura dos tipos celestial, constructo, gosma e feérico. M +4 [ADICIONA]: Alvo: você também pode escolher uma criatura dos tipos elemental, ínfero, gigante e monstro."
  },
  {
    "id": "invisibilidade-da-testemunha",
    "name": "Invisibilidade da Testemunha",
    "layer": "rasa",
    "type": "controle",
    "packId": "core",
    "epCost": 3,
    "execution": "acao",
    "range": "toque",
    "duration": "uma cena",
    "components": "V, S, M",
    "descriptors": [
      "RASA",
      "CONTROLE",
      "ASPECTO"
    ],
    "description": "Efeito: o alvo fica Invisível . Qualquer coisa que ele estiver usando ou carregando torna-se invisível enquanto estiver em sua posse. Especial: se o alvo efetuar um ATAQUE ou conjurar uma magia, o efeito encerra-se, assim como a magia. M +1 PE [ADICIONA]: Alvo: a magia afeta uma criatura adicional. Você pode aplicar essa modificação quantas vezes quiser. M +3 PE [REMOVE] Especial: se o alvo realizar um ATAQUE ou c..."
  },
  {
    "id": "pele-de-urodelo",
    "name": "Pele de Urodelo",
    "layer": "rasa",
    "type": "controle",
    "packId": "core",
    "epCost": 4,
    "execution": "acao",
    "range": "toque",
    "duration": "uma cena",
    "components": "V, S",
    "descriptors": [
      "RASA",
      "CONTROLE",
      "ELEMENTAL"
    ],
    "description": "Efeito: você aumenta o ND da criatura em +1. Você pode aplicar essa modificação quantas vezes quiser. A Pele de Urodelo 4 pe RASA CONTROLE ELEMENTAL MÁGICO SUPORTE O alvo afetado por essa magia fica com a pele coberta por pintinhas mágicas capazes de ampliar a resistência contra dano elemental. Alcance: toque. Alvo: uma criatura. Componentes: V, S. Duração: uma cena"
  },
  {
    "id": "psionismo",
    "name": "Psionismo",
    "layer": "rasa",
    "type": "controle",
    "packId": "core",
    "epCost": 4,
    "execution": "acao",
    "range": "36 m (24 q)",
    "duration": "uma cena",
    "components": "S, M",
    "descriptors": [
      "RASA",
      "CONTROLE",
      "MÁGICO"
    ],
    "description": "Ataque: mágico vs SAB. Acerto: o alvo fica Enfeitiçado . Enquanto estiver assim, ele também fica Incapacitado e têm deslocamento igual a 0 m Especial: a magia se encerra caso o alvo sofra dano enquanto está afetado por ela, ou se alguém usar uma ação para sacudi-lo. M +2 PE [ADICIONA]: Você projeta sua mente para um local, podendo ver e ouvir a partir de lá. Execução : 10 minutos. Alcance : 1,5 km. Alvo : um local..."
  },
  {
    "id": "velocidade-de-enoch",
    "name": "Velocidade de Enoch",
    "layer": "rasa",
    "type": "controle",
    "packId": "core",
    "epCost": 3,
    "execution": "acao",
    "range": "9 m (6 q)",
    "duration": "uma cena",
    "components": "V, S, M",
    "descriptors": [
      "RASA",
      "CONTROLE",
      "MÁGICO"
    ],
    "description": "Efeito: o deslocamento do alvo é dobrado, ganhando +2 em Proteções físicas e uma B ação bônus adicional em cada um de seus turnos. Essa ação não pode ser usada para conjurar magias. Especial: quando a magia termina, o alvo não pode mover-se ou executar ações até o final de seu próximo turno, por conta da onda de letargia que o domina. M +2 PE [ADICIONA]: Efeito: o alvo recebe uma A ação adicional em vez de uma B a..."
  },
  {
    "id": "amarras-elementais",
    "name": "Amarras Elementais",
    "layer": "rasa",
    "type": "ofensivo",
    "packId": "core",
    "epCost": 3,
    "execution": "acao",
    "range": "9 m (6 q)",
    "duration": "uma cena",
    "components": "V, S",
    "descriptors": [
      "RASA",
      "OFENSIVO",
      "ATAQUE"
    ],
    "description": "Efeito: o alvo fica Agarrado . Ele pode usar uma A ação para fazer um teste de FOR contra a Proteção do seu atributo-chave de conjuração para soltar-se. Em um sucesso, ele sofre 3d6 pontos de dano do tipo escolhido e rompe as correntes, encerrando a condição. O dano é reduzido em 1d6 para cada 5 pontos que superar sua Proteção . Especial: ao aprender essa magia, escolha um elemento. O dano é do tipo desse elemento..."
  },
  {
    "id": "asas-douradas-de-seraph",
    "name": "Asas Douradas de Seraph",
    "layer": "rasa",
    "type": "ofensivo",
    "packId": "core",
    "epCost": 3,
    "execution": "acao",
    "range": "pessoal",
    "duration": "uma cena (concentração)",
    "components": "V, S, M",
    "descriptors": [
      "RASA",
      "OFENSIVO",
      "RADIANTE"
    ],
    "description": "Efeito: você ilumina uma esfera de 9 m (6 q) centrada em você. Enquanto a magia estiver ativa, você pode usar a habilidade “Arrancar Penas”. Especial: ao conjurar essa magia, todas as criaturas adjacentes a você sofrem 1d8 pontos de dano RADIANTE . B Arrancar Penas 0 pe RASA OFENSIVO ATAQUE RADIANTE DIVINO MÁGICO Alcance: 9 m (24 q). Alvo: um criatura. Ataque: mágico vs CAR. Acerto: escolha um dos efeitos:"
  },
  {
    "id": "bola-de-fogo",
    "name": "Bola de Fogo",
    "layer": "rasa",
    "type": "ofensivo",
    "packId": "core",
    "epCost": 4,
    "execution": "acao",
    "range": "27 m (18 q)",
    "duration": "instantânea",
    "components": "V,S,M",
    "descriptors": [
      "RASA",
      "OFENSIVO",
      "ÍGNEO"
    ],
    "description": "Ataque: mágico vs DES. Acerto: 8d6 pontos de dano ÍGNEO . Erro: metade do dano. M +1 PE [ADICIONA] Acerto: aumenta o dano causado em +1d6. Você pode aplicar essa modificação quantas vezes quiser. M +4 PE [MUDA] A magia não explode instantaneamente, sendo concentrada em uma esfera elemental minúscula. Duração: uma cena (concentração). Acerto: 12d6 pontos de dano ÍGNEO . Especial: ao final do seu turno, o dano da ma..."
  },
  {
    "id": "derreter-mente",
    "name": "Derreter Mente",
    "layer": "rasa",
    "type": "ofensivo",
    "packId": "core",
    "epCost": 5,
    "execution": "acao",
    "range": "toque",
    "duration": "instantânea",
    "components": "V, S, M",
    "descriptors": [
      "RASA",
      "CONTROLE",
      "ATAQUE"
    ],
    "description": "Ataque : mágico vs SAB. Acerto: 10d6 pontos de dano PSÍQUICO . Além disso, escolha um atributo mental do alvo. O alvo fica Desprotegido naquele atributo até seu próximo descanso. Erro: metade do dano e não fica Desprotegido . M +2 PE [ADICIONA] Acerto: aumenta o dano causado em +2d6. M +4 PE [MUDA] Efeito: 10d6 pontos de dano PSÍQUICO . Além disso, fica permanentemente Desprotegido (mental). Especial: você deve sa..."
  },
  {
    "id": "desespero-das-almas-perdidas",
    "name": "Desespero das Almas Perdidas",
    "layer": "rasa",
    "type": "ofensivo",
    "packId": "core",
    "epCost": 3,
    "execution": "acao",
    "range": "27 m (18 q)",
    "duration": "instantânea",
    "components": "V, S, M",
    "descriptors": [
      "RASA",
      "OFENSIVO",
      "ATAQUE"
    ],
    "description": "Ataque : mágico vs CON Acerto: 6d6 pontos de dano NECRÓTICO . Erro: metade do dano. Especial: mortos-vivos e criaturas não vivas são imunes a essa magia. M +2 PE [ADICIONA] Alvo: aumenta o raio da esfera em +3 m (2 q). Você pode aplicar essa modificação quantas vezes quiser. M +2 PE [ADICIONA] Acerto: o alvo fica Amedrontado até o final do seu próximo turno."
  },
  {
    "id": "gosma-acida-amigavel",
    "name": "Gosma Ácida Amigável",
    "layer": "rasa",
    "type": "ofensivo",
    "packId": "core",
    "epCost": 4,
    "execution": "acao",
    "range": "18 m (12 q)",
    "duration": "uma cena",
    "components": "V, S, M",
    "descriptors": [
      "RASA",
      "OFENSIVO",
      "ÁCIDO"
    ],
    "description": "Ataque: mágico vs FOR. Acerto: criaturas em um cubo de 3 m (2 q) em que a gosma foi invocada ou adjacentes à ela sofrem 4d10 pontos de dano ÁCIDO . Efeito: esta magia invoca uma gosma ácida (tamanho Grande). Enquanto ela estiver ativa, você pode usar a habilidade “Comandar Gosma”. M +2 PE [ADICIONA] Efeito: aumenta o dano causado pela magia e pelo ataque da habilidade “Comandar Gosma” em +1d10 pontos de dano do me..."
  },
  {
    "id": "maldicao-fungica-de-simon",
    "name": "Maldição Fúngica de Simon",
    "layer": "rasa",
    "type": "ofensivo",
    "packId": "core",
    "epCost": 4,
    "execution": "acao",
    "range": "18 m (12 q)",
    "duration": "instantânea",
    "components": "V, S, M",
    "descriptors": [
      "RASA",
      "OFENSIVO",
      "ATAQUE"
    ],
    "description": "Ataque: mágico vs CON. Acerto: 10d6 pontos de dano VENENOSO e o alvo tem desvantagem em testes com atributos físicos até o início do seu próximo turno. Erro: metade do dano e não sofre desvantagem . M +2 PE [ADICIONA] Alcance: aumenta o dano causado em +2d6. N"
  },
  {
    "id": "po-ruidoso-catalisado",
    "name": "Pó Ruidoso Catalisado",
    "layer": "rasa",
    "type": "ofensivo",
    "packId": "core",
    "epCost": 3,
    "execution": "acao_bonus",
    "range": "toque",
    "duration": "uma cena",
    "components": "S",
    "descriptors": [
      "RASA",
      "OFENSIVO",
      "TROVEJANTE"
    ],
    "description": "Efeito: ao acertar um ataque com essa arma, você pode detonar o pó em um estrondo barulhento para causar +2d6 pontos de dano adicional TROVEJANTE e pode usar a habilidade “Detonação Ruidosa”. Especial: ao usar a habilidade “Detonação Ruidosa” , o efeito da magia é encerrado. M +1 PE [ADICIONA]: Efeito: aumenta o dano causado pela magia e pela habilidade “Detonação Ruidosa” em +1d6. Você pode aplicar essa modificaç..."
  },
  {
    "id": "atoleiro-magico-de-dom-guilherme",
    "name": "Atoleiro Mágico de Dom Guilherme",
    "layer": "rasa",
    "type": "utilitario",
    "packId": "core",
    "epCost": 3,
    "execution": "acao",
    "range": "9 m (6 q)",
    "duration": "uma cena",
    "components": "V, S, M",
    "descriptors": [
      "RASA",
      "UTILITÁRIO",
      "MÁGICO"
    ],
    "description": "Efeito: você cria uma poça elemental no alvo. Ela tem até doze cubos de 1,5 m (1 q) de lado, que você pode organizar como preferir. Cada cubo deve ter pelo menos uma face adjacente a outro cubo. Inimigos que começarem o turno dentro da poça sofrem 4d10 pontos de dano ÁCIDO . Durante seu turno, você pode usar uma B ação bônus para reposicionar uma quantidade de cubos da poça igual ao seu bônus de proficiência . Esp..."
  },
  {
    "id": "carroca-astral",
    "name": "Carroça Astral",
    "layer": "rasa",
    "type": "utilitario",
    "packId": "core",
    "epCost": 3,
    "execution": "reacao",
    "range": "9 m (6 q)",
    "duration": "até o final do",
    "components": "V, S, M",
    "descriptors": [
      "RASA",
      "UTILITÁRIO",
      "CRIAÇÃO"
    ],
    "description": "Efeito: você uma carroça mágica. Ela é grande o suficiente para transportar 6 criaturas médias de maneira confortável, ignora terreno difícil e se movimenta ao seu comando, ignorando a necessidade de um piloto. Ela tem deslocamento de 12 m (8 q) e reduz as consequências de deslocamento em Cenas de Exploração em uma categoria. Especial: caso seja necessário um teste para conduzi-la, você pode usar Arcanismo nesse t..."
  },
  {
    "id": "ligacao-telepatica",
    "name": "Ligação Telepática",
    "layer": "rasa",
    "type": "utilitario",
    "packId": "core",
    "epCost": 3,
    "execution": "acao",
    "range": "toque",
    "duration": "até o final",
    "components": "S",
    "descriptors": [
      "RASA",
      "UTILITÁRIO",
      "MÁGICO"
    ],
    "description": "Efeito: os alvos podem se comunicar telepaticamente, sem dependerem de idioma ou distância, mas não podendo estar em mundos diferentes. M +1 PE [ADICIONA]: Alvo: aumenta o número de criaturas afetadas em +1. Você pode aplicar essa modificação quantas vezes quiser. M +1 PE [MUDA] Alcance: 6 m (4 q). M +2 [ADICIONA]: Efeito: além disso, os idiomas conhecidos pelas criaturas passam a ser compartilhados. A"
  },
  {
    "id": "mapeamento-de-brunmul",
    "name": "Mapeamento de Brunmul",
    "layer": "rasa",
    "type": "utilitario",
    "packId": "core",
    "epCost": 3,
    "execution": "especial",
    "range": "15 km",
    "duration": "uma cena",
    "components": "V, S, M",
    "descriptors": [
      "RASA",
      "UTILITÁRIO",
      "MÁGICO"
    ],
    "description": "Efeito: você transforma o papel em um mapa de toda a região no alcance da magia. Enquanto estiver dentro da região mapeada, qualquer criatura que estiver segurando o mapa recebe +10 em testes realizados em Cenas de Exploração. Especial: se usado em ambientes fechados, a magia não tem efeito. M +1 PE [MUDA]: Especial: a magia funciona em ambientes fechados, revelando as portas secretas do andar. O papel não mostra ..."
  },
  {
    "id": "montaria-arcana",
    "name": "Montaria Arcana",
    "layer": "rasa",
    "type": "utilitario",
    "packId": "core",
    "epCost": 4,
    "execution": "especial",
    "range": "9 m (6 q)",
    "duration": "até o final de",
    "components": "V, M",
    "descriptors": [
      "RASA",
      "UTILITÁRIO",
      "CRIAÇÃO"
    ],
    "description": "Efeito: você invoca uma criatura que tenha benefícios de montaria com ND igual ou menor a 2. Enquanto estiver montado nela, você tem acesso a todos os seus benefícios de montaria e não precisa fazer testes para conjurar magias. Especial: você pode usar seu atributo-chave de conjuração em testes que envolvam conduzi-la. M +1 PE [ADICIONA]: Efeito: você aumenta o ND da criatura em +1. Você"
  },
  {
    "id": "portal-dimensional",
    "name": "Portal Dimensional",
    "layer": "rasa",
    "type": "utilitario",
    "packId": "core",
    "epCost": 4,
    "execution": "acao",
    "range": "18 m (12 q)",
    "duration": "até o final do",
    "components": "V, S, M",
    "descriptors": [
      "RASA",
      "UTILITÁRIO",
      "MÁGICO"
    ],
    "description": "Efeito: você cria dois portais de 1,5 m (1 q) de diâmetro, um dentro do alcance e outro em qualquer lugar que possa ver, desde que não esteja ocupado por uma criatura ou um objeto. Os portais são conectados por um túnel extradimensional que dura até o final do seu próximo turno. Qualquer criatura que entrar em um dos portais sai pelo outro, e vice-versa. Você pode usar sua B ação bônus para fechar um dos portais, ..."
  },
  {
    "id": "revelar-motivacao-oculta",
    "name": "Revelar Motivação Oculta",
    "layer": "rasa",
    "type": "utilitario",
    "packId": "core",
    "epCost": 2,
    "execution": "acao",
    "range": "18 m (12 q)",
    "duration": "instantânea",
    "components": "V, S, M",
    "descriptors": [
      "RASA",
      "UTILITÁRIO",
      "MÁGICO"
    ],
    "description": "Ataque: mágico vs CAR. Acerto: escolha dois efeitos: • Amor ou Desejo: revela o nome da criatura ou objeto de grande afeto. • Intenção : revela o curso de ações nas próximas rodadas (pode mudar de acordo com ações futuras). • Origens: revela o tipo da criatura, além da hierarquia e arquétipos se tiver. • Habilidades: revela todas as informações de 1d4 habilidades, iniciando por aquelas com recarga e seguindo por o..."
  },
  {
    "id": "seraph-da-guarda",
    "name": "Seraph da Guarda",
    "layer": "rasa",
    "type": "utilitario",
    "packId": "core",
    "epCost": 2,
    "execution": "acao",
    "range": "9 m (6 q)",
    "duration": "uma cena",
    "components": "V, S, M",
    "descriptors": [
      "RASA",
      "UTILITÁRIA",
      "ATAQUE"
    ],
    "description": "Acerto: escolha +1 dentre as opções. A Seraph da Guarda 3 pe RASA UTILITÁRIA ATAQUE CRIAÇÃO DIVINO MÁGICO Você convoca um corifeu menor para sua proteção. Alcance: 9 m (6 q). Alvo: espaço vazio no alcance. Componentes: V, S, M. Duração: uma cena. Efeito: você invoca um Seraph, que o acompanha. Enquanto estiver adjacente a você, você fica Protegido (físico)."
  },
  {
    "id": "escolher-a-protecao",
    "name": "Escolher a Proteção",
    "layer": "profunda",
    "type": "controle",
    "packId": "core",
    "epCost": 5,
    "execution": "acao",
    "range": "9 m (6 q)",
    "duration": "Instantânea",
    "components": "V, S",
    "descriptors": [
      "PROFUNDA",
      "CONTROLE",
      "MÁGICO"
    ],
    "description": "Magia controle de camada profunda. Consulte o Capítulo 4 do Livro Básico de Skyfall RPG."
  },
  {
    "id": "quarteto-de-sopro-da-ordem",
    "name": "Quarteto de Sopro da Ordem",
    "layer": "profunda",
    "type": "controle",
    "packId": "core",
    "epCost": 6,
    "execution": "acao",
    "range": "36 m (24 q)",
    "duration": "uma cena",
    "components": "V, M",
    "descriptors": [
      "PROFUNDA",
      "CONTROLE",
      "TROVEJANTE"
    ],
    "description": "Ataque: mágico vs. CAR . Acerto: 12d6 pontos de dano TROVEJANTE . Erro: metade do dano. Efeito: o quarteto fica flutuando à sua volta. Durante seus turnos, você pode usar uma ação bônus para conjurar a magia “Sugestão” sem usar pontos de ênfase. Você pode fazer isso quatro vezes antes de a magia dissipar. A Raio Ricocheteante de"
  },
  {
    "id": "palavras-de-poder",
    "name": "Palavras de Poder",
    "layer": "profunda",
    "type": "controle",
    "packId": "core",
    "epCost": 8,
    "execution": "acao",
    "range": "18 m (12 q)",
    "duration": "instantânea",
    "components": "V",
    "descriptors": [
      "PROFUNDA",
      "CONTROLE",
      "MÁGICO"
    ],
    "description": "Ataque : mágico vs SAB. Acerto: o alvo fica Machucado e seus pontos de vida são diminuídos de acordo. Erro: 10d12 pontos de dano ESPECIAL . Especial: você deve sacrificar 1 ponto de ênfase permanentemente para conjurar essa magia. M +3 PE [MUDA] Alvo : uma criatura Machucada que possa ouvi-lo. Duração : até o início do seu próximo turno."
  },
  {
    "id": "regeneracao-de-mirandinha",
    "name": "Regeneração de Mirandinha",
    "layer": "profunda",
    "type": "controle",
    "packId": "core",
    "epCost": 8,
    "execution": "acao",
    "range": "toque",
    "duration": "cena (concentração)",
    "components": "V, S, M",
    "descriptors": [
      "PROFUNDA",
      "CONTROLE",
      "CURA"
    ],
    "description": "Acerto: o alvo recupera 20 pontos de vida. Além disso, no início de cada um dos seus turnos, o alvo recupera 1 ponto de vida. Especial: membros amputados do corpo do alvo (dedos, pernas, cauda e assim por diante) há menos de um dia são restaurados após 2 minutos. Se você tiver a parte amputada do corpo e segurar ela no coto, a magia instantaneamente faz com que o membro se conecte. Especial: se conjurada fora de u..."
  },
  {
    "id": "carruagem-elemental-de-ruedim",
    "name": "Carruagem Elemental de Ruedim",
    "layer": "profunda",
    "type": "ofensivo",
    "packId": "core",
    "epCost": 1,
    "execution": "acao",
    "range": "9 m (6 q)",
    "duration": "instantânea",
    "components": "V, S, M",
    "descriptors": [
      "PROFUNDA",
      "OFENSIVO",
      "MÁGICO"
    ],
    "description": "Ataque: mágico vs DES. Acerto: 15d6 pontos de dano do elemento escolhido. Erro: metade do dano. Efeito: uma carruagem elemental de tamanho Grande é invocada a até 3 m (2 q) de altura e desloca-se em linha reta. Especial: ao aprender essa magia, escolha um elemento. O dano é do tipo desse elemento. M +1 PE [ADICIONA] Acerto: aumenta o dano causado em +1d6 pontos de dano do mesmo tipo. Você pode aplicar essa modific..."
  },
  {
    "id": "ilha-cadente",
    "name": "Ilha Cadente",
    "layer": "profunda",
    "type": "ofensivo",
    "packId": "core",
    "epCost": 8,
    "execution": "especial",
    "range": "72 m (48 q)",
    "duration": "instantânea",
    "components": "V, S, M",
    "descriptors": [
      "PROFUNDA",
      "OFENSIVO",
      "ESPECIAL"
    ],
    "description": "Efeito: 10d12+60 pontos de dano ESPECIAL . Especial: o esforço necessário para conjurar essa magia faz com que você sacrifique 3 pontos de ênfase permanentemente. A"
  },
  {
    "id": "cone-de-peste",
    "name": "Cone de Peste",
    "layer": "profunda",
    "type": "ofensivo",
    "packId": "core",
    "epCost": 6,
    "execution": "acao",
    "range": "pessoal",
    "duration": "instantânea",
    "components": "V, S, M",
    "descriptors": [
      "PROFUNDA",
      "OFENSIVO",
      "ATAQUE"
    ],
    "description": "Ataque: mágico vs CON. Acerto: 8d8 pontos de dano NECRÓTICO . Além disso, o alvo fica Envenenado até o final da cena. Erro: metade do dano e não sofre a condição. M +1 PE [ADICIONA] Acerto: aumenta o dano causado em +2d8 pontos de dano. A Escolher Proteção 9 PE"
  },
  {
    "id": "raio-ricocheteante-de-roberto",
    "name": "Raio Ricocheteante de Roberto",
    "layer": "profunda",
    "type": "ofensivo",
    "packId": "core",
    "epCost": 5,
    "execution": "acao",
    "range": "9 m (6 q)",
    "duration": "Instantânea",
    "components": "V, S",
    "descriptors": [
      "PROFUNDA",
      "OFENSIVO",
      "MÁGICO"
    ],
    "description": "Magia ofensivo de camada profunda. Consulte o Capítulo 4 do Livro Básico de Skyfall RPG."
  },
  {
    "id": "atracao-gravitacional-de-carminha",
    "name": "Atração Gravitacional de Carminha",
    "layer": "profunda",
    "type": "utilitario",
    "packId": "core",
    "epCost": 5,
    "execution": "acao",
    "range": "9 m (6 q)",
    "duration": "Instantânea",
    "components": "V, S",
    "descriptors": [
      "PROFUNDA",
      "UTILITARIO",
      "MÁGICO"
    ],
    "description": "Magia utilitario de camada profunda. Consulte o Capítulo 4 do Livro Básico de Skyfall RPG."
  },
  {
    "id": "familiar-maior-de-telaril",
    "name": "Familiar Maior de Telaril",
    "layer": "profunda",
    "type": "utilitario",
    "packId": "core",
    "epCost": 6,
    "execution": "especial",
    "range": "toque",
    "duration": "até o final do",
    "components": "V, S, M",
    "descriptors": [
      "PROFUNDA",
      "UTILITÁRIO",
      "CRIAÇÃO"
    ],
    "description": "Efeito: você desperta consciência no alvo. Se for um objeto inanimado, primeiro ele é transformado em uma Fera com ND igual ou inferior ao seu bônus de proficiência . Se o alvo for uma Fera (ou foi transformado em Fera), é transformado em um familiar (veja a magia Manifestar Familiar). Ele retém todas as características e estatísticas da criatura e recebe os benefícios de familiar, além de: • seus ataques causam +..."
  },
  {
    "id": "grande-mao-arcana",
    "name": "Grande Mão Arcana",
    "layer": "profunda",
    "type": "utilitario",
    "packId": "core",
    "epCost": 6,
    "execution": "acao",
    "range": "36 m (24 q)",
    "duration": "uma cena",
    "components": "V, S, M",
    "descriptors": [
      "PROFUNDA",
      "UTILITÁRIO",
      "CRIAÇÃO"
    ],
    "description": "Efeito: você cria e controla uma mão de tamanho grande. Enquanto estiver ativa, pode usar a habilidade “Punho Cerrado” . Além disso, pode fazer “Ataques de Superioridade” a partir da mão, tendo vantagem em testes contra alvos de tamanho médio ou menor. Especial : Você pode movê-la 18 m (12 q) com uma B ação bônus. M +2 PE [ADICIONA] Especial : aumenta o dano causado pela mão em mais dois dados do mesmo tipo. Você ..."
  },
  {
    "id": "porta-com-p-maiusculo",
    "name": "Porta com P Maiúsculo",
    "layer": "profunda",
    "type": "utilitario",
    "packId": "core",
    "epCost": 7,
    "execution": "especial",
    "range": "90 m (60 q)",
    "duration": "24 horas",
    "components": "V, S, M",
    "descriptors": [
      "PROFUNDA",
      "UTILITÁRIA",
      "MÁGICO"
    ],
    "description": "Efeito: você conjura uma sala extradimensional. Você escolhe onde a única entrada está localizada – ela pode ser de qualquer tipo e forma, podendo ser acessada com uma palavra de comando ou ativação manual específica. Dentro da Porta existe uma Sala. Especial: o local pode ter a configuração que você preferir, com no máximo 100 cubos (considerando que cada cubo tem 1,5 m (1 q) de lado). O lugar é mobiliado e decor..."
  }
] as const;
