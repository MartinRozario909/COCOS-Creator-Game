# Cocos Games Launcher (Vite)

A Vite launcher page that lists Cocos Creator web builds and deploys them to GitHub Pages.

## Requirements
- Node.js 20.19+ or 22.12+
- npm

## Project layout
```text
public/games/<N. Game Name>/index.html   Game builds (copied to dist/ as-is)
scripts/sync-games.mjs                   Scans public/games/ and writes public/games.json
src/main.js, src/style.css               Launcher page
index.html                               Vite entry
.github/workflows/deploy.yml             Build and deploy to GitHub Pages
```

## Run locally
```bash
npm install
npm run dev
```
Open the localhost URL printed by Vite (usually http://localhost:5173/).

The `predev` script scans `public/games/` and generates `public/games.json`.

## Build and preview
```bash
npm run build
npm run preview
```
The `prebuild` script regenerates `games.json`. Vite then builds the launcher and copies everything in `public/`, including all game folders, into `dist/`.

## Add a game
Put the Cocos web build in a new folder inside `public/games/`:
```text
public/games/27. My New Game/
  index.html
  assets/
  screenshots/
    sc1.png
    sc2.png
```
- Screenshots are optional. Name them `sc1`, `sc2`, ... (`.png`, `.jpg`, `.jpeg`, `.webp`, `.gif` or `.avif`). The card shows them in number order and switches every 3 seconds when there is more than one. With no screenshots, the card shows a placeholder.
- A folder is listed if it contains at least one `.html` or `.htm` file.
- The launcher links to the folder's top-level `index.html`, or else the first HTML file found.
- A leading number (`27.`) sets the sort order and is removed from the display name.

## GitHub Pages deployment
1. Push the project to the `main` branch.
2. In GitHub, open **Settings → Pages**.
3. Set **Build and deployment → Source** to **GitHub Actions**.
4. The workflow at `.github/workflows/deploy.yml` builds and deploys the site on every push to `main`.
5. Check the **Actions** tab for deployment status.

The Vite config uses `base: './'`, so the site works both locally and on a GitHub Pages project site.

## Notes
- `dist/` and `public/games.json` are generated; do not commit them.
- This is static hosting. It cannot run Node.js or PHP backends that an individual game might need.
- Keep each game's assets inside its own folder.
