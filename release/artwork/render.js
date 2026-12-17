import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const chrome = Bun.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const source = pathToFileURL(join(import.meta.dir, 'index.html'));
const directory = join(import.meta.dir, '..');
const frames = [
  ['switch', 'screenshot', 1280, 800],
  ['shortcut', 'shortcut', 1280, 800],
  ['ctrl', 'ctrltab', 1280, 800],
  ['tile', 'tile', 440, 280],
  ['marquee', 'marquee', 1400, 560],
];

function run(command) {
  const result = Bun.spawnSync(command, { stderr: 'pipe' });

  if (!result.success) {
    throw new Error(result.stderr.toString() || command[0] + ' failed');
  }
}

const temp = await mkdtemp(join(tmpdir(), 'alternate-tab-art-'));

try {
  for (const [id, name, width, height] of frames) {
    const draft = join(temp, id + '.png');
    const filename = 'store-' + name + '-' + width + 'x' + height + '.png';
    source.hash = id;

    run([
      chrome, '--headless', '--no-first-run', '--no-default-browser-check',
      '--disable-extensions', '--disable-background-networking', '--disable-sync',
      '--host-resolver-rules=MAP * ~NOTFOUND', '--hide-scrollbars', '--force-color-profile=srgb', '--force-device-scale-factor=3',
      '--user-data-dir=' + temp, '--window-size=' + width + ',' + height,
      '--screenshot=' + draft, source.href,
    ]);

    const image = new DataView(await Bun.file(draft).arrayBuffer());

    if (image.getUint32(16) !== width * 3 || image.getUint32(20) !== height * 3) {
      throw new Error('Unexpected render size for ' + id);
    }

    run([
      'magick', draft, '-filter', 'Lanczos', '-resize', width + 'x' + height,
      '-depth', '8', '-strip', 'PNG24:' + join(directory, filename),
    ]);
    console.log(filename);
  }
} finally {
  await rm(temp, { recursive: true, force: true });
}
