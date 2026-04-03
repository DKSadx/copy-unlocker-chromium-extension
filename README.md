# Copy Unlocker

A Chrome extension that enables text selection and copying on pages that block it.

## Features

- **Toggle per tab** — enable/disable independently on each tab; state is not shared across tabs
- **Element picker** — click any element on the page to preview and copy its text via a floating popup
- Keyboard shortcut: press `Esc` to cancel the picker or dismiss the popup

## How it works

1. Click the extension icon to open the popup
2. Toggle the switch to **on** — this unlocks text selection on the current page
3. Click **Pick element**, then click any element on the page
4. A popup appears with the element's text — click **Copy** to copy it to clipboard

## Installation (Developer Mode)

1. Clone or download this repository
2. Open Chrome and navigate to `chrome://extensions`
3. Enable **Developer mode** (top right)
4. Click **Load unpacked** and select the repo folder

## Project Structure

```
copy-all-extension/
├── manifest.json       # Extension manifest (MV3)
├── background.js       # Service worker — stores per-tab toggle state
├── content.js          # Injected into pages — element picker + popup UI
├── popup/
│   ├── popup.html      # Extension popup UI
│   └── popup.js        # Popup logic — toggle and picker button
└── icons/
    ├── icon16.png
    └── icon48.png
```

## Permissions

| Permission | Reason |
|---|---|
| `scripting` | Inject `content.js` into the active tab |
| `tabs` | Get the current tab ID to scope state per tab |
| `storage` | Reserved for future use |
| `host_permissions: <all_urls>` | Required to inject scripts on any page |
