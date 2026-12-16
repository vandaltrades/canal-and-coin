# Canal & Coin visual redevelopment

Branch: chatgpt/visual-foundation. Do not merge to main without approval.

## Acceptance gates (all open)
- Kaifeng: monumental layered palace, continuous commercial streets, canal and coherent human scale.
- Yanjing: pagoda and temple compound, coherent yurt/horse market, autumn vegetation.
- Liaoyang: timber halls, organic winter paths, river crossings and fortified entrance.
- Realm: continuous terrain, winding routes and coherent settlement scale.
- All: compare playable screenshots against the four user concepts at comparable zoom; verify movement, collisions, building entry, inventory, saves, and performance. No static screenshot substitution.

## 2026-12-16
- e37e749: contact shadows in town renderer.
- c518a53: atlas aspect ratio and nearest-neighbor extraction.
- f1f7f3b: initial Kaifeng scale hierarchy.
- d11ed00: layered palace backdrop, bracketed halls, masonry terrace, background depth. Render-only change, applies to existing capital maps. Source readback verified; no browser/build or gameplay verification performed. Procedural art remains below target fidelity; inspect clipping, depth relative to ground, and proportions before acceptance.

Next: inspect rendering depth conventions, establish a browser screenshot/test path, improve palace and commercial composition with consistent artwork. Avoid changing saved footprints merely for decoration.

- ee8874e: continuous staggered masonry paving and inset Imperial Way, one ground-level texture below actors and architecture, ending before canal row 18. No saved map or collision changes. Source readback verified; browser/build not run. Check that paving does not mask water or bridge tiles on existing saves; visual acceptance remains open.

- 9386929: clip precinct paving to contiguous dry unoccupied tile runs, preserving water and existing buildings. Rendering-only; no saved map changes. Phaser crop positioning and sprite count need browser verification; no runtime tests performed.

- 853cc97: initial northern capital landmark hierarchy: Yanjing pagoda 1.35x and temple halls 1.08x, Dongjing/Liaoyang great hall 1.25x, retaining bottom anchors and saved collision footprints. These are provisional art-direction choices, not a reconstruction; check roof overlap and court access visually. Runtime verification still open.

## Capital district pass
The three active capital squares use clean painted architecture split into foreground and background layers in src/district.js. Actors, goods, traffic, procession and court interactions stay in the scene. src/streets.js maps their positions to each district. Older towns without a court or with buildings occupying the square use the previous renderer. Saved tile ownership and collision footprints are unchanged.

Tested in Chrome at 1440 by 900 with tests/capitals-v140.cjs and before/after screenshots. All 28 checks passed, including route reachability and a reload in Liaoyang. The reload check now verifies the visible district artwork instead of counting the previous decoration sprites. Visual approval, exhaustive route alignment, inventory regression and performance profiling remain open. This pass covers the three capital centers only.
