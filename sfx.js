/* Poker FM sound effects: short clips made with ElevenLabs, played through WebAudio.
   Clips load after the first tap (browsers block sound until then). Missing clips fall back to a tiny synth blip. */
(function (root) {
  const NAMES = ['deal', 'shuffle', 'check', 'fold', 'turn', 'win', 'chat', 'join', 'pick', 'whoosh', 'flip', 'reveal', 'lose', 'bigwin', 'start', 'tick', 'bell', 'page', 'jackpot'];
  /* chips clinking (bets, calls, raises, all-in, pot sweep) is switched off everywhere: he asked to remove the coin sounds */
  const OFF = new Set(['chips', 'rake', 'raise', 'allin', 'tap']);
  /* kept soft on purpose: he asked for gentle, delightful sounds, nothing harsh */
  const VOL = { deal: .55, shuffle: .6, chips: .42, rake: .45, check: .5, fold: .5, turn: .4, tap: .15, win: .5, chat: .35, join: .4, allin: .5, pick: .55, whoosh: .3, flip: .5, raise: .48, reveal: .42, lose: .38, bigwin: .5, start: .6, tick: .22, bell: .5, page: .8, jackpot: .6 };
  let ctx = null, master = null, on = true;
  const buf = {}, last = {};
  try { on = localStorage.getItem('pfm.sound') !== '0'; } catch (e) {}
  function unlock() { try { const s = ctx.createBufferSource(); s.buffer = ctx.createBuffer(1, 1, 22050); s.connect(ctx.destination); s.start(0); } catch (e) {} }
  function init() {
    if (ctx) { if (ctx.state !== 'running') { ctx.resume().catch(() => {}); unlock(); } return; }
    const AC = root.AudioContext || root.webkitAudioContext; if (!AC) return;
    ctx = new AC(); master = ctx.createGain(); master.gain.value = .85;
    /* softening chain: roll off the sharp top end and even out peaks */
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 5200; lp.Q.value = .5;
    const cmp = ctx.createDynamicsCompressor(); cmp.threshold.value = -24; cmp.knee.value = 18; cmp.ratio.value = 3; cmp.attack.value = .004; cmp.release.value = .2;
    master.connect(lp); lp.connect(cmp); cmp.connect(ctx.destination);
    unlock(); if (ctx.state !== 'running') ctx.resume().catch(() => {});
    NAMES.forEach(n => fetch('sfx/' + n + '.mp3?v=5').then(r => r.ok ? r.arrayBuffer() : Promise.reject()).then(a => ctx.decodeAudioData(a)).then(b => { buf[n] = b; }).catch(() => {}));
  }
  ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown'].forEach(ev => root.addEventListener(ev, init, { capture: true, passive: true }));
  function blip(n) {
    const f = { win: [523, 659, 784], allin: [196, 262, 330], chat: [880], join: [587, 784] }[n] || [440];
    f.forEach((hz, k) => {
      const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + k * .09;
      o.type = 'sine'; o.frequency.value = hz; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.18, t + .01); g.gain.exponentialRampToValueAtTime(.001, t + .25);
      o.connect(g); g.connect(master); o.start(t); o.stop(t + .3);
    });
  }
  function play(n, opt) {
    if (ctx && ctx.state !== 'running') ctx.resume().catch(() => {});
    if (!on || !ctx || ctx.state !== 'running' || OFF.has(n)) return;
    const now = performance.now(); if (last[n] && now - last[n] < 45) return; last[n] = now;
    if (!buf[n]) { if (n === 'win' || n === 'allin' || n === 'chat' || n === 'join') blip(n); return; }
    const s = ctx.createBufferSource(), g = ctx.createGain();
    s.buffer = buf[n]; s.playbackRate.value = (opt && opt.rate) || (n === 'deal' || n === 'chips' ? .94 + Math.random() * .12 : 1);
    const v = VOL[n] * ((opt && opt.vol) || 1), t = ctx.currentTime;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .012); // no clicky attack
    s.connect(g); g.connect(master); s.start(t);
  }
  const sfx = (n, opt) => { try { play(n, opt); } catch (e) {} };
  sfx.at = (n, ms, opt) => setTimeout(() => sfx(n, opt), ms);
  sfx.on = () => on;
  sfx.set = v => { on = v; try { localStorage.setItem('pfm.sound', v ? '1' : '0'); } catch (e) {} if (v) init(); };
  root.sfx = sfx;
})(window);
