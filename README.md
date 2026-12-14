# Ravana: The Taking Back of Lanka

A side-view and 3D adventure that runs in the browser. You follow Ravana and his companions from a childhood oath at an old tank to the taking of Lankapura. Built with [three.js](https://threejs.org/).

## Play

### Android phone or tablet

1. On your phone, download [Ravana.apk](https://github.com/LokuBosilu/Hela/releases/latest/download/Ravana.apk).
2. Open the downloaded file. Android asks you to allow installs from your browser; allow it, then tap **Install**. Play Protect may warn that it does not know the app, because it does not come from the Play Store.
3. Open **Ravana** and hold the phone sideways. It needs Android 8 or newer and works without a connection.

If a newer version will not install over the old one, uninstall the old one first.

### Laptop, iPhone or iPad, in the browser

Open **https://lokubosilu.github.io/Hela/**. To keep it as an app that also works offline:

- Chrome or Edge on a laptop: click the install icon at the right of the address bar.
- iPhone or iPad: in Safari, tap **Share**, then **Add to Home Screen**.

### From the files

No installation is needed. The built game is a single file.

1. Download the project: on GitHub choose **Code → Download ZIP** and unzip it, or clone it:

   ```
   git clone https://github.com/LokuBosilu/Hela.git
   ```

2. Open `index.html` in a recent version of Chrome, Edge or Firefox. A double-click is enough.

Sound starts after your first key press or click.

## Controls

The panel at the top left of the screen says what to do and which keys the current level uses.

| Key | What it does |
|---|---|
| Arrows or WASD | Walk, climb, aim |
| Space | Jump, leap |
| E or Enter | Use, shoot, swing. Hold to haul, wind or draw |
| 1 – 4 | Choose a companion, a move in a fight, or an answer |
| Q or Tab | Change companion (turns the view in the War of Dreams) |
| Mouse | Aim and shoot in the archery parts. Click the on-screen buttons |
| R | Restart the level |
| M | Sound on or off |
| Space, E or click on the text | Next line of dialogue |
| Esc | Skip the conversation |

A gamepad also works for moving and the main actions: the stick or D-pad moves, A jumps, X uses, the shoulder buttons change companion and Start restarts.

### Touch screens

Buttons appear on the screen, and only the ones the moment uses. **◀ ▶** walk, **▲ ▼** climb, **A** jumps and leaps, **B** uses, shoots and swings (hold it to haul, wind or draw). Tap a portrait to change companion, tap a move or an answer to choose it, and tap the dialogue or **Skip** to get past it.

## Levels

Winning a level shows a button to the next one. The button at the bottom right also takes you to the next level at any time. To jump to a level, add its address to the end of the page address, for example `index.html#storm`.

| Level | Address |
|---|---|
| Prologue: The Old Tank | (none) |
| The Burning Granary | `#granary` |
| The Siege of the Forge | `#forge` |
| Dead of the Pass | `#pass` |
| The Tower of Crows | `#tower` |
| The Black Wells | `#wells` |
| The War of Dreams | `#dream` |
| The Battle of the Storm | `#storm` |
| Lankapura: The Tunnels | `#tunnels` |
| Lankapura: The Harbour | `#harbour` |
| Lankapura: The Walls | `#walls` |
| Lankapura: The Gate | `#gate` |
| Lankapura: The Square | `#square` |
| Lankapura: The Palace Steps | `#steps` |
| Lankapura: The Throne Hall | `#throne` |
| The First Morning | `#crowning` |

The game remembers the last level you reached on that device and offers **Continue** at the start. Within a level, progress is not saved.

## Change the game

You need [Node.js](https://nodejs.org/) 22 or newer.

```
npm install
npm run build
npm test
```

- `npm run build` bundles the source and assets into `index.html` and `cast.html`, and writes the installable web version to `dist/`. Run it after every change, then reload the page.
- `npm test` runs the game rules without graphics.
- `node serve.mjs` is optional. It serves the game at `http://127.0.0.1:4174`, the character sheet at `/cast` and the installable version at `/app/`.

### Releases

Every push to `main` runs `.github/workflows/release.yml`: it tests and builds the game, attaches `Ravana.apk` to a new release and updates the web version. The APK is signed with the key in the repository secrets `KEYSTORE_BASE64` and `KEYSTORE_PASSWORD`; without them it is test-signed.

### Where things are

| Path | What is in it |
|---|---|
| `src/main.js` | Level list, camera, controls, on-screen text |
| `src/levels/` | Each level's layout and dialogue |
| `src/*.js` | Game rules (`sim.js`, `battle.js` and others), figures, sound and effects |
| `src/scenery*.js` | What each place looks like |
| `art/`, `audio/`, `models/` | Portraits, sounds and 3D models |
| `android/`, `capacitor.config.json` | The Android app, which wraps `dist/` |
| `test/` | Tests |
| `PLAN.md` | Design notes |

## Credits

- Nature models by [Kenney](https://www.kenney.nl) (CC0), see `models/License.txt`.
- Sound effects by [Kenney](https://opengameart.org/content/50-rpg-sound-effects) (CC0).
- Battle music: [Heavy battle music](https://opengameart.org/content/heavy-battle-music) by Davieplier (CC0).
