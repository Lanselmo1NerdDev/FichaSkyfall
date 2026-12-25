import type {
  AbilityBlock,
  AbilityModification,
  ActionExecution,
  DiceRollResult,
  DiceRollSpec,
  SpellDefinition,
} from '@/types';
import type { Roll20FormatOptions, Roll20RollContext } from './types';

/**
 * Nomes exatos dos slots de modificação 1..10 na ficha oficial da CapyCat Games.
 * ATENÇÃO: o slot 8 possui o typo oficial `eigth` no `ficha.html` e no rolltemplate `actspell`.
 */
export const ROLL20_MOD_SLOTS = [
  { check: 'modcheckone', cost: 'customod_actions', kind: 'tipomod_actions', desc: 'description_actions', tplCost: 'customod_actions', tplKind: 'tipomod_actions', tplDesc: 'description_actions', showCost: 'customod_show', showKind: 'tipomod_show', showDesc: 'description_show' },
  { check: 'modchecktwo', cost: 'customodtwo_actions', kind: 'tipomodtwo_actions', desc: 'descriptiontwo_actions', tplCost: 'customodtwo', tplKind: 'tipomodtwo', tplDesc: 'descriptiontwo', showCost: 'customodtwo_show', showKind: 'tipomodtwo_show', showDesc: 'descriptiontwo_show' },
  { check: 'modcheckthree', cost: 'customodthree_actions', kind: 'tipomodthree_actions', desc: 'descriptionthree_actions', tplCost: 'customodthree', tplKind: 'tipomodthree', tplDesc: 'descriptionthree', showCost: 'customodthree_show', showKind: 'tipomodthree_show', showDesc: 'descriptionthree_show' },
  { check: 'modcheckfour', cost: 'customodfour_actions', kind: 'tipomodfour_actions', desc: 'descriptionfour_actions', tplCost: 'customodfour', tplKind: 'tipomodfour', tplDesc: 'descriptionfour', showCost: 'customodfour_show', showKind: 'tipomodfour_show', showDesc: 'descriptionfour_show' },
  { check: 'modcheckfive', cost: 'customodfive_actions', kind: 'tipomodfive_actions', desc: 'descriptionfive_actions', tplCost: 'customodfive', tplKind: 'tipomodfive', tplDesc: 'descriptionfive', showCost: 'customodfive_show', showKind: 'tipomodfive_show', showDesc: 'descriptionfive_show' },
  { check: 'modchecksix', cost: 'customodsix_actions', kind: 'tipomodsix_actions', desc: 'descriptionsix_actions', tplCost: 'customodsix', tplKind: 'tipomodsix', tplDesc: 'descriptionsix', showCost: 'customodsix_show', showKind: 'tipomodsix_show', showDesc: 'descriptionsix_show' },
  { check: 'modcheckseven', cost: 'customodseven_actions', kind: 'tipomodseven_actions', desc: 'descriptionseven_actions', tplCost: 'customodseven', tplKind: 'tipomodseven', tplDesc: 'descriptionseven', showCost: 'customodseven_show', showKind: 'tipomodseven_show', showDesc: 'descriptionseven_show' },
  { check: 'modcheckeigth', cost: 'customodeigth_actions', kind: 'tipomodeigth_actions', desc: 'descriptioneigth_actions', tplCost: 'customodeigth', tplKind: 'tipomodeigth', tplDesc: 'descriptioneigth', showCost: 'customodeigth_show', showKind: 'tipomodeigth_show', showDesc: 'descriptioneigth_show' },
  { check: 'modchecknine', cost: 'customodnine_actions', kind: 'tipomodnine_actions', desc: 'descriptionnine_actions', tplCost: 'customodnine', tplKind: 'tipomodnine', tplDesc: 'descriptionnine', showCost: 'customodnine_show', showKind: 'tipomodnine_show', showDesc: 'descriptionnine_show' },
  { check: 'modcheckten', cost: 'customodten_actions', kind: 'tipomodten_actions', desc: 'descriptionten_actions', tplCost: 'customodten', tplKind: 'tipomodten', tplDesc: 'descriptionten', showCost: 'customodten_show', showKind: 'tipomodten_show', showDesc: 'descriptionten_show' },
] as const;

