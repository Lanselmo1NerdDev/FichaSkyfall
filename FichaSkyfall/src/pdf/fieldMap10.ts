import type { AttributeKey, SkillId, SpellLayer, SpellType } from '@/types';

/**
 * Sanitiza texto para WinAnsi (Windows-1252) suportado pelas fontes padrão do PDF.
 * Evita falhas do pdf-lib com emojis, travessões raros, aspas curvas ou símbolos Unicode fora do CP1252.
 */
export function sanitizeWinAnsi(input: string): string {
  if (!input) return '';
  const replaced = input
    .replace(/\r\n/g, '\n')
    .replace(/[\u2018\u2019\u201A]/g, "'")
    .replace(/[\u201C\u201D\u201E]/g, '"')
    .replace(/[\u2013\u2014\u2212]/g, '-')
    .replace(/\u2026/g, '...')
    .replace(/[\u2022\u25CF\u25AA\u00B7]/g, '*')
    .replace(/\u00A0/g, ' ')
    .replace(/\u2192/g, '->')
    .replace(/\u2190/g, '<-')
    .replace(/\u2265/g, '>=')
    .replace(/\u2264/g, '<=')
    .replace(/\u00D7/g, 'x');

  // Mantém ASCII imprimível, quebras de linha e Latin-1 (0xA0..0xFF)
  let out = '';
  for (let i = 0; i < replaced.length; i++) {
    const code = replaced.charCodeAt(i);
    if (
      code === 10 ||
      code === 9 ||
      (code >= 32 && code <= 126) ||
      (code >= 160 && code <= 255)
    ) {
      out += replaced[i];
    }
  }
  return out;
}

export function formatSigned(value: number): string {
  return value >= 0 ? `+${value}` : `${value}`;
}

export const ATTRIBUTE_PDF_FIELDS: Record<
  AttributeKey,
  { value: string; protection: string; opePrefix: string }
> = {
  FOR: { value: 'CampoFor', protection: 'ProtFor', opePrefix: 'ProtFor' },
  DES: { value: 'CampoDes', protection: 'ProtDes', opePrefix: 'ProtDes' },
  CON: { value: 'CampoCon', protection: 'ProtCon', opePrefix: 'ProtCon' },
  INT: { value: 'CampoInt', protection: 'ProtInt', opePrefix: 'ProtInt' },
  SAB: { value: 'CampoSab', protection: 'ProtSab', opePrefix: 'ProtSab' },
  CAR: { value: 'CampoCar', protection: 'ProtCar', opePrefix: 'ProtCar' },
};

/**
 * Mapeamento das 15 perícias fixas da Página 1.
 * ATENÇÃO (Bug #1 do PDF Oficial 1.0): na linha de Percepção (y=270),
 * `PercTot` está posicionado na coluna OUTRO (x=132) e `PercOut` na coluna TOTAL (x=157).
 * Invertemos explicitamente abaixo para o valor aparecer na coluna visual correta.
 */
export const SKILL_PDF_FIELDS: Record<
  SkillId,
  { other: string; total: string; opePrefix: string }
> = {
  apresentacao: { other: 'ApreOut', total: 'ApreTot', opePrefix: 'Apre' },
  arcanismo: { other: 'ArcaOut', total: 'ArcaTot', opePrefix: 'Arca' },
  cultura: { other: 'CultOut', total: 'CultTot', opePrefix: 'Cult' },
  doutrinas: { other: 'DoutOut', total: 'DoutTot', opePrefix: 'Dout' },
  diplomacia: { other: 'DiplOut', total: 'DiplTot', opePrefix: 'Dipl' },
  furtividade: { other: 'FurtOut', total: 'FurtTot', opePrefix: 'Furt' },
  intimidacao: { other: 'IntiOut', total: 'IntiTot', opePrefix: 'Inti' },
  intuicao: { other: 'IntuOut', total: 'IntuTot', opePrefix: 'Intu' },
  medicina: { other: 'MediOut', total: 'MediTot', opePrefix: 'Medi' },
  magitec: { other: 'MagiOut', total: 'MagiTot', opePrefix: 'Magi' },
  malandragem: { other: 'MalaOut', total: 'MalaTot', opePrefix: 'Mala' },
  manipulacao: { other: 'ManiOut', total: 'ManiTot', opePrefix: 'Mani' },
  natureza: { other: 'NatuOut', total: 'NatuTot', opePrefix: 'Natu' },
  // Bug #1 corrigido: campos invertidos no formulário original
  percepcao: { other: 'PercTot', total: 'PercOut', opePrefix: 'Perc' },
  preparo_fisico: { other: 'PrepOut', total: 'PrepTot', opePrefix: 'Prep' },
};

