import * as THREE from 'three';

export interface RoomEnvironmentHandles {
  group: THREE.Group;
  skyMesh: THREE.Mesh;
  skyMaterial: THREE.ShaderMaterial;
  setThemeAtmosphere: (
    skyTint: string,
    skyTintStrength: number,
    starBoost: number,
    glassTint: string,
  ) => void;
  updateTimeOfDay: (
    dayFactor: number,
    twilightFactor: number,
    nightFactor: number,
    elapsedTime: number,
    cameraPos?: THREE.Vector3,
  ) => void;
}

export function createRoomEnvironment(
  _envMap: THREE.Texture,
): RoomEnvironmentHandles {
  const group = new THREE.Group();

  // ---------------------------------------------------------------------------
  // OPEN OUTER SPACE SKY DOME (Preserves Day Lavender / Blue Twilight / Starry Night & All Themes)
  // Indoor windowsill/table, linen cloth, potted succulent/lotus, walnut/brass stand, and window glass orb removed.
  // ---------------------------------------------------------------------------
  const skyGeo = new THREE.SphereGeometry(500, 64, 40);
  const skyMaterial = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    depthTest: false,
    uniforms: {
      uDayFactor: { value: 1.0 },
      uTwilightFactor: { value: 0.0 },
      uNightFactor: { value: 0.0 },
      uTime: { value: 0.0 },
      uSkyTint: { value: new THREE.Color('#000000') },
      uSkyTintStrength: { value: 0.0 },
      uStarBoost: { value: 0.0 },
      uAtmosphereTint: { value: new THREE.Color('#b8f0d8') },
    },
    vertexShader: /* glsl */ `
      varying vec3 vLocalDir;
      varying vec2 vUv;
      void main() {
        vUv = uv;
        vLocalDir = normalize(position);
        vec4 wp = modelMatrix * vec4(position, 1.0);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      varying vec3 vLocalDir;
      varying vec2 vUv;
      uniform float uDayFactor;
      uniform float uTwilightFactor;
      uniform float uNightFactor;
      uniform float uTime;
      uniform vec3 uSkyTint;
      uniform float uSkyTintStrength;
      uniform float uStarBoost;
      uniform vec3 uAtmosphereTint;

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
      }

      // Star field on a cube-like projection of the view direction (even density, no pole pinch).
      float starLayer(vec3 d, float cells, float threshold, float radius, float speed) {
        vec3 a = abs(d);
        vec2 uv; float face;
        if (a.x >= a.y && a.x >= a.z) { uv = d.yz / a.x; face = d.x > 0.0 ? 1.0 : 2.0; }
        else if (a.y >= a.z) { uv = d.xz / a.y; face = d.y > 0.0 ? 3.0 : 4.0; }
        else { uv = d.xy / a.z; face = d.z > 0.0 ? 5.0 : 6.0; }
        vec2 g = uv * cells;
        vec2 cell = floor(g);
        float n = hash(cell + face * 37.1);
        if (n < threshold) return 0.0;
        vec2 center = vec2(hash(cell + 11.7 + face), hash(cell + 3.3 - face)) * 0.6 + 0.2;
        float dist = length(fract(g) - center);
        float twinkle = 0.6 + 0.4 * sin(uTime * speed + n * 90.0);
        return smoothstep(radius, radius * 0.25, dist) * twinkle;
      }

      void main() {
        vec3 dir = normalize(vLocalDir);
        float h = clamp(dir.y * 0.5 + 0.5, 0.0, 1.0);

        // Evening Lavender Cosmic Sky (Day state - matches original beloved palette)
        vec3 dayBottom = vec3(0.58, 0.49, 0.70);
        vec3 dayMid    = vec3(0.52, 0.46, 0.72);
        vec3 dayTop    = vec3(0.32, 0.28, 0.52);
        vec3 dayCol = mix(dayBottom, dayMid, smoothstep(0.0, 0.48, h));
        dayCol = mix(dayCol, dayTop, smoothstep(0.48, 1.0, h));

        // Blue Twilight Cosmic Sky
        vec3 twiBottom = vec3(0.40, 0.33, 0.56);
        vec3 twiMid    = vec3(0.19, 0.26, 0.48);
        vec3 twiTop    = vec3(0.09, 0.13, 0.28);
        vec3 twiCol = mix(twiBottom, twiMid, smoothstep(0.0, 0.45, h));
        twiCol = mix(twiCol, twiTop, smoothstep(0.45, 1.0, h));

        // Deep Space Starry Night Sky
        vec3 nightBottom = vec3(0.08, 0.10, 0.20);
        vec3 nightMid    = vec3(0.05, 0.07, 0.15);
        vec3 nightTop    = vec3(0.02, 0.03, 0.08);
        vec3 nightCol = mix(nightBottom, nightMid, smoothstep(0.0, 0.45, h));
        nightCol = mix(nightCol, nightTop, smoothstep(0.45, 1.0, h));

        vec3 sky = dayCol * uDayFactor + twiCol * uTwilightFactor + nightCol * uNightFactor;

        // Preserve theme sky tints seamlessly
        if (uSkyTintStrength > 0.001) {
          vec3 tintGrad = mix(uSkyTint * 1.25, uSkyTint * 0.52, h);
          sky = mix(sky, tintGrad, uSkyTintStrength * mix(0.95, 0.62, uNightFactor));
        }

        // Subtle cosmic nebula band along an inclined galactic plane
        float galPlane = abs(dir.y * 0.72 - dir.z * 0.52 + dir.x * 0.22);
        float nebula = exp(-galPlane * 6.5) * (0.06 + 0.06 * uNightFactor + 0.05 * uStarBoost);
        sky += mix(uAtmosphereTint, vec3(0.75, 0.82, 1.0), 0.5) * nebula;

        // Full 360° twinkling outer space starfield (subtle in Day, rich in Twilight/Night/Cosmic themes)
        float starVisibility = clamp(0.18 * uDayFactor + uTwilightFactor * 0.68 + uNightFactor + uStarBoost, 0.0, 1.0);
        if (starVisibility > 0.01) {
          // Round point stars: one candidate per cell of a direction-based grid, drawn as a small
          // soft disc at a random spot in the cell (cells, not pixels, so no square blocks).
          sky += starLayer(dir, 260.0, 0.955, 0.16, 2.4) * vec3(0.94, 0.96, 1.0) * starVisibility;
          vec3 tintStar = mix(vec3(1.0, 0.92, 0.80), vec3(0.78, 0.88, 1.0), 0.5 + 0.5 * sin(dir.x * 41.0));
          sky += starLayer(dir.zxy, 140.0, 0.975, 0.2, 1.7) * tintStar * starVisibility * 1.15;
        }

        gl_FragColor = vec4(sky, 1.0);
      }
    `,
  });

  const skyMesh = new THREE.Mesh(skyGeo, skyMaterial);
  skyMesh.renderOrder = -100;
  skyMesh.frustumCulled = false;
  group.add(skyMesh);

  const updateTimeOfDay = (
    dayFactor: number,
    twilightFactor: number,
    nightFactor: number,
    elapsedTime: number,
    cameraPos?: THREE.Vector3,
  ) => {
    if (cameraPos) {
      skyMesh.position.copy(cameraPos);
    }
    skyMaterial.uniforms.uDayFactor.value = dayFactor;
    skyMaterial.uniforms.uTwilightFactor.value = twilightFactor;
    skyMaterial.uniforms.uNightFactor.value = nightFactor;
    skyMaterial.uniforms.uTime.value = elapsedTime;
  };

  const setThemeAtmosphere = (
    skyTint: string,
    skyTintStrength: number,
    starBoost: number,
    glassTint: string,
  ) => {
    skyMaterial.uniforms.uSkyTint.value.set(skyTint);
    skyMaterial.uniforms.uSkyTintStrength.value = skyTintStrength;
    skyMaterial.uniforms.uStarBoost.value = starBoost;
    skyMaterial.uniforms.uAtmosphereTint.value.set(glassTint);
  };

  return {
    group,
    skyMesh,
    skyMaterial,
    setThemeAtmosphere,
    updateTimeOfDay,
  };
}
