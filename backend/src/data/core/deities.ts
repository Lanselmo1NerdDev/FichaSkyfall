import type { DeityDefinition } from '@/types';

export const CORE_DEITIES: readonly DeityDefinition[] = [
  {
    id: 'caridade',
    name: 'A Caridade',
    packId: 'core',
    rites:
      'Presentear alguém com item de valor emocional; doar-se emocionalmente; trabalho comunitário.',
    holySymbol: 'Um presente recebido de outro Devoto.',
    dogmas: [
      'Presentear é dar o coração sem esperar nada em troca.',
      'Dedicar-se ao outro é o mais alto dos valores.',
      'Partilhar o fardo é compreender a dor.',
    ],
    atonement: 'Abandonar algo de grande valor para auxiliar alguém em necessidade.',
    blessings: ['Dedicar-se Ao Outro', 'Partilhar o Fardo', 'Presentear é Dar o Coração'],
    channelDivinity:
      '+1 PE [ADICIONA]: aliados na Aura Divina recuperam +1d6 PV sempre que forem alvo de CURA.',
  },
  {
    id: 'arquiteta',
    name: 'A Arquiteta',
    packId: 'core',
    rites:
      'Iniciar um grande projeto de criação; registrar conhecimento; criar solução para outrem.',
    holySymbol: 'Um par de luvas brancas.',
    dogmas: [
      'O ofício edifica a alma.',
      'Aprimorar e desenvolver é o caminho natural dos legados.',
      'Planejar e improvisar caminham lado a lado.',
    ],
    atonement: 'Encontrar, planejar e executar solução definitiva para o problema de outrem.',
    blessings: ['Aprimorar e Desenvolver', 'O Ofício Edifica a Alma', 'Planejar e Improvisar'],
    channelDivinity:
      '+0 PE [ADICIONA]: você e aliados na Aura podem mudar o dano de ATAQUES com ARMAS para CONTUNDENTE, CORTANTE ou PERFURANTE no acerto.',
  },
  {
    id: 'furia',
    name: 'A Fúria',
    packId: 'core',
    rites: 'Disputas de força física; comida feita na terra e fogo; cremação de mortos honrados.',
    holySymbol: 'Um carvão em brasa, incapaz de queimar o dono.',
    dogmas: [
      'Deixar as chamas da vingança queimarem e guiarem o machado.',
      'Compreender aquilo que alimenta o fogo de outros.',
      'Honrar aqueles que caíram, transformando a dor em combustível.',
    ],
    atonement: 'Destruir e queimar um objeto pessoal de grande valor e marcar a pele com as cinzas.',
    blessings: ['Chamas da Vingança', 'Aquilo Que Alimenta o Fogo', 'Dor em Combustível'],
    channelDivinity:
      '+1 PE [ADICIONA]: aliados na Aura ignoram resistência e imunidade a dano ÍGNEO.',
  },
  {
    id: 'mare',
    name: 'A Maré',
    packId: 'core',
    rites: 'Banhar-se em águas selvagens; oferecer sangue ou matéria orgânica às águas.',
    holySymbol: 'Concha tegula.',
    dogmas: [
      'Retribuir com força equivalente.',
      'Quando em dúvida, deixar o vento e a água guiarem o caminho.',
      'Manter-se em constante movimento.',
    ],
    atonement: 'Dormir com o corpo coberto por água selvagem.',
    blessings: ['Em Constante Movimento', 'Força Equivalente', 'O Vento e a Água'],
    channelDivinity: '+1 PE [ADICIONA]: aliados na Aura aumentam deslocamento em +1,5 m.',
  },
  {
    id: 'morte',
    name: 'A Morte',
    packId: 'core',
    rites: 'Rito de passagem para mortos; celebrar memória dos que partiram; meditar sobre o fim.',
    holySymbol: 'Um livro de couro.',
    dogmas: [
      'Encontre paz no fim.',
      'Encare o inexorável.',
      'Negue a escuridão. Ilumine o caminho d’A Passagem.',
    ],
    atonement: 'Caminhar no corredor d’A Morte e pedir perdão à Deusa d’A Passagem.',
    blessings: ['Encare o Inexorável', 'Negue a Escuridão', 'Paz no Fim'],
    channelDivinity:
      '+1 PE [ADICIONA]: quando um aliado na Aura passa em teste de morte, você ou aliado recebe PV temporários = 5 × bônus de proficiência.',
  },
  {
    id: 'ordem',
    name: 'A Ordem',
    packId: 'core',
    rites: 'Registrar e celebrar leis e costumes; arbitrar conflitos; restaurar ordem natural.',
    holySymbol: 'Um sabre Yedo perfeitamente equilibrado.',
    dogmas: [
      'Mantenha A Lei e use-a para mediar os conflitos dos legados.',
      'Busque restaurar o caos.',
      'Traga a civilidade e o equilíbrio natural das coisas.',
    ],
    atonement: 'Atuar como juiz imparcial em disputa entre duas pessoas.',
    blessings: ['A Civilidade e o Equilíbrio', 'A Lei', 'Restaurar o Caos'],
    channelDivinity: '+1 PE [ADICIONA]: aliados na Aura recebem +1 de Redução de Dano.',
  },
  {
    id: 'sorte',
    name: 'A Sorte',
    packId: 'core',
    rites: 'Jogos de azar; viajar sem destino; entregar decisões ao acaso.',
    holySymbol: 'Par de dados (um com todas as faces 1 e outro com todas as faces 6).',
    dogmas: [
      'A Sorte sorri para quem sorrir para A Sorte.',
      'O Acaso irá te proteger.',
      'O prêmio está naquilo que não se procura.',
    ],
    atonement: 'Passar um dia inteiro resolvendo todas as decisões de forma aleatória.',
    blessings: ['A Sorte Sorri', 'O Acaso te Protegerá', 'O Prêmio'],
    channelDivinity:
      '+1 PE [ADICIONA]: aliados na Aura jogam um dado de catarse adicional e escolhem o resultado.',
  },
  {
    id: 'terra',
    name: 'A Terra',
    packId: 'core',
    rites: 'Voto de silêncio; lama nos olhos ao descansar; andar descalço.',
    holySymbol: 'Venda para os olhos feita de ráfia.',
    dogmas: [
      'A visão limita o verdadeiro contato.',
      'A Terra engole aquilo que a fere. Esse é o abraço ctônico.',
      'O imóvel é eterno.',
    ],
    atonement: 'Passar um dia enterrado até o pescoço (sem descanso).',
    blessings: ['Abraço Ctônico', 'O Imóvel é Eterno', 'O Verdadeiro Contato'],
    channelDivinity:
      '+1 PE [ADICIONA]: aliados na área aumentam suas Proteções físicas em +1.',
  },
  {
    id: 'vida',
    name: 'A Vida',
    packId: 'core',
    rites: 'Derramar leite sobre alimentos; plantar mudas; contar histórias de antepassados.',
    holySymbol: 'Uma planta com raízes expostas e abertas.',
    dogmas: [
      'Manter o corpo são e a mente sã.',
      'Ter misericórdia com os fracos, pois eles são amantes d’A Vida.',
      'Oferecer o abraço d’A Vida para todos aqueles dignos.',
    ],
    atonement: 'Sacrificar bem-estar ou se colocar em perigo para proteger alguém mais fraco.',
    blessings: ['Abraço d’A Vida', 'Corpo São e Mente Sã', 'Misericórdia Com os Fracos'],
    channelDivinity:
      '+1 PE [ADICIONA]: aliados na Aura recebem resistência a dano NECRÓTICO e RADIANTE.',
  },
  {
    id: 'monitor',
    name: 'O Monitor',
    packId: 'core',
    rites: 'Observar discretamente; adequar vestimenta ao ambiente; relatar testemunhos com precisão.',
    holySymbol: 'Colar de escamas coloridas de iguana.',
    dogmas: [
      'Permanecer vigilante, mesmo quando descansa.',
      'Adequar-se ao meio é o caminho para testemunhar.',
      'Interfira quando necessário.',
    ],
    atonement: 'Contemplar o Arcanum dormindo por um dia inteiro.',
    blessings: ['Adequar-se ao Meio', 'Interfira Quando Necessário', 'Permanecer Vigilante'],
    channelDivinity:
      '+2 PE [ADICIONA]: aliados na Aura recebem resistência a ÁCIDO, ELÉTRICO, GÉLIDO ou ÍGNEO.',
  },
] as const;
