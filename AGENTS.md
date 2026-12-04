# Alternate Tab

Manifest V3 extension with no build step: `background.js` is the whole extension. Use Bun, not Node. Run `bun test` before any commit; it covers the extension and the store uploader.

## Releasing

The README's Releasing section describes the package script and the **Chrome Web Store** workflow. When you prepare a release:

1. Bump `version` in `manifest.json`. The store rejects an upload whose version is not higher than the last one. Patch for fixes, minor for behavior a user can notice.
2. Commit, tag `vX.Y.Z` on that commit, and push both. `scripts/package.js` fails when the tag and manifest version differ.
3. Ask the user before submitting. Then run `gh workflow run "Chrome Web Store" -R exsesx/alternate-tab -f tag=vX.Y.Z -f publish=true`. Without `publish=true` it only uploads a draft.
4. Report the run with `gh run watch`. A failed or interrupted run may still have reached Google; check with `gh workflow run "Chrome Web Store" -R exsesx/alternate-tab -f status_only=true` before rerunning.

Google reviews every submitted version; publication is out of your hands after step 3.

## Store-facing claims

`PRIVACY.md`, `release/store-listing.md`, and the README make public claims about what the extension stores and which permissions it uses. When a change touches `chrome.storage`, permissions, or the data the worker reads, update all three in the same commit. The store's privacy disclosures in the dashboard repeat the listing's wording, so tell the user when those need editing by hand.

The store images in `release/` show the Alt+Q shortcut, the shortcut settings page, and the Ctrl+Tab console snippet. If the default shortcut, command name, or icon changes, tell the user the images are stale; their generator is not in the repository.

## Gotchas

- The store's extension ID (`CWS_EXTENSION_ID` repository variable) differs from the ID of an unpacked local copy.
- The Chrome Web Store API cannot create items or edit the listing text; only package uploads and submissions are automated.
- `scripts/chrome-web-store.js` and its test are copied from `exsesx/helium-new-tab`, which shares the publisher and service account. Port uploader fixes in both directions.
- The README's Ctrl+Tab setup relies on the internal `chrome.developerPrivate` API, last verified on Chrome 158 and Helium 0.22. Keep its version note accurate if you reverify it.
- `release/*.zip` is gitignored; build it with `bun scripts/package.js` rather than zipping by hand.