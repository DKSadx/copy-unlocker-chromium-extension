async function getCurrentTab() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  return tab;
}

async function init() {
  const tab = await getCurrentTab();
  const response = await chrome.runtime.sendMessage({
    type: 'getState',
    tabId: tab.id
  });


  const checkbox = document.getElementById('toggleBtn');
  const statusText = document.getElementById('statusText');
  const hint = document.getElementById('hint');
  const pickerBtn = document.getElementById('pickerBtn');

  function applyState(enabled) {
    checkbox.checked = enabled;
    statusText.textContent = enabled ? 'on' : 'off';
    statusText.className = 'status' + (enabled ? ' on' : '');
    document.getElementById('wrapper').classList.toggle('enabled', enabled);
    hint.textContent = enabled
      ? 'Click "Pick element" then click any text on the page.'
      : 'Enable to allow text selection on this page.';

    if (enabled) pickerBtn.classList.add('visible');
    else pickerBtn.classList.remove('visible');
  }

  applyState(response.enabled);

  checkbox.addEventListener('change', async () => {
    const enabled = checkbox.checked;

    await chrome.runtime.sendMessage({
      type: 'setState',
      tabId: tab.id,
      enabled
    });

    await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      files: ['content.js']
    });

    await chrome.tabs.sendMessage(tab.id, {
      action: enabled ? 'unlock' : 'lock'
    });

    applyState(enabled);
  });

  pickerBtn.addEventListener('click', async () => {
    // Tell content script to activate picker, then close popup so user can click the page
    await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      files: ['content.js']
    });

    await chrome.tabs.sendMessage(tab.id, { action: 'activatePicker' });

    // Close the popup so it doesn't block the page
    window.close();
  });
}

init();
