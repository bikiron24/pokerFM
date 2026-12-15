/* Poker FM online: host a table, share a code, friends join straight from their browsers (PeerJS, no server of ours).
   The host's browser deals and runs the game. Everyone runs the same engine in step; the host only sends each
   player the cards they are allowed to see, plus every action. */
(() => {
  const css = `
.ibox[hidden]{display:none}
#modes{gap:18px;width:min(360px,88vw);position:relative}
.iback{position:fixed;top:16px;left:16px}
.mface{width:112px;height:112px;margin-bottom:8px;border-radius:50%;display:grid;place-items:center}
.mface img{width:132px;height:132px;pointer-events:none}
.field{height:54px;border-radius:27px;background:var(--soft);border:0;padding:0 22px;font:inherit;font-weight:800;font-size:17px;color:var(--ink);outline:none;width:100%;text-align:center;transition:box-shadow .2s}
.field:focus{box-shadow:0 0 0 1.5px rgba(0,0,0,.2)}
.field::placeholder{color:#9a9aa2;font-weight:700}
.mbtns{display:flex;flex-direction:column;gap:10px;width:100%}
.mbtns .pill{width:100%}
.joinrow{display:flex;gap:10px;margin:0}
.joinrow .field{flex:1;min-width:0;letter-spacing:.18em;text-transform:uppercase}
.joinrow .field::placeholder{letter-spacing:0;text-transform:none}
.joinrow .pill{width:auto;min-width:0;flex:0 0 112px}
.merr{min-height:20px;margin:0;font-size:14px;font-weight:700;color:#c0332b;text-align:center}
#lobby{gap:26px;width:min(560px,92vw)}
.lcode{display:flex;flex-direction:column;align-items:center;gap:10px}
.lcode .pill{margin-top:6px}
.lcode span{font-size:14px;font-weight:800;color:#8a8a92}
.lcode b{font-size:clamp(44px,12vw,64px);font-weight:900;letter-spacing:.12em;line-height:1;margin-right:-.12em}
.pill.sm{height:40px;min-width:0;font-size:15px;padding:0 18px}
.lseats{display:grid;grid-template-columns:repeat(4,1fr);gap:18px 10px;width:100%}
.ls{display:flex;flex-direction:column;align-items:center;gap:6px;min-width:0;position:relative}
.ls .c{width:64px;height:64px;border-radius:50%;display:grid;place-items:center}
.ls.empty .c{box-shadow:inset 0 0 0 1.5px #dedee3}
.ls img{width:78px;height:78px;pointer-events:none}
.ls .n{font-size:14px;font-weight:800;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ls .k{font-size:11px;font-weight:800;color:#8a8a92;margin-top:-4px}
.ls.bot.rm{cursor:pointer}
.ls.pop .c{animation:lpop .5s cubic-bezier(.2,.9,.25,1)}
@keyframes lpop{from{transform:scale(.3);opacity:0}60%{transform:scale(1.1);opacity:1}to{transform:none}}
.lact{display:flex;gap:10px}
.lact .pill{min-width:150px}
.lact .pill:disabled{opacity:.35}
.lwait{margin:0;font-weight:800;color:#8a8a92;min-height:20px}
.lleave{font-weight:800;color:#8a8a92;font-size:14px;padding:6px 12px}
#chatBtn{position:fixed;top:12px;left:16px;z-index:72;display:none}
body.online #chatBtn{display:grid}
body.online .top .mark{visibility:hidden}
#chatBtn svg{width:20px;height:20px}
#chatBtn i{position:absolute;top:8px;right:8px;width:9px;height:9px;border-radius:50%;background:#ff385c;box-shadow:0 0 0 2px var(--soft);transform:scale(0);transition:transform .3s var(--spring)}
#chatBtn.unread i{transform:scale(1)}
#chat{position:fixed;z-index:74;top:70px;left:16px;width:min(340px,calc(100vw - 32px));height:min(460px,calc(100dvh - 200px));background:#fff;border-radius:28px;box-shadow:0 18px 50px rgba(0,0,0,.14),0 0 0 1px rgba(0,0,0,.04);display:flex;flex-direction:column;overflow:hidden;opacity:0;transform:translateY(-8px) scale(.97);transform-origin:20px 0;pointer-events:none;transition:opacity .25s var(--ease),transform .35s var(--spring)}
#chat.on{opacity:1;transform:none;pointer-events:auto}
#chat .chd{display:flex;align-items:center;justify-content:space-between;padding:16px 16px 6px 22px}
#chat h3{margin:0;font-size:20px;font-weight:900;letter-spacing:-.02em}
#cList{flex:1;overflow:auto;padding:6px 16px 10px;display:flex;flex-direction:column;gap:10px}
.cm{display:flex;gap:8px;align-items:flex-end}
.cm img{width:34px;height:34px;flex:0 0 34px;margin-bottom:-2px}
.cm div{background:var(--soft);border-radius:18px 18px 18px 6px;padding:8px 13px;max-width:78%;font-size:15px;font-weight:600;line-height:1.3;overflow-wrap:anywhere}
.cm b{display:block;font-size:12px;font-weight:800;color:#8a8a92;margin-bottom:1px}
.cm.me{flex-direction:row-reverse}
.cm.me div{background:var(--ink);color:#fff;border-radius:18px 18px 6px 18px}
.cm.me b{display:none}
.cm.sys{justify-content:center}
.cm.sys div{background:none;color:#8a8a92;font-size:13px;font-weight:700;padding:2px;text-align:center}
#cForm{display:flex;gap:8px;padding:10px 12px 12px;margin:0}
#cForm .field{height:46px;text-align:left;font-size:16px;padding:0 18px}
#cForm .pill{height:46px;min-width:0;padding:0 18px;font-size:15px}
@media (max-width:760px){#chat{left:0;right:0;width:auto;top:auto;bottom:0;height:min(70dvh,520px);border-radius:28px 28px 0 0;transform:translateY(105%)}#chat.on{transform:none}}
.say{color:var(--ink);text-align:left;position:absolute;left:50%;bottom:calc(100% + 6px);transform:translateX(-50%);background:#fff;border-radius:18px;padding:7px 12px;font-size:14px;font-weight:700;max-width:180px;width:max-content;box-shadow:0 8px 24px rgba(0,0,0,.12),0 0 0 1px rgba(0,0,0,.04);z-index:9;pointer-events:none;overflow-wrap:anywhere;animation:say .35s cubic-bezier(.2,.9,.25,1)}
@keyframes say{from{opacity:0;transform:translateX(-50%) translateY(6px) scale(.9)}}
.seat .say{bottom:auto;top:-44px}
`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  document.body.insertAdjacentHTML('beforeend', `
<button class="icon" id="chatBtn" aria-label="Chat"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"><path d="M4 11.5C4 7.4 7.6 4.5 12 4.5s8 2.9 8 7-3.6 7-8 7c-1 0-2-.1-2.9-.4L5 19.5l1.2-3.4C4.8 14.9 4 13.3 4 11.5z"/></svg><i></i></button>
<aside id="chat" aria-label="Chat"><div class="chd"><h3>Chat</h3><button class="icon" id="cClose" aria-label="Close"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M4 4l8 8M12 4l-8 8"/></svg></button></div><div id="cList"></div><form id="cForm"><input class="field" id="cIn" maxlength="200" placeholder="Say something" autocomplete="off"><button class="pill dark">Send</button></form></aside>`);

  const ALPHA = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  const BOT_NAMES = ['John', 'Jane', 'Max', 'Lily', 'Sam', 'Zoe', 'Leo', 'Mia'];
  const BOT_FACES = [10, 8, 11, 3, 26, 41, 57, 64];
  const MAX = 8, TURN_MS = 45000;
  const qs = new URLSearchParams(location.search);
  const peerOpts = (() => { const q = qs.get('peer'); if (!q) return { debug: 0 }; const [host, port] = q.split(':'); return { host, port: +port || 9000, path: '/', secure: false, debug: 0, config: { iceServers: [] } }; })();
  const cleanName = s => String(s || '').replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, 14);
  const cleanPlayers = a => (Array.isArray(a) ? a : []).slice(0, 8).map(p => ({ name: cleanName(p && p.name), face: cleanFace(p && p.face), bot: !!(p && p.bot) }));
  const cleanFace = n => typeof n === 'string' ? (FACE_RE.test(n) ? n : 22) : Math.max(0, Math.min(79, n | 0));
  const cleanText = s => String(s || '').replace(/[\u0000-\u0008\u000b-\u001f]/g, '').trim().slice(0, 200);
  const cleanAct = a => { a = a || {}; const type = ['fold', 'check', 'call', 'raise'].includes(a.type) ? a.type : 'fold'; return type === 'raise' ? { type, to: Math.round(+a.to || 0) } : { type }; };
  const newCode = () => Array.from({ length: 6 }, () => ALPHA[Math.floor(Math.random() * ALPHA.length)]).join('');
  const inviteURL = code => location.origin + location.pathname + '?join=' + code;
  if (!window.claude) { const a = $('pAsk'); if (a) a.hidden = true; }

  /* ---------- start screens ---------- */
  const playBots = $('play').onclick;
  const show = id => ['pick0', 'modes', 'lobby'].forEach(k => { const el = k === 'pick0' ? $('intro').querySelector('.ibox') : $(k); el.hidden = k !== id; });
  const err = t => { $('merr').textContent = t || ''; };
  $('nameIn').value = store.get('name', '');
  const joinCode = (qs.get('join') || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);
  if (joinCode) { $('codeIn').value = joinCode; $('mJoin').classList.add('dark'); $('mBots').classList.remove('dark'); }
  $('play').onclick = () => {
    $('modes').querySelector('.mface img').src = avSrc(AV[0]);
    show('modes'); err(''); sfx('whoosh', { vol: .6 });
    anim($('modes'), [{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 320 });
  };
  $('mBack').onclick = () => { show('pick0'); };
  $('mBots').onclick = () => { $('modes').querySelector('.mface img').src = avSrc(AV[0]); playBots(); };
  const needName = () => { const n = cleanName($('nameIn').value); if (!n) { err('Type your name first'); $('nameIn').focus(); return null; } store.set('name', n); return n; };
  $('mHost').onclick = () => { const n = needName(); if (n) host(n); };
  $('joinForm').onsubmit = e => {
    e.preventDefault(); const n = needName(); if (!n) return;
    const c = $('codeIn').value.toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (c.length !== 6) { err('Codes have 6 letters and numbers'); $('codeIn').focus(); return; }
    join(n, c);
  };
  $('codeIn').oninput = () => { $('codeIn').value = $('codeIn').value.toUpperCase().replace(/[^A-Z0-9]/g, ''); };
  $('lLeave').onclick = () => leave();
  $('pLeave').onclick = () => leave();
  addEventListener('pagehide', () => { try { if (S.isHost) broadcast({ t: 'bye' }); else if (S.conn && S.conn.open) S.conn.send({ t: 'bye' }); } catch (e) {} });
  function leave() { try { if (S.isHost) broadcast({ t: 'bye' }); else if (S.conn && S.conn.open) S.conn.send({ t: 'bye' }); } catch (e) {} try { if (S.peer) S.peer.destroy(); } catch (e) {} location.href = location.pathname; }
  function busy(on, text) { ['mHost', 'mJoin', 'mBots'].forEach(id => { $(id).disabled = on; }); err(text || ''); }
  function noOnline(e) {
    busy(false);
    const t = e && e.type;
    err(t === 'peer-unavailable' ? 'No table with that code. Check it with your host.' : t === 'browser-incompatible' ? 'This browser can’t play online.' : t === 'unavailable-id' ? 'Try again' : 'Couldn’t go online here. Open Poker FM in its own browser tab.');
  }

  /* ---------- shared state ---------- */
  const S = { peer: null, code: '', isHost: false, roster: [], you: 0, started: false, conn: null, q: [], waiters: [], pend: {}, chatN: 0 };
  const glob = l => (l + S.you) % S.roster.length;      // my seat index -> table seat
  const loc = gi => ((gi - S.you) % S.roster.length + S.roster.length) % S.roster.length;

  /* ---------- lobby ---------- */
  function renderLobby(popIdx) {
    $('lCode').textContent = S.code;
    const box = $('lSeats'); box.innerHTML = '';
    for (let k = 0; k < MAX; k++) {
      const p = S.roster[k], d = document.createElement('div');
      d.className = 'ls' + (p ? (p.bot ? ' bot' : '') : ' empty') + (k === popIdx ? ' pop' : '');
      d.innerHTML = '<div class="c"></div><div class="n"></div><div class="k"></div>';
      if (p) {
        const img = new Image(); img.src = avSrc(p.face); img.alt = ''; d.firstChild.appendChild(img);
        d.children[1].textContent = k === S.you ? 'You' : p.name;
        d.children[2].textContent = k === 0 ? 'Host' : p.bot ? 'Bot' : '';
        if (S.isHost && p.bot) { d.classList.add('rm'); d.title = 'Remove bot'; d.onclick = () => { S.roster.splice(k, 1); hostLobby(); }; }
      }
      box.appendChild(d);
    }
    $('lAct').hidden = !S.isHost; $('lStart').disabled = S.roster.length < 2; $('lBot').disabled = S.roster.length >= MAX;
    $('lWait').textContent = S.isHost ? (S.roster.length < 2 ? 'Share the code, or add a bot' : '') : 'Waiting for ' + S.roster[0].name + ' to start';
  }
  function enterLobby() {
    document.body.classList.add('online'); show('lobby'); busy(false); sfx('whoosh', { vol: .6 });
    anim($('lobby'), [{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 320 });
    history.replaceState(null, '', location.pathname + '?join=' + S.code + (qs.get('peer') ? '&peer=' + qs.get('peer') : ''));
  }
  $('lCopy').onclick = async () => {
    const url = inviteURL(S.code);
    try {
      if (navigator.share && matchMedia('(pointer:coarse)').matches) await navigator.share({ title: 'Poker FM', text: 'Join my poker table. Code ' + S.code, url });
      else { await navigator.clipboard.writeText(url); $('lCopy').textContent = 'Copied'; setTimeout(() => { $('lCopy').textContent = 'Copy invite link'; }, 1600); }
    } catch (e) {}
  };

  /* ---------- host ---------- */
  function host(name) {
    if (!window.Peer) return noOnline();
    busy(true, 'Opening a table…');
    S.isHost = true; S.code = newCode();
    S.roster = [{ name, face: myFace(), kind: 'me' }];
    const peer = new Peer('pokerfm-' + S.code, peerOpts); S.peer = peer;
    const giveUp = setTimeout(() => { if (!peer.open) { peer.destroy(); noOnline(); } }, 15000);
    peer.on('open', () => {
      clearTimeout(giveUp); enterLobby(); renderLobby();
      // heartbeat: a closed tab doesn't always say goodbye
      setInterval(() => {
        broadcast({ t: 'ping' });
        S.roster.filter(p => p.kind === 'guest' && Date.now() - p.seen > 10000).forEach(p => hostLost(p.conn));
      }, 2500);
    });
    peer.on('error', e => { if (!S.started && !peer.open) { clearTimeout(giveUp); if (e.type === 'unavailable-id') { peer.destroy(); host(name); } else noOnline(e); } });
    peer.on('connection', conn => {
      conn.on('data', m => hostData(conn, m));
      conn.on('close', () => hostLost(conn));
      conn.on('error', () => hostLost(conn));
    });
    peer.on('disconnected', () => { try { peer.reconnect(); } catch (e) {} });
  }
  const guests = () => S.roster.filter(p => p.kind === 'guest' && p.conn && p.conn.open);
  const sendTo = (p, m) => { try { if (p.conn && p.conn.open) p.conn.send(m); } catch (e) {} };
  const broadcast = m => guests().forEach(p => sendTo(p, m));
  const pub = () => S.roster.map(p => ({ name: p.name, face: p.face, bot: p.kind === 'bot' }));
  function hostLobby(popIdx) { S.roster.forEach((p, k) => { if (p.kind === 'guest') sendTo(p, { t: 'lobby', players: pub(), you: k, pop: popIdx }); }); renderLobby(popIdx); }
  function hostData(conn, m) {
    if (!m || typeof m !== 'object') return;
    const k = S.roster.findIndex(p => p.conn === conn);
    if (m.t === 'hello') {
      if (k >= 0) return;
      if (S.started) { conn.send({ t: 'deny', why: 'started' }); return setTimeout(() => conn.close(), 300); }
      if (S.roster.length >= MAX) { conn.send({ t: 'deny', why: 'full' }); return setTimeout(() => conn.close(), 300); }
      let name = cleanName(m.name) || 'Player';
      const taken = new Set(S.roster.map(p => p.name.toLowerCase()));
      for (let n = 2; taken.has(name.toLowerCase()); n++) name = cleanName(m.name).slice(0, 12) + ' ' + n;
      S.roster.push({ name, face: cleanFace(m.face), kind: 'guest', conn, chat: [], seen: Date.now() });
      hostLobby(S.roster.length - 1); sfx('join'); buzz(12);
      chatSys(name + ' joined');
      return;
    }
    if (k < 0) return;
    S.roster[k].seen = Date.now();
    if (m.t === 'bye') { hostLost(conn); try { conn.close(); } catch (e) {} return; }
    if (m.t === 'act') { const f = S.pend[k]; if (f) f(cleanAct(m.a)); return; }
    if (m.t === 'chat') {
      const p = S.roster[k], now = Date.now(); p.chat = (p.chat || []).filter(t => now - t < 5000);
      if (p.chat.length >= 5) return; p.chat.push(now);
      const text = cleanText(m.text); if (text) chatOut(k, text);
    }
  }
  function hostLost(conn) {
    const k = S.roster.findIndex(p => p.conn === conn); if (k < 0) return;
    const p = S.roster[k];
    if (!S.started) { S.roster.splice(k, 1); hostLobby(); chatSys(p.name + ' left'); return; }
    if (p.kind !== 'guest') return;
    p.kind = 'bot'; p.left = true; p.conn = null;
    try { conn && conn.close(); } catch (e) {}
    chatSys(p.name + ' left. A bot plays for them.');
    if (S.pend[k]) S.pend[k](null);
  }
  $('lBot').onclick = () => {
    if (S.roster.length >= MAX) return;
    const used = new Set(S.roster.map(p => p.name)), faces = new Set(S.roster.map(p => p.face));
    const name = BOT_NAMES.find(n => !used.has(n)) || 'Bot ' + S.roster.length;
    const face = BOT_FACES.find(f => !faces.has(f)) ?? Math.floor(Math.random() * 80);
    S.roster.push({ name, face, kind: 'bot' }); hostLobby(S.roster.length - 1); sfx('join', { vol: .6 });
  };
  $('lStart').onclick = () => {
    if (S.roster.length < 2 || S.started) return;
    S.started = true;
    S.roster.forEach((p, k) => { if (p.kind === 'guest') sendTo(p, { t: 'start', players: pub(), you: k }); });
    S.you = 0; begin(pub());
  };

  /* ---------- guest ---------- */
  function join(name, code) {
    if (!window.Peer) return noOnline();
    busy(true, 'Finding the table…');
    S.isHost = false; S.code = code;
    const peer = new Peer(peerOpts); S.peer = peer;
    let opened = false;
    const giveUp = setTimeout(() => { if (!opened) { peer.destroy(); noOnline(); } }, 15000);
    peer.on('error', e => { if (!opened) { clearTimeout(giveUp); peer.destroy(); noOnline(e); } });
    peer.on('open', () => {
      const conn = peer.connect('pokerfm-' + code, { reliable: true, serialization: 'json' }); S.conn = conn;
      conn.on('open', () => {
        opened = true; clearTimeout(giveUp); S.hostSeen = Date.now(); conn.send({ t: 'hello', name, face: myFace() });
        setInterval(() => { if (conn.open) conn.send({ t: 'ping' }); if (Date.now() - S.hostSeen > 12000) hostGone(); }, 2500);
      });
      conn.on('data', guestData);
      conn.on('close', hostGone);
      conn.on('error', hostGone);
    });
  }
  function guestData(m) {
    if (!m || typeof m !== 'object') return;
    S.hostSeen = Date.now();
    if (m.t === 'ping') return;
    if (m.t === 'bye') return hostGone();
    if (m.t === 'deny') { busy(false); err(m.why === 'full' ? 'That table is full (8 players)' : 'That game has already started'); S.denied = true; return; }
    if (m.t === 'lobby') {
      const first = !S.roster.length; S.roster = cleanPlayers(m.players); S.you = m.you;
      if (first) { enterLobby(); sfx('join'); } else if (m.pop != null && m.pop !== S.you) sfx('join', { vol: .7 });
      renderLobby(first ? S.you : m.pop); return;
    }
    if (m.t === 'start') { S.started = true; S.roster = cleanPlayers(m.players); S.you = m.you; begin(S.roster); return; }
    if (m.t === 'chat') { chatIn(m); return; }
    // game stream: hand / street / act / over, used strictly in order
    const w = S.waiters.shift(); if (w) w(m); else S.q.push(m);
  }
  const next = () => S.q.length ? Promise.resolve(S.q.shift()) : new Promise(r => S.waiters.push(r));
  function hostGone() {
    if (S.denied || S.gone) return; S.gone = true;
    if (!S.started) { show('modes'); document.body.classList.remove('online'); busy(false); err('The host closed the table'); return; }
    endScreen('The host left', 'The game ended because the host closed their tab.');
  }

  /* ---------- the game ---------- */
  function begin(players) {
    const N = players.length, P = l => players[(l + S.you) % N];
    NAMES = Array.from({ length: N }, (_, l) => l === 0 ? 'You' : P(l).name);
    AV = Array.from({ length: N }, (_, l) => P(l).face);
    g = new Poker.Game({ players: Array.from({ length: N }, (_, l) => ({ name: P(l).name, bot: P(l).bot, style: STYLES[1 + ((l + S.you) % N) % 5], stack: START })), sb: SB, bb: BB, dealer: loc(0) });
    tipsOn = false; NET = S.isHost ? hostNet : guestNet;
    $('pTips').hidden = true; $('pLeave').hidden = false; $('pResume').textContent = 'Back to the table'; $('pTitle').textContent = 'Menu';
    buildTable(N); paintFaces(); renderAll();
    const intro = $('intro');
    anim($('lobby'), [{ opacity: 1 }, { opacity: 0, transform: 'scale(.97)' }], { duration: 260, fill: 'forwards' });
    document.body.classList.add('arriving');
    setTimeout(async () => {
      intro.classList.add('gone');
      const order = Array.from({ length: N }, (_, i) => i);
      order.forEach((i, k) => setTimeout(() => {
        seats[i].classList.add('arrived'); sfx('pick', { vol: .6, rate: 1 + k * .05 });
        anim(seats[i].querySelector('.av'), [{ opacity: 0, transform: 'scale(.3) translateY(10px)' }, { opacity: 1, transform: 'scale(1.1)', offset: .65 }, { opacity: 1, transform: 'scale(1)' }], { duration: 520, easing: 'cubic-bezier(.2,.9,.25,1)' });
        anim(seats[i].querySelector('.nm'), [{ opacity: 0, transform: 'translateY(4px)' }, { opacity: 1, transform: 'none' }], { duration: 360, delay: 120 });
      }, 200 + k * 110));
      await sleep(200 + N * 110 + 600);
      document.body.classList.remove('arriving'); seats.forEach(x => x.classList.remove('arrived'));
      sfx('start'); loop();
    }, 240);
  }
  const X = { r: 0, s: 'x' };
  const key = c => c.r + c.s;
  const hostNet = {
    async preHand() {},
    postStart() {
      S.roster.forEach((p, k) => {
        if (p.kind !== 'guest') return;
        const mine = new Set(g.players[k].hole.map(key));
        sendTo(p, { t: 'hand', deck: g.deck0.map(c => mine.has(key(c)) ? c : X) });
      });
    },
    async street() {
      const live = g.live();
      let reveal = null;
      if (live.length > 1 && (g.runout || g.players.filter(p => g.canAct(p)).length <= 1 || g.street === 'river')) { reveal = {}; live.forEach(p => { reveal[p.id] = p.hole; }); }
      broadcast({ t: 'street', cards: g.peekStreet(), reveal });
    },
    async turn(i) {
      const p = S.roster[i]; let a = null;
      if (i === 0) { a = await userTurn(); }
      else {
        seats[i].classList.add('think');
        if (p.kind === 'bot') { await wait(550 + Math.random() * 650); }
        else {
          a = await new Promise(res => {
            const t = setTimeout(() => res(null), TURN_MS);
            S.pend[i] = v => { clearTimeout(t); delete S.pend[i]; res(v); };
          });
          delete S.pend[i];
        }
        seats[i].classList.remove('think');
        if (!a) a = S.roster[i].kind === 'bot' ? Poker.botDecide(g, i) : { type: g.legal(i).canCheck ? 'check' : 'fold' };
      }
      a = cleanAct(a);
      broadcast({ t: 'act', seat: i, a });
      return a;
    },
    over() { broadcast({ t: 'over' }); gameEnd(); }
  };
  const guestNet = {
    async preHand() { const m = await next(); if (m.t === 'hand') g.nextDeck = m.deck; },
    postStart() {},
    async street() {
      const m = await next(); if (m.t !== 'street') return console.warn('out of step', m);
      if (m.cards && m.cards.length) g.forceNext = m.cards;
      if (m.reveal) Object.keys(m.reveal).forEach(gi => { const l = loc(+gi); if (l !== 0) g.players[l].hole = m.reveal[gi]; });
    },
    async turn(i) {
      if (i === 0) {
        let done = false;
        userTurn().then(a => { if (!done) S.conn.send({ t: 'act', a }); });
        const m = await next(); done = true;
        if (pending) { pending = null; disarm(); hideHint(); $('bar').classList.add('wait'); }
        return m.a;
      }
      seats[i].classList.add('think');
      const m = await next();
      seats[i].classList.remove('think');
      if (m.t !== 'act' || loc(m.seat) !== i) console.warn('out of step', m, i);
      return m.a;
    },
    over() { gameEnd(); }
  };
  function gameEnd() {
    const w = g.players.findIndex(p => p.stack > 0);
    endScreen(w === 0 ? 'You win' : (w > 0 ? NAMES[w] + ' wins' : 'Game over'), 'Everyone else ran out of chips.');
    if (w === 0) { sfx('bigwin'); buzz([30, 60, 30, 60, 70]); } else sfx('lose');
  }
  function endScreen(title, sub) {
    $('pTitle').textContent = title; $('pResume').textContent = 'Back to start'; $('pResume').onclick = () => leave();
    $('pLeave').hidden = true; $('pause').classList.add('on');
    chatSys(sub);
  }

  /* ---------- chat ---------- */
  const chatOpen = () => $('chat').classList.contains('on');
  $('chatBtn').onclick = () => { const on = !chatOpen(); $('chat').classList.toggle('on', on); sfx('whoosh', { vol: .4, rate: on ? 1.1 : .95 }); if (on) { $('chatBtn').classList.remove('unread'); $('cList').scrollTop = 1e6; if (matchMedia('(pointer:fine)').matches) $('cIn').focus(); } };
  $('cClose').onclick = () => $('chat').classList.remove('on');
  document.addEventListener('pointerdown', e => { if (chatOpen() && !$('chat').contains(e.target) && !$('chatBtn').contains(e.target)) $('chat').classList.remove('on'); });
  $('cForm').onsubmit = e => {
    e.preventDefault(); const text = cleanText($('cIn').value); if (!text) return; $('cIn').value = '';
    if (S.isHost) chatOut(0, text); else if (S.conn && S.conn.open) S.conn.send({ t: 'chat', text });
  };
  function chatOut(k, text) { const p = S.roster[k]; const m = { t: 'chat', seat: k, name: p.name, text }; broadcast(m); chatIn(m); }
  function chatSys(text) { if (S.isHost) broadcast({ t: 'chat', sys: true, text }); addLine({ sys: true, text }); }
  function chatIn(m) {
    if (m.sys) return addLine({ sys: true, text: cleanText(m.text) });
    const mine = m.seat === S.you;
    addLine({ me: mine, name: cleanName(m.name), face: cleanFace((S.roster[m.seat] || {}).face ?? 22), text: cleanText(m.text) });
    if (!mine) { sfx('chat'); if (!chatOpen()) $('chatBtn').classList.add('unread'); }
    bubble(m.seat, cleanText(m.text));
  }
  function addLine(m) {
    const d = document.createElement('div'); d.className = 'cm' + (m.sys ? ' sys' : m.me ? ' me' : '');
    if (!m.sys) { const img = new Image(); img.src = avSrc(m.face); img.alt = ''; d.appendChild(img); }
    const t = document.createElement('div');
    if (!m.sys) { const b = document.createElement('b'); b.textContent = m.name; t.appendChild(b); }
    t.appendChild(document.createTextNode(m.text)); d.appendChild(t);
    $('cList').appendChild(d); while ($('cList').children.length > 120) $('cList').firstChild.remove();
    $('cList').scrollTop = 1e6;
  }
  function bubble(gi, text) {
    let host = null;
    if (S.started && seats.length) host = seats[loc(gi)] && seats[loc(gi)].querySelector('.av');
    else host = $('lSeats').children[gi] && $('lSeats').children[gi].querySelector('.c');
    if (!host) return;
    host.querySelectorAll('.say').forEach(x => x.remove());
    const b = document.createElement('div'); b.className = 'say'; b.textContent = text.length > 60 ? text.slice(0, 58) + '…' : text;
    host.appendChild(b); setTimeout(() => b.remove(), 3800);
  }
})();
