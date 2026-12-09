import type { SkillDefinition, SkillId } from '@/types';

export const CORE_SKILLS: readonly SkillDefinition[] = [
  {
    id: 'apresentacao',
    name: 'Apresentação',
    defaultAttribute: 'CAR',
    description:
      'Trato com público ao performar (música, dança, atuação, narrativa) e postura social.',
  },
  {
    id: 'arcanismo',
    name: 'Arcanismo',
    defaultAttribute: 'INT',
    description:
      'Domínio do Arcanum, magias, itens mágicos, símbolos esotéricos e cosmologia de Opath.',
  },
  {
    id: 'cultura',
    name: 'Cultura',
    defaultAttribute: 'INT',
    description:
      'Sociedade, atualidades, história, costumes e noções culturais ao redor de Opath.',
  },
  {
    id: 'diplomacia',
    name: 'Diplomacia',
    defaultAttribute: 'CAR',
    description:
      'Persuasão, negociação, etiqueta e relações político-diplomáticas.',
  },
  {
    id: 'doutrinas',
    name: 'Doutrinas',
    defaultAttribute: 'INT',
    alternateAttributes: ['SAB'],
    description:
      'Religião, liturgia, teologia, Deusas, Titãs, mitos, rituais e símbolos divinos.',
  },
  {
    id: 'furtividade',
    name: 'Furtividade',
    defaultAttribute: 'DES',
    description:
      'Esgueirar-se, passar despercebido, mover-se silenciosamente e ocultar objetos.',
  },
  {
    id: 'intimidacao',
    name: 'Intimidação',
    defaultAttribute: 'CAR',
    alternateAttributes: ['FOR'],
    description: 'Ameaçar, coagir ou cooptar alguém por presença ou força.',
  },
  {
    id: 'intuicao',
    name: 'Intuição',
    defaultAttribute: 'SAB',
    description:
      'Determinar intenções, notar mentiras, prever movimentos e percepção lógica.',
  },
  {
    id: 'magitec',
    name: 'Magitec',
    defaultAttribute: 'INT',
    description:
      'Estudo, ofício e construção de engenhocas e tecnologia baseada em magia. Também funciona como Aptidão.',
  },
  {
    id: 'malandragem',
    name: 'Malandragem',
    defaultAttribute: 'DES',
    alternateAttributes: ['CAR'],
    description:
      'Contatos urbanos, virar-se nas ruas, prestidigitação, arrombar portas e sabotar mecanismos.',
  },
  {
    id: 'manipulacao',
    name: 'Manipulação',
    defaultAttribute: 'CAR',
    description: 'Manipular a verdade e pessoas, mentir e trapacear sem ser notado.',
  },
  {
    id: 'medicina',
    name: 'Medicina',
    defaultAttribute: 'INT',
    alternateAttributes: ['SAB'],
    description:
      'Primeiros socorros, necrópsia, doenças, ferimentos, medicamentos e cura.',
  },
  {
    id: 'natureza',
    name: 'Natureza',
    defaultAttribute: 'INT',
    alternateAttributes: ['SAB'],
    description:
      'Ambiente natural, terrenos, plantas, animais, rastreamento, sobrevivência e adestramento.',
  },
  {
    id: 'percepcao',
    name: 'Percepção',
    defaultAttribute: 'SAB',
    alternateAttributes: ['INT'],
    description:
      'Detectar, ouvir, notar presenças, procurar pistas e investigar textos ou cenas.',
  },
  {
    id: 'preparo_fisico',
    name: 'Preparo Físico',
    defaultAttribute: 'FOR',
    alternateAttributes: ['DES', 'CON'],
    description:
      'Agilidade, resistência, condicionamento, saltos, corridas, natação, escalada e acrobacias.',
  },
] as const;

export const SKILLS_BY_ID: Record<SkillId, SkillDefinition> = CORE_SKILLS.reduce(
  (acc, skill) => {
    acc[skill.id] = skill;
    return acc;
  },
  {} as Record<SkillId, SkillDefinition>
);

export const STANDARD_APTITUDES: readonly string[] = [
  'Alquimia',
  'Alfaiataria',
  'Artesanato',
  'Cartografia',
  'Culinária',
  'Destilação',
  'Forja',
  'Instrumentos Musicais (Cordas)',
  'Instrumentos Musicais (Percussão)',
  'Instrumentos Musicais (Sopro)',
  'Navegação (Aérea)',
  'Navegação (Aquática)',
  'Navegação (Terrestre)',
  'Pescaria',
  'Pintura',
  'Veneno',
] as const;

export const OPATH_LANGUAGES: readonly string[] = [
  'Comum',
  'Abissal',
  'Anuri',
  'Bo',
  'Celestial',
  'Dracônico',
  'Élfico',
  'Feérico',
  'Kia',
  'Kishi',
  'Tôranio',
  'Vampy',
] as const;
