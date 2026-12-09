import type { ConditionDefinition } from '@/types';

export const CORE_CONDITIONS: readonly ConditionDefinition[] = [
  {
    id: 'agarrado',
    name: 'Agarrado',
    description:
      'Está Contido. Termina se quem agarra ficar Incapacitado, se afastar do alcance ou se vencer teste oposto de FOR com uma ação.',
  },
  {
    id: 'agarrando',
    name: 'Agarrando',
    description:
      'Deslocamento reduzido pela metade enquanto arrasta a criatura agarrada; ocupa ao menos uma mão.',
  },
  {
    id: 'amedrontado',
    name: 'Amedrontado',
    description:
      'Desvantagem em testes de atributo e ataque; não pode se mover por vontade própria para perto da fonte do medo.',
  },
  {
    id: 'atordoado',
    name: 'Atordoado',
    description:
      'Incapacitado, não pode se mover, falha automaticamente em testes de FOR e DES e está Desprotegido.',
  },
  {
    id: 'caido',
    name: 'Caído',
    description:
      'Só rasteja até levantar (ação bônus + 3 m). Desvantagem em ataques; ataques a até 1,5 m contra você têm vantagem (à distância têm desvantagem).',
  },
  {
    id: 'contido',
    name: 'Contido',
    description:
      'Deslocamento torna-se 0 m, desvantagem em ataques, não realiza componentes somáticos e está Desprotegido (físico).',
  },
  {
    id: 'desprotegido',
    name: 'Desprotegido',
    description:
      'Ataques contra a Proteção indicada (ou todas) são realizados com vantagem. Anulada por Protegido.',
  },
  {
    id: 'desorientado',
    name: 'Desorientado',
    description:
      'Desprotegido; desvantagem em testes de sentidos e em todos os ataques realizados.',
  },
  {
    id: 'em_chamas',
    name: 'Em Chamas',
    description:
      'Possui contador (inicia em 1). Sofre 1d6 ÍGNEO por contador no início do turno; contador aumenta +1 ao fim do turno. Ação para apagar.',
  },
  {
    id: 'encantado',
    name: 'Encantado',
    description:
      'Não pode atacar ou atingir quem o encantou; o encantador tem vantagem em interações sociais contra você.',
  },
  {
    id: 'envenenado',
    name: 'Envenenado',
    description: 'Desvantagem em todos os testes.',
  },
  {
    id: 'incapacitado',
    name: 'Incapacitado',
    description: 'Não pode realizar ações ou reações.',
  },
  {
    id: 'inconsciente',
    name: 'Inconsciente',
    description:
      'Incapacitado, larga itens, fica Caído e Desprotegido. Ataques em área físicos têm sucesso automático; acertos a até 1,5 m são críticos.',
  },
  {
    id: 'inspirado',
    name: 'Inspirado',
    description:
      'Sob efeito de uma habilidade com descritor INSPIRAÇÃO (apenas um efeito por vez; dura até o final da cena se não especificado).',
  },
  {
    id: 'invisivel',
    name: 'Invisível',
    description:
      'Não pode ser vista sem magia ou sentido especial. Fica Protegido e tem vantagem em ataques.',
  },
  {
    id: 'marcado',
    name: 'Marcado',
    description:
      'Acompanhada de contador (+1 por aplicação na cena) referenciado por habilidades; desaparece ao final da cena.',
  },
  {
    id: 'machucada',
    name: 'Machucada',
    description:
      'Criatura com PV atuais iguais ou menores que a metade dos seus PV máximos.',
  },
  {
    id: 'paralisado',
    name: 'Paralisado',
    description:
      'Incapacitado, não se move nem fala, está Desprotegido e acertos a até 1,5 m são críticos.',
  },
  {
    id: 'petrificado',
    name: 'Petrificado',
    description:
      'Incapacitado, Desprotegido, resistência a todos os danos, imune a veneno e doenças, peso ×10.',
  },
  {
    id: 'protegido',
    name: 'Protegido',
    description:
      'Ataques contra a Proteção indicada (ou todas) são realizados com desvantagem. Anulada por Desprotegido.',
  },
  {
    id: 'provocado',
    name: 'Provocado',
    description:
      'Desvantagem em ataques contra outras criaturas que não quem o provocou; atacar outro alvo dá 2 PE temporários ou recarga ao provocador.',
  },
] as const;
