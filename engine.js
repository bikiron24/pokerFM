/* Texas Hold'em engine: no-limit, blinds, betting rounds, side pots, hand ranking, bots. */
(function (root) {
  'use strict';
  const SUITS = ['s', 'h', 'd', 'c'];
  const HAND_NAMES = ['High card', 'Pair', 'Two pair', 'Three of a kind', 'Straight', 'Flush', 'Full house', 'Four of a kind', 'Straight flush'];
  const RANK_NAME = { 2: '2', 3: '3', 4: '4', 5: '5', 6: '6', 7: '7', 8: '8', 9: '9', 10: '10', 11: 'J', 12: 'Q', 13: 'K', 14: 'A' };
  const RANK_WORD = { 2: 'Twos', 3: 'Threes', 4: 'Fours', 5: 'Fives', 6: 'Sixes', 7: 'Sevens', 8: 'Eights', 9: 'Nines', 10: 'Tens', 11: 'Jacks', 12: 'Queens', 13: 'Kings', 14: 'Aces' };
  const HIGH_WORD = { 5: 'Five', 6: 'Six', 7: 'Seven', 8: 'Eight', 9: 'Nine', 10: 'Ten', 11: 'Jack', 12: 'Queen', 13: 'King', 14: 'Ace' };

  function makeDeck() { const d = []; for (const s of SUITS) for (let r = 2; r <= 14; r++) d.push({ r, s }); return d; }
  function shuffle(a, rng) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function cardStr(c) { return RANK_NAME[c.r] + c.s; }

  // Score five cards as [category, ...tiebreakers]
  function eval5(c) {
    const rs = c.map(x => x.r).sort((a, b) => b - a);
    const flush = c[0].s === c[1].s && c[1].s === c[2].s && c[2].s === c[3].s && c[3].s === c[4].s;
    const cnt = {}; for (const r of rs) cnt[r] = (cnt[r] || 0) + 1;
    const groups = Object.keys(cnt).map(r => [cnt[r], +r]).sort((a, b) => b[0] - a[0] || b[1] - a[1]);
    const ord = groups.map(g => g[1]);
    let sh = 0;
    if (groups.length === 5) { if (rs[0] - rs[4] === 4) sh = rs[0]; else if (rs[0] === 14 && rs[1] === 5) sh = 5; }
    if (sh && flush) return [8, sh];
    if (groups[0][0] === 4) return [7].concat(ord);
    if (groups[0][0] === 3 && groups[1][0] === 2) return [6].concat(ord);
    if (flush) return [5].concat(rs);
    if (sh) return [4, sh];
    if (groups[0][0] === 3) return [3].concat(ord);
    if (groups[0][0] === 2 && groups[1][0] === 2) return [2].concat(ord);
    if (groups[0][0] === 2) return [1].concat(ord);
    return [0].concat(rs);
  }
  function scoreNum(a) { let s = 0; for (let i = 0; i < 6; i++) s = s * 15 + (a[i] || 0); return s; }

  // Best 5 of 5..7 cards
  function bestHand(cards) {
    const n = cards.length; let best = null, bestCards = null, bestN = -1;
    for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) for (let c = b + 1; c < n; c++) for (let d = c + 1; d < n; d++) for (let e = d + 1; e < n; e++) {
      const five = [cards[a], cards[b], cards[c], cards[d], cards[e]];
      const sc = eval5(five); const num = scoreNum(sc);
      if (num > bestN) { bestN = num; best = sc; bestCards = five; }
    }
    return { score: best, value: bestN, cards: bestCards, name: handName(best) };
  }
  function handName(sc) {
    if (!sc) return '';
    const k = sc[0];
    if (k === 8) return sc[1] === 14 ? 'Royal flush' : 'Straight flush';
    if (k === 7) return 'Four ' + RANK_WORD[sc[1]].toLowerCase();
    if (k === 6) return 'Full house';
    if (k === 5) return 'Flush';
    if (k === 4) return HIGH_WORD[sc[1]] + '-high straight';
    if (k === 3) return 'Three ' + RANK_WORD[sc[1]].toLowerCase();
    if (k === 2) return 'Two pair';
    if (k === 1) return 'Pair of ' + RANK_WORD[sc[1]].toLowerCase();
    return HIGH_WORD[sc[1]] ? HIGH_WORD[sc[1]] + ' high' : 'High card';
  }
  // Partial hand (2-4 cards) label for preflop etc.
  function describe(cards) {
    if (cards.length >= 5) return bestHand(cards).name;
    if (cards.length === 2) return cards[0].r === cards[1].r ? 'Pair of ' + RANK_WORD[cards[0].r].toLowerCase() : '';
    return '';
  }

  class Game {
    constructor(opts) {
      this.sb = opts.sb || 5; this.bb = opts.bb || 10;
      this.rng = opts.rng || Math.random;
      this.players = opts.players.map((p, i) => ({ id: i, name: p.name, bot: !!p.bot, style: p.style || null, stack: p.stack, hole: [], folded: false, allIn: false, bet: 0, total: 0, acted: false, lvl: -1, out: false, last: null }));
      this.dealer = opts.dealer != null ? opts.dealer : -1;
      this.handNo = 0; this.stage = 'idle'; this.board = []; this.log = [];
    }
    nextIdx(i, pred) { const n = this.players.length; for (let k = 1; k <= n; k++) { const j = ((i + k) % n + n) % n; if (pred(this.players[j])) return j; } return -1; }
    canAct(p) { return !p.out && !p.folded && !p.allIn; }
    live() { return this.players.filter(p => !p.out && !p.folded); }
    pot() { return this.players.reduce((s, p) => s + p.total, 0); }
    potBehind() { return this.players.reduce((s, p) => s + p.total - p.bet, 0); }

    startHand() {
      for (const p of this.players) p.out = p.stack <= 0;
      const seated = this.players.filter(p => !p.out);
      if (seated.length < 2) { this.stage = 'over'; return false; }
      for (const p of this.players) Object.assign(p, { hole: [], folded: false, allIn: false, bet: 0, total: 0, acted: false, lvl: -1, last: null, best: null });
      this.handNo++; this.board = []; this.log = []; this.result = null;
      this.dealer = this.nextIdx(this.dealer, p => !p.out);
      const heads = seated.length === 2;
      this.sbI = heads ? this.dealer : this.nextIdx(this.dealer, p => !p.out);
      this.bbI = this.nextIdx(this.sbI, p => !p.out);
      // online: a guest gets the host's deck order, with cards it may not see masked
      this.deck = this.nextDeck ? this.nextDeck.slice() : shuffle(makeDeck(), this.rng); this.nextDeck = null;
      this.deck0 = this.deck.slice();
      // dealing starts with the first player left of the dealer (heads-up: the big blind)
      const first = this.nextIdx(this.dealer, p => !p.out);
      for (let r = 0; r < 2; r++) { let i = first; for (let k = 0; k < seated.length; k++) { this.players[i].hole.push(this.deck.pop()); i = this.nextIdx(i, p => !p.out); } }
      this.street = 'preflop';
      this.post(this.sbI, this.sb); this.players[this.sbI].last = { type: 'sb', amount: this.players[this.sbI].bet };
      this.post(this.bbI, this.bb); this.players[this.bbI].last = { type: 'bb', amount: this.players[this.bbI].bet };
      this.currentBet = this.bb; this.minRaise = this.bb; this.raiseLvl = 0;
      this.note(`Hand ${this.handNo}. ${this.players[this.dealer].name} deals. Blinds ${this.sb}/${this.bb}.`);
      this.stage = 'betting';
      this.toAct = this.nextIdx(this.bbI, p => this.canAct(p));
      this.checkRound();
      return true;
    }
    note(s) { this.log.push(s); }
    post(i, amt) { const p = this.players[i]; const a = Math.min(amt, p.stack); p.stack -= a; p.bet += a; p.total += a; if (p.stack === 0) p.allIn = true; return a; }

    legal(i) {
      const p = this.players[i];
      const toCall = Math.min(Math.max(0, this.currentBet - p.bet), p.stack);
      const maxTo = p.bet + p.stack;
      const others = this.players.some(q => q !== p && this.canAct(q));
      const reopened = !p.acted || p.lvl < this.raiseLvl;
      const canRaise = p.stack > toCall && reopened && others;
      const minTo = Math.min(this.currentBet + this.minRaise, maxTo);
      return { toCall, canCheck: toCall === 0, canRaise, minTo, maxTo, isBet: this.currentBet === 0 };
    }

    act(i, a) {
      if (this.stage !== 'betting' || i !== this.toAct) throw new Error('Not your turn');
      const p = this.players[i]; const L = this.legal(i);
      let type = a.type;
      if (type === 'check' && !L.canCheck) type = 'call';
      if (type === 'call' && L.toCall === 0) type = 'check';
      if (type === 'raise' && !L.canRaise) type = L.canCheck ? 'check' : 'call';
      if (type === 'fold') { p.folded = true; p.last = { type: 'fold' }; this.note(`${p.name} folds.`); }
      else if (type === 'check') { p.last = { type: 'check' }; this.note(`${p.name} checks.`); }
      else if (type === 'call') { const amt = this.post(i, L.toCall); p.last = { type: p.allIn ? 'allin' : 'call', amount: p.bet }; this.note(`${p.name} calls ${amt}${p.allIn ? ' (all in)' : ''}.`); }
      else if (type === 'raise') {
        let to = Math.round(a.to || L.minTo);
        to = Math.max(L.minTo, Math.min(L.maxTo, to));
        const size = to - this.currentBet;
        const wasBet = this.currentBet === 0;
        if (size >= this.minRaise) { this.minRaise = size; this.raiseLvl++; }
        this.currentBet = Math.max(this.currentBet, to);
        this.post(i, to - p.bet);
        p.last = { type: p.allIn ? 'allin' : (wasBet ? 'bet' : 'raise'), amount: p.bet };
        this.note(`${p.name} ${wasBet ? 'bets' : 'raises to'} ${p.bet}${p.allIn ? ' (all in)' : ''}.`);
      }
      p.acted = true; p.lvl = this.raiseLvl;
      this.checkRound(i);
      return type;
    }

    checkRound(from) {
      const live = this.live();
      if (live.length === 1) { this.finishUncontested(live[0]); return; }
      const actors = this.players.filter(p => this.canAct(p));
      const pending = actors.filter(p => !p.acted || p.bet < this.currentBet);
      // Nobody left to respond: an all-in for less leaves a lone actor already matched
      if (pending.length === 0 || (actors.length === 1 && pending.length === 1 && actors[0].bet >= this.currentBet)) { this.stage = 'street'; this.toAct = -1; return; }
      const start = from != null ? from : this.toAct - 1;
      this.toAct = this.nextIdx(start, p => this.canAct(p) && (!p.acted || p.bet < this.currentBet));
    }

    // Move bets to pot and deal the next street (or show down). Returns new cards.
    nextStreet() {
      if (this.stage !== 'street') return [];
      for (const p of this.players) { p.bet = 0; p.acted = false; p.lvl = -1; if (!p.folded && !p.allIn) p.last = null; }
      this.currentBet = 0; this.minRaise = this.bb; this.raiseLvl = 0;
      let cards = [];
      if (this.street === 'river') { this.showdown(); return []; }
      if (this.forceNext) { const L = this.deck.length; this.forceNext.forEach((c, k) => { this.deck[L - 2 - k] = c; }); this.forceNext = null; }
      this.deck.pop(); // burn
      if (this.street === 'preflop') { this.street = 'flop'; cards = [this.deck.pop(), this.deck.pop(), this.deck.pop()]; }
      else if (this.street === 'flop') { this.street = 'turn'; cards = [this.deck.pop()]; }
      else { this.street = 'river'; cards = [this.deck.pop()]; }
      this.board.push(...cards);
      this.note(`${this.street[0].toUpperCase() + this.street.slice(1)}: ${this.board.map(cardStr).join(' ')}.`);
      const actors = this.players.filter(p => this.canAct(p));
      if (actors.length <= 1) { this.stage = 'street'; this.toAct = -1; this.runout = true; }
      else { this.stage = 'betting'; this.toAct = this.nextIdx(this.dealer, p => this.canAct(p)); }
      return cards;
    }

    // the cards the next street will show, without dealing them
    peekStreet() {
      if (this.stage !== 'street' || this.street === 'river') return [];
      const d = this.deck, L = d.length;
      return this.street === 'preflop' ? [d[L - 2], d[L - 3], d[L - 4]] : [d[L - 2]];
    }

    pots() {
      const contrib = this.players.map(p => p.total);
      const liveTotals = [...new Set(this.players.filter(p => !p.out && !p.folded && p.total > 0).map(p => p.total))].sort((a, b) => a - b);
      const pots = []; let prev = 0;
      for (const L of liveTotals) {
        let amount = 0;
        for (const c of contrib) amount += Math.max(0, Math.min(c, L) - prev);
        const elig = this.players.filter(p => !p.out && !p.folded && p.total >= L).map(p => p.id);
        const last = pots[pots.length - 1];
        if (last && last.eligible.join() === elig.join()) last.amount += amount; else pots.push({ amount, eligible: elig });
        prev = L;
      }
      // Folded chips above every live total (rare) go to the last pot
      let extra = 0; for (const c of contrib) extra += Math.max(0, c - prev);
      if (extra && pots.length) pots[pots.length - 1].amount += extra;
      return pots;
    }

    showdown() {
      const live = this.live();
      for (const p of live) p.best = bestHand(p.hole.concat(this.board));
      const pots = this.pots();
      const awards = this.players.map(() => 0);
      const out = [];
      for (const pot of pots) {
        const contenders = pot.eligible.map(id => this.players[id]);
        if (contenders.length === 1) { awards[contenders[0].id] += pot.amount; out.push({ amount: pot.amount, winners: [contenders[0].id], hand: contenders[0].best.name, refund: true }); continue; }
        const top = Math.max(...contenders.map(p => p.best.value));
        const winners = contenders.filter(p => p.best.value === top);
        const share = Math.floor(pot.amount / winners.length);
        let rem = pot.amount - share * winners.length;
        for (const w of winners) awards[w.id] += share;
        // Odd chips go to winners closest left of the dealer
        let i = this.dealer;
        while (rem > 0) { i = this.nextIdx(i, () => true); if (winners.some(w => w.id === i)) { awards[i]++; rem--; } }
        out.push({ amount: pot.amount, winners: winners.map(w => w.id), hand: winners[0].best.name });
      }
      awards.forEach((a, id) => { this.players[id].stack += a; });
      for (const r of out) if (!r.refund) this.note(`${r.winners.map(id => this.players[id].name).join(' and ')} win${r.winners.length > 1 ? '' : 's'} ${r.amount} with ${r.hand.toLowerCase()}.`);
      this.result = { showdown: true, pots: out, awards, shown: live.map(p => p.id) };
      this.stage = 'done'; this.toAct = -1;
    }

    finishUncontested(p) {
      const amount = this.pot();
      p.stack += amount;
      this.note(`${p.name} wins ${amount}.`);
      const awards = this.players.map(q => (q === p ? amount : 0));
      this.result = { showdown: false, pots: [{ amount, winners: [p.id] }], awards, shown: [] };
      this.stage = 'done'; this.toAct = -1;
    }
  }

  // Monte Carlo equity vs `opp` random hands
  function equity(hole, board, opp, sims, rng) {
    rng = rng || Math.random;
    const used = new Set(hole.concat(board).map(cardStr));
    const rest = makeDeck().filter(c => !used.has(cardStr(c)));
    let win = 0;
    for (let s = 0; s < sims; s++) {
      const d = rest.slice();
      // partial shuffle of what we need
      const need = opp * 2 + (5 - board.length);
      for (let i = 0; i < need; i++) { const j = i + Math.floor(rng() * (d.length - i)); const t = d[i]; d[i] = d[j]; d[j] = t; }
      let k = 0;
      const b = board.slice(); while (b.length < 5) b.push(d[k++]);
      const me = bestHand(hole.concat(b)).value;
      let best = 0, ties = 0, lose = false;
      for (let o = 0; o < opp; o++) {
        const v = bestHand([d[k++], d[k++]].concat(b)).value;
        if (v > me) { lose = true; break; }
        if (v === me) ties++;
      }
      if (!lose) win += 1 / (ties + 1);
    }
    return win / sims;
  }

  // Simple, believable bot. style: {loose 0..1, aggro 0..1}
  function botDecide(g, i, rng) {
    rng = rng || Math.random;
    const p = g.players[i]; const L = g.legal(i);
    const st = p.style || { loose: 0.5, aggro: 0.5 };
    const opp = Math.max(1, g.live().length - 1);
    const eq = equity(p.hole, g.board, Math.min(opp, 4), g.board.length ? 160 : 120, rng);
    const pot = g.pot();
    const odds = L.toCall / (pot + L.toCall || 1);
    const rel = eq * (opp + 1); // 1.0 = average hand at this table
    const noise = (rng() - 0.5) * 0.25;
    const strength = rel + noise + (st.loose - 0.5) * 0.3;
    const raiseTo = frac => {
      const size = Math.max(L.minTo, Math.round((g.currentBet + (pot + L.toCall) * frac) / g.sb) * g.sb);
      return Math.min(L.maxTo, size);
    };
    // Strong: raise
    if (L.canRaise && (strength > 1.75 || (strength > 1.35 && rng() < st.aggro))) {
      const big = strength > 2.2 && rng() < 0.4;
      return { type: 'raise', to: raiseTo(big ? 1 : 0.5 + rng() * 0.25) };
    }
    // Occasional bluff when checked to
    if (L.canRaise && L.canCheck && rng() < st.aggro * 0.12) return { type: 'raise', to: raiseTo(0.5) };
    if (L.canCheck) return { type: 'check' };
    const cheap = L.toCall <= g.bb * (1 + st.loose * 2) && g.street === 'preflop';
    const commit = L.toCall / (p.stack + p.bet) ;
    const bar = g.street === 'preflop' ? 1.18 - st.loose * 0.3 : 0.85;
    if ((eq > odds * (1.2 + commit * 1.5) && strength > bar) || (cheap && strength > bar - 0.05) || strength > 1.45) return { type: 'call' };
    return { type: 'fold' };
  }

  const api = { Game, makeDeck, shuffle, eval5, bestHand, handName, describe, equity, botDecide, cardStr, RANK_NAME, HAND_NAMES };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Poker = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
