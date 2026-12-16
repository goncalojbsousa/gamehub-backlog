# 3D Pocket World

The 3D planet scene of the 9K universe: a faceted planet in a glass orb on a walnut stand,
with 35 themes (4 seasons, the five elements, the solar system, holidays, the 12 zodiac
animals).

- Source: the owner's repository `xuankhanh1612/3DPocketWorldTerrarium`, `main` at
  `03659cc`, folders `src/three`, `src/types` and `src/utils/textures.ts`, copied as they
  are (Apache-2.0 headers kept). Its React app, Express server, multiplayer WebSocket
  client and Gemini dependency were not copied: the planets need no API key.
- One change: `PocketWorldController.setReadOnly()`, so a group page can turn and zoom the
  planet without placing objects.
- Only dependency: `three`.

## How Game9K uses it

- `src/components/planet/planet-stage.tsx` shows the HD picture of the group's planet at
  once. A device with WebGL 2, 4 GB of memory, 4 cores and no data saving
  (`can-render-3d.ts`) also gets "Xem 3D", which loads this folder on tap
  (`planet-viewer-3d.tsx`). Nothing here is in the first load of a page.
- `src/lib/planet/themes.ts` lists the themes without three.js; a test keeps it in step
  with `types/themes.ts`.
- The pictures in `public/planets/` come from `node tools/planets/shoot.mjs` (headless
  Chromium, no internet). Run it again after changing the scene or a theme.
