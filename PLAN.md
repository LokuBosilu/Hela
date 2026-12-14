# Ravana: The Taking Back of Lanka
## Build plan: a 2D-ish perspective-switching adventure

12 December 2026: the core mechanic in section 3 replaced the earlier "three ways of seeing". 13 December: Dead of the Pass built. 14 December: the Tower of Crows the Black Wells, the Burning Granary, the War of Dreams, the Battle of the Storm and the Taking of Lankapura built. The Old Tank, all eight battles and the closing scene at the tank are built. Battle 8 is seven short stages: tunnels, harbour, walls, gate, square, palace steps and throne hall, each with its own restart. In the Tower of Crows Chara climbs alone and Darani comes up for the arrow, while the others wait at the foot.

## 1. What the reference is

The video is the reveal trailer for **Veera** by Visai Games, the studio that made *Venba*. They call it a "2D-ish perspective-switching adventure". It is planned for PC on Steam, with no release date.

What their press release and website say:

- You control three children at once and switch between them.
- Switching character switches perspective, and the new view exposes hidden weaknesses and routes.
- There are stealth sections, golems, bandit bosses, combined powers, and side quests for villagers.

What I saw in sampled trailer frames: hand-drawn flat shapes, side-on layered scenery, the three children moving as a group, and bosses that fill the screen.

**What I don't know:** how their camera changes in detail. I found no published explanation and did not see it clearly in the frames. The three views in section 3 are my own design.

**What we take and what we don't:** we take the genre and its idea of a change of perspective. The story, characters, art, puzzles and music are ours. Nothing is copied from Veera.

## 2. The game in one paragraph

You walk a flat, painted Lanka as a small company. The company follows one leader, and one press puts another in front. What blocks one companion is a path for another. The view changes when you face a boss. The story, battles and dialogue come from your PDF. Game One is the eight battles, ending with the Chandrahasa.

## 3. The core mechanic: the road, then the boss

**On the road** the game is seen from the side. You move the leader and the others follow along the same path. Keys 1 to 4 swap the leader at any time. Each obstacle needs one skill, and people met on the way tell you how to beat the boss.

| Leader | Skill | Obstacle |
|---|---|---|
| Ravana | Sword, lever | Levers |
| Makara | Push | A stone to slide under a high ledge |
| Darani | Shoot | Ropes out of reach; solid things block the shot |
| Kambili | Charge | Burning carts, rider lines |

**At the boss** the view tilts into a 3D-ish arena. The boss is a solid, rounded figure, cel shaded and inked like the company, and the company spread around him. The fight is in turns: he shows what he is about to do, each of the company picks a move, then he strikes. The clues gathered on the road unlock the moves that win. On each hero's turn the camera moves behind their shoulder, so you choose and watch the move from their side; it returns to the wide view for the boss's blow.

Rules that keep it fair:

- Followers cannot fall, block the way or get stuck.
- Helpers stand on the path, so no clue can be missed.
- Losing all hearts restarts the fight and keeps the clues.
- Every road can be walked and every fight won or lost by scripted play, checked by automated tests.

Later companions add a skill on the road and moves in the fight, not a new view.

## 4. The eight battles as levels

| # | Level | Who you play | How it plays |
|---|---|---|---|
| 0 | Prologue: The Old Tank | Ravana, Makara, Darani | Teaches following, swapping and three skills; no boss |
| 1 | The Burning Granary | Makara alone | Stealth: get villagers out the back gate before the fire spreads |
| 2 | The Siege of the Forge | Three friends + Kambili | Road with Kambili joining and three helpers, then the Viraja boss fight |
| 3 | Dead of the Pass | Four friends, then Giriba | Road with four helpers; Ravana duels Giriba alone until sunset; then all clear the dead, Ravana makes Giriba see the lie, and Giriba splits the drum |
| 4 | The Tower of Crows | Chara leads | Vertical stealth climb; one arrow for the black bird |
| 5 | The Black Wells | Ravana climbs, Peshali below | Falls climb with visions; switch between climber and healer |
| 6 | The War of Dreams | All, led by Vishwajith | The views lie; find which one tells the truth |
| 7 | The Battle of the Storm | With Mega | A rolling deck by night, then cut the anchor lines and burn the tangled fleet |
| 8 | The Taking of Lankapura | All eight | One stage per companion, then the serpent and the sword |

In your story the three friends split and reunite before battle 2. The prologue is set in their childhood at the tank, so all three can be there.

## 5. The figures

`Chara.zip` contains all ten character images, not only Chara. They are front-facing figurines on stone bases. They cannot walk as they are, so each character needs a game version drawn from them.

| Option | Result | Cost and risk |
|---|---|---|
| **A. Paper-cut puppets (recommended)** | Flat painted parts that I draw as vector art and animate in code | No service costs, consistent, easy to change. Simpler than your figurines |
| B. AI-generated flat art cut into parts | Richer painting | Uses credits in your connected design tools; faces can drift between poses; needs cleanup |
| C. 3D models made from your images | Closest to the figurines | Needs a model service and rigging; clashes with the flat look |

Your PNGs are used either way: as the reference for every puppet, and as dialogue portraits with the background removed.

### How one puppet is made (option A)

1. **Reference sheet:** colours and must-keep features taken from the PNG.
2. **Side view in parts:** head, hair, torso, cloth, cape, two upper and two lower arms, two upper and two lower legs, weapon.
3. **Back view:** not needed for the side view and the arena.
4. **Joints:** each part pivots at shoulder, elbow, hip and knee.
5. **Animations:** idle, walk, jump, climb, attack, own power, hurt, push.
6. **Check:** the silhouette alone must tell you who it is at small size.
7. **You approve** Ravana before I draw the others in the same style.

