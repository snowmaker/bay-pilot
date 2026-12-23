# Bay Pilot

Steer a quarter-mile 1970 container ship under the Golden Gate, through fog, around a turning basin and under the Bay Bridge with four cranes on deck, while the ship answers your wheel a long, nervous moment late.

**Play it: https://cargoshipcaptain.com**

![Pacific Lark under the Golden Gate at dawn](media/poster.jpg)

## What it is

Bay Pilot is a free browser game about how big ships actually get through San Francisco Bay. You're on the bridge of *Pacific Lark*, a fictional early container ship, around 1970. She's 218 metres long and slow to answer: turn the wheel and nothing happens, then far too much happens, while the tide sets you sideways toward the bridge towers. Five short voyages each teach one real piece of seamanship: making a correction early, "red right returning" buoys, holding position against the ebb, working two tugs, and timing the tide to squeeze cranes under a bridge. It runs in Three.js with WebGPU (falling back to WebGL 2), and phones get their own one-thumb mode with five short watches.

![The bridge wing view, heading for the Gate](media/screenshot.jpg)

## Controls

**Desktop**

| Key | Action |
| --- | --- |
| ← → (or A / D) | Turn the wheel. It stays where you leave it. |
| ↑ ↓ (or W / S) | Engine speed, one step at a time |
| Space | Center the wheel (midships) |
| Shift (hold) | 4× time in open water |
| C | Bridge view / view from behind the stern |
| Tab | Chart |
| H | Ask the pilot for a hint (caps that attempt at two stars) |
| M / G / Esc / R | Sound, detail level, pause, restart |
| Enter | Board, accept orders, continue |

In the Oakland turning basin the arrows drive the tugs: **1 / 2** pick the bow or stern tug, **↑ ↓** change power, **← →** switch push/pull, **Space** stops both, **T** switches between tug and ship control. You can also drag the wheel and engine dial with the mouse. The full play guide is in [docs/PLAY_GUIDE.md](docs/PLAY_GUIDE.md).

**Phone and tablet**

Touch devices get a separate mode of five short watches, in portrait or landscape. Tap **Take the wheel**, then slide the brass grip (or tap) to the gold diamond and let the ship come round. Engine, tug and crane watches use big tap and hold buttons. The boarding ladder, full-length passages and individual tug levers are desktop-only. Add `?touch=1` to the URL to try the phone mode on a computer, or `?touch=0` to force desktop mode.

## Run it locally

The game is the static folder `web/`. It must be served over HTTP (opening the file directly won't load the models):

```sh
python3 -m http.server -d web 8000    # then open http://localhost:8000
# or
npx serve web
# or the bundled launcher, which opens a browser:
python3 scripts/play.py
```

### Building from source

`src/` is the readable game source. `build.mjs` bundles it with esbuild into the single `web/index.html` and copies the prebuilt models and textures into `web/assets/`.

```sh
npm ci
npm run build   # rebuilds web/index.html from src/
npm test        # unit tests
```

`build/` holds the generators that made the models, terrain and textures in `web/assets/` (Node, Python with numpy/scipy/OpenCV/Pillow/shapely/rasterio/trimesh, and Blender for a few steps, plus downloads of the CC0 source materials and USGS elevation data). They're included so you can see how the art was made; you don't need them to play or to change the game code.

## How it was made

Bay Pilot was built with [Astra 6.3](https://astra-games.ycombinator.com), YC's AI game builder, over 6 prompt turns: the original brief, a fidelity overhaul after Jared played v1, a delivery deadline, a trailer brief, a round of playtest fixes, and a phone version. The actual prompts are in [prompts/history/](prompts/history/README.md), lightly edited. A design pass with a small steering prototype came first; the sourced research notes Astra kept while building are in [refs/REFERENCES.md](refs/REFERENCES.md).

### What it took

- **Model:** gpt-6.3-astra (Astra 6.3, Persistent mode, OpenAI Codex harness), one continuous session
- **Prompt turns:** 6
- **Agent time:** roughly 30 hours of autonomous work over four days
- **Compute:** about $675 of model usage

## Part of How the Bay Works

Bay Pilot is one of six games in [How the Bay Works](https://howthebayworks.com), a series about the machines and people that keep the San Francisco Bay Area running:

- Road Zipper: [sfroadzipper.com](https://sfroadzipper.com)
- Cargo Crane Operator: [cargocraneoperator.com](https://cargocraneoperator.com)
- Recycling Sorter: [recyclingsorter.com](https://recyclingsorter.com)
- Grip School (cable car): [cablecardriver.com](https://cablecardriver.com)
- Bay Pilot (this game): [cargoshipcaptain.com](https://cargoshipcaptain.com)
- Under the Street: [underthestreetsf.com](https://underthestreetsf.com)

The finale hands off to the crane game: once *Pacific Lark* is alongside, somebody has to unload her.

## Disclaimer

This is an independent fan project. It is not affiliated with, sponsored by or endorsed by the Golden Gate Bridge District, the Port of Oakland, the Port of San Francisco, the San Francisco Bar Pilots, the U.S. Coast Guard, the U.S. Navy, the National Park Service, Caltrans or any shipping line, tug company or other agency or company depicted or mentioned. *Pacific Lark*, her shipping line and the tugs are fictional. Routes, buoys, currents, tides and clearances are simplified for play and must not be used for navigation.

## License

- **Code** (everything in `src/`, `build/`, `tests/`, `scripts/` and the game code in `web/index.html`): [MIT](LICENSE)
- **Original art, models and media made for this game**: [CC BY 4.0](LICENSE-ASSETS.md)
- **Third-party components** (three.js, the Basis Universal transcoder, CC0 source materials and public-domain map data) keep their own licenses: see [CREDITS.md](CREDITS.md)
