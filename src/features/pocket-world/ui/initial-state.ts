/*
 * SPDX-License-Identifier: Apache-2.0
 * Game9K: the world state a page holds before the 3D scene reports its own (the Earth, real time).
 */

import type { WorldThemeId } from '../types/themes';
import type { WorldState } from '../types/world';

const EARTH: WorldThemeId = 'earth';

export const initialWorldState = (): WorldState => ({
    planetName: '',
    population: 0,
    happiness: 0,
    dayCount: 1,
    activeTool: 'tree',
    activeView: 'orb',
    activeTheme: EARTH,
    interactionMode: 'spin',
    autoRotate: false,
    zoomPercent: 100,
    rotationDeg: { yaw: 0, pitch: 0, roll: 0 },
    timeMode: 'auto',
    timeOfDay: 0.24,
    celestialFocus: 'earth',
    tourActive: false,
    tourElapsed: 0,
    tourPhase: '',
    spacePlanets: [],
    focusedPlanetId: null,
    showCoordinateAxes: false,
    coordinatePlacementMode: false,
    placementHeightY: 0,
    objectCounts: { houses: 0, trees: 0, windmills: 0, lighthouses: 0, villagers: 0, sheep: 0, clouds: 0, flowers: 0, boats: 0 },
});
