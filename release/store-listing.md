# Alternate Tab: Chrome Web Store submission

## Listing

**Summary (from the manifest):** Switch to the previously active tab with a keyboard shortcut

**Description:**

Press Alt+Q to jump back to the tab you just left, even in another window. Press it again to return. On Mac, use Option+Q.

You can also click the pinned toolbar button. If you minimized the window that holds your previous tab, Alternate Tab restores it for you.

Choose your shortcut at chrome://extensions/shortcuts/. Prefer Ctrl+Tab? The README covers an optional setup using an internal browser API tested on Chrome 158. It replaces the browser's usual Ctrl+Tab shortcut and may not work in other versions.

Alternate Tab keeps the IDs of visited open tabs in memory on your device. It doesn't read page URLs, titles, or content and sends no data anywhere.

Ctrl+Tab setup: https://github.com/exsesx/alternate-tab#using-ctrltab

- Category: Productivity / Tools
- Language: English
- Homepage: https://github.com/exsesx/alternate-tab
- Support: https://github.com/exsesx/alternate-tab/issues

## Uploads

| Dashboard field | File |
| --- | --- |
| Package | `release/alternate-tab-2.1.0.zip` |
| Store icon, 128 × 128 | `icons/icon-128.png` |
| First screenshot, 1280 × 800 | `release/store-screenshot-1280x800.png` |
| Second screenshot, 1280 × 800 | `release/store-shortcut-1280x800.png` |
| Small promo tile, 440 × 280 | `release/store-tile-440x280.png` |

## Privacy practices

**Single purpose:** Switch between the current tab and the previously active tab with a shortcut or the toolbar button.

**Storage permission:** Alternate Tab stores the IDs of visited open tabs in `chrome.storage.session` so you can switch back after the browser suspends the extension's service worker. It keeps the IDs in memory and sends nothing off your device.

**Remote code:** None. The service worker ships in the package.

**Privacy policy URL:** https://github.com/exsesx/alternate-tab/blob/main/PRIVACY.md

Publish the policy on the public `main` branch and check the URL before submitting. Use the same description of local tab activity in the dashboard disclosures.
