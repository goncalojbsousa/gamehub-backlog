# 3D Pocket World

The 3D planet scene of the 9K universe: a faceted planet in a glass orb floating in front of an
evening window (Game9K removed the walnut stand, the brass collar, the windowsill and its casing, the
linen cloth and the potted succulent of the source, at the owner's request), with 35 themes (4 seasons, the five elements, the solar system, holidays, the 12 zodiac
animals).

- Source: the owner's repository `xuankhanh1612/3DPocketWorldTerrarium`, `main` at
  `03659cc`, folders `src/three`, `src/types` and `src/utils/textures.ts`, copied as they
  are (Apache-2.0 headers kept). Its React app, Express server, multiplayer WebSocket
  client and Gemini dependency were not copied: the planets need no API key.
- Changes to the scene (all marked "Game9K"): `setReadOnly()`, so a group page can turn and
  zoom the planet without placing objects; `setSurfaceActionHooks(gate, listener)` and
  `replaySurfaceActions()`, so the workshop can refuse a locked tool, record every tap and replay
  a saved world; the constructor option `{ localSpacePlanets: false }` keeps space planets out of
  localStorage (the group's are saved on the server); `setRealSky(provider)` (H2) puts the Sun and
  the Moon where they really are in the planet's frame while the time mode is "auto", and draws
  the spin axis, the equator and today's path of the Sun (axis tilt 23.44°).
- Removed from `three/RoomEnvironment.ts` (marked "Game9K"): the succulent (4), the linen cloth (3),
  the walnut stand with its brass collar (5), the sill board with its bullnose and apron (2) and,
  because they floated alone once the sill was gone, the sill's back rail and the two window jambs.
  The glass no longer darkens its bottom where the collar was. With the stand gone, the default
  orb camera (`DEFAULT_ORB_LOOK` in PocketWorldScene.ts) looks at the orb's centre instead of 0.22
  below it, so the glass sits in the middle of the frame (12/2026).
- Look (12/2026): every panel, menu dock and sheet uses the source's terrarium palette (warm paper
  panels, walnut ink, moss green, plum night) as Tailwind tokens `terra-*` in `src/app/globals.css`;
  group pages wrap their content in `.terra-scope`, which maps the site's own tokens to it.
- `ui/`: the source's React UI (src/App.tsx, ThemeBrowserModal, WorldNavigationDock,
  SpaceCoordinatePanel) ported to Game9K: Tailwind, i18n keys `workshop.*`, emoji instead of
  lucide icons, and a padlock with the group XP on every menu, tool, theme, view, time, ring and
  space slot. The multiplayer snow plow (MultiplayerPlowPanel, its WebSocket client and server)
  is not ported: it is listed as "coming soon".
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
