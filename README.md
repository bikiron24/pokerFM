# Poker FM

**by Bikiron.** A minimal Texas Hold'em game that teaches anyone poker, one step at a time.

- **Play with bots.** A guided first hand explains chips, the dealer, blinds and every move.
- **Play with friends.** Host a table and share the 6-letter code or invite link. Up to 8 players, and you can fill empty seats with bots.
- **Group chat.** Messages also pop up as bubbles over each player's face.
- **Sound and haptics.** 21 sound effects made with ElevenLabs (deal, flip, chips, raise, all-in, showdown, win, big win and more). Phones buzz on your turn and when you win.

## How online play works

There is no game server. The host's browser deals the cards and runs the game, and friends connect to it directly over WebRTC using [PeerJS](https://peerjs.com/), whose free public broker introduces the browsers to each other. Each player only receives the cards they are allowed to see. The game ends if the host closes their tab. A player who leaves is replaced by a bot.

## Run it

It is a static site with no build step. Open `index.html` through any web server, or publish it with GitHub Pages (Settings → Pages → Deploy from branch → `main` / root).

To test online play offline, run a local PeerJS server (`npx peer --port 9000`) and open `index.html?peer=127.0.0.1:9000` in two windows.

## Files

| File | What it does |
| --- | --- |
| `index.html` | Table, start screens, tutorial and animations |
| `engine.js` | Poker rules, hand ranking, side pots and bots |
| `online.js` | Hosting, joining, lobby, game sync and chat |
| `sfx.js`, `sfx/` | Sound effects |
| `av/` | The 80 player faces |
| `vendor/peerjs.min.js` | PeerJS 1.x (MIT) |
