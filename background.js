// Store toggle state per tab
const tabStates = {};

chrome.tabs.onRemoved.addListener((tabId) => {
  delete tabStates[tabId];
});

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg.type === 'getState') {
    sendResponse({ enabled: !!tabStates[msg.tabId] });
  }
  if (msg.type === 'setState') {
    tabStates[msg.tabId] = msg.enabled;
    sendResponse({ ok: true });
  }
});
