# Qingshui 3D preview

Run `npm ci` and `npm run dev`. The production build uses `npm run build`. A WebGL 2 browser is required for the Three.js view. Use a separate browser profile for preview saves.

## Trying the branch

- Choose a new career. Fresh games open in 3D Qingshui at the yamen door (v2.00). Saved games keep their existing scene.
- Keep Qingshui in view with the hero at the gate. Zoom in with the wheel or the plus button. Resolve the opening quest when it appears. Zoom out past the village overview to return to the realm.
- Drag to pan, right-drag to orbit, and use Follow to centre on the hero. Click a street or use the usual movement keys. Hover to identify a person or building.
- Click a resident to approach and talk. Select workers to inspect their job, and a hall to open its game panel and walk inside. Foreground buildings open up for visibility.
- Use Build to place a building. The cursor follows the original tile footprint. Zoom out and back in to check that the construction site is still present.

## Scope

The renderer reads the home grid, people and movement from TownScene. Existing travel checks and save data remain authoritative. A zoom and crossfade connect the two coordinate systems. Zooming does not let a hero elsewhere on the map enter Qingshui remotely.

The shared architectural kit covers building categories. Several trades use the same shell. Characters share rigs and costume variants. Dedicated venues, encounters, other towns and capitals retain their existing game scenes. The prototype does not reproduce every combat, weather, resource or seasonal effect in 3D.

The graphics target is a desktop RTX 5060 Ti. The canvas is capped at 2560 physical pixels wide with a 2048-square cached directional shadow. Town terrain is batched into 8 by 8 tile sections. Measure a mature save, zoom transitions and frame times on the target hardware before setting an FPS guarantee.

## v2.00: the 3D version is the game

- `src/gfx.js`: Full or Fast graphics. Fast skips shadows, reflections and the painted pass. The game switches once by itself after several slow seconds; a choice in the menu is kept.
- `src/glguard.js`: every WebGL canvas saves and reloads if the graphics card resets.
- `src/places3d.js`: name tags on the 3D realm map. Zooming out stops at the widest 3D view; the flat map opens from the Atlas button (`ui.atlas()`).
- `src/battle.js` simulates on a 900 x 400 field and moves a camera (`VIEW`) over it; `src/fight3d.js` draws the same view, so arrows and sparks line up with the figures.
- `src/opening.js`: the soldier's opening (`S.wo`), beside the merchant's (`S.open`).
- `src/heroes3d.js`: hero cards on the title screen, drawn from the game's own models.
- `tests/play-3d-v200.cjs` covers all of this. It needs the preview server on port 4173.

## v2.01: drawing cost

- `src/lod.js`: `flush()` in `qmodels.js` packs every model. Parts are sorted by size and those under about a pixel are left out at the current zoom, corners are shared and attributes are compact. A new shape should call `mark(from, size)` so it can be left out too. Undersides of boxes are dropped for anything that casts a shadow.
- `src/crowd3d.js`: people of the same kind are drawn as instances. The original meshes stay in the scene on layer 1 for the pointer only.
- Opaque objects draw nearest first, with the ground and water last. Shadows use four samples. Both graphics modes lower the 3D resolution when frames take over 21 ms.
- `tests/palace-v201.cjs` checks that Kaifeng stays under 330 draws and 1.3 million triangles a frame.

## v2.04: animals move smoothly

- Phaser sprites sit on whole pixels. At 60 frames a second a strolling animal covers about a third of a pixel a frame, so a model that follows its sprite freezes and jumps. Draw moving things from the simulation position (`b.x`, `f.x`), not from `img.x`.
- `vehicle()` in `qvillage.js` turns animals at a limited rate and eases their stride. `pos.ox/oy` is a lunge or recoil: it moves the body without changing heading or steps.
- `tests/animal-motion-v204.cjs` steps the game by hand and measures this.
