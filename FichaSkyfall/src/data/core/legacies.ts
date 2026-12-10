import type { LegacyDefinition } from '@/types';
import { LEGACY_REFERENCE_ART } from './referenceArt';

const RAW_CORE_LEGACIES: readonly LegacyDefinition[] = [
  {
    id: 'anuro',
    name: 'Anuro',
    packId: 'core',
    summary:
      'Sapos e rãs humanoides abraçados pela Caridade: exploradores destemidos movidos pelo peso emocional das histórias.',
    ageText: 'Adultos aos 6 anéis; vivem em torno de 45 anéis.',
    size: 'Pequeno ou Médio',
    displacement: 9,
    melancholy: {
      name: 'O Peso do Coração',
      quote: '“Você não consegue entender o valor material das coisas. Para você, tudo se resume aos seus sentimentos e percepções.”',
      description:
        'Anuros não compreendem o valor material das coisas; tudo se resume à história e ao peso emocional. 1×/cena ganha 1 catarse quando isso gerar momento dramático ou perigo.',
    },
    traits: [
      {
        id: 'anuro-lingua-versatil',
        name: 'Língua Versátil',
        execution: 'passiva',
        descriptors: ['ANURO'],
        summary: 'Realiza ações livres "Sacar/Guardar" e "Manipular Item" vezes adicionais por turno iguais ao bônus de proficiência.',
      },
      {
        id: 'anuro-anfibio',
        name: 'Anfíbio',
        execution: 'passiva',
        descriptors: ['ANURO'],
        summary: 'Respira na terra e água, proficiência em Preparo Físico, natação igual ao deslocamento e sem desvantagem debaixo d’água.',
      },
    ],
    sheetActions: [{ type: 'grantSkill', skillId: 'preparo_fisico', originPhase: true }],
    heritages: [
      {
        id: 'anuro-bufonin',
        legacyId: 'anuro',
        name: 'Bufonin',
        description: 'Musculatura forte e corpo inflável. Tamanho Médio, +3 m no salto e habilidade Inflar (1 PE).',
        sizeOverride: 'Médio',
        traits: [
          {
            id: 'anuro-bufonin-inflar',
            name: 'Inflar',
            execution: 'acao_bonus',
            epCost: 1,
            descriptors: ['ANURO', 'ASPECTO'],
            duration: 'Uma cena',
            summary: 'Vantagem em CAR (Intimidação/Diplomacia) e +1,5 m de alcance nos ataques.',
          },
        ],
      },
      {
        id: 'anuro-ranin',
        legacyId: 'anuro',
        name: 'Ranin',
        description: 'Corpo pequeno e ágil. Tamanho Pequeno, escalada 9 m, resistência a VENENOSO e Produzir Soro (1 PE).',
        sizeOverride: 'Pequeno',
        specialMovements: { escalada: 9, natacao: 9 },
        traits: [
          {
            id: 'anuro-ranin-soro',
            name: 'Produzir Soro',
            execution: 'acao',
            epCost: 1,
            descriptors: ['ANURO'],
            range: 'Toque',
            summary: 'Cura condição Envenenado ou reduz doença em 1 nível.',
          },
        ],
        sheetBonuses: [
          {
            source: { type: 'heritage', id: 'anuro-ranin', label: 'Pele Venenosa (Ranin)' },
            target: { type: 'DamageResistance', damageType: 'Venenoso' },
            modifier: { type: 'Fixed', value: 1 },
          },
        ],
      },
    ],
    talents: [
      {
        id: 'anuro-bolota-devastadora',
        name: 'Bolota Devastadora',
        sourceType: 'legacy',
        sourceId: 'anuro',
        description: 'Enquanto inflado, usa Esfera Anuri da Destruição (1 PE): sem ataques de oportunidade e ataque livre ao passar por inimigos.',
        requirements: [[{ type: 'heritage', heritageId: 'anuro-bufonin' }]],
      },
      {
        id: 'anuro-derme-catalisadora',
        name: 'Derme Catalisadora de Elementos',
        sourceType: 'legacy',
        sourceId: 'anuro',
        description: 'Reação (1 PE) ao sofrer dano elemental: ganha resistência ao elemento e +1d6 ESPECIAL no próximo ataque.',
        requirements: [[{ type: 'heritage', heritageId: 'anuro-ranin' }]],
      },
      {
        id: 'anuro-deslocamento-perigoso',
        name: 'Deslocamento Perigoso',
        sourceType: 'legacy',
        sourceId: 'anuro',
        description: '+3 m de deslocamento; ataques durante deslocamento especial causam +1d8 de dano.',
        sheetBonuses: [
          {
            source: { type: 'talent', id: 'anuro-deslocamento-perigoso', label: 'Deslocamento Perigoso' },
            target: { type: 'Displacement' },
            modifier: { type: 'Fixed', value: 3 },
          },
        ],
      },
      {
        id: 'anuro-linguada-mortal',
        name: 'Linguada Mortal',
        sourceType: 'legacy',
        sourceId: 'anuro',
        description: '+2 PE nas ações de Língua Versátil para fazer um ataque secundário com a língua (1×/turno).',
      },
      {
        id: 'anuro-soro-restaurador',
        name: 'Soro Restaurador',
        sourceType: 'legacy',
        sourceId: 'anuro',
        description: 'Produzir Soro recebe +1 PE [ADICIONA] CURA: recupera +1d6 PV (repetível).',
        requirements: [[{ type: 'heritage', heritageId: 'anuro-ranin' }]],
      },
    ],
  },
  {
    id: 'draco',
    name: 'Draco',
    packId: 'core',
    summary:
      'Criaturas dracônicas orgulhosas portadoras de sopro elemental e herança dos Dragões da Nova Alvorada.',
    ageText: 'Maturidade aos 14 anéis.',
    size: 'Médio',
    displacement: 9,
    melancholy: {
      name: 'Ganância Dracônica',
      quote: '“Você é ganancioso. Pode ser ouro, status social ou conhecimento — e precisa acumular mais.”',
      description: '1×/cena ganha 1 ponto de catarse quando sua ganância gerar conflito dramático ou perigo.',
    },
    traits: [
      {
        id: 'draco-sangue-draconico',
        name: 'Sopro Dracônico',
        execution: 'acao',
        epCost: 1,
        descriptors: ['DRACO', 'ATAQUE', 'MÁGICO'],
        summary: 'Sopro em cone/área (2d6 de dano do elemento da herança; erro metade). Proficiente no ataque.',
      },
      {
        id: 'draco-armas-draconicas',
        name: 'Armas Dracônicas',
        execution: 'passiva',
        descriptors: ['DRACO'],
        summary: 'Pode usar garras, presas ou cauda como armas naturais.',
      },
    ],
    heritages: [
      {
        id: 'draco-azuis',
        legacyId: 'draco',
        name: 'Escamas Azuis (Fofuxa)',
        description: 'Resistência a dano ELÉTRICO e sopro elétrico que movimenta alvos.',
        traits: [],
        sheetBonuses: [
          {
            source: { type: 'heritage', id: 'draco-azuis', label: 'Sangue Elétrico (Draco)' },
            target: { type: 'DamageResistance', damageType: 'Elétrico' },
            modifier: { type: 'Fixed', value: 1 },
          },
        ],
      },
      {
        id: 'draco-pretas',
        legacyId: 'draco',
        name: 'Escamas Pretas (Brunhil)',
        description: 'Resistência a dano NECRÓTICO e sopro necrótico; não precisa respirar.',
        traits: [],
        sheetBonuses: [
          {
            source: { type: 'heritage', id: 'draco-pretas', label: 'Sangue Necrótico (Draco)' },
            target: { type: 'DamageResistance', damageType: 'Necrótico' },
            modifier: { type: 'Fixed', value: 1 },
          },
        ],
      },
      {
        id: 'draco-brancas',
        legacyId: 'draco',
        name: 'Escamas Brancas (Khulan)',
        description: 'Resistência a dano GÉLIDO e proficiência em perícias do Arcanum de Khulan.',
        traits: [],
        sheetBonuses: [
          {
            source: { type: 'heritage', id: 'draco-brancas', label: 'Sangue Frio (Draco)' },
            target: { type: 'DamageResistance', damageType: 'Gélido' },
            modifier: { type: 'Fixed', value: 1 },
          },
        ],
      },
      {
        id: 'draco-verdes',
        legacyId: 'draco',
        name: 'Escamas Verdes (Dom Guilherme)',
        description: 'Resistência a dano ÁCIDO e ignora terreno difícil natural.',
        traits: [],
        sheetBonuses: [
          {
            source: { type: 'heritage', id: 'draco-verdes', label: 'Sangue Ácido (Draco)' },
            target: { type: 'DamageResistance', damageType: 'Ácido' },
            modifier: { type: 'Fixed', value: 1 },
          },
        ],
      },
      {
        id: 'draco-vermelhas',
        legacyId: 'draco',
        name: 'Escamas Vermelhas (Talyiesin)',
        description: 'Resistência a dano ÍGNEO e proficiência em Intimidação/Diplomacia.',
        traits: [],
        sheetBonuses: [
          {
            source: { type: 'heritage', id: 'draco-vermelhas', label: 'Sangue Ígneo (Draco)' },
            target: { type: 'DamageResistance', damageType: 'Ígneo' },
            modifier: { type: 'Fixed', value: 1 },
          },
        ],
      },
    ],
    talents: [
      {
        id: 'draco-escamas-protetoras',
        name: 'Escamas Protetoras',
        sourceType: 'legacy',
        sourceId: 'draco',
        description: 'Concede +1 de Redução de Dano natural.',
        sheetBonuses: [
          {
            source: { type: 'talent', id: 'draco-escamas-protetoras', label: 'Escamas Protetoras' },
            target: { type: 'DamageReduction' },
            modifier: { type: 'Fixed', value: 1 },
          },
        ],
      },
      {
        id: 'draco-frenesi',
        name: 'Frenesi Dracônico',
        sourceType: 'legacy',
        sourceId: 'draco',
        description: 'Armas naturais aprimoradas e ataque bônus adicional em frenesi.',
      },
      {
        id: 'draco-presenca',
        name: 'Presença Dracônica',
        sourceType: 'legacy',
        sourceId: 'draco',
        description: 'Ao jogar iniciativa, ataque mágico vs CAR em 9 m que deixa inimigos Amedrontados.',
      },
      {
        id: 'draco-sopro-aprimorado',
        name: 'Sopro Dracônico Aprimorado',
        sourceType: 'legacy',
        sourceId: 'draco',
        description: 'Aumenta área (esfera 3 m ou linha 9 m) e dano do Sopro Dracônico.',
      },
    ],
  },
  {
    id: 'elfe',
    name: 'Elfe',
    packId: 'core',
    summary:
      'Criaturas feéricas oriundas de Sa’Al, ligadas às Cortes das Estações ou Sem-Corte, movidas pelo consumo do Belo.',
    ageText: 'Maturidade aos 22 anéis; vivem até 250 anéis.',
    size: 'Médio',
    displacement: 9,
    melancholy: {
      name: 'Capricho Compulsivo',
      quote: '“Existe algo, seja físico, seja um conceito, que você considera o belo acima de tudo e precisa consumi-lo.”',
      description: '1×/cena ganha 1 ponto de catarse ao ceder ao consumo do belo gerando momento dramático ou perigo.',
    },
    traits: [
      {
        id: 'elfe-adaptavel',
        name: 'Adaptável',
        execution: 'passiva',
        descriptors: ['ELFE'],
        summary: 'Escolhe 2 perícias para ser proficiente; rola dado de catarse com vantagem nelas.',
      },
      {
        id: 'elfe-meditacao',
        name: 'Meditação',
        execution: 'passiva',
        descriptors: ['ELFE'],
        summary: 'Precisa de apenas 4 horas de descanso para um Descanso Longo.',
      },
    ],
    heritages: [
      {
        id: 'elfe-verao',
        legacyId: 'elfe',
        name: 'Corte do Verão',
        description: 'Burocratas arcanos: aprende 1 truque mágico e 1 magia de camada superficial.',
        traits: [
          {
            id: 'elfe-verao-proc',
            name: 'Procedimento Arcano',
            execution: 'passiva',
            descriptors: ['ELFE'],
            summary: 'Aprende 1 truque mágico e 1 magia de camada superficial (gasta PE normalmente).',
          },
        ],
      },
      {
        id: 'elfe-outono',
        legacyId: 'elfe',
        name: 'Corte do Outono',
        description: 'Guardiões oceânicos: respira na água, natação 9 m e recebe equipamento de nácar.',
        specialMovements: { natacao: 9 },
        traits: [],
      },
      {
        id: 'elfe-inverno',
        legacyId: 'elfe',
        name: 'Corte do Inverno',
        description: 'Treinamento marcial: escolhe 1 Estilo de Combate e proficiência em 2 armas marciais (ou 1 regional).',
        traits: [],
      },
      {
        id: 'elfe-primavera',
        legacyId: 'elfe',
        name: 'Corte da Primavera',
        description: 'Pele de Casca (+1 em todas as Proteções físicas) e resistência a dano ESPECIAL ambiental.',
        traits: [],
        sheetBonuses: [
          {
            source: { type: 'heritage', id: 'elfe-primavera', label: 'Pele de Casca (Corte da Primavera)' },
            target: { type: 'PhysicalProtections' },
            modifier: { type: 'Fixed', value: 1 },
          },
        ],
      },
      {
        id: 'elfe-sem-corte',
        legacyId: 'elfe',
        name: 'Sem-Corte',
        description: 'Graça Titânica (+1,5 m de deslocamento), 2 Aptidões e proficiência em 1 arma regional ou armaduras leves.',
        displacementBonus: 1.5,
        traits: [],
      },
    ],
    talents: [
      {
        id: 'elfe-deslocamento-titanico',
        name: 'Deslocamento Titânico',
        sourceType: 'legacy',
        sourceId: 'elfe',
        description: '+3 m de deslocamento; sem desvantagem ou concentração por movimento.',
        sheetBonuses: [
          {
            source: { type: 'talent', id: 'elfe-deslocamento-titanico', label: 'Deslocamento Titânico' },
            target: { type: 'Displacement' },
            modifier: { type: 'Fixed', value: 3 },
          },
        ],
      },
      {
        id: 'elfe-parente',
        name: 'Eu Tenho ume Parente',
        sourceType: 'legacy',
        sourceId: 'elfe',
        description: 'Vantagem em testes sociais/desafio/exploração em cidades (usos = proficiência).',
      },
      {
        id: 'elfe-persistencia',
        name: 'Persistência Élfica',
        sourceType: 'legacy',
        sourceId: 'elfe',
        description: 'Em testes com vantagem, +1 PE [ADICIONA]: joga 1 dado de vantagem extra.',
      },
      {
        id: 'elfe-voz-saal',
        name: 'Voz Encantadora de Sa’Al',
        sourceType: 'legacy',
        sourceId: 'elfe',
        description: 'Ação bônus (1 PE): inspira aliado a 9 m para somar dados de catarse ao dano do próximo ataque.',
      },
    ],
  },
  {
    id: 'gnomo',
    name: 'Gnomo',
    packId: 'core',
    summary:
      'Criaturas pequenas ligadas a companheiros Ânima e características animais de predadores e exploradores.',
    ageText: 'Adultos aos 40 anéis.',
    size: 'Pequeno',
    displacement: 7.5,
    melancholy: {
      name: 'Gula Fútil',
      quote: '“Você tem uma compulsão por acumular e esconder algo muito específico.”',
      description: '1×/cena ganha 1 ponto de catarse quando sua compulsão de acumular gerar drama ou perigo.',
    },
    traits: [
      {
        id: 'gnomo-fala-animal',
        name: 'Fala Animal',
        execution: 'passiva',
        descriptors: ['GNOMO'],
        summary: 'Comunica-se com animais e possui um Companheiro Ânima.',
      },
    ],
    heritages: [
      {
        id: 'gnomo-predador',
        legacyId: 'gnomo',
        name: 'Herança Maior: Predador',
        description: 'Instinto caçador: move metade do deslocamento e avança sobre presas.',
        traits: [],
      },
      {
        id: 'gnomo-dentes-afiados',
        legacyId: 'gnomo',
        name: 'Herança Maior: Dentes Afiados',
        description: 'Armas naturais cortantes/perfurantes aprimoradas.',
        traits: [],
      },
      {
        id: 'gnomo-couraca',
        legacyId: 'gnomo',
        name: 'Herança Maior: Couraça',
        description: 'Pele endurecida (+1 de Redução de Dano).',
        traits: [],
        sheetBonuses: [
          {
            source: { type: 'heritage', id: 'gnomo-couraca', label: 'Couraça (Gnomo)' },
            target: { type: 'DamageReduction' },
            modifier: { type: 'Fixed', value: 1 },
          },
        ],
      },
      {
        id: 'gnomo-corredor',
        legacyId: 'gnomo',
        name: 'Herança Menor: Corredor / Explorador',
        description: '+1,5 m de deslocamento e agilidade de fuga/escalada.',
        displacementBonus: 1.5,
        traits: [],
      },
    ],
    talents: [
      { id: 'gnomo-ataque-feroz', name: 'Ataque Feroz', sourceType: 'legacy', sourceId: 'gnomo', description: 'Potencializa ataques naturais e instintos animais.' },
      { id: 'gnomo-canalizacao', name: 'Canalização Animalesca', sourceType: 'legacy', sourceId: 'gnomo', description: 'Canaliza a essência do Ânima em ataques corpo a corpo.' },
      { id: 'gnomo-conexao-anima', name: 'Conexão com o Ânima', sourceType: 'legacy', sourceId: 'gnomo', description: 'Fortalece o vínculo e ações do companheiro Ânima.' },
      { id: 'gnomo-manifestacao', name: 'Manifestação de Herança', sourceType: 'legacy', sourceId: 'gnomo', description: 'Adquire duas heranças menores ou uma herança maior adicional.' },
    ],
  },
  {
    id: 'humani',
    name: 'Humani',
    packId: 'core',
    summary:
      'Versáteis e resilientes, marcados pela Tradição Oral e pela herança de Mortalha (A Morte) ou Maresia (A Maré).',
    ageText: 'Maturidade aos 27 anéis (~18 anos terrestres).',
    size: 'Médio',
    displacement: 9,
    melancholy: {
      name: 'Melancolia Herdada',
      quote: '“O fim é necessário (Mortalha) ou a maré nunca cessa de mudar (Maresia).”',
      description: 'Definida pela Herança (Mortalha ou Maresia). 1×/cena ganha 1 catarse quando trouxer drama ou perigo.',
    },
    traits: [
      {
        id: 'humani-tradicao-oral',
        name: 'Tradição Oral',
        execution: 'passiva',
        descriptors: ['HUMANI'],
        summary: 'Retém vasta quantidade de conhecimentos, histórias e idiomas.',
      },
    ],
    heritages: [
      {
        id: 'humani-mortalha',
        legacyId: 'humani',
        name: 'Mortalha',
        description: 'Ligados à Morte: habilidade A Morte é Minha Companheira (ganha PE temporários quando uma criatura cai).',
        traits: [],
      },
      {
        id: 'humani-maresia',
        legacyId: 'humani',
        name: 'Maresia',
        description: 'Lobo do Mar (Aptidão Navegação) e tatuagens espirituais Maúna Maior.',
        traits: [],
      },
    ],
    talents: [
      { id: 'humani-aguardar-hora', name: 'Aguardar a sua Hora', sourceType: 'legacy', sourceId: 'humani', description: 'Recebe bônus ao atrasar iniciativa ou preparar ações.' },
      { id: 'humani-caminho-andarilho', name: 'Caminho do Andarilho', sourceType: 'legacy', sourceId: 'humani', description: 'Versatilidade em exploração e viagens.' },
      { id: 'humani-encontro-morte', name: 'Encontro com A Morte', sourceType: 'legacy', sourceId: 'humani', description: 'Aprimora A Morte é Minha Companheira.', requirements: [[{ type: 'heritage', heritageId: 'humani-mortalha' }]] },
      { id: 'humani-mauna-tubarao', name: 'Maúna Tubarão', sourceType: 'legacy', sourceId: 'humani', description: 'Espírito protetor dos mares concede ferocidade em combate.', requirements: [[{ type: 'heritage', heritageId: 'humani-maresia' }]] },
      { id: 'humani-transmitir', name: 'Transmitir Conhecimento Adquirido', sourceType: 'legacy', sourceId: 'humani', description: 'Compartilha benefícios de Tradição Oral com aliados.' },
      { id: 'humani-vantagem-derradeira', name: 'Vantagem Derradeira', sourceType: 'legacy', sourceId: 'humani', description: 'Vantagem em ataques contra alvos Machucados.', requirements: [[{ type: 'heritage', heritageId: 'humani-mortalha' }]] },
    ],
  },
  {
    id: 'kishin',
    name: 'Kishin',
    packId: 'core',
    summary:
      'Crias da Fúria e da Ordem: guerreiros intensos de sangue quente capazes de incendiar seus golpes.',
    ageText: 'Adultos aos 30 anéis.',
    size: 'Médio',
    displacement: 9,
    melancholy: {
      name: 'Fúria Latente',
      quote: '“Você é cria da Fúria — uma bomba-relógio pronta para explodir quando a ordem se rompe.”',
      description: '1×/cena ganha 1 ponto de catarse ao ceder à fúria ou rigidez da ordem gerando perigo/drama.',
    },
    traits: [
      {
        id: 'kishin-colera-ardente',
        name: 'Cólera Ardente',
        execution: 'passiva',
        descriptors: ['KISHIN', 'ÍGNEO'],
        summary: 'Seus ataques podem receber modificação para causar +1d6 dano ÍGNEO (escala no 5º nível).',
      },
      {
        id: 'kishin-arma-ordem',
        name: 'Arma d’A Ordem',
        execution: 'passiva',
        descriptors: ['KISHIN'],
        summary: 'Segue os preceitos disciplinares da Ordem com armas.',
      },
    ],
    heritages: [
      {
        id: 'kishin-cinzas',
        legacyId: 'kishin',
        name: 'Herança das Cinzas',
        description: 'Resistir ao Não-Vivo e reação Cinzas Restauradoras (cura 2d6 PV em alcance 6 m).',
        traits: [],
      },
      {
        id: 'kishin-magiprotetor',
        legacyId: 'kishin',
        name: 'Magiprotetor',
        description: 'Ignora penalidade de armadura em conjuração e possui Marcar para Proteger (Provocado + Marcado).',
        traits: [],
      },
      {
        id: 'kishin-arcano',
        legacyId: 'kishin',
        name: 'Erudito de Tatsumari',
        description: 'Proficiência em Arcanismo e truque com Marca Arcana Pessoal.',
        traits: [],
        sheetActions: [{ type: 'grantSkill', skillId: 'arcanismo', originPhase: true }],
      },
      {
        id: 'kishin-lideranca',
        legacyId: 'kishin',
        name: 'Liderança Alada',
        description: 'Renegociar e habilidade de inspirar aliados em 9 m.',
        traits: [],
      },
    ],
    talents: [
      { id: 'kishin-forca-impactante', name: 'Força Impactante', sourceType: 'legacy', sourceId: 'kishin', description: 'Imponência física amplia empurrões e dano.' },
      { id: 'kishin-palavras-ordem', name: 'Palavras de Ordem', sourceType: 'legacy', sourceId: 'kishin', description: 'Comandos autoritários fortalecem aliados ou intimidam inimigos.' },
      { id: 'kishin-pressionar', name: 'Pressionar Vantagem', sourceType: 'legacy', sourceId: 'kishin', description: 'Aproveita aberturas para ataques extras ou bônus.' },
      { id: 'kishin-voz-expansao', name: 'Voz em Expansão', sourceType: 'legacy', sourceId: 'kishin', description: 'Aumenta alcance de habilidades de voz e liderança.' },
      { id: 'kishin-segredos', name: 'Segredos Guardados', sourceType: 'legacy', sourceId: 'kishin', description: 'Protege segredos e fortalece Proteções mentais.' },
    ],
  },
  {
    id: 'sanguir',
    name: 'Sanguir',
    packId: 'core',
    summary:
      'Aqueles que vieram de Além-mar, portadores do Vitae e da compulsão de só entrar onde são convidados.',
    ageText: 'Adultos aos 30 anéis.',
    size: 'Médio',
    displacement: 9,
    melancholy: {
      name: 'Convite Necessário',
      quote: '“Você precisa ser convidado para entrar em qualquer espaço particular.”',
      description: '1×/cena ganha 1 ponto de catarse quando a necessidade de convite criar tensão dramática ou perigo.',
    },
    traits: [
      {
        id: 'sanguir-sangue-maldito',
        name: 'Sangue Maldito',
        execution: 'passiva',
        descriptors: ['SANGUIR'],
        summary: 'Manipula seu sangue impregnado de Vitae para efeitos sobrenaturais.',
      },
    ],
    heritages: [
      {
        id: 'sanguir-alquimista-vitae',
        legacyId: 'sanguir',
        name: 'Alquimia de Vitae',
        description: 'Habilidade Modificar com Sangue (concede descritor extra a uma arma por uma cena).',
        traits: [],
      },
      {
        id: 'sanguir-superpredador',
        legacyId: 'sanguir',
        name: 'Superpredador',
        description: 'Predador Calejado e Finalizar a Caçada (vantagem em testes enquanto Machucado).',
        traits: [],
      },
    ],
    talents: [
      { id: 'sanguir-forca-vontade', name: 'Força de Vontade', sourceType: 'legacy', sourceId: 'sanguir', description: 'Resiste melhor a efeitos mentais (+1 Proteções mentais).' },
      { id: 'sanguir-inventividade', name: 'Inventividade Acelerada', sourceType: 'legacy', sourceId: 'sanguir', description: 'Adaptação rápida e uso criativo de Vitae.' },
      { id: 'sanguir-presas', name: 'Presas de Warpinier', sourceType: 'legacy', sourceId: 'sanguir', description: 'Mordida causa +1d6 PERFURANTE e drena energia.' },
      { id: 'sanguir-vitae-arma', name: 'Vitae em Arma', sourceType: 'legacy', sourceId: 'sanguir', description: 'Imbui sangue na arma para ignorar Redução de Dano.' },
    ],
  },
  {
    id: 'tatsunoko',
    name: 'Tatsunoko',
    packId: 'core',
    summary:
      'Pequenos descendentes dracônicos fadados ao esquecimento, mestres em infiltração e trabalho em equipe.',
    ageText: 'Adultos aos 8 anéis.',
    size: 'Pequeno',
    displacement: 7.5,
    melancholy: {
      name: 'Fadado ao Esquecimento',
      quote: '“Não importa o tamanho de suas ações e feitos, seu nome estará fadado ao esquecimento.”',
      description: '1×/cena ganha 1 ponto de catarse quando ser esquecido gerar consequências dramáticas ou perigo.',
    },
    traits: [
      {
        id: 'tatsunoko-esquecimento',
        name: 'Esquecimento Momentâneo',
        execution: 'passiva',
        descriptors: ['TATSUNOKO'],
        summary: 'Facilidade para passar despercebido e apagar rastros.',
      },
    ],
    heritages: [
      {
        id: 'tatsunoko-elemental',
        legacyId: 'tatsunoko',
        name: 'Servo Elemental',
        description: 'Resistência a um elemento dracônico e Mini Guerreiro Dracônico.',
        traits: [],
      },
      {
        id: 'tatsunoko-metalico',
        legacyId: 'tatsunoko',
        name: 'Escudo e Escamas (Metálico)',
        description: 'Proficiência com escudos e Mini Guardião Dracônico ([AMPLIAR 15+]).',
        traits: [],
        sheetActions: [{ type: 'grantProficiency', proficiency: 'Escudos' }],
      },
      {
        id: 'tatsunoko-kobo',
        legacyId: 'tatsunoko',
        name: 'Juiz da Kobo',
        description: 'Agir para Não Reagir e vantagem em testes para arbitrar e julgar.',
        traits: [],
      },
    ],
    talents: [
      { id: 'tatsunoko-criado-matar', name: 'Criado para Matar', sourceType: 'legacy', sourceId: 'tatsunoko', description: 'Bônus de dano em alvos vulneráveis ou flanqueados.' },
      { id: 'tatsunoko-infiltrador', name: 'Infiltrador', sourceType: 'legacy', sourceId: 'tatsunoko', description: 'Aprimora Furtividade e invasões furtivas.' },
      { id: 'tatsunoko-forca-numeros', name: 'Força nos Números', sourceType: 'legacy', sourceId: 'tatsunoko', description: 'Bônus quando luta adjacente a aliados.' },
      { id: 'tatsunoko-quebra-laminas', name: 'Quebra-Lâminas', sourceType: 'legacy', sourceId: 'tatsunoko', description: 'Técnicas defensivas e de desarme contra armas.' },
    ],
  },
  {
    id: 'tora',
    name: 'Tôra',
    packId: 'core',
    summary:
      'Criaturas robustas abraçadas pela Terra: inabaláveis, teimosas e conscientes de que tudo vira pó.',
    ageText: 'Maioridade aos 22 anéis.',
    size: 'Médio',
    displacement: 7.5,
    melancholy: {
      name: 'Tudo Se Tornará Pó',
      quote: '“Tudo que você cultiva, constrói e se orgulha se tornará pó.”',
      description: '1×/cena ganha 1 ponto de catarse quando o peso da impermanência causar momento dramático ou perigo.',
    },
    traits: [
      {
        id: 'tora-resiliencia',
        name: 'Resiliência da Mãe Terra',
        execution: 'passiva',
        descriptors: ['TÔRA'],
        summary: 'Firmeza física excepcional contra empurrões, quedas e exaustão.',
      },
    ],
    heritages: [
      {
        id: 'tora-noatorenho',
        legacyId: 'tora',
        name: 'Noatorenho',
        description: 'Caminho das Pedras (proficiência) e Cabeça Dura (rerrola falha em teste 1×/descanso).',
        traits: [],
      },
      {
        id: 'tora-ruina',
        legacyId: 'tora',
        name: 'Toque da Ruína',
        description: 'Resiliência aumentada e Lamber as Feridas (recuperação aprimorada em descansos).',
        traits: [],
      },
    ],
    talents: [
      { id: 'tora-resistencia-terra', name: 'A Resistência da Terra (Matéria sobre Mente)', sourceType: 'legacy', sourceId: 'tora', description: 'Reação: redireciona um ataque mental contra sua Proteção física.' },
      { id: 'tora-mudando-ares', name: 'Mudando de Ares', sourceType: 'legacy', sourceId: 'tora', description: '+1,5 m de deslocamento e adaptação a terrenos.', sheetBonuses: [{ source: { type: 'talent', id: 'tora-mudando-ares', label: 'Mudando de Ares' }, target: { type: 'Displacement' }, modifier: { type: 'Fixed', value: 1.5 } }] },
      { id: 'tora-abraco-terra', name: 'Abraço da Mãe Terra', sourceType: 'legacy', sourceId: 'tora', description: 'Fortalece PV ou Redução de Dano em contato com o solo.' },
      { id: 'tora-conexao-po', name: 'Conexão com o Pó', sourceType: 'legacy', sourceId: 'tora', description: 'Habilidade de drenar/erodir objetos e armaduras.' },
    ],
  },
  {
    id: 'urodelo',
    name: 'Urodelo',
    packId: 'core',
    summary:
      'Salamandras pequenas de vida breve e coração elemental, devotadas a proteger algo ou alguém e pioneiras das armas de fogo.',
    ageText: 'Maioridade aos 3 anéis (vida breve).',
    size: 'Pequeno',
    displacement: 9,
    melancholy: {
      name: 'Devoção Protetora',
      quote: '“Você dedica sua breve vida a proteger algo ou alguém.”',
      description: '1×/cena ganha 1 ponto de catarse quando arriscar sua vida breve por quem protege.',
    },
    traits: [
      {
        id: 'urodelo-regeneracao',
        name: 'Regeneração da Salamandra',
        execution: 'reacao',
        epCost: 1,
        descriptors: ['URODELO', 'CURA'],
        summary: 'Reação ao ficar Machucado: joga d6s iguais ao bônus de proficiência para curar PV (1×/descanso).',
      },
    ],
    heritages: [
      {
        id: 'urodelo-acido',
        legacyId: 'urodelo',
        name: 'Coração Ácido',
        description: 'Resistência a dano ÁCIDO; após Regenerar Ferimentos, próximo ataque ignora RD.',
        traits: [],
        sheetBonuses: [{ source: { type: 'heritage', id: 'urodelo-acido', label: 'Coração Ácido' }, target: { type: 'DamageResistance', damageType: 'Ácido' }, modifier: { type: 'Fixed', value: 1 } }],
      },
      {
        id: 'urodelo-eletrico',
        legacyId: 'urodelo',
        name: 'Coração Elétrico',
        description: 'Resistência a dano ELÉTRICO; após Regenerar Ferimentos, próximo ataque causa dano elétrico extra.',
        traits: [],
        sheetBonuses: [{ source: { type: 'heritage', id: 'urodelo-eletrico', label: 'Coração Elétrico' }, target: { type: 'DamageResistance', damageType: 'Elétrico' }, modifier: { type: 'Fixed', value: 1 } }],
      },
      {
        id: 'urodelo-gelido',
        legacyId: 'urodelo',
        name: 'Coração Gélido',
        description: 'Resistência a dano GÉLIDO; após Regenerar Ferimentos, próximo ataque reduz deslocamento do alvo.',
        traits: [],
        sheetBonuses: [{ source: { type: 'heritage', id: 'urodelo-gelido', label: 'Coração Gélido' }, target: { type: 'DamageResistance', damageType: 'Gélido' }, modifier: { type: 'Fixed', value: 1 } }],
      },
      {
        id: 'urodelo-igneo',
        legacyId: 'urodelo',
        name: 'Coração Ígneo',
        description: 'Resistência a dano ÍGNEO; após Regenerar Ferimentos, próximo ataque deixa o alvo Em Chamas.',
        traits: [],
        sheetBonuses: [{ source: { type: 'heritage', id: 'urodelo-igneo', label: 'Coração Ígneo' }, target: { type: 'DamageResistance', damageType: 'Ígneo' }, modifier: { type: 'Fixed', value: 1 } }],
      },
    ],
    talents: [
      { id: 'urodelo-elemento-aprimorado', name: 'Elemento Aprimorado', sourceType: 'legacy', sourceId: 'urodelo', description: 'Torna-se imune ao elemento da sua herança.' },
      { id: 'urodelo-familiaridade-alquimica', name: 'Familiaridade Alquímica', sourceType: 'legacy', sourceId: 'urodelo', description: 'Proficiência com armas de fogo; muda tipo de dano para seu elemento.', sheetActions: [{ type: 'grantProficiency', proficiency: 'Armas de Fogo' }] },
      { id: 'urodelo-patinhas', name: 'Patinhas Grudentas', sourceType: 'legacy', sourceId: 'urodelo', description: 'Ignora terreno difícil e escala superfícies com facilidade.' },
      { id: 'urodelo-regeneracao-acelerada', name: 'Regeneração Acelerada', sourceType: 'legacy', sourceId: 'urodelo', description: 'Aumenta os dados curados por Regenerar Ferimentos.' },
    ],
  },
  {
    id: 'walshie',
    name: 'Walshie',
    packId: 'core',
    summary:
      'Pequenos sortudos (ou azarados) criadores de alpacas, famosos por sua ousadia e pela incapacidade de abrir portas por dentro.',
    ageText: 'Adultos aos 16 anéis.',
    size: 'Pequeno',
    displacement: 7.5,
    melancholy: {
      name: 'Claustrofobia de Portas',
      quote: '“Você não consegue abrir portas pelo lado de dentro — e a sorte sempre testa seus limites.”',
      description: '1×/cena ganha 1 ponto de catarse quando essa melancolia gerar momento dramático ou perigo.',
    },
    traits: [
      {
        id: 'walshie-sortudo',
        name: 'Acredite, é Minha Sorte! / Sortudo (ou Azarado)',
        execution: 'reacao',
        epCost: 1,
        descriptors: ['WALSHIE'],
        summary: 'Pode gastar 1 PE para influenciar resultados de dados pela sorte.',
      },
    ],
    heritages: [
      {
        id: 'walshie-alpavaleiro',
        legacyId: 'walshie',
        name: 'Alpavaleiro',
        description: 'Conexão com alpacas (recebe Estilo de Combate Montado e Cuspir como uma Alpaca: 1d6 ÁCIDO + Desorientado).',
        traits: [],
      },
      {
        id: 'walshie-intrepido',
        legacyId: 'walshie',
        name: 'Intrépido',
        description: 'Herança exploradora e Destruidor de Joelhos (bônus contra criaturas maiores).',
        traits: [],
      },
    ],
    talents: [
      { id: 'walshie-guarda-rebanho', name: 'Guarda do Rebanho', sourceType: 'legacy', sourceId: 'walshie', description: 'Protege aliados e montarias em combate.' },
      { id: 'walshie-habitos', name: 'Hábitos Alpaquenses', sourceType: 'legacy', sourceId: 'walshie', description: 'Resiliência de montanha e benefícios de viagem.' },
      { id: 'walshie-sorte-atrevidos', name: 'Sorte Favorece os Atrevidos', sourceType: 'legacy', sourceId: 'walshie', description: 'Bônus ao realizar ações arriscadas com dados de catarse.' },
      { id: 'walshie-terrenos', name: 'Terrenos (Des)Conhecidos', sourceType: 'legacy', sourceId: 'walshie', description: 'Adaptação instantânea ao chegar em novo ambiente.' },
    ],
  },
] as const;

export const CORE_LEGACIES: readonly LegacyDefinition[] = RAW_CORE_LEGACIES.map(
  (legacy) => ({
    ...legacy,
    referenceArt: LEGACY_REFERENCE_ART[legacy.id],
  })
);