### What must survive the simplification

| Character | Keep |
|---|---|
| Ravana (young) | Gold ruby crown, long black hair, maroon cape, lion belt, curved sword |
| Makara | Bronze armour, blue cloth, round makara shield |
| Darani | Green and gold, long braid, tall bow, red-feathered arrows |
| Kambili | Top knot, apron, hammer, black horse |
| Giriba | Largest size, grey fur mantle, beard, double axe |
| Chara | Smallest size, messy hair, grey cloak, purple sash, two daggers |
| Peshali | Yellow and cream, white flowers, lotus staff |
| Vishwajith | White robes, beard, wheel staff with blue crystal |
| Mega | Sea green, cobra headband, silver trident |

"Ravana Old" is not used: your PDF says he does not appear in Game One. One image is named `Kumbili.png` while the story says Kambili; I use Kambili.

**No image exists yet for:** Deva soldiers, riders, Viraja, Durjaya, Somadatta, Kalanath, Kadira, the family, villagers, crows and the serpent. I would design these in the same puppet style for your approval.

## 6. The world and your asset kit

The Kenney Nature Kit is CC0, free for commercial use. It has 329 3D models and ready-made side and isometric images.

- **Use the 3D models, not the side images.** The side images are small (a palm is 89 × 138 pixels), and the tilted boss arena needs real 3D.
- **Look:** smooth cartoon. Rounded shapes, ink outlines, bands of colour, soft shadows from the sun, smooth hills behind, moving water, with soft halos round fire and sun. A slow computer gives up the shadows first, then some sharpness.
- **Covered by the kit:** cliffs, rocks, trees, plants, water edges, bridges, fences, tents, campfires, canoe, statues.
- **To be built, as I found none in the kit:** granary, forge, palace, watchtower, ships, wells, drum, the black stone and both swords.

## 7. How it is built

| Part | Choice |
|---|---|
| Engine | three.js with esbuild, as `ravana-run` already uses (Node 26). I found no Godot or Blender installed |
| Output | One HTML file that opens with a double-click |
| Controls | Keyboard and gamepad first; touch later |
| Levels | Plain data files: floors, obstacles, meetings, boss |
| Dialogue | Data files written from your PDF |
| Saving | In the browser |
| Sound | Simple generated effects first. Music and recorded sound need sources you approve |

```
ravana-game/
  src/
    sim.js      rules of the road: leader, followers, obstacles
    battle.js   rules of the turn-based boss fight
    main.js     cameras, figures, dialogue, controls
    toon.js     the shared drawing kit: cel shading, ink lines, rounded shapes
    figures3d.js, riders3d.js   people and riders
    boss3d.js   the bosses
    world3d.js  ground, walls, hills, sky, water, plants in the wind, what lies about each fight
    life.js     birds, drifting motes, haze and smoke
    blows.js    the timing of a move in a fight: reach, swing, arrow, stagger
    stealth.js  guards, crows, shadows and bells
    shot.js     the one arrow at a moving mark
    wells.js    the climb up the falls, the visions, and tending the sick
    granary.js  leading families out, orders to soldiers, fire and water
    dream.js    the three views of the dream, and picking out the lie
    scenery*.js one per level
    finish.js   the speed guard
    effects.js  sparks, dust, embers and glow
    sound.js    generated effects, recordings and the fight music
    levels/     one file per level
  art/          portraits
  models/       only the kit models in use
  test/         rule and solvability tests
  build.mjs
```

`ravana-run` stays as it is. `ravana-game-v1` is the version before the change of mechanic.

## 8. Order of work

| Step | You get | State |
|---|---|---|
| 1. Follow, swap and skills | The company walking the road | Built |
| 2. The Old Tank | First level with dialogue | Built |
| 3. The Siege of the Forge | Kambili, helpers, clues, Viraja | Built; your playthrough is next |
| 4. Sound and saving | Effects, progress kept in the browser | Effects and fight music built (src/sound.js); saving not started |
| 5. Battles 1 and 3 to 8, one at a time | The full Game One | All built |

The goatherd, widow, drum boy and lamp keeper in battle 3 are new characters, not from your PDF.

## 9. How I check the work

- Scripted runs that walk each level and win each boss fight.
- Tests that swapping leaders never puts anyone inside a wall and followers come to rest on ground.
- Screenshots and console checks in the built-in browser.
- Your own playthrough at the end of each step. I cannot judge fun for you.

## 10. Honest limits

- A full eight-battle game is a large project over many sessions. Steps 1 to 4 are the realistic first goal.
- Art I draw in code will not match a studio's hand-drawn animation such as Veera's.
- Voice acting is not part of this plan.
- The names and details your PDF marks as added or "proposed" can still change. Text stays in data files so changes are easy.

## 11. Your decisions

| Question | Decision |
|---|---|
| Where is it played? | PC, landscape |
| How are figures made? | All 3D, drawn in code, smooth cartoon (was paper-cut puppets) |
| Changing leader | Any time |
| Boss fights | Turn-based |
| Old Tank | No boss |

## Sources

- [Trailer (IGN)](https://youtu.be/Eq8RHfFwtSA)
- [Veera press release](https://www.gamespress.com/GOD-IS-DEAD-AND-ITS-YOUR-FAULT-VEERA-THE-NEXT-GAME-FROM-THE-CREATORS-O)
- [veera.game](https://veera.game/)
- [Noisy Pixel announcement report](https://noisypixel.net/veera-announced-venba-developer-visai-games-the-game-awards-2026/)