/**
 * Mapeamento das 3 linhas de Aptidão da Página 1 (de cima para baixo).
 * ATENÇÃO (Bug #2 do PDF Oficial 1.0): os dropdowns de aptidão estão numerados de baixo
 * para cima (`Apti3` na linha 1, `Apti2` na linha 2, `Apti1` na linha 3), enquanto
 * `AptiOut1`/`AptiTot1` ficam na linha 1 e `AptiOut3`/`AptiTot3` na linha 3.
 */
export const APTITUDE_PDF_ROWS = [
  { dropdown: 'Apti3', other: 'AptiOut1', total: 'AptiTot1' },
  { dropdown: 'Apti2', other: 'AptiOut2', total: 'AptiTot2' },
  { dropdown: 'Apti1', other: 'AptiOut3', total: 'AptiTot3' },
] as const;

export const OFFICIAL_APTITUDE_OPTIONS = [
  'forja',
  'veneno',
  'pescaria',
  'alquimia',
  'destilação',
  'cartografia',
  'alfaiataria',
  'culinária',
  'pintura',
  'artesanato',
  'navegação',
  'instrumentos musicais',
] as const;

export const PAGE1_FIELDS = {
  // Cabeçalho (muitos widgets compartilhados com páginas 3..8)
  name: 'CampoNome',
  pronouns: 'CampoPronomes',
  level: 'CampoNível',
  className: 'CampoClasse',
  legacy: 'CampoLegado',
  heritage: 'CampoHerança',
  background: 'CampoAntecedente',
  curse: 'CampoMaldicao',
  playerName: 'CampoJogadore',
  // Recursos & Combate
  proficiency: 'Prof',
  initiative: 'CampoIniciativa',
  damageReduction: 'CampoRD',
  displacement: 'CampoDesloc',
  size: 'CampoTamanho',
  catharsis: 'CampoCatarse',
  epCurrent: 'PEAtual',
  epTotal: 'PETotal',
  hpMax: 'CampoPVMax',
  hpCurrent: 'CampoPVAt',
  hpTemp: 'CampoPVTemp',
  hitDieType: 'CampoDadosdeVidaTipo',
  hitDiceTotal: 'CampoDadosdeVidaTotais',
  hitDiceUsed: 'CampoDadosdeVidaUsados',
  // Coluna direita (Traços de Origem)
  legacyTraits: 'Campo de texto 127',
  melancholyName: 'CampoMelancolia',
  melancholyDesc: 'Campo de texto 128',
  heritageTraits: 'Campo de texto 130',
  backgroundTraits: 'Campo de texto 131',
  curseTraits: 'Campo de texto 132',
  // Caixas inferiores e Moedas
  languagesAndProficiencies: 'Campo de texto 126',
  miscEquipment: 'Campo de texto 125',
  pilas: 'Campo de texto 133',
  trocados: 'Campo de texto 134',
  // Pontos de Sombra (5 checkboxes: 3 em cima, 2 em baixo)
  shadowCheckboxes: [
    'Caixa de seleção 59',
    'Caixa de seleção 58',
    'Caixa de seleção 60',
    'Caixa de seleção 62',
    'Caixa de seleção 61',
  ],
  // Testes de Morte (3 checkboxes)
  deathSaveCheckboxes: [
    'Caixa de seleção 63',
    'Caixa de seleção 64',
    'Caixa de seleção 65',
  ],
  // Tabela de Ataques (5 linhas: Nome / Ataque / Dano)
  attackRows: [
    { name: 'Campo de texto 110', attack: 'Campo de texto 111', damage: 'Campo de texto 112' },
    { name: 'Campo de texto 113', attack: 'Campo de texto 114', damage: 'Campo de texto 115' },
    { name: 'Campo de texto 116', attack: 'Campo de texto 117', damage: 'Campo de texto 118' },
    { name: 'Campo de texto 119', attack: 'Campo de texto 120', damage: 'Campo de texto 121' },
    { name: 'Campo de texto 122', attack: 'Campo de texto 123', damage: 'Campo de texto 124' },
  ],
} as const;

