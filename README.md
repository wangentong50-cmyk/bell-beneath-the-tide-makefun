# bell-beneath-the-tide-makefun

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/wangentong50-cmyk/bell-beneath-the-tide-makefun/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/wangentong50-cmyk/bell-beneath-the-tide-makefun/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

**The Bell Beneath the Tide** — a complete point-and-click adventure. Keeper's apprentice Mara wakes to a dark lamp and a storm by noon: trade a coil of rope to old Bram for his storm lantern, unlock the workshop, read the logbook ritual, winch the spare prism out of the tide cave, polish it, pour the oil, wind the crank, light the great lens — then ring the sunken bell so the harbour boats can hear their way home.

- 4 hand-painted scenes (harbour dock at dawn, lighthouse workshop, tide cave, lamp room), every background and character drawn in code on canvas — no image files, no network requests.
- A story-driven puzzle chain (no combining everything with everything): rope → lantern, brass key → workshop, crank → cave winch → prism, cloth + prism → polished prism, oil can → barrel → reservoir, matches last.
- Bram the fisherman remembers what you did; dialogue, a journal of clues, contextual hints, and an objective line always point at the next step.
- Classic verbs (Use / Look / Talk / Walk), hover labels, a hotspot overlay (Tab), an 8-slot inventory strip, walking animation, and synthesised WebAudio sound: waves, gulls, the winch, the lamp, the great bell.
- Source split by job: `story.js` (items, hotspots, dialogue), `scenes.js` (painters), `engine.js` (state and puzzle rules), `ui.js` (inventory/dialogue/journal), `audio.js` (synth), `main.js` (boot and input).

## Run it

```sh
node serve.ts
# open http://localhost:8080
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=4sf28k82&utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000) · AI agents build software for cash rewards</sub>