export const EXECUTION_TO_ROLL20_TIPOACAO: Record<ActionExecution, string> = {
  acao: 'Acao',
  acao_bonus: 'Bonus',
  acao_livre: 'Livre',
  passiva: 'Passiva',
  reacao: 'Reacao',
  especial: 'Acao',
};

export function mapEpCostToRoll20Select(
  epCost?: number,
  repeatableCost?: boolean
): string {
  if (repeatableCost) return 'rep';
  if (!epCost || epCost <= 0) return '-';
  if (epCost >= 5) return '5PE';
  return `${epCost}PE`;
}

/**
 * Sanitiza texto para uso seguro dentro de `{{campo=valor}}` em Roll Templates do Roll20,
 * impedindo que chaves duplas ou quebras de linha corrompam o parser do chat.
 */
export function escapeRoll20TemplateValue(value: string): string {
  return value
    .replace(/\r?\n+/g, ' · ')
    .replace(/\{\{/g, '(')
    .replace(/\}\}/g, ')')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

/** Sanitiza rótulo de inline roll `[TAG]` (não pode conter `[` ou `]`). */
function sanitizeInlineTag(label: string): string {
  return label
    .replace(/[[\]{}]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 36);
}

function formatSigned(n: number): string {
  return n >= 0 ? `+${n}` : `${n}`;
}

function appendSignedTerm(terms: string[], value: number, tag: string): void {
  if (value === 0) return;
  const safeTag = sanitizeInlineTag(tag);
  if (terms.length === 0) {
    terms.push(`${value}[${safeTag}]`);
  } else if (value > 0) {
    terms.push(`+ ${value}[${safeTag}]`);
  } else {
    terms.push(`- ${Math.abs(value)}[${safeTag}]`);
  }
}

function buildTemplateCommand(
  templateName: string,
  fields: Array<[string, string | undefined]>,
  whisper = false
): string {
  const prefix = whisper ? '/w gm ' : '';
  const parts: string[] = [`${prefix}&{template:${templateName}}`];
  for (const [key, rawValue] of fields) {
    if (rawValue === undefined || rawValue === '') continue;
    parts.push(`{{${key}=${rawValue}}}`);
  }
  return parts.join(' ');
}

/**
 * Constrói uma expressão inline do Roll20 (`[[...]]`) que avalia para o valor EXATO
 * já rolado na bandeja do FichaSkyfall, preservando a composição transparente no tooltip.
 */
export function buildMirroredInlineRoll(result: DiceRollResult): string {
  const terms: string[] = [];

  if (result.diceGroups && result.diceGroups.length > 0) {
    for (const group of result.diceGroups) {
      const labelPart = group.label ? `${group.label} ` : '';
      const tag = `${labelPart}${group.diceCount}d${group.diceSides}:${group.rolls.join(',')}`;
      if (terms.length === 0) {
        terms.push(`${group.subtotal}[${sanitizeInlineTag(tag)}]`);
      } else {
        terms.push(`+ ${group.subtotal}[${sanitizeInlineTag(tag)}]`);
      }
    }
  } else {
    const sides = result.diceSides ?? 20;
    const count = result.diceCount ?? 1;
    let baseTag: string;
    if (sides === 20 && count === 1) {
      const rollsInfo =
        result.rolls.length > 1
          ? `${result.advantage === 'advantage' ? 'Vant' : 'Desv'}:${result.rolls.join(',')}`
          : `d20:${result.chosenRoll}`;
      if (result.isCriticalHit) {
        baseTag = `NAT 20 ${rollsInfo}`;
      } else if (result.isCriticalMiss) {
        baseTag = `NAT 1 ${rollsInfo}`;
      } else {
        baseTag = rollsInfo;
      }
    } else {
      const rollsInfo =
        result.rolls.length > 0 ? `:${result.rolls.join(',')}` : '';
      baseTag = `${count}d${sides}${rollsInfo}`;
    }
    terms.push(`${result.chosenRoll}[${sanitizeInlineTag(baseTag)}]`);
  }

  if (result.bonusDiceRolls && result.bonusDiceRolls.length > 0) {
    for (const bonus of result.bonusDiceRolls) {
      const detail =
        bonus.rolls.length > 0
          ? `${bonus.label}:${bonus.rolls.join(',')}`
          : bonus.label;
      appendSignedTerm(terms, bonus.subtotal, detail);
    }
  }

  appendSignedTerm(terms, result.modifier, 'MOD');

  if (result.catharsisInterventions && result.catharsisInterventions.length > 0) {
    for (const c of result.catharsisInterventions) {
      const signed = c.mode === 'add' ? c.dieRoll : -c.dieRoll;
      appendSignedTerm(terms, signed, 'Catarse');
    }
  }

  if (terms.length === 0) {
    return `[[${result.total}]]`;
  }
  return `[[${terms.join(' ')}]]`;
}

function buildRollMetaNotes(
  result: DiceRollResult,
  context: Roll20RollContext
): string {
  const badges: string[] = [];

  if (result.isCriticalHit) badges.push('⚡ Crítico Natural (20)!');
  if (result.isCriticalMiss) badges.push('💀 Falha Crítica (1)!');
  if (result.triggeredAmplify && result.amplifyThreshold) {
    const bonus = result.amplifyDamageFormula
      ? ` (+${result.amplifyDamageFormula})`
      : '';
    badges.push(`✨ Ampliar ${result.amplifyThreshold}+ ativado${bonus}`);
  }
  if (result.advantage === 'advantage') {
    badges.push(
      result.rolls.length > 2
        ? `Vantagem (${result.rolls.length}d20: ${result.rolls.join(', ')})`
        : `Vantagem (${result.rolls.join(', ')})`
    );
  } else if (result.advantage === 'disadvantage') {
    badges.push(
      result.rolls.length > 2
        ? `Desvantagem (${result.rolls.length}d20: ${result.rolls.join(', ')})`
        : `Desvantagem (${result.rolls.join(', ')})`
    );
  }
  if (result.catharsisInterventions.length > 0) {
    const cText = result.catharsisInterventions
      .map((c) => (c.mode === 'add' ? `+${c.dieRoll}` : `-${c.dieRoll}`))
      .join(', ');
    badges.push(`Catarse (${cText})`);
  }
  if (result.appliedEffectLabels && result.appliedEffectLabels.length > 0) {
    badges.push(`Efeitos: ${result.appliedEffectLabels.join(', ')}`);
  }
  if (context.catharsisNote) {
    badges.push(context.catharsisNote);
  }

  return escapeRoll20TemplateValue(badges.join(' · '));
}

/**
 * Formata um `DiceRollResult` já rolado na bandeja do FichaSkyfall para envio ao chat do Roll20,
 * usando o Roll Template oficial da CapyCat correspondente ao tipo de rolagem:
 * - `attack` / `damage` → `&{template:atkdmg}`
 * - `test` / `custom` → `&{template:skillroll}`
 * - `catharsis` → `&{template:characteristic}`
 */
export function formatMirroredRollForRoll20(
  result: DiceRollResult,
  context: Roll20RollContext,
  options: Roll20FormatOptions = {}
): string {
  const whisper = Boolean(options.whisper);
  const useOfficial = options.useOfficialTemplate !== false;
  const charName = escapeRoll20TemplateValue(context.characterName);
  const label = escapeRoll20TemplateValue(result.label);
  const inlineRoll = buildMirroredInlineRoll(result);
  const metaNotes = buildRollMetaNotes(result, context);

  if (!useOfficial) {
    return buildTemplateCommand(
      'default',
      [
        ['name', `${charName} — ${label}`],
        ['Resultado', inlineRoll],
        [
          'Tipo de Dano',
          result.kind === 'damage' ? result.damageType : undefined,
        ],
        ['Detalhes', metaNotes || undefined],
      ],
      whisper
    );
  }

  if (result.kind === 'attack') {
    const modLabel = formatSigned(result.modifier);
    return buildTemplateCommand(
      'atkdmg',
      [
        ['character_name', charName],
        ['rname', label],
        ['mod', modLabel],
        ['attack', '1'],
        ['r1', inlineRoll],
        ['range', context.range ? escapeRoll20TemplateValue(context.range) : undefined],
        ['desc', metaNotes || undefined],
        ['globaldamage', '[[0]]'],
      ],
      whisper
    );
  }

  if (result.kind === 'damage') {
    const typeParts = [result.damageType ?? 'Dano'];
    if (context.isCriticalDamage) typeParts.push('(Crítico)');
    return buildTemplateCommand(
      'atkdmg',
      [
        ['character_name', charName],
        ['rname', label],
        ['damage', '1'],
        ['dmg1flag', '1'],
        ['dmg1', inlineRoll],
        ['dmg1type', escapeRoll20TemplateValue(typeParts.join(' '))],
        ['desc', metaNotes || undefined],
        ['globaldamage', '[[0]]'],
      ],
      whisper
    );
  }

  if (result.kind === 'catharsis') {
    return buildTemplateCommand(
      'characteristic',
      [
        ['character_name', charName],
        ['name', label],
        [
          'description',
          metaNotes ? `${inlineRoll} · ${metaNotes}` : `Resultado: ${inlineRoll}`,
        ],
      ],
      whisper
    );
  }

  // 'test' (atributo, perícia, aptidão, iniciativa) ou 'custom'
  return buildTemplateCommand(
    'skillroll',
    [
      ['character', charName],
      ['pericia', label],
      ['rolagem', inlineRoll],
      ['reroll', metaNotes || undefined],
    ],
    whisper
  );
}

function doubleDiceInFormula(formula: string): string {
  return formula.replace(/(\d+)d(\d+)/gi, (_, count: string, sides: string) => {
    return `${Number.parseInt(count, 10) * 2}d${sides}`;
  });
}

/**
 * Modo Nativo Roll20 (padrão, com Dados 3D): traduz um `DiceRollSpec` para fórmulas roladas
 * diretamente pelo servidor QuantumRoll do Roll20, disparando os Dados 3D na mesa,
 * usando os Roll Templates oficiais da CapyCat e suportando `&{tracker}` na iniciativa.
 */
export function formatNativeRollForRoll20(
  spec: DiceRollSpec,
  context: Roll20RollContext,
  options: Roll20FormatOptions = {}
): string {
  const whisper = Boolean(options.whisper);
  const useOfficial = options.useOfficialTemplate !== false;
  const charName = escapeRoll20TemplateValue(context.characterName);
  const label = escapeRoll20TemplateValue(spec.label);

  const terms: string[] = [];
  if (spec.kind === 'damage' && spec.damageDiceFormula) {
    const baseFormula = spec.isCriticalDamage
      ? doubleDiceInFormula(spec.damageDiceFormula.trim())
      : spec.damageDiceFormula.trim();
    terms.push(baseFormula);
    if (spec.includeAmplifyDamage && spec.amplifyDamageFormula) {
      const ampFormula = spec.isCriticalDamage
        ? doubleDiceInFormula(spec.amplifyDamageFormula.trim())
        : spec.amplifyDamageFormula.trim();
      terms.push(`+ ${ampFormula}[Ampliar]`);
    }
    if (spec.extraDamageDice) {
      for (const extra of spec.extraDamageDice) {
        const raw = extra.formula.trim().replace(/^\+/, '');
        const dmgFormula = spec.isCriticalDamage ? doubleDiceInFormula(raw) : raw;
        const tag = extra.label ? `[${sanitizeInlineTag(extra.label)}]` : '';
        terms.push(`+ ${dmgFormula}${tag}`);
      }
    }
  } else {
    const sides = spec.diceSides ?? (spec.kind === 'catharsis' ? 6 : 20);
    const count = spec.diceCount ?? 1;
    const adv = spec.advantage ?? 'normal';
    const extra = spec.extraAdvantageDice ?? 0;

    if (sides === 20 && count === 1) {
      if (adv === 'advantage') {
        terms.push(`${2 + extra}d20kh1cs>20`);
      } else if (adv === 'disadvantage') {
        terms.push(`${2 + extra}d20kl1cs>20`);
      } else {
        terms.push('1d20cs>20');
      }
    } else {
      terms.push(`${count}d${sides}`);
    }
    appendSignedTerm(terms, spec.modifier, 'MOD');
  }

  if (spec.bonusDice) {
    for (const bd of spec.bonusDice) {
      const formula = bd.formula.trim().replace(/^\+/, '');
      const tag = bd.label ? `[${sanitizeInlineTag(bd.label)}]` : '';
      terms.push(`+ ${formula}${tag}`);
    }
  }

  if (context.isInitiative && options.sendToTracker) {
    terms.push('&{tracker}');
  }

  const inlineRoll = `[[${terms.join(' ')}]]`;

  const noteParts: string[] = [];
  if (spec.kind === 'attack' && spec.amplifyThreshold) {
    const ampBonus = spec.amplifyDamageFormula
      ? `: +${spec.amplifyDamageFormula}`
      : '';
    noteParts.push(`Ampliar ${spec.amplifyThreshold}+${ampBonus}`);
  }
  if (spec.advantage === 'advantage') {
    noteParts.push(
      spec.extraAdvantageDice
        ? `Vantagem (${2 + spec.extraAdvantageDice}d20)`
        : 'Vantagem'
    );
  } else if (spec.advantage === 'disadvantage') {
    noteParts.push(
      spec.extraAdvantageDice
        ? `Desvantagem (${2 + spec.extraAdvantageDice}d20)`
        : 'Desvantagem'
    );
  }
  if (spec.appliedEffectLabels && spec.appliedEffectLabels.length > 0) {
    noteParts.push(`Efeitos: ${spec.appliedEffectLabels.join(', ')}`);
  }
  if (context.catharsisNote) {
    noteParts.push(context.catharsisNote);
  }
  const metaNote =
    noteParts.length > 0
      ? escapeRoll20TemplateValue(noteParts.join(' · '))
      : undefined;

  if (!useOfficial) {
    return buildTemplateCommand(
      'default',
      [
        ['name', `${charName} — ${label}`],
        ['Rolagem', inlineRoll],
        [
          'Tipo de Dano',
          spec.kind === 'damage' ? spec.damageType : undefined,
        ],
        ['Detalhes', metaNote],
      ],
      whisper
    );
  }

  if (spec.kind === 'attack') {
    return buildTemplateCommand(
      'atkdmg',
      [
        ['character_name', charName],
        ['rname', label],
        ['mod', formatSigned(spec.modifier)],
        ['attack', '1'],
        ['r1', inlineRoll],
        ['range', context.range ? escapeRoll20TemplateValue(context.range) : undefined],
        ['desc', metaNote],
        ['globaldamage', '[[0]]'],
      ],
      whisper
    );
  }

  if (spec.kind === 'damage') {
    const typeParts = [spec.damageType ?? 'Dano'];
    if (spec.isCriticalDamage || context.isCriticalDamage) {
      typeParts.push('(Crítico)');
    }
    if (spec.includeAmplifyDamage) {
      typeParts.push('(Ampliar)');
    }
    return buildTemplateCommand(
      'atkdmg',
      [
        ['character_name', charName],
        ['rname', label],
        ['damage', '1'],
        ['dmg1flag', '1'],
        ['dmg1', inlineRoll],
        ['dmg1type', escapeRoll20TemplateValue(typeParts.join(' '))],
        ['desc', metaNote],
        ['globaldamage', '[[0]]'],
      ],
      whisper
    );
  }

  if (spec.kind === 'catharsis') {
    return buildTemplateCommand(
      'characteristic',
      [
        ['character_name', charName],
        ['name', label],
        [
          'description',
          metaNote ? `${inlineRoll} · ${metaNote}` : `Catarse: ${inlineRoll}`,
        ],
      ],
      whisper
    );
  }

  return buildTemplateCommand(
    'skillroll',
    [
      ['character', charName],
      ['pericia', label],
      ['rolagem', inlineRoll],
      ['reroll', metaNote],
    ],
    whisper
  );
}

function appendModificationsToTemplateFields(
  fields: Array<[string, string | undefined]>,
  modifications?: AbilityModification[]
): void {
  if (!modifications || modifications.length === 0) return;
  fields.push(['modificacoes', '1']);
  const maxSlots = Math.min(modifications.length, ROLL20_MOD_SLOTS.length);
  for (let i = 0; i < maxSlots; i++) {
    const mod = modifications[i];
    const slot = ROLL20_MOD_SLOTS[i];
    if (!mod || !slot) continue;
    fields.push([slot.check, '[[1]]']);
    fields.push([slot.tplCost, escapeRoll20TemplateValue(mod.costLabel)]);
    const kindLabel =
      mod.kind === 'AMPLIAR' && mod.amplifyThreshold
        ? `AMPLIAR ${mod.amplifyThreshold}+`
        : mod.kind;
    fields.push([slot.tplKind, escapeRoll20TemplateValue(kindLabel)]);
    fields.push([slot.tplDesc, escapeRoll20TemplateValue(mod.text)]);
  }
}

/**
 * Formata uma habilidade (`AbilityBlock`) para o Roll Template oficial `&{template:actspell}` da CapyCat.
 */
export function formatAbilityCardForRoll20(
  characterName: string,
  ability: AbilityBlock,
  options: Roll20FormatOptions = {}
): string {
  const whisper = Boolean(options.whisper);
  const useOfficial = options.useOfficialTemplate !== false;
  const charName = escapeRoll20TemplateValue(characterName);
  const tipoAcao = EXECUTION_TO_ROLL20_TIPOACAO[ability.execution];
  const custo = mapEpCostToRoll20Select(ability.epCost, ability.repeatableCost);
  const descriptors = ability.descriptors.join(', ');

  if (!useOfficial) {
    return buildTemplateCommand(
      'default',
      [
        ['name', `${charName} — ${escapeRoll20TemplateValue(ability.name)}`],
        ['Execução', `${tipoAcao} (${custo})`],
        ['Descritores', descriptors ? escapeRoll20TemplateValue(descriptors) : undefined],
        ['Efeito', escapeRoll20TemplateValue(ability.effect ?? ability.summary)],
      ],
      whisper
    );
  }

  const fields: Array<[string, string | undefined]> = [
    ['character_name', charName],
    ['tipoacao', tipoAcao],
    ['nameaction', escapeRoll20TemplateValue(ability.name)],
    ['custoacao', custo],
    ['descritores_actions', descriptors ? escapeRoll20TemplateValue(descriptors) : undefined],
    ['info_actions', ability.epCost && ability.epCost > 5 ? `Custo real: ${ability.epCost} PE` : undefined],
    ['alcance_actions', ability.range ? escapeRoll20TemplateValue(ability.range) : undefined],
    ['alvo_actions', ability.target ? escapeRoll20TemplateValue(ability.target) : undefined],
    ['duracao_actions', ability.duration ? escapeRoll20TemplateValue(ability.duration) : undefined],
    ['gatilho_actions', ability.trigger ? escapeRoll20TemplateValue(ability.trigger) : undefined],
    ['ataque_actions', ability.attack ? escapeRoll20TemplateValue(ability.attack) : undefined],
    ['acerto_actions', ability.hit ? escapeRoll20TemplateValue(ability.hit) : undefined],
    ['erro_actions', ability.miss ? escapeRoll20TemplateValue(ability.miss) : undefined],
    ['efeito_actions', escapeRoll20TemplateValue(ability.effect ?? ability.summary)],
    ['especial_actions', ability.special ? escapeRoll20TemplateValue(ability.special) : undefined],
  ];

  appendModificationsToTemplateFields(fields, ability.modifications);
  return buildTemplateCommand('actspell', fields, whisper);
}

/**
 * Formata uma magia (`SpellDefinition`) para o Roll Template oficial `&{template:actspell}` da CapyCat.
 */
export function formatSpellCardForRoll20(
  characterName: string,
  spell: SpellDefinition,
  options: Roll20FormatOptions = {}
): string {
  const whisper = Boolean(options.whisper);
  const useOfficial = options.useOfficialTemplate !== false;
  const charName = escapeRoll20TemplateValue(characterName);
  const tipoAcao = EXECUTION_TO_ROLL20_TIPOACAO[spell.execution];
  const custo = mapEpCostToRoll20Select(spell.epCost, false);
  const descriptors = [spell.layer.toUpperCase(), ...spell.descriptors].join(', ');

  if (!useOfficial) {
    return buildTemplateCommand(
      'default',
      [
        ['name', `${charName} — ${escapeRoll20TemplateValue(spell.name)}`],
        ['Magia', `${spell.layer} · ${tipoAcao} (${spell.epCost} PE)`],
        ['Alcance / Duração', escapeRoll20TemplateValue(`${spell.range} · ${spell.duration}`)],
        ['Efeito', escapeRoll20TemplateValue(spell.description)],
      ],
      whisper
    );
  }

  const fields: Array<[string, string | undefined]> = [
    ['character_name', charName],
    ['tipoacao', tipoAcao],
    ['nameaction', escapeRoll20TemplateValue(spell.name)],
    ['custoacao', custo],
    ['descritores_actions', escapeRoll20TemplateValue(descriptors)],
    ['info_actions', spell.epCost > 5 ? `Custo real: ${spell.epCost} PE` : undefined],
    ['alcance_actions', escapeRoll20TemplateValue(spell.range)],
    ['alvo_actions', spell.target ? escapeRoll20TemplateValue(spell.target) : undefined],
    ['duracao_actions', escapeRoll20TemplateValue(spell.duration)],
    ['component_actions', spell.components ? escapeRoll20TemplateValue(spell.components) : undefined],
    ['efeito_actions', escapeRoll20TemplateValue(spell.description)],
  ];

  appendModificationsToTemplateFields(fields, spell.modifications);
  return buildTemplateCommand('actspell', fields, whisper);
}

/**
 * Formata uma característica / nota / traço no Roll Template `&{template:characteristic}`.
 */
export function formatCharacteristicCardForRoll20(
  characterName: string,
  name: string,
  description: string,
  options: Roll20FormatOptions = {}
): string {
  const whisper = Boolean(options.whisper);
  const useOfficial = options.useOfficialTemplate !== false;
  const charName = escapeRoll20TemplateValue(characterName);

  if (!useOfficial) {
    return buildTemplateCommand(
      'default',
      [
        ['name', `${charName} — ${escapeRoll20TemplateValue(name)}`],
        ['Descrição', escapeRoll20TemplateValue(description)],
      ],
      whisper
    );
  }

  return buildTemplateCommand(
    'characteristic',
    [
      ['character_name', charName],
      ['name', escapeRoll20TemplateValue(name)],
      ['description', escapeRoll20TemplateValue(description)],
    ],
    whisper
  );
}