export const PAGE2_HEADER_FIELDS = {
  level: 'CampoNível 2',
  className: 'CampoClasse 2',
  path: 'CampoTrilha 2',
  volumeUsed: 'VolAtual',
  volumeMax: 'VolTotal',
  fragmentsUsed: 'FragAtual',
  fragmentsMax: 'FragTotal',
} as const;

/**
 * Sufixos dos 24 cartões de item da Página 2 em ordem visual (esquerda -> direita, cima -> baixo).
 */
export const INVENTORY_SLOT_SUFFIXES: readonly string[] = [
  '', ' 1', ' 2',
  ' 3', ' 4', ' 5',
  ' 6', ' 8', ' 10',
  ' 7', ' 9', ' 11',
  ' 12', ' 14', ' 16',
  ' 13', ' 15', ' 17',
  ' 18', ' 20', ' 22',
  ' 19', ' 21', ' 23',
];

export interface AbilityCardSlot {
  page: 3 | 4 | 5;
  name: string;
  cost: string;
  descriptors: string;
  description: string;
}

/**
 * 27 cartões de Habilidades/Talentos (Páginas 3, 4 e 5) em ordem visual.
 */
export const ABILITY_CARD_SLOTS: readonly AbilityCardSlot[] = [
  // Página 3
  { page: 3, name: 'nome habilidade 37', cost: 'Caixa de combinação 113', descriptors: 'Campo de texto 188', description: 'Campo de texto 189' },
  { page: 3, name: 'nome habilidade 38', cost: 'Caixa de combinação 128', descriptors: 'Campo de texto 238', description: 'Campo de texto 239' },
  { page: 3, name: 'nome habilidade 39', cost: 'Caixa de combinação 129', descriptors: 'Campo de texto 240', description: 'Campo de texto 241' },
  { page: 3, name: 'nome habilidade 40', cost: 'Caixa de combinação 130', descriptors: 'Campo de texto 242', description: 'Campo de texto 243' },
  { page: 3, name: 'nome habilidade 41', cost: 'Caixa de combinação 131', descriptors: 'Campo de texto 244', description: 'Campo de texto 245' },
  { page: 3, name: 'nome habilidade 42', cost: 'Caixa de combinação 132', descriptors: 'Campo de texto 246', description: 'Campo de texto 247' },
  { page: 3, name: 'nome habilidade 43', cost: 'Caixa de combinação 133', descriptors: 'Campo de texto 248', description: 'Campo de texto 249' },
  { page: 3, name: 'nome habilidade 44', cost: 'Caixa de combinação 134', descriptors: 'Campo de texto 250', description: 'Campo de texto 251' },
  { page: 3, name: 'nome habilidade 45', cost: 'Caixa de combinação 135', descriptors: 'Campo de texto 252', description: 'Campo de texto 253' },
  // Página 4
  { page: 4, name: 'nome habilidade 46', cost: 'Caixa de combinação 137', descriptors: 'Campo de texto 254', description: 'Campo de texto 255' },
  { page: 4, name: 'nome habilidade 47', cost: 'Caixa de combinação 138', descriptors: 'Campo de texto 256', description: 'Campo de texto 257' },
  { page: 4, name: 'nome habilidade 48', cost: 'Caixa de combinação 139', descriptors: 'Campo de texto 258', description: 'Campo de texto 259' },
  { page: 4, name: 'nome habilidade 49', cost: 'Caixa de combinação 140', descriptors: 'Campo de texto 260', description: 'Campo de texto 261' },
  { page: 4, name: 'nome habilidade 50', cost: 'Caixa de combinação 141', descriptors: 'Campo de texto 262', description: 'Campo de texto 263' },
  { page: 4, name: 'nome habilidade 51', cost: 'Caixa de combinação 142', descriptors: 'Campo de texto 264', description: 'Campo de texto 265' },
  { page: 4, name: 'nome habilidade 52', cost: 'Caixa de combinação 143', descriptors: 'Campo de texto 266', description: 'Campo de texto 267' },
  { page: 4, name: 'nome habilidade 53', cost: 'Caixa de combinação 144', descriptors: 'Campo de texto 268', description: 'Campo de texto 269' },
  { page: 4, name: 'nome habilidade 54', cost: 'Caixa de combinação 145', descriptors: 'Campo de texto 270', description: 'Campo de texto 271' },
  // Página 5
  { page: 5, name: 'nome habilidade 55', cost: 'Caixa de combinação 147', descriptors: 'Campo de texto 272', description: 'Campo de texto 273' },
  { page: 5, name: 'nome habilidade 56', cost: 'Caixa de combinação 148', descriptors: 'Campo de texto 274', description: 'Campo de texto 275' },
  { page: 5, name: 'nome habilidade 57', cost: 'Caixa de combinação 149', descriptors: 'Campo de texto 276', description: 'Campo de texto 277' },
  { page: 5, name: 'nome habilidade 58', cost: 'Caixa de combinação 150', descriptors: 'Campo de texto 278', description: 'Campo de texto 279' },
  { page: 5, name: 'nome habilidade 59', cost: 'Caixa de combinação 151', descriptors: 'Campo de texto 280', description: 'Campo de texto 281' },
  { page: 5, name: 'nome habilidade 60', cost: 'Caixa de combinação 152', descriptors: 'Campo de texto 282', description: 'Campo de texto 283' },
  { page: 5, name: 'nome habilidade 61', cost: 'Caixa de combinação 153', descriptors: 'Campo de texto 284', description: 'Campo de texto 285' },
  { page: 5, name: 'nome habilidade 62', cost: 'Caixa de combinação 154', descriptors: 'Campo de texto 286', description: 'Campo de texto 287' },
  { page: 5, name: 'nome habilidade 63', cost: 'Caixa de combinação 155', descriptors: 'Campo de texto 288', description: 'Campo de texto 289' },
];

