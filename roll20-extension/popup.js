const TOGGLE_KEYS = [
  'syncHp',
  'syncTempHp',
  'syncEp',
  'syncTempEp',
  'syncShadow',
  'bidirectional',
];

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

function initPopup() {
  chrome.runtime.sendMessage({ type: 'POPUP_GET_STATE' }, (res) => {
    if (chrome.runtime.lastError || !res) return;

    const badge = document.getElementById('version-badge');
    if (badge && res.version) {
      badge.textContent = `v${res.version}`;
    }

    renderTabs(res.roll20Tabs);

    const settings = res.settings || {};
    for (const key of TOGGLE_KEYS) {
      const el = document.getElementById(key);
      if (!(el instanceof HTMLInputElement)) continue;
      el.checked = Boolean(settings[key]);
      el.addEventListener('change', () => {
        chrome.runtime.sendMessage({
          type: 'POPUP_UPDATE_SETTINGS',
          patch: { [key]: el.checked },
        });
      });
    }
  });
}

document.addEventListener('DOMContentLoaded', initPopup);
