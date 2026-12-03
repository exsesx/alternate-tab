import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, rmSync } from 'node:fs';

const manifest = JSON.parse(readFileSync('manifest.json', 'utf8'));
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
mkdirSync('release', { recursive: true });
rmSync(archive, { force: true });
execFileSync('zip', ['-X', '-q', archive, ...files], { stdio: 'inherit' });

console.log(`Packaged ${archive}: ${files.join(', ')}`);