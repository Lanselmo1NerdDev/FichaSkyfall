(() => {
  const CONTENT_SOURCE = 'ficha-skyfall-r20-content';
  const PAGE_SOURCE = 'ficha-skyfall-r20-page';

  const SHADOW_CHECKS = [
    'shadowcheck_um',
    'shadowcheck_dois',
    'shadowcheck_tres',
    'shadowcheck_quatro',
    'shadowcheck_cinco',
  ];

  const SESSION_STATE_ATTRS = new Set([
    'pvatuais',
    'pvtemporario',
    'character_enfase_atual',
    'character_enfase_temporaria',
    'character_catarse',
    'dadosdevidaatuais',
    'pontos_de_sombra',
    ...SHADOW_CHECKS,
    'deathcheck_um',
    'deathcheck_dois',
    'deathcheck_tres',
    'trocado',
    'pila',
    'kilo',
  ]);

  const TOKEN_BAR_ATTRS = new Set([
    'pvatuais',
    'pvtemporario',
    'character_enfase_atual',
    'character_enfase_temporaria',
    'pontos_de_sombra',
  ]);

  /** @type {Set<string>} */
  const watchedCharacterIds = new Set();
  /** @type {Map<string, number>} */
  const suppressEmitUntilByChar = new Map();

  function postToContent(payload) {
    window.postMessage({ source: PAGE_SOURCE, ...payload }, '*');
  }

  function detectOfficialSkyfallSheet() {
    try {
      if (typeof window.CHARSHEET_NAME === 'string') {
        if (window.CHARSHEET_NAME.toLowerCase().includes('skyfall')) {
          return true;
        }
      }
      if (
        typeof window.customcharsheet_data !== 'undefined' &&
        window.customcharsheet_data?.rolltemplates
      ) {
        const t = window.customcharsheet_data.rolltemplates;
        if (t.skillroll && t.atkdmg && t.actspell) return true;
      }
      if (typeof window.customcharsheet_html === 'string') {
        const decoded = atob(window.customcharsheet_html);
        if (
          decoded.includes('sheet-rolltemplate-skillroll') &&
          decoded.includes('sheet-rolltemplate-atkdmg')
        ) {
          return true;
        }
      }
    } catch {
      // Fallback conservador: assume oficial se a mesa usar Skyfall
    }
    return true;
  }

  function canCurrentUserEditCharacter(character) {
    if (window.is_gm) return true;
    const controlledBy = String(character.get('controlledby') || '');
    if (!controlledBy) return false;
    const parts = controlledBy.split(',').map((s) => s.trim());
    if (parts.includes('all')) return true;
    const currentPlayerId = window.d20_player_id || window.currentPlayer?.id;
    return Boolean(currentPlayerId && parts.includes(String(currentPlayerId)));
  }

  async function loadCharacterAttributes(character) {
    if (!character || !character.attribs) return;
    if (!character.attribs.backboneFirebase && typeof window.BackboneFirebase === 'function') {
      character.attribs.backboneFirebase = new window.BackboneFirebase(
        character.attribs
      );
      await character.attribs.backboneFirebase.reference.once('value');
    }
  }

  function upsertAttribute(character, name, current, max = '') {
    const strCurrent = String(current ?? '');
    const strMax = max === undefined || max === null ? '' : String(max);
    let attr = character.attribs.find((a) => a.attributes?.name === name);

    if (attr) {
      let changed = false;
      if (String(attr.get('current') ?? '') !== strCurrent) {
        attr.set('current', strCurrent);
        changed = true;
      }
      if (strMax !== '' && String(attr.get('max') ?? '') !== strMax) {
        attr.set('max', strMax);
        changed = true;
      }
      if (changed) {
        attr.save();
      }
    } else {
      attr = character.attribs.create({
        name,
        current: strCurrent,
        max: strMax,
      });
    }

    if (attr && TOKEN_BAR_ATTRS.has(name) && typeof character.updateTokensByName === 'function') {
      try {
        character.updateTokensByName(name, attr.id);
      } catch {
        // Ignora caso não existam tokens vinculados
      }
    }

    return attr;
  }

  function generateRoll20RowId() {
    const chars =
      '-0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ_abcdefghijklmnopqrstuvwxyz';
    let id = '-';
    const bytes = new Uint8Array(19);
    crypto.getRandomValues(bytes);
    for (let i = 0; i < 19; i++) {
      id += chars[bytes[i] % chars.length];
    }
    return id;
  }

  function findCharacter(roll20CharId, characterName) {
    if (!window.Campaign?.characters) return null;
    if (roll20CharId) {
      const byId = window.Campaign.characters.get(roll20CharId);
      if (byId) return byId;
    }
    if (characterName) {
      const normalized = characterName.toLowerCase().trim();
      return (
        window.Campaign.characters.find(
          (c) => String(c.attributes?.name || '').toLowerCase().trim() === normalized
        ) || null
      );
    }
    return null;
  }

  function parseNumeric(val) {
    const n = Number.parseInt(String(val ?? ''), 10);
    return Number.isNaN(n) ? null : n;
  }

  function attachBidirectionalWatcher(character) {
    if (!character || watchedCharacterIds.has(character.id)) return;
    watchedCharacterIds.add(character.id);

    character.attribs.on('change', (changedAttr) => {
      const attrName = changedAttr?.get?.('name');
      if (!attrName) return;

      const suppressUntil = suppressEmitUntilByChar.get(character.id) || 0;
      if (Date.now() < suppressUntil) return;

      const watchedNames = new Set([
        'pvatuais',
        'pvtemporario',
        'character_enfase_atual',
        'character_enfase_temporaria',
        'pontos_de_sombra',
        ...SHADOW_CHECKS,
      ]);
      if (!watchedNames.has(attrName)) return;

      const vitals = {};

      if (attrName === 'pvatuais' || attrName === 'pvtemporario') {
        const pvAttr = character.attribs.find((a) => a.attributes?.name === 'pvatuais');
        const maxHp =
          parseNumeric(pvAttr?.get('max')) ??
          parseNumeric(
            character.attribs.find((a) => a.attributes?.name === 'pontosdevida')?.get('current')
          );
        const totalDisplayed = parseNumeric(pvAttr?.get('current'));
        const explicitTemp = parseNumeric(
          character.attribs.find((a) => a.attributes?.name === 'pvtemporario')?.get('current')
        );

        if (totalDisplayed !== null) {
          if (maxHp !== null && totalDisplayed > maxHp) {
            vitals.currentHp = maxHp;
            vitals.tempHp = totalDisplayed - maxHp;
          } else {
            vitals.currentHp = Math.max(0, totalDisplayed);
            if (attrName === 'pvatuais') {
              vitals.tempHp = 0;
            } else if (explicitTemp !== null) {
              vitals.tempHp = Math.max(0, explicitTemp);
            }
          }
        }
      }

      if (
        attrName === 'character_enfase_atual' ||
        attrName === 'character_enfase_temporaria'
      ) {
        const epAttr = character.attribs.find(
          (a) => a.attributes?.name === 'character_enfase_atual'
        );
        const maxEp =
          parseNumeric(epAttr?.get('max')) ??
          parseNumeric(
            character.attribs
              .find((a) => a.attributes?.name === 'character_enfase_final')
              ?.get('current')
          );
        const totalDisplayed = parseNumeric(epAttr?.get('current'));
        if (totalDisplayed !== null) {
          if (maxEp !== null && totalDisplayed > maxEp) {
            vitals.currentEp = maxEp;
            vitals.tempEp = totalDisplayed - maxEp;
          } else {
            vitals.currentEp = Math.max(0, totalDisplayed);
            if (attrName === 'character_enfase_atual') {
              vitals.tempEp = 0;
            }
          }
        }
      }

      if (attrName === 'pontos_de_sombra') {
        const shadow = parseNumeric(changedAttr.get('current'));
        if (shadow !== null) {
          const remaining = Math.max(0, Math.min(5, shadow));
          const spent = 5 - remaining;
          vitals.shadowPointsSpent = spent;
          // Mantém os 5 checkboxes visuais da ficha sincronizados com a Barra 3 do Token (marcados = gastos)
          suppressEmitUntilByChar.set(character.id, Date.now() + 500);
          SHADOW_CHECKS.forEach((chkName, idx) => {
            upsertAttribute(character, chkName, idx < spent ? 'on' : '0', '');
          });
        }
      } else if (SHADOW_CHECKS.includes(attrName)) {
        let spentCount = 0;
        for (const chkName of SHADOW_CHECKS) {
          const a = character.attribs.find((x) => x.attributes?.name === chkName);
          const v = String(a?.get('current') ?? '');
          if (v === 'on' || v === '1' || v === 'true') spentCount++;
        }
        const remaining = Math.max(0, Math.min(5, 5 - spentCount));
        vitals.shadowPointsSpent = spentCount;
        suppressEmitUntilByChar.set(character.id, Date.now() + 500);
        upsertAttribute(character, 'pontos_de_sombra', String(remaining), '5');
      }

      if (Object.keys(vitals).length > 0) {
        postToContent({
          type: 'PAGE_VITALS_CHANGED',
          roll20CharId: character.id,
          characterName: String(character.attributes?.name || ''),
          vitals,
        });
      }
    });
  }

  async function handleSyncVitals({ characterName, roll20CharId, vitals, settings }) {
    const character = findCharacter(roll20CharId, characterName);
    if (!character) {
      return {
        ok: false,
        error: `Personagem "${characterName}" não encontrado no Journal do Roll20.`,
      };
    }
    if (!canCurrentUserEditCharacter(character)) {
      return {
        ok: false,
        error: `Sem permissão de edição em "${character.attributes?.name}". Peça ao Mestre para adicioná-lo em "Pode ser editado e controlado por".`,
      };
    }

    await loadCharacterAttributes(character);
    suppressEmitUntilByChar.set(character.id, Date.now() + 900);

    // Barra 1: PV (+ PV Temporário somado no atual, ex.: 12/10)
    if (settings.syncHp) {
      const displayedHp =
        vitals.currentHp + (settings.syncTempHp ? vitals.tempHp : 0);
      upsertAttribute(character, 'pvatuais', String(displayedHp), String(vitals.maxHp));
      upsertAttribute(character, 'pontosdevida', String(vitals.maxHp), '');
    }
    if (settings.syncTempHp) {
      upsertAttribute(character, 'pvtemporario', String(vitals.tempHp), '');
    }

    // Barra 2: PE (+ PE Temporário somado no atual, ex.: 12/10)
    if (settings.syncEp) {
      const displayedEp =
        vitals.currentEp + (settings.syncTempEp ? vitals.tempEp : 0);
      upsertAttribute(
        character,
        'character_enfase_atual',
        String(displayedEp),
        String(vitals.maxEp)
      );
      upsertAttribute(character, 'character_enfase_final', String(vitals.maxEp), '');
    }
    if (settings.syncTempEp) {
      upsertAttribute(
        character,
        'character_enfase_temporaria',
        String(vitals.tempEp),
        String(vitals.tempEp)
      );
    }

    // Barra 3: Pontos de Sombra restantes (5..0 / 5) + 5 checkboxes oficiais (marcados = gastos)
    if (settings.syncShadow) {
      const spent = Math.max(0, Math.min(5, Math.floor(vitals.shadowPointsSpent || 0)));
      const remaining = 5 - spent;
      upsertAttribute(character, 'pontos_de_sombra', String(remaining), '5');
      SHADOW_CHECKS.forEach((chkName, idx) => {
        upsertAttribute(character, chkName, idx < spent ? 'on' : '0', '');
      });
    }

    if (settings.bidirectional) {
      attachBidirectionalWatcher(character);
    }

    return { ok: true, roll20CharId: character.id };
  }

  function handleListCharacters() {
    if (!window.Campaign?.characters) {
      return {
        ok: false,
        isGm: Boolean(window.is_gm),
        characters: [],
        error: 'Editor do Roll20 ainda está carregando.',
      };
    }

    const characters = window.Campaign.characters.models.map((c) => ({
      id: c.id,
      name: String(c.attributes?.name || 'Sem nome'),
      controlledBy: String(c.attributes?.controlledby || ''),
      canEdit: canCurrentUserEditCharacter(c),
    }));

    return {
      ok: true,
      isGm: Boolean(window.is_gm),
      characters,
    };
  }

  async function handleExportSheet({ mode, targetRoll20CharId, mergeOptions, payload }) {
    if (!window.Campaign?.characters) {
      return { ok: false, error: 'Campanha do Roll20 ainda não carregou.' };
    }

    let character = null;
    let action = 'updated';

    if (mode === 'create') {
      if (!window.is_gm) {
        return {
          ok: false,
          error: 'Apenas o Mestre (GM) pode criar novos personagens no Roll20.',
        };
      }
      character = window.Campaign.characters.create({
        name: payload.characterName,
        inplayerjournals: mergeOptions?.inPlayerJournals === 'all' ? 'all' : '',
      });
      action = 'created';
      // Aguarda um instante para o modelo inicializar no Firebase
      await new Promise((r) => setTimeout(r, 350));
    } else {
      character = findCharacter(targetRoll20CharId, payload.characterName);
      if (!character) {
        return {
          ok: false,
          error: 'Personagem alvo não encontrado no Roll20.',
        };
      }
      if (!canCurrentUserEditCharacter(character)) {
        return {
          ok: false,
          error: 'Você não tem permissão para editar este personagem no Roll20.',
        };
      }
      if (character.get('name') !== payload.characterName) {
        character.save({ name: payload.characterName });
      }
    }

    await loadCharacterAttributes(character);
    suppressEmitUntilByChar.set(character.id, Date.now() + 1500);

    const preserveSession =
      action === 'updated' && Boolean(mergeOptions?.preserveSessionState);

    // 1. Atributos escalares
    for (const entry of payload.attributes || []) {
      if (preserveSession && SESSION_STATE_ATTRS.has(entry.name)) {
        // Mesmo preservando estado de sessão, atualiza `max` das barras se subiu de nível!
        if (entry.name === 'pvatuais' || entry.name === 'character_enfase_atual') {
          const existing = character.attribs.find(
            (a) => a.attributes?.name === entry.name
          );
          if (existing && entry.max !== undefined) {
            existing.set('max', String(entry.max));
            existing.save();
            if (typeof character.updateTokensByName === 'function') {
              try {
                character.updateTokensByName(entry.name, existing.id);
              } catch {
                // ignore
              }
            }
          }
        }
        continue;
      }
      upsertAttribute(character, entry.name, entry.current, entry.max || '');
    }

    // 2. Seções repetitivas (limpa linhas antigas e escreve novas com IDs válidos)
    const repeatingSections = [
      'attacks',
      'actions',
      'spells',
      'equipment',
      'characteristics',
    ];

    for (const section of repeatingSections) {
      const prefix = `repeating_${section}_`;
      const existingRows = character.attribs.filter((a) =>
        String(a.attributes?.name || '').startsWith(prefix)
      );
      for (const oldAttr of existingRows) {
        oldAttr.destroy();
      }

      const rows = payload.repeating?.[section] || [];
      const rowIds = [];
      for (const row of rows) {
        const rowId = generateRoll20RowId();
        rowIds.push(rowId);
        for (const [fieldKey, fieldVal] of Object.entries(row)) {
          upsertAttribute(
            character,
            `repeating_${section}_${rowId}_${fieldKey}`,
            String(fieldVal ?? ''),
            ''
          );
        }
      }
      upsertAttribute(
        character,
        `_reporder_repeating_${section}`,
        rowIds.join(','),
        ''
      );
    }

    return {
      ok: true,
      action,
      roll20CharId: character.id,
      characterName: payload.characterName,
      warnings: payload.warnings || [],
    };
  }

  window.addEventListener('message', (event) => {
    if (event.source !== window) return;
    const data = event.data;
    if (!data || data.source !== CONTENT_SOURCE) return;

    const reply = (response) => {
      postToContent({ requestId: data.requestId, response });
    };

    if (data.type === 'PAGE_LIST_CHARACTERS') {
      reply(handleListCharacters());
      return;
    }

    if (data.type === 'PAGE_SYNC_VITALS') {
      handleSyncVitals(data)
        .then(reply)
        .catch((err) => reply({ ok: false, error: err?.message || String(err) }));
      return;
    }

    if (data.type === 'PAGE_EXPORT_SHEET') {
      handleExportSheet(data)
        .then(reply)
        .catch((err) => reply({ ok: false, error: err?.message || String(err) }));
    }
  });

  // Aguarda inicialização do objeto global `Campaign` do Roll20
  let readyAttempts = 0;
  function notifyWhenReady() {
    readyAttempts++;
    if (window.Campaign && window.Campaign.characters) {
      postToContent({
        type: 'PAGE_READY',
        isGm: Boolean(window.is_gm),
        hasOfficialSheet: detectOfficialSkyfallSheet(),
      });
      return;
    }
    if (readyAttempts < 60) {
      setTimeout(notifyWhenReady, 1000);
    }
  }

  notifyWhenReady();
})();
