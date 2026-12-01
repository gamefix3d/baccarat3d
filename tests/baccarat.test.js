import test from 'node:test';
import assert from 'node:assert/strict';
import { BaccaratGame, baccaratValue } from '../src/baccarat-engine.js';

test('baccaratValue takes sum mod 10 with face cards worth 0', () => {
  assert.equal(baccaratValue([{ rank: 13, suit: 'spades' }, { rank: 9, suit: 'hearts' }]), 9);
  assert.equal(baccaratValue([{ rank: 7, suit: 'clubs' }, { rank: 8, suit: 'diamonds' }]), 5);
});

test('player win pays 1:1, banker win pays 0.95:1, tie pays 8:1 and pushes player/banker', () => {
  const g = new BaccaratGame(1000);
  const r1 = g.deal('player', 100, {
    player: [{ rank: 4, suit: 'spades' }, { rank: 5, suit: 'hearts' }],
    banker: [{ rank: 2, suit: 'clubs' }, { rank: 4, suit: 'diamonds' }],
  });
  assert.equal(r1.winner, 'player');
  assert.equal(r1.net, 100);
  assert.equal(g.bankroll, 1100);

  const r2 = g.deal('banker', 100, {
    player: [{ rank: 2, suit: 'spades' }, { rank: 3, suit: 'hearts' }],
    banker: [{ rank: 4, suit: 'clubs' }, { rank: 4, suit: 'diamonds' }],
  });
  assert.equal(r2.winner, 'banker');
  assert.equal(r2.net, 95);

  const r3 = g.deal('tie', 50, {
    player: [{ rank: 4, suit: 'spades' }, { rank: 4, suit: 'hearts' }],
    banker: [{ rank: 3, suit: 'clubs' }, { rank: 5, suit: 'diamonds' }],
  });
  assert.equal(r3.winner, 'tie');
  assert.equal(r3.net, 400);

  // Player/Banker bets push on tie
  const before = g.bankroll;
  const r4 = g.deal('player', 100, {
    player: [{ rank: 5, suit: 'spades' }, { rank: 2, suit: 'hearts' }],
    banker: [{ rank: 3, suit: 'clubs' }, { rank: 4, suit: 'diamonds' }],
  });
  assert.equal(r4.winner, 'tie');
  assert.equal(r4.net, 0);
  assert.equal(g.bankroll, before);
});

test('automatic third-card drawing rules execute cleanly over many hands and reshuffle shoe', () => {
  const g = new BaccaratGame(10000);
  for (let i = 0; i < 60; i++) {
    const res = g.deal(i % 2 === 0 ? 'player' : 'banker', 10);
    assert.ok(res);
    assert.ok(g.player.length === 2 || g.player.length === 3);
    assert.ok(g.banker.length === 2 || g.banker.length === 3);
    assert.ok(res.pTotal >= 0 && res.pTotal <= 9);
    assert.ok(res.bTotal >= 0 && res.bTotal <= 9);
  }
  assert.equal(g.deal('invalid', 10), null);
  assert.equal(g.deal('player', 0), null);
  assert.equal(g.deal('player', g.bankroll + 1), null);
});
