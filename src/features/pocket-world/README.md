# 3D Pocket World

The 3D planet scene of the 9K universe: a faceted planet in a glass orb on a walnut stand,
with 35 themes (4 seasons, the five elements, the solar system, holidays, the 12 zodiac
animals).

- Source: the owner's repository `xuankhanh1612/3DPocketWorldTerrarium`, `main` at
  `03659cc`, folders `src/three`, `src/types` and `src/utils/textures.ts`, copied as they
  are (Apache-2.0 headers kept). Its React app, Express server, multiplayer WebSocket
  client and Gemini dependency were not copied: the planets need no API key.
- Changes to the scene (all marked "Game9K"): `setReadOnly()`, so a group page can turn and
  zoom the planet without placing objects; `setSurfaceActionHooks(gate, listener)` and
  `replaySurfaceActions()`, so the workshop can refuse a locked tool, record every tap and replay
  a saved world; the constructor option `{ localSpacePlanets: false }` keeps space planets out of
  localStorage (the group's are saved on the server).
- `ui/`: the source's React UI (src/App.tsx, ThemeBrowserModal, WorldNavigationDock,
  SpaceCoordinatePanel) ported to Game9K: Tailwind, i18n keys `workshop.*`, emoji instead of
  lucide icons, and a padlock with the group XP on every menu, tool, theme, view, time, ring and
  space slot. The multiplayer snow plow (MultiplayerPlowPanel, its WebSocket client and server)
  is not ported: it is listed as "coming soon".
- Only dependency: `three`.

## How Game9K uses it

- `/friends/[id]/planet` (S9 · Xưởng hành tinh, docs/nghiep-vu/22-xuong-hanh-tinh.md): the whole
  terrarium for a group, opened bit by bit with group XP (`src/lib/planet/unlocks.ts`), saved per
  group through `/api/friends/[id]/planet/world` and checked against the XP on the server.

- `src/components/planet/planet-stage.tsx` shows the HD picture of the group's planet at
  once. A device with WebGL 2, 4 GB of memory, 4 cores and no data saving
  (`can-render-3d.ts`) also gets "Xem 3D", which loads this folder on tap
  (`planet-viewer-3d.tsx`). Nothing here is in the first load of a page.
- `src/lib/planet/themes.ts` lists the themes without three.js; a test keeps it in step
  with `types/themes.ts`.
- The pictures in `public/planets/` come from `node tools/planets/shoot.mjs` (headless
  Chromium, no internet). Run it again after changing the scene or a theme.
