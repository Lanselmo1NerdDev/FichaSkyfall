import type { BackgroundDefinition } from '@/types';

export const CORE_BACKGROUNDS: readonly BackgroundDefinition[] = [
  {
    id: 'agente-de-organizacao',
    name: 'Agente de Organização',
    packId: 'core',
    summary: 'Ex-agente de um grupo político ou bélico poderoso que agora busca você de volta.',
    skillChoices: { pick: 1, options: ['apresentacao', 'intimidacao'] },
    languagesFixed: ['Comum'],
    languagesPick: 1,
    initialEquipmentText:
      'Item de até T$ 30 com símbolo da organização, contato influente local e T$ 3d6+10.',
    initialCurrencyDice: '3d6+10',
    recommendedEquipment: [
      {
        name: 'Item com Símbolo da Organização',
        category: 'item_geral',
        volume: 1,
        descriptors: ['ANTECEDENTE'],
        description: 'Item de até T$ 30 com o símbolo da organização (Agente de Organização).',
      },
    ],
    definingEvent:
      'Sempre que sua posição nessa organização trouxer riscos ou quando conseguir ocultar sua identidade, receba 1 ponto de catarse.',
    feature: {
      id: 'bg-mascaras',
      name: 'Máscaras / Esconder-se na Multidão',
      execution: 'acao',
      epCost: 1,
      descriptors: ['AGENTE DE ORGANIZAÇÃO'],
      range: 'Pessoal',
      target: 'Você',
      duration: 'Até o fim do próximo turno',
      summary:
        'Testes contra você para descobrir identidade/intenções têm desvantagem. Ação (1 PE): fica Invisível enquanto estiver em multidão.',
    },
  },
  {
    id: 'agouro',
    name: 'Agouro',
    packId: 'core',
    summary: 'Sobrevivente de um ritual macabro que deixou sigilos terríveis marcados em seu corpo.',
    skillChoices: { pick: 1, options: ['arcanismo', 'doutrinas'] },
    languagesFixed: ['Comum'],
    languagesPick: 1,
    initialEquipmentText:
      'Materiais ritualísticos (componentes de magias de CONTROLE), 1 poção de cura e T$ 3d6+10.',
    initialCurrencyDice: '3d6+10',
    recommendedEquipment: [
      {
        name: 'Materiais Ritualísticos (Controle)',
        category: 'item_geral',
        volume: 1,
        descriptors: ['ANTECEDENTE', 'MÁGICO'],
        description: 'Componentes materiais para magias de CONTROLE (Agouro).',
      },
      { catalogId: 'pocao-cura' },
    ],
    definingEvent:
      'Sempre que relacionarem você ao culto/entidade gerando problemas ou descobrir algo novo sobre suas marcas, receba 1 ponto de catarse.',
    feature: {
      id: 'bg-marcas-terriveis',
      name: 'Sobrevivente / Marcas Terríveis',
      execution: 'reacao',
      epCost: 1,
      descriptors: ['AGOURO'],
      range: 'Pessoal',
      target: 'Você',
      duration: 'Instantânea',
      trigger: 'Alvo de habilidade/magia NECRÓTICO ou ataque contra SAB',
      summary: 'Reação (1 PE): recebe resistência contra o ATAQUE disparador.',
    },
  },
  {
    id: 'aristocrata',
    name: 'Aristocrata',
    packId: 'core',
    summary: 'Descendente da alta sociedade de Opath, educado nos costumes e jogos políticos da nobreza.',
    skillChoices: { pick: 1, options: ['cultura', 'diplomacia'] },
    languagesFixed: ['Comum'],
    languagesPick: 3,
    initialEquipmentText:
      'Carta oficial de linhagem, roupas finas, presente aristocrático (até T$ 30) e T$ 3d10+30.',
    initialCurrencyDice: '3d10+30',
    recommendedEquipment: [
      {
        name: 'Carta Oficial de Linhagem',
        category: 'item_geral',
        volume: 0,
        descriptors: ['ANTECEDENTE'],
        description: 'Documento oficial comprovando linhagem nobre (Aristocrata).',
      },
      {
        name: 'Roupas Finas',
        category: 'vestimenta',
        volume: 1,
        descriptors: ['ANTECEDENTE', 'VESTIMENTA'],
        description: 'Trajes nobres de alta qualidade (Aristocrata).',
      },
      {
        name: 'Presente Aristocrático',
        category: 'item_geral',
        volume: 1,
        descriptors: ['ANTECEDENTE'],
        description: 'Presente aristocrático de até T$ 30 (Aristocrata).',
      },
    ],
    definingEvent:
      'Sempre que seguir à risca um padrão social da nobreza ou seu comportamento colocá-lo em perigo, receba 1 ponto de catarse.',
    feature: {
      id: 'bg-etiquetudo',
      name: 'Etiquetudo',
      execution: 'passiva',
      descriptors: ['ARISTOCRATA'],
      summary:
        'Em Cenas de Interação Social, melhora automaticamente a atitude de aliados da aristocracia e piora a de rivais/inimigos da nobreza.',
    },
  },
  {
    id: 'artista',
    name: 'Artista',
    packId: 'core',
    summary: 'Sua vida ganha sentido pela arte — no palco, numa tela ou no campo de batalha.',
    skillChoices: { pick: 1, options: ['apresentacao', 'aptidao_any'] },
    languagesFixed: ['Comum'],
    languagesPick: 1,
    initialEquipmentText:
      'Kit artístico (até T$ 20), obra de arte pessoal, roupas/fantasias de arte e T$ 3d6.',
    initialCurrencyDice: '3d6',
    recommendedEquipment: [
      {
        name: 'Kit Artístico',
        category: 'item_geral',
        volume: 1,
        descriptors: ['ANTECEDENTE'],
        description: 'Kit artístico de até T$ 20 (Artista).',
      },
      {
        name: 'Obra de Arte Pessoal',
        category: 'item_geral',
        volume: 1,
        descriptors: ['ANTECEDENTE'],
        description: 'Criação artística pessoal (Artista).',
      },
      {
        name: 'Roupas / Fantasias de Arte',
        category: 'vestimenta',
        volume: 1,
        descriptors: ['ANTECEDENTE', 'VESTIMENTA'],
        description: 'Roupas ou fantasias artísticas (Artista).',
      },
    ],
    definingEvent:
      'Sempre que suas produções artísticas o colocarem em perigo ou emocionarem alguém significativamente, receba 1 ponto de catarse.',
    feature: {
      id: 'bg-animar-plateia',
      name: 'Animar a Plateia',
      execution: 'especial',
      epCost: 1,
      descriptors: ['ARTISTA'],
      summary:
        'Em local público, gasta 1 PE (10 min) e teste CD 10 de Apresentação/Aptidão: criaturas em 9 m ficam Encantadas enquanto mantiver a performance.',
    },
  },
  {
    id: 'assistente-magitec',
    name: 'Assistente Magitec',
    packId: 'core',
    summary: 'Trabalhou com tecnologia magitec avançada e engenhocas movidas a aetherium.',
    skillChoices: { pick: 1, options: ['arcanismo', 'magitec'] },
    languagesFixed: ['Comum', 'Vampy'],
    languagesPick: 0,
    initialEquipmentText:
      'Kit de magitec, frasco alquímico não identificado, projeto magitec incompleto e T$ 3d6+10.',
    initialCurrencyDice: '3d6+10',
    recommendedEquipment: [
      { catalogId: 'kit-magitec' },
      {
        name: 'Frasco Alquímico Não Identificado',
        category: 'consumivel',
        volume: 1,
        descriptors: ['ANTECEDENTE', 'ALQUÍMICO'],
        description: 'Substância alquímica não identificada (Assistente Magitec).',
      },
      {
        name: 'Projeto Magitec Incompleto',
        category: 'item_geral',
        volume: 0,
        descriptors: ['ANTECEDENTE', 'MAGITEC'],
        description: 'Esboços e diagramas de um projeto magitec incompleto (Assistente Magitec).',
      },
    ],
    definingEvent:
      'Sempre que uma engenhoca colaborar significativamente com o grupo ou colocá-lo em perigo, receba 1 ponto de catarse.',
    feature: {
      id: 'bg-engenhoqueiro',
      name: 'Engenhoqueiro',
      execution: 'passiva',
      descriptors: ['ASSISTENTE MAGITEC'],
      summary:
        'Inicia com 1 engenhoca magitec de até T$ 50; ao subir de nível e descansar em cidade, pode trocá-la por outra de até T$ 50 × nível.',
    },
  },
  {
    id: 'cacador',
    name: 'Caçador',
    packId: 'core',
    summary: 'Criado nos ermos selvagens de Opath, mestre em rastrear presas e sobreviver à escassez.',
    skillChoices: { pick: 1, options: ['furtividade', 'natureza'] },
    languagesFixed: ['Comum'],
    languagesPick: 1,
    initialEquipmentText:
      'Roupas de viagem, armadilha de caça, corrente 3 m, 1 arma simples à escolha e T$ 3d6.',
    initialCurrencyDice: '3d6',
    recommendedEquipment: [
      { catalogId: 'roupas-viagem' },
      {
        name: 'Armadilha de Caça',
        category: 'item_geral',
        volume: 1,
        descriptors: ['ANTECEDENTE', 'EXPLORAÇÃO'],
        description: 'Armadilha mecânica para captura de presas (Caçador).',
      },
      {
        name: 'Corrente (3 m)',
        category: 'item_geral',
        volume: 1,
        descriptors: ['ANTECEDENTE', 'EXPLORAÇÃO'],
        description: 'Corrente resistente de 3 metros (Caçador).',
      },
      { catalogId: 'lanca' },
    ],
    definingEvent:
      'Sempre que caçar uma criatura à altura de suas habilidades ou for feito de presa, receba 1 ponto de catarse.',
    feature: {
      id: 'bg-dia-de-cacador',
      name: 'Dia de Caçador',
      execution: 'passiva',
      descriptors: ['CAÇADOR'],
      summary:
        'Em Cenas de Exploração faz "Caça e Coleta" como ação livre 1×/rodada; tem resistência a dano ESPECIAL por falta de recursos, fome ou fadiga.',
    },
  },
  {
    id: 'comerciante',
    name: 'Comerciante',
    packId: 'core',
    summary: 'Negociante experiente das estradas e mercados de Opath.',
    skillChoices: { pick: 1, options: ['diplomacia', 'manipulacao'] },
    languagesFixed: ['Comum'],
    languagesPick: 2,
    initialEquipmentText:
      'Arma simples/marcial até T$ 15, armadura leve/escudo até T$ 20, baú com tesouro (até T$ 80) e T$ 3d6+30.',
    initialCurrencyDice: '3d6+30',
    recommendedEquipment: [
      { catalogId: 'adaga' },
      { catalogId: 'escudo-leve' },
      {
        name: 'Baú com Tesouro (até T$ 80)',
        category: 'item_geral',
        volume: 2,
        descriptors: ['ANTECEDENTE'],
        description: 'Baú com mercadorias ou tesouro avaliado em até T$ 80 (Comerciante).',
      },
    ],
    definingEvent:
      'Sempre que uma negociação contribuir significativamente com o grupo ou fechar um bom negócio, receba 1 ponto de catarse.',
    feature: {
      id: 'bg-oferta-relampago',
      name: 'Oferta Relâmpago',
      execution: 'acao_livre',
      descriptors: ['COMERCIANTE'],
      summary:
        'Pode gastar 1 ponto de catarse para reduzir em -1 PE o custo de todas as suas habilidades até o fim do turno (mínimo 1 PE).',
    },
  },
  {
    id: 'contrabandista',
    name: 'Contrabandista',
    packId: 'core',
    summary: 'Especialista em mover mercadorias raras por rotas ilícitas e cantos sombrios.',
    skillChoices: { pick: 1, options: ['aptidao_any', 'malandragem'] },
    languagesFixed: ['Comum'],
    languagesPick: 1,
    initialEquipmentText:
      'Engenhoca contrabandeada (até T$ 150) com defeito, arma simples até T$ 20 e T$ 3d6+10.',
    initialCurrencyDice: '3d6+10',
    recommendedEquipment: [
      {
        name: 'Engenhoca Contrabandeada (com Defeito)',
        category: 'magitec',
        volume: 1,
        descriptors: ['ANTECEDENTE', 'MAGITEC'],
        description: 'Engenhoca contrabandeada de até T$ 150 com defeito (Contrabandista).',
      },
      { catalogId: 'adaga' },
    ],
    definingEvent:
      'Sempre que movimentar mercadorias ou pessoas por lugares proibidos, receba 1 ponto de catarse.',
    feature: {
      id: 'bg-crime-compensa',
      name: 'Crime que Compensa',
      execution: 'passiva',
      descriptors: ['CONTRABANDISTA'],
      summary:
        'No mercado negro vende itens pelo preço cheio (100%) e compra armas/armaduras/escudos com 25% de desconto (com descritor QUEBRADIÇO).',
    },
  },
  {
    id: 'cosmopolita',
    name: 'Cosmopolita',
    packId: 'core',
    summary: 'Acostumado ao caos vibrante da capital Alberich e seus círculos sociais.',
    skillChoices: { pick: 1, options: ['diplomacia', 'intuicao'] },
    languagesFixed: ['Comum'],
    languagesPick: 3,
    initialEquipmentText:
      'Ingresso para festa exclusiva, anel com insígnia de família, roupas de festa e T$ 3d6+90.',
    initialCurrencyDice: '3d6+90',
    recommendedEquipment: [
      {
        name: 'Ingresso para Festa Exclusiva',
        category: 'item_geral',
        volume: 0,
        descriptors: ['ANTECEDENTE'],
        description: 'Convite para festa exclusiva da alta sociedade (Cosmopolita).',
      },
      {
        name: 'Anel com Insígnia de Família',
        category: 'vestimenta',
        volume: 0,
        descriptors: ['ANTECEDENTE', 'JOIA'],
        description: 'Anel com brasão familiar (Cosmopolita).',
      },
      {
        name: 'Roupas de Festa',
        category: 'vestimenta',
        volume: 1,
        descriptors: ['ANTECEDENTE', 'VESTIMENTA'],
        description: 'Trajes elegantes para festas e eventos sociais (Cosmopolita).',
      },
    ],
    definingEvent:
      'Sempre que seus contatos auxiliarem o grupo ou o colocarem em perigo, receba 1 ponto de catarse.',
    feature: {
      id: 'bg-popularidade',
      name: 'Popularidade',
      execution: 'passiva',
      descriptors: ['COSMOPOLITA'],
      summary:
        'Em Cenas de Interação Social, seu primeiro sucesso já melhora imediatamente a atitude de uma criatura envolvida.',
    },
  },
  {
    id: 'detetive',
    name: 'Detetive',
    packId: 'core',
    summary: 'Investigador particular ou agente policial consumido por um caso não resolvido.',
    skillChoices: { pick: 1, options: ['intuicao', 'percepcao'] },
    languagesFixed: ['Comum'],
    languagesPick: 1,
    initialEquipmentText:
      'Documentos de casos, identificação oficial, roupas discretas, Lampadinha quebrada (T$ 50 para consertar) e T$ 3d6+10.',
    initialCurrencyDice: '3d6+10',
    recommendedEquipment: [
      {
        name: 'Documentos de Casos',
        category: 'item_geral',
        volume: 0,
        descriptors: ['ANTECEDENTE'],
        description: 'Anotações e dossiês de investigações (Detetive).',
      },
      {
        name: 'Identificação Oficial',
        category: 'item_geral',
        volume: 0,
        descriptors: ['ANTECEDENTE'],
        description: 'Credencial de investigador ou agente policial (Detetive).',
      },
      {
        name: 'Roupas Discretas',
        category: 'vestimenta',
        volume: 1,
        descriptors: ['ANTECEDENTE', 'VESTIMENTA'],
        description: 'Vestimenta comum e discreta para investigações (Detetive).',
      },
      {
        name: 'Lampadinha Quebrada',
        category: 'magitec',
        volume: 1,
        descriptors: ['ANTECEDENTE', 'MAGITEC'],
        description: 'Lampadinha quebrada — custa T$ 50 para consertar (Detetive).',
      },
    ],
    definingEvent:
      'Sempre que descobrir pista nova sobre seu caso não resolvido ou este o colocar em perigo, receba 1 ponto de catarse.',
    feature: {
      id: 'bg-investigacao-precisa',
      name: 'Investigação Precisa',
      execution: 'passiva',
      descriptors: ['DETETIVE'],
      summary:
        '1×/rodada, recebe vantagem em testes de INT, SAB ou CAR para investigar uma cena ou descobrir informações.',
    },
  },
  {
    id: 'devedor',
    name: 'Devedor',
    packId: 'core',
    summary: 'Carrega uma dívida pesada (10× seu dinheiro inicial) e sabe agir rápido para escapar.',
    skillChoices: { pick: 1, options: ['furtividade', 'malandragem'] },
    languagesFixed: ['Comum'],
    languagesPick: 1,
    initialEquipmentText:
      'Inicia com T$ 10d6+30; sua dívida total equivale a 10× esse valor.',
    initialCurrencyDice: '10d6+30',
    recommendedEquipment: [],
    definingEvent:
      'Sempre que sua dívida o colocar em perigo, quitá-la ou contrair uma nova, receba 1 ponto de catarse.',
    feature: {
      id: 'bg-quem-deve-teme',
      name: 'Quem Deve, Teme',
      execution: 'passiva',
      descriptors: ['DEVEDOR'],
      summary: 'Ao rolar iniciativa, qualquer resultado 9 ou menor no d20 conta como 10.',
    },
  },
  {
    id: 'erudito',
    name: 'Erudito',
    packId: 'core',
    summary: 'Formação acadêmica sólida em história, geografia, ciências e estudos arcanos.',
    skillChoices: {
      pick: 2,
      options: ['arcanismo', 'cultura', 'doutrinas', 'medicina', 'natureza'],
    },
    languagesFixed: ['Comum'],
    languagesPick: 3,
    initialEquipmentText:
      'Mochila de livros/pergaminhos, compêndio de estudos, lanterna com fluido (5 cenas) e T$ 3d6+10.',
    initialCurrencyDice: '3d6+10',
    recommendedEquipment: [
      {
        name: 'Mochila de Livros e Pergaminhos',
        category: 'item_geral',
        volume: 1,
        descriptors: ['ANTECEDENTE'],
        description: 'Livros, pergaminhos e material de estudo (Erudito).',
      },
      {
        name: 'Compêndio de Estudos',
        category: 'item_geral',
        volume: 1,
        descriptors: ['ANTECEDENTE'],
        description: 'Compêndio acadêmico de referência (Erudito).',
      },
      { catalogId: 'lanterna' },
    ],
    definingEvent:
      'Sempre que descobrir informação nova sobre seu campo de estudo ou este o colocar em perigo, receba 1 ponto de catarse.',
    feature: {
      id: 'bg-eureka',
      name: 'Eureka',
      execution: 'acao_livre',
      epCost: 1,
      descriptors: ['ERUDITO'],
      summary:
        'Em testes de INT ou SAB para pesquisar ou descobrir informações, pode gastar 1 PE para rolar com vantagem.',
    },
  },
  {
    id: 'estudioso-feerico',
    name: 'Estudioso Feérico',
    packId: 'core',
    summary: 'Especialista nos seres de Sa’Al e em como manipulam o Arcanum.',
    skillChoices: { pick: 1, options: ['arcanismo', 'natureza'] },
    languagesFixed: ['Comum', 'Élfico', 'Feérico'],
    languagesPick: 0,
    initialEquipmentText:
      'Asas preservadas de fada guerreira, componentes para magias UTILITÁRIAS e T$ 3d6+10.',
    initialCurrencyDice: '3d6+10',
    recommendedEquipment: [
      {
        name: 'Asas Preservadas de Fada Guerreira',
        category: 'item_geral',
        volume: 0,
        descriptors: ['ANTECEDENTE', 'FEÉRICO'],
        description: 'Espécime preservado para estudo feérico (Estudioso Feérico).',
      },
      {
        name: 'Componentes para Magias Utilitárias',
        category: 'item_geral',
        volume: 1,
        descriptors: ['ANTECEDENTE', 'MÁGICO'],
        description: 'Componentes materiais para magias UTILITÁRIAS (Estudioso Feérico).',
      },
    ],
    definingEvent:
      'Sempre que seu estudo sobre criaturas feéricas causar problemas ou render nova descoberta, receba 1 ponto de catarse.',
    feature: {
      id: 'bg-reconhecer-encantos',
      name: 'Reconhecer Encantos',
      execution: 'passiva',
      descriptors: ['ESTUDIOSO FEÉRICO'],
      summary: 'Recebe proficiência na Proteção de SAB ou INT (à sua escolha).',
    },
  },
  {
    id: 'heroi-do-povo',
    name: 'Herói do Povo',
    packId: 'core',
    summary: 'Aclamação popular por um feito heroico passado — real ou acidental.',
    skillChoices: { pick: 1, options: ['skill_any'] },
    languagesFixed: ['Comum'],
    languagesPick: 1,
    initialEquipmentText:
      'Lembrança do ato heroico, 1 equipamento inicial com Sigilo de 1º grau (1 carga restante) e T$ 2d6.',
    initialCurrencyDice: '2d6',
    recommendedEquipment: [
      {
        name: 'Lembrança do Ato Heroico',
        category: 'item_geral',
        volume: 0,
        descriptors: ['ANTECEDENTE'],
        description: 'Recordação simbólica do feito heroico (Herói do Povo).',
      },
      {
        name: 'Sigilo de 1º Grau (1 carga restante)',
        category: 'item_geral',
        volume: 0,
        descriptors: ['ANTECEDENTE', 'MÁGICO'],
        description: 'Aplicado a 1 equipamento inicial com 1 carga restante (Herói do Povo).',
      },
    ],
    definingEvent:
      'Sempre que resgatar alguém em perigo ou fizer sacrifícios por uma causa heroica, receba 1 ponto de catarse.',
    feature: {
      id: 'bg-chamado-heroico',
      name: 'Chamado Heroico',
      execution: 'passiva',
      descriptors: ['HERÓI DO POVO'],
      summary:
        '1×/cena, ao usar ponto de catarse em uma ação heroica, também ganha PV temporários iguais ao resultado do dado de catarse.',
    },
  },
  {
    id: 'juramentado',
    name: 'Juramentado',
    packId: 'core',
    summary: 'Vinculado a um juramento solene de proteção a uma pessoa, entidade ou lei.',
    skillChoices: { pick: 1, options: ['percepcao', 'medicina'] },
    languagesFixed: ['Comum'],
    languagesPick: 2,
    initialEquipmentText:
      'Escudo leve ou pesado, kit de curandeiro, símbolo do juramento e T$ 3d6+10.',
    initialCurrencyDice: '3d6+10',
    recommendedEquipment: [
      { catalogId: 'escudo-leve' },
      { catalogId: 'kit-primeiros-socorros' },
      {
        name: 'Símbolo do Juramento',
        category: 'item_geral',
        volume: 0,
        descriptors: ['ANTECEDENTE'],
        description: 'Insígnia ou objeto ligado ao seu juramento solene (Juramentado).',
      },
    ],
    definingEvent:
      'Sempre que se colocar em perigo para proteger os termos de seu juramento, receba 1 ponto de catarse.',
    feature: {
      id: 'bg-honrar-promessa',
      name: 'Honrar Promessa',
      execution: 'passiva',
      descriptors: ['JURAMENTADO'],
      summary:
        'Proficiência com todos os escudos e em uma Proteção concedida por sua classe (perde se quebrar o juramento até honrá-lo).',
    },
    sheetActions: [{ type: 'grantProficiency', proficiency: 'Escudos' }],
  },
  {
    id: 'militar',
    name: 'Militar',
    packId: 'core',
    summary: 'Veterano de milícia ou grande exército com treinamento bélico e tático.',
    skillChoices: { pick: 1, options: ['medicina', 'preparo_fisico'] },
    languagesFixed: ['Comum'],
    languagesPick: 1,
    initialEquipmentText:
      'Arma simples (ou marcial se proficiente), kit de primeiros socorros, insígnia militar e T$ 3d6+10.',
    initialCurrencyDice: '3d6+10',
    recommendedEquipment: [
      { catalogId: 'lanca' },
      { catalogId: 'kit-primeiros-socorros' },
      {
        name: 'Insígnia Militar',
        category: 'item_geral',
        volume: 0,
        descriptors: ['ANTECEDENTE'],
        description: 'Distintivo de patente ou unidade militar (Militar).',
      },
    ],
    definingEvent:
      'Sempre que seu passado bélico o prejudicar ou auxiliar o grupo taticamente, receba 1 ponto de catarse.',
    feature: {
      id: 'bg-veterano-campo',
      name: 'Veterano de Campo',
      execution: 'passiva',
      epCost: 1,
      descriptors: ['MILITAR'],
      summary:
        'Em testes de Iniciativa, +1 PE [ADICIONA]: teste de INT/SAB/CAR vs CD do ambiente concede vantagem em todos os testes na 1ª rodada.',
    },
  },
  {
    id: 'navegante',
    name: 'Navegante',
    packId: 'core',
    summary: 'Viajante de horizontes terrestres, aquáticos ou aéreos.',
    skillChoices: { pick: 1, options: ['aptidao_any', 'cultura'] },
    languagesFixed: ['Comum'],
    languagesPick: 2,
    initialEquipmentText:
      'Veículo pequeno quebrado guardado em porto/hangar/garagem, arma simples até T$ 20, lanterna e T$ 3d6+10.',
    initialCurrencyDice: '3d6+10',
    recommendedEquipment: [
      {
        name: 'Registro de Veículo Pequeno (Quebrado)',
        category: 'item_geral',
        volume: 0,
        descriptors: ['ANTECEDENTE'],
        description: 'Veículo pequeno quebrado guardado em porto, hangar ou garagem (Navegante).',
      },
      { catalogId: 'adaga' },
      { catalogId: 'lanterna' },
    ],
    definingEvent:
      'Sempre que seus conhecimentos auxiliarem em jornada ou iniciar uma Cena de Exploração, receba 1 ponto de catarse.',
    feature: {
      id: 'bg-carteira-opathiana',
      name: 'Carteira Opathiana de Habilitação',
      execution: 'acao_livre',
      epCost: 1,
      descriptors: ['NAVEGANTE'],
      summary:
        'Em um veículo, gasta 1 PE para ganhar proficiência (ou Expert se já proficiente) na Aptidão de condução até o fim da cena.',
    },
  },
  {
    id: 'procurado',
    name: 'Procurado',
    packId: 'core',
    summary: 'Seu rosto está em cartazes de procurado — culpado ou injustiçado, você vive em fuga.',
    skillChoices: { pick: 1, options: ['furtividade', 'malandragem'] },
    languagesFixed: ['Comum'],
    languagesPick: 2,
    initialEquipmentText:
      'Item de até T$ 20 ligado ao motivo de ser procurado e T$ 3d6+10.',
    initialCurrencyDice: '3d6+10',
    recommendedEquipment: [
      {
        name: 'Item Ligado ao Motivo da Fuga',
        category: 'item_geral',
        volume: 1,
        descriptors: ['ANTECEDENTE'],
        description: 'Item de até T$ 20 ligado ao motivo de ser procurado (Procurado).',
      },
    ],
    definingEvent:
      'Sempre que for reconhecido como procurado ou correr risco para ocultar quem é, receba 1 ponto de catarse.',
    feature: {
      id: 'bg-sempre-em-fuga',
      name: 'Sempre em Fuga',
      execution: 'acao_livre',
      epCost: 1,
      descriptors: ['PROCURADO'],
      summary: 'No começo do turno, gasta 1 PE para aumentar seu deslocamento em +3 m até o fim do turno.',
    },
  },
  {
    id: 'proletario',
    name: 'Proletário',
    packId: 'core',
    summary: 'Trabalhador das indústrias de Kravokia, fazendas de Alberich ou portos de Tief.',
    skillChoices: { pick: 1, options: ['preparo_fisico', 'aptidao_any'] },
    languagesFixed: ['Comum'],
    languagesPick: 1,
    initialEquipmentText:
      'Mochila com ferramentas do ofício (até T$ 20), arma simples/marcial ligada ao trabalho, lembrança de esforço e T$ 6d6+10.',
    initialCurrencyDice: '6d6+10',
    recommendedEquipment: [
      {
        name: 'Mochila com Ferramentas do Ofício',
        category: 'item_geral',
        volume: 1,
        descriptors: ['ANTECEDENTE'],
        description: 'Ferramentas do ofício de até T$ 20 (Proletário).',
      },
      { catalogId: 'foice' },
      {
        name: 'Lembrança de Esforço',
        category: 'item_geral',
        volume: 0,
        descriptors: ['ANTECEDENTE'],
        description: 'Recordação pessoal do seu ofício e esforço (Proletário).',
      },
    ],
    definingEvent:
      'Sempre que sua experiência no ofício contribuir em uma cena, receba 1 ponto de catarse.',
    feature: {
      id: 'bg-descanso-merecido',
      name: 'Descanso Merecido',
      execution: 'especial',
      descriptors: ['PROLETÁRIO'],
      summary:
        'No início de uma Cena de Descanso, gasta 1 catarse: o grupo rola 2× cada Dado de Vida (fica com o melhor) e recupera +1 PE por DV gasto.',
    },
  },
  {
    id: 'viajante-intrepido',
    name: 'Viajante Intrépido',
    packId: 'core',
    summary: 'Explorador incansável de ermos, rotas distantes e territórios inexplorados.',
    skillChoices: { pick: 1, options: ['natureza', 'percepcao'] },
    languagesFixed: ['Comum', 'Bo'],
    languagesPick: 2,
    initialEquipmentText:
      'Roupas de viajante regional e T$ 5d6+30 em equipamentos de exploração.',
    initialCurrencyDice: '5d6+30',
    currencyIsInItems: true,
    recommendedEquipment: [
      { catalogId: 'roupas-viagem' },
      {
        name: 'Equipamentos de Exploração',
        category: 'item_geral',
        volume: 2,
        descriptors: ['ANTECEDENTE', 'EXPLORAÇÃO'],
        description: 'Kit de equipamentos de exploração no valor de T$ 5d6+30 (Viajante Intrépido).',
      },
    ],
    definingEvent:
      'Sempre que aprender algo novo sobre um local inédito, receba 1 ponto de catarse.',
    feature: {
      id: 'bg-pe-na-estrada',
      name: 'Pé na Estrada',
      execution: 'passiva',
      descriptors: ['VIAJANTE INTRÉPIDO'],
      summary:
        'Em Cenas de Exploração faz "Suporte" como ação livre 1×/rodada e reduz consequências de deslocamento em 1 passo.',
    },
  },
] as const;
