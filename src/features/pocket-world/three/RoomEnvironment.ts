import * as THREE from 'three';

export interface RoomEnvironmentHandles {
  group: THREE.Group;
  orbGlassMaterial: THREE.ShaderMaterial;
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
  ) => void;
}

export function createRoomEnvironment(
  envMap: THREE.Texture,
): RoomEnvironmentHandles {
  const group = new THREE.Group();


  // ---------------------------------------------------------------------------
  // 1. LAVENDER EVENING SKY BACKDROP (smoothly transitions Day -> Twilight -> Night)
  // ---------------------------------------------------------------------------
  const skyGeo = new THREE.SphereGeometry(28, 48, 32);
  const skyMaterial = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      uDayFactor: { value: 1.0 },
      uTwilightFactor: { value: 0.0 },
      uNightFactor: { value: 0.0 },
      uTime: { value: 0.0 },
      uSkyTint: { value: new THREE.Color('#000000') },
      uSkyTintStrength: { value: 0.0 },
      uStarBoost: { value: 0.0 },
    },
    vertexShader: /* glsl */ `
      varying vec3 vWorldPos;
      varying vec2 vUv;
      void main() {
        vUv = uv;
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      varying vec3 vWorldPos;
      varying vec2 vUv;
      uniform float uDayFactor;
      uniform float uTwilightFactor;
      uniform float uNightFactor;
      uniform float uTime;
      uniform vec3 uSkyTint;
      uniform float uSkyTintStrength;
      uniform float uStarBoost;

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
      }

      void main() {
        vec3 dir = normalize(vWorldPos);
        float h = clamp(dir.y * 0.65 + 0.35, 0.0, 1.0);

        // Evening Lavender Sky (Default / Day state)
        vec3 dayBottom = vec3(0.88, 0.76, 0.84); // Warm rosy-lavender horizon
        vec3 dayMid    = vec3(0.68, 0.60, 0.79); // Soft lavender evening sky
        vec3 dayTop    = vec3(0.45, 0.39, 0.61); // Deeper twilight violet zenith
        vec3 dayCol = mix(dayBottom, dayMid, smoothstep(0.0, 0.48, h));
        dayCol = mix(dayCol, dayTop, smoothstep(0.48, 1.0, h));

        // Blue Twilight Sky
        vec3 twiBottom = vec3(0.56, 0.45, 0.66); // Warm dusk band
        vec3 twiMid    = vec3(0.24, 0.31, 0.52); // Deep cobalt-blue twilight
        vec3 twiTop    = vec3(0.12, 0.16, 0.32); // Indigo zenith
        vec3 twiCol = mix(twiBottom, twiMid, smoothstep(0.0, 0.45, h));
        twiCol = mix(twiCol, twiTop, smoothstep(0.45, 1.0, h));

        // Night Sky
        vec3 nightBottom = vec3(0.12, 0.14, 0.25);
        vec3 nightMid    = vec3(0.07, 0.09, 0.17);
        vec3 nightTop    = vec3(0.03, 0.04, 0.09);
        vec3 nightCol = mix(nightBottom, nightMid, smoothstep(0.0, 0.45, h));
        nightCol = mix(nightCol, nightTop, smoothstep(0.45, 1.0, h));

        vec3 sky = dayCol * uDayFactor + twiCol * uTwilightFactor + nightCol * uNightFactor;

        if (uSkyTintStrength > 0.001) {
          vec3 tintGrad = mix(uSkyTint * 1.35, uSkyTint * 0.55, h);
          sky = mix(sky, tintGrad, uSkyTintStrength * mix(1.0, 0.55, uNightFactor));
        }

        // Subtle distant stars in twilight/night or cosmic themes
        float starVisibility = clamp(uNightFactor + uTwilightFactor * 0.4 + uStarBoost, 0.0, 1.0);
        if (starVisibility > 0.01 && dir.y > -0.15) {
          vec2 cell = vUv * vec2(260.0, 130.0);
          vec2 grid = floor(cell);
          float n = hash(grid);
          if (n > 0.991) {
            // Game9K: a small round star inside its cell, not the whole cell (which showed as a ~30 px grey square).
            vec2 offset = vec2(hash(grid + 7.3), hash(grid + 3.1)) * 0.5 - 0.25;
            float starDot = smoothstep(0.16, 0.04, length(fract(cell) - 0.5 - offset));
            float twinkle = 0.6 + 0.4 * sin(uTime * 2.5 + n * 80.0);
            sky += vec3(0.92, 0.95, 1.0) * starDot * twinkle * starVisibility * smoothstep(-0.15, 0.22, dir.y);
          }
        }

        gl_FragColor = vec4(sky, 1.0);
      }
    `,
  });
  const skyMesh = new THREE.Mesh(skyGeo, skyMaterial);
  group.add(skyMesh);

  // ---------------------------------------------------------------------------
  // 2. Game9K: no windowsill and no window casing. The owner asked to take away the table under
  //    the orb (the deep sill board, its bullnose and apron); without it the lower back rail floated
  //    as a white bar across the orb and the two jambs as white pillars beside it, so they went
  //    too. The window still shows as the reflection on the glass and in the sky backdrop.
  // ---------------------------------------------------------------------------

  // Game9K: no folded linen cloth (3), no potted succulent (4) and no walnut stand with its brass
  // collar (5): the owner asked for the planet orb alone, floating in front of the window.

  // ---------------------------------------------------------------------------
  // 6. 30CM CLEAR GLASS ORB (Radius = 1.50 = 30cm across)
  //    Features:
  //    - Visible glass wall thickness (double shell + green borosilicate rim)
  //    - Faint green edges at grazing angles
  //    - Curved window reflection on upper-left surface
  //    - Leaves the central miniature village completely clear and inspectable
  // ---------------------------------------------------------------------------
  const orbGroup = new THREE.Group();

  // Inner glass wall (BackSide) for physical depth cue
  const innerGlassGeo = new THREE.SphereGeometry(1.46, 64, 64);
  const innerGlassMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#dcfaee'),
    transparent: true,
    opacity: 0.06,
    roughness: 0.08,
    metalness: 0.0,
    side: THREE.BackSide,
    depthWrite: false,
    envMap,
    envMapIntensity: 0.4,
  });
  const innerGlassMesh = new THREE.Mesh(innerGlassGeo, innerGlassMat);
  innerGlassMesh.renderOrder = 10;
  orbGroup.add(innerGlassMesh);

  // Outer custom shader shell: visible glass thickness band, faint green edges,
  // and curved 4-pane evening window reflection on the upper-left curve
  const outerGlassGeo = new THREE.SphereGeometry(1.5, 96, 96);
  const orbGlassMaterial = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.FrontSide,
    uniforms: {
      uDayFactor: { value: 1.0 },
      uTwilightFactor: { value: 0.0 },
      uNightFactor: { value: 0.0 },
      uGlassTint: { value: new THREE.Color('#b8f0d8') },
    },
    vertexShader: /* glsl */ `
      varying vec3 vNormalWorld;
      varying vec3 vNormalView;
      varying vec3 vViewDir;
      varying vec3 vWorldPos;

      void main() {
        vec4 worldPosition = modelMatrix * vec4(position, 1.0);
        vWorldPos = worldPosition.xyz;
        vNormalWorld = normalize(mat3(modelMatrix) * normal);
        vNormalView = normalize(normalMatrix * normal);
        vViewDir = normalize(cameraPosition - worldPosition.xyz);
        gl_Position = projectionMatrix * viewMatrix * worldPosition;
      }
    `,
    fragmentShader: /* glsl */ `
      varying vec3 vNormalWorld;
      varying vec3 vNormalView;
      varying vec3 vViewDir;
      varying vec3 vWorldPos;

      uniform float uDayFactor;
      uniform float uTwilightFactor;
      uniform float uNightFactor;
      uniform vec3 uGlassTint;

      void main() {
        vec3 N = normalize(vNormalWorld);
        vec3 V = normalize(vViewDir);
        vec3 R = reflect(-V, N);

        float ndotv = clamp(dot(N, V), 0.0, 1.0);
        float fresnel = pow(1.0 - ndotv, 3.2);

        // 1. Visible glass thickness ring: double-stepped rim at the outer 4% of radius
        //    ndotv near 0.0..0.32 corresponds to the physical glass wall thickness
        float outerEdge = smoothstep(0.34, 0.04, ndotv);
        float innerWallStep = smoothstep(0.28, 0.22, ndotv) * (1.0 - smoothstep(0.22, 0.14, ndotv));

        // Faint borosilicate edge tint influenced by active world theme
        vec3 glassGreen = mix(
          uGlassTint,
          uGlassTint * 0.78,
          uNightFactor * 0.5
        );

        // 2. Curved Window Reflection on the upper-left surface of the orb
        //    We map view-space normal (vNormalView) so the curved window reflection
        //    gracefully hugs the upper-left curvature while keeping the center clear!
        vec2 vn = vNormalView.xy;
        // Transform into tilted curved window coordinates on upper-left quadrant
        vec2 winCenter = vec2(-0.46, 0.42);
        vec2 p = vn - winCenter;
        // Slight spherical warp
        float r2 = dot(vn, vn);
        p.x += vn.y * 0.14;
        p.y -= vn.x * 0.10;

        // Window outer bounds
        float inWinX = smoothstep(0.29, 0.25, abs(p.x));
        float inWinY = smoothstep(0.33, 0.28, abs(p.y));
        float windowMask = inWinX * inWinY;

        // Window muntin crossbars (4 panes)
        float mullionX = smoothstep(0.012, 0.024, abs(p.x));
        float mullionY = smoothstep(0.014, 0.026, abs(p.y));
        float panes = windowMask * mullionX * mullionY;

        // Soft vertical falloff across the window reflection
        float paneGrad = smoothstep(-0.32, 0.32, p.y) * 0.45 + 0.55;
        float windowReflection = panes * paneGrad;

        // Secondary subtle opposite-side bottom-right warm bounce reflection
        vec2 bounceP = vn - vec2(0.55, -0.48);
        float bounceHighlight = exp(-dot(bounceP, bounceP) * 18.0) * 0.22;

        // Specular sun/sky pinpoint highlight
        vec3 lightDir = normalize(vec3(-0.6, 0.75, 0.5));
        float spec = pow(max(dot(R, lightDir), 0.0), 90.0) * 0.45;

        // Tint window reflection based on time of day
        vec3 winColorDay = vec3(1.0, 0.96, 0.91);
        vec3 winColorTwi = vec3(0.78, 0.84, 1.0);
        vec3 winColorNight = vec3(0.48, 0.62, 0.88);
        vec3 winColor = winColorDay * uDayFactor + winColorTwi * uTwilightFactor + winColorNight * uNightFactor;

        // Combine color and alpha — center stays crystal clear (alpha ~ 0.015)
        vec3 col = glassGreen * (outerEdge * 0.85 + innerWallStep * 0.55);
        col = mix(col, winColor, clamp(windowReflection * 1.3 + spec, 0.0, 1.0));
        col += vec3(0.95, 0.88, 0.80) * bounceHighlight;

        float alpha =
          fresnel * 0.34 +
          outerEdge * 0.22 +
          innerWallStep * 0.18 +
          windowReflection * (0.36 * uDayFactor + 0.28 * uTwilightFactor + 0.18 * uNightFactor) +
          bounceHighlight * 0.18 +
          spec * 0.35 +
          0.012;

        // Game9K: no brass collar any more, so the bottom of the orb is not darkened.

        gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.78));
      }
    `,
  });

  const outerGlassMesh = new THREE.Mesh(outerGlassGeo, orbGlassMaterial);
  outerGlassMesh.renderOrder = 20;
  orbGroup.add(outerGlassMesh);

  group.add(orbGroup);

  const updateTimeOfDay = (
    dayFactor: number,
    twilightFactor: number,
    nightFactor: number,
    elapsedTime: number,
  ) => {
    skyMaterial.uniforms.uDayFactor.value = dayFactor;
    skyMaterial.uniforms.uTwilightFactor.value = twilightFactor;
    skyMaterial.uniforms.uNightFactor.value = nightFactor;
    skyMaterial.uniforms.uTime.value = elapsedTime;

    orbGlassMaterial.uniforms.uDayFactor.value = dayFactor;
    orbGlassMaterial.uniforms.uTwilightFactor.value = twilightFactor;
    orbGlassMaterial.uniforms.uNightFactor.value = nightFactor;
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
    orbGlassMaterial.uniforms.uGlassTint.value.set(glassTint);
  };

  return {
    group,
    orbGlassMaterial,
    skyMaterial,
    setThemeAtmosphere,
    updateTimeOfDay,
  };
}
