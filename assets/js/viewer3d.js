/**
 * SmartHydro - Interactive 3D Model Video & CAD Engine
 * Group 18 · Sanjivani University Makerspace
 * 
 * Recreates the exact SolidWorks Assem_final.SLDASM assembly:
 * - 4x4x2 ft welded MS square-pipe frame (painted black)
 * - 4 horizontal 3-inch PVC pipes in vertical zigzag arrangement
 * - 20 net grow cups (5 per tier) with green plant sprouts
 * - Floor reservoir bucket with handle & submersible pump
 * - Wavy orange supply riser pipe (riser_pipe_L1_supply)
 * - Inter-pipe transfer loops and drain return hose
 * - ESP32 controller with DuPont wiring and live circulation particles
 * - Cinematic video orbit, camera presets, scrubber bar, and CAD photo toggle
 * - Fullscreen engine with automated multi-frame viewport resizing
 */

(function () {
  'use strict';

  let scene, camera, renderer, controls;
  let modelGroup, waterParticles = [];
  let isPlaying = true;
  let isWaterFlowing = true;
  let currentView = 'orbit';
  let orbitTime = 0;
  const ORBIT_CYCLE_SECONDS = 20;

  // Camera preset positions
  const PRESETS = {
    orbit: { x: 4.8, y: 2.2, z: 6.2, tx: 0.3, ty: 0.1, tz: 0 },
    front: { x: 0.2, y: 0.1, z: 7.2, tx: 0.2, ty: 0.1, tz: 0 },
    iso: { x: 5.2, y: 3.2, z: 5.5, tx: 0.2, ty: 0.1, tz: 0 },
    reservoir: { x: 4.2, y: -0.6, z: 2.8, tx: 2.8, ty: -1.2, tz: 0.3 },
    top: { x: 0.2, y: 7.5, z: 0.8, tx: 0.2, ty: 0, tz: 0 }
  };

  let targetCamPos = { ...PRESETS.orbit };
  let targetLookAt = { x: PRESETS.orbit.tx, y: PRESETS.orbit.ty, z: PRESETS.orbit.tz };

  document.addEventListener('DOMContentLoaded', init);

  function init() {
    const container = document.getElementById('threeVideoContainer');
    if (!container) return;

    // Check if Three.js is loaded
    if (typeof THREE === 'undefined') {
      showFallback(container);
      return;
    }

    try {
      setupThree(container);
      buildScene();
      setupControls();
      setupUI();
      animate(0);
    } catch (err) {
      console.warn('Three.js initialization failed:', err);
      showFallback(container);
    }
  }

  function setupThree(container) {
    const w = container.clientWidth || 560;
    const h = container.clientHeight || 440;

    // Scene
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0d1f19);
    scene.fog = new THREE.FogExp2(0x0d1f19, 0.045);

    // Camera
    camera = new THREE.PerspectiveCamera(42, w / h, 0.1, 100);
    camera.position.set(PRESETS.orbit.x, PRESETS.orbit.y, PRESETS.orbit.z);

    // Renderer
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;

    container.appendChild(renderer.domElement);

    // OrbitControls
    if (typeof THREE.OrbitControls !== 'undefined') {
      controls = new THREE.OrbitControls(camera, renderer.domElement);
      controls.enableDamping = true;
      controls.dampingFactor = 0.06;
      controls.maxDistance = 15;
      controls.minDistance = 2.5;
      controls.maxPolarAngle = Math.PI / 2 + 0.05;
      controls.target.set(0.3, 0.1, 0);

      controls.addEventListener('start', () => {
        if (currentView === 'orbit') {
          setActivePresetBtn('manual');
        }
      });
    }

    // Resize listener & ResizeObserver
    window.addEventListener('resize', forceResize);

    if (window.ResizeObserver) {
      try {
        const ro = new ResizeObserver(() => {
          forceResize();
        });
        ro.observe(container);
        const threeWrapper = document.getElementById('threeVideoWrapper');
        if (threeWrapper) ro.observe(threeWrapper);
      } catch (e) {}
    }
  }

  function forceResize() {
    const container = document.getElementById('threeVideoContainer');
    const threeWrapper = document.getElementById('threeVideoWrapper');
    if (!container || !camera || !renderer) return;

    let nw = 0;
    let nh = 0;

    const isFs = !!(document.fullscreenElement || document.webkitFullscreenElement || document.mozFullScreenElement || document.msFullscreenElement);

    if (isFs) {
      // Fullscreen mode: fill the entire viewport below top header bar
      const topbar = document.querySelector('.viewer-toolbar');
      const topbarH = topbar ? topbar.offsetHeight : 46;
      nw = window.innerWidth;
      nh = Math.max(window.innerHeight - topbarH, 300);
    } else {
      // Standard card mode
      if (threeWrapper && threeWrapper.clientWidth > 0 && threeWrapper.clientHeight > 0) {
        nw = threeWrapper.clientWidth;
        nh = threeWrapper.clientHeight;
      } else if (container.clientWidth > 0 && container.clientHeight > 0) {
        nw = container.clientWidth;
        nh = container.clientHeight;
      } else {
        const card = document.querySelector('.viewer-card');
        if (card) {
          nw = card.clientWidth;
          nh = card.clientHeight - 46;
        }
      }
    }

    if (nw > 0 && nh > 0) {
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
      if (renderer.domElement) {
        renderer.domElement.style.width = '100%';
        renderer.domElement.style.height = '100%';
      }
    }
  }

  function buildScene() {
    // 1. Lighting Setup
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.65);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.1);
    keyLight.position.set(6, 9, 7);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.width = 1024;
    keyLight.shadow.mapSize.height = 1024;
    keyLight.shadow.bias = -0.0005;
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0x38bdf8, 0.45);
    fillLight.position.set(-7, 4, -5);
    scene.add(fillLight);

    const plantLight = new THREE.PointLight(0x22c55e, 0.4, 6);
    plantLight.position.set(0, 1.8, 1.2);
    scene.add(plantLight);

    const pumpGlow = new THREE.PointLight(0xea580c, 0.35, 4);
    pumpGlow.position.set(2.8, -1.2, 0.3);
    scene.add(pumpGlow);

    // 2. Ground Grid & Reflection
    const gridHelper = new THREE.GridHelper(14, 28, 0x2c4a3e, 0x1a3229);
    gridHelper.position.y = -2.02;
    scene.add(gridHelper);

    const floorGeo = new THREE.PlaneGeometry(24, 24);
    const floorMat = new THREE.MeshStandardMaterial({
      color: 0x0d1f19,
      roughness: 0.8,
      metalness: 0.2
    });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -2.03;
    floor.receiveShadow = true;
    scene.add(floor);

    // 3. Master Hydroponics Model Group
    modelGroup = new THREE.Group();
    scene.add(modelGroup);

    buildStandFrame();
    buildGrowthChannels();
    buildReservoirBucket();
    buildPlumbingAndRiser();
    buildESP32Module();
    buildWaterParticles();
  }

  /* 4x4x2 ft Rectangular Steel Stand Frame */
  function buildStandFrame() {
    const frameMat = new THREE.MeshStandardMaterial({
      color: 0x1a1e24,
      roughness: 0.35,
      metalness: 0.75
    });

    const pipeRadius = 0.045; // 20 mm square-equivalent tube

    function createColumn(x, z) {
      const geo = new THREE.BoxGeometry(pipeRadius * 2, 4.0, pipeRadius * 2);
      const col = new THREE.Mesh(geo, frameMat);
      col.position.set(x, 0, z);
      col.castShadow = true;
      col.receiveShadow = true;
      modelGroup.add(col);
    }

    function createBeam(x1, y1, z1, x2, y2, z2) {
      const p1 = new THREE.Vector3(x1, y1, z1);
      const p2 = new THREE.Vector3(x2, y2, z2);
      const dist = p1.distanceTo(p2);
      const geo = new THREE.BoxGeometry(pipeRadius * 2, pipeRadius * 2, dist);
      const beam = new THREE.Mesh(geo, frameMat);
      beam.position.copy(p1.clone().add(p2).multiplyScalar(0.5));
      beam.lookAt(p2);
      beam.castShadow = true;
      modelGroup.add(beam);
    }

    // 4 Corner Posts (Width 4.0, Depth 2.0 -> x in [-2, 2], z in [-1, 1])
    createColumn(-2.0, -1.0);
    createColumn(-2.0, 1.0);
    createColumn(2.0, -1.0);
    createColumn(2.0, 1.0);

    // Top Rectangle (y = 2.0)
    createBeam(-2.0, 2.0, -1.0, 2.0, 2.0, -1.0);
    createBeam(-2.0, 2.0, 1.0, 2.0, 2.0, 1.0);
    createBeam(-2.0, 2.0, -1.0, -2.0, 2.0, 1.0);
    createBeam(2.0, 2.0, -1.0, 2.0, 2.0, 1.0);

    // Bottom Base Rectangle (y = -2.0)
    createBeam(-2.0, -2.0, -1.0, 2.0, -2.0, -1.0);
    createBeam(-2.0, -2.0, 1.0, 2.0, -2.0, 1.0);
    createBeam(-2.0, -2.0, -1.0, -2.0, -2.0, 1.0);
    createBeam(2.0, -2.0, -1.0, 2.0, -2.0, 1.0);

    // 4 Tier Horizontal Pipe Support Cross-Bars (Left & Right sides)
    const tierY = [1.35, 0.45, -0.45, -1.35];
    tierY.forEach(y => {
      createBeam(-2.0, y, -1.0, -2.0, y, 1.0);
      createBeam(2.0, y, -1.0, 2.0, y, 1.0);

      // Pipe Saddle Support Brackets
      [-2.0, 2.0].forEach(x => {
        const saddleGeo = new THREE.BoxGeometry(pipeRadius * 2.2, 0.12, pipeRadius * 2.2);
        const saddle1 = new THREE.Mesh(saddleGeo, frameMat);
        saddle1.position.set(x, y + 0.06, 0.85);
        modelGroup.add(saddle1);

        const saddle2 = new THREE.Mesh(saddleGeo, frameMat);
        saddle2.position.set(x, y + 0.06, -0.85);
        modelGroup.add(saddle2);
      });
    });
  }

  /* 4 Horizontal 3-Inch PVC Growth Pipes in Zigzag Layout */
  function buildGrowthChannels() {
    const pvcMat = new THREE.MeshStandardMaterial({
      color: 0xdae0e8,
      roughness: 0.28,
      metalness: 0.08
    });

    const capMat = new THREE.MeshStandardMaterial({
      color: 0xb5bcc7,
      roughness: 0.35,
      metalness: 0.15
    });

    const cupMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      roughness: 0.55
    });

    const leafMat = new THREE.MeshStandardMaterial({
      color: 0x22c55e,
      roughness: 0.35
    });

    const pipeLength = 3.92;
    const pipeOuterR = 0.095; // 3-inch PVC scale

    // 4 tiers in vertical zigzag:
    // Tier 1: Front (z = 0.85)
    // Tier 2: Back  (z = -0.85)
    // Tier 3: Front (z = 0.85)
    // Tier 4: Back  (z = -0.85)
    const tiers = [
      { y: 1.35, z: 0.85, rotZ: 0.008 },
      { y: 0.45, z: -0.85, rotZ: -0.008 },
      { y: -0.45, z: 0.85, rotZ: 0.008 },
      { y: -1.35, z: -0.85, rotZ: -0.008 }
    ];

    tiers.forEach((tData) => {
      // Pipe Cylinder
      const pipeGeo = new THREE.CylinderGeometry(pipeOuterR, pipeOuterR, pipeLength, 32);
      const pipeMesh = new THREE.Mesh(pipeGeo, pvcMat);
      pipeMesh.rotation.z = Math.PI / 2 + tData.rotZ;
      pipeMesh.position.set(0, tData.y, tData.z);
      pipeMesh.castShadow = true;
      pipeMesh.receiveShadow = true;
      modelGroup.add(pipeMesh);

      // End Caps
      const capGeo = new THREE.CylinderGeometry(pipeOuterR * 1.04, pipeOuterR * 1.04, 0.08, 32);
      const leftCap = new THREE.Mesh(capGeo, capMat);
      leftCap.rotation.z = Math.PI / 2 + tData.rotZ;
      leftCap.position.set(-pipeLength / 2, tData.y - tData.rotZ * (pipeLength / 2), tData.z);
      modelGroup.add(leftCap);

      const rightCap = new THREE.Mesh(capGeo, capMat);
      rightCap.rotation.z = Math.PI / 2 + tData.rotZ;
      rightCap.position.set(pipeLength / 2, tData.y + tData.rotZ * (pipeLength / 2), tData.z);
      modelGroup.add(rightCap);

      // 5 Net Grow Cups per Tier (20 Plants Total)
      const cupPositions = [-1.4, -0.7, 0.0, 0.7, 1.4];
      cupPositions.forEach(cx => {
        const cy = tData.y + tData.rotZ * cx + pipeOuterR * 0.72;

        // Net Cup Collar
        const netGeo = new THREE.CylinderGeometry(0.045, 0.035, 0.075, 16);
        const netMesh = new THREE.Mesh(netGeo, cupMat);
        netMesh.position.set(cx, cy, tData.z);
        modelGroup.add(netMesh);

        // Plant Sprout
        const stemGeo = new THREE.CylinderGeometry(0.005, 0.006, 0.07, 8);
        const stem = new THREE.Mesh(stemGeo, leafMat);
        stem.position.set(cx, cy + 0.045, tData.z);
        modelGroup.add(stem);

        const leafGeo = new THREE.SphereGeometry(0.026, 8, 8);
        leafGeo.scale(1.8, 0.4, 0.9);

        const leaf1 = new THREE.Mesh(leafGeo, leafMat);
        leaf1.position.set(cx - 0.02, cy + 0.075, tData.z);
        leaf1.rotation.z = 0.45;
        modelGroup.add(leaf1);

        const leaf2 = new THREE.Mesh(leafGeo, leafMat);
        leaf2.position.set(cx + 0.02, cy + 0.075, tData.z);
        leaf2.rotation.z = -0.45;
        modelGroup.add(leaf2);
      });
    });
  }

  /* Reservoir Bucket & Submersible Pump (Right-Side Floor Position) */
  function buildReservoirBucket() {
    const bucketMat = new THREE.MeshStandardMaterial({
      color: 0x475569,
      roughness: 0.38,
      metalness: 0.12
    });

    const waterMat = new THREE.MeshStandardMaterial({
      color: 0x0284c7,
      transparent: true,
      opacity: 0.65,
      roughness: 0.1
    });

    const pumpMat = new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      roughness: 0.45,
      metalness: 0.3
    });

    const bx = 2.8;
    const by = -1.2;
    const bz = 0.3;

    // Bucket Body (Tapered Bucket: Top R=0.48, Bottom R=0.38, Height=0.92)
    const bucketGeo = new THREE.CylinderGeometry(0.48, 0.38, 0.92, 32, 1, true);
    const bucket = new THREE.Mesh(bucketGeo, bucketMat);
    bucket.position.set(bx, by, bz);
    bucket.castShadow = true;
    modelGroup.add(bucket);

    // Bucket Bottom
    const botGeo = new THREE.CylinderGeometry(0.38, 0.38, 0.04, 32);
    const bottom = new THREE.Mesh(botGeo, bucketMat);
    bottom.position.set(bx, by - 0.45, bz);
    modelGroup.add(bottom);

    // Water Surface Disc inside bucket
    const waterGeo = new THREE.CylinderGeometry(0.46, 0.46, 0.02, 32);
    const waterDisc = new THREE.Mesh(waterGeo, waterMat);
    waterDisc.position.set(bx, by + 0.28, bz);
    modelGroup.add(waterDisc);

    // Steel Handle
    const handleGeo = new THREE.TorusGeometry(0.46, 0.012, 8, 32, Math.PI);
    const handleMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.9, roughness: 0.2 });
    const handle = new THREE.Mesh(handleGeo, handleMat);
    handle.rotation.x = -Math.PI / 2;
    handle.position.set(bx, by + 0.42, bz);
    modelGroup.add(handle);

    // Submersible Pump resting at bucket base
    const pumpGeo = new THREE.BoxGeometry(0.22, 0.18, 0.22);
    const pump = new THREE.Mesh(pumpGeo, pumpMat);
    pump.position.set(bx, by - 0.32, bz);
    modelGroup.add(pump);

    // Temperature Probe wire submerged in bucket
    const probeGeo = new THREE.CylinderGeometry(0.01, 0.01, 0.55, 8);
    const probeMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.5 });
    const probe = new THREE.Mesh(probeGeo, probeMat);
    probe.position.set(bx - 0.18, by + 0.15, bz);
    modelGroup.add(probe);
  }

  /* Wavy Orange Supply Riser Pipe & Inter-tier Plumbing */
  function buildPlumbingAndRiser() {
    const orangeMat = new THREE.MeshStandardMaterial({
      color: 0xf97316,
      roughness: 0.32,
      metalness: 0.15
    });

    const hoseMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      roughness: 0.3,
      transparent: true,
      opacity: 0.8
    });

    // 1. Wavy Orange Supply Riser (riser_pipe_L1_supply)
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(2.8, -1.2, 0.3),
      new THREE.Vector3(2.6, -0.6, 0.5),
      new THREE.Vector3(2.35, 0.1, 0.65),
      new THREE.Vector3(2.5, 0.8, 0.75),
      new THREE.Vector3(2.0, 1.35, 0.85)
    ]);
    const riserGeo = new THREE.TubeGeometry(curve, 48, 0.024, 16, false);
    const riserMesh = new THREE.Mesh(riserGeo, orangeMat);
    modelGroup.add(riserMesh);

    // 2. Inter-tier Transfer Loops (U-bends)
    function createLoop(p1, p2, ctrl) {
      const c = new THREE.QuadraticBezierCurve3(p1, ctrl, p2);
      const g = new THREE.TubeGeometry(c, 24, 0.022, 12, false);
      return new THREE.Mesh(g, hoseMat);
    }

    // Tier 1 (front right) to Tier 2 (back left) via left loop
    const loop1 = createLoop(
      new THREE.Vector3(-1.96, 1.35, 0.85),
      new THREE.Vector3(-1.96, 0.45, -0.85),
      new THREE.Vector3(-2.35, 0.9, 0.0)
    );
    modelGroup.add(loop1);

    // Tier 2 (back right) to Tier 3 (front right) via right loop
    const loop2 = createLoop(
      new THREE.Vector3(1.96, 0.45, -0.85),
      new THREE.Vector3(1.96, -0.45, 0.85),
      new THREE.Vector3(2.35, 0.0, 0.0)
    );
    modelGroup.add(loop2);

    // Tier 3 (front left) to Tier 4 (back left) via left loop
    const loop3 = createLoop(
      new THREE.Vector3(-1.96, -0.45, 0.85),
      new THREE.Vector3(-1.96, -1.35, -0.85),
      new THREE.Vector3(-2.35, -0.9, 0.0)
    );
    modelGroup.add(loop3);

    // 3. Straight Horizontal Drain Hose from Tier 4 into Bucket
    const drainCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(1.96, -1.35, -0.85),
      new THREE.Vector3(2.3, -1.35, -0.3),
      new THREE.Vector3(2.65, -1.15, 0.2)
    ]);
    const drainGeo = new THREE.TubeGeometry(drainCurve, 24, 0.025, 12, false);
    const drainMesh = new THREE.Mesh(drainGeo, hoseMat);
    modelGroup.add(drainMesh);
  }

  /* ESP32 Controller & DuPont Sensor Wiring */
  function buildESP32Module() {
    const pcbMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.6 });
    const metalMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.8, roughness: 0.2 });

    // ESP32 NodeMCU Board mounted to upper upright
    const pcbGeo = new THREE.BoxGeometry(0.18, 0.015, 0.32);
    const pcb = new THREE.Mesh(pcbGeo, pcbMat);
    pcb.position.set(-1.8, 1.85, 0.85);
    modelGroup.add(pcb);

    const shieldGeo = new THREE.BoxGeometry(0.12, 0.02, 0.16);
    const shield = new THREE.Mesh(shieldGeo, metalMat);
    shield.position.set(-1.8, 1.87, 0.87);
    modelGroup.add(shield);

    // Capacitive Moisture Sensor in Tier 1 Cup 1
    const probeGeo = new THREE.BoxGeometry(0.015, 0.14, 0.035);
    const probeMat = new THREE.MeshStandardMaterial({ color: 0xef4444 });
    const probe = new THREE.Mesh(probeGeo, probeMat);
    probe.position.set(-1.4, 1.45, 0.85);
    modelGroup.add(probe);

    // Sensor Jumper Wire
    const wireMat = new THREE.MeshBasicMaterial({ color: 0x22c55e });
    const wireCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-1.8, 1.85, 0.85),
      new THREE.Vector3(-1.6, 1.65, 0.9),
      new THREE.Vector3(-1.4, 1.52, 0.85)
    ]);
    const wireGeo = new THREE.TubeGeometry(wireCurve, 16, 0.008, 8, false);
    const wire = new THREE.Mesh(wireGeo, wireMat);
    modelGroup.add(wire);
  }

  /* Water Circulation Animated Particles */
  function buildWaterParticles() {
    const particleCount = 60;
    const pGeo = new THREE.SphereGeometry(0.016, 8, 8);
    const pMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });

    waterParticles = [];
    for (let i = 0; i < particleCount; i++) {
      const mesh = new THREE.Mesh(pGeo, pMat);
      mesh.position.set(0, -10, 0);
      modelGroup.add(mesh);
      waterParticles.push({
        mesh: mesh,
        progress: (i / particleCount),
        speed: 0.0035 + Math.random() * 0.0015
      });
    }
  }

  function animate(time) {
    requestAnimationFrame(animate);

    if (controls) controls.update();

    // Cinematic Video Auto-Orbit
    if (isPlaying && currentView === 'orbit') {
      orbitTime += 0.007;
      const angle = (orbitTime % (Math.PI * 2));
      const radius = 7.2;
      camera.position.x = Math.sin(angle) * radius;
      camera.position.z = Math.cos(angle) * radius;
      camera.position.y = 2.0 + Math.sin(angle * 2) * 0.6;
      camera.lookAt(0.3, 0.1, 0);

      const progress = (orbitTime % (Math.PI * 2)) / (Math.PI * 2);
      updateVideoScrubber(progress);
    } else if (currentView !== 'manual') {
      camera.position.lerp(new THREE.Vector3(targetCamPos.x, targetCamPos.y, targetCamPos.z), 0.05);
      if (controls) {
        controls.target.lerp(new THREE.Vector3(targetLookAt.x, targetLookAt.y, targetLookAt.z), 0.05);
      }
    }

    // Water Circulation Particle Animation
    if (isWaterFlowing && waterParticles.length > 0) {
      const tierLength = 3.92;
      waterParticles.forEach(p => {
        p.progress += p.speed;
        if (p.progress > 1) p.progress = 0;

        const globalProg = p.progress * 4;
        const tier = Math.floor(globalProg);
        const subProg = globalProg - tier;

        const tY = [1.35, 0.45, -0.45, -1.35][tier];
        const tZ = [0.85, -0.85, 0.85, -0.85][tier];
        const isForward = (tier % 2 === 0);

        const px = isForward ? (tierLength / 2 - subProg * tierLength) : (-tierLength / 2 + subProg * tierLength);
        p.mesh.position.set(px, tY - 0.02, tZ);
      });
    }

    if (renderer && scene && camera) {
      renderer.render(scene, camera);
    }
  }

  function setupUI() {
    // 1. Play / Pause Toggle
    const playBtn = document.getElementById('btnVideoPlay');
    if (playBtn) {
      playBtn.addEventListener('click', () => {
        isPlaying = !isPlaying;
        playBtn.innerHTML = isPlaying
          ? '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg> Pause 3D Video'
          : '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21 5 3"/></svg> Play 3D Video';
      });
    }

    // 2. Camera Preset Views
    const presetPills = document.querySelectorAll('.cam-preset-btn');
    presetPills.forEach(pill => {
      pill.addEventListener('click', () => {
        const view = pill.getAttribute('data-view');
        currentView = view;
        setActivePresetBtn(view);

        if (view === 'orbit') {
          isPlaying = true;
          if (controls) controls.target.set(0.3, 0.1, 0);
        } else if (PRESETS[view]) {
          isPlaying = false;
          targetCamPos = { ...PRESETS[view] };
          targetLookAt = { x: PRESETS[view].tx, y: PRESETS[view].ty, z: PRESETS[view].tz };
        }
      });
    });

    // 3. Water Circulation Flow Toggle
    const waterBtn = document.getElementById('btnToggleWaterFlow');
    if (waterBtn) {
      waterBtn.addEventListener('click', () => {
        isWaterFlowing = !isWaterFlowing;
        waterParticles.forEach(wp => { wp.mesh.visible = isWaterFlowing; });
        waterBtn.classList.toggle('active', isWaterFlowing);
      });
    }

    // 4. Mode Tabs: 3D Video vs SolidWorks CAD Screenshot
    const btnTab3D = document.getElementById('btnTab3DVideo');
    const btnTabCAD = document.getElementById('btnTabCadPhoto');
    const threeWrapper = document.getElementById('threeVideoWrapper');
    const photoWrapper = document.getElementById('staticCadPhotoWrapper');

    function switchTo3DVideo() {
      if (threeWrapper && photoWrapper) {
        threeWrapper.style.display = 'block';
        photoWrapper.style.display = 'none';
        if (btnTab3D) btnTab3D.classList.add('active');
        if (btnTabCAD) btnTabCAD.classList.remove('active');
        isPlaying = true;
        forceResize();
        setTimeout(forceResize, 50);
      }
    }

    function switchToCADScreenshot() {
      if (threeWrapper && photoWrapper) {
        threeWrapper.style.display = 'none';
        photoWrapper.style.display = 'flex';
        if (btnTabCAD) btnTabCAD.classList.add('active');
        if (btnTab3D) btnTab3D.classList.remove('active');
      }
    }

    if (btnTab3D) btnTab3D.addEventListener('click', switchTo3DVideo);
    if (btnTabCAD) btnTabCAD.addEventListener('click', switchToCADScreenshot);

    window.show3DVideoMode = switchTo3DVideo;
    window.showCADScreenshotMode = switchToCADScreenshot;

    // 5. Fullscreen Toggle with Complete Multi-Frame Resize & Vendor Prefixes
    const fsBtn = document.getElementById('btnVideoFullscreen');
    const videoCard = document.querySelector('.viewer-card') || document.querySelector('.hero-cad-card');

    function isFsActive() {
      return !!(document.fullscreenElement || document.webkitFullscreenElement || document.mozFullScreenElement || document.msFullscreenElement);
    }

    function toggleFullscreen() {
      if (!videoCard) return;
      if (!isFsActive()) {
        const req = videoCard.requestFullscreen || videoCard.webkitRequestFullscreen || videoCard.mozRequestFullScreen || videoCard.msRequestFullscreen;
        if (req) {
          req.call(videoCard).catch(() => {});
        }
      } else {
        const exit = document.exitFullscreen || document.webkitExitFullscreen || document.mozCancelFullScreen || document.msExitFullscreen;
        if (exit) {
          exit.call(document).catch(() => {});
        }
      }
    }

    if (fsBtn && videoCard) {
      fsBtn.addEventListener('click', toggleFullscreen);
    }

    function onFullscreenChange() {
      const isFs = isFsActive();
      if (fsBtn) {
        if (isFs) {
          fsBtn.innerHTML = 'Exit fullscreen';
          fsBtn.classList.add('active');
          fsBtn.setAttribute('title', 'Exit Fullscreen View');
        } else {
          fsBtn.innerHTML = 'Fullscreen';
          fsBtn.classList.remove('active');
          fsBtn.setAttribute('title', 'Fullscreen View');
        }
      }

      forceResize();
      setTimeout(forceResize, 50);
      setTimeout(forceResize, 150);
      setTimeout(forceResize, 300);
      setTimeout(forceResize, 600);
    }

    ['fullscreenchange', 'webkitfullscreenchange', 'mozfullscreenchange', 'MSFullscreenChange'].forEach(ev => {
      document.addEventListener(ev, onFullscreenChange);
    });
  }

  function setActivePresetBtn(view) {
    const presetPills = document.querySelectorAll('.cam-preset-btn');
    presetPills.forEach(p => {
      p.classList.toggle('active', p.getAttribute('data-view') === view);
    });
  }

  function updateVideoScrubber(progress) {
    const bar = document.getElementById('videoScrubberProgress');
    const timeLabel = document.getElementById('videoTimecode');
    if (bar) {
      bar.style.width = (progress * 100).toFixed(1) + '%';
    }
    if (timeLabel) {
      const curSec = Math.floor(progress * ORBIT_CYCLE_SECONDS);
      const totalSec = ORBIT_CYCLE_SECONDS;
      const curStr = curSec < 10 ? '0' + curSec : '' + curSec;
      const totStr = totalSec < 10 ? '0' + totalSec : '' + totalSec;
      timeLabel.textContent = `00:${curStr} / 00:${totStr}`;
    }
  }

  function showFallback(container) {
    const photoWrapper = document.getElementById('staticCadPhotoWrapper');
    const threeWrapper = document.getElementById('threeVideoWrapper');
    const btnTab3D = document.getElementById('btnTab3DVideo');
    const btnTabCAD = document.getElementById('btnTabCadPhoto');
    if (photoWrapper && threeWrapper) {
      threeWrapper.style.display = 'none';
      photoWrapper.style.display = 'flex';
      if (btnTabCAD) btnTabCAD.classList.add('active');
      if (btnTab3D) btnTab3D.classList.remove('active');
    }
  }

  function setupControls() {}

  // Global export
  window.SmartHydro3D = {
    forceResize: forceResize
  };
})();
