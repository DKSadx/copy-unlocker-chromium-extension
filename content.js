let sidebarEl = null;
let contentEl = null;
let pickerActive = false;
let highlightedEl = null;
let observer = null;

// --- Picker ---

function onMouseOver(e) {
  if (!pickerActive) return;
  if (highlightedEl) {
    highlightedEl.style.outline = '';
    highlightedEl.style.cursor = '';
  }
  highlightedEl = e.target;
  highlightedEl.style.outline = '2px solid #7fff6e';
  highlightedEl.style.cursor = 'copy';
}

function onMouseOut(e) {
  if (!pickerActive) return;
  if (highlightedEl) {
    highlightedEl.style.outline = '';
    highlightedEl.style.cursor = '';
    highlightedEl = null;
  }
}

function onMouseClick(e) {
  if (!pickerActive) return;
  e.preventDefault();
  e.stopImmediatePropagation();

  let target = e.target;
  let text = '';

  while (target && target !== document.body) {
    text = target.innerText?.trim();
    if (text && text.length > 3) break;
    target = target.parentElement;
  }

  if (text) showPopup(text, e.clientX, e.clientY);

  if (highlightedEl) {
    highlightedEl.style.outline = '';
    highlightedEl.style.cursor = '';
    highlightedEl = null;
  }

  deactivatePicker();
}

// Blocks the click event that follows mousedown so links don't fire
function blockNextClick(e) {
  e.preventDefault();
  e.stopImmediatePropagation();
  document.removeEventListener('click', blockNextClick, true);
}

function onKeyDown(e) {
  if (e.key === 'Escape') deactivatePicker();
}

function activatePicker() {
  pickerActive = true;
  document.body.style.cursor = 'crosshair';
  document.addEventListener('mouseover', onMouseOver, true);
  document.addEventListener('mouseout', onMouseOut, true);
  document.addEventListener('mousedown', onMouseClick, true);
  document.addEventListener('keydown', onKeyDown, true);

  const btn = document.getElementById('__cul_picker_btn__');
  if (btn) {
    btn.style.background = '#7fff6e';
    btn.style.color = '#000';
    btn.title = 'Click to cancel picker (Esc)';
  }
}

function deactivatePicker() {
  pickerActive = false;
  document.body.style.cursor = '';
  document.removeEventListener('mouseover', onMouseOver, true);
  document.removeEventListener('mouseout', onMouseOut, true);
  document.removeEventListener('mousedown', onMouseClick, true);
  document.removeEventListener('keydown', onKeyDown, true);

  // Block the click that follows the mousedown so links/buttons don't fire
  document.addEventListener('click', blockNextClick, true);

  const btn = document.getElementById('__cul_picker_btn__');
  if (btn) {
    btn.style.background = '#2a2a2a';
    btn.style.color = '#e8e8e8';
    btn.title = 'Pick element to copy';
  }
}

// --- Popup ---

let popupEl = null;

function showPopup(text, x, y) {
  if (popupEl) popupEl.remove();

  popupEl = document.createElement('div');
  popupEl.style.cssText = `
    position: fixed;
    z-index: 2147483647;
    background: #1a1a1a;
    color: #e8e8e8;
    border: 1px solid #444;
    border-radius: 8px;
    padding: 12px;
    max-width: 360px;
    max-height: 60vh;
    overflow-y: auto;
    font-family: 'DM Mono', 'Courier New', monospace;
    font-size: 13px;
    line-height: 1.6;
    white-space: pre-wrap;
    box-shadow: 0 8px 32px rgba(0,0,0,0.6);
    user-select: text;
    -webkit-user-select: text;
    cursor: text;
  `;

  // Position near click but keep in viewport
  const padding = 12;
  popupEl.style.left = Math.min(x + 12, window.innerWidth - 380) + 'px';
  popupEl.style.top = Math.min(y + 12, window.innerHeight - 200) + 'px';

  // Toolbar
  const toolbar = document.createElement('div');
  toolbar.style.cssText = `
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 8px;
    padding-bottom: 8px;
    border-bottom: 1px solid #333;
    cursor: default;
    user-select: none;
  `;

  const copyBtn = document.createElement('button');
  copyBtn.textContent = 'Copy';
  copyBtn.style.cssText = `
    background: #2a2a2a; color: #7fff6e; border: 1px solid #444;
    border-radius: 4px; padding: 3px 10px; font-size: 11px;
    cursor: pointer; font-family: inherit;
  `;
  copyBtn.onclick = () => {
    navigator.clipboard.writeText(text).then(() => {
      copyBtn.textContent = 'Copied!';
      setTimeout(() => copyBtn.textContent = 'Copy', 1500);
    });
  };

  const closeBtn = document.createElement('button');
  closeBtn.textContent = '✕';
  closeBtn.style.cssText = `
    background: none; color: #666; border: none;
    font-size: 14px; cursor: pointer; padding: 0 4px;
  `;
  closeBtn.onclick = () => popupEl.remove();

  toolbar.appendChild(copyBtn);
  toolbar.appendChild(closeBtn);

  const textEl = document.createElement('div');
  textEl.textContent = text;

  popupEl.appendChild(toolbar);
  popupEl.appendChild(textEl);
  document.body.appendChild(popupEl);

  function onPopupEsc(e) {
    if (e.key === 'Escape') {
      popupEl.remove();
      popupEl = null;
      document.removeEventListener('keydown', onPopupEsc, true);
    }
  }
  document.addEventListener('keydown', onPopupEsc, true);


// Use mouseup with delay to avoid closing immediately after the pick mousedown
  setTimeout(() => {
    document.addEventListener('mouseup', function handler(e) {
      if (popupEl && !popupEl.contains(e.target)) {
        popupEl.remove();
        popupEl = null;
        document.removeEventListener('mouseup', handler, true);
      }
    }, true);
  }, 300);
}

// --- Sidebar ---

function createSidebar() {
  // nothing to render, picker is triggered from extension popup
}

function removeSidebar() {
  deactivatePicker();
  if (popupEl) { popupEl.remove(); popupEl = null; }
}

chrome.runtime.onMessage.addListener((msg) => {
  if (msg.action === 'unlock') createSidebar();
  if (msg.action === 'lock') removeSidebar();
  if (msg.action === 'activatePicker') activatePicker(); // add this line
});
