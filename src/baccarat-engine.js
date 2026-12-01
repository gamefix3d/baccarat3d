export const SUITS = ['spades', 'hearts', 'diamonds', 'clubs'];
export const SUIT_SYMBOL = { spades: '♠', hearts: '♥', diamonds: '♦', clubs: '♣' };
export const RANK_LABEL = {
  1: 'A', 2: '2', 3: '3', 4: '4', 5: '5', 6: '6', 7: '7',
  8: '8', 9: '9', 10: '10', 11: 'J', 12: 'Q', 13: 'K',
};

export function cardPoints(card) {
  return card.rank >= 10 ? 0 : card.rank;
}

export function baccaratValue(cards) {
  return cards.reduce((s, c) => s + cardPoints(c), 0) % 10;
}

export function createShoe(decks = 8) {
  const shoe = [];
  for (let d = 0; d < decks; d++) {
    for (const suit of SUITS) {
      for (let rank = 1; rank <= 13; rank++) {
        shoe.push({ rank, suit, id: `${d}-${rank}-${suit}` });
      }
    }
  }
  for (let i = shoe.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shoe[i], shoe[j]] = [shoe[j], shoe[i]];
  }
  return shoe;
}

export class BaccaratGame {
  constructor(bankroll = 1000) {
    this.bankroll = bankroll;
    this.shoe = createShoe(8);
    this.player = [];
    this.banker = [];
    this.history = [];
    this.lastResult = null;
  }

  _draw() {
    if (this.shoe.length < 15) this.shoe = createShoe(8);
    return this.shoe.pop();
  }

  deal(betSide, betAmount, forced = null) {
    if (!['player', 'banker', 'tie'].includes(betSide)) return null;
    if (betAmount <= 0 || betAmount > this.bankroll) return null;

    this.bankroll -= betAmount;
    if (forced) {
      this.player = forced.player.slice();
      this.banker = forced.banker.slice();
    } else {
      this.player = [this._draw(), this._draw()];
      this.banker = [this._draw(), this._draw()];
      let pVal = baccaratValue(this.player);
      let bVal = baccaratValue(this.banker);

      // Natural 8 or 9 ends immediately
      if (pVal < 8 && bVal < 8) {
        let pThird = null;
        if (pVal <= 5) {
          pThird = this._draw();
          this.player.push(pThird);
        }
        if (pThird === null) {
          if (bVal <= 5) this.banker.push(this._draw());
        } else {
          const p3 = cardPoints(pThird);
          const bankerDraws =
            bVal <= 2 ||
            (bVal === 3 && p3 !== 8) ||
            (bVal === 4 && p3 >= 2 && p3 <= 7) ||
            (bVal === 5 && p3 >= 4 && p3 <= 7) ||
            (bVal === 6 && (p3 === 6 || p3 === 7));
          if (bankerDraws) this.banker.push(this._draw());
        }
      }
    }

    const pTotal = baccaratValue(this.player);
    const bTotal = baccaratValue(this.banker);
    const winner = pTotal > bTotal ? 'player' : bTotal > pTotal ? 'banker' : 'tie';

    let payout = 0;
    if (winner === 'tie') {
      if (betSide === 'tie') payout = betAmount * 9; // 8:1 + stake
      else payout = betAmount; // push on tie
    } else if (winner === betSide) {
      if (betSide === 'player') payout = betAmount * 2;
      else if (betSide === 'banker') payout = betAmount + Math.floor(betAmount * 0.95);
    }

    this.bankroll += payout;
    const res = {
      winner,
      betSide,
      betAmount,
      payout,
      net: payout - betAmount,
      pTotal,
      bTotal,
    };
    this.lastResult = res;
    this.history.unshift(res);
    return res;
  }
}
