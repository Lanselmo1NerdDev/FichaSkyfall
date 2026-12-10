import type { PathDefinition } from '@/types';

export const CORE_PATHS: readonly PathDefinition[] = [
  // === TRILHAS ESPECIALIZADAS (6) ===
  {
    id: 'artesao-de-guilda',
    name: 'Artesão de Guilda',
    category: 'especializada',
    packId: 'core',
    summary: 'Mestre da forja e de aprimoramentos táticos de armas, armaduras e sigilos de combate.',
    initialFeatures: [
      {
        id: 'artesao-init',
        name: 'Aprimoramento de Ofício',
        execution: 'especial',
        descriptors: ['ARTESÃO DE GUILDA'],
        summary: 'Reserva de pontos para aprimorar armas e armaduras do grupo com propriedades especiais durante descansos.',
      },
    ],
    advancedFeatures: [
      {
        id: 'artesao-adv',
        name: 'Herói Avançado & Equipamento Aprimorado',
        execution: 'passiva',
        descriptors: ['ARTESÃO DE GUILDA'],
        summary: '+1 em um atributo (máx. +5) e modificações avançadas (+2 PE) em armas aprimoradas (dano ÍGNEO, múltiplos alvos, puxar).',
      },
    ],
    talents: [
      { id: 'artesao-armamento', name: 'Armamento Formidável', sourceType: 'path', sourceId: 'artesao-de-guilda', description: 'Proficiência em armas marciais/especiais e maior impacto.' },
      { id: 'artesao-arcano', name: 'Artesão Arcano', sourceType: 'path', sourceId: 'artesao-de-guilda', description: 'Aprende truques arcanos ligados a reparo e forja.' },
      { id: 'artesao-espaco-extra', name: 'Espaço Extra', sourceType: 'path', sourceId: 'artesao-de-guilda', description: 'Soma seu bônus de proficiência ao Limite de Volume.', sheetBonuses: [{ source: { type: 'talent', id: 'artesao-espaco-extra', label: 'Espaço Extra' }, target: { type: 'MaxVolume' }, modifier: { type: 'ProficiencyBonus' } }] },
      { id: 'artesao-sigilos', name: 'Sigilos de Combate', sourceType: 'path', sourceId: 'artesao-de-guilda', description: 'Aplica sigilos temporários em equipamentos durante o descanso.' },
    ],
  },
  {
    id: 'magitecnico',
    name: 'Magitécnico',
    category: 'especializada',
    packId: 'core',
    summary: 'Inventor de protótipos magitec: Magibot, Revólver Laminar, Garra Acoplada e Dispositivos de Proteção.',
    initialFeatures: [
      {
        id: 'magitecnico-init',
        name: 'O Poder da Magetécnica & Protótipos',
        execution: 'acao',
        epCost: 1,
        descriptors: ['MAGITÉCNICO', 'MAGITEC'],
        summary: 'Empodera objetos mundanos e constrói Protótipos Utilitários (Magibot, Dispositivo de Proteção) ou Bélicos (Revólver Laminar, Garra).',
      },
    ],
    advancedFeatures: [
      {
        id: 'magitecnico-adv',
        name: 'Herói Avançado & Magitec Sênior',
        execution: 'passiva',
        descriptors: ['MAGITÉCNICO'],
        summary: '+1 em um atributo (máx. +5) e acesso a Protótipos Sênior (Módulo de Cura/Arma no Magibot, Armamento Superior, Protossinapse).',
      },
    ],
    talents: [
      { id: 'magitecnico-acumulador', name: 'Acumulador de Fragmentos', sourceType: 'path', sourceId: 'magitecnico', description: 'Aumenta o Limite de Fragmentação Arcana em +2.', sheetBonuses: [{ source: { type: 'talent', id: 'magitecnico-acumulador', label: 'Acumulador de Fragmentos' }, target: { type: 'ArcaneFragmentLimit' }, modifier: { type: 'Fixed', value: 2 } }] },
      { id: 'magitecnico-cientista', name: 'Cientista', sourceType: 'path', sourceId: 'magitecnico', description: 'Aprende com seus erros recebendo bônus após falhas em testes.' },
      { id: 'magitecnico-prototipo-adicional', name: 'Protótipo Adicional', sourceType: 'path', sourceId: 'magitecnico', description: 'Recebe um protótipo magitec adicional.' },
    ],
  },
  {
    id: 'malandro',
    name: 'Malandro',
    category: 'especializada',
    packId: 'core',
    summary: 'Infiltrador ágil e enganador capaz de fintar inimigos deixando-os Desprotegidos.',
    initialFeatures: [
      {
        id: 'malandro-init',
        name: 'Deslocamento Sagaz & Finta Maliciosa',
        execution: 'acao_bonus',
        epCost: 1,
        descriptors: ['MALANDRO'],
        summary: 'Mobilidade sem restrições e Finta Maliciosa (CAR, 9 m) que deixa o alvo Desprotegido (físico) contra seus ataques.',
      },
    ],
    advancedFeatures: [
      {
        id: 'malandro-adv',
        name: 'Herói Avançado & Malandro do Bom',
        execution: 'passiva',
        descriptors: ['MALANDRO'],
        summary: '+1 em um atributo (máx. +5) e Finta aprimorada.',
      },
    ],
    talents: [
      { id: 'malandro-bater-correr', name: 'Bater e Correr', sourceType: 'path', sourceId: 'malandro', description: '1×/rodada move-se sem provocar ataques de oportunidade após atacar.' },
      { id: 'malandro-finta-avantajada', name: 'Finta Avantajada', sourceType: 'path', sourceId: 'malandro', description: 'Vantagem na Finta Maliciosa e opção de Ataque de Superioridade.' },
      { id: 'malandro-sabotador', name: 'Sabotador', sourceType: 'path', sourceId: 'malandro', description: 'Usa ação bônus para sabotar mecanismos ou equipamentos.' },
    ],
  },
  {
    id: 'mestre-das-feras',
    name: 'Mestre das Feras',
    category: 'especializada',
    packId: 'core',
    summary: 'Combate e explora em sintonia com um companheiro animal leal.',
    initialFeatures: [
      {
        id: 'feras-init',
        name: 'Companheiro Animal & Comandos',
        execution: 'acao_bonus',
        epCost: 1,
        descriptors: ['MESTRE DAS FERAS'],
        summary: 'Recebe um companheiro animal e comandos táticos (Atacar, Avançar e Derrubar, Rastrear, Distrair e Fintar).',
      },
    ],
    advancedFeatures: [
      {
        id: 'feras-adv',
        name: 'Herói Avançado & Feras, no Plural',
        execution: 'passiva',
        descriptors: ['MESTRE DAS FERAS'],
        summary: '+1 em um atributo (máx. +5) e recebe um segundo companheiro animal (dano 1d10).',
      },
    ],
    talents: [
      { id: 'feras-melhores-amigos', name: 'Melhores Amigos', sourceType: 'path', sourceId: 'mestre-das-feras', description: 'Fortalece laço defensivo e ofensivo com o companheiro a até 18 m.' },
      { id: 'feras-deslocamento-instintivo', name: 'Deslocamento Instintivo', sourceType: 'path', sourceId: 'mestre-das-feras', description: 'Não pode ser emboscado e se reposiciona após iniciativa (+1 PE).' },
      { id: 'feras-cuidador', name: 'Cuidador de Pet', sourceType: 'path', sourceId: 'mestre-das-feras', description: 'Aumenta sobrevivência e cura dos companheiros animais.' },
    ],
  },
  {
    id: 'protetor-dos-ermos',
    name: 'Protetor dos Ermos',
    category: 'especializada',
    packId: 'core',
    summary: 'Guardião selvagem capaz de adaptar o próprio corpo aos terrenos naturais de Opath.',
    initialFeatures: [
      {
        id: 'ermos-init',
        name: 'Adaptabilidade Natural & Caminho Natural',
        execution: 'acao_bonus',
        epCost: 1,
        descriptors: ['PROTETOR DOS ERMOS'],
        summary: '+1,5 m de deslocamento e transformação adaptativa ligada ao terreno escolhido.',
      },
    ],
    advancedFeatures: [
      {
        id: 'ermos-adv',
        name: 'Herói Avançado & Conexão Intrínseca',
        execution: 'passiva',
        descriptors: ['PROTETOR DOS ERMOS'],
        summary: '+1 em um atributo (máx. +5), deslocamento de escalada/natação e modificações (+1 PE: +2 RD; +2 PE: característica extra).',
      },
    ],
    sheetBonuses: [
      {
        source: { type: 'path', id: 'protetor-dos-ermos', label: 'Caminho Natural' },
        target: { type: 'Displacement' },
        modifier: { type: 'Fixed', value: 1.5 },
      },
    ],
    talents: [
      { id: 'ermos-terreno-adicional', name: 'Terreno Adicional', sourceType: 'path', sourceId: 'protetor-dos-ermos', description: 'Adiciona um novo terreno favorito.' },
      { id: 'ermos-combatente-natural', name: 'Combatente Natural', sourceType: 'path', sourceId: 'protetor-dos-ermos', description: 'Marca presas (9 m) ampliando dano contra alvos Marcados.' },
      { id: 'ermos-resistencia-natural', name: 'Resistência Natural', sourceType: 'path', sourceId: 'protetor-dos-ermos', description: 'Bônus defensivos em seus terrenos favoritos.' },
    ],
  },
  {
    id: 'vendedor-ambulante',
    name: 'Vendedor Ambulante',
    category: 'especializada',
    packId: 'core',
    summary: 'Carrega um estoque surpreendente de "trecos" utilitários e improvisados para qualquer emergência.',
    initialFeatures: [
      {
        id: 'vendedor-init',
        name: 'Transporte de Mercadorias & Estoque de Trecos',
        execution: 'acao',
        descriptors: ['VENDEDOR AMBULANTE'],
        summary: 'Saca e usa trecos exclusivos (Chave-Mestra, Óculos de Disfarce, Papelada Falsificada, Goma Mascável, Ferramenta Pseudomágica, etc.).',
      },
    ],
    advancedFeatures: [
      {
        id: 'vendedor-adv',
        name: 'Herói Avançado & Estoque Ampliado',
        execution: 'passiva',
        descriptors: ['VENDEDOR AMBULANTE'],
        summary: '+1 em um atributo (máx. +5) e acesso a trecos avançados (Mochila a Jato, Monóculo Magnífico, Disco de Choque).',
      },
    ],
    talents: [
      { id: 'vendedor-mei', name: 'Microempreendedor Individual', sourceType: 'path', sourceId: 'vendedor-ambulante', description: 'Otimiza gestão de recursos, carga e negócios.' },
      { id: 'vendedor-golpe-inflacionado', name: 'Golpe Inflacionado', sourceType: 'path', sourceId: 'vendedor-ambulante', description: 'Aumenta dano usando recursos e moedas.' },
      { id: 'vendedor-contatinhos', name: 'Contatinhos', sourceType: 'path', sourceId: 'vendedor-ambulante', description: 'Encontra contatos comerciais e informações ao chegar em cidades.' },
    ],
  },

  // === TRILHAS DE GUERRA (6) ===
  {
    id: 'assassino',
    name: 'Assassino',
    category: 'guerra',
    packId: 'core',
    summary: 'Mestre em golpes tóxicos, emboscadas e eliminação cirúrgica na primeira rodada.',
    initialFeatures: [
      {
        id: 'assassino-init',
        name: 'Golpe Tóxico & Preparado Para Ação',
        execution: 'acao_bonus',
        epCost: 1,
        descriptors: ['ASSASSINO'],
        summary: 'Imbui armas com toxinas (+1 PE Doloroso +1d6; +2 PE Debilitante Desprotegido) e age com vantagem na abertura do combate.',
      },
    ],
    advancedFeatures: [
      {
        id: 'assassino-adv',
        name: 'Herói Avançado & Incrementos Tóxicos Avançados',
        execution: 'passiva',
        descriptors: ['ASSASSINO'],
        summary: '+1 em um atributo (máx. +5), Muito Tóxico (se 1º na iniciativa reduz custo de toxina) e incrementos Crítico/Enfraquecedor (+3 PE).',
      },
    ],
    talents: [
      { id: 'assassino-eficiente', name: 'Assassino Eficiente', sourceType: 'path', sourceId: 'assassino', description: 'Reduz custo e otimiza aplicação de toxinas.' },
      { id: 'assassino-reputado', name: 'Assassino Reputado', sourceType: 'path', sourceId: 'assassino', description: 'Ataque mágico vs SAB (9 m) que deixa o alvo Amedrontado.' },
      { id: 'assassino-veneno-verdadeiro', name: 'Veneno Verdadeiro', sourceType: 'path', sourceId: 'assassino', description: '+1 PE Injeção Venenosa aplica veneno persistente.' },
    ],
  },
  {
    id: 'cavaleiro-toptero',
    name: 'Cavaleiro Tóptero',
    category: 'guerra',
    packId: 'core',
    summary: 'Guerreiro aéreo montado em uma libélula gigante treinada para manobras e resgates.',
    initialFeatures: [
      {
        id: 'toptero-init',
        name: 'Dois Pares de Asas, Uma Mente',
        execution: 'especial',
        descriptors: ['CAVALEIRO TÓPTERO'],
        summary: 'Montaria libélula gigante com manobras exclusivas (Capturar, Carregar, Ataque de Mandíbulas, Postura, Avanço e Fuga).',
      },
    ],
    advancedFeatures: [
      {
        id: 'toptero-adv',
        name: 'Herói Avançado & Topteria Avançada',
        execution: 'passiva',
        descriptors: ['CAVALEIRO TÓPTERO'],
        summary: '+1 em um atributo (máx. +5) e benefícios avançados enquanto montado na libélula.',
      },
    ],
    talents: [
      { id: 'toptero-ambulancia', name: 'Ambulância Aérea', sourceType: 'path', sourceId: 'cavaleiro-toptero', description: 'Reação quando aliado cai a 0 PV: resgate imediato com Carregar.' },
      { id: 'toptero-as-ares', name: 'Ás dos Ares', sourceType: 'path', sourceId: 'cavaleiro-toptero', description: 'Aumenta dano e controle aéreo montado.' },
      { id: 'toptero-efeito-libelula', name: 'Efeito Libélula', sourceType: 'path', sourceId: 'cavaleiro-toptero', description: 'Aprende Tufão (Camada Superficial) enquanto montado.' },
    ],
  },
  {
    id: 'comandante',
    name: 'Comandante',
    category: 'guerra',
    packId: 'core',
    summary: 'Líder tático que concede movimento, ataques e proteção extras aos aliados em campo.',
    initialFeatures: [
      {
        id: 'comandante-init',
        name: 'Resistência Exemplar & Comandante de Campo',
        execution: 'acao_bonus',
        epCost: 1,
        descriptors: ['COMANDANTE'],
        summary: '+1 de Redução de Dano e comandos em 9 m para aliados se moverem, atacarem ou usarem itens como reação.',
      },
    ],
    advancedFeatures: [
      {
        id: 'comandante-adv',
        name: 'Herói Avançado & General da Tática',
        execution: 'passiva',
        descriptors: ['COMANDANTE'],
        summary: '+1 em um atributo (máx. +5) e comandos avançados (movimento total, ataque avançado +3 PE, uso avançado +2 PE).',
      },
    ],
    sheetBonuses: [
      {
        source: { type: 'path', id: 'comandante', label: 'Resistência Exemplar (Comandante)' },
        target: { type: 'DamageReduction' },
        modifier: { type: 'Fixed', value: 1 },
      },
    ],
    talents: [
      { id: 'comandante-aliados-combativos', name: 'Aliados Combativos', sourceType: 'path', sourceId: 'comandante', description: '+1 PE no comando concede bônus em testes de ataque.' },
      { id: 'comandante-aliados-protegidos', name: 'Aliados Protegidos', sourceType: 'path', sourceId: 'comandante', description: '+2 PE no comando aumenta Redução de Dano do aliado.' },
      { id: 'comandante-do-jeito-treinou', name: 'Do Jeito que Você Treinou!', sourceType: 'path', sourceId: 'comandante', description: 'Reação (9 m): aliado que errou ataque pode rolar novamente.' },
    ],
  },
  {
    id: 'guerreiro-koi',
    name: 'Guerreiro Koi',
    category: 'guerra',
    packId: 'core',
    summary: 'Artista marcial da fluidez que domina Técnicas Secretas da Carpa em combate gracioso.',
    initialFeatures: [
      {
        id: 'koi-init',
        name: 'Estado de Fluidez & Técnicas Secretas',
        execution: 'acao_bonus',
        epCost: 1,
        descriptors: ['GUERREIRO KOI'],
        summary: 'Entra em Estado de Fluidez pela cena e escolhe Técnicas Secretas (Escamas da Carpa, Perigo do Lago Calmo, Velocidade Carpal, Voando como uma Carpa).',
      },
    ],
    advancedFeatures: [
      {
        id: 'koi-adv',
        name: 'Herói Avançado & Guarda Koi de Honra',
        execution: 'passiva',
        descriptors: ['GUERREIRO KOI'],
        summary: '+1 em um atributo (máx. +5) e modificação +1 PE no Estado de Fluidez com benefícios defensivos/ofensivos.',
      },
    ],
    talents: [
      { id: 'koi-tecnica-refinada', name: 'Técnica Refinada', sourceType: 'path', sourceId: 'guerreiro-koi', description: 'Aprende uma Técnica Secreta adicional.' },
      { id: 'koi-olhos-puro', name: 'Olhos do Coração Puro', sourceType: 'path', sourceId: 'guerreiro-koi', description: 'Permite usar CAR em testes/ataques ligados às técnicas Koi.' },
      { id: 'koi-como-agua', name: 'Como a Água', sourceType: 'path', sourceId: 'guerreiro-koi', description: '+1 PE [MUDA]: ataque passa a mirar a Proteção de INT.' },
    ],
  },
  {
    id: 'mestre-das-armas',
    name: 'Mestre das Armas',
    category: 'guerra',
    packId: 'core',
    summary: 'Extrai o potencial máximo de cada descritor de arma (Alongada, Leve, Pesada, Versátil, Disparável, etc.).',
    initialFeatures: [
      {
        id: 'mestre-armas-init',
        name: 'Ativações de Descritor',
        execution: 'passiva',
        epCost: 1,
        descriptors: ['MESTRE DAS ARMAS'],
        summary: 'Escolhe Ativações (+1 PE) para descritores de armas (ex.: Cortante/Perfurante/Contundente -2 Proteção; Leve +3 m deslocamento; Pesada +1 dado; Versátil +1d6).',
      },
    ],
    advancedFeatures: [
      {
        id: 'mestre-armas-adv',
        name: 'Herói Avançado & Maestria Bélica',
        execution: 'passiva',
        descriptors: ['MESTRE DAS ARMAS'],
        summary: '+1 em um atributo (máx. +5) e novas ativações de descritores combinadas.',
      },
    ],
    talents: [
      { id: 'mestre-armas-proficiente', name: 'Mestre Proficiente', sourceType: 'path', sourceId: 'mestre-das-armas', description: 'Recebe proficiência com armas marciais e regionais.', sheetActions: [{ type: 'grantProficiency', proficiency: 'Armas Marciais' }] },
      { id: 'mestre-armas-facanhas', name: 'Mestre das Façanhas', sourceType: 'path', sourceId: 'mestre-das-armas', description: 'Recebe uma Façanha de Combate.' },
      { id: 'mestre-armas-descritivo', name: 'Descritivo Ativado', sourceType: 'path', sourceId: 'mestre-das-armas', description: 'Conhece duas Ativações de Descritor adicionais.' },
    ],
  },
  {
    id: 'pugilista',
    name: 'Pugilista',
    category: 'guerra',
    packId: 'core',
    summary: 'Lutador de punhos nus com golpes rápidos em sequência, defesa baseada em FOR e agarrões.',
    initialFeatures: [
      {
        id: 'pugilista-init',
        name: 'Punhos de Ferro',
        execution: 'acao_livre',
        epCost: 1,
        descriptors: ['PUGILISTA'],
        summary: 'Desfere ataques desarmados aprimorados e golpes extras rápidos em combate corpo a corpo.',
      },
    ],
    advancedFeatures: [
      {
        id: 'pugilista-adv',
        name: 'Herói Avançado & Imparável',
        execution: 'passiva',
        descriptors: ['PUGILISTA'],
        summary: '+1 em um atributo (máx. +5) e aumenta o dado de dano dos ataques desarmados.',
      },
    ],
    talents: [
      { id: 'pugilista-boxeador', name: 'Boxeador Superior', sourceType: 'path', sourceId: 'pugilista', description: 'Aplica efeitos de Ataque de Superioridade em acertos desarmados.' },
      { id: 'pugilista-forca-defensiva', name: 'Força Defensiva', sourceType: 'path', sourceId: 'pugilista', description: 'Reação: redireciona um ataque físico contra sua Proteção de FOR.' },
      { id: 'pugilista-chutao', name: 'Chutão', sourceType: 'path', sourceId: 'pugilista', description: 'Ataque desarmado poderoso com empurrão.' },
    ],
  },

  // === TRILHAS MÍSTICAS (6) ===
  {
    id: 'alquimista',
    name: 'Alquimista',
    category: 'mistica',
    packId: 'core',
    summary: 'Prepara elixires de suporte e granadas alquímicas modificáveis por catalisadores.',
    initialFeatures: [
      {
        id: 'alquimista-init',
        name: 'Alquimia Básica & Perito da Transmutação',
        execution: 'acao_bonus',
        epCost: 1,
        descriptors: ['ALQUIMISTA', 'ALQUÍMICO', 'MÁGICO'],
        summary: 'Maleta Alquímica (2 vol), 2 fórmulas (Elixires/Granadas) + 1 catalisador (+1 sempre que a proficiência subir).',
      },
    ],
    advancedFeatures: [
      {
        id: 'alquimista-adv',
        name: 'Herói Avançado & Mestre Transmutador',
        execution: 'passiva',
        descriptors: ['ALQUIMISTA'],
        summary: '+1 em um atributo (máx. +5) e customização avançada de elixires/granadas.',
      },
    ],
    talents: [
      { id: 'alquimista-granada-area', name: 'Granada de Área', sourceType: 'path', sourceId: 'alquimista', description: 'Granadas afetam esfera de 3 m ou linha de 6 m.' },
      { id: 'alquimista-lista-expandida', name: 'Lista Expandida', sourceType: 'path', sourceId: 'alquimista', description: 'Aprende fórmulas e catalisadores adicionais.' },
      { id: 'alquimista-quicante', name: 'Granada Quicante', sourceType: 'path', sourceId: 'alquimista', description: '[AMPLIAR 15+] granada ricocheteia em um segundo alvo.' },
    ],
  },
  {
    id: 'devoto',
    name: 'Devoto',
    category: 'mistica',
    packId: 'core',
    summary: 'Canalizador dos dogmas e bênçãos de uma das Deusas de Opath através da Aura Divina.',
    initialFeatures: [
      {
        id: 'devoto-init',
        name: 'Canalizar Divindade (Aura Divina) & Bênçãos',
        execution: 'acao_bonus',
        epCost: 1,
        descriptors: ['DEVOTO', 'DIVINO'],
        summary: 'Escolhe uma Deusa, recebe 2 Bênçãos (enquanto cumprir os Dogmas) e cria Aura Divina de 3 m com efeito da Deusa.',
      },
    ],
    advancedFeatures: [
      {
        id: 'devoto-adv',
        name: 'Herói Avançado & Devoção Avançada',
        execution: 'passiva',
        descriptors: ['DEVOTO'],
        summary: '+1 em um atributo (máx. +5) e recebe a terceira Bênção da sua Deusa.',
      },
    ],
    talents: [
      { id: 'devoto-golpe-divino', name: 'Golpe Divino', sourceType: 'path', sourceId: 'devoto', description: '+1 PE [ADICIONA]: causa +1d6 dano radiante/divino no acerto.' },
      { id: 'devoto-armadura-divina', name: 'Armadura Divina', sourceType: 'path', sourceId: 'devoto', description: 'Proficiência em armaduras pesadas e escudos.', sheetActions: [{ type: 'grantProficiency', proficiency: 'Armaduras Pesadas' }, { type: 'grantProficiency', proficiency: 'Escudos' }] },
      { id: 'devoto-suporte-clerical', name: 'Suporte Clerical', sourceType: 'path', sourceId: 'devoto', description: 'Aprimora magias de CURA e suporte aos aliados.' },
    ],
  },
  {
    id: 'elementalista',
    name: 'Elementalista',
    category: 'mistica',
    packId: 'core',
    summary: 'Canaliza afinidade com um elemento primordial em disparos, escudos e auras elementais.',
    initialFeatures: [
      {
        id: 'elementalista-init',
        name: 'Afinidade Elemental',
        execution: 'acao_bonus',
        epCost: 1,
        descriptors: ['ELEMENTALISTA', 'ELEMENTAL', 'MÁGICO'],
        summary: 'Escolhe um elemento (Ácido, Elétrico, Gélido ou Ígneo), recebe resistência e habilidades elementais em afinidade (disparo 1d10, aura 3 m, empoderamento).',
      },
    ],
    advancedFeatures: [
      {
        id: 'elementalista-adv',
        name: 'Herói Avançado & Mestre do Elemento',
        execution: 'passiva',
        descriptors: ['ELEMENTALISTA'],
        summary: '+1 em um atributo (máx. +5), imunidade ao elemento escolhido e arma/manobra elemental invocada.',
      },
    ],
    talents: [
      { id: 'elementalista-aura-cura', name: 'Aura de Cura Elemental', sourceType: 'path', sourceId: 'elementalista', description: 'Aura elemental passa a curar aliados no início do turno.' },
      { id: 'elementalista-elemento-adicional', name: 'Elemento Adicional', sourceType: 'path', sourceId: 'elementalista', description: 'Aprende a canalizar um segundo elemento.' },
      { id: 'elementalista-frenesi', name: 'Frenesi Elemental', sourceType: 'path', sourceId: 'elementalista', description: '+1d6 dano elemental e aplica Marcado +1 em afinidade.' },
    ],
  },
  {
    id: 'herdeiro-ancestral',
    name: 'Herdeiro Ancestral',
    category: 'mistica',
    packId: 'core',
    summary: 'Desperta sangue antigo de linhagem Demoníaca, Celeste ou Dracônica em seu corpo.',
    initialFeatures: [
      {
        id: 'herdeiro-init',
        name: 'Empoderamento de Linhagem',
        execution: 'acao_bonus',
        epCost: 1,
        descriptors: ['HERDEIRO ANCESTRAL', 'MÁGICO'],
        summary: 'Escolhe Linhagem (Demoníaca, Celeste ou Dracônica) e empodera ataques/habilidades com seu atributo-chave.',
      },
    ],
    advancedFeatures: [
      {
        id: 'herdeiro-adv',
        name: 'Herói Avançado & Herança Aprimorada',
        execution: 'passiva',
        descriptors: ['HERDEIRO ANCESTRAL'],
        summary: '+1 em um atributo (máx. +5) e forma aprimorada da sua linhagem ancestral.',
      },
    ],
    talents: [
      { id: 'herdeiro-conhecimento', name: 'Conhecimento Herdado', sourceType: 'path', sourceId: 'herdeiro-ancestral', description: 'Soma atributo-chave em perícias ligadas à linhagem.' },
      { id: 'herdeiro-heranca-compartilhada', name: 'Herança Compartilhada', sourceType: 'path', sourceId: 'herdeiro-ancestral', description: 'Reação (9 m): soma atributo-chave ao teste de um aliado.' },
      { id: 'herdeiro-imitacao', name: 'Imitação Ancestral', sourceType: 'path', sourceId: 'herdeiro-ancestral', description: 'Reação: impõe desvantagem a um ataque contra você.' },
    ],
  },
  {
    id: 'necromante',
    name: 'Necromante',
    category: 'mistica',
    packId: 'core',
    summary: 'Invoca e comanda Reanimados de ossos com aprimoramentos necromânticos.',
    initialFeatures: [
      {
        id: 'necromante-init',
        name: 'Exército de Ossos & Comandar Corpos',
        execution: 'acao',
        epCost: 1,
        descriptors: ['NECROMANTE', 'NECRÓTICO', 'MÁGICO'],
        summary: 'Invoca criatura morta-viva (Reanimado, 6 m) e comanda ataques (1d8 NECRÓTICO) com melhorias (Caveira Robusta, Sentinela, Ossos Pontudos, etc.).',
      },
    ],
    advancedFeatures: [
      {
        id: 'necromante-adv',
        name: 'Herói Avançado & Necromancia Especializada',
        execution: 'passiva',
        descriptors: ['NECROMANTE'],
        summary: '+1 em um atributo (máx. +5) e controle simultâneo aprimorado de Reanimados.',
      },
    ],
    talents: [
      { id: 'necromante-drenar', name: 'Drenar a Não-Vida', sourceType: 'path', sourceId: 'necromante', description: 'Consome Reanimados em 9 m para recuperar recursos/PV.' },
      { id: 'necromante-explosivo', name: 'Reanimado Explosivo', sourceType: 'path', sourceId: 'necromante', description: 'Reação quando Reanimado cai: explode causando 5d6 NECRÓTICO em área.' },
      { id: 'necromante-protecao-ossea', name: 'Proteção Óssea', sourceType: 'path', sourceId: 'necromante', description: 'Consome Reanimado para criar barreira defensiva.' },
    ],
  },
  {
    id: 'pactuado',
    name: 'Pactuado',
    category: 'mistica',
    packId: 'core',
    summary: 'Selou um pacto com patrono extraplanar em troca de Invocações de Pacto, Arma de Pacto ou Disparo Arcano potencializado.',
    initialFeatures: [
      {
        id: 'pactuado-init',
        name: 'Pacto & Invocações de Pacto',
        execution: 'especial',
        descriptors: ['PACTUADO', 'MÁGICO'],
        summary: 'Escolhe Invocações de Pacto (Arma de Pacto, Disparador Arcano, Conhecedor/Negociador de Pacto, Sniper Arcano 90 m).',
      },
    ],
    advancedFeatures: [
      {
        id: 'pactuado-adv',
        name: 'Herói Avançado & Pacto Reforçado',
        execution: 'passiva',
        descriptors: ['PACTUADO'],
        summary: '+1 em um atributo (máx. +5) e recebe uma Invocação de Pacto adicional.',
      },
    ],
    talents: [
      { id: 'pactuado-arma-drenante', name: 'Arma Drenante', sourceType: 'path', sourceId: 'pactuado', description: '+2 PE [ADICIONA] CURA: recupera 2d6 PV ao acertar ataque de arma.' },
      { id: 'pactuado-marcado', name: 'Marcado pelo Pacto', sourceType: 'path', sourceId: 'pactuado', description: 'Marca alvo em 9 m ampliando ataques contra ele.' },
      { id: 'pactuado-invocacao-adicional', name: 'Invocação Adicional', sourceType: 'path', sourceId: 'pactuado', description: 'Recebe uma Invocação de Pacto adicional.' },
    ],
  },
] as const;
