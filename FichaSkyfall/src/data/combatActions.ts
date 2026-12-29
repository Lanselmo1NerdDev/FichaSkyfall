import type {
  ActionExecution,
  AttributeKey,
  SkillId,
  SkyfallSheet,
  TalentDefinition,
} from '@/types';
import { OFFICIAL_TALENT_ABILITY_CARDS } from './core/officialAbilityCards';

export interface CombatActionEntry {
  id: string;
  name: string;
  /** Execução principal exibida no cartão */
  execution: ActionExecution;
  /** Todas as execuções em que esta ação aparece no filtro (ex.: Ação Ardilosa -> Ação e Ação Bônus) */
  executions: readonly ActionExecution[];
  /** Rótulo curto extra (ex.: "Movimento", "Ação / Ação Bônus") */
  executionNote?: string;
  summary: string;
  /** Badges dinâmicos derivados da ficha (ex.: "+3 m no salto (Bufonin)", "Escalada 9 m") */
  badges?: string[];
  /** Botão de rolagem rápida opcional vinculada a uma perícia */
  quickRoll?: {
    skillId: SkillId;
    attribute: AttributeKey;
    label: string;
  };
}

const MOUNT_KEYWORDS_REGEX =
  /\b(montaria|cavalo|p[oô]nei|mula|burro|alpaca|lib[eé]lula|t[oó]ptero|grifo|sela|corcel|camelo|lobo de montaria)\b/i;

function formatMeters(val: number): string {
  const rounded = Math.round(val * 10) / 10;
  return `${String(rounded).replace('.', ',')} m`;
}

/**
 * Detecta se a personagem possui acesso a montaria (estilo, herança, trilha, magia ou item no inventário).
 */
export function hasCharacterMount(sheet: SkyfallSheet): boolean {
  if (
    sheet.fightingStyleId === 'estilo-montado' ||
    sheet.heritageFightingStyleId === 'estilo-montado'
  ) {
    return true;
  }
  if (sheet.heritageId === 'walshie-alpavaleiro') return true;
  if (sheet.pathIds.includes('cavaleiro-toptero')) return true;
  if (sheet.spellIds.includes('montaria-arcana')) return true;
  if (
    (sheet.session.activeEffects ?? []).some(
      (e) => e.sourceId === 'montaria-arcana'
    )
  ) {
    return true;
  }
  return sheet.inventory.some(
    (item) =>
      MOUNT_KEYWORDS_REGEX.test(item.name) ||
      (item.description ? MOUNT_KEYWORDS_REGEX.test(item.description) : false)
  );
}

/**
 * Infere o tipo de execução de um Talento para filtros e exibição na aba Habilidades & Talentos.
 */
