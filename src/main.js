import './style.css';
import './focus.js';
import { showEndgame } from './endgame.js';
import { sfx } from './sfx.js';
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
    sfx.play('chip');
  })
);
document.querySelectorAll('[data-side]').forEach((b) =>
  b.addEventListener('click', () => {
    side = b.dataset.side;
    document.querySelectorAll('[data-side]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    sfx.play('select');
  })
);
document.querySelectorAll('[data-chip], [data-side], #btn-deal').forEach((b) => { b.dataset.sfx = 'off'; });

// Cards appear instantly, so the deal is staggered: P, B, P, B, then any third cards, then the reveal and the payout.
const DEAL_GAP = 0.25;
let dealtOnce = false;
function dealSounds(res, game_, shoeBefore) {
  const reshuffled = game_.shoe.length > shoeBefore;
  if (!dealtOnce || reshuffled) sfx.play('shuffle');
  const lead = dealtOnce ? 0 : 0.35;
  dealtOnce = true;
  sfx.play('chips', { delay: lead });
  const p = game_.player.length, b = game_.banker.length;
  let t = lead + 0.15;
  for (let i = 0; i < p + b; i++, t += DEAL_GAP) sfx.play('deal', { delay: t, rate: 0.95 + Math.random() * 0.1 });
  sfx.play('flip', { delay: t });
  t += 0.35;
  if (p === 2 && b === 2 && Math.max(res.pTotal, res.bTotal) >= 8) sfx.play('chime', { delay: t });
  if (res.net > 0) {
    sfx.play(res.net >= 50 ? 'cash' : 'coin', { delay: t + 0.1 });
    if (res.betSide === 'tie') sfx.play('chime', { delay: t + 0.3 });
  } else if (res.net < 0) sfx.play('bad', { delay: t + 0.1 });
  else sfx.play('tick', { delay: t + 0.1 });
}

function doDeal(forced = null) {
  if (game.bankroll < chip) { game.bankroll = 1000; showToast('Bankroll refilled to $1,000'); }
  const shoeBefore = game.shoe.length;
  const res = game.deal(side, chip, forced);
  if (res) {
    dealSounds(res, game, shoeBefore);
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
}
$('btn-deal').addEventListener('click', () => doDeal());
window.__gf3d = { game, deal: (forced) => doDeal(forced) };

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
