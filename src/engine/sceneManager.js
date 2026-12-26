/* ==========================================================================
   6-Act Real-Time 3D Thermal-to-Neural Digital Twin (Three.js + GLSL)
   Procedural Geometry + Synthetic Studio EnvMap + Restrained Bloom
   ========================================================================== */

import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import {
  STEAM_VERT,
  STEAM_FRAG,
  THERMAL_VERT,
  THERMAL_FRAG,
  PRED_VERT,
  PRED_FRAG,
  GALAXY_VERT,
  GALAXY_FRAG,
  LAKE_VERT,
  LAKE_FRAG,
  CONDUIT_VERT,
  CONDUIT_FRAG,
  FILAMENT_VERT,
  FILAMENT_FRAG,
} from './shaders.js';

function createHexCircuitTexture(accentHex) {
  const size = 256;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#0e131b';
  ctx.fillRect(0, 0, size, size);

  // Etched radial micro-circuitry
  ctx.save();
  ctx.translate(size / 2, size / 2);
  ctx.strokeStyle = accentHex;
  ctx.globalAlpha = 0.28;
  ctx.lineWidth = 1.2;
  for (let r = 24; r < 118; r += 20) {
    ctx.beginPath();
    for (let s = 0; s <= 6; s++) {
      const a = (s / 6) * Math.PI * 2;
      const x = Math.cos(a) * r;
      const y = Math.sin(a) * r;
      if (s === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  ctx.globalAlpha = 0.42;
  for (let k = 0; k < 12; k++) {
    const a = (k / 12) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * 26, Math.sin(a) * 26);
    ctx.lineTo(Math.cos(a) * 112, Math.sin(a) * 112);
    ctx.stroke();
    ctx.fillStyle = accentHex;
    ctx.beginPath();
    ctx.arc(Math.cos(a) * (48 + (k % 3) * 22), Math.sin(a) * (48 + (k % 3) * 22), 2.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  return new THREE.CanvasTexture(c);
}

function smoothstep(edge0, edge1, x) {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

/* Band weight: 0 outside [a, d], ramps up [a, b], holds [b, c], ramps down [c, d] */
function band(p, a, b, c, d) {
  return smoothstep(a, b, p) * (1 - smoothstep(c, d, p));
}

function createBrushedMetalTextures() {
  const size = 256;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, size, size);
  for (let y = 0; y < size; y++) {
    const shade = 110 + Math.floor((Math.random() - 0.5) * 46);
    ctx.fillStyle = `rgb(${shade},${shade},${shade})`;
    ctx.fillRect(0, y, size, 1);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  return tex;
}

/* Synthetic studio softbox environment texture for crisp metallic reflections */
function createStudioEnvMap(renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color('#090b10');

  const panelGeo = new THREE.PlaneGeometry(10, 6);
  const warmMat = new THREE.MeshBasicMaterial({ color: new THREE.Color('#f7b16a').multiplyScalar(1.8), side: THREE.DoubleSide });
  const warmPanel = new THREE.Mesh(panelGeo, warmMat);
  warmPanel.position.set(7, 5, 6);
  warmPanel.lookAt(0, 0, 0);
  envScene.add(warmPanel);

  const coolMat = new THREE.MeshBasicMaterial({ color: new THREE.Color('#8cb7ff').multiplyScalar(1.6), side: THREE.DoubleSide });
  const coolPanel = new THREE.Mesh(panelGeo, coolMat);
  coolPanel.position.set(-8, 3, -5);
  coolPanel.lookAt(0, 0, 0);
  envScene.add(coolPanel);

  const topMat = new THREE.MeshBasicMaterial({ color: new THREE.Color('#ebe7df').multiplyScalar(1.2), side: THREE.DoubleSide });
  const topPanel = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), topMat);
  topPanel.position.set(0, 9, 0);
  topPanel.rotation.x = Math.PI / 2;
  envScene.add(topPanel);

  const rt = pmrem.fromScene(envScene, 0.04);
  pmrem.dispose();
  return rt.texture;
}

/* Sculpted airfoil-like turbine blade geometry */
function createBladeGeometry(length, chord, thickness) {
  const shape = new THREE.Shape();
  shape.moveTo(-chord * 0.5, 0);
  shape.quadraticCurveTo(-chord * 0.1, thickness * 1.15, chord * 0.5, thickness * 0.12);
  shape.quadraticCurveTo(0, -thickness * 0.25, -chord * 0.5, -thickness * 0.2);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: length,
    bevelEnabled: true,
    bevelThickness: 0.015,
    bevelSize: 0.012,
    bevelSegments: 2,
    steps: 6,
  });

  // Apply realistic helical twist along blade length
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const t = z / Math.max(0.001, length);
    const twist = t * 0.42;
    const taper = 1 - t * 0.24;
    const nx = (x * Math.cos(twist) - y * Math.sin(twist)) * taper;
    const ny = (x * Math.sin(twist) + y * Math.cos(twist)) * taper;
    pos.setXYZ(i, nx, ny, z);
  }
  geo.computeVertexNormals();
  return geo;
}

export class SceneManager {
  constructor(canvas, pinsContainer) {
    this.canvas = canvas;
    this.pinsContainer = pinsContainer;
    this.reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.isMobile = window.innerWidth < 900;

    this.progress = 0;
    this.targetProgress = 0;
    this.mouse = new THREE.Vector2(0, 0);
    this.targetMouse = new THREE.Vector2(0, 0);
    this.thermalOrbit = new THREE.Vector2(0, 0);
    this.isDragging = false;
    this.lastDrag = new THREE.Vector2(0, 0);

    // Thermal simulation state (normalized uniforms)
    this.simState = {
      load: 0.64,   // 82%
      afr: 0.433,   // 1.18
      risk: 0.22,
    };

    // Active RAG galaxy cluster highlight (-1 = idle)
    this.ragClusterTarget = -1;
    this.ragClusterCurrent = -1;
    this.ragPulseProgress = 1;
    this.ragTargets = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];

    this.clock = new THREE.Clock();
    this.disposed = false;
    this.pinElements = {};

