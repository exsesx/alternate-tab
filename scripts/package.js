import { mkdir, rm } from 'node:fs/promises';

const manifest = await Bun.file('manifest.json').json();
const { version } = manifest;

if (!/^\d+\.\d+\.\d+$/.test(version)) {
  throw new Error('Expected a three-part version in manifest.json');
}

if (process.env.RELEASE_TAG && process.env.RELEASE_TAG !== `v${version}`) {
  throw new Error(`Release tag ${process.env.RELEASE_TAG} does not match manifest version ${version}`);
}

// The package holds only what the manifest references, never tests, docs, or icon sources.
const files = [...new Set([
  'manifest.json',
  manifest.background.service_worker,
  ...Object.values(manifest.icons),
])].sort();

const archive = `release/alternate-tab-${version}.zip`;
await mkdir('release', { recursive: true });
await rm(archive, { force: true });

const zip = Bun.spawn(['zip', '-X', '-q', archive, ...files], { stdout: 'inherit', stderr: 'inherit' });

if ((await zip.exited) !== 0) {
  throw new Error('Packaging failed; install the zip command and retry');
}

console.log(`Packaged ${archive}: ${files.join(', ')}`);
