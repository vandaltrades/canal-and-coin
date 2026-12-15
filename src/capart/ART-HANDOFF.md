# Three capitals: art handoff

This pack follows the attached `Qingshui-reference.png` look: orthographic tile map, straight-on building fronts, broad pixel outlines, 32 px world tiles, small chibi figures, nearest-neighbour sampling. The three `*-layout.webp` images are visual layout references. They must not be displayed as a painted gameplay layer: that would cover interactive objects and break depth, doors, and collision.

## Files

| File | Purpose |
| --- | --- |
| `capital-sprites.png` | 36 transparent buildings, people, and resources; 12 per capital |
| `capital-animations.png` | 8 poses each for a Kaifeng guard, Liao archer, and Jin warrior |
| `capital-art.json` | Exact source rectangles, bottom-centre origins, and frame sequence |
| `kaifeng-layout.webp` | Xuande gate, Imperial Way, canal, bridge, shops, procession space |
| `liao-layout.webp` | Brick gate, pagoda court, yurts, horse pens, carpet market |
| `jin-layout.webp` | Timber hall, smithy, pit houses, fur racks, palisade, stream |

The atlas keys are `kaifeng_*`, `liao_*`, and `jin_*`. Resource images are visual props; the game's existing goods and stock records remain authoritative. The animation order is `idle`, `walk_a`, `walk_b`, `run`, `windup`, `strike`, `followthrough`, `block`. Render each pose from the bottom centre. The generated attack art shows motion only; it does not define hit timing or damage.

## Existing code to build on

`src/capitalart.js` already has the three cultural layouts in `pre()` and draws their props in `sync()`. `src/chars.js` already exposes walk and attack frame keys. `src/fightfx.js` handles combat presentation. `src/scenes/TownScene.js` owns map depth and draws the capital props. Extend these hooks; keep existing town state, roads, collisions, save format, and fight rules intact.

## Copy to Claude: art integration

```text
Integrate the new art pack in src/capart/ into Canal and Coin. Read ART-HANDOFF.md and capital-art.json first. Import capital-sprites.png and capital-animations.png through Vite, register the atlas rectangles as Phaser texture frames, and render at native atlas pixels with nearest-neighbour filtering and bottom-centre origins. In src/capitalart.js, use the new kaifeng_*, liao_*, and jin_* art for the corresponding buildings, people, and resource dressing. The three *-layout.webp files are layout references only, not painted game backgrounds. Keep map depth, walkable lanes, doors, bridges, existing economy and save data intact. Reuse the existing pre() capital anchors where they match; adjust visual placement to match each layout reference without changing collision or town mechanics. Ensure no sprites overlap a door or obscure the hero. Capture one normal-play screenshot of each capital for review.
```

## Copy to Claude: movement and fighting

```text
Wire the three 8-frame capital character sets from capital-animations.png into the existing movement and combat presentation. Read capital-art.json for rectangles and order. Idle frame 0; alternate walk frames 1 and 2 at a speed tied to movement; run frame 3 when appropriate. For existing attack events, show windup 4, strike 5, followthrough 6, then return to idle; show block 7 when the existing combat state blocks. Use existing hit timing, damage, AI, pathing, and save state as the source of truth. Do not invent mechanics from the artwork. Keep feet fixed to the same world anchor and mirror only when it preserves the weapon hand. Verify that idle, walking, attack, and block are visibly different at normal game zoom. Record short loops in Kaifeng, a Liao city, and a Jin city.
```

## Visual acceptance

- At normal play size, the three capitals are distinguishable without labels.
- The central road in each city is visibly traversable and every bridge/gate remains usable.
- Building fronts and chibi proportions match the Qingshui reference, with no perspective panorama.
- A moving character keeps its foot anchor; attack and block poses are readable without changing combat outcomes.
- Resource props remain visual until the existing stock system places or removes them.