    this.initRenderer();
    this.buildLights();
    this.buildTurbineAssembly();
    this.buildFaultParticles();
    this.buildLakehouseAssembly();
    this.buildThermalField();
    this.buildVectorGalaxy();
    this.buildAmbientStars();
    this.buildPins();
    this.bindEvents();
    this.resize();
    this.animate();
  }

  initRenderer() {
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: !this.isMobile,
      alpha: false,
      powerPreference: 'high-performance',
    });
    const dprCap = this.isMobile ? 1.25 : 1.75;
    this.pixelRatio = Math.min(window.devicePixelRatio || 1, dprCap);
    this.renderer.setPixelRatio(this.pixelRatio);
    this.renderer.setClearColor('#07080a', 1);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;

    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.FogExp2('#07080a', 0.042);
    this.scene.environment = createStudioEnvMap(this.renderer);

    this.camera = new THREE.PerspectiveCamera(42, window.innerWidth / Math.max(1, window.innerHeight), 0.1, 80);
    this.camera.position.set(2.4, 1.35, 8.2);

    // Subtle selective post-processing bloom (restrained so Clinker peaks never wash out)
    this.composer = new EffectComposer(this.renderer);
    this.composer.addPass(new RenderPass(this.scene, this.camera));
    this.bloomPass = new UnrealBloomPass(
      new THREE.Vector2(window.innerWidth, window.innerHeight),
      this.isMobile ? 0.22 : 0.28,
      0.45,
      0.82
    );
    this.composer.addPass(this.bloomPass);
    this.composer.addPass(new OutputPass());
  }

  buildLights() {
    this.scene.add(new THREE.HemisphereLight('#94b0dd', '#1b120d', 0.48));

    const key = new THREE.DirectionalLight('#f4a456', 2.8);
    key.position.set(6, 5, 7);
    this.scene.add(key);

    const rim = new THREE.DirectionalLight('#7ba6f7', 1.75);
    rim.position.set(-7, 2.5, -5);
    this.scene.add(rim);

    this.copperLight = new THREE.PointLight('#e88a3c', 1.9, 22);
    this.copperLight.position.set(2.8, -1.6, 3.2);
    this.scene.add(this.copperLight);

    this.emeraldLight = new THREE.PointLight('#34d399', 1.3, 20);
    this.emeraldLight.position.set(-3.2, 2.2, 2.5);
    this.scene.add(this.emeraldLight);
  }

  /* ------------------------------------------------------------------------
     ACT I & II — Sculpted Procedural Steam Turbine + Exploded CAD Assembly
     ------------------------------------------------------------------------ */
  buildTurbineAssembly() {
    this.turbineRoot = new THREE.Group();
    this.scene.add(this.turbineRoot);

    const bump = createBrushedMetalTextures();
    this.metalMat = new THREE.MeshStandardMaterial({
      color: '#cfd3da',
      metalness: 0.92,
      roughness: 0.26,
      bumpMap: bump,
      bumpScale: 0.015,
      transparent: true,
      opacity: 1,
    });

    this.darkSteelMat = new THREE.MeshStandardMaterial({
      color: '#252932',
      metalness: 0.85,
      roughness: 0.42,
      bumpMap: bump,
      bumpScale: 0.02,
      transparent: true,
      opacity: 1,
    });

    this.copperTrimMat = new THREE.MeshStandardMaterial({
      color: '#e88a3c',
      emissive: '#e88a3c',
      emissiveIntensity: 0.55,
      metalness: 0.82,
      roughness: 0.22,
      transparent: true,
      opacity: 1,
    });

    // Central machined shaft (LatheGeometry)
    const shaftPts = [
      new THREE.Vector2(0.01, -2.55),
      new THREE.Vector2(0.28, -2.5),
      new THREE.Vector2(0.28, -2.05),
      new THREE.Vector2(0.42, -1.95),
      new THREE.Vector2(0.42, -1.55),
      new THREE.Vector2(0.56, -1.4),
      new THREE.Vector2(0.56, 1.4),
      new THREE.Vector2(0.42, 1.55),
      new THREE.Vector2(0.42, 1.95),
      new THREE.Vector2(0.28, 2.05),
      new THREE.Vector2(0.28, 2.5),
      new THREE.Vector2(0.01, 2.55),
    ];
    const shaftGeo = new THREE.LatheGeometry(shaftPts, 36);
    shaftGeo.rotateX(Math.PI / 2);
    this.shaft = new THREE.Mesh(shaftGeo, this.darkSteelMat);
    this.turbineRoot.add(this.shaft);

    // 3 Axial Blade Stages (real airfoil-twisted blades!)
    this.stages = [];
    const stageConfigs = [
      { z: -0.95, count: 18, hubR: 0.72, bladeLen: 0.86, chord: 0.34, thick: 0.085 },
      { z: 0.0, count: 22, hubR: 0.64, bladeLen: 1.18, chord: 0.38, thick: 0.095 },
      { z: 0.95, count: 26, hubR: 0.56, bladeLen: 1.46, chord: 0.42, thick: 0.1 },
    ];

    stageConfigs.forEach((cfg, sIdx) => {
      const group = new THREE.Group();
      group.position.z = cfg.z;

      const hub = new THREE.Mesh(
        new THREE.CylinderGeometry(cfg.hubR, cfg.hubR, 0.34, 40),
        this.darkSteelMat
      );
      hub.rotation.x = Math.PI / 2;
      group.add(hub);

      // Glowing copper locking collar
      const collar = new THREE.Mesh(
        new THREE.TorusGeometry(cfg.hubR + 0.03, 0.025, 12, 48),
        this.copperTrimMat
      );
      collar.position.z = 0.17;
      group.add(collar);

      // Shroud tip ring
      const shroud = new THREE.Mesh(
        new THREE.TorusGeometry(cfg.hubR + cfg.bladeLen - 0.02, 0.028, 10, 64),
        sIdx === 1 ? this.copperTrimMat : this.metalMat
      );
      group.add(shroud);

      const bladeGeo = createBladeGeometry(cfg.bladeLen, cfg.chord, cfg.thick);
      const bladeInst = new THREE.InstancedMesh(bladeGeo, this.metalMat, cfg.count);
      const dummy = new THREE.Object3D();
      for (let i = 0; i < cfg.count; i++) {
        const ang = (i / cfg.count) * Math.PI * 2;
        dummy.position.set(Math.cos(ang) * (cfg.hubR - 0.04), Math.sin(ang) * (cfg.hubR - 0.04), 0);
        dummy.rotation.set(0, Math.PI / 2, ang);
        dummy.rotateX(Math.PI / 2);
        // Align blade axis radially outward cleanly
        const q = new THREE.Quaternion().setFromUnitVectors(
          new THREE.Vector3(0, 0, 1),
          new THREE.Vector3(Math.cos(ang), Math.sin(ang), 0)
        );
        const pitch = new THREE.Quaternion().setFromAxisAngle(
          new THREE.Vector3(Math.cos(ang), Math.sin(ang), 0),
          0.35 * (sIdx % 2 === 0 ? 1 : -1)
        );
        dummy.quaternion.copy(pitch.multiply(q));
        dummy.updateMatrix();
        bladeInst.setMatrixAt(i, dummy.matrix);
      }
      bladeInst.instanceMatrix.needsUpdate = true;
      group.add(bladeInst);

      this.stages.push({ group, baseZ: cfg.z, explodeDir: sIdx - 1 });
      this.turbineRoot.add(group);
    });

    // Cutaway Stator Casing Halves (slide apart during Act II Exploded CAD)
    this.casingTop = new THREE.Group();
    this.casingBottom = new THREE.Group();
    const shellGeoTop = new THREE.CylinderGeometry(2.38, 2.15, 3.05, 48, 1, true, 0, Math.PI * 0.92);
    shellGeoTop.rotateZ(Math.PI / 2);
    shellGeoTop.rotateY(Math.PI / 2);
    this.casingMat = new THREE.MeshStandardMaterial({
      color: '#181c24',
      metalness: 0.82,
      roughness: 0.45,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.34,
    });
    this.casingTop.add(new THREE.Mesh(shellGeoTop, this.casingMat));

    const shellGeoBot = shellGeoTop.clone();
    shellGeoBot.rotateZ(Math.PI);
    this.casingBottom.add(new THREE.Mesh(shellGeoBot, this.casingMat));

    // Flange bolt ring accent
    this.cadRingMat = new THREE.LineBasicMaterial({
      color: '#e88a3c',
      transparent: true,
      opacity: 0,
    });
    this.cadRings = [];
    for (let r = 0; r < 3; r++) {
      const pts = [];
      const rad = 2.65 + r * 0.35;
      for (let i = 0; i <= 96; i++) {
        const a = (i / 96) * Math.PI * 2;
        pts.push(new THREE.Vector3(Math.cos(a) * rad, Math.sin(a) * rad, (r - 1) * 1.4));
      }
      const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), this.cadRingMat);
      this.cadRings.push(line);
      this.turbineRoot.add(line);
    }

    this.turbineRoot.add(this.casingTop);
    this.turbineRoot.add(this.casingBottom);

    // Volumetric heat-shimmer steam wake particles (custom GLSL)
    const steamCount = this.isMobile ? 220 : 420;
    const steamPos = new Float32Array(steamCount * 3);
    const steamSeed = new Float32Array(steamCount);
    const steamSize = new Float32Array(steamCount);
    for (let i = 0; i < steamCount; i++) {
      steamSeed[i] = Math.random();
      steamSize[i] = 1.6 + Math.random() * 2.8;
    }
    const steamGeo = new THREE.BufferGeometry();
    steamGeo.setAttribute('position', new THREE.BufferAttribute(steamPos, 3));
    steamGeo.setAttribute('aSeed', new THREE.BufferAttribute(steamSeed, 1));
    steamGeo.setAttribute('aSize', new THREE.BufferAttribute(steamSize, 1));
    this.steamUniforms = {
      uTime: { value: 0 },
      uOpacity: { value: 0.7 },
      uPixelRatio: { value: this.pixelRatio },
      uMouse: { value: new THREE.Vector2(0, 0) },
    };
    this.steamMat = new THREE.ShaderMaterial({
      vertexShader: STEAM_VERT,
      fragmentShader: STEAM_FRAG,
      uniforms: this.steamUniforms,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    this.steamPoints = new THREE.Points(steamGeo, this.steamMat);
    this.turbineRoot.add(this.steamPoints);

    // Slight heroic isometric angle
    this.turbineRoot.rotation.set(0.18, -0.58, 0);
  }

  /* ------------------------------------------------------------------------
     ACT II — SAP PM Fault Sparks snapping into Sorted Emerald NLP Clusters
     ------------------------------------------------------------------------ */
  buildFaultParticles() {
    this.faultCount = this.isMobile ? 220 : 360;
    this.faultPos = new Float32Array(this.faultCount * 3);
    this.faultCol = new Float32Array(this.faultCount * 3);
    this.faultChaos = [];
    this.faultSorted = [];

    const red = new THREE.Color('#ef6461');
    const em = new THREE.Color('#34d399');

    for (let i = 0; i < this.faultCount; i++) {
      // Chaotic origin around turbine blades
      const a = Math.random() * Math.PI * 2;
      const r = 1.1 + Math.random() * 2.1;
      const z = (Math.random() - 0.5) * 3.0;
      this.faultChaos.push(new THREE.Vector3(Math.cos(a) * r, Math.sin(a) * r, z));

      // Tidy sorted 4-bucket formation (SAP PM work-order categories!)
      const bucket = i % 4;
      const row = Math.floor(i / 4) % 9;
      const col = Math.floor(i / 36);
      const bx = 2.6 + (row - 4) * 0.16;
      const by = (bucket - 1.5) * 0.92 + (col - 4.5) * 0.08;
      const bz = (Math.random() - 0.5) * 0.35;
      this.faultSorted.push(new THREE.Vector3(bx, by, bz));

      this.faultCol[i * 3] = red.r;
      this.faultCol[i * 3 + 1] = red.g;
      this.faultCol[i * 3 + 2] = red.b;
    }

    this.faultRed = red;
    this.faultEmerald = em;

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(this.faultPos, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(this.faultCol, 3));

    this.faultMat = new THREE.PointsMaterial({
      size: this.isMobile ? 0.11 : 0.09,
      vertexColors: true,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    this.faultPoints = new THREE.Points(geo, this.faultMat);
    this.scene.add(this.faultPoints);
  }

  /* ------------------------------------------------------------------------
     ACT III — Liquid Delta Lake Basin (Sculptural GLSL Reservoir)
     ONE iconic centerpiece: rippling dark-glass circular basin framed by
     a machined brushed-steel/copper rim, 3 sweeping particle waterfalls
     (IEX / MERIT / NPP) creating live impact ripples, ONE floating copper-
     glass Delta prism at center, and 20 calm orbiting stakeholder beacons.
     ------------------------------------------------------------------------ */
  buildLakehouseAssembly() {
    this.lakeGroup = new THREE.Group();
    this.lakeGroup.visible = false;
    this.scene.add(this.lakeGroup);

    // Three splashdown impact coordinates on the lake surface (local XY before -PI/2 X rot)
    this.lakeImpacts = [
      new THREE.Vector2(-1.62, 0.72),  // IEX (copper)
      new THREE.Vector2(0.05, -1.68),  // MERIT India (steel-blue)
      new THREE.Vector2(1.58, 0.85),   // NPP (amber)
    ];

    const rimSteelMat = new THREE.MeshStandardMaterial({
      color: '#9fb2cf',
      metalness: 0.92,
      roughness: 0.24,
    });
    const rimCopperMat = new THREE.MeshStandardMaterial({
      color: '#e88a3c',
      emissive: '#b85f1c',
      emissiveIntensity: 0.45,
      metalness: 0.86,
      roughness: 0.22,
    });
    const emeraldMat = new THREE.MeshStandardMaterial({
      color: '#34d399',
      emissive: '#34d399',
      emissiveIntensity: 0.78,
      metalness: 0.4,
      roughness: 0.2,
    });

    // 1. Live 3D Rippling GLSL Liquid Reservoir Disc
    this.lakeUniforms = {
      uTime: { value: 0 },
      uOpacity: { value: 0 },
      uImpacts: { value: this.lakeImpacts },
    };
    const waterSegs = this.isMobile ? 54 : 84;
    const waterGeo = new THREE.PlaneGeometry(6.8, 6.8, waterSegs, waterSegs);
    const waterMesh = new THREE.Mesh(
      waterGeo,
      new THREE.ShaderMaterial({
        vertexShader: LAKE_VERT,
        fragmentShader: LAKE_FRAG,
        uniforms: this.lakeUniforms,
        transparent: true,
        side: THREE.DoubleSide,
      })
    );
    waterMesh.rotation.x = -Math.PI / 2;
    this.lakeGroup.add(waterMesh);

    // 2. Machined Retaining Rim & Radial Calibration Ticks (matches Turbine craft!)
    const outerRim = new THREE.Mesh(new THREE.TorusGeometry(3.32, 0.048, 16, 96), rimSteelMat);
    outerRim.rotation.x = Math.PI / 2;
    this.lakeGroup.add(outerRim);

    const innerBezel = new THREE.Mesh(new THREE.TorusGeometry(3.18, 0.015, 8, 96), rimCopperMat);
    innerBezel.rotation.x = Math.PI / 2;
    innerBezel.position.y = 0.02;
    this.lakeGroup.add(innerBezel);

    const tickGeo = new THREE.BoxGeometry(0.032, 0.08, 0.16);
    const ticks = new THREE.InstancedMesh(tickGeo, rimCopperMat, 24);
    const dTick = new THREE.Object3D();
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      dTick.position.set(Math.cos(a) * 3.42, 0.03, Math.sin(a) * 3.42);
      dTick.rotation.y = -a + Math.PI / 2;
      dTick.updateMatrix();
      ticks.setMatrixAt(i, dTick.matrix);
    }
    ticks.instanceMatrix.needsUpdate = true;
    this.lakeGroup.add(ticks);

    // 3. ONE Iconic Floating Delta Prism Crystal suspended above the center
    this.deltaCore = new THREE.Group();
    this.deltaCore.position.set(0, 1.05, 0);

    const prismGeo = new THREE.ConeGeometry(0.82, 1.28, 3);
    const prismSolid = new THREE.Mesh(
      prismGeo,
      new THREE.MeshStandardMaterial({
        color: '#102420',
        emissive: '#1e6e58',
        emissiveIntensity: 0.42,
        metalness: 0.85,
        roughness: 0.18,
        transparent: true,
        opacity: 0.82,
      })
    );
    this.deltaCore.add(prismSolid);

    const prismWire = new THREE.LineSegments(
      new THREE.EdgesGeometry(prismGeo),
      new THREE.LineBasicMaterial({ color: '#34d399', transparent: true, opacity: 0.95 })
    );
    this.deltaCore.add(prismWire);

    const coreGlow = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.24, 0),
      new THREE.MeshBasicMaterial({ color: '#e88a3c' })
    );
    coreGlow.position.y = -0.14;
    this.deltaCore.add(coreGlow);

    // Single razor-thin precision meridian halo
    this.deltaHalo = new THREE.Mesh(new THREE.TorusGeometry(1.18, 0.012, 8, 72), rimCopperMat);
    this.deltaHalo.rotation.x = Math.PI * 0.42;
    this.deltaCore.add(this.deltaHalo);

    this.lakeGroup.add(this.deltaCore);

    // 4. Three Graceful High-Arching Particle Waterfalls (IEX / MERIT / NPP -> Ripple Zones)
    this.streamCurves = [];
    this.conduitUniforms = [];
    const streamColors = ['#e88a3c', '#7ba6f7', '#e8a84a'];
    const origins = [
      new THREE.Vector3(-2.65, 2.75, 1.05),
      new THREE.Vector3(0.08, 3.05, -2.55),
      new THREE.Vector3(2.55, 2.7, 1.25),
    ];

    origins.forEach((orig, idx) => {
      const imp = this.lakeImpacts[idx];
      // World-space landing point matching PlaneGeometry rotated -PI/2 around X: (x, 0, -y)
      const land = new THREE.Vector3(imp.x, 0.03, -imp.y);
      const mid = orig.clone().lerp(land, 0.5).add(new THREE.Vector3(0, 0.72, 0));
      const curve = new THREE.QuadraticBezierCurve3(orig, mid, land);
      this.streamCurves.push(curve);

      const u = {
        uTime: { value: 0 },
        uOpacity: { value: 0 },
        uSpeed: { value: 0.45 + idx * 0.08 },
        uOffset: { value: idx * 0.33 },
        uColor: { value: new THREE.Color(streamColors[idx]) },
      };
      this.conduitUniforms.push(u);
      const arc = new THREE.Mesh(
        new THREE.TubeGeometry(curve, 36, 0.02, 8, false),
        new THREE.ShaderMaterial({
          vertexShader: CONDUIT_VERT,
          fragmentShader: CONDUIT_FRAG,
          uniforms: u,
          transparent: true,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        })
      );
      this.lakeGroup.add(arc);
    });

    // 720 luminous GPU droplets falling gracefully along the 3 curves
    this.dropCount = this.isMobile ? 360 : 720;
    this.dropMeta = [];
    const dPos = new Float32Array(this.dropCount * 3);
    const dCol = new Float32Array(this.dropCount * 3);
    const colPalette = streamColors.map((h) => new THREE.Color(h));
    for (let i = 0; i < this.dropCount; i++) {
      const cIdx = i % 3;
      this.dropMeta.push({
        cIdx,
        t: Math.random(),
        speed: 0.34 + Math.random() * 0.28,
        jitter: (Math.random() - 0.5) * 0.14,
      });
      const c = colPalette[cIdx];
      dCol[i * 3] = c.r;
      dCol[i * 3 + 1] = c.g;
      dCol[i * 3 + 2] = c.b;
    }
    const dropGeo = new THREE.BufferGeometry();
    dropGeo.setAttribute('position', new THREE.BufferAttribute(dPos, 3));
    dropGeo.setAttribute('color', new THREE.BufferAttribute(dCol, 3));
    this.dropGeo = dropGeo;
    this.dropPoints = new THREE.Points(
      dropGeo,
      new THREE.PointsMaterial({
        size: 0.10,
        vertexColors: true,
        transparent: true,
        opacity: 0.9,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    this.lakeGroup.add(this.dropPoints);

    // 5. 20 Calm Orbiting Stakeholder Beacons (~20 Users) around outer reservoir rim
    this.userHub = new THREE.Group();
    const userPods = new THREE.InstancedMesh(new THREE.SphereGeometry(0.068, 12, 12), emeraldMat, 20);
    const dUser = new THREE.Object3D();
    const linkPts = [];
    for (let i = 0; i < 20; i++) {
      const a = (i / 20) * Math.PI * 2;
      const r = 3.72;
      const uy = 0.25 + Math.sin(a * 3) * 0.18;
      const ux = Math.cos(a) * r;
      const uz = Math.sin(a) * r;
      dUser.position.set(ux, uy, uz);
      dUser.updateMatrix();
      userPods.setMatrixAt(i, dUser.matrix);
      if (i % 2 === 0) {
        linkPts.push(0, 1.05, 0, ux, uy, uz);
      }
    }
    userPods.instanceMatrix.needsUpdate = true;
    this.userHub.add(userPods);
    const linkGeo = new THREE.BufferGeometry();
    linkGeo.setAttribute('position', new THREE.Float32BufferAttribute(linkPts, 3));
    this.userHub.add(
      new THREE.LineSegments(
        linkGeo,
        new THREE.LineBasicMaterial({ color: '#34d399', transparent: true, opacity: 0.16 })
      )
    );
    this.lakeGroup.add(this.userHub);

    // Tilt heroically so viewer gazes across the rippling liquid mirror
    this.lakeGroup.rotation.x = 0.36;
  }

  /* ------------------------------------------------------------------------
     ACT IV — Live Interactive 3D GLSL Thermal Furnace Surface + ML Wireframe
     ------------------------------------------------------------------------ */
  buildThermalField() {
    this.thermalGroup = new THREE.Group();
    this.thermalGroup.visible = false;
    this.thermalGroup.rotation.x = -Math.PI * 0.36;
    this.thermalGroup.position.set(1.15, -0.78, 0);
    this.scene.add(this.thermalGroup);

    this.thermalUniforms = {
      uTime: { value: 0 },
      uLoad: { value: this.simState.load },
      uAfr: { value: this.simState.afr },
      uRisk: { value: this.simState.risk },
      uOpacity: { value: 0 },
    };

    const segs = this.isMobile ? 56 : 88;
    const planeGeo = new THREE.PlaneGeometry(7.2, 5.2, segs, segs);
    this.thermalMesh = new THREE.Mesh(
      planeGeo,
      new THREE.ShaderMaterial({
        vertexShader: THERMAL_VERT,
        fragmentShader: THERMAL_FRAG,
        uniforms: this.thermalUniforms,
        transparent: true,
        side: THREE.DoubleSide,
      })
    );
    this.thermalGroup.add(this.thermalMesh);

    const predGeo = new THREE.PlaneGeometry(7.2, 5.2, 28, 22);
    this.predUniforms = {
      uTime: this.thermalUniforms.uTime,
      uLoad: this.thermalUniforms.uLoad,
      uAfr: this.thermalUniforms.uAfr,
      uRisk: this.thermalUniforms.uRisk,
      uOpacity: { value: 0 },
    };
    this.predMesh = new THREE.Mesh(
      predGeo,
      new THREE.ShaderMaterial({
        vertexShader: PRED_VERT,
        fragmentShader: PRED_FRAG,
        uniforms: this.predUniforms,
        wireframe: true,
        transparent: true,
        depthWrite: false,
      })
    );
    this.thermalGroup.add(this.predMesh);

    // Subtle clinker anomaly vertical beacon needle above hotspot (uv 0.68, 0.38)
    const hx = (0.68 - 0.5) * 7.2;
    const hy = (0.38 - 0.5) * 5.2;
    this.hotspotAnchor = new THREE.Vector3(hx, hy, 2.25);
    const beaconGeo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(hx, hy, 0.2),
      new THREE.Vector3(hx, hy, 2.25),
    ]);
    this.beaconLine = new THREE.Line(
      beaconGeo,
      new THREE.LineBasicMaterial({ color: '#ff3b36', transparent: true, opacity: 0.9 })
    );
    this.thermalGroup.add(this.beaconLine);

    this.beaconOrb = new THREE.Mesh(
      new THREE.SphereGeometry(0.16, 16, 16),
      new THREE.MeshBasicMaterial({ color: '#ff2b2b' })
    );
    this.beaconOrb.position.set(hx, hy, 2.25);
    this.thermalGroup.add(this.beaconOrb);

    this.beaconRing = new THREE.Mesh(
      new THREE.RingGeometry(0.25, 0.32, 32),
      new THREE.MeshBasicMaterial({ color: '#ff4742', side: THREE.DoubleSide, transparent: true, opacity: 0.85 })
    );
    this.beaconRing.position.set(hx, hy, 2.25);
    this.thermalGroup.add(this.beaconRing);
  }

  /* ------------------------------------------------------------------------
     ACT V — High-Dimensional Latent Observatory (Real Cosine Retrieval)
     No flat sticker spheres: geodesic semantic shells, PCA coordinate cage,
     organic manifold ribbons & 12 multi-strand GLSL attention filaments!
     ------------------------------------------------------------------------ */
  buildVectorGalaxy() {
    this.galaxyGroup = new THREE.Group();
    this.galaxyGroup.visible = false;
    this.scene.add(this.galaxyGroup);

    // Subtle 3D latent coordinate cage (PCA basis axes + faint meridian globe)
    const cageGeo = new THREE.SphereGeometry(4.3, 18, 12);
    this.cageMat = new THREE.MeshBasicMaterial({ color: '#7ba6f7', wireframe: true, transparent: true, opacity: 0.05 });
    this.galaxyGroup.add(new THREE.Mesh(cageGeo, this.cageMat));

    const axisPts = [
      -4.2, 0, 0, 4.2, 0, 0,
      0, -3.2, 0, 0, 3.2, 0,
      0, 0, -3.2, 0, 0, 3.2,
    ];
    const axisGeo = new THREE.BufferGeometry();
    axisGeo.setAttribute('position', new THREE.Float32BufferAttribute(axisPts, 3));
    this.axisMat = new THREE.LineBasicMaterial({ color: '#b9b4aa', transparent: true, opacity: 0.16 });
    this.galaxyGroup.add(new THREE.LineSegments(axisGeo, this.axisMat));

    this.clusterCenters = [
      new THREE.Vector3(-2.1, 0.92, 0.35),   // 0: Thermal ML & Reliability (copper)
      new THREE.Vector3(0.42, -1.22, -0.4),  // 1: Lakehouse & Pipelines (steel-blue)
      new THREE.Vector3(2.25, 0.95, 0.25),   // 2: NLP, SAP PM & GenAI (emerald)
    ];
    const clusterColors = [
      new THREE.Color('#e88a3c'),
      new THREE.Color('#7ba6f7'),
      new THREE.Color('#34d399'),
    ];
    this.clusterColors = clusterColors;

    // Structured organic manifold ribbons instead of uniform dot blobs
    const count = this.isMobile ? 850 : 1550;
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const size = new Float32Array(count);
    const clusterArr = new Float32Array(count);
    const phase = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      const cIdx = i % 3;
      const center = this.clusterCenters[cIdx];
      const u = Math.random();
      const angle = u * Math.PI * 5.2 + cIdx * 2.1;
      const spiralR = 0.28 + u * 1.45;
      const scatter = (Math.random() - 0.5) * (0.28 + u * 0.42);
      pos[i * 3] = center.x + Math.cos(angle) * spiralR + scatter;
      pos[i * 3 + 1] = center.y + Math.sin(angle * 0.72) * 0.65 + (Math.random() - 0.5) * 0.45;
      pos[i * 3 + 2] = center.z + Math.sin(angle) * spiralR * 0.78 + scatter;

      const c = clusterColors[cIdx].clone().offsetHSL(0, 0, (Math.random() - 0.5) * 0.14);
      col[i * 3] = c.r;
      col[i * 3 + 1] = c.g;
      col[i * 3 + 2] = c.b;

      size[i] = 1.2 + Math.random() * 2.4;
      clusterArr[i] = cIdx;
      phase[i] = Math.random() * Math.PI * 2;
    }

    const gGeo = new THREE.BufferGeometry();
    gGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    gGeo.setAttribute('aColor', new THREE.BufferAttribute(col, 3));
    gGeo.setAttribute('aSize', new THREE.BufferAttribute(size, 1));
    gGeo.setAttribute('aCluster', new THREE.BufferAttribute(clusterArr, 1));
    gGeo.setAttribute('aPhase', new THREE.BufferAttribute(phase, 1));

    this.galaxyUniforms = {
      uTime: { value: 0 },
      uOpacity: { value: 0 },
      uActiveCluster: { value: -1 },
      uPixelRatio: { value: this.pixelRatio },
    };

    this.galaxyPoints = new THREE.Points(
      gGeo,
      new THREE.ShaderMaterial({
        vertexShader: GALAXY_VERT,
        fragmentShader: GALAXY_FRAG,
        uniforms: this.galaxyUniforms,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    this.galaxyGroup.add(this.galaxyPoints);

    // Delicate synapse edge web linking cluster neighbors
    const synPts = [];
    for (let i = 0; i < Math.min(260, count); i += 3) {
      const j = (i + 3) % count;
      const dx = pos[i * 3] - pos[j * 3];
      const dy = pos[i * 3 + 1] - pos[j * 3 + 1];
      const dz = pos[i * 3 + 2] - pos[j * 3 + 2];
      if (dx * dx + dy * dy + dz * dz < 2.1) {
        synPts.push(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2], pos[j * 3], pos[j * 3 + 1], pos[j * 3 + 2]);
      }
    }
    const synGeo = new THREE.BufferGeometry();
    synGeo.setAttribute('position', new THREE.Float32BufferAttribute(synPts, 3));
    this.synapseMat = new THREE.LineBasicMaterial({ color: '#7ba6f7', transparent: true, opacity: 0.13 });
    this.galaxyGroup.add(new THREE.LineSegments(synGeo, this.synapseMat));

    // Translucent wireframe geodesic cluster shells (ZERO flat sticker spheres!)
    this.clusterShells = this.clusterCenters.map((center, idx) => {
      const grp = new THREE.Group();
      grp.position.copy(center);
      const geo = new THREE.IcosahedronGeometry(0.62, 1);
      const mat = new THREE.MeshBasicMaterial({
        color: clusterColors[idx],
        wireframe: true,
        transparent: true,
        opacity: 0.34,
      });
      grp.add(new THREE.Mesh(geo, mat));

      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(0.84, 0.008, 6, 48),
        new THREE.MeshBasicMaterial({ color: clusterColors[idx], transparent: true, opacity: 0.45 })
      );
      ring.rotation.x = Math.PI * (0.35 + idx * 0.14);
      grp.add(ring);

      this.galaxyGroup.add(grp);
      return grp;
    });

    // Precision Query Reticle (dual rotating micro-rings instead of a solid ball)
    this.queryOrigin = new THREE.Vector3(-0.7, -0.15, 1.35);
    this.queryReticle = new THREE.Group();
    this.queryReticle.position.copy(this.queryOrigin);
    this.queryReticle.add(
      new THREE.Mesh(
        new THREE.TorusGeometry(0.24, 0.012, 8, 40),
        new THREE.MeshBasicMaterial({ color: '#e88a3c', transparent: true, opacity: 0.9 })
      )
    );
    const innerRet = new THREE.Mesh(
      new THREE.TorusGeometry(0.14, 0.009, 6, 28),
      new THREE.MeshBasicMaterial({ color: '#34d399', transparent: true, opacity: 0.85 })
    );
    innerRet.rotation.x = Math.PI * 0.42;
    this.queryReticle.add(innerRet);
    this.galaxyGroup.add(this.queryReticle);

    // 12 Multi-Strand Gossamer GLSL Attention Filaments
    this.filamentMeshes = [];
    this.filamentUniforms = [];
    for (let f = 0; f < 12; f++) {
      const target = this.clusterCenters[f % 3].clone();
      const mid = this.queryOrigin.clone().lerp(target, 0.5).add(new THREE.Vector3(0, 0.35, 0.4));
      const curve = new THREE.QuadraticBezierCurve3(this.queryOrigin, mid, target);
      const u = {
        uTime: { value: 0 },
        uOpacity: { value: 0 },
        uPulse: { value: 1 },
        uOffset: { value: f * 0.09 },
        uColor: { value: clusterColors[f % 3].clone() },
      };
      this.filamentUniforms.push(u);
      const mesh = new THREE.Mesh(
        new THREE.TubeGeometry(curve, 28, f < 6 ? 0.014 : 0.009, 6, false),
        new THREE.ShaderMaterial({
          vertexShader: FILAMENT_VERT,
          fragmentShader: FILAMENT_FRAG,
          uniforms: u,
          transparent: true,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        })
      );
      this.filamentMeshes.push(mesh);
      this.galaxyGroup.add(mesh);
    }
  }

  /* Calm ambient stardust across the obsidian void (strongest in Act VI) */
  buildAmbientStars() {
    const n = this.isMobile ? 160 : 320;
    const arr = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      arr[i * 3] = (Math.random() - 0.5) * 32;
      arr[i * 3 + 1] = (Math.random() - 0.5) * 20;
      arr[i * 3 + 2] = -6 + (Math.random() - 0.5) * 22;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(arr, 3));
    this.starMat = new THREE.PointsMaterial({
      color: '#b9b4aa',
      size: 0.05,
      transparent: true,
      opacity: 0.35,
      depthWrite: false,
    });
    this.stars = new THREE.Points(geo, this.starMat);
    this.scene.add(this.stars);
  }

  /* 3D → 2D Projected CAD Telemetry Callout Pins */
  buildPins() {
    if (!this.pinsContainer) return;
    const defs = [
      { id: 'shaft', text: 'ROTOR SHAFT · 3,000 RPM' },
      { id: 'triage', text: 'NLP SORTED · 4 CLASSES' },
      { id: 'delta', text: 'DELTA LAKE CORE' },
      { id: 'users', text: '~20 STAKEHOLDERS' },
      { id: 'hotspot', text: 'CLINKER RIDGE · ALERT' },
      { id: 'rag', text: 'TOP-K COSINE MATCH' },
    ];
    defs.forEach((d) => {
      const el = document.createElement('div');
      el.className = 'scene-pin';
      el.innerHTML = `<span class="pin-dot"></span><span class="pin-line"></span><span class="pin-txt">${d.text}</span>`;
      this.pinsContainer.appendChild(el);
      this.pinElements[d.id] = el;
    });
  }

  projectPin(id, worldPos, visibleAlpha) {
    const el = this.pinElements[id];
    if (!el) return;
    if (visibleAlpha < 0.08 || this.isMobile) {
      el.style.opacity = '0';
      return;
    }
    const v = worldPos.clone().project(this.camera);
    if (v.z > 1 || v.x < -1.1 || v.x > 1.1 || v.y < -1.1 || v.y > 1.1) {
      el.style.opacity = '0';
      return;
    }
    const rawX = (v.x * 0.5 + 0.5) * window.innerWidth;
    const rawY = (-v.y * 0.5 + 0.5) * window.innerHeight;
    // Clamp safely inside left margin & clear of right-edge Telemetry Rail (w=40 + right=16 + label)
    const x = Math.max(48, Math.min(window.innerWidth - 235, rawX));
    const y = Math.max(82, Math.min(window.innerHeight - 48, rawY));
    el.style.opacity = String(Math.min(1, visibleAlpha).toFixed(3));
    el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
  }

  /* Public API — continuous actProgress in [0.0 .. 5.0] directly from real DOM #act-1..#act-6 */
  setScrollProgress(actProg) {
    this.targetProgress = Math.max(0, Math.min(5, actProg));
  }

  setThermalParams({ loadPct, afr, riskPct }) {
    this.simState.load = (loadPct - 50) / 50;
    this.simState.afr = (afr - 1.05) / 0.3;
    this.simState.risk = riskPct / 100;
    this.thermalUniforms.uLoad.value = this.simState.load;
    this.thermalUniforms.uAfr.value = this.simState.afr;
    this.thermalUniforms.uRisk.value = this.simState.risk;
  }

  triggerRagQuery(matches) {
    if (!matches || !matches.length) return;
    this.ragClusterTarget = matches[0].chunk.cluster;
    this.ragPulseProgress = 0;

    // Update dynamic RAG pin text to show winning resume document
    const ragPin = this.pinElements.rag;
    if (ragPin) {
      const txtEl = ragPin.querySelector('.pin-txt');
      if (txtEl) {
        const shortDoc = matches[0].chunk.doc.split('/').pop();
        txtEl.textContent = `${shortDoc.toUpperCase()} · ${matches[0].score.toFixed(2)}`;
      }
    }

    // Fan 12 gossamer shader filaments across top-3 matched cluster neighborhoods
    this.filamentMeshes.forEach((mesh, f) => {
      const mIdx = f < 6 ? 0 : f < 9 ? 1 : 2;
      const match = matches[mIdx] || matches[0];
      const center = this.clusterCenters[match.chunk.cluster];
      const spreadA = (f * 2.3999) + match.chunk.cluster;
      const rad = mIdx === 0 ? 0.32 + (f % 3) * 0.24 : 0.45 + (f % 2) * 0.28;
      const target = new THREE.Vector3(
        center.x + Math.cos(spreadA) * rad,
        center.y + Math.sin(spreadA * 1.1) * rad * 0.85,
        center.z + Math.sin(spreadA) * rad * 0.65
      );
      const mid = this.queryOrigin
        .clone()
        .lerp(target, 0.48)
        .add(new THREE.Vector3(0, 0.32 + ((f % 4) - 1.5) * 0.26, 0.35 + (f % 3) * 0.14));
      const curve = new THREE.QuadraticBezierCurve3(this.queryOrigin, mid, target);
      mesh.geometry.dispose();
      mesh.geometry = new THREE.TubeGeometry(curve, 28, mIdx === 0 ? 0.015 : 0.009, 6, false);
      this.filamentUniforms[f].uColor.value.copy(this.clusterColors[match.chunk.cluster]);
      this.filamentUniforms[f].uPulse.value = 0;
    });
  }

  bindEvents() {
    this._onResize = () => this.resize();
    this._onMove = (e) => {
      const nx = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
      const ny = -(e.clientY / Math.max(1, window.innerHeight)) * 2 + 1;
      this.targetMouse.set(nx, ny);
      if (this.isDragging) {
        const dx = e.clientX - this.lastDrag.x;
        const dy = e.clientY - this.lastDrag.y;
        this.thermalOrbit.x = Math.max(-0.55, Math.min(0.55, this.thermalOrbit.x + dx * 0.005));
        this.thermalOrbit.y = Math.max(-0.35, Math.min(0.35, this.thermalOrbit.y + dy * 0.004));
        this.lastDrag.set(e.clientX, e.clientY);
      }
    };
    this._onDown = (e) => {
      if (e.target.closest('button, a, input, textarea, .drawer, .modal')) return;
      this.isDragging = true;
      this.lastDrag.set(e.clientX, e.clientY);
    };
    this._onUp = () => {
      this.isDragging = false;
    };

    window.addEventListener('resize', this._onResize, { passive: true });
    window.addEventListener('pointermove', this._onMove, { passive: true });
    window.addEventListener('pointerdown', this._onDown, { passive: true });
    window.addEventListener('pointerup', this._onUp, { passive: true });
  }

  resize() {
    const w = window.innerWidth;
    const h = Math.max(1, window.innerHeight);
    this.isMobile = w < 900;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h, false);
    this.composer.setSize(w, h);
    this.bloomPass.setSize(w, h);
  }

  animate() {
    if (this.disposed) return;
    requestAnimationFrame(() => this.animate());

    const dt = Math.min(0.05, this.clock.getDelta());
    const t = this.clock.elapsedTime;

    // Smooth camera & actProgress (0..5 synced 1:1 to real DOM #act-1..#act-6!)
    this.progress += (this.targetProgress - this.progress) * (this.reduced ? 1 : 0.11);
    this.mouse.lerp(this.targetMouse, 0.06);
    const p = this.progress;

    // Exact solo Act visibility bands (0=Ignition, 1=Exploded CAD, 2=Lakehouse, 3=Thermal, 4=Galaxy, 5=Command)
    const wTurbine = 1 - smoothstep(1.32, 1.62, p);
    const wExplode = smoothstep(0.28, 0.92, p);
    const wFault = band(p, 0.52, 0.85, 1.25, 1.56);
    const wLake = band(p, 1.46, 1.78, 2.28, 2.58);
    const wThermal = band(p, 2.48, 2.78, 3.28, 3.58);
    const wGalaxy = band(p, 3.48, 3.78, 4.28, 4.58);

    // Responsive aspect boost prevents blade/edge clipping at 900-1280px desktop widths
    const aspectZoom = this.camera.aspect < 1.38 ? (1.38 - this.camera.aspect) * 3.2 : 0;

    // 1. Update Act I & II: Steam Turbine + Exploded CAD
    this.turbineRoot.visible = wTurbine > 0.01;
    if (this.turbineRoot.visible) {
      const desktopOffset = this.isMobile ? 0 : 1.55;
      this.turbineRoot.position.x = desktopOffset * (1 - wExplode * 0.4);
      this.turbineRoot.position.y = this.isMobile ? 0.9 : 0.12 - wExplode * 0.08;

      const spinSpeed = this.reduced ? 0 : (1.15 - wExplode * 0.85) * dt;
      this.stages.forEach((s, i) => {
        s.group.rotation.z += spinSpeed * (i % 2 === 0 ? 1 : -0.82);
        s.group.position.z = s.baseZ + s.explodeDir * wExplode * 1.42;
      });
      this.casingTop.position.set(0, wExplode * 1.85, -wExplode * 0.55);
      this.casingBottom.position.set(0, -wExplode * 1.85, wExplode * 0.55);
      this.turbineRoot.rotation.y = -0.56 + wExplode * 0.4 + this.mouse.x * 0.16;
      this.turbineRoot.rotation.x = 0.18 + this.mouse.y * 0.11;

      this.metalMat.opacity = wTurbine;
      this.darkSteelMat.opacity = wTurbine;
      this.copperTrimMat.opacity = wTurbine;
      this.casingMat.opacity = 0.34 * wTurbine * (1 - wExplode * 0.35);
      this.cadRingMat.opacity = wExplode * wTurbine * 0.54;
      this.cadRings.forEach((r, i) => {
        r.rotation.z = t * (i % 2 === 0 ? 0.12 : -0.09);
      });

      this.steamUniforms.uTime.value = t;
      this.steamUniforms.uOpacity.value = wTurbine * (1 - wExplode * 0.55);
      this.steamUniforms.uMouse.value.copy(this.mouse);
    }

    // 2. Update Act II: Fault Sparks → Sorted Emerald Clusters
    this.faultPoints.visible = wFault > 0.01;
    if (this.faultPoints.visible) {
      const sortT = smoothstep(0.68, 1.04, p);
      const posAttr = this.faultPoints.geometry.attributes.position;
      const colAttr = this.faultPoints.geometry.attributes.color;
      for (let i = 0; i < this.faultCount; i++) {
        const a = this.faultChaos[i];
        const b = this.faultSorted[i];
        const x = a.x + (b.x - a.x) * sortT + Math.sin(t * 2 + i) * 0.03 * (1 - sortT);
        const y = a.y + (b.y - a.y) * sortT + Math.cos(t * 1.6 + i) * 0.03 * (1 - sortT);
        const z = a.z + (b.z - a.z) * sortT;
        posAttr.setXYZ(i, x, y, z);

        const r = this.faultRed.r + (this.faultEmerald.r - this.faultRed.r) * sortT;
        const g = this.faultRed.g + (this.faultEmerald.g - this.faultRed.g) * sortT;
        const bl = this.faultRed.b + (this.faultEmerald.b - this.faultRed.b) * sortT;
        colAttr.setXYZ(i, r, g, bl);
      }
      posAttr.needsUpdate = true;
      colAttr.needsUpdate = true;
      this.faultMat.opacity = wFault * 0.92;
    }

    // 3. Update Act III: Liquid Delta Lake Basin (GLSL Ripples + Particle Waterfalls)
    this.lakeGroup.visible = wLake > 0.01;
    if (this.lakeGroup.visible) {
      this.lakeGroup.position.x = this.isMobile ? 0 : 1.55;
      this.lakeGroup.position.y = this.isMobile ? 0.15 : -0.35;
      this.lakeGroup.rotation.y = this.mouse.x * 0.16 + t * 0.06;
      this.lakeGroup.rotation.x = 0.36 + this.mouse.y * 0.08;
      this.lakeGroup.scale.setScalar((this.isMobile ? 0.54 : 0.72) + wLake * 0.08);

      this.lakeUniforms.uTime.value = t;
      this.lakeUniforms.uOpacity.value = wLake;

      this.deltaCore.position.y = 1.05 + Math.sin(t * 1.45) * 0.09;
      this.deltaCore.rotation.y = t * 0.32;
      this.deltaHalo.rotation.z = -t * 0.55;
      this.userHub.rotation.y = -t * 0.14;

      this.conduitUniforms.forEach((u) => {
        u.uTime.value = t;
        u.uOpacity.value = wLake * 0.52;
      });

      const attr = this.dropGeo.attributes.position;
      const tmp = new THREE.Vector3();
      for (let i = 0; i < this.dropCount; i++) {
        const d = this.dropMeta[i];
        d.t = (d.t + dt * d.speed) % 1;
        this.streamCurves[d.cIdx].getPointAt(d.t, tmp);
        const spread = Math.sin(d.t * Math.PI) * d.jitter;
        attr.setXYZ(i, tmp.x + spread, tmp.y, tmp.z + spread * 0.6);
      }
      attr.needsUpdate = true;
    }

    // 4. Update Act IV: Live Interactive GLSL Thermal Furnace Surface
    this.thermalGroup.visible = wThermal > 0.01;
    if (this.thermalGroup.visible) {
      this.thermalUniforms.uTime.value = t;
      this.thermalUniforms.uOpacity.value = wThermal;
      this.predUniforms.uOpacity.value = wThermal;
      this.beaconLine.material.opacity = wThermal * (0.45 + this.simState.risk * 0.55);
      this.beaconOrb.visible = this.simState.risk > 0.28;
      this.beaconOrb.scale.setScalar(0.92 + 0.26 * Math.sin(t * 5.2));
      this.beaconRing.visible = this.simState.risk > 0.28;
      this.beaconRing.scale.setScalar(0.9 + 0.48 * (0.5 + 0.5 * Math.sin(t * 3.8)));
      this.beaconRing.material.opacity = wThermal * (0.35 + 0.45 * (0.5 - 0.5 * Math.sin(t * 3.8)));

      this.thermalGroup.position.x = this.isMobile ? 0 : 1.15;
      this.thermalGroup.rotation.z = this.thermalOrbit.x + this.mouse.x * 0.12 + Math.sin(t * 0.18) * 0.04;
      this.thermalGroup.rotation.x = -Math.PI * 0.36 + this.thermalOrbit.y + this.mouse.y * 0.08;
    }

    // 5. Update Act V: High-Dimensional Latent Observatory + Gossamer Attention Filaments
    this.galaxyGroup.visible = wGalaxy > 0.01;
    if (this.galaxyGroup.visible) {
      this.galaxyUniforms.uTime.value = t;
      this.galaxyUniforms.uOpacity.value = wGalaxy;
      this.galaxyUniforms.uActiveCluster.value = this.ragClusterTarget;
      this.synapseMat.opacity = wGalaxy * 0.15;
      this.cageMat.opacity = wGalaxy * 0.055;
      this.axisMat.opacity = wGalaxy * 0.18;

      this.galaxyGroup.position.x = this.isMobile ? 0 : 1.15;
      this.galaxyGroup.rotation.y = Math.sin(t * 0.13) * 0.14 + this.mouse.x * 0.18;
      this.galaxyGroup.rotation.x = this.mouse.y * 0.1;

      this.clusterShells.forEach((grp, idx) => {
        const isWin = idx === this.ragClusterTarget;
        grp.rotation.y = t * (0.28 + idx * 0.08);
        grp.rotation.x = t * 0.14;
        const targetScale = isWin ? 1.24 : 0.92;
        grp.scale.setScalar(grp.scale.x + (targetScale - grp.scale.x) * 0.08);
      });

      this.queryReticle.rotation.z = t * 0.72;
      this.queryReticle.rotation.y = t * 0.44;
      this.ragPulseProgress = Math.min(1, this.ragPulseProgress + dt * 1.15);

      const hasMatch = this.ragClusterTarget >= 0;
      this.filamentUniforms.forEach((u, idx) => {
        u.uTime.value = t;
        u.uPulse.value = this.ragPulseProgress;
        u.uOpacity.value = hasMatch ? wGalaxy * (idx < 6 ? 1.0 : 0.62) : 0;
      });
    }

    // 6. Calm Stardust Drift
    this.stars.rotation.y = t * 0.014;
    this.starMat.opacity = 0.24 + smoothstep(4.3, 5.0, p) * 0.35;

    // Subtle cinematic camera breathing (with aspect zoom so edges never clip!)
    const camZ = 8.4 + aspectZoom - wExplode * 0.35 + wGalaxy * 0.55 + smoothstep(4.4, 5.0, p) * 1.4;
    this.camera.position.z = camZ;
    this.camera.position.y = 1.05 - (p / 5) * 0.35 + this.mouse.y * 0.24;
    this.camera.position.x = (this.isMobile ? 0 : 0.35) + this.mouse.x * 0.28;
    this.camera.lookAt(0, 0, 0);

    // Update real 3D → 2D projected telemetry pins (matched to exact act windows!)
    this.projectPin(
      'shaft',
      new THREE.Vector3(this.turbineRoot.position.x, this.turbineRoot.position.y + 1.85, 0),
      1 - smoothstep(0.75, 1.15, p)
    );
    this.projectPin('triage', new THREE.Vector3(2.5, 1.45, 0), band(p, 0.72, 0.92, 1.25, 1.45));
    this.projectPin(
      'delta',
      new THREE.Vector3(this.lakeGroup.position.x, this.lakeGroup.position.y + 1.45, 0),
      band(p, 1.72, 1.92, 2.25, 2.48)
    );
    this.projectPin(
      'users',
      new THREE.Vector3(this.lakeGroup.position.x + 2.25, this.lakeGroup.position.y + 0.15, 0.2),
      band(p, 1.72, 1.92, 2.25, 2.48)
    );
    if (this.thermalGroup.visible) {
      const worldHot = this.hotspotAnchor.clone().applyMatrix4(this.thermalGroup.matrixWorld);
      this.projectPin('hotspot', worldHot, wThermal * (0.45 + this.simState.risk * 0.7));
    } else {
      this.projectPin('hotspot', new THREE.Vector3(), 0);
    }
    if (this.galaxyGroup.visible && this.ragClusterTarget >= 0) {
      const winWorld = this.clusterCenters[this.ragClusterTarget].clone().applyMatrix4(this.galaxyGroup.matrixWorld);
      this.projectPin('rag', winWorld, wGalaxy);
    } else {
      this.projectPin('rag', new THREE.Vector3(), 0);
    }

    this.composer.render();
  }

  dispose() {
    this.disposed = true;
    window.removeEventListener('resize', this._onResize);
    window.removeEventListener('pointermove', this._onMove);
    window.removeEventListener('pointerdown', this._onDown);
    window.removeEventListener('pointerup', this._onUp);
    this.renderer.dispose();
  }
}
