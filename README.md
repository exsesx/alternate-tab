# Alternate Tab

Press **Alt+Q** (Option+Q on Mac) to return to the tab you just left. Press it again to switch back. You can also pin Alternate Tab and click its toolbar button.

If the tab is in another window, Alternate Tab brings that window forward and restores it if you minimized it. You can use the shortcut in Chromium browsers such as Helium that don't offer Chrome's native two-tab toggle.

## Install from source

Use Chrome 121 or later, or a compatible Chromium browser.

1. Download and unpack this repository, or clone it.
2. Open `chrome://extensions/` and turn on **Developer mode**.
3. Choose **Load unpacked** and select the folder containing `manifest.json`.

Visit two tabs and press Alt+Q. If the toolbar button works but the shortcut doesn't, open `chrome://extensions/shortcuts/` and assign an unused shortcut to **Switch to the previously active tab**.

### Using Ctrl+Tab

If your browser offers “Switch between two most recently used tabs with Ctrl+Tab,” you can use that setting without installing Alternate Tab. For Helium, see [the feature request](https://github.com/imputnet/helium/issues/2997).

Chrome's extension shortcut editor doesn't accept Ctrl+Tab. The editor’s internal API registered it in Chrome for Testing 160 and Helium 0.23 on macOS. This is optional, replaces the browser's usual Ctrl+Tab behavior, and may stop working after a browser update.

Open `chrome://extensions/shortcuts/`, open DevTools on that page (the API exists only there), and run this in the console:

```js
const extensions = await chrome.developerPrivate.getExtensionsInfo();
const { id } = extensions.find(extension => extension.name === 'Alternate Tab');

await chrome.developerPrivate.updateExtensionCommand({
  extensionId: id,
  commandName: 'switch-to-previous-tab',
  keybinding: 'Ctrl+Tab',
});
```

On Mac, this maps Control+Tab (⌃⇥). To move to the next tab in order, use Cmd+Option+Right on Mac or Ctrl+PgDn on Windows and Linux. To undo the change, clear or reassign the shortcut in the editor.

## Which tab counts as previous?

Alternate Tab remembers visits across normal windows. Focusing a window counts as visiting its active tab. Moving a tab between windows keeps its place in the list. Background activations, popups, DevTools, and Picture-in-Picture don't count as visits. The tab that started Picture-in-Picture still counts; switching tabs leaves playback alone.

The extension keeps the IDs of visited open tabs in `chrome.storage.session`. Closing a tab removes its ID; when Chrome replaces an ID, the new one takes its place. The history survives service worker restarts. After a browser restart or extension reload, Alternate Tab uses Chrome's last-access times as its best estimate until you visit more tabs. If every tab in the history has closed, it falls back to the most recently accessed open tab. See the [privacy policy](PRIVACY.md).

## Development

Edit `background.js`, then reload Alternate Tab at `chrome://extensions/`. Run all tests with [Bun](https://bun.sh) (the version CI uses is in `.bun-version`):

```sh
bun test
```

The tests simulate Chrome's tab, window, and storage APIs. In a browser, try the shortcut and toolbar button twice within one window, then across two windows. Repeat with the destination minimized and with Picture-in-Picture playing.

Rebuild the [store artwork](release/artwork/README.md) with `bun release/artwork/render.js`. This is separate from packaging.

## Releasing

Build the store package with `bun scripts/package.js`. It writes `release/alternate-tab-<version>.zip` with only the files the manifest references.

The **Chrome Web Store** workflow runs only when you start it from the Actions tab. Leave the tag blank to build the selected branch, or enter an existing tag such as `v2.1.1`, which must match the manifest version. With **publish** unchecked, it only uploads the package; checked, it also submits the version for review. **status_only** reports the item's review and upload state without uploading anything. Each upload needs a higher `version` in `manifest.json`.

The workflow uploads with [chrome-web-store-action](https://github.com/exsesx/chrome-web-store-action) and authenticates as a Google Cloud service account linked to the Chrome Web Store publisher. It needs the repository secret `CWS_SERVICE_ACCOUNT_JSON` (the account's JSON key) and the variables `CWS_PUBLISHER_ID` and `CWS_EXTENSION_ID`. The Chrome Web Store API can't create items, so the first version has to be uploaded in the Developer Dashboard.
## License

This project is provided as-is for educational and personal use.
