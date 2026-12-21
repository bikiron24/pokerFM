/* Poker FM sound effects: short clips made with ElevenLabs, played through WebAudio.
   Clips load after the first tap (browsers block sound until then). Missing clips fall back to a tiny synth blip. */
(function (root) {
  const NAMES = ['deal', 'shuffle', 'chips', 'rake', 'check', 'fold', 'turn', 'tap', 'win', 'chat', 'join', 'allin', 'pick', 'whoosh', 'flip', 'raise', 'reveal', 'lose', 'bigwin', 'start', 'tick', 'bell', 'page'];
  const VOL = { deal: .55, shuffle: .7, chips: .6, rake: .6, check: .7, fold: .45, turn: .55, tap: .25, win: .7, chat: .5, join: .55, allin: .75, pick: .55, whoosh: .45, flip: .6, raise: .7, reveal: .6, lose: .5, bigwin: .75, start: .6, tick: .3, bell: .75, page: .7 };
  let ctx = null, master = null, on = true;
  const buf = {}, last = {};
  try { on = localStorage.getItem('pfm.sound') !== '0'; } catch (e) {}
  function init() {
    if (ctx) { if (ctx.state !== 'running') ctx.resume(); return; }
    const AC = root.AudioContext || root.webkitAudioContext; if (!AC) return;
    ctx = new AC(); master = ctx.createGain(); master.gain.value = .9; master.connect(ctx.destination);
    NAMES.forEach(n => fetch('sfx/' + n + '.mp3').then(r => r.ok ? r.arrayBuffer() : Promise.reject()).then(a => ctx.decodeAudioData(a)).then(b => { buf[n] = b; }).catch(() => {}));
  }
  ['pointerdown', 'touchend', 'click', 'keydown'].forEach(ev => root.addEventListener(ev, init, { capture: true, passive: true }));
  function blip(n) {
    const f = { win: [523, 659, 784], allin: [196, 262, 330], chat: [880], join: [587, 784] }[n] || [440];
    f.forEach((hz, k) => {
      const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + k * .09;
      o.type = 'sine'; o.frequency.value = hz; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.18, t + .01); g.gain.exponentialRampToValueAtTime(.001, t + .25);
      o.connect(g); g.connect(master); o.start(t); o.stop(t + .3);
    });
  }
  function play(n, opt) {
    if (!on || !ctx || ctx.state !== 'running') return;
    const now = performance.now(); if (last[n] && now - last[n] < 45) return; last[n] = now;
    if (!buf[n]) { if (n === 'win' || n === 'allin' || n === 'chat' || n === 'join') blip(n); return; }
    const s = ctx.createBufferSource(), g = ctx.createGain();
    s.buffer = buf[n]; s.playbackRate.value = (opt && opt.rate) || (n === 'deal' || n === 'chips' ? .94 + Math.random() * .12 : 1);
    g.gain.value = VOL[n] * ((opt && opt.vol) || 1);
    s.connect(g); g.connect(master); s.start();
  }
  const sfx = (n, opt) => { try { play(n, opt); } catch (e) {} };
  sfx.at = (n, ms, opt) => setTimeout(() => sfx(n, opt), ms);
  sfx.on = () => on;
  sfx.set = v => { on = v; try { localStorage.setItem('pfm.sound', v ? '1' : '0'); } catch (e) {} if (v) init(); };
  root.sfx = sfx;
})(window);
