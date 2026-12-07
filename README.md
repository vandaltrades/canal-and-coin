# Canal and Coin

An open-world pixel-art RPG with city building and light strategy, set in the Southern Song dynasty in 1142. The Jin hold the north and threaten the Huai. You are the new prefect of Qingshui, a river town by the sea.

Built with [Phaser 3](https://phaser.io) and [Vite](https://vitejs.dev). All art is drawn in code at 32px per tile (`src/art.js`), so there are no image files to manage.

## Run it

```bash
npm install
npm run dev      # local dev server with hot reload
npm run build    # production build in dist/
```

## How it plays

- **Pick a life:** Scholar (wen guan), Soldier (wu guan) or Merchant (fu shang). Each climbs its own five-rank ladder.
- **Walk your town:** WASD or click to move. Walk through a hall's door (yamen, teahouse, warehouse, escort agency) and its roof fades so you can see inside.
- **Plan and build (B):** woodcutters walk out to fell trees; quarries, clay pits, wells, paddies, tea terraces and mulberry groves gather raw goods; sawmills, silkworm houses, silk workshops, tea workshops, dragon kilns, salt works and breweries refine them. Porters carry every item along the roads, and you can watch piles grow in storage yards. New buildings start as sites that porters supply with logs, planks and stone.
- **Travel the realm:** walk the map of the Southern Song: Yangzhou, Jiankang, Suzhou, Mingzhou, Quanzhou, Lin'an, and Jin-held Kaifeng. Trade cargo between towns, lecture, present gifts at court, hire escorts and mercenaries.
- **Danger and protection:** Jin riders, bandits, wolves and tigers roam. Mountains stay wild until you clear their lairs. Your strength comes from your hero, yamen soldiers, biaoju escorts, mercenaries and, at higher rank, an army.
- **Choices:** petitions at the yamen and encounters at the teahouse change how the people, the court, merchants and outlaws see you, and the world reacts.
- **Endgames:** take the Dragon Throne by buying the court, winning it over, or mutiny; or retake Kaifeng.

## Code map

| File | What it holds |
| --- | --- |
| `src/art.js` | Every sprite, drawn pixel by pixel: terrain, seasons, buildings, enterable halls, people, items, realm |
| `src/data.js` | Goods, buildings, ranks, towns, lairs, teahouse tales and petitions |
| `src/state.js` | The saved game object, save/load, event bus |
| `src/town.js` | Town map, placement rules, gatherers, workshops, porters and the monthly reckoning |
| `src/game.js` | New game, the wider world's monthly turn, battles, ranks, Jin invasions |
| `src/realm.js` | Realm map generation, travel, roaming bands, town trade and deeds, the throne |
| `src/ui.js` | HTML panels, dialogs and tool tray |
| `src/scenes/` | Phaser scenes for the town and the realm |

## Design notes and next steps

See the project thread for the design asks. Likely next steps: real-time battles with unit control, more enterable buildings and NPCs with schedules, quests with branching outcomes, visits into other towns, and save slots.
