# Alternate Tab store artwork

From the repository root, run `bun release/artwork/render.js`. It renders three 1280 × 800 screenshots, the 440 × 280 small tile and the 1400 × 560 marquee locally in `release/`. It never packages or uploads the extension.

The renderer uses local Chrome, ImageMagick 7 and the installed Geist and Geist Mono fonts. Set `CHROME_PATH` to another Chromium executable if needed. The reference render was made on macOS. Chrome renders at 3× and ImageMagick exports full-bleed RGB PNGs. Check the screenshots at 640 × 400 before submitting.

- `index.html` and `graphite.css` are the editable designs. Open the file with the fragment `#switch`, `#shortcut`, `#ctrl`, `#tile` or `#marquee` to inspect a frame.
- The first frame illustrates two example tabs. The landscape is an original generated image used only inside that example. The example pages are illustrations, not UI shown by the extension.
- `shortcuts.png` is the actual Alternate Tab shortcut card from a clean Helium 0.23 profile on macOS, captured at 2× with the default Option+Q. For a new capture, open `chrome://extensions/shortcuts/` in a disposable profile with the extension loaded. Capture only the matching card. The outline and cursor are separate visual aids anchored to the pencil in the second row.
- The third frame uses the optional Ctrl+Tab snippet from the [README](../../README.md#using-ctrltab). Check it after any command or browser change.

The [store asset guide](https://developer.chrome.com/docs/webstore/images/) covers the recommended transparent margin for square store icons. Render each PNG directly from the master with librsvg.

```sh
for size in 16 32 48; do
  rsvg-convert -w "$size" -h "$size" -o "icons/icon-$size.png" icons/source.svg
done

rsvg-convert -w 96 -h 96 --page-width 128 --page-height 128 --left=16 --top=16 \
  -o icons/icon-128.png icons/source.svg
rsvg-convert -w 1024 -h 1024 -o icons/source.png icons/source.svg
```

## Landscape prompt

The built-in image generator produced `vestrahorn.png` with this prompt.

```text
Use case: photorealistic-natural
Asset type: a monochrome landscape photograph for a sample travel page inside a browser extension's demonstration screenshot.
Primary request: A panoramic black and white coastal landscape of Vestrahorn in southeast Iceland, looking from the black sand beach toward the sharply jagged, imposing peaks. Editorial travel photography. A rush of brilliant, foamy water across black volcanic sand makes a leading line in the foreground. Strong dramatic dark silhouette of the massif with silvery striations and wisps of mist halfway up the peaks. The highest jagged mountain peaks are on the right, with the ridge curving down to the sea on the left. Luminous pale gray overcast sky, navigable negative space. Off-center natural composition, wide-angle, grain like finely printed silver gelatin, strong tonal contrast and fine detail. Wide landscape, 16:9 horizontal framing. Only the photograph, no border, no UI, no lettering or graphics, no watermark, no people, no roads or structures. Neutral grayscale throughout.
```
