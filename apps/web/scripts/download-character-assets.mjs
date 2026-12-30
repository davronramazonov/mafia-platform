import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';

const assets = {
  don: 'https://mint.gg/free-3d-models/download/old-man-in-suit.glb',
  mafia: 'https://mint.gg/free-3d-models/download/gangster-in-pinstripe-suit.glb',
  doctor: 'https://mint.gg/free-3d-models/download/male-doctor-character.glb',
  detective: 'https://mint.gg/free-3d-models/download/detective.glb',
  sheriff: 'https://mint.gg/free-3d-models/download/police-officer-character.glb',
  bully: 'https://mint.gg/free-3d-models/download/security-guard-character.glb',
  citizen: 'https://mint.gg/free-3d-models/download/man-in-business-suit.glb',
};

const outputDir = resolve('public/models/characters');
await mkdir(outputDir, { recursive: true });

for (const [role, url] of Object.entries(assets)) {
  const response = await fetch(url, { redirect: 'follow' });
  if (!response.ok) throw new Error(`Could not download ${role}: HTTP ${response.status}`);
  const bytes = new Uint8Array(await response.arrayBuffer());
  // GLB v2 files begin with the ASCII magic "glTF" (0x46546c67, little-endian).
  if (bytes.byteLength < 20 || bytes[0] !== 0x67 || bytes[1] !== 0x6c || bytes[2] !== 0x54 || bytes[3] !== 0x46) {
    throw new Error(`Invalid GLB response for ${role}; refusing to save an HTML/error page as a model.`);
  }
  const path = resolve(outputDir, `${role}.glb`);
  await writeFile(path, bytes);
  console.log(`Downloaded ${role}: ${(bytes.byteLength / 1024).toFixed(0)} KB`);
}
