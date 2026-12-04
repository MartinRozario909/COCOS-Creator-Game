import './style.css';

document.querySelector('#app').innerHTML = `
  <main class="container">
    <header>
      <div class="eyebrow">Game collection</div>
      <h1>Choose a game</h1>
      <p class="intro">Select a game below. Each game opens in a new browser tab.</p>
    </header>
    <div class="toolbar">
      <input id="search" type="search" placeholder="Search games..." aria-label="Search games" disabled>
      <span class="count" id="count" aria-live="polite">Loading games…</span>
    </div>
    <section class="grid" id="games" aria-label="Available games"></section>
    <div class="message" id="message" role="status">Loading your game list…</div>
    <footer>Hosted with Vite and GitHub Pages</footer>
  </main>
`;

const grid = document.querySelector('#games');
const message = document.querySelector('#message');
const search = document.querySelector('#search');
const count = document.querySelector('#count');
let cards = [];

function filterGames() {
  const query = search.value.trim().toLowerCase();
  let visible = 0;
  for (const card of cards) {
    const matches = card.dataset.search.includes(query);
    card.hidden = !matches;
    if (matches) visible++;
  }
  count.textContent = `${visible} game${visible === 1 ? '' : 's'}`;
  message.hidden = visible > 0;
  message.textContent = visible ? '' : 'No games match your search.';
}

async function loadGames() {
  try {
    const response = await fetch(`${import.meta.env.BASE_URL}games.json`, { cache: 'no-store' });
    if (!response.ok) throw new Error(`Could not load games.json (HTTP ${response.status}).`);
    const games = await response.json();
    if (!Array.isArray(games)) throw new Error('games.json must contain a JSON array.');

    for (const game of games) {
      if (!game || typeof game.name !== 'string' || typeof game.path !== 'string') continue;

      const link = document.createElement('a');
      link.className = 'game';
      const encodedPath = game.path.split('/').map(encodeURIComponent).join('/');
      link.href = `${import.meta.env.BASE_URL}${encodedPath}`;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.dataset.search = `${game.name} ${game.folder ?? ''}`.toLowerCase();

      const number = document.createElement('span');
      number.className = 'number';
      number.textContent = game.folder?.match(/^\d+/)?.[0] ?? '🎮';

      const details = document.createElement('span');
      const name = document.createElement('span');
      name.className = 'game-name';
      name.textContent = game.name;
      const play = document.createElement('span');
      play.className = 'play';
      play.textContent = 'Open in new tab ↗';
      details.append(name, play);
      link.append(number, details);
      grid.append(link);
      cards.push(link);
    }

    search.disabled = false;
    search.addEventListener('input', filterGames);
    if (cards.length) filterGames();
    else {
      count.textContent = '0 games';
      message.textContent = 'No game folders containing HTML files were found.';
      message.hidden = false;
    }
  } catch (error) {
    count.textContent = 'Unable to load games';
    message.textContent = `${error.message} Run npm run dev or npm run build to generate it.`;
    message.hidden = false;
  }
}
loadGames();
