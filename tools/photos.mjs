/**
 * 掃描 assets/P1…P6，把相片清單寫回 content.json 的 photos 陣列。
 *
 * 用法：
 *   node tools/photos.mjs
 *
 * 支援 jpg / jpeg / png / webp，按檔名排序。
 * 每次加相片後跑一次即可，不用手改 JSON。
 */
import { readdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join, dirname, extname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const contentPath = join(ROOT, 'content.json');
const content = JSON.parse(readFileSync(contentPath, 'utf8'));
const EXTS = new Set(['.jpg', '.jpeg', '.png', '.webp']);

let total = 0;
for (const zone of content.zones) {
  const grade = String(zone.grade || '').replace(/[^0-9]/g, '');
  const folder = join(ROOT, 'assets', 'P' + grade);
  let files = [];
  if (existsSync(folder)) {
    files = readdirSync(folder)
      .filter((f) => EXTS.has(extname(f).toLowerCase()))
      .sort((a, b) => a.localeCompare(b, 'zh-Hant', { numeric: true }))
      .map((f) => 'assets/P' + grade + '/' + f);
  }
  zone.photos = files;
  total += files.length;
  console.log('P' + grade + '  ' + files.length + ' 張');
}

writeFileSync(contentPath, JSON.stringify(content, null, 2) + '\n', 'utf8');
console.log('\n已寫入 content.json，共 ' + total + ' 張相片。');
