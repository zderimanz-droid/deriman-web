"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import type { SimulatorEventConfig } from "@/lib/athlete";
import {
  getSteeplechaseHopHeight,
  getTrackDimensions,
  sampleTrackPoint,
  STEEPLECHASE_DRY_BARRIER_DISTANCES,
  STEEPLECHASE_WATER_JUMP_DISTANCE,
  type TrackDimensions,
} from "@/lib/trackGeometry";

export type CameraPreset = "overview" | "follow" | "obstacle";

export interface TrackViewport3DProps {
  config: SimulatorEventConfig;
  surfaceHex: string;
  cameraPreset: CameraPreset;
  cameraTrigger: number;
  derimanDistanceRef: React.MutableRefObject<number>;
  userDistanceRef: React.MutableRefObject<number>;
}

const TRAIL_SEGMENTS = 36;

function buildBankedTrackGeometry(
  dims: TrackDimensions,
  segments = 240,
  widthSegs = 8,
): THREE.BufferGeometry {
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let i = 0; i <= segments; i++) {
    const s = (i / segments) * dims.trackLength;
    for (let j = 0; j <= widthSegs; j++) {
      const vFrac = j / widthSegs;
      const u = vFrac * dims.totalWidth;
      const pt = sampleTrackPoint(dims, s, u);
      positions.push(pt.x, pt.y, pt.z);
      uvs.push(i / segments, vFrac);
    }
  }

  const stride = widthSegs + 1;
  for (let i = 0; i < segments; i++) {
    for (let j = 0; j < widthSegs; j++) {
      const a = i * stride + j;
      const b = (i + 1) * stride + j;
      const c = (i + 1) * stride + (j + 1);
      const d = i * stride + (j + 1);
      indices.push(a, d, b);
      indices.push(b, d, c);
    }
  }

  const geom = new THREE.BufferGeometry();
  geom.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geom.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geom.setIndex(indices);
  geom.computeVertexNormals();
  return geom;
}

/**
 * Faldón arquitectónico limpio bajo el borde exterior del peralte (200 m) o
 * zócalo sutil alrededor de la pista (400 m) para que el óvalo luzca sólido y acabado.
 */
function buildOuterSkirtGeometry(
  dims: TrackDimensions,
  baseY = -0.35,
  segments = 240,
): THREE.BufferGeometry {
  const positions: number[] = [];
  const indices: number[] = [];

  for (let i = 0; i <= segments; i++) {
    const s = (i / segments) * dims.trackLength;
    const top = sampleTrackPoint(dims, s, dims.totalWidth);
    positions.push(top.x, top.y, top.z);
    positions.push(top.x, baseY, top.z);
  }

  for (let i = 0; i < segments; i++) {
    const a = i * 2;
    const b = i * 2 + 1;
    const c = (i + 1) * 2;
    const d = (i + 1) * 2 + 1;
    indices.push(a, c, b);
    indices.push(c, d, b);
  }

  const geom = new THREE.BufferGeometry();
  geom.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geom.setIndex(indices);
  geom.computeVertexNormals();
  return geom;
}

/**
 * Bordillo interior blanco reglamentario con volumen real (cuerda interior de calle 1).
 */
function buildInnerKerbGeometry(
  dims: TrackDimensions,
  kerbWidth = 0.14,
  kerbHeight = 0.1,
  segments = 240,
): THREE.BufferGeometry {
  const positions: number[] = [];
  const indices: number[] = [];

  for (let i = 0; i <= segments; i++) {
    const s = (i / segments) * dims.trackLength;
    const pInner = sampleTrackPoint(dims, s, -kerbWidth);
    const pOuter = sampleTrackPoint(dims, s, 0.02);

    // 4 vértices por sección transversal: base-in, top-in, top-out, base-out
    positions.push(pInner.x, pInner.y, pInner.z);
    positions.push(pInner.x, pInner.y + kerbHeight, pInner.z);
    positions.push(pOuter.x, pOuter.y + kerbHeight, pOuter.z);
    positions.push(pOuter.x, pOuter.y, pOuter.z);
  }

  for (let i = 0; i < segments; i++) {
    const base = i * 4;
    const next = (i + 1) * 4;
    // Cara interior
    indices.push(base, base + 1, next);
    indices.push(next, base + 1, next + 1);
    // Cara superior
    indices.push(base + 1, base + 2, next + 1);
    indices.push(next + 1, base + 2, next + 2);
    // Cara exterior
    indices.push(base + 2, base + 3, next + 2);
    indices.push(next + 2, base + 3, next + 3);
  }

  const geom = new THREE.BufferGeometry();
  geom.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geom.setIndex(indices);
  geom.computeVertexNormals();
  return geom;
}

