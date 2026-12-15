# Canal and Coin art handoff

This branch contains the visual work. The existing game remains the source of truth for inventory, trade, war, rank and time. The three capital reference compositions from the supplied ZIP are in `src/capart/*-layout.webp`; their city hearts are built in `src/capitalart.js`. The large court interiors are `src/capart/*-court.webp` and `src/scenes/CourtScene.js`. The warehouse interior has physical shelves in `src/q2/rooms.png`, stocked by `src/q2/shelves.js`. Liao and Jin rank costume sheets from the supplied ZIP are preserved in `src/q2/`. The new `src/q3/` atlases cover the remaining building catalogue, all 42 resources, children, wives, courtesans, livestock, horses, cavalry, bandits and realm landmarks. Field growth and harvest state are drawn by `src/q3/crops.js` and `TownScene`; production frontages show live staff and goods.

## Copy this prompt to Claude: court mechanics

> Integrate court mechanics into the already built visual scene in `src/scenes/CourtScene.js`. Do not redraw, replace, resize, or restyle any art, costumes, layout, sprite, or background. Preserve the three capital identities and existing animated walking officials. Use the court actor positions as slots for audiences, petitions, ceremonies, guards and faction representatives. The king/ruler should be present only when that court still exists; if Kaifeng has fallen, the Liao has fallen, or a city is recently sacked, use the existing dispersed court visual state. Hook the existing reputation, rank, influence, faction, gifting, and historical event systems into interaction when the hero approaches officials or the throne. Keep historical event outcomes dependent on game state, including the possibility that the player changes history. Add save/load-safe state and meaningful tests for the new court interactions. The visual scene already handles navigation, day/night lighting, weather dimming and exit; keep these working.

## Copy this prompt to Claude: warehouse mechanics

> Integrate the physical shelf warehouse view in `src/q2/shelves.js` with the existing stock and porter systems. Do not replace it with a panel, icons on a grid, labels as shelving, or any graph. Goods must occupy the shelves in the room in `src/q2/rooms.png`, and a porter must physically remove or place a bundle before the visible stock changes. The authoritative quantity is `b.st`. Preserve capacity, per-good limits, upgrades, loading/unloading, market consumption, and save/load. Audit rapid repeated stock events and mixed goods so the porter queue stays ordered and the shelf contents always settle to `b.st`. Test a nearly empty and a full warehouse, take/store in succession, and multiple warehouses. Keep the illustrated six racks and open central aisle.

## Copy this prompt to Claude: combat and movement mechanics

> Connect the supplied animated movement/combat visuals to combat mechanics without redrawing art. `src/chars.js` contains four-direction walk and attack frames, including new children, household members, bandits and cavalry. `src/battle.js`, `src/fightfx.js`, `src/bannerview.js` and `TownScene.hallLife` already draw attacks, hit/block poses, mounted fighters, military formations and martial arts drills. `src/capart/capital-animations.png` and `src/capart/capital-art.json` contain additional capital motion metadata. Apply the existing rank costume progression from `src/q2/SongCivil.png`, `Merchants.png`, `SongArmy.png`, `LiaoArmy.png`, `JinArmy.png`. Make attack timing, hit windows, blocking, damage reactions, retreat and death correspond to combat state. Ensure movement animation direction and pace reflect path movement. Test each capital, weather, day and night.

## Copy this prompt to Claude: realm and historical systems

> Keep the realm visuals in `src/scenes/RealmScene.js`: the atlas based Kaifeng, Liao, Jin and Qingshui markers, fields, pagodas, bridges, canal craft, livestock, prosperity/decline cues, weather and day/night atmosphere. Integrate war, sack, reconstruction, trade traffic, refugees and seasonal economy so prosperity and decline remain visible on the realm map. Use the supplied `reference/Canal-and-Coin-Realm.png` composition as the art reference, not as a literal map overlay. Verify the timeline of 1120–1130 against existing historical events and permit player caused alternate outcomes. Add focused tests for state transitions and save/load, and keep map travel responsive.

## Copy this prompt to Claude: production and crop mechanics

> Preserve the `src/q3/` art and crop stage renderer. `src/q3/crops.js` and `TownScene.texFor` show planted, growing, mature and freshly cut crops, with harvest workers from `src/harvest.js`. Audit the crop calendars against `src/data.js` seasonal yields so the visible stage agrees with the actual production cycle. Make any needed logic changes in the economy while keeping the artwork and four visible stages. `TownScene.workfront` uses `b.working`, `b.inv`, `b.out` and `b.st` to animate staff and goods at workshops and shops. Tie staffing to the authoritative workforce and service availability, including supply shortages, closure at night where appropriate, and recovery after disruptions. Keep stock movement physical through porters and the warehouse shelves. Test planting through harvest, a workshop running out of inputs, restocking, and an idle shop.

## Visual inventory

| Area | Files | Status |
| --- | --- | --- |
| Kaifeng | `src/capitalart.js`, `src/capart/kaifeng-layout.webp`, `src/capart/kaifeng-court.webp` | Composed street, palace gate, procession, populated court |
| Liao | `src/capitalart.js`, `src/capart/liao-layout.webp`, `src/capart/liao-court.webp` | Pagoda, yurts, horse pens, carpets, populated court |
| Jin | `src/capitalart.js`, `src/capart/jin-layout.webp`, `src/capart/jin-court.webp` | Log hall, smithy, fur racks, pit houses, populated court |
| Warehouse | `src/q2/rooms.png`, `src/q2/shelves.js` | Six physical racks, stock-linked bundles and porter motion |
| Realm | `src/scenes/RealmScene.js`, `src/art.js` | Seasonal scenery, traffic and armies, weather, day/night, decline tint |
| Complete building catalogue | `src/q3/buildings_*.png`, `src/q3/atlas.js` | 66 new building exterior illustrations, including distinct career buildings |
| Fields and production | `src/q3/crops.js`, `src/scenes/TownScene.js`, `src/harvest.js` | Planted/growing/ripe/cut stages, reapers, stocked and staffed frontages |
| Goods and people | `src/q3/resources*.png`, `src/q3/people*.png`, `src/chars.js` | 42 goods, children, spouses, courtesans, refugees, frontier people |
| Animals and combat | `src/q3/animals.png`, `src/battle.js`, `src/bannerview.js` | Livestock, horses, cavalry, bandits, formation and attack motion |

The original rank costume sheets remain the costume authority. The court figures are small scene sprites and do not replace their detailed grade art.
