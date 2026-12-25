const EXT_VERSION = chrome.runtime.getManifest().version || '0.1.0';

const DEFAULT_SETTINGS = {
  syncHp: true,
  syncTempHp: true,
  syncEp: true,
  syncTempEp: true,
  syncShadow: true,
  bidirectional: true,
};

/** @type {Map<number, { tabId: number, title: string, url?: string, isGm: boolean, hasOfficialSheet: boolean }>} */
const roll20TabsMeta = new Map();

async function getStoredSettings() {
  const res = await chrome.storage.local.get('skyfallRoll20Settings');
  return { ...DEFAULT_SETTINGS, ...(res.skyfallRoll20Settings || {}) };
}

async function listOpenRoll20Tabs() {
  const tabs = await chrome.tabs.query({ url: 'https://app.roll20.net/editor*' });
  const activeIds = new Set(tabs.map((t) => t.id).filter((id) => typeof id === 'number'));

  for (const existingId of roll20TabsMeta.keys()) {
    if (!activeIds.has(existingId)) {
      roll20TabsMeta.delete(existingId);
    }
  }

  return tabs
    .filter((t) => typeof t.id === 'number')
    .map((t) => {
      const meta = roll20TabsMeta.get(t.id);
      return {
        tabId: t.id,
        title: (t.title || 'Roll20').replace(/\s*\|\s*Roll20$/i, ''),
        url: t.url,
        isGm: Boolean(meta?.isGm),
        hasOfficialSheet: meta?.hasOfficialSheet ?? true,
      };
    });
}

async function resolveTargetRoll20TabId(preferredTabId) {
  const tabs = await listOpenRoll20Tabs();
  if (tabs.length === 0) return null;
  if (preferredTabId && tabs.some((t) => t.tabId === preferredTabId)) {
    return preferredTabId;
  }
  return tabs[0].tabId;
}

async function broadcastTabsToSkyfall() {
  const roll20Tabs = await listOpenRoll20Tabs();
  const allTabs = await chrome.tabs.query({});
  for (const tab of allTabs) {
    if (!tab.id || !tab.url || tab.url.startsWith('https://app.roll20.net/')) {
      continue;
    }
    chrome.tabs
      .sendMessage(tab.id, {
        type: 'SKYFALL_EXT_PONG',
        version: EXT_VERSION,
        roll20Tabs,
      })
      .catch(() => {});
  }
}