function buildLaneStripeGeometry(
  dims: TrackDimensions,
  lateralOffset: number,
  stripeHalfWidth = 0.036,
  yLift = 0.026,
  segments = 240,
): THREE.BufferGeometry {
  const positions: number[] = [];
  const indices: number[] = [];

  for (let i = 0; i <= segments; i++) {
    const s = (i / segments) * dims.trackLength;
    const inner = sampleTrackPoint(
      dims,
      s,
      Math.max(0, lateralOffset - stripeHalfWidth),
    );
    const outer = sampleTrackPoint(
      dims,
      s,
      Math.min(dims.totalWidth, lateralOffset + stripeHalfWidth),
    );
    positions.push(inner.x, inner.y + yLift, inner.z);
    positions.push(outer.x, outer.y + yLift, outer.z);
  }

  for (let i = 0; i < segments; i++) {
    const a = i * 2;
    const b = i * 2 + 1;
    const c = (i + 1) * 2;
    const d = (i + 1) * 2 + 1;
    indices.push(a, b, c);
    indices.push(c, b, d);
  }

  const geom = new THREE.BufferGeometry();
  geom.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geom.setIndex(indices);
  geom.computeVertexNormals();
  return geom;
}

function buildOvalShape(
  straightLength: number,
  radius: number,
): THREE.Shape {
  const shape = new THREE.Shape();
  const halfS = straightLength / 2;
  shape.moveTo(-halfS, -radius);
  shape.lineTo(halfS, -radius);
  shape.absarc(halfS, 0, radius, -Math.PI / 2, Math.PI / 2, false);
  shape.lineTo(-halfS, radius);
  shape.absarc(-halfS, 0, radius, Math.PI / 2, (3 * Math.PI) / 2, false);
  return shape;
}

function createBarrierMesh(width = 3.96): THREE.Group {
  const group = new THREE.Group();
  const height = 0.914;
  const beamThickness = 0.127;

  const segments = 7;
  const segWidth = width / segments;
  const whiteMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.4,
  });
  const blackMat = new THREE.MeshStandardMaterial({
    color: 0x15181e,
    roughness: 0.5,
  });

  for (let i = 0; i < segments; i++) {
    const box = new THREE.Mesh(
      new THREE.BoxGeometry(segWidth, beamThickness, beamThickness),
      i % 2 === 0 ? whiteMat : blackMat,
    );
    box.position.set(
      -width / 2 + segWidth * (i + 0.5),
      height - beamThickness / 2,
      0,
    );
    box.castShadow = true;
    group.add(box);
  }

  const legMat = new THREE.MeshStandardMaterial({
    color: 0xe2e5ea,
    roughness: 0.35,
    metalness: 0.25,
  });
  const legPositions = [-width * 0.38, width * 0.38];
  for (const lx of legPositions) {
    const post = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, height - beamThickness, 0.08),
      legMat,
    );
    post.position.set(lx, (height - beamThickness) / 2, 0);
    group.add(post);

    const base = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.07, 1.15), legMat);
    base.position.set(lx, 0.035, 0);
    group.add(base);
  }

  return group;
}

/**
 * Baliza aerodinámica baja de telemetría con anillo luminoso y flecha direccional.
 */
