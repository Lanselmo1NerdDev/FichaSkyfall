export type SheetColorSchemeId =
  | 'default'
  | 'book-indigo'
  | 'book-crimson'
  | 'obsidian-gold'
  | 'frost-steel'
  | 'glacial-crystal'
  | 'emerald-codex'
  | 'leather-grimoire'
  | 'skyfall-sunset';

export interface SheetPalettePreview {
  bg: string;
  surface: string;
  primary: string;
  accent: string;
  ribbon: string;
}

export interface SheetColorSchemeDefinition {
  id: SheetColorSchemeId;
  name: string;
  subtitle: string;
  reference: string;
  lightPreview: SheetPalettePreview;
  darkPreview: SheetPalettePreview;
}

export const SHEET_COLOR_SCHEMES: readonly SheetColorSchemeDefinition[] = [
  {
    id: 'default',
    name: 'Ameixa (Padrão)',
    subtitle: 'Pergaminho & Eclipse',
    reference: 'Identidade oficial do Livro Básico de Skyfall RPG',
    lightPreview: {
      bg: '#efeae0',
      surface: '#faf7f1',
      primary: '#591f4c',
      accent: '#732962',
      ribbon: '#e3d6e0',
    },
    darkPreview: {
      bg: '#170a14',
      surface: '#23111f',
      primary: '#742c64',
      accent: '#e1bed8',
      ribbon: '#dfd1dc',
    },
  },
  {
    id: 'book-indigo',
    name: 'Índigo do Livro',
    subtitle: 'Pergaminho & Azul Noturno',
    reference: 'Capítulo 2 — Criando Personagens / Maldições e Catarse',
    lightPreview: {
      bg: '#f1efe9',
      surface: '#faf9f5',
      primary: '#1e224a',
      accent: '#2e3570',
      ribbon: '#c7c5d9',
    },
    darkPreview: {
      bg: '#0e1124',
      surface: '#171c36',
      primary: '#354185',
      accent: '#c5cbe8',
      ribbon: '#d4d8ee',
    },
  },
  {
    id: 'book-crimson',
    name: 'Carmesim de Opath',
    subtitle: 'Pergaminho & Vinho Real',
    reference: 'Capítulo 6 — O Continente de Opath / Travessia Ihaka',
    lightPreview: {
      bg: '#f1ece6',
      surface: '#faf7f3',
      primary: '#6d0b0e',
      accent: '#8c161b',
      ribbon: '#dec4c7',
    },
    darkPreview: {
      bg: '#1a090b',
      surface: '#270f12',
      primary: '#991b22',
      accent: '#f0c2c5',
      ribbon: '#edd1d4',
    },
  },
  {
    id: 'obsidian-gold',
    name: 'Obsidiana & Ouro',
    subtitle: 'Grafite Estelar & Ouro Antigo',
    reference: 'Logo oficial de Skyfall RPG em preto e dourado',
    lightPreview: {
      bg: '#f4f0e6',
      surface: '#fbf9f3',
      primary: '#1f2229',
      accent: '#8a6520',
      ribbon: '#efe0ba',
    },
    darkPreview: {
      bg: '#101216',
      surface: '#191c22',
      primary: '#d6b067',
      accent: '#e8c780',
      ribbon: '#f0dfb8',
    },
  },
  {
    id: 'frost-steel',
    name: 'Geada & Aço',
    subtitle: 'Névoa Prata, Aço & Latão',
    reference: 'Livro de Aventuras — pedra gelada, aço-ardósia e ouro pálido',
    lightPreview: {
      bg: '#e3e7eb',
      surface: '#f3f6f8',
      primary: '#1f3044',
      accent: '#304c6b',
      ribbon: '#d4dee8',
    },
    darkPreview: {
      bg: '#0f1722',
      surface: '#172332',
      primary: '#2d4a6b',
      accent: '#e2c675',
      ribbon: '#cbd6e2',
    },
  },
  {
    id: 'glacial-crystal',
    name: 'Cristal Glacial',
    subtitle: 'Neve & Ciano Congelado',
    reference: 'Logo temática de Gelo — azul-glacial e cristal luminoso',
    lightPreview: {
      bg: '#ebf4fa',
      surface: '#f7fbfe',
      primary: '#0a5684',
      accent: '#0f74ac',
      ribbon: '#cde8fa',
    },
    darkPreview: {
      bg: '#071724',
      surface: '#0d2234',
      primary: '#1577b0',
      accent: '#8ad6ff',
      ribbon: '#d0ecff',
    },
  },
  {
    id: 'emerald-codex',
    name: 'Códice Esmeralda',
    subtitle: 'Verde-Petróleo & Jade',
    reference: 'Códice de Aventuras Vol. 1 — caixas petróleo e menta-marfim',
    lightPreview: {
      bg: '#efece5',
      surface: '#f8f7f3',
      primary: '#08494a',
      accent: '#0d6866',
      ribbon: '#cbe0dc',
    },
    darkPreview: {
      bg: '#071718',
      surface: '#0d2426',
      primary: '#0f6b6c',
      accent: '#8ae5d6',
      ribbon: '#cfe8e4',
    },
  },
  {
    id: 'leather-grimoire',
    name: 'Grimório de Couro',
    subtitle: 'Couro Café & Cobre Gravado',
    reference: 'Logos marrons e capa de grimório em couro e bronze',
    lightPreview: {
      bg: '#f1e9dc',
      surface: '#faf5ec',
      primary: '#744716',
      accent: '#8c551a',
      ribbon: '#e8d6bc',
    },
    darkPreview: {
      bg: '#17100b',
      surface: '#241810',
      primary: '#8e5a22',
      accent: '#dda054',
      ribbon: '#eddac0',
    },
  },
  {
    id: 'skyfall-sunset',
    name: 'A Queda',
    subtitle: 'Roxo Abissal & Brasa Solar',
    reference: 'Capa Playtest 0.92 — pilares violetas e céu em chamas',
    lightPreview: {
      bg: '#f5eae2',
      surface: '#fdf8f4',
      primary: '#b82d1f',
      accent: '#c94218',
      ribbon: '#f9d5c3',
    },
    darkPreview: {
      bg: '#140a22',
      surface: '#1e0f33',
      primary: '#c83428',
      accent: '#ff824f',
      ribbon: '#fcd9c8',
    },
  },
] as const;

const SCHEME_IDS = new Set<string>(SHEET_COLOR_SCHEMES.map((s) => s.id));

export function isValidSheetColorScheme(
  value: unknown
): value is SheetColorSchemeId {
  return typeof value === 'string' && SCHEME_IDS.has(value);
}

export function getSheetColorScheme(
  id?: string
): SheetColorSchemeDefinition {
  return (
    SHEET_COLOR_SCHEMES.find((s) => s.id === id) ?? SHEET_COLOR_SCHEMES[0]!
  );
}
