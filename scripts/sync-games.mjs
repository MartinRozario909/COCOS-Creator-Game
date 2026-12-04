// Scans public/games/ and writes public/games.json for the launcher.
// Vite copies public/ (including every game folder) into dist/ as-is.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const publicDir = path.join(root, 'public');
const gamesDir = path.join(publicDir, 'games');

function findHtmlFiles(folder) {
  const files = [];
  function walk(current) {
    for (const entry of fs.readdirSync(current, { withFileTypes: true })) {
      const full = path.join(current, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (entry.isFile() && /\.html?$/i.test(entry.name)) files.push(full);
    }
  }
  walk(folder);
  return files.sort((a, b) => a.localeCompare(b));
}

function displayName(folder) {
  return folder.replace(/^\d+[\s._-]*/, '').replace(/[-_]+/g, ' ').trim() || folder;
}

// Screenshots live in <game>/screenshots/ and are named sc1, sc2, ... (any common image type).
const SCREENSHOT_PATTERN = /^sc(\d+)\.(png|jpe?g|webp|gif|avif)$/i;

function findScreenshots(folderPath) {
  const dir = path.join(folderPath, 'screenshots');
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true })
    .filter(entry => entry.isFile() && SCREENSHOT_PATTERN.test(entry.name))
    .map(entry => ({ name: entry.name, n: Number(entry.name.match(SCREENSHOT_PATTERN)[1]) }))
    .sort((a, b) => a.n - b.n)
    .map(({ name }) => path.relative(publicDir, path.join(dir, name)).split(path.sep).join('/'));
}

function folderNumber(folder) {
  return Number(folder.match(/^\d+/)?.[0] ?? Number.MAX_SAFE_INTEGER);
}

fs.mkdirSync(gamesDir, { recursive: true });

const games = [];
for (const entry of fs.readdirSync(gamesDir, { withFileTypes: true })) {
  if (!entry.isDirectory()) continue;
  const folder = entry.name;
  const folderPath = path.join(gamesDir, folder);
  const htmlFiles = findHtmlFiles(folderPath);
  if (!htmlFiles.length) continue;

  // Prefer index.html at the game-folder root.
  const rootIndex = path.join(folderPath, 'index.html');
  const chosen = fs.existsSync(rootIndex) ? rootIndex : htmlFiles[0];
  games.push({
    name: displayName(folder),
    folder,
    // Path relative to public/, e.g. "games/1. Corn Harvestor/index.html".
    path: path.relative(publicDir, chosen).split(path.sep).join('/'),
    screenshots: findScreenshots(folderPath),
  });
}

games.sort((a, b) => folderNumber(a.folder) - folderNumber(b.folder) || a.folder.localeCompare(b.folder));

fs.writeFileSync(path.join(publicDir, 'games.json'), `${JSON.stringify(games, null, 2)}\n`);
console.log(`Detected ${games.length} game folder(s) in public/games/.`);