function createTelemetryBeacon(
  coreHex: number,
  haloHex: number,
  scale = 1,
): THREE.Group {
  const group = new THREE.Group();

  // Halo luminoso exterior pegado al tartán
  const outerRing = new THREE.Mesh(
    new THREE.RingGeometry(0.68 * scale, 1.08 * scale, 32),
    new THREE.MeshBasicMaterial({
      color: haloHex,
      transparent: true,
      opacity: 0.9,
      side: THREE.DoubleSide,
    }),
  );
  outerRing.rotation.x = -Math.PI / 2;
  outerRing.position.y = 0.06;
  group.add(outerRing);

  // Disco aerodinámico bajo con ligero bisel
  const puck = new THREE.Mesh(
    new THREE.CylinderGeometry(
      0.56 * scale,
      0.72 * scale,
      0.26 * scale,
      28,
    ),
    new THREE.MeshStandardMaterial({
      color: coreHex,
      roughness: 0.25,
      metalness: 0.15,
    }),
  );
  puck.position.y = 0.16 * scale;
  puck.castShadow = true;
  group.add(puck);

  // Núcleo luminoso superior
  const cap = new THREE.Mesh(
    new THREE.CircleGeometry(0.32 * scale, 24),
    new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.92,
    }),
  );
  cap.rotation.x = -Math.PI / 2;
  cap.position.y = 0.3 * scale;
  group.add(cap);

  // Punta aerodinámica delantera indicando sentido de marcha (+Z local)
  const nose = new THREE.Mesh(
    new THREE.ConeGeometry(0.34 * scale, 0.72 * scale, 4),
    new THREE.MeshStandardMaterial({
      color: coreHex,
      roughness: 0.28,
      metalness: 0.12,
    }),
  );
  nose.rotation.x = Math.PI / 2;
  nose.rotation.z = Math.PI / 4;
  nose.position.set(0, 0.17 * scale, 0.76 * scale);
  group.add(nose);

  return group;
}

/**
 * Crea una textura 1D de degradado suave (transparente en la cola -> nítida en la baliza)
 * para las estelas dinámicas curvas de telemetría.
 */
function createTrailAlphaTexture(hexColor: string): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 4;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 128, 0);
    grad.addColorStop(0, "rgba(255,255,255,0)");
    grad.addColorStop(0.55, `${hexColor}66`);
    grad.addColorStop(1, `${hexColor}EE`);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 4);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

interface DynamicTrail {
  mesh: THREE.Mesh;
  positions: Float32Array;
  posAttr: THREE.BufferAttribute;
  texture: THREE.CanvasTexture;
}

function createDynamicTrail(hexColor: string): DynamicTrail {
  const vertexCount = (TRAIL_SEGMENTS + 1) * 2;
  const positions = new Float32Array(vertexCount * 3);
  const uvs = new Float32Array(vertexCount * 2);
  const indices: number[] = [];

  for (let i = 0; i <= TRAIL_SEGMENTS; i++) {
    const u = i / TRAIL_SEGMENTS; // 0 = cola, 1 = cabeza
    uvs[i * 4] = u;
    uvs[i * 4 + 1] = 0;
    uvs[i * 4 + 2] = u;
    uvs[i * 4 + 3] = 1;
  }

  for (let i = 0; i < TRAIL_SEGMENTS; i++) {
    const a = i * 2;
    const b = i * 2 + 1;
    const c = (i + 1) * 2;
    const d = (i + 1) * 2 + 1;
    indices.push(a, b, c);
    indices.push(c, b, d);
  }

  const geom = new THREE.BufferGeometry();
  const posAttr = new THREE.BufferAttribute(positions, 3);
  posAttr.setUsage(THREE.DynamicDrawUsage);
  geom.setAttribute("position", posAttr);
  geom.setAttribute("uv", new THREE.BufferAttribute(uvs, 2));
  geom.setIndex(indices);

  const texture = createTrailAlphaTexture(hexColor);
  const mat = new THREE.MeshBasicMaterial({
    map: texture,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
  });

  const mesh = new THREE.Mesh(geom, mat);
  mesh.frustumCulled = false;
  return { mesh, positions, posAttr, texture };
}

