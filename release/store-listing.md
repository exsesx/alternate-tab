# Alternate Tab: Chrome Web Store submission

## Listing

**Summary (from the manifest):** Switch to the previously active tab with a keyboard shortcut

**Description:**

Press Alt+Q to jump back to the tab you just left, even in another window. Press it again to return. On Mac, use Option+Q.

Prefer Ctrl+Tab? Run a one-time snippet in DevTools on chrome://extensions/shortcuts/, and Ctrl+Tab switches to your previous tab instead. It replaces the browser's usual Ctrl+Tab and relies on an internal browser API, tested in Chrome for Testing 160 and Helium 0.23 on macOS. Setup: https://github.com/exsesx/alternate-tab#using-ctrltab

You can also click the pinned toolbar button. If you minimized the window that holds your previous tab, Alternate Tab restores it for you. To pick a different shortcut, open chrome://extensions/shortcuts/.

Alternate Tab keeps the IDs of visited open tabs in memory on your device. It doesn't read page URLs, titles, or content and sends no data anywhere.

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
| Third screenshot, 1280 × 800 | `release/store-ctrltab-1280x800.png` |
| Small promo tile, 440 × 280 | `release/store-tile-440x280.png` |
| Marquee, 1400 × 560 | `release/store-marquee-1400x560.png` |

## Privacy practices

**Single purpose:** Switch between the current tab and the previously active tab with a shortcut or the toolbar button.

**Storage permission:** Alternate Tab stores the IDs of visited open tabs in `chrome.storage.session` so you can switch back after the browser suspends the extension's service worker. It keeps the IDs in memory and sends nothing off your device.

**Remote code:** None. The service worker ships in the package.

**Privacy policy URL:** https://github.com/exsesx/alternate-tab/blob/main/PRIVACY.md

Publish the policy on the public `main` branch and check the URL before submitting. Use the same description of local tab activity in the dashboard disclosures.
