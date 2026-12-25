// B 組素材產生器（檯子、背景、特效、介面）。node tools/art-b.mjs
import { writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { tiles } from './art-b-tiles.mjs';
import { scenes } from './art-b-scenes.mjs';
import { ui } from './art-b-ui.mjs';

const root = fileURLToPath(new URL('../assets/', import.meta.url));
for (const [key, a] of Object.entries({ ...tiles, ...scenes, ...ui })) {
  const [dir] = key.split('/');
  mkdirSync(root + dir, { recursive: true });
  const prefix = key.replace('/', '-') + '-';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${a.w}" height="${a.h}" viewBox="0 0 ${a.w} ${a.h}" stroke-linejoin="round" stroke-linecap="round">${a.body}</svg>`
    // 圓角端點設在根節點，逐一重複的屬性拿掉（省檔案大小）
    .replace(/(?<!^<svg[^>]*) stroke-line(join|cap)="round"/g, '')
    .replaceAll('@', prefix);
  writeFileSync(root + key + '.svg', svg);
}