function updateDynamicTrail(
  trail: DynamicTrail,
  dims: TrackDimensions,
  headDistance: number,
  laneOffset: number,
  halfWidth: number,
  maxTrailMeters: number,
  hasSteeplechase: boolean,
) {
  const actualLength = Math.min(headDistance, maxTrailMeters);
  const pos = trail.positions;

  for (let i = 0; i <= TRAIL_SEGMENTS; i++) {
    const frac = i / TRAIL_SEGMENTS; // 0 = cola, 1 = cabeza
    const s = Math.max(0, headDistance - (1 - frac) * actualLength);
    // Ancho ahusado: más fino en la cola y pleno junto a la baliza
    const w = halfWidth * (0.18 + 0.82 * frac);
    const hop = hasSteeplechase ? getSteeplechaseHopHeight(s) * 0.65 : 0;

    const inner = sampleTrackPoint(dims, s, laneOffset - w);
    const outer = sampleTrackPoint(dims, s, laneOffset + w);

    const idx = i * 6;
    pos[idx] = inner.x;
    pos[idx + 1] = inner.y + 0.055 + hop;
    pos[idx + 2] = inner.z;
    pos[idx + 3] = outer.x;
    pos[idx + 4] = outer.y + 0.055 + hop;
    pos[idx + 5] = outer.z;
  }

  trail.posAttr.needsUpdate = true;
}

