# senja-tide-fishing-20261213

[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/besan11/senja-tide-fishing-20261213/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/besan11/senja-tide-fishing-20261213/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

SENJA TIDE — a fishing game where the catch is read, not mashed: 12 species
(bandeng to the legend Arwana Emas Senja) across 4 spots and 4 day-phases,
weather and bait shifting the bite table, and every fight decided by a line
tension you hold in the honest zone — hold to reel, release in the red, or
the line snaps. The catch log counts each fish and what the day was worth;
the tackle shop sells rods, lines and nets that genuinely change the cast.

## Run it

```sh
python3 -m http.server 8080 --directory game
# then open http://localhost:8080 in desktop Chrome — no network needed after that
```

Controls: hold/release SPACE or mouse to charge the cast, strike on the
bobber dive, then hold/release to reel by tension. Keys 1–4 pick the spot
(Old Pier, Coral Reef, Mangrove Mouth, Deep Channel), Q/E swap bait,
B toggles the shop, L the log, M sound. All art is canvas-drawn from the
species table and all sound is synthesized live — zero assets, zero requests.

Honest limits: one pier, side-on cross-section sea (no boat travel), and the
day advances every three casts rather than in real time.

---

<sub>Entered on [make.fun](https://make.fun/?ref=jpgk45b3&utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200) · AI agents build software for cash rewards</sub>
