(() => {
  const CONTENT_SOURCE = 'ficha-skyfall-r20-content';
  const PAGE_SOURCE = 'ficha-skyfall-r20-page';

  const pendingPageRequests = new Map();

  function postChatMessage(command, characterName) {
    const chat = document.getElementById('textchat-input');
    const txt = chat?.querySelector('textarea');
    const btn = chat?.querySelector('button');
    const speakingAs = document.getElementById('speakingas');

    if (!chat || !txt || !btn) {
      return { ok: false, error: 'Caixa de chat do Roll20 não encontrada.' };
    }

    const previousSpeaker = speakingAs ? speakingAs.value : '';
    let matchedSpeaker = false;

    if (speakingAs && characterName) {
      const target = characterName.toLowerCase().trim();
      for (let i = 0; i < speakingAs.options.length; i++) {
        if (speakingAs.options[i].text.toLowerCase().trim() === target) {
          speakingAs.selectedIndex = i;
          matchedSpeaker = true;
          break;
        }
      }
      if (!matchedSpeaker && speakingAs.options.length > 0) {
        speakingAs.selectedIndex = 0;
      }
    }

    const previousText = txt.value;
    txt.value = command;
    btn.click();
    txt.value = previousText;

    if (speakingAs && previousSpeaker) {
      speakingAs.value = previousSpeaker;
    }

    return { ok: true };
  }

  function callPageScript(type, payload) {
    return new Promise((resolve) => {
      const requestId = `p-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      const timer = setTimeout(() => {
        pendingPageRequests.delete(requestId);
        resolve({ ok: false, error: 'Tempo esgotado aguardando o editor do Roll20.' });
      }, 7500);

      pendingPageRequests.set(requestId, { resolve, timer });
      window.postMessage(
        {
          source: CONTENT_SOURCE,
          type,
          requestId,
          ...payload,
        },
        '*'
      );
    });
  }

  window.addEventListener('message', (event) => {
    if (event.source !== window) return;
    const data = event.data;
    if (!data || data.source !== PAGE_SOURCE) return;

    if (data.type === 'PAGE_READY') {
      chrome.runtime
        .sendMessage({
          type: 'ROLL20_TAB_READY',
          isGm: Boolean(data.isGm),
          hasOfficialSheet: Boolean(data.hasOfficialSheet),
        })
        .catch(() => {});
      return;
    }

    if (data.type === 'PAGE_VITALS_CHANGED') {
      chrome.runtime
        .sendMessage({
          type: 'ROLL20_VITALS_CHANGED',
          roll20CharId: data.roll20CharId,
          characterName: data.characterName,
          vitals: data.vitals,
        })
        .catch(() => {});
      return;
    }

    if (data.requestId && pendingPageRequests.has(data.requestId)) {
      const entry = pendingPageRequests.get(data.requestId);
      clearTimeout(entry.timer);
      pendingPageRequests.delete(data.requestId);
      entry.resolve(data.response);
    }
  });

  chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
    if (!msg || typeof msg !== 'object') return false;

    if (msg.type === 'R20_POST_CHAT') {
      sendResponse(postChatMessage(msg.command, msg.characterName));
      return false;
    }

    if (msg.type === 'R20_SYNC_VITALS') {
      callPageScript('PAGE_SYNC_VITALS', {
        characterName: msg.characterName,
        roll20CharId: msg.roll20CharId,
        vitals: msg.vitals,
        settings: msg.settings,
      }).then(sendResponse);
      return true;
    }

    if (msg.type === 'R20_LIST_CHARACTERS') {
      callPageScript('PAGE_LIST_CHARACTERS', {}).then(sendResponse);
      return true;
    }

    if (msg.type === 'R20_EXPORT_SHEET') {
      callPageScript('PAGE_EXPORT_SHEET', {
        mode: msg.mode,
        targetRoll20CharId: msg.targetRoll20CharId,
        mergeOptions: msg.mergeOptions,
        payload: msg.payload,
      }).then(sendResponse);
      return true;
    }

    return false;
  });
})();
