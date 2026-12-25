# 3D Pocket World

The 3D planet scene of the 9K universe: a faceted Earth in open space, 1 AU from a true-scale Sun at
(0, 0, 0), with a true-scale Moon on its real orbit (384,400 km, 5.14° tilt, 27.32-day sidereal month,
tidally locked). No glass orb, window, table, stand or lotus pot any more (owner's request, 12/2026);
the 35 themes (4 seasons, the five elements, the solar system, holidays, the 12 zodiac animals) and
the day / twilight / night sky stay as they were.

- Source: the owner's repository `xuankhanh1612/3DPocketWorldTerrarium`, `main` at
  `95547c7` (three-way merged over the earlier copy of `03659cc`, Game9K changes kept), folders `src/three`, `src/types` and `src/utils/textures.ts`, copied as they
  are (Apache-2.0 headers kept). Its React app, Express server, multiplayer WebSocket
  client and Gemini dependency were not copied: the planets need no API key.
- Changes to the scene (all marked "Game9K"): `setReadOnly()`, so a group page can turn and
  zoom the planet without placing objects; `setSurfaceActionHooks(gate, listener)` and
  `replaySurfaceActions()`, so the workshop can refuse a locked tool, record every tap and replay
  a saved world; the constructor option `{ localSpacePlanets: false }` keeps space planets out of
  localStorage (the group's are saved on the server); `setRealSky(provider)` (H2), while the time mode is "auto", turns the Earth so the
  side where the Sun is overhead now faces the Sun at (0, 0, 0) and puts the Moon on its orbit where
  it really is (after the player turns the planet it glides back once idle for 2.5 s), and draws
  the spin axis, the equator and today's path of the Sun (axis tilt 23.44°).
- `three/RoomEnvironment.ts` is the source's open-space sky dome (day lavender, blue twilight, starry
  night, theme tints, round stars). The view panel adds the source's five sky-body views (Earth,
  Moon, Sun (0, 0, 0), Earth – Moon, Solar System), keys `workshop.focus.*`.
- Look (12/2026): every panel, menu dock and sheet uses the source's terrarium palette (warm paper
  panels, walnut ink, moss green, plum night) as Tailwind tokens `terra-*` in `src/app/globals.css`;
  group pages wrap their content in `.terra-scope`, which maps the site's own tokens to it.
- `ui/`: the source's React UI (src/App.tsx, ThemeBrowserModal, WorldNavigationDock,
  SpaceCoordinatePanel) ported to Game9K: Tailwind, i18n keys `workshop.*`, emoji instead of
  lucide icons, and a padlock with the group XP on every menu, tool, theme, view, time, ring and
  space slot. The multiplayer snow plow (MultiplayerPlowPanel, its WebSocket client and server)
  is not ported: it is listed as "coming soon".
- Surface textures (12/2026, docs/nghiep-vu/69-pocket-world-van-be-mat.md): `three/SurfaceTextures.ts`, loaded with
  `import()` after the first frame, puts the shared code-made textures (`src/lib/procedural-textures`) on the group
  planet's ground and water and on the objects (by material name). The Sun, the Moon, the space planets and themes
  named after another real planet keep their plain surface (`three/textureRules.ts`). `?tex=off` turns it off.
- Only dependency: `three`.

## How Game9K uses it

- `/friends/[id]/planet` (H2 · Trái Đất và xưởng, docs/nghiep-vu/23-hanh-trinh-he-mat-troi.md mục 4a, 7):
  the group's planet is always the Earth (theme `earth`). 2D first: the NASA globe lit at the real
  time and the seasons diagram (`src/components/planet/earth-*.tsx`, no three.js); "Xem 3D" loads
  this terrarium. The 24 tools sit in five systems and open by share of the stage 1 target
  (`src/lib/planet/unlocks.ts`); saved per group through `/api/friends/[id]/planet/world` and
  checked on the server. The theme browser and the X·Y·Z space panel are no longer used.

- Group page `/friends/[id]` (`src/components/planet/planet-menus.tsx`, rules in `src/lib/planet/menus.ts`):
  every menu of the source's dock under the planet and over its 3D view, in the source's order —
  tools, cameras/time/navigation, village ("Filters & World Controls"), themes → the ten journey
  stages in their fixed order (`ui/stages-panel.tsx`), X·Y·Z panel → the real ecliptic J2000
  coordinates with the Sun at (0, 0, 0) and a way to the Solar System with its axes
  (`ui/space-panel.tsx`), the multiplayer snow plow (🔒 Sắp có) and the unlock road. Each locked
  entry keeps its padlock with what opens it (unlocks.ts, or the stage before). The group page only
  looks: placing, renaming and the saved time are in the workshop. The 3D view of the group page
  now shows the group's saved Earth under the real sky.
- `src/components/planet/planet-stage.tsx` shows the HD picture of the group's planet at
  once. A device with WebGL 2, 4 GB of memory, 4 cores and no data saving
  (`can-render-3d.ts`) also gets "Xem 3D", which loads this folder on tap
  (`planet-viewer-3d.tsx`). Nothing here is in the first load of a page.
- `src/lib/planet/themes.ts` lists the themes without three.js; a test keeps it in step
  with `types/themes.ts`.
- The pictures in `public/planets/` come from `node tools/planets/shoot.mjs` (headless
  Chromium, no internet). Run it again after changing the scene or a theme. Since 12/2026 it shoots
  16:10 with the whole glass orb by day; only `earth-*` was shot again (the only planet shown now).
- `public/planets/earth-globe-*.webp`: NASA Blue Marble (public domain) from the npm package
  `three-globe` (MIT), made by `node tools/planets/globe.mjs`.