export function resolveTalentExecution(talent: TalentDefinition): ActionExecution {
  if (talent.ability?.execution) return talent.ability.execution;
  const officialCard = OFFICIAL_TALENT_ABILITY_CARDS[talent.id];
  if (officialCard?.execution) return officialCard.execution;

  const desc = talent.description.trim();
  if (/^rea[cç][aã]o\b|\brea[cç][aã]o\s*\(/i.test(desc)) return 'reacao';
  if (/^a[cç][aã]o\s+b[oô]nus\b|\ba[cç][aã]o\s+b[oô]nus\s*\(/i.test(desc)) {
    return 'acao_bonus';
  }
  if (/^a[cç][aã]o\s+livre\b|\ba[cç][aã]o\s+livre\s*\(/i.test(desc)) {
    return 'acao_livre';
  }
  if (/^ritual\b|^especial\b|\bminutos?\b|\bhoras?\b/i.test(desc)) {
    return 'especial';
  }
  if (/^a[cç][aã]o\s*\(/i.test(desc)) return 'acao';
  return 'passiva';
}

/**
 * Constrói dinamicamente a lista de "Outras Ações de Combate" adaptada à ficha atual
 * (bônus de salto, escalada, Ação Ardilosa, Língua Versátil, poções no inventário, montaria etc.).
 */
export function buildOtherCombatActions(sheet: SkyfallSheet): CombatActionEntry[] {
  const displacement = sheet.computed.effectiveDisplacement;
  const prof = sheet.computed.proficiencyBonus;
  const hasAcaoArdilosa = (sheet.computed.classLevelsMap.especialista ?? 0) >= 3;
  const isBufonin = sheet.heritageId === 'anuro-bufonin';
  const hasForcaAnuro = (sheet.session.activeEffects ?? []).some(
    (e) => e.sourceId === 'forca-anuro'
  );
  const hasDeslocamentoPerigoso = sheet.talentIds.includes(
    'anuro-deslocamento-perigoso'
  );
  const climbSpeed = sheet.computed.specialMovements?.escalada;
  const swimSpeed = sheet.computed.specialMovements?.natacao;
  const flySpeed = sheet.computed.specialMovements?.voo;
  const isAnuro = sheet.legacyId === 'anuro';
  const hasMount = hasCharacterMount(sheet);

  const potionCount = sheet.inventory.reduce((sum, item) => {
    if (/po[cç][aã]o|elixir/i.test(item.name)) {
      return sum + item.quantity;
    }
    return sum;
  }, 0);

  // Saltar: bônus dinâmicos de Bufonin (+3 m) e Força Anuro (×3)
  const jumpBadges: string[] = [];
  if (isBufonin) {
    jumpBadges.push('+3 m no salto (Bufonin)');
  }
  if (hasForcaAnuro) {
    jumpBadges.push('Salto ×3 (Força Anuro)');
  }
  if (hasDeslocamentoPerigoso) {
    jumpBadges.push('+1d8 dano em ataque durante salto');
  }

  const jumpSummaryParts = [
    'Usa seu deslocamento para saltar obstáculos ou vãos (em altura ou distância). Pode exigir teste de Preparo Físico (FOR) em saltos difíceis ou acima da distância normal.',
  ];
  if (isBufonin && hasForcaAnuro) {
    jumpSummaryParts.push(
      'Com Bufonin (+3 m) e Força Anuro (×3), sua distância de salto está ampliada.'
    );
  } else if (isBufonin) {
    jumpSummaryParts.push('Herança Bufonin: adiciona +3 m à distância de seus saltos.');
  } else if (hasForcaAnuro) {
    jumpSummaryParts.push('Magia Força Anuro ativa: salta o triplo da distância normal.');
  }

  // Escalar: mostra velocidade própria quando houver (ex.: Ranin 9 m, Aspecto Aracnoide)
  const climbBadges: string[] = [];
  if (typeof climbSpeed === 'number' && climbSpeed > 0) {
    climbBadges.push(`Escalada ${formatMeters(climbSpeed)}`);
  } else {
    climbBadges.push('Custo 2× movimento');
  }
  if (hasDeslocamentoPerigoso) {
    climbBadges.push('+1d8 dano durante escalada');
  }

  const climbSummary =
    typeof climbSpeed === 'number' && climbSpeed > 0
      ? `Você possui deslocamento de escalada de ${formatMeters(climbSpeed)}, movendo-se em superfícies verticais sem custo dobrado (superfícies escorregadias ainda podem pedir Preparo Físico).`
      : 'Cada 1,5 m escalado custa 3 m do seu deslocamento. Superfícies íngremes, lisas ou sob pressão podem exigir um teste de Preparo Físico (FOR).';

  const tacticalExecutions: readonly ActionExecution[] = hasAcaoArdilosa
    ? ['acao', 'acao_bonus']
    : ['acao'];

  const actions: CombatActionEntry[] = [
    {
      id: 'combat-saltar',
      name: 'Saltar',
      execution: 'acao_livre',
      executions: ['acao_livre'],
      executionNote: 'Movimento',
      summary: jumpSummaryParts.join(' '),
      ...(jumpBadges.length > 0 ? { badges: jumpBadges } : {}),
      quickRoll: {
        skillId: 'preparo_fisico',
        attribute: 'FOR',
        label: 'Preparo Físico',
      },
    },
    {
      id: 'combat-escalar',
      name: 'Escalar',
      execution: 'acao_livre',
      executions: ['acao_livre'],
      executionNote: 'Movimento',
      summary: climbSummary,
      badges: climbBadges,
      quickRoll: {
        skillId: 'preparo_fisico',
        attribute: 'FOR',
        label: 'Preparo Físico',
      },
    },
    {
      id: 'combat-ajudar',
      name: 'Ajudar',
      execution: 'acao',
      executions: ['acao'],
      summary:
        'Auxilia um aliado a realizar uma tarefa ou distrai um inimigo adjacente: o aliado recebe vantagem no próximo teste de atributo ou ataque compatível até o início do seu próximo turno.',
      badges: ['Concede Vantagem'],
    },
    {
      id: 'combat-desengajar',
      name: 'Desengajar',
      execution: 'acao',
      executions: tacticalExecutions,
      ...(hasAcaoArdilosa ? { executionNote: 'Ação ou Ação Bônus (Ação Ardilosa)' } : {}),
      summary:
        'Seu movimento pelo restante deste turno não provoca Ataques de Oportunidade.',
      badges: hasAcaoArdilosa
        ? ['Sem Ataque de Oportunidade', 'Ação Bônus (Ação Ardilosa)']
        : ['Sem Ataque de Oportunidade'],
    },
    {
      id: 'combat-correr',
      name: 'Correr',
      execution: 'acao',
      executions: tacticalExecutions,
      ...(hasAcaoArdilosa ? { executionNote: 'Ação ou Ação Bônus (Ação Ardilosa)' } : {}),
      summary: `Recebe deslocamento adicional igual ao seu deslocamento efetivo (+${formatMeters(displacement)}) neste turno.`,
      badges: [
        `+${formatMeters(displacement)} neste turno`,
        ...(hasAcaoArdilosa ? ['Ação Bônus (Ação Ardilosa)'] : []),
        ...(sheet.heritageId === 'draco-verdes'
          ? ['Ignora terreno difícil (Dom Guilherme)']
          : []),
      ],
    },
    {
      id: 'combat-esconder-se',
      name: 'Esconder-se',
      execution: 'acao',
      executions: tacticalExecutions,
      ...(hasAcaoArdilosa ? { executionNote: 'Ação ou Ação Bônus (Ação Ardilosa)' } : {}),
      summary:
        'Quando tiver cobertura ou ocultação, faz um teste de Furtividade (DES) para tentar ficar escondido dos inimigos na cena.',
      ...(hasAcaoArdilosa ? { badges: ['Ação Bônus (Ação Ardilosa)'] } : {}),
      quickRoll: {
        skillId: 'furtividade',
        attribute: 'DES',
        label: 'Furtividade',
      },
    },
    {
      id: 'combat-esquivar-se',
      name: 'Esquivar-se',
      execution: 'acao',
      executions: ['acao'],
      summary:
        'Concentra-se totalmente em evitar golpes: até o início do seu próximo turno, você fica Protegido contra ataques de inimigos que consiga ver (desvantagem para atacarem você).',
      badges: ['Fica Protegido'],
    },
    {
      id: 'combat-preparar-acao',
      name: 'Preparar uma Ação',
      execution: 'acao',
      executions: ['acao', 'reacao'],
      executionNote: 'Ação → dispara com Reação',
      summary:
        'Define um gatilho perceptível e uma ação (ou movimento) para executar usando sua Reação quando o gatilho acontecer antes do início do seu próximo turno.',
      badges: ['Usa Reação no gatilho'],
    },
    {
      id: 'combat-primeiros-socorros',
      name: 'Prestar Primeiros Socorros',
      execution: 'acao',
      executions: ['acao'],
      summary:
        'Estabiliza uma criatura adjacente com 0 PV (teste de Medicina CD 10 ou usando um Kit de Primeiros Socorros) ou trata ferimentos/sangramentos imediatos.',
      quickRoll: {
        skillId: 'medicina',
        attribute: 'SAB',
        label: 'Medicina',
      },
    },
    {
      id: 'combat-atrasar-iniciativa',
      name: 'Atrasar sua Iniciativa',
      execution: 'acao_livre',
      executions: ['acao_livre'],
      summary:
        'No início do seu turno, escolhe agir depois de outra criatura ou em um valor mais baixo na ordem de iniciativa pelo restante da cena.',
    },
    {
      id: 'combat-beber-pocao',
      name: 'Beber Poção',
      execution: 'acao_bonus',
      executions: ['acao_bonus', 'acao'],
      executionNote: 'Ação Bônus (em si) · Ação (em aliado)',
      summary:
        'Consome uma poção ou elixir que esteja acessível (ou usa uma Ação para administrar em um aliado adjacente).',
      ...(potionCount > 0
        ? {
            badges: [
              `${potionCount} ${potionCount === 1 ? 'poção/elixir' : 'poções/elixires'} na mochila`,
            ],
          }
        : {}),
    },
    {
      id: 'combat-procurar',
      name: 'Procurar',
      execution: 'acao',
      executions: ['acao'],
      summary:
        'Dedica sua atenção para localizar criaturas escondidas, armadilhas, passagens ou detalhes importantes na cena.',
      quickRoll: {
        skillId: 'percepcao',
        attribute: 'SAB',
        label: 'Percepção',
      },
    },
  ];

  if (hasMount) {
    const hasMountedStyle =
      sheet.fightingStyleId === 'estilo-montado' ||
      sheet.heritageFightingStyleId === 'estilo-montado';
    const mountBadges: string[] = [];
    if (hasMountedStyle) {
      mountBadges.push('Estilo Combate Montado');
    }
    if (sheet.pathIds.includes('cavaleiro-toptero')) {
      mountBadges.push('Cavaleiro Tóptero');
    }
    if (sheet.heritageId === 'walshie-alpavaleiro') {
      mountBadges.push('Alpavaleiro');
    }
    actions.push({
      id: 'combat-montar-desmontar',
      name: 'Montar e Desmontar',
      execution: 'acao_livre',
      executions: ['acao_livre'],
      executionNote: 'Movimento (metade do deslocamento)',
      summary:
        hasMountedStyle
          ? 'Sobe ou desce de sua montaria adjacente com facilidade (Estilo de Combate Montado) e acessa os benefícios táticos de combate montado.'
          : 'Sobe ou desce de uma montaria adjacente gastando metade do seu deslocamento (1× por turno).',
      ...(mountBadges.length > 0 ? { badges: mountBadges } : {}),
    });
  }

  const otherBadges: string[] = [];
  if (isAnuro) {
    otherBadges.push(`Língua Versátil: +${prof} Sacar/Manipular livre/turno`);
    if (sheet.talentIds.includes('anuro-linguada-mortal')) {
      otherBadges.push('Linguada Mortal: +2 PE ataque secundário (arma LEVE, 1×/turno)');
    }
  }
  if (sheet.heritageId === 'elfe-sem-corte') {
    otherBadges.push('Graça Titânica: vantagem em testes para manter o equilíbrio');
  }
  if (typeof swimSpeed === 'number' && swimSpeed > 0) {
    otherBadges.push(`Natação ${formatMeters(swimSpeed)}`);
  }
  if (typeof flySpeed === 'number' && flySpeed > 0) {
    otherBadges.push(`Voo ${formatMeters(flySpeed)}`);
  }

  actions.push({
    id: 'combat-outros',
    name: 'Outros (Interagir, Sacar/Guardar, Levantar-se)',
    execution: 'acao_livre',
    executions: ['acao_livre', 'acao'],
    executionNote: 'Ação Livre / Movimento / Ação',
    summary: isAnuro
      ? `Sacar/Guardar ou Manipular Item (Ação Livre — com Língua Versátil você faz +${prof} vezes extras por turno), falar frases curtas (Ação Livre), levantar-se quando Caído (metade do deslocamento) ou usar objetos complexos do cenário (Ação).`
      : 'Sacar/Guardar ou Manipular 1 Item (Ação Livre, 1×/turno), falar frases curtas (Ação Livre), levantar-se quando Caído (metade do deslocamento) ou interagir com mecanismos e objetos complexos do cenário (Ação).',
    ...(otherBadges.length > 0 ? { badges: otherBadges } : {}),
  });

  return actions;
}
