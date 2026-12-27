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

function buildBankedTrackGeometry(
  dims: TrackDimensions,
  segments = 220,
  widthSegs = 6,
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

function buildLaneStripeGeometry(
  dims: TrackDimensions,
  lateralOffset: number,
  stripeHalfWidth = 0.035,
  yLift = 0.025,
  segments = 220,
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

function buildInfieldShape(dims: TrackDimensions): THREE.Shape {
  const shape = new THREE.Shape();
  const halfS = dims.straightLength / 2;
  const r = dims.innerRadius - 0.12;
  shape.moveTo(-halfS, -r);
  shape.lineTo(halfS, -r);
  shape.absarc(halfS, 0, r, -Math.PI / 2, Math.PI / 2, false);
  shape.lineTo(-halfS, r);
  shape.absarc(-halfS, 0, r, Math.PI / 2, (3 * Math.PI) / 2, false);
  return shape;
}

function createBarrierMesh(width = 3.96): THREE.Group {
  const group = new THREE.Group();
  const height = 0.914;
  const beamThickness = 0.127;

  // Viga superior rígida a rayas blancas y negras
  const segments = 7;
  const segWidth = width / segments;
  const whiteMat = new THREE.MeshStandardMaterial({
    color: 0xfafaf8,
    roughness: 0.45,
  });
  const blackMat = new THREE.MeshStandardMaterial({
    color: 0x15181e,
    roughness: 0.55,
  });

  for (let i = 0; i < segments; i++) {
    const box = new THREE.Mesh(
      new THREE.BoxGeometry(segWidth, beamThickness, beamThickness),
      i % 2 === 0 ? whiteMat : blackMat,
    );
    box.position.set(-width / 2 + segWidth * (i + 0.5), height - beamThickness / 2, 0);
    box.castShadow = true;
    group.add(box);
  }

  // Patas rígidas en L de acero
  const legMat = new THREE.MeshStandardMaterial({
    color: 0xd8dce3,
    roughness: 0.35,
    metalness: 0.3,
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

function createRunnerMarker(
  primaryColor: number,
  ringColor: number,
): THREE.Group {
  const group = new THREE.Group();

  // Anillo de posición pegado a la pista
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(0.55, 0.95, 28),
    new THREE.MeshBasicMaterial({
      color: ringColor,
      side: THREE.DoubleSide,
    }),
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.08;
  group.add(ring);

  // Silueta atlética minimalista (cápsula + cabeza)
  const bodyMat = new THREE.MeshStandardMaterial({
    color: primaryColor,
    roughness: 0.3,
    metalness: 0.1,
  });
  const torso = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.42, 1.05, 8, 16),
    bodyMat,
  );
  torso.position.y = 1.05;
  torso.castShadow = true;
  group.add(torso);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.36, 16, 16), bodyMat);
  head.position.y = 2.25;
  head.castShadow = true;
  group.add(head);

  return group;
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

  // Actualiza color de superficie en tiempo real sin reconstruir WebGL
  useEffect(() => {
    initialSurfaceHexRef.current = surfaceHex;
    if (surfaceMaterialRef.current) {
      surfaceMaterialRef.current.color.set(surfaceHex);
    }
  }, [surfaceHex]);

  // Actualiza objetivo de cámara cuando el usuario pulsa botones de vista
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

  // Construye la escena 3D paramétrica cada vez que cambia el modo de prueba (200 m / 400 m / obstáculos)
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const dims = getTrackDimensions(config.trackLengthMeters);
    const scene = new THREE.Scene();

    // Ambiente diferenciado: pabellón cubierto sobrio vs estadio luminoso al aire libre
    scene.background = new THREE.Color(config.isIndoor ? 0xe9ebf0 : 0xdce8f4);
    scene.fog = new THREE.Fog(
      config.isIndoor ? 0xe9ebf0 : 0xdce8f4,
      config.isIndoor ? 110 : 190,
      config.isIndoor ? 230 : 420,
    );

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 420;
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.2, 600);

    const overviewPos =
      config.trackLengthMeters === 200
        ? new THREE.Vector3(0, 42, 54)
        : new THREE.Vector3(0, 74, 108);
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
    controls.maxPolarAngle = Math.PI * 0.47;
    controls.minDistance = 8;
    controls.maxDistance = config.trackLengthMeters === 200 ? 115 : 220;
    controls.target.set(0, 0, 0);
    controls.update();

    const onUserInteract = () => {
      transitionGoalRef.current = null;
      if (cameraModeRef.current === "follow") {
        cameraModeRef.current = "overview";
      }
    };
    controls.addEventListener("start", onUserInteract);

    // Iluminación
    const hemi = new THREE.HemisphereLight(
      config.isIndoor ? 0xf5f7fb : 0xf4f9ff,
      config.isIndoor ? 0xc8ccd4 : 0x6f8b67,
      config.isIndoor ? 1.05 : 1.15,
    );
    scene.add(hemi);

    const sun = new THREE.DirectionalLight(
      config.isIndoor ? 0xffffff : 0xfffaf0,
      config.isIndoor ? 0.9 : 1.25,
    );
    sun.position.set(
      config.isIndoor ? 28 : 65,
      config.isIndoor ? 52 : 95,
      config.isIndoor ? 34 : 58,
    );
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    const shadowBound = config.trackLengthMeters === 200 ? 60 : 120;
    sun.shadow.camera.left = -shadowBound;
    sun.shadow.camera.right = shadowBound;
    sun.shadow.camera.top = shadowBound;
    sun.shadow.camera.bottom = -shadowBound;
    scene.add(sun);

    // Suelo exterior base
    const groundSize = config.trackLengthMeters === 200 ? 280 : 520;
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(groundSize, groundSize),
      new THREE.MeshStandardMaterial({
        color: config.isIndoor ? 0xdcdde2 : 0xcbd5c6,
        roughness: 0.95,
      }),
    );
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.08;
    ground.receiveShadow = true;
    scene.add(ground);

    // Interior del óvalo (pabellón gris claro en 200 m / césped estadio en 400 m)
    const infieldGeo = new THREE.ShapeGeometry(buildInfieldShape(dims), 48);
    infieldGeo.rotateX(-Math.PI / 2);
    const infieldMesh = new THREE.Mesh(
      infieldGeo,
      new THREE.MeshStandardMaterial({
        color: config.isIndoor ? 0xd0d4dc : 0x5c8f57,
        roughness: 0.9,
      }),
    );
    infieldMesh.position.y = -0.02;
    infieldMesh.receiveShadow = true;
    scene.add(infieldMesh);

    // Malla principal de pista (con peralte real en curvas si es 200 m cubierta)
    const trackGeo = buildBankedTrackGeometry(dims);
    const trackMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(initialSurfaceHexRef.current),
      roughness: 0.72,
      metalness: 0.04,
      side: THREE.DoubleSide,
    });
    surfaceMaterialRef.current = trackMat;
    const trackMesh = new THREE.Mesh(trackGeo, trackMat);
    trackMesh.receiveShadow = true;
    scene.add(trackMesh);

    // Líneas blancas nítidas de calles
    const lineMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      side: THREE.DoubleSide,
    });
    for (let lane = 0; lane <= dims.lanes; lane++) {
      const offset = lane * dims.laneWidth;
      const stripeGeo = buildLaneStripeGeometry(
        dims,
        offset,
        lane === 0 || lane === dims.lanes ? 0.055 : 0.032,
      );
      scene.add(new THREE.Mesh(stripeGeo, lineMat));
    }

    // Línea de meta en s = 0 (recta principal)
    const finishLine = new THREE.Mesh(
      new THREE.PlaneGeometry(0.18, dims.totalWidth),
      new THREE.MeshBasicMaterial({
        color: 0xf5c518,
        side: THREE.DoubleSide,
      }),
    );
    finishLine.rotation.x = -Math.PI / 2;
    finishLine.position.set(0, 0.035, dims.innerRadius + dims.totalWidth / 2);
    scene.add(finishLine);

    // Arquitectura sobria de entorno: arcos ligeros de pabellón (200 m) o murete de estadio (400 m)
    if (config.isIndoor) {
      const hallMat = new THREE.MeshStandardMaterial({
        color: 0xc5cbd6,
        roughness: 0.8,
      });
      const ribOffsets = [-28, -14, 0, 14, 28];
      for (const rx of ribOffsets) {
        const pillarL = new THREE.Mesh(
          new THREE.BoxGeometry(0.8, 14, 0.8),
          hallMat,
        );
        pillarL.position.set(rx, 7, -(dims.innerRadius + dims.totalWidth + 6));
        scene.add(pillarL);

        const pillarR = new THREE.Mesh(
          new THREE.BoxGeometry(0.8, 14, 0.8),
          hallMat,
        );
        pillarR.position.set(rx, 7, dims.innerRadius + dims.totalWidth + 6);
        scene.add(pillarR);
      }
    }

    // Obstáculos y ría interior para 3000 m Obstáculos
    if (config.hasSteeplechase) {
      for (const sPos of STEEPLECHASE_DRY_BARRIER_DISTANCES) {
        const pt = sampleTrackPoint(dims, sPos, dims.laneWidth * 1.6);
        const barrier = createBarrierMesh(3.96);
        barrier.position.set(pt.x, pt.y, pt.z);
        barrier.rotation.y = Math.atan2(pt.tx, pt.tz);
        scene.add(barrier);
      }

      // Ría interior en la curva
      const waterPt = sampleTrackPoint(
        dims,
        STEEPLECHASE_WATER_JUMP_DISTANCE,
        -2.4,
      );
      const waterGroup = new THREE.Group();
      waterGroup.position.set(waterPt.x, 0, waterPt.z);
      waterGroup.rotation.y = Math.atan2(waterPt.tx, waterPt.tz);

      // Valla fija delante de la ría
      const waterBarrier = createBarrierMesh(3.66);
      waterBarrier.position.set(0, 0, -1.85);
      waterGroup.add(waterBarrier);

      // Marco de hormigón del foso (3,66 m x 3,66 m)
      const pitBorder = new THREE.Mesh(
        new THREE.BoxGeometry(4.06, 0.14, 4.06),
        new THREE.MeshStandardMaterial({ color: 0xe2e4e8, roughness: 0.8 }),
      );
      pitBorder.position.set(0, 0.04, 0.15);
      waterGroup.add(pitBorder);

      // Agua azul translúcida
      const waterMesh = new THREE.Mesh(
        new THREE.BoxGeometry(3.66, 0.16, 3.66),
        new THREE.MeshStandardMaterial({
          color: 0x38bdf8,
          roughness: 0.15,
          metalness: 0.1,
          transparent: true,
          opacity: 0.85,
        }),
      );
      waterMesh.position.set(0, 0.06, 0.15);
      waterGroup.add(waterMesh);

      scene.add(waterGroup);

      // Guarda objetivo de cámara enfocado a la valla y ría
      const targetVec = new THREE.Vector3(waterPt.x, 0.9, waterPt.z);
      const camPosVec = new THREE.Vector3(
        waterPt.x + waterPt.nx * 13 + waterPt.tx * 7,
        6.2,
        waterPt.z + waterPt.nz * 13 + waterPt.tz * 7,
      );
      obstacleFocusRef.current = { pos: camPosVec, target: targetVec };
    }

    // Marcadores 3D de Deriman (calle 1: amarillo + azul Anoeta) y visitante (calle 2: coral + blanco)
    const derimanMarker = createRunnerMarker(0xf5c518, 0x1e5eff);
    const userMarker = createRunnerMarker(0xff5a36, 0xffffff);
    scene.add(derimanMarker);
    scene.add(userMarker);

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

    const animate = () => {
      rafId = requestAnimationFrame(animate);

      const dDist = derimanDistanceRef.current;
      const uDist = userDistanceRef.current;

      const dPt = sampleTrackPoint(dims, dDist, dims.laneWidth * 0.5);
      const uPt = sampleTrackPoint(dims, uDist, dims.laneWidth * 1.5);

      const dHop = config.hasSteeplechase
        ? getSteeplechaseHopHeight(dDist)
        : 0;
      const uHop = config.hasSteeplechase ? getSteeplechaseHopHeight(uDist) : 0;

      derimanMarker.position.set(dPt.x, dPt.y + dHop, dPt.z);
      derimanMarker.rotation.y = Math.atan2(dPt.tx, dPt.tz);

      userMarker.position.set(uPt.x, uPt.y + uHop, uPt.z);
      userMarker.rotation.y = Math.atan2(uPt.tx, uPt.tz);

      if (cameraModeRef.current === "follow") {
        const followBack = config.trackLengthMeters === 200 ? 15 : 22;
        const followUp = config.trackLengthMeters === 200 ? 9.5 : 13;
        desiredCamPos.set(
          dPt.x - dPt.tx * followBack + dPt.nx * 7,
          dPt.y + followUp,
          dPt.z - dPt.tz * followBack + dPt.nz * 7,
        );
        desiredTarget.set(dPt.x, dPt.y + 1.2, dPt.z);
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
      className="w-full h-[360px] sm:h-[460px] touch-none select-none cursor-grab active:cursor-grabbing"
      aria-label={`Pista 3D interactiva de ${config.trackLengthMeters} metros`}
    />
  );
}
