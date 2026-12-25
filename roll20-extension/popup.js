const TOGGLE_KEYS = [
  'syncHp',
  'syncTempHp',
  'syncEp',
  'syncTempEp',
  'syncShadow',
  'bidirectional',
];

const DEFAULT_SETTINGS = {
  syncHp: true,
  syncTempHp: true,
  syncEp: true,
  syncTempEp: true,
  syncShadow: true,
  bidirectional: true,
};

let currentSettings = { ...DEFAULT_SETTINGS };

function renderTabs(tabs) {
  const container = document.getElementById('tabs-list');
  if (!container) return;

  if (!tabs || tabs.length === 0) {
    container.textContent =
      'Nenhuma mesa do Roll20 aberta. Abra https://app.roll20.net/editor em uma aba.';
    return;
  }

  container.innerHTML = '';
  for (const tab of tabs) {
    const item = document.createElement('div');
    item.className = 'tab-item';

    const left = document.createElement('span');
    const dot = document.createElement('span');
    dot.className = 'tab-dot';
    left.appendChild(dot);
    left.appendChild(document.createTextNode(tab.title || `Mesa #${tab.tabId}`));
    item.appendChild(left);

    if (tab.isGm) {
      const gm = document.createElement('span');
      gm.className = 'gm-pill';
      gm.textContent = 'Mestre';
      item.appendChild(gm);
    }

    container.appendChild(item);
  }
}

function syncUiFromSettings() {
  let enabledCount = 0;

  for (const key of TOGGLE_KEYS) {
    const enabled = Boolean(currentSettings[key]);
    if (enabled) enabledCount += 1;

    const el = document.getElementById(key);
    if (el instanceof HTMLInputElement) {
      el.checked = enabled;
    }
  }

  const allEnabled = enabledCount === TOGGLE_KEYS.length;
  const noneEnabled = enabledCount === 0;

  const master = document.getElementById('syncMaster');
  if (master instanceof HTMLInputElement) {
    master.checked = allEnabled;
    master.indeterminate = !allEnabled && !noneEnabled;
  }

  const summary = document.getElementById('sync-summary');
  if (summary) {
    if (allEnabled) {
      summary.textContent = 'PV, PE (com temporários), Sombra e Bidirecional ativos.';
    } else if (noneEnabled) {
      summary.textContent = 'Sincronização automática das barras pausada.';
    } else {
      summary.textContent = `Personalizado (${enabledCount} de ${TOGGLE_KEYS.length} opções ativas).`;
    }
  }

  const badge = document.getElementById('advanced-badge');
  if (badge) {
    badge.classList.remove('is-custom', 'is-off');
    if (allEnabled) {
      badge.textContent = 'Padrão';
    } else if (noneEnabled) {
      badge.textContent = 'Desativado';
      badge.classList.add('is-off');
    } else {
      badge.textContent = `${enabledCount}/${TOGGLE_KEYS.length} ativas`;
      badge.classList.add('is-custom');
    }
  }

  const resetBtn = document.getElementById('reset-defaults');
  if (resetBtn) {
    resetBtn.hidden = allEnabled;
  }
}

function applyPatch(patch) {
  currentSettings = { ...currentSettings, ...patch };
  syncUiFromSettings();

  if (typeof chrome !== 'undefined' && chrome.runtime?.sendMessage) {
    chrome.runtime.sendMessage({
      type: 'POPUP_UPDATE_SETTINGS',
      patch,
    });
  }
}

function bindEvents() {
  const master = document.getElementById('syncMaster');
  if (master instanceof HTMLInputElement) {
    master.addEventListener('change', () => {
      const targetValue = master.checked;
      const patch = {};
      for (const key of TOGGLE_KEYS) {
        patch[key] = targetValue;
      }
      applyPatch(patch);
    });
  }

  for (const key of TOGGLE_KEYS) {
    const el = document.getElementById(key);
    if (!(el instanceof HTMLInputElement)) continue;
    el.addEventListener('change', () => {
      applyPatch({ [key]: el.checked });
    });
  }

  const resetBtn = document.getElementById('reset-defaults');
  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      applyPatch({ ...DEFAULT_SETTINGS });
    });
  }
}

function initPopup() {
  bindEvents();
  syncUiFromSettings();

  if (typeof chrome === 'undefined' || !chrome.runtime?.sendMessage) {
    renderTabs([]);
    return;
  }

  chrome.runtime.sendMessage({ type: 'POPUP_GET_STATE' }, (res) => {
    if (chrome.runtime.lastError || !res) return;

    const badge = document.getElementById('version-badge');
    if (badge && res.version) {
      badge.textContent = `v${res.version}`;
    }

    renderTabs(res.roll20Tabs);

    const incoming = res.settings || {};
    currentSettings = { ...DEFAULT_SETTINGS, ...incoming };
    syncUiFromSettings();
  });
}

document.addEventListener('DOMContentLoaded', initPopup);