chrome.tabs.onRemoved.addListener((tabId) => {
  if (roll20TabsMeta.delete(tabId)) {
    void broadcastTabsToSkyfall();
  }
});

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (!msg || typeof msg !== 'object') return false;

  // Registro de aba Roll20 carregada
  if (msg.type === 'ROLL20_TAB_READY' && sender.tab?.id) {
    roll20TabsMeta.set(sender.tab.id, {
      tabId: sender.tab.id,
      title: (sender.tab.title || 'Roll20').replace(/\s*\|\s*Roll20$/i, ''),
      url: sender.tab.url,
      isGm: Boolean(msg.isGm),
      hasOfficialSheet: Boolean(msg.hasOfficialSheet),
    });
    void broadcastTabsToSkyfall();
    sendResponse({ ok: true });
    return false;
  }

  // Popup solicitando estado
  if (msg.type === 'POPUP_GET_STATE') {
    Promise.all([listOpenRoll20Tabs(), getStoredSettings()]).then(
      ([roll20Tabs, settings]) => {
        sendResponse({
          version: EXT_VERSION,
          roll20Tabs,
          settings,
        });
      }
    );
    return true;
  }

  // Popup atualizando toggles individuais
  if (msg.type === 'POPUP_UPDATE_SETTINGS') {
    getStoredSettings()
      .then((current) => {
        const next = { ...current, ...(msg.patch || {}) };
        return chrome.storage.local
          .set({ skyfallRoll20Settings: next })
          .then(() => next);
      })
      .then((next) => {
        sendResponse({ ok: true, settings: next });
      });
    return true;
  }

  // Handshake vindo do FichaSkyfall
  if (msg.type === 'SKYFALL_EXT_PING') {
    listOpenRoll20Tabs().then((roll20Tabs) => {
      sendResponse({
        type: 'SKYFALL_EXT_PONG',
        requestId: msg.requestId,
        version: EXT_VERSION,
        roll20Tabs,
      });
    });
    return true;
  }

  // Envio de rolagem ou cartão de habilidade/magia ao chat do Roll20
  if (msg.type === 'SKYFALL_ROLL_EVENT' || msg.type === 'SKYFALL_CARD_EVENT') {
    resolveTargetRoll20TabId(msg.targetTabId).then((tabId) => {
      if (!tabId) {
        sendResponse({ ok: false, error: 'Nenhuma mesa do Roll20 aberta.' });
        return;
      }
      const meta = roll20TabsMeta.get(tabId);
      const command =
        meta && meta.hasOfficialSheet === false
          ? msg.commandDefault
          : msg.commandOfficial;

      chrome.tabs
        .sendMessage(tabId, {
          type: 'R20_POST_CHAT',
          characterName: msg.characterName,
          command,
        })
        .then((res) => sendResponse(res || { ok: true }))
        .catch((err) =>
          sendResponse({
            ok: false,
            error: err?.message || 'Erro ao enviar mensagem ao Roll20.',
          })
        );
    });
    return true;
  }

  // Sincronização das 3 Barras (PV+Temp, PE+Temp, Sombra) FichaSkyfall -> Roll20
  if (msg.type === 'SKYFALL_VITALS_SYNC') {
    Promise.all([
      resolveTargetRoll20TabId(msg.targetTabId),
      getStoredSettings(),
    ]).then(([tabId, extSettings]) => {
      if (!tabId) {
        sendResponse({ ok: false, error: 'Nenhuma mesa do Roll20 aberta.' });
        return;
      }
      // Combina os toggles individuais da extensão com os da UI (ambos precisam permitir)
      const incoming = msg.vitalsSettings || {};
      const effectiveSettings = {
        syncHp: Boolean(extSettings.syncHp) && (incoming.syncHp ?? true),
        syncTempHp: Boolean(extSettings.syncTempHp) && (incoming.syncTempHp ?? true),
        syncEp: Boolean(extSettings.syncEp) && (incoming.syncEp ?? true),
        syncTempEp: Boolean(extSettings.syncTempEp) && (incoming.syncTempEp ?? true),
        syncShadow: Boolean(extSettings.syncShadow) && (incoming.syncShadow ?? true),
        bidirectional:
          Boolean(extSettings.bidirectional) && (incoming.bidirectional ?? true),
      };

      chrome.tabs
        .sendMessage(tabId, {
          type: 'R20_SYNC_VITALS',
          characterName: msg.characterName,
          roll20CharId: msg.roll20CharId,
          vitals: msg.vitals,
          settings: effectiveSettings,
        })
        .then((res) => sendResponse(res || { ok: true }))
        .catch((err) =>
          sendResponse({
            ok: false,
            error: err?.message || 'Erro ao sincronizar vitais no Roll20.',
          })
        );
    });
    return true;
  }

  // Listar personagens da mesa do Roll20
  if (msg.type === 'SKYFALL_LIST_CHARACTERS') {
    resolveTargetRoll20TabId(msg.targetTabId).then((tabId) => {
      if (!tabId) {
        sendResponse({
          type: 'ROLL20_CHARACTERS_LIST',
          requestId: msg.requestId,
          ok: false,
          isGm: false,
          characters: [],
          error: 'Nenhuma aba do Roll20 aberta.',
        });
        return;
      }
      chrome.tabs
        .sendMessage(tabId, {
          type: 'R20_LIST_CHARACTERS',
          requestId: msg.requestId,
        })
        .then((res) =>
          sendResponse({
            type: 'ROLL20_CHARACTERS_LIST',
            requestId: msg.requestId,
            ...(res || { ok: false, isGm: false, characters: [] }),
          })
        )
        .catch((err) =>
          sendResponse({
            type: 'ROLL20_CHARACTERS_LIST',
            requestId: msg.requestId,
            ok: false,
            isGm: false,
            characters: [],
            error: err?.message || 'Não foi possível comunicar com a aba do Roll20.',
          })
        );
    });
    return true;
  }

  // Exportação / sincronização completa da ficha (Mestre / Mobile)
  if (msg.type === 'SKYFALL_EXPORT_SHEET') {
    resolveTargetRoll20TabId(msg.targetTabId).then((tabId) => {
      if (!tabId) {
        sendResponse({
          type: 'ROLL20_EXPORT_RESULT',
          requestId: msg.requestId,
          result: { ok: false, error: 'Nenhuma aba do Roll20 aberta.' },
        });
        return;
      }
      chrome.tabs
        .sendMessage(tabId, {
          type: 'R20_EXPORT_SHEET',
          requestId: msg.requestId,
          mode: msg.mode,
          targetRoll20CharId: msg.targetRoll20CharId,
          mergeOptions: msg.mergeOptions,
          payload: msg.payload,
        })
        .then((result) =>
          sendResponse({
            type: 'ROLL20_EXPORT_RESULT',
            requestId: msg.requestId,
            result: result || { ok: false, error: 'Sem resposta do Roll20.' },
          })
        )
        .catch((err) =>
          sendResponse({
            type: 'ROLL20_EXPORT_RESULT',
            requestId: msg.requestId,
            result: {
              ok: false,
              error: err?.message || 'Erro ao exportar ficha para o Roll20.',
            },
          })
        );
    });
    return true;
  }

  // Sincronização bidirecional (Roll20 -> FichaSkyfall)
  if (msg.type === 'ROLL20_VITALS_CHANGED') {
    getStoredSettings()
      .then((extSettings) => {
        if (!extSettings.bidirectional) return;
        return chrome.tabs.query({}).then((allTabs) => {
          for (const tab of allTabs) {
            if (!tab.id || !tab.url || tab.url.startsWith('https://app.roll20.net/')) {
              continue;
            }
            chrome.tabs
              .sendMessage(tab.id, {
                type: 'ROLL20_VITALS_CHANGED',
                roll20CharId: msg.roll20CharId,
                characterName: msg.characterName,
                vitals: msg.vitals,
              })
              .catch(() => {});
          }
        });
      })
      .catch(() => {});
    sendResponse({ ok: true });
    return false;
  }

  return false;
});
