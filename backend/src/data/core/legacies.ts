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
        specialMovements: { escalada: 9 },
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
        description:
          'Ação (1 PE, enquanto inflado): usa Esfera Anuri da Destruição — sem ataques de oportunidade e pode realizar um ataque corpo a corpo ao passar por inimigos.',
        requirements: [[{ type: 'heritage', heritageId: 'anuro-bufonin' }]],
        ability: {
          id: 'anuro-bolota-devastadora',
          name: 'Esfera Anuri da Destruição',
          execution: 'acao',
          epCost: 1,
          descriptors: ['ANURO'],
          duration: 'Até o fim do turno',
          summary:
            'Enquanto inflado, seu movimento não provoca ataques de oportunidade e você pode realizar um ataque corpo a corpo ao passar por inimigos.',
        },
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
        description: '+3 m de deslocamento (terrestre, natação e escalada); próximo ataque (arma ou magia) durante deslocamento especial causa +1d8 de dano.',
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
        description:
          'Ação Livre (+2 PE nas ações de Língua Versátil, 1×/turno): saca e realiza um ataque secundário com uma arma LEVE que não esteja equipada.',
        ability: {
          id: 'anuro-linguada-mortal',
          name: 'Linguada Mortal',
          execution: 'acao_livre',
          epCost: 2,
          descriptors: ['ANURO', 'ATAQUE'],
          duration: 'Instantânea',
          summary:
            'Ao usar uma ação de Língua Versátil (1×/turno), gasta +2 PE para realizar um ataque secundário com uma arma LEVE não equipada da sua mochila.',
        },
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
        descriptors: ['DRACO', 'LEVE'],
        summary:
          'Armas naturais LEVES (1d6; Garras Cortante, Presas Perfurante ou Cauda Contundente). Sempre proficiente; usa FOR ou DES à escolha e recebe Ataque Poderoso.',
      },
    ],
    heritages: [
      {
        id: 'draco-azuis',
        legacyId: 'draco',
        name: 'Escamas Azuis (Fofuxa)',
        description:
          'Resistência a ELÉTRICO, aprende 1 truque mágico (Arcanum de Fofuxa) e libera modificação Sangue Elétrico (+1 PE) em Sopro Dracônico.',
        traits: [
          {
            id: 'draco-azuis-sangue-eletrico',
            name: 'Sangue Elétrico',
            execution: 'passiva',
            descriptors: ['DRACO'],
            summary:
              'Resistência a dano ELÉTRICO. Libera a modificação +1 PE em Sopro Dracônico (1×/uso): +1d6 de dano ELÉTRICO (3d6 total) e pode movimentar uma criatura afetada para outro ponto dentro do alcance da habilidade.',
          },
          {
            id: 'draco-azuis-arcanum-fofuxa',
            name: 'Arcanum de Fofuxa',
            execution: 'passiva',
            descriptors: ['DRACO'],
            summary:
              'Você tem o sangue mágico como o da Dragonesa Azul Fofuxa. Escolha e aprenda um truque mágico.',
          },
        ],
        trickChoices: {
          label: 'Arcanum de Fofuxa — Truque Mágico',
          pick: 1,
        },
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
        description:
          'Resistência a NECRÓTICO e ESPECIAL; não precisa respirar, beber ou comer; modificação Sangue Necrótico (+1 PE) em Sopro Dracônico.',
        traits: [
          {
            id: 'draco-pretas-sangue-necrotico',
            name: 'Sangue Necrótico',
            execution: 'passiva',
            descriptors: ['DRACO'],
            summary:
              'Resistência a dano NECRÓTICO. Libera a modificação +1 PE em Sopro Dracônico (1×/uso): Acerto causa +1d6 de dano NECRÓTICO (3d6 total) e deixa uma criatura alvo Envenenada até o começo do seu próximo turno.',
          },
          {
            id: 'draco-pretas-arcanum-brunhil',
            name: 'Arcanum de Brunhil',
            execution: 'passiva',
            descriptors: ['DRACO'],
            summary:
              'Você não precisa respirar, beber água ou comer. Além disso, possui resistência contra dano do tipo ESPECIAL.',
          },
        ],
        sheetBonuses: [
          {
            source: { type: 'heritage', id: 'draco-pretas', label: 'Sangue Necrótico (Draco)' },
            target: { type: 'DamageResistance', damageType: 'Necrótico' },
            modifier: { type: 'Fixed', value: 1 },
          },
          {
            source: { type: 'heritage', id: 'draco-pretas', label: 'Arcanum de Brunhil (Draco)' },
            target: { type: 'DamageResistance', damageType: 'Especial' },
            modifier: { type: 'Fixed', value: 1 },
          },
        ],
      },
      {
        id: 'draco-brancas',
        legacyId: 'draco',
        name: 'Escamas Brancas (Khulan)',
        description:
          'Resistência a GÉLIDO, proficiência em 2 perícias do Arcanum de Khulan e modificação Sangue Frio (+1 PE) em Sopro Dracônico.',
        traits: [
          {
            id: 'draco-brancas-sangue-frio',
            name: 'Sangue Frio',
            execution: 'passiva',
            descriptors: ['DRACO'],
            summary:
              'Resistência a dano GÉLIDO. Libera a modificação +1 PE em Sopro Dracônico (1×/uso): Acerto causa +1d6 de dano GÉLIDO (3d6 total) e deixa uma criatura alvo Desprotegida (DES) contra o próximo ATAQUE.',
          },
          {
            id: 'draco-brancas-arcanum-khulan',
            name: 'Arcanum de Khulan',
            execution: 'passiva',
            descriptors: ['DRACO'],
            summary:
              'Escolha duas perícias dentre Arcanismo, Cultura, Doutrinas e Diplomacia. Você recebe proficiência nessas duas perícias.',
          },
        ],
        skillChoices: {
          label: 'Arcanum de Khulan — Perícias',
          pick: 2,
          from: ['arcanismo', 'cultura', 'doutrinas', 'diplomacia'],
        },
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
        description:
          'Resistência a ÁCIDO, ignora terreno difícil (Arcanum de Dom Guilherme) e modificação Sangue Ácido (+1 PE) em Sopro Dracônico.',
        traits: [
          {
            id: 'draco-verdes-sangue-acido',
            name: 'Sangue Ácido',
            execution: 'passiva',
            descriptors: ['DRACO'],
            summary:
              'Resistência a dano ÁCIDO. Libera a modificação +1 PE em Sopro Dracônico (1×/uso): Acerto causa +1d6 de dano ÁCIDO (3d6 total) e deixa uma criatura alvo Desprotegida (CON) até o começo do seu próximo turno.',
          },
          {
            id: 'draco-verdes-arcanum-dom-guilherme',
            name: 'Arcanum de Dom Guilherme',
            execution: 'passiva',
            descriptors: ['DRACO'],
            summary: 'Você ignora terreno difícil.',
          },
        ],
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
        description:
          'Resistência a ÍGNEO, proficiência em 2 armas marciais (ou 1 arma regional se já proficiente em marciais) e modificação Sangue Ígneo (+1 PE) em Sopro Dracônico.',
        traits: [
          {
            id: 'draco-vermelhas-sangue-igneo',
            name: 'Sangue Ígneo',
            execution: 'passiva',
            descriptors: ['DRACO'],
            summary:
              'Resistência a dano ÍGNEO. Libera a modificação +1 PE em Sopro Dracônico (1×/uso): Acerto causa +1d6 de dano ÍGNEO (3d6 total) e deixa uma criatura alvo Em Chamas.',
          },
          {
            id: 'draco-vermelhas-arcanum-talyiesin',
            name: 'Arcanum de Talyiesin',
            execution: 'passiva',
            descriptors: ['DRACO'],
            summary:
              'Você recebe proficiência em duas armas marciais à sua escolha. Se já for proficiente com armas marciais, recebe proficiência em uma arma regional em vez disso.',
          },
        ],
        weaponProficiencyChoices: {
          label: 'Arcanum de Talyiesin — Proficiência em Armas',
          category: 'arma_marcial',
          pick: 2,
          fallbackIfProficientInCategory: {
            proficiencyLabel: 'Armas Marciais',
            category: 'arma_regional',
            pick: 1,
          },
        },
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
        description:
          'Escamas dracônicas são conhecidas por sua alta resistência. Você recebe +2 de redução de dano e resistência a dano ENERGÉTICO.',
        sheetBonuses: [
          {
            source: { type: 'talent', id: 'draco-escamas-protetoras', label: 'Escamas Protetoras' },
            target: { type: 'DamageReduction' },
            modifier: { type: 'Fixed', value: 2 },
          },
          {
            source: { type: 'talent', id: 'draco-escamas-protetoras', label: 'Escamas Protetoras' },
            target: { type: 'DamageResistance', damageType: 'Energético' },
            modifier: { type: 'Fixed', value: 1 },
          },
        ],
      },
      {
        id: 'draco-frenesi',
        name: 'Frenesi Dracônico',
        sourceType: 'legacy',
        sourceId: 'draco',
        description:
          'Ação Livre (+2 PE [ADICIONA] em ataques com o descritor ARMA): depois do ataque, realiza um Ataque Corpo a Corpo com suas Armas Dracônicas como ação livre causando dano do tipo da sua herança.',
        ability: {
          id: 'draco-frenesi',
          name: 'Frenesi Dracônico',
          execution: 'acao_livre',
          epCost: 2,
          descriptors: ['DRACO', 'ATAQUE'],
          duration: 'Instantânea',
          summary:
            'Seus ATAQUES com o descritor ARMA recebem +2 PE [ADICIONA]: depois do seu ataque, realiza um Ataque Corpo a Corpo com suas Armas Dracônicas como ação livre causando dano do tipo da sua herança.',
        },
      },
      {
        id: 'draco-presenca',
        name: 'Presença Dracônica',
        sourceType: 'legacy',
        sourceId: 'draco',
        description:
          'A energia vital de um Dragão corre em suas veias e você aprendeu a manifestar isso para aterrorizar seus inimigos. Você pode usar a habilidade “Impor Presença Dracônica”.',
        ability: {
          id: 'draco-presenca',
          name: 'Impor Presença Dracônica',
          execution: 'reacao',
          epCost: 1,
          descriptors: ['DRACO', 'ATAQUE', 'MÁGICO', 'MEDO'],
          range: '9 m (6 q)',
          target: 'criaturas à sua escolha',
          duration: 'Instantânea',
          trigger: 'você joga iniciativa',
          attack: 'mágico vs CAR',
          hit: 'o alvo fica Amedrontado até o final do seu primeiro turno.',
          special: 'você é considerado proficiente nesse ataque.',
          summary:
            'Reação (1 PE, gatilho: você joga iniciativa) · Alcance 9 m (6 q) · Alvo: criaturas à sua escolha · Ataque: mágico vs CAR (proficiente). Acerto: o alvo fica Amedrontado até o final do seu primeiro turno.',
        },
      },
      {
        id: 'draco-sopro-aprimorado',
        name: 'Sopro Dracônico Aprimorado',
        sourceType: 'legacy',
        sourceId: 'draco',
        description:
          'O dado de dano de Sopro Dracônico muda para d8. Além disso, recebe as modificações +0 PE [MUDA]: Alcance 9 m (6 q) / Esfera de 3 m (2 q) de raio, ou Linha de 9 m (6 q) de comprimento.',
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
    skillChoices: {
      label: 'Adaptável (Elfe) — 2 Perícias',
      pick: 2,
    },
    heritages: [
      {
        id: 'elfe-verao',
        legacyId: 'elfe',
        name: 'Corte do Verão',
        description:
          'Procedimento Arcano: aprende 1 truque mágico e 1 magia de camada superficial (sem penalidade arcana de armadura/escudo).',
        traits: [
          {
            id: 'elfe-verao-proc',
            name: 'Procedimento Arcano',
            execution: 'passiva',
            descriptors: ['ELFE'],
            summary:
              'Você aprende um truque mágico à sua escolha. Além disso, aprende e pode conjurar uma magia de camada superficial (gastando PE normalmente; sem penalidade de armaduras ou escudos por ser magia do legado).',
          },
        ],
        trickChoices: {
          label: 'Procedimento Arcano — Truque Mágico',
          pick: 1,
        },
        spellChoices: {
          label: 'Procedimento Arcano — Magia Superficial',
          layer: 'superficial',
          pick: 1,
        },
      },
      {
        id: 'elfe-outono',
        legacyId: 'elfe',
        name: 'Corte do Outono',
        description:
          'Conexão Marítima (respira na água, natação 9 m, sem desvantagem subaquática) e Presente Oceânico (equipamento de nácar).',
        specialMovements: { natacao: 9 },
        traits: [
          {
            id: 'elfe-outono-conexao-maritima',
            name: 'Conexão Marítima',
            execution: 'passiva',
            descriptors: ['ELFE'],
            summary:
              'Você pode respirar na terra e na água. Além disso, tem deslocamento de natação de 9 m (6 q) e não recebe desvantagem para atacar debaixo da água.',
          },
          {
            id: 'elfe-outono-presente-oceanico',
            name: 'Presente Oceânico',
            execution: 'passiva',
            descriptors: ['ELFE'],
            summary:
              'Recebe 1 arma simples de nácar (ou 1 arma marcial, se proficiente em armas marciais). No 5º nível recebe 1 armadura adicional de nácar; no 9º nível recebe 1 arma adicional qualquer de nácar. Ao iniciar um Arco de Aventura, pode trocar esses equipamentos gratuitamente por outros da mesma categoria. (Nácar: armas causam dano como MÁGICAS; armaduras e escudos não impõem penalidade arcana.)',
          },
        ],
      },
      {
        id: 'elfe-inverno',
        legacyId: 'elfe',
        name: 'Corte do Inverno',
        description:
          'Estilo Marcial: aprende 1 Estilo de Combate do Combatente (acumula com o da classe) e proficiência em 2 armas marciais (ou 1 arma regional se já proficiente em marciais).',
        traits: [
          {
            id: 'elfe-inverno-estilo-marcial',
            name: 'Estilo Marcial',
            execution: 'passiva',
            descriptors: ['ELFE'],
            summary:
              'Escolha um Estilo de Combate da classe Combatente. Você aprende aquele estilo (se for Combatente, acumula dois estilos diferentes). Além disso, recebe proficiência em duas armas marciais à sua escolha (ou em uma arma regional se já for proficiente com armas marciais).',
          },
        ],
        fightingStyleChoice: {
          label: 'Estilo Marcial — Estilo de Combate',
        },
        weaponProficiencyChoices: {
          label: 'Estilo Marcial — Proficiência em Armas',
          category: 'arma_marcial',
          pick: 2,
          fallbackIfProficientInCategory: {
            proficiencyLabel: 'Armas Marciais',
            category: 'arma_regional',
            pick: 1,
          },
        },
      },
      {
        id: 'elfe-primavera',
        legacyId: 'elfe',
        name: 'Corte da Primavera',
        description:
          'Pele de Casca (+1 nas Proteções físicas) e Conexão com o Ambiente (resistência a dano ESPECIAL relativo ao ambiente).',
        traits: [
          {
            id: 'elfe-primavera-pele-de-casca',
            name: 'Pele de Casca',
            execution: 'passiva',
            descriptors: ['ELFE'],
            summary:
              'Você se conecta com uma das árvores ancestrais de Sarfo e sua pele fica dura como casca de árvore. Você recebe +1 nas suas Proteções físicas.',
          },
          {
            id: 'elfe-primavera-conexao-ambiente',
            name: 'Conexão com o Ambiente',
            execution: 'passiva',
            descriptors: ['ELFE'],
            summary:
              'Você sabe resistir aos percalços do caminho. Você tem resistência a dano do tipo ESPECIAL (relativo ao ambiente).',
          },
        ],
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
        description:
          'Graça Titânica (+1,5 m de deslocamento e vantagem em testes para manter o equilíbrio) e Treinamento do Povo Comum (2 Aptidões + proficiência em 1 arma regional ou armaduras leves).',
        displacementBonus: 1.5,
        traits: [
          {
            id: 'elfe-sem-corte-graca-titanica',
            name: 'Graça Titânica',
            execution: 'passiva',
            descriptors: ['ELFE'],
            summary:
              'Seu deslocamento é aumentado em +1,5 m (1 q). Além disso, você tem vantagem em testes para manter o equilíbrio.',
          },
          {
            id: 'elfe-sem-corte-treinamento',
            name: 'Treinamento do Povo Comum',
            execution: 'passiva',
            descriptors: ['ELFE'],
            summary:
              'Escolha duas Aptidões e torne-se proficiente nelas. Além disso, você pode ser proficiente em uma arma regional ou em armaduras leves (à sua escolha).',
          },
        ],
        aptitudeChoices: {
          label: 'Treinamento do Povo Comum — Aptidões',
          pick: 2,
        },
        proficiencyChoice: {
          label: 'Treinamento do Povo Comum — Proficiência',
          fixedOption: {
            id: 'armaduras-leves',
            label: 'Armaduras Leves',
            proficiency: 'Armaduras Leves',
          },
          weaponOption: {
            label: '1 Arma Regional',
            category: 'arma_regional',
            pick: 1,
          },
        },
      },
    ],
    talents: [
      {
        id: 'elfe-deslocamento-titanico',
        name: 'Deslocamento Titânico',
        sourceType: 'legacy',
        sourceId: 'elfe',
        description:
          'Você aumenta o seu deslocamento em +3 m (2 q). Além disso, você não tem desvantagem em ATAQUES em decorrência de movimento e não precisa realizar testes de concentração para manter magias nessas situações.',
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
        description:
          'Sempre há ume parente pronte para te ajudar quando você chega em uma cidade. Durante cenas de interação social, desafio ou exploração, você pode escolher ter vantagem em testes graças a essa pessoa famosa. A quantidade de testes que recebem vantagem é igual ao seu bônus de proficiência.',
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
