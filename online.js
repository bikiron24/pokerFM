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
.field:focus{box-shadow:0 0 0 1.5px rgba(0,0,0,.12)}
.field::placeholder{color:var(--mute);font-weight:700}
.mbtns{display:flex;flex-direction:column;gap:10px;width:100%}
.mbtns .pill{width:100%}
.joinrow{display:flex;gap:10px;margin:0}
.joinrow .field{flex:1;min-width:0;letter-spacing:.18em;text-transform:uppercase}
.joinrow .field::placeholder{letter-spacing:0;text-transform:none}
.joinrow .pill{width:auto;min-width:0;flex:0 0 112px}
#modes .mbtns{margin-top:26px;gap:12px}
#modes .mbtns .pill{display:flex;align-items:center;justify-content:center;gap:10px}
#modes .mbtns .pill svg{width:20px;height:20px;flex:none}
#mHost:not(.dark),#mBots:not(.dark){background:var(--card);box-shadow:inset 0 0 0 1.5px rgba(11,11,12,.12)}
.mor{display:flex;align-items:center;gap:12px;margin:8px 4px 0;color:var(--mute);font-size:13px;font-weight:800}
.mor::before,.mor::after{content:"";flex:1;height:1px;background:rgba(11,11,12,.09)}
#codeIn{background:var(--card);box-shadow:inset 0 0 0 1.5px rgba(11,11,12,.12)}
#codeIn:focus{box-shadow:inset 0 0 0 1.5px rgba(11,11,12,.3)}
#mJoin:not(.dark){color:#a3a3ab}
#mJoin.ready{background:var(--ink);color:var(--on)}
.merr{min-height:20px;margin:0;font-size:14px;font-weight:700;color:#c0332b;text-align:center}
.merr.soft{color:var(--mute)}
.knocks{display:flex;flex-direction:column;gap:8px;width:100%}
.knock{display:flex;align-items:center;gap:12px;padding:8px 8px 8px 10px;border-radius:999px;background:var(--soft);animation:knock .5s cubic-bezier(.2,.9,.25,1)}
.knock .c{width:44px;height:44px;flex:none;display:grid;place-items:center}
.knock img{width:54px;height:54px;pointer-events:none}
.knock .t{flex:1;min-width:0;text-align:left;line-height:1.2}
.knock .t b{display:block;font-weight:900;font-size:15px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.knock .t span{font-size:12px;font-weight:700;color:var(--mute)}
.knock button{height:44px;padding:0 16px;border-radius:22px;font-weight:900;font-size:14px;background:var(--card);flex:none}
.knock button.in{background:var(--ink);color:var(--on)}
@keyframes knock{0%{opacity:0;transform:translateY(-8px) scale(.96)}60%{transform:rotate(-1deg)}80%{transform:rotate(1deg)}}
#lobby{gap:26px;width:min(560px,92vw)}
.lcode{display:flex;flex-direction:column;align-items:center;gap:10px}
.lcode .pill{margin-top:6px}
.lcode span{font-size:14px;font-weight:800;color:var(--mute)}
.lcode b{font-size:clamp(44px,12vw,64px);font-weight:900;letter-spacing:.12em;line-height:1;margin-right:-.12em}
.pill.sm{height:40px;min-width:0;font-size:15px;padding:0 18px}
.lseats{display:grid;grid-template-columns:repeat(4,1fr);gap:18px 10px;width:100%}
.ls{display:flex;flex-direction:column;align-items:center;gap:6px;min-width:0;position:relative}
.ls .c{width:64px;height:64px;border-radius:50%;display:grid;place-items:center}
.ls.empty .c{box-shadow:inset 0 0 0 1.5px rgba(11,11,12,.12)}
.ls img{width:78px;height:78px;pointer-events:none}
.ls .n{font-size:14px;font-weight:800;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ls .k{font-size:11px;font-weight:800;color:var(--mute);margin-top:-4px}
.ls.bot.rm{cursor:pointer}
.ls.pop .c{animation:lpop .5s cubic-bezier(.2,.9,.25,1)}
@keyframes lpop{from{transform:scale(.3);opacity:0}60%{transform:scale(1.1);opacity:1}to{transform:none}}
.lact{display:flex;gap:10px}
.lact[hidden]{display:none}
.lact .pill{min-width:150px}
.lact .pill:disabled{opacity:.35}
.lwait{margin:0;font-weight:800;color:var(--mute);min-height:20px}
.lleave{font-weight:800;color:var(--mute);font-size:14px;padding:6px 12px}
#chatBtn{position:fixed;top:12px;left:16px;z-index:72;display:none}
body.online #chatBtn{display:grid}
body.online .top .mark{visibility:hidden}
#chatBtn svg{width:20px;height:20px}
#micBtn{position:fixed;top:12px;left:68px;z-index:72;display:none}
body.online #micBtn{display:grid}
@media (max-width:520px){#chatBtn,#micBtn{width:40px;height:40px}#micBtn{left:64px}}
#micBtn svg{width:20px;height:20px}
#micBtn .x{display:none}#micBtn.off .x{display:block}
#micBtn.live{background:var(--ink);color:var(--on)}
#micBtn.live.talking{box-shadow:0 0 0 2px rgba(52,199,89,.55)}
.seat .av{transition:box-shadow .15s}
.seat.talking .av,.ls.talking .c{box-shadow:0 0 0 2.5px rgba(52,199,89,.6)}
.seat .hush{position:absolute;right:-4px;bottom:-2px;width:20px;height:20px;border-radius:50%;background:var(--card);color:var(--ink);display:none;place-items:center;box-shadow:0 1px 4px rgba(0,0,0,.18);z-index:2}
.seat .hush svg{width:12px;height:12px}
.seat.hushed .hush{display:grid}
body.online .seat.human .av{cursor:pointer}
#chatBtn i{position:absolute;top:8px;right:8px;width:9px;height:9px;border-radius:50%;background:#ff385c;box-shadow:0 0 0 2px var(--soft);transform:scale(0);transition:transform .3s var(--spring)}
#chatBtn.unread i{transform:scale(1)}
#chat{position:fixed;z-index:74;top:70px;bottom:16px;left:16px;width:min(340px,calc(100vw - 32px));background:var(--card);border-radius:28px;box-shadow:0 18px 50px rgba(0,0,0,.14),0 0 0 1px rgba(0,0,0,.04);display:flex;flex-direction:column;overflow:hidden;opacity:0;transform:translateY(-8px) scale(.97);transform-origin:20px 0;pointer-events:none;transition:opacity .25s var(--ease),transform .35s var(--spring)}
#chat.on{opacity:1;transform:none;pointer-events:auto}
#chat .chd{display:flex;align-items:center;justify-content:space-between;padding:16px 16px 6px 22px}
#chat h3{margin:0;font-size:20px;font-weight:900;letter-spacing:-.02em}
#cList{flex:1;overflow:auto;padding:6px 16px 10px;display:flex;flex-direction:column;gap:10px}
.cm{display:flex;gap:8px;align-items:flex-end}
.cm img{width:34px;height:34px;flex:0 0 34px;margin-bottom:-2px}
.cm div{background:var(--soft);border-radius:18px 18px 18px 6px;padding:8px 13px;max-width:78%;font-size:15px;font-weight:600;line-height:1.3;overflow-wrap:anywhere}
.cm b{display:block;font-size:12px;font-weight:800;color:var(--mute);margin-bottom:1px}
.cm.me{flex-direction:row-reverse}
.cm.me div{background:var(--ink);color:var(--on);border-radius:18px 18px 6px 18px}
.cm.me b{display:none}
.cm.sys{justify-content:center}
.cm.sys div{background:none;color:var(--mute);font-size:13px;font-weight:700;padding:2px;text-align:center}
#cQuick{display:flex;flex-direction:column;gap:6px;padding:8px 0 2px;border-top:1px solid rgba(0,0,0,.05)}
.qrow{display:flex;gap:6px;overflow-x:auto;padding:0 14px;scrollbar-width:none;-webkit-mask-image:linear-gradient(90deg,transparent,#000 14px,#000 calc(100% - 22px),transparent);mask-image:linear-gradient(90deg,transparent,#000 14px,#000 calc(100% - 22px),transparent);overscroll-behavior-x:contain}
.qrow::-webkit-scrollbar{display:none}
.qrow button{flex:none;height:36px;padding:0 14px;border-radius:18px;background:var(--soft);font-size:14px;font-weight:800;white-space:nowrap;color:var(--ink);transition:transform .18s var(--ease),background .2s}
.qrow button:active{transform:scale(.92)}
.qrow.emo button{width:40px;padding:0;font-size:21px;background:none}
@media (hover:hover){.qrow button:hover{background:var(--line)}.qrow.emo button:hover{background:var(--soft)}}
@media (pointer:coarse){.qrow button{height:40px}.qrow.emo button{width:44px;font-size:23px}}
#cForm{padding:8px 14px 14px;margin:0}
.cbar{position:relative}
#cForm .field{height:48px;text-align:left;font-size:16px;padding:0 56px 0 18px}
#cSend{position:absolute;top:5px;right:5px;width:38px;height:38px;border-radius:50%;background:var(--ink);color:var(--on);display:grid;place-items:center;transition:transform .2s var(--spring),opacity .2s}
#cSend svg{width:18px;height:18px}
#cSend:active{transform:scale(.88)}
#cForm.empty #cSend{opacity:.25;transform:scale(.9)}
.cm.emo div{background:none!important;font-size:34px;line-height:1;padding:0 2px}
.cm.emo.me div{color:inherit}
@media (max-width:760px){#chat{left:0;right:0;width:auto;top:auto;bottom:0;height:min(76dvh,640px);border-radius:28px 28px 0 0;transform:translateY(105%)}#chat.on{transform:none}#cForm{padding-bottom:max(14px,env(safe-area-inset-bottom))}}
.say{color:var(--ink);text-align:left;position:absolute;left:50%;bottom:calc(100% + 6px);transform:translateX(calc(-50% + var(--sx,0px)));background:var(--card);border-radius:18px;padding:7px 12px;font-size:14px;font-weight:700;max-width:180px;width:max-content;box-shadow:0 8px 24px rgba(0,0,0,.12),0 0 0 1px rgba(0,0,0,.04);z-index:9;pointer-events:none;overflow-wrap:anywhere;animation:say .35s cubic-bezier(.2,.9,.25,1)}
@keyframes say{from{opacity:0;transform:translateX(calc(-50% + var(--sx,0px))) translateY(6px) scale(.9)}}
.seat .say{bottom:auto;top:-44px}
`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  document.body.insertAdjacentHTML('beforeend', `
<button class="icon off" id="micBtn" aria-label="Turn on your mic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="3.5" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v2.5"/><path class="x" d="M4 4l16 16"/></svg></button><button class="icon" id="chatBtn" aria-label="Chat"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"><path d="M4 11.5C4 7.4 7.6 4.5 12 4.5s8 2.9 8 7-3.6 7-8 7c-1 0-2-.1-2.9-.4L5 19.5l1.2-3.4C4.8 14.9 4 13.3 4 11.5z"/></svg><i></i></button>
<aside id="chat" aria-label="Chat"><div class="chd"><h3>Chat</h3><button class="icon" id="cClose" aria-label="Close"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M4 4l8 8M12 4l-8 8"/></svg></button></div><div id="cList"></div><div id="cQuick"><div class="qrow emo" id="qEmo"></div><div class="qrow" id="qTxt"></div></div><form id="cForm" class="empty"><div class="cbar"><input class="field" id="cIn" maxlength="200" placeholder="Say something" autocomplete="off" enterkeyhint="send"><button id="cSend" aria-label="Send"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M10 16V4.5M5 9l5-5 5 5"/></svg></button></div></form></aside>`);

  const ALPHA = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  const BOT_NAMES = shuffled(BOT_NAME_POOL);
  const BOT_FACES = shuffled([...Array(80).keys()]);
  const MAX = 8, TURN_MS = 45000;
  const qs = new URLSearchParams(location.search);
  const peerOpts = (() => { const q = qs.get('peer'); if (!q) return { debug: 0, config: { iceServers: [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun1.l.google.com:19302', 'stun:stun.cloudflare.com:3478'] }, { urls: ['turn:eu-0.turn.peerjs.com:3478', 'turn:us-0.turn.peerjs.com:3478'], username: 'peerjs', credential: 'peerjsp' }], iceCandidatePoolSize: 2 } }; const [host, port] = q.split(':'); return { host, port: +port || 9000, path: '/', secure: false, debug: 0, config: { iceServers: [] } }; })();
  const cleanName = s => String(s || '').replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, 14);
  const cleanPid = v => typeof v === 'string' && /^[\w-]{1,64}$/.test(v) ? v : null;
  const cleanPlayers = a => (Array.isArray(a) ? a : []).slice(0, 8).map(p => ({ name: cleanName(p && p.name), face: cleanFace(p && p.face), bot: !!(p && p.bot), pid: cleanPid(p && p.pid) }));
  const cleanFace = n => typeof n === 'string' ? (FACE_RE.test(n) ? n : 22) : Math.max(0, Math.min(79, n | 0));
  const cleanText = s => String(s || '').replace(/[\u0000-\u0008\u000b-\u001f]/g, '').trim().slice(0, 200);
  const cleanAct = a => { a = a || {}; const type = ['fold', 'check', 'call', 'raise'].includes(a.type) ? a.type : 'fold'; return type === 'raise' ? { type, to: Math.round(+a.to || 0) } : { type }; };
  const newCode = () => Array.from({ length: 6 }, () => ALPHA[Math.floor(Math.random() * ALPHA.length)]).join('');
  const inviteURL = code => location.origin + location.pathname + '?join=' + code;
  if (!window.claude) { const a = $('pAsk'); if (a) a.hidden = true; }

  /* ---------- start screens ---------- */
  const playBots = $('play').onclick;
  const show = id => ['pick0', 'modes', 'lobby'].forEach(k => { const el = k === 'pick0' ? $('intro').querySelector('.ibox') : $(k); el.hidden = k !== id; });
  const err = (t, soft) => { $('merr').textContent = t || ''; $('merr').classList.toggle('soft', !!soft); };
  $('nameIn').value = store.get('name', '');
  const joinCode = (qs.get('join') || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);
  if (joinCode) { $('codeIn').value = joinCode; $('mJoin').classList.add('dark'); $('mBots').classList.remove('dark'); }
  $('play').onclick = () => {
    $('modes').querySelector('.mface img').src = avSrc(AV[0]); $('mName').textContent = cleanName($('nameIn').value) || 'Guest';
    show('modes'); err('');
    anim($('modes'), [{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 320 });
  };
  $('mBack').onclick = () => { show('pick0'); };
  $('mBots').onclick = () => { $('modes').querySelector('.mface img').src = avSrc(AV[0]); playBots(); };
  const needName = () => { const n = cleanName($('nameIn').value); if (!n) return 'Guest ' + (10 + Math.floor(Math.random() * 90)); store.set('name', n); return n; };
  $('mHost').onclick = () => { const n = needName(); if (n) host(n); };
  const syncJoin = () => { const r = $('codeIn').value.trim().length >= 6; $('mJoin').classList.toggle('ready', r); $('mBots').classList.toggle('dark', !r); }; $('codeIn').addEventListener('input', syncJoin); syncJoin();
  $('joinForm').onsubmit = e => {
    e.preventDefault(); const n = needName(); if (!n) return;
    const c = $('codeIn').value.toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (c.length !== 6) { err('Codes have 6 letters and numbers'); $('codeIn').focus(); return; }
    join(n, c);
  };
  $('codeIn').oninput = () => { $('codeIn').value = $('codeIn').value.toUpperCase().replace(/[^A-Z0-9]/g, ''); };
  $('lLeave').onclick = () => leave();
  window.leaveGame = leave;
  addEventListener('pagehide', () => { try { if (S.isHost) broadcast({ t: 'bye' }); else if (S.conn && S.conn.open) S.conn.send({ t: 'bye' }); } catch (e) {} });
  function leave() { try { if (S.isHost) broadcast({ t: 'bye' }); else if (S.conn && S.conn.open) S.conn.send({ t: 'bye' }); } catch (e) {} try { if (S.peer) S.peer.destroy(); } catch (e) {} location.href = location.pathname; }
  function busy(on, text) { ['mHost', 'mJoin', 'mBots'].forEach(id => { $(id).disabled = on; }); err(text || '', on); }
  function noOnline(e) {
    busy(false);
    const t = e && e.type;
    err(t === 'peer-unavailable' ? 'No table with that code. Check it with your host.' : t === 'browser-incompatible' ? 'This browser can’t play online.' : t === 'unavailable-id' ? 'Try again' : 'Couldn’t go online here. Open Poker FM in its own browser tab.');
  }

  /* ---------- shared state ---------- */
  const S = { peer: null, code: '', isHost: false, roster: [], you: 0, started: false, conn: null, q: [], waiters: [], knocks: [], pend: {}, arm: {}, early: {}, seq: 0, gen: 0, playGen: 0, skip: false, chatN: 0 };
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
    musOnline();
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
    const peer = new Peer('pokerfm-' + S.code, peerOpts); S.peer = peer; S.vpeer = peer; voiceListen(peer);
    const giveUp = setTimeout(() => { if (!peer.open) { peer.destroy(); noOnline(); } }, 15000);
    peer.on('open', () => { clearTimeout(giveUp); enterLobby(); renderLobby(); hostBeat(); });
    peer.on('error', e => { if (!S.started && !peer.open) { clearTimeout(giveUp); if (e.type === 'unavailable-id') { peer.destroy(); host(name); } else noOnline(e); } });
    hostListen(peer);
  }
  function hostListen(peer) {
    peer.on('connection', conn => {
      conn.on('data', m => hostData(conn, m));
      conn.on('close', () => hostLost(conn));
      conn.on('error', () => hostLost(conn));
    });
    peer.on('disconnected', () => { try { peer.reconnect(); } catch (e) {} });
  }
  // heartbeat: a closed tab doesn't always say goodbye
  function hostBeat() {
    if (S.beat) return;
    S.beat = setInterval(() => {
      if (!S.isHost) return;
      broadcast({ t: 'ping' }); if ((S.beatN = (S.beatN || 0) + 1) % 4 === 0) musTell();
      S.roster.filter(p => p.kind === 'guest' && p.conn && Date.now() - p.seen > 10000).forEach(p => hostLost(p.conn));
      S.knocks.filter(w => Date.now() - w.seen > 10000).forEach(w => hostLost(w.conn));
      S.knocks.forEach(w => sendTo(w, { t: 'ping' }));
    }, 2500);
  }
  const guests = () => S.roster.filter(p => p.kind === 'guest' && p.conn && p.conn.open);
  const sendTo = (p, m) => { try { if (p.conn && p.conn.open) p.conn.send(m); } catch (e) {} };
  const broadcast = m => guests().forEach(p => sendTo(p, m));
  /* shared music: the host keeps the table's song (MUS.shared) and tells everyone; anyone can start, skip or move it on */
  const musTell = () => { if (S.isHost && MUS.shared) broadcast({ t: 'mus', n: MUS.shared.n, pos: (Date.now() - MUS.shared.start) / 1000 }); };
  function hostPick(why, n) {
    const sh = MUS.shared;
    if (sh && (why === 'start' || (why === 'next' && sh.n !== n) || (why === 'shuffle' && Date.now() - (S.musPicked || 0) < 1500))) return musTell();
    let m; do { m = Math.floor(Math.random() * SONGS.length); } while (sh && m === sh.n && SONGS.length > 1);
    S.musPicked = Date.now(); window.musShared(m, 0); musTell();
  }
  function musOnline() {
    if (MUS.net) return;
    MUS.net = { pick(why, n) { if (S.isHost) hostPick(why, n); else if (S.conn && S.conn.open) S.conn.send({ t: 'mpick', why, n }); } };
    // the host's song becomes the table's song; a guest with music on asks the table to play
    if (S.isHost && MUS.on && MUS.cur >= 0 && !MUS.el.paused) MUS.shared = { n: MUS.cur, start: Date.now() - MUS.el.currentTime * 1000 };
    else if (MUS.on) MUS.net.pick('start', -1);
    musUI();
  }
  const pub = () => S.roster.map(p => ({ name: p.name, face: p.face, bot: p.kind === 'bot', pid: p.kind === 'me' ? S.vpeer && S.vpeer.id : p.kind === 'guest' && p.conn ? p.conn.peer : p.pid || null }));
  function hostLobby(popIdx) { setTimeout(voiceSync, 0); setTimeout(musTell, 0); S.roster.forEach((p, k) => { if (p.kind === 'guest') sendTo(p, { t: 'lobby', players: pub(), you: k, pop: popIdx, skip: !!S.skip }); }); renderLobby(popIdx); }
  function hostData(conn, m) {
    if (!m || typeof m !== 'object') return;
    const k = S.roster.findIndex(p => p.conn === conn);
    if (m.t === 'hello') {
      if (k >= 0) return;
      if (S.started) { conn.send({ t: 'deny', why: 'started' }); return setTimeout(() => conn.close(), 300); }
      if (S.roster.length >= MAX) { conn.send({ t: 'deny', why: 'full' }); return setTimeout(() => conn.close(), 300); }
      if (S.knocks.some(w => w.conn === conn) || S.knocks.length >= 12) return;
      // waiting room: the host lets each person in
      S.knocks.push({ name: cleanName(m.name) || 'Player', face: cleanFace(m.face), conn, seen: Date.now() });
      conn.send({ t: 'wait' }); renderKnocks(); sfx('bell'); buzz([20, 120, 20]);
      return;
    }
    const kw = S.knocks.findIndex(w => w.conn === conn);
    if (kw >= 0) { S.knocks[kw].seen = Date.now(); if (m.t === 'bye') { S.knocks.splice(kw, 1); renderKnocks(); } return; }
    if (m.t === 'rejoin') {
      const j = m.k | 0, p = S.roster[j];
      if (k >= 0 || !p || p.kind !== 'guest' || p.conn || m.gen !== S.gen || cleanName(m.name) !== p.name) { try { conn.close(); } catch (e) {} return; }
      p.conn = conn; p.seen = Date.now(); if (S.onRejoin) S.onRejoin();
      return;
    }
    if (k < 0) return;
    S.roster[k].seen = Date.now();
    if (m.t === 'bye') { hostLost(conn); try { conn.close(); } catch (e) {} return; }
    if (m.t === 'act' || m.t === 'myturn') {
      if (m.n !== S.seq) { if (m.n > S.seq) S.early[k] = { n: m.n, a: m.t === 'act' ? cleanAct(m.a) : (S.early[k] || {}).a }; return; }  // stale, or ahead of the host
      if (m.t === 'act') { const f = S.pend[k]; if (f) f(cleanAct(m.a)); else S.early[k] = { n: m.n, a: cleanAct(m.a) }; }
      else { const f = S.arm[k]; if (f) f(); else S.early[k] = S.early[k] || { n: m.n }; }
      return;
    }
    if (m.t === 'mpick') { if (k >= 0) hostPick(String(m.why), m.n | 0); return; }
    if (m.t === 'chat') {
      const p = S.roster[k], now = Date.now(); p.chat = (p.chat || []).filter(t => now - t < 5000);
      if (p.chat.length >= 5) return; p.chat.push(now);
      const text = cleanText(m.text); if (text) chatOut(k, text);
    }
  }
  function letIn(w, yes) {
    const i = S.knocks.indexOf(w); if (i < 0) return; S.knocks.splice(i, 1); renderKnocks();
    if (!yes || S.started || S.roster.length >= MAX || !w.conn.open) { try { w.conn.send({ t: 'deny', why: S.roster.length >= MAX ? 'full' : S.started ? 'started' : 'declined' }); } catch (e) {} setTimeout(() => { try { w.conn.close(); } catch (e) {} }, 300); return; }
    let name = w.name;
    const taken = new Set(S.roster.map(p => p.name.toLowerCase()));
    for (let n = 2; taken.has(name.toLowerCase()); n++) name = w.name.slice(0, 12) + ' ' + n;
    S.roster.push({ name, face: w.face, kind: 'guest', conn: w.conn, chat: [], seen: Date.now() });
    hostLobby(S.roster.length - 1); sfx('join'); buzz(12);
    chatSys(name + ' joined');
  }
  function renderKnocks() {
    let box = $('knocks');
    if (!box) { box = document.createElement('div'); box.id = 'knocks'; box.className = 'knocks'; $('lSeats').before(box); }
    const have = new Set([...box.children].map(d => d._w));
    [...box.children].forEach(d => { if (!S.knocks.includes(d._w)) d.remove(); });
    S.knocks.forEach(w => {
      if (have.has(w)) return;
      const d = document.createElement('div'); d.className = 'knock'; d._w = w;
      d.innerHTML = '<div class="c"></div><div class="t"><b></b><span>wants to join</span></div><button class="no">Not now</button><button class="in">Let in</button>';
      const img = new Image(); img.src = avSrc(w.face); img.alt = ''; d.firstChild.appendChild(img);
      d.querySelector('b').textContent = w.name;
      d.querySelector('.in').onclick = () => letIn(w, true); d.querySelector('.no').onclick = () => letIn(w, false);
      box.appendChild(d);
    });
    box.hidden = !S.knocks.length;
  }
  function hostLost(conn) {
    const kw = S.knocks.findIndex(w => w.conn === conn); if (kw >= 0) { S.knocks.splice(kw, 1); renderKnocks(); return; }
    const k = S.roster.findIndex(p => p.conn === conn); if (k < 0) return;
    const p = S.roster[k];
    if (!S.started) { S.roster.splice(k, 1); hostLobby(); chatSys(p.name + ' left'); return; }
    if (p.kind !== 'guest') return;
    p.kind = 'bot'; p.left = true; p.conn = null;
    try { conn && conn.close(); } catch (e) {}
    chatSys(p.name + ' left. A bot plays for them.');
    broadcast({ t: 'left', k });
    if (S.pend[k]) S.pend[k](null);
  }
  $('lBot').onclick = () => {
    if (S.roster.length >= MAX) return;
    const used = new Set(S.roster.map(p => p.name)), faces = new Set(S.roster.map(p => p.face));
    const face = BOT_FACES.find(f => !faces.has(f)) ?? Math.floor(Math.random() * 80);
    const name = nameForFace(face, used);
    S.roster.push({ name, face, kind: 'bot' }); hostLobby(S.roster.length - 1); sfx('join', { vol: .6 });
  };
  $('lStart').onclick = () => {
    if (S.roster.length < 2 || S.started) return;
    S.started = true; S.knocks.slice().forEach(w => letIn(w, false));
    S.roster.forEach((p, k) => { if (p.kind === 'guest') sendTo(p, { t: 'start', players: pub(), you: k, skip: !!S.skip }); });
    S.you = 0; begin(pub());
  };

  /* ---------- guest ---------- */
  function join(name, code) {
    if (!window.Peer) return noOnline();
    busy(true, 'Finding the table…');
    S.isHost = false; S.code = code; S.denied = false; S.gone = false;
    const peer = new Peer(peerOpts); S.peer = peer; S.vpeer = peer; voiceListen(peer);
    let opened = false;
    const giveUp = setTimeout(() => { if (!opened) { peer.destroy(); noOnline(); } }, 15000);
    peer.on('error', e => { if (!opened) { clearTimeout(giveUp); peer.destroy(); noOnline(e); } });
    peer.on('open', () => {
      const conn = peer.connect('pokerfm-' + code, { reliable: true, serialization: 'json' }); S.conn = conn;
      conn.on('open', () => {
        opened = true; clearTimeout(giveUp); S.hostSeen = Date.now(); conn.send({ t: 'hello', name, face: myFace() });
        setInterval(() => { if (S.isHost || S.moving) return; if (S.conn && S.conn.open) S.conn.send({ t: 'ping' }); if (Date.now() - S.hostSeen > 12000) hostGone(); }, 2500);
      });
      conn.on('data', guestData);
      conn.on('close', () => { if (S.conn === conn) hostGone(); });
      conn.on('error', () => { if (S.conn === conn) hostGone(); });
    });
  }
  function guestData(m) {
    if (!m || typeof m !== 'object') return;
    S.hostSeen = Date.now();
    if (m.t === 'ping') return;
    if (m.t === 'bye') return hostGone();
    if (m.t === 'wait') { busy(true, 'Knocking… waiting for the host to let you in'); return; }
    if (m.t === 'deny') { busy(false); err(m.why === 'full' ? 'That table is full (8 players)' : m.why === 'declined' ? 'The host didn\'t let you in this time' : 'That game has already started'); S.denied = true; return; }
    if (m.t === 'lobby') {
      const first = !S.roster.length; S.skip = !!m.skip; S.roster = cleanPlayers(m.players); S.you = m.you;
      if (first) { enterLobby(); sfx('join'); } else if (m.pop != null && m.pop !== S.you) sfx('join', { vol: .7 });
      renderLobby(first ? S.you : m.pop); voiceSync(); return;
    }
    if (m.t === 'start') { S.started = true; S.skip = !!m.skip; S.roster = cleanPlayers(m.players); S.you = m.you; begin(S.roster); return; }
    if (m.t === 'chat') { chatIn(m); return; }
    if (m.t === 'mus') { window.musShared(m.n, m.pos); return; }
    if (m.t === 'mpick') return;
    if (m.t === 'left') { const p = S.roster[m.k | 0]; if (p) p.bot = true; return; }
    // game stream: hand / street / act / over, used strictly in order; tagged with which host sent it
    m._g = S.gen;
    const w = m._g === S.playGen && S.waiters.shift(); if (w) w(m); else S.q.push(m);
  }
  // finish what the old host already sent; once that runs out after a hand-over, give up on the hand
  const next = () => S.q.length && S.q[0]._g === S.playGen ? Promise.resolve(S.q.shift()) : S.playGen !== S.gen ? Promise.resolve({ t: 'abort' }) : new Promise(r => S.waiters.push(r));
  function hostGone() {
    if (S.denied || S.gone || S.isHost || S.moving) return;
    if (!S.started) { S.gone = true; show('modes'); document.body.classList.remove('online'); busy(false); err('The host closed the table'); return; }
    handOver();
  }

  /* ---------- host hand-over: the next player takes over hosting and the game goes on ---------- */
  const ABORT = { netAbort: true, recover: () => recover() };
  let moved = null;
  function handOver() {
    S.moving = true; S.gen++;
    const old = S.roster[0]; old.bot = true;
    try { if (S.conn) S.conn.close(); } catch (e) {} S.conn = null;
    // anything still waiting on the old host gives up, and an unfinished hand will be replayed
    const w = S.waiters; S.waiters = []; w.forEach(f => f({ t: 'abort' }));
    const N = S.roster.length, s = S.roster.findIndex((p, k) => k > 0 && !p.bot);
    if (s < 0) { S.gone = true; endScreen('Everyone left', 'No other players are left at the table.'); return; }
    // rotate so the new host sits first in everyone's list; seats on screen don't move
    S.roster = S.roster.slice(s).concat(S.roster.slice(0, s)); S.you = (S.you - s + N) % N;
    chatSys(old.name + ' left. ' + (S.you === 0 ? 'You are' : S.roster[0].name + ' is') + ' the host now.');
    const id = 'pokerfm-' + S.code + '-' + S.gen;
    moved = new Promise(done => {
      if (S.you === 0) {
        // I host now: bots play for the old host and anyone who doesn't come back
        S.isHost = true;
        S.roster = S.roster.map((p, k) => k === 0 ? { name: p.name, face: p.face, kind: 'me', pid: S.vpeer && S.vpeer.id } : { name: p.name, face: p.face, kind: p.bot ? 'bot' : 'guest', pid: p.pid, conn: null, chat: [], seen: Date.now() });
        const peer = new Peer(id, peerOpts); S.peer = peer;
        hostListen(peer);
        let finish = () => { finish = () => {}; S.onRejoin = null; S.roster.forEach(p => { if (p.kind === 'guest' && !p.conn) { p.kind = 'bot'; p.left = true; chatSys(p.name + ' dropped. A bot plays for them.'); } }); hostBeat(); done(); };
        S.onRejoin = () => { if (S.roster.every(p => p.kind !== 'guest' || p.conn)) finish(); };
        peer.on('open', () => { S.onRejoin(); setTimeout(() => finish(), 12000); });
        peer.on('error', () => {});
        if (!S.roster.some(p => p.kind === 'guest')) setTimeout(() => finish(), 300);
      } else {
        const me = S.roster[S.you], t0 = Date.now();
        const tryConn = () => {
          if (Date.now() - t0 > 15000) { done('retry'); return; }
          const conn = S.peer.connect(id, { reliable: true, serialization: 'json' });
          let ok = false;
          const again = setTimeout(() => { if (!ok) { try { conn.close(); } catch (e) {} tryConn(); } }, 2500);
          conn.on('open', () => {
            ok = true; clearTimeout(again); S.conn = conn; S.hostSeen = Date.now();
            conn.on('data', guestData);
            conn.on('close', () => { if (S.conn === conn) hostGone(); });
            conn.send({ t: 'rejoin', k: S.you, name: me.name, gen: S.gen });
            done();
          });
          conn.on('error', () => {});
        };
        if (S.peer.disconnected) try { S.peer.reconnect(); } catch (e) {}
        setTimeout(tryConn, 800);
      }
    }).then(r => { S.moving = false; if (r === 'retry') return handOver(); if (!S.isHost) S.hostSeen = Date.now(); });
  }
  async function recover() {
    let m; do { m = moved; await m; } while (m !== moved);
    // replay the interrupted hand from its start (a finished hand stays as it ended)
    if (g.stage !== 'done' && S.snap) {
      g.players.forEach((p, i) => Object.assign(p, { stack: S.snap.stacks[i], bet: 0, total: 0, hole: [], folded: false, allIn: false, last: null }));
      g.dealer = S.snap.dealer; g.handNo = S.snap.handNo; g.stage = 'idle'; g.board = [];
    }
    S.pend = {}; S.arm = {}; S.early = {}; S.seq = 0; S.playGen = S.gen; S.q = S.q.filter(m => m._g === S.gen);
    NET = S.isHost ? hostNet : guestNet; NET.teach = false; tipsOn = false;
    seats.forEach(x => x.classList.remove('turn', 'think')); clearTags(); voiceSeats(); voiceSync();
    await clearCards(); renderAll();
    if (!S.isHost) S.hostSeen = Date.now();
  }
  const snap = () => { S.snap = { stacks: g.players.map(p => p.stack), dealer: g.dealer, handNo: g.handNo }; };

  /* ---------- the game ---------- */
  function begin(players) {
    const N = players.length, P = l => players[(l + S.you) % N];
    NAMES = Array.from({ length: N }, (_, l) => l === 0 ? 'You' : P(l).name);
    AV = Array.from({ length: N }, (_, l) => P(l).face);
    g = new Poker.Game({ players: Array.from({ length: N }, (_, l) => ({ name: P(l).name, bot: P(l).bot, style: STYLES[1 + ((l + S.you) % N) % 5], stack: START })), sb: SB, bb: BB, dealer: loc(0) });
    NET = S.isHost ? hostNet : guestNet; NET.teach = !S.skip; tipsOn = !S.skip; seen = new Set();
    $('pTips').hidden = true; $('pQuit').textContent = 'Leave game'; $('pConfT').textContent = 'Leave this table?'; $('pConfS').textContent = 'A bot plays your seat.'; $('pQuitYes').textContent = 'Leave'; $('pResume').textContent = 'Back to the table'; $('pTitle').textContent = 'Menu';
    buildTable(N); paintFaces(); renderAll(); voiceSeats(); voiceSync();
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
    async preHand() { snap(); },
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
          const early = S.early[i]; delete S.early[i];
          if (early && early.n === S.seq && early.a) a = early.a;
          else a = await new Promise(res => {
            const ready = () => setTimeout(() => res(null), TURN_MS + (hostNet.teach ? 30000 : 0));
            let t = early && early.n === S.seq ? ready() : setTimeout(() => res(null), hostNet.teach ? 600000 : TURN_MS);
            S.arm[i] = () => { clearTimeout(t); t = ready(); };
            S.pend[i] = v => { clearTimeout(t); delete S.pend[i]; delete S.arm[i]; res(v); };
          });
          delete S.pend[i]; delete S.arm[i];
        }
        seats[i].classList.remove('think');
        if (!a) a = S.roster[i].kind === 'bot' ? Poker.botDecide(g, i) : { type: g.legal(i).canCheck ? 'check' : 'fold' };
      }
      a = cleanAct(a);
      broadcast({ t: 'act', seat: i, a }); S.seq++;
      return a;
    },
    over() { broadcast({ t: 'over' }); gameEnd(); }
  };
  const guestNet = {
    async preHand() { snap(); const m = await next(); if (m.t === 'abort') throw ABORT; if (m.t === 'hand') g.nextDeck = m.deck; },
    postStart() {},
    async street() {
      const m = await next(); if (m.t === 'abort') throw ABORT; if (m.t !== 'street') return console.warn('out of step', m);
      if (m.cards && m.cards.length) g.forceNext = m.cards;
      if (m.reveal) Object.keys(m.reveal).forEach(gi => { const l = loc(+gi); if (l !== 0) g.players[l].hole = m.reveal[gi]; });
    },
    async turn(i) {
      if (i === 0) {
        let done = false; const n = S.seq;
        userTurn().then(a => { if (!done && S.conn && S.conn.open) S.conn.send({ t: 'act', a, n }); });
        if (S.conn && S.conn.open) S.conn.send({ t: 'myturn', n });
        const m = await next(); done = true;
        if (pending) { pending = null; disarm(); hideHint(); $('bar').classList.add('wait'); }
        if (m.t === 'abort') throw ABORT; S.seq++;
        return m.a;
      }
      seats[i].classList.add('think');
      const m = await next();
      seats[i].classList.remove('think');
      if (m.t === 'abort') throw ABORT; S.seq++;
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
    $('pbox').classList.remove('conf'); $('pause').classList.add('on', 'over');
    chatSys(sub);
  }


  /* ---------- voice: open mic, straight to each player; tap a face to mute them ---------- */
  const V = { stream: null, on: false, calls: new Map(), inc: new Map(), audio: new Map(), hushed: new Set(), ctx: null, meters: new Map() };
  function voiceListen(peer) {
    peer.on('call', call => {
      // only people seated at this table can be heard (a roster update may land a moment after their call)
      const known = () => pids().includes(call.peer);
      if (!known()) { setTimeout(() => { if (!known()) try { call.close(); } catch (e) {} }, 2000); }
      call.answer();  // listen only; our own voice goes out on our own call
      const old = V.inc.get(call.peer); V.inc.set(call.peer, call); if (old && old !== call) try { old.close(); } catch (e) {}
      call.on('stream', st => { if (V.inc.get(call.peer) !== call) return; hear(call.peer, st, call); heardFrom(call.peer); });
      const end = () => { if (V.inc.get(call.peer) === call) { V.inc.delete(call.peer); drop(call.peer); } };
      call.on('close', end); call.on('error', end);
    });
  }
  const pids = () => S.roster.map(p => p.kind === 'me' ? null : p.kind === 'guest' ? (p.conn ? p.conn.peer : p.pid) : p.bot || p.kind === 'bot' ? null : p.pid).filter(x => x && (!S.vpeer || x !== S.vpeer.id));
  const nameOfPid = pid => { const p = S.roster.find(p => (p.kind === 'guest' && p.conn ? p.conn.peer : p.pid) === pid); return p ? p.name : 'Someone'; };
  const heardSet = new Set();
  function heardFrom(pid) {
    if (heardSet.has(pid)) return; heardSet.add(pid);
    addLine({ sys: true, text: `🎙 ${cleanName(nameOfPid(pid))} is on the mic` + (V.on ? '' : '. Tap the mic to talk back') });
    if (!chatOpen()) $('chatBtn').classList.add('unread');
  }
  function voiceSync() {
    if (!V.on || !V.stream || !S.vpeer) return;
    const want = new Set(pids());
    want.forEach(pid => { if (!V.calls.has(pid)) { try { const c = S.vpeer.call(pid, V.stream); if (c) { V.calls.set(pid, c); watch(c, pid); c.on('close', () => { if (V.calls.get(pid) === c) V.calls.delete(pid); }); c.on('error', () => { if (V.calls.get(pid) === c) V.calls.delete(pid); }); } } catch (e) {} } });
    V.calls.forEach((c, pid) => { if (!want.has(pid)) { try { c.close(); } catch (e) {} V.calls.delete(pid); } });
  }
  // a call that never connects (or drops) is closed and placed again on the next sync
  function watch(c, pid) {
    const born = Date.now();
    const t = setInterval(() => {
      if (V.calls.get(pid) !== c) return clearInterval(t);
      const pc = c.peerConnection, st = pc && pc.iceConnectionState;
      const bad = st === 'failed' || st === 'closed' || (st === 'disconnected' && Date.now() - (c._dc || (c._dc = Date.now())) > 6000) || (!/connected|completed/.test(st || '') && Date.now() - born > 15000);
      if (st && st !== 'disconnected') c._dc = 0;
      if (bad) { clearInterval(t); V.calls.delete(pid); try { c.close(); } catch (e) {} setTimeout(voiceSync, 500); }
    }, 1500);
  }
  setInterval(voiceSync, 5000);
  function actx() { if (!V.ctx) { const AC = window.AudioContext || window.webkitAudioContext; if (AC) V.ctx = new AC(); } if (V.ctx && V.ctx.state !== 'running') V.ctx.resume(); return V.ctx; }
  function meter(key, st) {
    const c = actx(); if (!c) return;
    try { const src = c.createMediaStreamSource(st), an = c.createAnalyser(); an.fftSize = 512; src.connect(an); V.meters.set(key, { an, buf: new Uint8Array(an.fftSize), lvl: 0 }); } catch (e) {}
  }
  function hear(pid, st, call) {
    let el = V.audio.get(pid);
    if (!el) { el = document.createElement('audio'); el.autoplay = true; el.setAttribute('playsinline', ''); document.body.appendChild(el); V.audio.set(pid, el); }
    el.srcObject = st; el.muted = V.hushed.has(pid); el.volume = 1;
    el.play().catch(() => { if (!V.blockedSaid) { V.blockedSaid = true; addLine({ sys: true, text: 'Tap anywhere to hear voice chat' }); $('chatBtn').classList.add('unread'); } });
    // talking ring from the call's own level, so the voice itself never goes through Web Audio (Safari can go quiet when it does)
    const rx = call && call.peerConnection && call.peerConnection.getReceivers && call.peerConnection.getReceivers().find(r => r.track && r.track.kind === 'audio');
    if (rx && rx.getSynchronizationSources) V.meters.set(pid, { rx, lvl: 0 }); else meter(pid, st);
  }
  function drop(pid) { const el = V.audio.get(pid); if (el) { el.srcObject = null; el.remove(); V.audio.delete(pid); } V.meters.delete(pid); heardSet.delete(pid); }
  addEventListener('pointerdown', () => { V.audio.forEach(el => { if (el.paused) el.play().catch(() => {}); }); if (V.ctx && V.ctx.state !== 'running') V.ctx.resume(); }, true);
  $('micBtn').onclick = async () => {
    const b = $('micBtn');
    if (!V.stream) {
      try { V.stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }); }
      catch (e) { chatSys('Your mic is blocked. Allow it in the browser to talk.'); return; }
      meter('me', V.stream); V.on = true; voiceSync();
    } else { V.on = !V.on; V.stream.getAudioTracks().forEach(t => { t.enabled = V.on; }); if (V.on) voiceSync(); }
    b.classList.toggle('off', !V.on); b.classList.toggle('live', V.on); b.setAttribute('aria-label', V.on ? 'Mute your mic' : 'Turn on your mic');
    buzz(10);
  };
  // seat i on screen -> that player's peer id
  const seatPid = i => { const p = S.roster[(i + S.you) % S.roster.length]; return p ? (p.kind === 'guest' && p.conn ? p.conn.peer : p.pid) : null; };
  function voiceSeats() {
    seats.forEach((s, i) => {
      const pid = i === 0 ? null : seatPid(i), p = S.roster[(i + S.you) % S.roster.length];
      s.classList.toggle('human', !!pid && !(p.bot || p.kind === 'bot'));
      if (!s.querySelector('.hush')) { const h = document.createElement('span'); h.className = 'hush'; h.innerHTML = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M3 6h2.5L9 3v10l-3.5-3H3zM11.5 6l3 4M14.5 6l-3 4"/></svg>'; s.querySelector('.av').appendChild(h); }
    });
  }
  document.addEventListener('click', e => {
    if (!S.started) return;
    const av = e.target.closest('.seat.human .av'); if (!av) return;
    const i = seats.indexOf(av.closest('.seat')), pid = i > 0 && seatPid(i); if (!pid) return;
    const on = !V.hushed.has(pid); on ? V.hushed.add(pid) : V.hushed.delete(pid);
    const el = V.audio.get(pid); if (el) el.muted = on;
    seats[i].classList.toggle('hushed', on); buzz(8);
  });
  // talking rings
  setInterval(() => {
    if (!V.meters.size) return;
    V.meters.forEach((m, key) => {
      let rms = 0;
      if (m.rx) { const ss = m.rx.getSynchronizationSources(); rms = ss.length && (ss[0].timestamp > 1e12 ? Date.now() : performance.now()) - ss[0].timestamp < 600 ? (ss[0].audioLevel || 0) * .9 : 0; }
      else { m.an.getByteTimeDomainData(m.buf); let e = 0; for (let k = 0; k < m.buf.length; k += 4) { const v = (m.buf[k] - 128) / 128; e += v * v; } rms = Math.sqrt(e / (m.buf.length / 4)); }
      m.lvl = Math.max(rms, m.lvl * .8);
      const talking = m.lvl > .035 && (key !== 'me' || V.on);
      if (key === 'me') { $('micBtn').classList.toggle('talking', talking); if (seats[0]) seats[0].classList.toggle('talking', talking); return; }
      if (S.started) seats.forEach((s, i) => { if (i > 0 && seatPid(i) === key) s.classList.toggle('talking', talking && !V.hushed.has(key)); });
      else { const k = S.roster.findIndex(p => (p.conn ? p.conn.peer : p.pid) === key); const d = $('lSeats').children[k]; if (d) d.classList.toggle('talking', talking); }
    });
  }, 90);

  /* ---------- chat ---------- */
  const chatOpen = () => $('chat').classList.contains('on');
  $('chatBtn').onclick = () => { const on = !chatOpen(); $('chat').classList.toggle('on', on); if (on) { $('chatBtn').classList.remove('unread'); $('cList').scrollTop = 1e6; if (matchMedia('(pointer:fine)').matches) $('cIn').focus(); } };
  $('cClose').onclick = () => $('chat').classList.remove('on');
  let sentAt = [];
  function say(text) {
    text = cleanText(text); if (!text) return false;
    const now = Date.now(); sentAt = sentAt.filter(t => now - t < 5000); if (sentAt.length >= 5) return false; sentAt.push(now);
    if (S.isHost) chatOut(S.you, text); else if (S.conn && S.conn.open) S.conn.send({ t: 'chat', text });
    return true;
  }
  const syncEmpty = () => $('cForm').classList.toggle('empty', !$('cIn').value.trim());
  $('cIn').addEventListener('input', syncEmpty);
  $('cForm').onsubmit = e => { e.preventDefault(); if (say($('cIn').value)) { $('cIn').value = ''; syncEmpty(); } };
  const QUICK_EMO = ['👋','😂','🔥','😎','👀','💀','🤡','🍿','💸','🙏','😭','🥶','🫡','🤝','🃏','😤'];
  const QUICK_HI = ['Hey hey 👋','Yo, who\'s ready to lose?','Hi all, be gentle'];
  const QUICK_ROAST = ['Nice bluff… said no one','Fold faster, I\'m aging here','Is that your final answer?','Your poker face needs a poker face','My grandma bets bigger','Bold move. Wrong, but bold','I\'ve seen braver toasters','That river owes me money','All that for a check?','Calling your bluff 👀','Thanks for the chips 🙏','Brb, crying 😭'];
  const QUICK_END = ['Nice hand!','GG'];
  for (let i = QUICK_ROAST.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [QUICK_ROAST[i], QUICK_ROAST[j]] = [QUICK_ROAST[j], QUICK_ROAST[i]]; }
  function quickRow(el, list) {
    for (const t of list) { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.onclick = () => { if (!say(t)) { b.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-4px)' }, { transform: 'translateX(4px)' }, { transform: 'translateX(0)' }], 240); } }; el.appendChild(b); }
    el.addEventListener('wheel', e => { if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) { el.scrollLeft += e.deltaY; e.preventDefault(); } }, { passive: false });
  }
  quickRow($('qEmo'), QUICK_EMO); quickRow($('qTxt'), [...QUICK_HI, ...QUICK_ROAST, ...QUICK_END]);
  function chatOut(k, text) { const p = S.roster[k]; const m = { t: 'chat', seat: k, name: p.name, text }; broadcast(m); chatIn(m); }
  function chatSys(text) { if (S.isHost) broadcast({ t: 'chat', sys: true, text }); addLine({ sys: true, text }); }
  function chatIn(m) {
    if (m.sys) return addLine({ sys: true, text: cleanText(m.text) });
    const mine = m.seat === S.you;
    addLine({ me: mine, name: cleanName(m.name), face: cleanFace((S.roster[m.seat] || {}).face ?? 22), text: cleanText(m.text) });
    if (!mine) { sfx('chat'); if (!chatOpen()) $('chatBtn').classList.add('unread'); }
    bubble(m.seat, cleanText(m.text));
  }
  const isEmo = t => /^(\p{Extended_Pictographic}|\p{Emoji_Component}|\u200d|\ufe0f|\s){1,12}$/u.test(t) && /\p{Extended_Pictographic}/u.test(t);
  function addLine(m) {
    const d = document.createElement('div'); d.className = 'cm' + (m.sys ? ' sys' : m.me ? ' me' : '') + (!m.sys && isEmo(m.text) ? ' emo' : '');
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
    /* keep long bubbles on screen: players at the edges (phones) would have them cut off */
    b.style.animation = 'none'; const r = b.getBoundingClientRect(); b.style.animation = ''; const W = document.documentElement.clientWidth, m = 8;
    const sx = r.left < m ? m - r.left : r.right > W - m ? (W - m) - r.right : 0;
    if (sx) b.style.setProperty('--sx', Math.round(sx) + 'px');
  }
})();
