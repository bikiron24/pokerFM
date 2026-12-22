/* Poker FM · anonymous analytics.
   Sends small events (no names, no emails, no IP stored) to the poker-fm Supabase table pk_events,
   so we can see how many people play and where they get stuck. */
(() => {
  const URL = 'https://mamwfijtdktxhisjfoku.supabase.co/rest/v1/pk_events';
  const KEY = 'sb_publishable_SDud4BUVHpKXWkBApM2J6Q_N7KLUTmb';
  const qs = new URLSearchParams(location.search), h = location.hostname;
  const local = /^(localhost|127\.0\.0\.1|0\.0\.0\.0|)$/.test(h) || /claudeusercontent|claude\.ai/.test(h);
  const on = qs.has('track') || !local;
  const rid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
  let vid, ret = true; try { vid = localStorage.getItem('pk_vid'); if (!vid) { vid = rid(); ret = false; localStorage.setItem('pk_vid', vid); } } catch (e) { vid = rid(); ret = false; }
  const sid = rid(), t0 = Date.now(), mob = matchMedia('(pointer:coarse)').matches || innerWidth <= 760;
  let q = [], last = 'start', timer = 0, hands = 0, turnAt = 0, started = false, left = false;
  function send(keep) {
    if (!q.length || !on) { q = []; return; }
    const body = JSON.stringify(q); q = [];
    try { fetch(URL, { method: 'POST', keepalive: keep || body.length < 60000, headers: { apikey: KEY, Authorization: 'Bearer ' + KEY, 'Content-Type': 'application/json', Prefer: 'return=minimal' }, body }).catch(() => {}); } catch (e) {}
  }
  function pk(ev, k, n, meta) {
    q.push({ vid, sid, ev, k: k == null ? null : String(k).slice(0, 48), n: n == null ? null : Math.round(n), mob, host: h.slice(0, 64), meta: meta || null });
    clearTimeout(timer); timer = setTimeout(send, 2500);
  }
  window.pk = pk;
  const step = s => { last = s; };
  let ref = ''; try { ref = document.referrer ? new URL(document.referrer).hostname : ''; } catch (e) {}
  if (ref === h) ref = '';
  pk('visit', qs.has('join') ? 'invite' : null, null, { ref: (qs.get('utm_source') || qs.get('ref') || ref).slice(0, 40), lang: navigator.language, tz: (Intl.DateTimeFormat().resolvedOptions().timeZone || '').slice(0, 40), w: innerWidth, h: innerHeight, ret, app: matchMedia('(display-mode: standalone)').matches });

  // taps on the start, mode and game screens (capture phase, so existing handlers are untouched)
  const TAPS = { play: ['play'], mBots: ['mode', 'bots'], mHost: ['mode', 'host'], mJoin: ['mode', 'join'], skipT: ['skiptut'], bookBtn: ['guide'], pQuitYes: ['over', 'quit'], pauseBtn: ['pause'], muteBtn: ['sound'], themeBtn: ['theme'] };
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('button,[id]'); if (!b || !TAPS[b.id]) return;
    const [ev, k] = TAPS[b.id];
    if (ev === 'play') { pk('play', document.getElementById('nameIn') && document.getElementById('nameIn').value.trim() ? 'named' : 'guest'); step('modes'); }
    else if (ev === 'skiptut') pk('skiptut', last);
    else if (ev === 'mode') { pk('mode', k); step(k === 'bots' ? 'tutorial' : 'lobby'); }
    else pk(ev, k || null, hands || null);
  }, true);

  // hook into the game's own functions (they are globals in index.html)
  const wrap = (name, fn) => { const o = window[name]; if (typeof o !== 'function') return; window[name] = fn(o); try { eval(name + ' = window.' + name); } catch (e) {} };
  wrap('tipOnce', o => function (key, target) { if (target && typeof seen !== 'undefined' && !seen.has(key) && typeof tipsOn !== 'undefined' && tipsOn) { pk('tip', key, Date.now() - t0); step('tip:' + key); } return o.apply(this, arguments); });
  wrap('playHand', o => function () {
    const p = o.apply(this, arguments);
    setTimeout(() => {
      const G = typeof g !== 'undefined' && g; if (!G) return; const n = G.handNo; if (!n || n === hands) return; hands = n;
      if (!started) { started = true; pk('game', typeof NET !== 'undefined' && NET ? 'online' : 'bots'); }
      if (n === 2 && typeof skipT !== 'undefined' && !skipT) pk('tutdone');
      pk('hand', null, n); if (n === 5) pk('hand5'); if (n === 10) pk('hand10'); step('hand ' + n);
    }, 400);
    return p;
  });
  wrap('userTurn', o => function () { turnAt = Date.now(); return o.apply(this, arguments); });
  wrap('finishTurn', o => function (a) { if (typeof pending !== 'undefined' && pending && !paused && a && turnAt) { const st = typeof g !== 'undefined' && g ? g.street : ''; pk('act', a.type + (st ? '@' + st : ''), Date.now() - turnAt); step('hand ' + hands + (st ? ' · ' + st : '')); turnAt = 0; } return o.apply(this, arguments); });
  wrap('gameOver', o => function () { pk('over', 'bust', hands); return o.apply(this, arguments); });
  wrap('endScreen', o => function (t) { pk('over', /^You win/.test(t || '') ? 'win' : 'end', hands); return o.apply(this, arguments); });

  const bye = () => { if (left) return; left = true; pk('leave', last, (Date.now() - t0) / 1000); send(true); };
  addEventListener('pagehide', bye);
  document.addEventListener('visibilitychange', () => { if (document.hidden) send(true); });
  addEventListener('error', e => { if (e && e.message) pk('jserror', String(e.message).slice(0, 48)); });
})();
