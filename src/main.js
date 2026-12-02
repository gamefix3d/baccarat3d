import './style.css';
import { showEndgame } from './endgame.js';
import { BaccaratGame } from './baccarat-engine.js';
import { BaccaratRenderer } from './renderer.js';
import { TABLE_THEMES, CARD_BACKS, getTableTheme, getCardBack, loadThemePrefs, saveThemePrefs } from './themes.js';

const $ = (id) => document.getElementById(id);
const game = new BaccaratGame(1000);
const renderer = new BaccaratRenderer($('board'));
renderer.renderLoop();
window.addEventListener('resize', () => renderer.resize());

let chip = 25;
let side = 'player';
let toastTimer = null;
function showToast(msg) {
  const el = $('toast'); el.textContent = msg; el.classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove('show'), 2500);
}

function updateUI() {
  renderer.sync(game);
  $('bank-pill').textContent = `$${game.bankroll.toLocaleString()}`;
  const r = game.lastResult;
  $('player-pill').textContent = r ? `Player: ${r.pTotal}` : 'Player: —';
  $('banker-pill').textContent = r ? `Banker: ${r.bTotal}` : 'Banker: —';
  if (r) $('status-pill').textContent = `${r.winner.toUpperCase()} wins (${r.pTotal} vs ${r.bTotal})`;

  $('log').replaceChildren();
  game.history.slice(0, 15).forEach((h) => {
    const li = document.createElement('li');
    li.className = 'flex justify-between px-1.5 py-0.5 rounded bg-white/[0.02]';
    const sign = h.net >= 0 ? `+$${h.net}` : `-$${Math.abs(h.net)}`;
    li.innerHTML = `<span>${h.winner.toUpperCase()} (${h.pTotal}–${h.bTotal})</span><span class="${h.net >= 0 ? 'text-emerald-300' : 'text-rose-300'}">${sign}</span>`;
    $('log').appendChild(li);
  });
}

document.querySelectorAll('[data-chip]').forEach((b) =>
  b.addEventListener('click', () => {
    chip = Number(b.dataset.chip);
    document.querySelectorAll('[data-chip]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
  })
);
document.querySelectorAll('[data-side]').forEach((b) =>
  b.addEventListener('click', () => {
    side = b.dataset.side;
    document.querySelectorAll('[data-side]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
  })
);

$('btn-deal').addEventListener('click', () => {
  if (game.bankroll < chip) { game.bankroll = 1000; showToast('Bankroll refilled to $1,000'); }
  const res = game.deal(side, chip);
  if (res) {
    showToast(res.net > 0 ? `Won $${res.net}!` : res.net === 0 ? 'Push!' : `${res.winner} wins`);
    if (res.net > 0) {
      showEndgame({
        container: $('board').parentElement,
        outcome: 'round',
        title: `+$${res.net} Win!`,
        subtitle: `${res.winner.toUpperCase()} wins (${res.pTotal} vs ${res.bTotal})`,
        autoHideMs: 2200,
      });
    }
  }
  updateUI();
});

document.querySelectorAll('.tab-btn').forEach((b) =>
  b.addEventListener('click', () => {
    const t = b.dataset.tab;
    document.querySelectorAll('.tab-btn').forEach((x) => x.setAttribute('aria-selected', String(x.dataset.tab === t)));
    $('panel-play').classList.toggle('hidden', t !== 'play');
    $('panel-play').classList.toggle('flex', t === 'play');
    $('panel-learn').classList.toggle('hidden', t !== 'learn');
    $('panel-learn').classList.toggle('flex', t === 'learn');
  })
);

let prefs = loadThemePrefs();
for (const t of TABLE_THEMES) { const o = document.createElement('option'); o.value = t.id; o.textContent = t.name; $('table-theme').appendChild(o); }
for (const b of CARD_BACKS) { const o = document.createElement('option'); o.value = b.id; o.textContent = b.name; $('back-theme').appendChild(o); }
$('table-theme').value = prefs.tableId; $('back-theme').value = prefs.backId;
renderer.setTableTheme(getTableTheme(prefs.tableId)); renderer.setCardBack(getCardBack(prefs.backId));
$('table-theme').addEventListener('change', () => { prefs = { ...prefs, tableId: $('table-theme').value }; renderer.setTableTheme(getTableTheme(prefs.tableId)); saveThemePrefs(prefs); });
$('back-theme').addEventListener('change', () => { prefs = { ...prefs, backId: $('back-theme').value }; renderer.setCardBack(getCardBack(prefs.backId)); saveThemePrefs(prefs); });

updateUI();