export function TrackViewport3D({
  config,
  surfaceHex,
  cameraPreset,
  cameraTrigger,
  derimanDistanceRef,
  userDistanceRef,
}: TrackViewport3DProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const surfaceMaterialRef = useRef<THREE.MeshStandardMaterial | null>(null);
  const initialSurfaceHexRef = useRef(surfaceHex);
  const cameraModeRef = useRef<CameraPreset>(cameraPreset);
  const transitionGoalRef = useRef<{
    pos: THREE.Vector3;
    target: THREE.Vector3;
  } | null>(null);
  const obstacleFocusRef = useRef<{
    pos: THREE.Vector3;
    target: THREE.Vector3;
  }>({
    pos: new THREE.Vector3(0, 12, 22),
    target: new THREE.Vector3(0, 0.8, 0),
  });
  const overviewFocusRef = useRef<{
    pos: THREE.Vector3;
    target: THREE.Vector3;
  }>({
    pos: new THREE.Vector3(0, 56, 70),
    target: new THREE.Vector3(0, 0, 0),
  });

  // Actualiza color de tartán en tiempo real sin reconstruir WebGL
  useEffect(() => {
    initialSurfaceHexRef.current = surfaceHex;
    if (surfaceMaterialRef.current) {
      surfaceMaterialRef.current.color.set(surfaceHex);
    }
  }, [surfaceHex]);

  // Actualiza objetivo de cámara al pulsar botones de vista
  useEffect(() => {
    cameraModeRef.current = cameraPreset;
    if (cameraPreset === "overview") {
      transitionGoalRef.current = {
        pos: overviewFocusRef.current.pos.clone(),
        target: overviewFocusRef.current.target.clone(),
      };
    } else if (cameraPreset === "obstacle") {
      transitionGoalRef.current = {
        pos: obstacleFocusRef.current.pos.clone(),
        target: obstacleFocusRef.current.target.clone(),
      };
    } else {
      transitionGoalRef.current = null;
    }
  }, [cameraPreset, cameraTrigger]);

  // Construye la escena 3D limpia estilo On / Nike cada vez que cambia el modo de prueba
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const dims = getTrackDimensions(config.trackLengthMeters);
    const scene = new THREE.Scene();

    // Entorno deportivo limpio (sin fondo gris plano ni pilares flotantes)
    const bgHex = config.isIndoor ? 0xe6e9ef : 0xeceee9;
    scene.background = new THREE.Color(bgHex);
    scene.fog = new THREE.Fog(
      bgHex,
      config.isIndoor ? 130 : 220,
      config.isIndoor ? 280 : 480,
    );

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 420;
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.2, 650);

    const overviewPos =
      config.trackLengthMeters === 200
        ? new THREE.Vector3(0, 40, 52)
        : new THREE.Vector3(0, 72, 106);
    overviewFocusRef.current = {
      pos: overviewPos.clone(),
      target: new THREE.Vector3(0, 0, 0),
    };
    camera.position.copy(overviewPos);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: "high-performance",
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.07;
    controls.maxPolarAngle = Math.PI * 0.46;
    controls.minDistance = 8;
    controls.maxDistance = config.trackLengthMeters === 200 ? 110 : 215;
    controls.target.set(0, 0, 0);
    controls.update();

    const onUserInteract = () => {
      transitionGoalRef.current = null;
      if (cameraModeRef.current === "follow") {
        cameraModeRef.current = "overview";
      }
    };
    controls.addEventListener("start", onUserInteract);

    // Iluminación editorial limpia y luminosa
    const hemi = new THREE.HemisphereLight(
      0xffffff,
      config.isIndoor ? 0x6b7485 : 0x8ea18b,
      config.isIndoor ? 1.1 : 1.2,
    );
    scene.add(hemi);

    const sun = new THREE.DirectionalLight(
      0xfffdf8,
      config.isIndoor ? 1.05 : 1.25,
    );
    sun.position.set(
      config.isIndoor ? 30 : 65,
      config.isIndoor ? 56 : 95,
      config.isIndoor ? 38 : 62,
    );
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    const shadowBound = config.trackLengthMeters === 200 ? 60 : 120;
    sun.shadow.camera.left = -shadowBound;
    sun.shadow.camera.right = shadowBound;
    sun.shadow.camera.top = shadowBound;
    sun.shadow.camera.bottom = -shadowBound;
    scene.add(sun);

    // Base arquitectónica del estadio ajustada al óvalo (sin plano gris infinito feo)
    const plinthPad = config.trackLengthMeters === 200 ? 1.8 : 2.6;
    const plinthShape = buildOvalShape(
      dims.straightLength,
      dims.innerRadius + dims.totalWidth + plinthPad,
    );
    const plinthGeo = new THREE.ExtrudeGeometry(plinthShape, {
      depth: 0.42,
      bevelEnabled: false,
      curveSegments: 64,
    });
    plinthGeo.rotateX(Math.PI / 2);
    const plinthMesh = new THREE.Mesh(
      plinthGeo,
      new THREE.MeshStandardMaterial({
        color: config.isIndoor ? 0x18202c : 0xdadcd4,
        roughness: 0.85,
      }),
    );
    plinthMesh.position.y = -0.05;
    plinthMesh.receiveShadow = true;
    scene.add(plinthMesh);

    // Interior del óvalo: azul pizarra oscuro elegante (#18202C) en 200 m / césped desaturado limpio (#5C7A5B) en 400 m
    const infieldGeo = new THREE.ShapeGeometry(
      buildOvalShape(dims.straightLength, dims.innerRadius - 0.14),
      64,
    );
    infieldGeo.rotateX(-Math.PI / 2);
    const infieldMesh = new THREE.Mesh(
      infieldGeo,
      new THREE.MeshStandardMaterial({
        color: config.isIndoor ? 0x18202c : 0x5c7a5b,
        roughness: 0.88,
      }),
    );
    infieldMesh.position.y = -0.01;
    infieldMesh.receiveShadow = true;
    scene.add(infieldMesh);

    // Faldón de soporte bajo el borde exterior del peralte (da solidez de velódromo real al 200 m)
    const skirtGeo = buildOuterSkirtGeometry(dims, -0.06);
    const skirtMesh = new THREE.Mesh(
      skirtGeo,
      new THREE.MeshStandardMaterial({
        color: config.isIndoor ? 0x18202c : 0xc6c9c0,
        roughness: 0.78,
        side: THREE.DoubleSide,
      }),
    );
    scene.add(skirtMesh);

    // Malla principal de pista (con peralte real en curvas si es 200 m cubierta)
    const trackGeo = buildBankedTrackGeometry(dims);
    const trackMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(initialSurfaceHexRef.current),
      roughness: 0.68,
      metalness: 0.04,
      side: THREE.DoubleSide,
    });
    surfaceMaterialRef.current = trackMat;
    const trackMesh = new THREE.Mesh(trackGeo, trackMat);
    trackMesh.receiveShadow = true;
    scene.add(trackMesh);

    // Bordillo interior blanco nítido con relieve
    const kerbGeo = buildInnerKerbGeometry(dims);
    const kerbMesh = new THREE.Mesh(
      kerbGeo,
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        roughness: 0.4,
      }),
    );
    scene.add(kerbMesh);

    // Líneas blancas nítidas de calles
    const lineMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      side: THREE.DoubleSide,
    });
    for (let lane = 1; lane <= dims.lanes; lane++) {
      const offset = lane * dims.laneWidth;
      const stripeGeo = buildLaneStripeGeometry(
        dims,
        offset,
        lane === dims.lanes ? 0.055 : 0.032,
      );
      scene.add(new THREE.Mesh(stripeGeo, lineMat));
    }

    // Línea de meta blanca nítida + acento amarillo marcador en la recta principal
    const finishWhite = new THREE.Mesh(
      new THREE.PlaneGeometry(0.28, dims.totalWidth),
      new THREE.MeshBasicMaterial({
        color: 0xffffff,
        side: THREE.DoubleSide,
      }),
    );
    finishWhite.rotation.x = -Math.PI / 2;
    finishWhite.position.set(0, 0.034, dims.innerRadius + dims.totalWidth / 2);
    scene.add(finishWhite);

    const finishYellow = new THREE.Mesh(
      new THREE.PlaneGeometry(0.09, dims.totalWidth),
      new THREE.MeshBasicMaterial({
        color: 0xf5c518,
        side: THREE.DoubleSide,
      }),
    );
    finishYellow.rotation.x = -Math.PI / 2;
    finishYellow.position.set(0, 0.04, dims.innerRadius + dims.totalWidth / 2);
    scene.add(finishYellow);

    // Obstáculos y ría interior para 3000 m Obstáculos
    if (config.hasSteeplechase) {
      for (const sPos of STEEPLECHASE_DRY_BARRIER_DISTANCES) {
        const pt = sampleTrackPoint(dims, sPos, dims.laneWidth * 1.6);
        const barrier = createBarrierMesh(3.96);
        barrier.position.set(pt.x, pt.y, pt.z);
        barrier.rotation.y = Math.atan2(pt.tx, pt.tz);
        scene.add(barrier);
      }

      const waterPt = sampleTrackPoint(
        dims,
        STEEPLECHASE_WATER_JUMP_DISTANCE,
        -2.5,
      );
      const waterGroup = new THREE.Group();
      waterGroup.position.set(waterPt.x, 0, waterPt.z);
      waterGroup.rotation.y = Math.atan2(waterPt.tx, waterPt.tz);

      const waterBarrier = createBarrierMesh(3.66);
      waterBarrier.position.set(0, 0, -1.85);
      waterGroup.add(waterBarrier);

      const pitBorder = new THREE.Mesh(
        new THREE.BoxGeometry(4.12, 0.14, 4.12),
        new THREE.MeshStandardMaterial({ color: 0xf4f5f2, roughness: 0.75 }),
      );
      pitBorder.position.set(0, 0.04, 0.15);
      waterGroup.add(pitBorder);

      const waterMesh = new THREE.Mesh(
        new THREE.BoxGeometry(3.66, 0.16, 3.66),
        new THREE.MeshStandardMaterial({
          color: 0x29a8df,
          roughness: 0.12,
          metalness: 0.12,
          transparent: true,
          opacity: 0.88,
        }),
      );
      waterMesh.position.set(0, 0.065, 0.15);
      waterGroup.add(waterMesh);

      scene.add(waterGroup);

      const targetVec = new THREE.Vector3(waterPt.x, 0.8, waterPt.z);
      const camPosVec = new THREE.Vector3(
        waterPt.x + waterPt.nx * 12 + waterPt.tx * 7.5,
        5.8,
        waterPt.z + waterPt.nz * 12 + waterPt.tz * 7.5,
      );
      obstacleFocusRef.current = { pos: camPosVec, target: targetVec };
    }

    // Balizas de telemetría aerodinámicas + estelas dinámicas curvas
    const markerScale = config.trackLengthMeters === 200 ? 0.92 : 1.2;
    const derimanBeacon = createTelemetryBeacon(0xf5c518, 0x1e5eff, markerScale);
    const userBeacon = createTelemetryBeacon(0xff5a36, 0xffffff, markerScale);
    scene.add(derimanBeacon);
    scene.add(userBeacon);

    const derimanTrail = createDynamicTrail("#F5C518");
    const userTrail = createDynamicTrail("#FF5A36");
    scene.add(derimanTrail.mesh);
    scene.add(userTrail.mesh);

    const trailMaxLen = config.trackLengthMeters === 200 ? 24 : 44;
    const trailHalfW = config.trackLengthMeters === 200 ? 0.34 : 0.44;

    const resizeObserver = new ResizeObserver(() => {
      if (!container) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (w > 0 && h > 0) {
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      }
    });
    resizeObserver.observe(container);

    let rafId = 0;
    const desiredCamPos = new THREE.Vector3();
    const desiredTarget = new THREE.Vector3();
    const basisMatrix = new THREE.Matrix4();
    const rightVec = new THREE.Vector3();
    const upVec = new THREE.Vector3();
    const fwdVec = new THREE.Vector3();

    const orientBeacon = (
      beacon: THREE.Group,
      pt: ReturnType<typeof sampleTrackPoint>,
      hop: number,
    ) => {
      beacon.position.set(pt.x, pt.y + hop, pt.z);
      // Orientación alineada con la tangente (+Z local) y normal del peralte (+Y local)
      fwdVec.set(pt.tx, 0, pt.tz).normalize();
      const cosB = Math.cos(pt.bankAngle);
      const sinB = Math.sin(pt.bankAngle);
      // Normal de la superficie inclinada hacia dentro de la curva
      upVec.set(-pt.nx * sinB, cosB, -pt.nz * sinB).normalize();
      rightVec.crossVectors(upVec, fwdVec).normalize();
      basisMatrix.makeBasis(rightVec, upVec, fwdVec);
      beacon.quaternion.setFromRotationMatrix(basisMatrix);
    };

    const animate = () => {
      rafId = requestAnimationFrame(animate);

      const dDist = derimanDistanceRef.current;
      const uDist = userDistanceRef.current;

      const dLaneOffset = dims.laneWidth * 0.5;
      const uLaneOffset = dims.laneWidth * 1.5;

      const dPt = sampleTrackPoint(dims, dDist, dLaneOffset);
      const uPt = sampleTrackPoint(dims, uDist, uLaneOffset);

      const dHop = config.hasSteeplechase
        ? getSteeplechaseHopHeight(dDist)
        : 0;
      const uHop = config.hasSteeplechase ? getSteeplechaseHopHeight(uDist) : 0;

      orientBeacon(derimanBeacon, dPt, dHop);
      orientBeacon(userBeacon, uPt, uHop);

      updateDynamicTrail(
        derimanTrail,
        dims,
        dDist,
        dLaneOffset,
        trailHalfW,
        trailMaxLen,
        config.hasSteeplechase,
      );
      updateDynamicTrail(
        userTrail,
        dims,
        uDist,
        uLaneOffset,
        trailHalfW,
        trailMaxLen,
        config.hasSteeplechase,
      );

      if (cameraModeRef.current === "follow") {
        const followBack = config.trackLengthMeters === 200 ? 15 : 22;
        const followUp = config.trackLengthMeters === 200 ? 9 : 13;
        desiredCamPos.set(
          dPt.x - dPt.tx * followBack + dPt.nx * 7,
          dPt.y + followUp,
          dPt.z - dPt.tz * followBack + dPt.nz * 7,
        );
        desiredTarget.set(dPt.x, dPt.y + 0.8, dPt.z);
        camera.position.lerp(desiredCamPos, 0.06);
        controls.target.lerp(desiredTarget, 0.08);
      } else if (transitionGoalRef.current) {
        camera.position.lerp(transitionGoalRef.current.pos, 0.08);
        controls.target.lerp(transitionGoalRef.current.target, 0.08);
        if (
          camera.position.distanceTo(transitionGoalRef.current.pos) < 0.25 &&
          controls.target.distanceTo(transitionGoalRef.current.target) < 0.25
        ) {
          transitionGoalRef.current = null;
        }
      }

      controls.update();
      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      controls.removeEventListener("start", onUserInteract);
      controls.dispose();
      surfaceMaterialRef.current = null;
      derimanTrail.texture.dispose();
      userTrail.texture.dispose();

      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose();
          if (Array.isArray(obj.material)) {
            obj.material.forEach((m) => m.dispose());
          } else {
            obj.material.dispose();
          }
        }
      });
      renderer.dispose();
      if (renderer.domElement.parentElement === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [config, derimanDistanceRef, userDistanceRef]);

  return (
    <div
      ref={containerRef}
      className="w-full h-[350px] sm:h-[450px] touch-none select-none cursor-grab active:cursor-grabbing"
      aria-label={`Pista 3D interactiva de ${config.trackLengthMeters} metros`}
    />
  );
}
