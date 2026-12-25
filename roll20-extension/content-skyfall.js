(() => {
  const WEB_SOURCE = 'ficha-skyfall-web';
  const EXT_SOURCE = 'ficha-skyfall-ext';

  window.addEventListener('message', (event) => {
    if (event.source !== window) return;
    const data = event.data;
    if (!data || data.source !== WEB_SOURCE) return;

    try {
      chrome.runtime.sendMessage(data, (response) => {
        if (chrome.runtime.lastError || !response) return;
        if (
          response.type === 'SKYFALL_EXT_PONG' ||
          response.type === 'ROLL20_CHARACTERS_LIST' ||
          response.type === 'ROLL20_EXPORT_RESULT'
        ) {
          window.postMessage(
            {
              ...response,
              source: EXT_SOURCE,
            },
            '*'
          );
        }
      });
    } catch {
      // Extensão recarregada — ignorar silenciosamente
    }
  });

  chrome.runtime.onMessage.addListener((msg) => {
    if (!msg || typeof msg !== 'object') return;
    if (
      msg.type === 'SKYFALL_EXT_PONG' ||
      msg.type === 'ROLL20_VITALS_CHANGED'
    ) {
      window.postMessage(
        {
          ...msg,
          source: EXT_SOURCE,
        },
        '*'
      );
    }
  });
})();