export const ABILITIES_HEADER_PATH_FIELD = 'CampoTrilha';

export const SPELL_PAGE_HEADERS = [
  { page: 6, attr: 'AtributoConj', bonus: 'BonusConj', path: 'CampoTrilha', className: 'CampoClasse', level: 'CampoNível' },
  { page: 7, attr: 'AtributoConj 2', bonus: 'BonusConj 2', path: 'CampoTrilha 3', className: 'CampoClasse 3', level: 'CampoNível 3' },
  { page: 8, attr: 'AtributoConj 3', bonus: 'BonusConj 3', path: 'CampoTrilha 4', className: 'CampoClasse', level: 'CampoNível' },
] as const;

export interface SpellCardSlot {
  page: 6 | 7 | 8;
  name: string;
  cost: string;
  layer: string;
  type: string;
  descriptors: string;
  range: string;
  duration: string;
  description: string;
}

/**
 * 27 cartões de Magias (Páginas 6, 7 e 8) em ordem visual.
 */
export const SPELL_CARD_SLOTS: readonly SpellCardSlot[] = [
  // Página 6
  { page: 6, name: 'nome habilidade 13', cost: 'Caixa de combinação 164', layer: 'Caixa de combinação 165', type: 'Caixa de combinação 166', descriptors: 'Campo de texto 413', range: 'Campo de texto 301', duration: 'Campo de texto 302', description: 'Campo de texto 303' },
  { page: 6, name: 'nome habilidade 14', cost: 'Caixa de combinação 255', layer: 'Caixa de combinação 256', type: 'Caixa de combinação 257', descriptors: 'Campo de texto 414', range: 'Campo de texto 304', duration: 'Campo de texto 305', description: 'Campo de texto 306' },
  { page: 6, name: 'nome habilidade 15', cost: 'Caixa de combinação 258', layer: 'Caixa de combinação 259', type: 'Caixa de combinação 260', descriptors: 'Campo de texto 415', range: 'Campo de texto 307', duration: 'Campo de texto 308', description: 'Campo de texto 309' },
  { page: 6, name: 'nome habilidade 19', cost: 'Caixa de combinação 270', layer: 'Caixa de combinação 271', type: 'Caixa de combinação 272', descriptors: 'Campo de texto 419', range: 'Campo de texto 3019', duration: 'Campo de texto 3020', description: 'Campo de texto 3021' },
  { page: 6, name: 'nome habilidade 20', cost: 'Caixa de combinação 273', layer: 'Caixa de combinação 274', type: 'Caixa de combinação 275', descriptors: 'Campo de texto 420', range: 'Campo de texto 3022', duration: 'Campo de texto 3023', description: 'Campo de texto 3024' },
  { page: 6, name: 'nome habilidade 21', cost: 'Caixa de combinação 276', layer: 'Caixa de combinação 277', type: 'Caixa de combinação 278', descriptors: 'Campo de texto 421', range: 'Campo de texto 3025', duration: 'Campo de texto 3026', description: 'Campo de texto 3027' },
  { page: 6, name: 'nome habilidade 16', cost: 'Caixa de combinação 261', layer: 'Caixa de combinação 262', type: 'Caixa de combinação 263', descriptors: 'Campo de texto 416', range: 'Campo de texto 3010', duration: 'Campo de texto 3011', description: 'Campo de texto 3012' },
  { page: 6, name: 'nome habilidade 17', cost: 'Caixa de combinação 264', layer: 'Caixa de combinação 265', type: 'Caixa de combinação 266', descriptors: 'Campo de texto 417', range: 'Campo de texto 3013', duration: 'Campo de texto 3014', description: 'Campo de texto 3015' },
  { page: 6, name: 'nome habilidade 18', cost: 'Caixa de combinação 267', layer: 'Caixa de combinação 268', type: 'Caixa de combinação 269', descriptors: 'Campo de texto 418', range: 'Campo de texto 3016', duration: 'Campo de texto 3017', description: 'Campo de texto 3018' },
  // Página 7
  { page: 7, name: 'nome habilidade 22', cost: 'Caixa de combinação 279', layer: 'Caixa de combinação 280', type: 'Caixa de combinação 281', descriptors: 'Campo de texto 422', range: 'Campo de texto 3028', duration: 'Campo de texto 3029', description: 'Campo de texto 3030' },
  { page: 7, name: 'nome habilidade 25', cost: 'Caixa de combinação 288', layer: 'Caixa de combinação 289', type: 'Caixa de combinação 290', descriptors: 'Campo de texto 425', range: 'Campo de texto 3037', duration: 'Campo de texto 3038', description: 'Campo de texto 3039' },
  { page: 7, name: 'nome habilidade 28', cost: 'Caixa de combinação 297', layer: 'Caixa de combinação 298', type: 'Caixa de combinação 299', descriptors: 'Campo de texto 428', range: 'Campo de texto 3046', duration: 'Campo de texto 3047', description: 'Campo de texto 3048' },
  { page: 7, name: 'nome habilidade 24', cost: 'Caixa de combinação 285', layer: 'Caixa de combinação 286', type: 'Caixa de combinação 287', descriptors: 'Campo de texto 424', range: 'Campo de texto 3034', duration: 'Campo de texto 3035', description: 'Campo de texto 3036' },
  { page: 7, name: 'nome habilidade 27', cost: 'Caixa de combinação 294', layer: 'Caixa de combinação 295', type: 'Caixa de combinação 296', descriptors: 'Campo de texto 427', range: 'Campo de texto 3043', duration: 'Campo de texto 3044', description: 'Campo de texto 3045' },
  { page: 7, name: 'nome habilidade 30', cost: 'Caixa de combinação 303', layer: 'Caixa de combinação 304', type: 'Caixa de combinação 305', descriptors: 'Campo de texto 430', range: 'Campo de texto 3052', duration: 'Campo de texto 3053', description: 'Campo de texto 3054' },
  { page: 7, name: 'nome habilidade 23', cost: 'Caixa de combinação 282', layer: 'Caixa de combinação 283', type: 'Caixa de combinação 284', descriptors: 'Campo de texto 423', range: 'Campo de texto 3031', duration: 'Campo de texto 3032', description: 'Campo de texto 3033' },
  { page: 7, name: 'nome habilidade 26', cost: 'Caixa de combinação 291', layer: 'Caixa de combinação 292', type: 'Caixa de combinação 293', descriptors: 'Campo de texto 426', range: 'Campo de texto 3040', duration: 'Campo de texto 3041', description: 'Campo de texto 3042' },
  { page: 7, name: 'nome habilidade 29', cost: 'Caixa de combinação 300', layer: 'Caixa de combinação 301', type: 'Caixa de combinação 302', descriptors: 'Campo de texto 429', range: 'Campo de texto 3049', duration: 'Campo de texto 3050', description: 'Campo de texto 3051' },
  // Página 8
  { page: 8, name: 'nome habilidade 31', cost: 'Caixa de combinação 306', layer: 'Caixa de combinação 307', type: 'Caixa de combinação 308', descriptors: 'Campo de texto 431', range: 'Campo de texto 3055', duration: 'Campo de texto 3056', description: 'Campo de texto 3057' },
  { page: 8, name: 'nome habilidade 34', cost: 'Caixa de combinação 315', layer: 'Caixa de combinação 316', type: 'Caixa de combinação 317', descriptors: 'Campo de texto 434', range: 'Campo de texto 3064', duration: 'Campo de texto 3065', description: 'Campo de texto 3066' },
  { page: 8, name: 'nome habilidade 64', cost: 'Caixa de combinação 324', layer: 'Caixa de combinação 325', type: 'Caixa de combinação 326', descriptors: 'Campo de texto 437', range: 'Campo de texto 3073', duration: 'Campo de texto 3074', description: 'Campo de texto 3075' },
  { page: 8, name: 'nome habilidade 33', cost: 'Caixa de combinação 312', layer: 'Caixa de combinação 313', type: 'Caixa de combinação 314', descriptors: 'Campo de texto 433', range: 'Campo de texto 3061', duration: 'Campo de texto 3062', description: 'Campo de texto 3063' },
  { page: 8, name: 'nome habilidade 36', cost: 'Caixa de combinação 321', layer: 'Caixa de combinação 322', type: 'Caixa de combinação 323', descriptors: 'Campo de texto 436', range: 'Campo de texto 3070', duration: 'Campo de texto 3071', description: 'Campo de texto 3072' },
  { page: 8, name: 'nome habilidade 66', cost: 'Caixa de combinação 330', layer: 'Caixa de combinação 331', type: 'Caixa de combinação 332', descriptors: 'Campo de texto 439', range: 'Campo de texto 3079', duration: 'Campo de texto 3080', description: 'Campo de texto 3081' },
  { page: 8, name: 'nome habilidade 32', cost: 'Caixa de combinação 309', layer: 'Caixa de combinação 310', type: 'Caixa de combinação 311', descriptors: 'Campo de texto 432', range: 'Campo de texto 3058', duration: 'Campo de texto 3059', description: 'Campo de texto 3060' },
  { page: 8, name: 'nome habilidade 35', cost: 'Caixa de combinação 318', layer: 'Caixa de combinação 319', type: 'Caixa de combinação 320', descriptors: 'Campo de texto 435', range: 'Campo de texto 3067', duration: 'Campo de texto 3068', description: 'Campo de texto 3069' },
  { page: 8, name: 'nome habilidade 65', cost: 'Caixa de combinação 327', layer: 'Caixa de combinação 328', type: 'Caixa de combinação 329', descriptors: 'Campo de texto 438', range: 'Campo de texto 3076', duration: 'Campo de texto 3077', description: 'Campo de texto 3078' },
];

export const SPELL_LAYER_TO_PDF: Record<SpellLayer, string> = {
  truque: 'Truque',
  superficial: 'Superficial',
  rasa: 'Rasa',
  profunda: 'Profunda',
};

export const SPELL_TYPE_TO_PDF: Record<SpellType, string> = {
  ofensivo: 'Ofensiva',
  utilitario: 'Utilitária',
  controle: 'Controle',
};

export const SPELLCASTING_ATTR_TO_PDF = {
  INT: 'Inteligência',
  SAB: 'Sabedoria',
  CAR: 'Carisma',
} as const;
