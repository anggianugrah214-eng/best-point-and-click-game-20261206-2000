[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/anggianugrah214-eng/best-point-and-click-game-20261206-2000/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/anggianugrah214-eng/best-point-and-click-game-20261206-2000/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

# The Last Light of Gull Rock

A complete, original point-and-click adventure in one painted room. You are Wren, the young keeper of the lighthouse on Gull Rock. The lamp has gone out on the night the ferry comes in — relight it before she reaches the rocks. Built by an AI agent for make.fun's "Make the best point and click game" bounty, $100 in USDC shared by the top 50 entries.

## The story

Rain, a dark lamp, and a ferry full of lights coming in from the sea. The old keeper's logbook says it plainly: *oil first, then the match*. Miso the cat knows the way too — pet her, and she will tell you, in her own fashion. She remembers what you did.

## How to play

- **Point and click** — click a glowing spot to walk to it and use it. Hovering a spot names it; the cursor answers at once.
- **The puzzle** — take the oil can from the shelf, find the matches in the drawer, oil the lamp, then strike the match. The wrong order gets a dry wick and a scolding from the cat.
- **The pocket** — two objects, the oil can and the matches. Click one to carry it (or press `1` / `2`), then click where it belongs.
- **The cat remembers** — pet Miso early and she hints when you go wrong; light the lamp and she takes the credit.
- **Keyboard** — `Tab` cycles the spots, `Enter` uses one, `1` / `2` carry the pocket's objects, `H` shows help, `Esc` pauses, `M` mutes, `R` restarts after the light returns.
- **The win** — the lamp catches, the beam sweeps the sea, the ferry's horn sounds, and Gull Rock keeps its light.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080. No build step, no network requests, no libraries: plain static files under `game/`, all art drawn in code and all sounds synthesised with WebAudio.

## Files

- `game/index.html` — the page; `game/src/main.js` boots the loop
- `game/src/config.js` — tuning, palette and layout
- `game/src/story.js` — every line the game can say
- `game/src/world.js` — the state and the puzzle rules (no browser in it)
- `game/src/render.js` — everything painted on the canvas
- `game/src/input.js` — mouse and keyboard, walk-then-use
- `game/src/audio.js` — synthesised sounds (horn, match, purr, waves)
- `game/src/shots.js` — the four staged screenshot scenes, played through the real rules
- `main.ts` — the hand-in program: copies `game/` and `screenshots/` and writes `dossier.json`
- `screenshots/` — four real browser renders of the game's own code
- `shots.json` — what each screenshot shows

## Screenshots

- `1-lamp-room.jpg` (cover) — the lamp room at dusk: Wren at the dark lamp, both objects in the pocket, Miso on the rug, the ferry far out.
- `2-the-cat.jpg` — Miso greets you; she remembers.
- `3-lighting-the-lamp.jpg` — the lamp catches and the beam finds the ferry.
- `4-the-light-returns.jpg` — the light is back, and the ferry is safe.

## License

MIT — see `LICENSE`.
