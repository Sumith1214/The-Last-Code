/**
 * renderer3d.js
 * Real-time Three.js 3D WebGL Gothic Mansion Renderer for THE LAST CODE.
 * Keeps full compatibility with the 0..100 room coordinate space, all 9 floors,
 * staircases, locked doors, Day 1 Forgotten Library, rain, lightning, and saves.
 */

import * as THREE from './vendor/three.module.min.js';
import { Textures3D } from './textures3d.js';
import { HorrorManager } from './horror.js';
import { Movement } from './movement.js';
import { AudioSystem } from './audio.js';

export const Renderer3D = (() => {
  let glRenderer = null;
  let scene = null;
  let camera = null;
  let canvasEl = null;

  let roomGroup = null;
  let builtRoomId = null;
  let playerGroup = null;
  let playerParts = {};
  let playerLantern = null;
  let candleFlames = [];
  let markerMeshes = [];
  let lightningLight = null;
  let rainPoints = null;
  let dustPoints = null;

  let cameraMode = 'third'; // 'third' | 'first'
  let camYaw = 0;           // manual mouse-drag look offset in radians
  let currentCamYaw = 0;    // smoothed world camera yaw following the character
  let smoothPlayerYaw = 0;  // smoothed character facing yaw
  let camPitch = 0.24;      // vertical look offset
  let dragging = false;
  let lookPointerId = null;
  let lastPtr = { x: 0, y: 0 };
  let isPortraitView = false;

  function lerpAngle(a, b, t) {
    let diff = ((b - a + Math.PI) % (Math.PI * 2)) - Math.PI;
    if (diff < -Math.PI) diff += Math.PI * 2;
    return a + diff * t;
  }

  let nextFlashTimer = 14;
  let flashIntensity = 0;
  let fadeEl = null;
  let promptEl = null;

  // Dynamic room scale: Ground Floor Hall is massive (24m × 26m × 8.0m) with horror paintings between every door!
  function getRoomDims(room) {
    if (room && room.id === 'ground_floor_hall') return { W: 24.0, D: 26.0, H: 8.0 };
    return { W: 13.6, D: 11.4, H: 5.4 };
  }
  function toWorldX(px, room) {
    const { W } = getRoomDims(room);
    return ((px - 50) / 100) * (W - 2.0);
  }
  function toWorldZ(py, room) {
    const { D } = getRoomDims(room);
    return ((py - 68) / 50) * (D - 2.2);
  }

  function init(canvas) {
    canvasEl = canvas;
    glRenderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    glRenderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    glRenderer.shadowMap.enabled = true;
    glRenderer.shadowMap.type = THREE.PCFSoftShadowMap;
    glRenderer.toneMapping = THREE.ACESFilmicToneMapping;
    glRenderer.toneMappingExposure = 1.24;

    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x06070c);
    scene.fog = new THREE.FogExp2(0x07080e, 0.045);

    camera = new THREE.PerspectiveCamera(58, 16 / 9, 0.1, 80);

    // Balanced moody horror lighting: dark atmosphere, yet walls, doors & character stay clearly visible
    const hemi = new THREE.HemisphereLight(0x6d82b0, 0x35251e, 0.68);
    scene.add(hemi);

    lightningLight = new THREE.DirectionalLight(0xc8dcff, 0);
    lightningLight.position.set(4, 12, -10);
    scene.add(lightningLight);

    // Build reusable articulated 3D Player Character
    buildPlayerModel();
    scene.add(playerGroup);

    // Build floating 3D dust motes & exterior rain particles
    buildParticles();

    // Ensure HTML floating [E] prompt & transition fade overlay exist
    promptEl = document.getElementById('prompt-3d');
    if (!promptEl) {
      promptEl = document.createElement('div');
      promptEl.id = 'prompt-3d';
      promptEl.className = 'prompt-3d hidden';
      document.getElementById('screen-game').appendChild(promptEl);
    }
    fadeEl = document.getElementById('fade-3d');
    if (!fadeEl) {
      fadeEl = document.createElement('div');
      fadeEl.id = 'fade-3d';
      fadeEl.className = 'fade-3d';
      document.getElementById('screen-game').appendChild(fadeEl);
    }

    // Multi-touch safe camera look drag (uses pointerId so 1 thumb moves D-pad while 2nd thumb looks!)
    canvas.addEventListener('pointerdown', (e) => {
      if (lookPointerId !== null) return;
      lookPointerId = e.pointerId;
      dragging = true;
      lastPtr = { x: e.clientX, y: e.clientY };
    });
    window.addEventListener('pointermove', (e) => {
      if (!dragging || e.pointerId !== lookPointerId) return;
      const dx = e.clientX - lastPtr.x;
      const dy = e.clientY - lastPtr.y;
      lastPtr = { x: e.clientX, y: e.clientY };
      camYaw -= dx * 0.0055;
      // Wide vertical tilt: look UP at stairs/plaques/ceiling (-0.75) or DOWN at floor (+1.15)
      camPitch = Math.max(-0.75, Math.min(1.15, camPitch + dy * 0.0055));
    });
    const endLook = (e) => {
      if (e.pointerId === lookPointerId) {
        dragging = false;
        lookPointerId = null;
      }
    };
    window.addEventListener('pointerup', endLook);
    window.addEventListener('pointercancel', endLook);

    // Scroll wheel smoothly tilts camera up/down
    canvas.addEventListener('wheel', (e) => {
      e.preventDefault();
      camPitch = Math.max(-0.75, Math.min(1.15, camPitch + Math.sign(e.deltaY) * 0.08));
    }, { passive: false });

    // Keyboard tilt: R / PageUp = look UP, F / PageDown = look DOWN
    window.addEventListener('keydown', (e) => {
      const k = e.key.toLowerCase();
      if (k === 'r' || k === 'pageup') camPitch = Math.max(-0.75, camPitch - 0.08);
      if (k === 'f' || k === 'pagedown') camPitch = Math.min(1.15, camPitch + 0.08);
    });

    handleResize();
    window.addEventListener('resize', handleResize);
  }

  function handleResize() {
    if (!glRenderer || !canvasEl) return;
    const parent = canvasEl.parentElement;
    const w = Math.max(320, parent.clientWidth || window.innerWidth);
    const h = Math.max(240, parent.clientHeight || window.innerHeight);
    const aspect = w / h;
    isPortraitView = aspect < 0.85;
    // Automatically widen FOV on portrait phones so both walls, plaques & doors fit cleanly!
    camera.fov = isPortraitView ? 78 : aspect < 1.2 ? 68 : 58;
    camera.aspect = aspect;
    camera.updateProjectionMatrix();
    glRenderer.setSize(w, h, false);
  }

  function toggleCameraMode() {
    cameraMode = cameraMode === 'third' ? 'first' : 'third';
    playerGroup.visible = cameraMode === 'third';
    camPitch = cameraMode === 'first' ? 0.04 : 0.24;
    return cameraMode;
  }

  function getCameraMode() {
    return cameraMode;
  }

  function triggerTransitionFade() {
    if (!fadeEl) return;
    fadeEl.style.opacity = '1';
    setTimeout(() => { fadeEl.style.opacity = '0'; }, 140);
  }

  function buildPlayerModel() {
    playerGroup = new THREE.Group();
    const matHoodie = new THREE.MeshStandardMaterial({ color: 0x3a4152, roughness: 0.85 });
    const matPants = new THREE.MeshStandardMaterial({ color: 0x161820, roughness: 0.9 });
    const matSkin = new THREE.MeshStandardMaterial({ color: 0xd9b79f, roughness: 0.7 });
    const matHair = new THREE.MeshStandardMaterial({ color: 0x1a1414, roughness: 0.85 });
    const matPack = new THREE.MeshStandardMaterial({ color: 0x4b2e1e, roughness: 0.8 });

    const leftLeg = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.48, 6, 8), matPants);
    leftLeg.position.set(-0.14, 0.36, 0);
    leftLeg.castShadow = true;

    const rightLeg = leftLeg.clone();
    rightLeg.position.x = 0.14;

    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.68, 0.3), matHoodie);
    torso.position.set(0, 1.0, 0);
    torso.castShadow = true;

    const backpack = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.44, 0.2), matPack);
    backpack.position.set(0, 1.02, 0.22);
    backpack.castShadow = true;

    const leftArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.08, 0.44, 6, 8), matHoodie);
    leftArm.position.set(-0.34, 1.0, 0);

    const rightArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.08, 0.44, 6, 8), matHoodie);
    rightArm.position.set(0.34, 1.0, 0);

    // Handheld glowing lantern — larger bright warm light illuminating character & nearby doors
    const lanternMesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.11, 12, 12),
      new THREE.MeshBasicMaterial({ color: 0xffe49e })
    );
    lanternMesh.position.set(0.36, 0.82, -0.26);

    playerLantern = new THREE.PointLight(0xffcb78, 8.5, 14.5, 1.35);
    playerLantern.position.set(0.36, 1.35, -0.4);
    playerLantern.castShadow = false;

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.22, 16, 16), matSkin);
    head.position.set(0, 1.56, 0);
    head.castShadow = true;

    const hair = new THREE.Mesh(new THREE.SphereGeometry(0.235, 14, 14, 0, Math.PI * 2, 0, Math.PI * 0.62), matHair);
    hair.position.set(0, 1.58, 0.02);

    playerGroup.add(leftLeg, rightLeg, torso, backpack, leftArm, rightArm, head, hair, lanternMesh, playerLantern);
    playerParts = { leftLeg, rightLeg, leftArm, rightArm };
  }

  function buildParticles() {
    // Removed blocky square indoor dust/rain particle dots for a crisp, clean horror view.
    dustPoints = null;
    rainPoints = null;
  }

  /* ---------- Reusable 3D Furniture Builders ---------- */
  function addCandle(parent, x, y, z, intensity = 2.6, dist = 7) {
    const wax = new THREE.Mesh(
      new THREE.CylinderGeometry(0.055, 0.065, 0.28, 10),
      new THREE.MeshStandardMaterial({ color: 0xeae0c8, roughness: 0.6 })
    );
    wax.position.set(x, y + 0.14, z);
    parent.add(wax);

    const flame = new THREE.Mesh(
      new THREE.ConeGeometry(0.045, 0.14, 8),
      new THREE.MeshBasicMaterial({ color: 0xffd270 })
    );
    flame.position.set(x, y + 0.34, z);
    parent.add(flame);

    const light = new THREE.PointLight(0xffa94d, intensity, dist, 1.8);
    light.position.set(x, y + 0.45, z);
    parent.add(light);

    candleFlames.push({ flame, light, baseIntensity: intensity, phase: Math.random() * 10 });
  }

  function addFramedPainting(parent, x, y, z, rotY, w, h, imgUrl) {
    const frameMat = new THREE.MeshStandardMaterial({ color: 0x8b6936, metalness: 0.55, roughness: 0.45 });
    const frame = new THREE.Mesh(new THREE.BoxGeometry(w + 0.22, h + 0.22, 0.1), frameMat);
    frame.position.set(x, y, z);
    frame.rotation.y = rotY;
    parent.add(frame);

    const art = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshStandardMaterial({ map: Textures3D.getImageTexture(imgUrl), roughness: 0.7 })
    );
    art.position.set(x, y, z);
    art.rotation.y = rotY;
    art.translateZ(0.058);
    parent.add(art);
  }

  function addArchedDoor(parent, x, z, rotY, isLocked = false, isIron = false, levelNum = null, customPlaque = null) {
    const grp = new THREE.Group();
    grp.position.set(x, 0, z);
    grp.rotation.y = rotY;

    const dw = isIron ? 3.8 : 1.95;
    const dh = isIron ? 4.3 : 3.15;
    const frameMat = new THREE.MeshStandardMaterial({ color: isIron ? 0x20232b : 0x382318, roughness: 0.75, metalness: isIron ? 0.65 : 0.1 });
    const panelMat = new THREE.MeshStandardMaterial({ color: isIron ? 0x16181f : 0x4b2a1c, roughness: 0.72, metalness: isIron ? 0.6 : 0.1 });

    // Frame posts & lintel
    const leftPost = new THREE.Mesh(new THREE.BoxGeometry(0.28, dh + 0.15, 0.34), frameMat);
    leftPost.position.set(-(dw / 2 + 0.1), (dh + 0.15) / 2, 0);
    const rightPost = leftPost.clone();
    rightPost.position.x = dw / 2 + 0.1;
    const topLintel = new THREE.Mesh(new THREE.BoxGeometry(dw + 0.52, 0.32, 0.36), frameMat);
    topLintel.position.set(0, dh + 0.12, 0);

    const doorPanel = new THREE.Mesh(new THREE.BoxGeometry(dw, dh, 0.18), panelMat);
    doorPanel.position.set(0, dh / 2, 0);

    // Ornate iron bars on monumental Escape Gate
    if (isIron) {
      const goldTrim = new THREE.MeshStandardMaterial({ color: 0xe6be62, metalness: 0.8, roughness: 0.25 });
      for (let bx = -1.35; bx <= 1.35; bx += 0.54) {
        const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, dh - 0.15, 8), goldTrim);
        bar.position.set(bx, dh / 2, 0.11);
        grp.add(bar);
      }
      const centerBar = new THREE.Mesh(new THREE.BoxGeometry(0.14, dh, 0.22), frameMat);
      centerBar.position.set(0, dh / 2, 0.06);
      grp.add(centerBar);
    } else {
      const handle = new THREE.Mesh(
        new THREE.SphereGeometry(0.09, 10, 10),
        new THREE.MeshStandardMaterial({ color: 0xf0c665, metalness: 0.82, roughness: 0.22 })
      );
      handle.position.set(dw * 0.32, 1.32, 0.14);
      grp.add(handle);
    }

    // Gold & Black LEVEL Number Plaque OR custom Nameplate (e.g., PERSONAL DOOR)
    const isPersonalDoor = customPlaque && customPlaque[0] === 'PERSONAL';
    if (levelNum !== null || customPlaque) {
      const plaqueTex = customPlaque
        ? Textures3D.getNamePlaque(customPlaque[0], customPlaque[1] || '')
        : Textures3D.getDoorPlaque(levelNum);
      const pw = customPlaque ? 1.56 : 1.18;
      const plaque = new THREE.Mesh(
        new THREE.BoxGeometry(pw, 0.62, 0.08),
        [
          new THREE.MeshStandardMaterial({ color: 0x090707 }),
          new THREE.MeshStandardMaterial({ color: 0x090707 }),
          new THREE.MeshStandardMaterial({ color: 0x090707 }),
          new THREE.MeshStandardMaterial({ color: 0x090707 }),
          new THREE.MeshBasicMaterial({ map: plaqueTex }),
          new THREE.MeshStandardMaterial({ color: 0x090707 })
        ]
      );
      plaque.position.set(0, dh + 0.62, 0.08);
      grp.add(plaque);

      // Only add top sconce bulb/light for non-Personal doors (keep Personal Door completely clean with zero top effect!)
      if (!isPersonalDoor) {
        const doorLightColor = isLocked ? 0xff9a44 : 0xffe08a;
        const sconceLight = new THREE.PointLight(doorLightColor, isLocked ? 2.6 : 4.2, 7.2, 1.4);
        sconceLight.position.set(0, dh + 0.52, 0.92);
        grp.add(sconceLight);
        const bulb = new THREE.Mesh(
          new THREE.SphereGeometry(0.11, 10, 10),
          new THREE.MeshBasicMaterial({ color: isLocked ? 0xffc478 : 0xfff3c4 })
        );
        bulb.position.set(0, dh + 0.22, 0.36);
        grp.add(bulb);
        candleFlames.push({ flame: bulb, light: sconceLight, baseIntensity: isLocked ? 2.6 : 4.2, phase: (levelNum || 10) * 1.3 });
      }
    }

    // Seal ring (skip on Personal Door so front looks completely clean!)
    if (!isPersonalDoor) {
      const sealColor = isLocked ? 0xd43030 : 0x34d399;
      const seal = new THREE.Mesh(
        new THREE.TorusGeometry(isIron ? 0.34 : 0.2, 0.032, 8, 22),
        new THREE.MeshBasicMaterial({ color: sealColor })
      );
      seal.position.set(0, isIron ? 2.3 : 2.15, 0.14);
      grp.add(seal);
    }

    grp.add(leftPost, rightPost, topLintel, doorPanel);
    parent.add(grp);
  }

  function addCodeMachinePedestal(parent, x, z, powered = false) {
    const grp = new THREE.Group();
    grp.position.set(x, 0, z);
    grp.rotation.y = Math.PI; // Faces inward into the Grand Hall

    const body = new THREE.Mesh(
      new THREE.BoxGeometry(0.85, 1.55, 0.55),
      new THREE.MeshStandardMaterial({ color: 0x22242c, metalness: 0.65, roughness: 0.4 })
    );
    body.position.set(0, 0.78, 0);
    const screen = new THREE.Mesh(
      new THREE.PlaneGeometry(0.68, 0.42),
      new THREE.MeshBasicMaterial({ map: Textures3D.getKeypadScreen(powered) })
    );
    screen.position.set(0, 1.32, 0.285);
    const glow = new THREE.PointLight(powered ? 0x34d399 : 0xc93838, powered ? 4.0 : 2.4, 5.5, 1.5);
    glow.position.set(0, 1.45, 0.75);
    grp.add(body, screen, glow);
    parent.add(grp);
    candleFlames.push({ flame: screen, light: glow, baseIntensity: powered ? 4.0 : 2.4, phase: 7.7 });
  }

  function addBookshelf(parent, x, z, rotY, width = 2.4) {
    const grp = new THREE.Group();
    grp.position.set(x, 0, z);
    grp.rotation.y = rotY;
    const wood = new THREE.MeshStandardMaterial({ color: 0x2b1b13, roughness: 0.88 });
    const body = new THREE.Mesh(new THREE.BoxGeometry(width, 3.9, 0.6), wood);
    body.position.set(0, 1.95, 0);
    body.castShadow = true;
    grp.add(body);

    const bookColors = [0x611e24, 0x22384f, 0x3e2d1e, 0x2f4332, 0x4c2b4f, 0x70512c];
    for (let s = 0; s < 4; s++) {
      const sy = 0.68 + s * 0.85;
      const count = Math.floor(width * 3.8);
      for (let b = 0; b < count; b++) {
        const bw = 0.14 + Math.random() * 0.08;
        const bh = 0.42 + Math.random() * 0.2;
        const book = new THREE.Mesh(
          new THREE.BoxGeometry(bw, bh, 0.34),
          new THREE.MeshStandardMaterial({ color: bookColors[(b + s) % bookColors.length], roughness: 0.82 })
        );
        book.position.set(-width / 2 + 0.22 + b * (width - 0.44) / count, sy + bh / 2, 0.22);
        grp.add(book);
      }
    }
    parent.add(grp);
  }

  // Smooth manual staircase height calculator for Ground Floor Grand Staircase (24×26m hall!)
  function getStairElevation(room, wx, wz) {
    if (!room || room.id !== 'ground_floor_hall') return 0;
    // Staircase spans X: -1.6..+1.6, starts climbing at wz = -6.0, reaches top landing at wz = -10.2 (y = 2.4m)
    if (Math.abs(wx) <= 1.65 && wz <= -6.0) {
      const t = Math.max(0, Math.min(1, (-6.0 - wz) / 4.2));
      return t * 2.4;
    }
    return 0;
  }

  function addGrandStaircaseWithLanding(parent) {
    const grp = new THREE.Group();
    const wood = new THREE.MeshStandardMaterial({ color: 0x3b2316, roughness: 0.8 });
    const rail = new THREE.MeshStandardMaterial({ color: 0x24140d, roughness: 0.76 });
    const goldTrim = new THREE.MeshStandardMaterial({ color: 0xd4ad52, metalness: 0.75, roughness: 0.3 });

    const steps = 10;
    for (let i = 0; i < steps; i++) {
      const frac = (i + 1) / steps;
      const stepH = frac * 2.4;
      const stepZ = -6.0 - i * 0.42;
      const step = new THREE.Mesh(new THREE.BoxGeometry(3.0, stepH, 0.44), wood);
      step.position.set(0, stepH / 2, stepZ);
      step.receiveShadow = true;
      grp.add(step);

      const trim = new THREE.Mesh(new THREE.BoxGeometry(3.02, 0.04, 0.05), goldTrim);
      trim.position.set(0, stepH, stepZ + 0.21);
      grp.add(trim);
    }

    // Elevated 1st Floor Landing Platform (clear Z-offset off back wall so zero z-fighting!)
    const landing = new THREE.Mesh(new THREE.BoxGeometry(4.8, 2.4, 2.4), wood);
    landing.position.set(0, 1.2, -11.4);
    landing.receiveShadow = true;
    grp.add(landing);

    [-1.5, 1.5].forEach(rx => {
      const bottomPost = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.5, 0.16), rail);
      bottomPost.position.set(rx, 0.75, -5.85);
      const topPost = new THREE.Mesh(new THREE.BoxGeometry(0.16, 3.6, 0.16), rail);
      topPost.position.set(rx, 1.8, -10.25);
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.11, 4.95), rail);
      bar.position.set(rx, 2.25, -8.05);
      bar.rotation.x = 0.50;
      grp.add(bottomPost, topPost, bar);
    });

    // Gold-plated PERSONAL DOOR with clean 0.28m clearance from back wall (ZERO sizzling / z-fighting!)
    const doorGrp = new THREE.Group();
    doorGrp.position.set(0, 2.4, -12.68);
    addArchedDoor(doorGrp, 0, 0, 0, false, false, null, ['PERSONAL', 'DOOR']);
    grp.add(doorGrp);

    parent.add(grp);
  }

  function addStaircase(parent, x, z, rotY, goingUp = true) {
    const grp = new THREE.Group();
    grp.position.set(x, 0, z);
    grp.rotation.y = rotY;
    const wood = new THREE.MeshStandardMaterial({ color: 0x382218, roughness: 0.82 });
    const rail = new THREE.MeshStandardMaterial({ color: 0x22140f, roughness: 0.78 });

    const steps = 9;
    for (let i = 0; i < steps; i++) {
      const step = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.22, 0.44), wood);
      const sy = goingUp ? (0.18 + i * 0.32) : (0.18 + (steps - i) * 0.22);
      step.position.set(0, sy * 0.75, -i * 0.42);
      step.castShadow = true;
      grp.add(step);
    }
    // Side railings
    [-1.1, 1.1].forEach(rx => {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.6, 0.14), rail);
      post.position.set(rx, 0.8, 0.2);
      grp.add(post);
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 4.1), rail);
      bar.position.set(rx, goingUp ? 2.1 : 1.5, -1.7);
      bar.rotation.x = goingUp ? 0.52 : -0.32;
      grp.add(bar);
    });
    parent.add(grp);
  }

  function addWindow(parent, x, y, z, w = 2.6, h = 3.6) {
    const glass = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ map: Textures3D.getMoonWindow() })
    );
    glass.position.set(x, y, z);
    parent.add(glass);

    // Moonlight shaft beam spilling onto floor
    const beam = new THREE.Mesh(
      new THREE.PlaneGeometry(w * 1.15, 5.2),
      new THREE.MeshBasicMaterial({ color: 0x7ca6e8, transparent: true, opacity: 0.08, side: THREE.DoubleSide, depthWrite: false })
    );
    beam.position.set(x, y - 1.3, z + 2.1);
    beam.rotation.x = -0.68;
    parent.add(beam);
  }

  function buildRoomShell(room) {
    const { W, D, H } = getRoomDims(room);

    // Floor
    const hasBlood = room.id === 'ground_floor_hall';
    const floorMat = new THREE.MeshStandardMaterial({ map: Textures3D.getFloorWood(hasBlood), roughness: 0.85 });
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(W, D), floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    roomGroup.add(floor);

    // Ceiling
    const ceil = new THREE.Mesh(
      new THREE.PlaneGeometry(W, D),
      new THREE.MeshStandardMaterial({ color: 0x090708, roughness: 0.96 })
    );
    ceil.position.y = H;
    ceil.rotation.x = Math.PI / 2;
    roomGroup.add(ceil);

    // Walls — unique atmospheric color per Day room
    const wallTints = {
      floor_1_bedroom: '#1e1922',
      level_1_library: '#1c1816',
      level_2_locked_bedroom: '#23161b',
      level_3_basement: '#111a1c',
      level_4_corridor: '#1a1114',
      level_5_lab: '#101d19',
      level_6_attic: '#241c14',
      level_7_chapel: '#1a1524',
      level_8_shadow: '#121218',
      level_9_secret: '#220e12'
    };
    const wallTint = wallTints[room.id] || '#1b1416';
    const backWall = new THREE.Mesh(new THREE.PlaneGeometry(W, H), new THREE.MeshStandardMaterial({ map: Textures3D.getWallpaper(wallTint, false), roughness: 0.9 }));
    backWall.position.set(0, H / 2, -D / 2);
    backWall.receiveShadow = true;
    roomGroup.add(backWall);

    const leftWall = new THREE.Mesh(new THREE.PlaneGeometry(D, H), new THREE.MeshStandardMaterial({ map: Textures3D.getWallpaper(wallTint, false), roughness: 0.9 }));
    leftWall.position.set(-W / 2, H / 2, 0);
    leftWall.rotation.y = Math.PI / 2;
    roomGroup.add(leftWall);

    const rightWall = new THREE.Mesh(new THREE.PlaneGeometry(D, H), new THREE.MeshStandardMaterial({ map: Textures3D.getWallpaper(wallTint, true), roughness: 0.9 }));
    rightWall.position.set(W / 2, H / 2, 0);
    rightWall.rotation.y = -Math.PI / 2;
    roomGroup.add(rightWall);

    // Wood ceiling beams
    const beamMat = new THREE.MeshStandardMaterial({ color: 0x1d130e, roughness: 0.9 });
    for (let bz = -4; bz <= 4; bz += 4) {
      const beam = new THREE.Mesh(new THREE.BoxGeometry(W, 0.34, 0.38), beamMat);
      beam.position.set(0, H - 0.17, bz);
      roomGroup.add(beam);
    }

    // Center crimson carpet runner
    if (room.id !== 'level_1_library') {
      const carpet = new THREE.Mesh(new THREE.PlaneGeometry(3.2, D - 1.2), new THREE.MeshStandardMaterial({ map: Textures3D.getCarpet(), roughness: 0.95 }));
      carpet.rotation.x = -Math.PI / 2;
      carpet.position.set(0, 0.015, 0);
      roomGroup.add(carpet);
    }

    // Front wall hint (behind camera so 1st-person turn around still looks solid)
    const frontWall = new THREE.Mesh(new THREE.PlaneGeometry(W, H), new THREE.MeshStandardMaterial({ map: Textures3D.getWallpaper(wallTint, false), roughness: 0.9 }));
    frontWall.position.set(0, H / 2, D / 2);
    frontWall.rotation.y = Math.PI;
    roomGroup.add(frontWall);
  }

  function buildRoomDetails(room) {
    // 1. 1st Floor Personal Bedroom (Safe Room) — clean window without harsh beam effect
    if (room.id === 'floor_1_bedroom') {
      const glass = new THREE.Mesh(
        new THREE.PlaneGeometry(2.5, 3.3),
        new THREE.MeshBasicMaterial({ map: Textures3D.getMoonWindow() })
      );
      glass.position.set(0, 2.75, -5.62);
      roomGroup.add(glass);
      addFramedPainting(roomGroup, -3.55, 2.65, -5.58, 0, 1.65, 1.65, 'assets/objects/chapter1-painting.jpg');

      // 3D Bed (left)
      const bedWood = new THREE.MeshStandardMaterial({ color: 0x3b2316, roughness: 0.8 });
      const blanket = new THREE.MeshStandardMaterial({ color: 0x5c181d, roughness: 0.9 });
      const pillowMat = new THREE.MeshStandardMaterial({ color: 0xd8cdb8, roughness: 0.95 });
      const bedFrame = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.55, 3.2), bedWood);
      bedFrame.position.set(-4.1, 0.28, -1.6);
      const mattress = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.32, 3.0), blanket);
      mattress.position.set(-4.1, 0.68, -1.55);
      const headboard = new THREE.Mesh(new THREE.BoxGeometry(2.55, 1.65, 0.18), bedWood);
      headboard.position.set(-4.1, 0.85, -3.2);
      const pillow = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.22, 0.65), pillowMat);
      pillow.position.set(-4.1, 0.92, -2.5);
      roomGroup.add(bedFrame, mattress, headboard, pillow);

      // Puzzle Assembly Desk (right)
      const desk = new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.16, 1.4), bedWood);
      desk.position.set(3.4, 1.05, -2.4);
      const deskBase = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.0, 1.15), new THREE.MeshStandardMaterial({ color: 0x26160e, roughness: 0.85 }));
      deskBase.position.set(3.4, 0.5, -2.4);
      const puzzleSheet = new THREE.Mesh(
        new THREE.PlaneGeometry(1.1, 0.78),
        new THREE.MeshStandardMaterial({ map: Textures3D.getImageTexture('assets/objects/puzzle-piece-1.jpg') })
      );
      puzzleSheet.rotation.x = -Math.PI / 2;
      puzzleSheet.position.set(3.2, 1.14, -2.4);
      roomGroup.add(desk, deskBase, puzzleSheet);

      addCandle(roomGroup, 4.3, 1.13, -2.7, 3.2, 8);
      addCandle(roomGroup, -2.2, 0.85, -3.1, 2.2, 7);
      // Bedroom exit door with clean wall clearance & steady gold PERSONAL DOOR nameplate
      addArchedDoor(roomGroup, 0, 5.42, Math.PI, false, false, null, ['PERSONAL', 'DOOR']);
      return;
    }

    // 2. Ground Floor Grand Hall — HUGE 24×26×8.0m Hall + Horror Paintings Between EVERY Room Door!
    if (room.id === 'ground_floor_hall') {
      const { W, D } = getRoomDims(room);
      const halfW = W / 2 - 0.24;
      const halfD = D / 2 - 0.24;

      // Manual climbable 3D Grand Staircase leading up to elevated 1st Floor PERSONAL DOOR!
      addGrandStaircaseWithLanding(roomGroup);
      // Haunting Victorian Ghost Portraits flanking the staircase (clean — zero portal rings!)
      addFramedPainting(roomGroup, -6.4, 2.55, -halfD + 0.08, 0, 2.4, 3.2, 'assets/objects/ghost-painting-3.jpg');
      addFramedPainting(roomGroup, 6.4, 2.55, -halfD + 0.08, 0, 2.4, 3.2, 'assets/objects/ghost-painting-1.jpg');

      const zSlots = [-8.4, -4.2, 0.0, 4.2, 8.4];
      const gapZs = [-6.3, -2.1, 2.1, 6.3];
      const ghostGallery = [
        'assets/objects/ghost-painting-3.jpg', // Weeping Ghost Woman
        'assets/objects/ghost-painting-1.jpg', // Faceless Shadow Man
        'assets/objects/ghost-painting-2.jpg', // Ghost Child with Candle
        'assets/objects/chapter1-painting.jpg' // Cloaked Figure under Blood Moon
      ];

      // RIGHT WALL: LEVELS 1, 2, 3, 4, 5 + Ghost Paintings sized EXACTLY to fit each 1.73m gap between doors!
      zSlots.forEach((z, idx) => {
        const lid = idx + 1;
        const unlocked = lid === 1 || (currentState && (currentState.unlockedDoors.includes(lid) || currentState.assembledPuzzlePieces.includes(lid - 1)));
        addArchedDoor(roomGroup, halfW, z, -Math.PI / 2, !unlocked, false, lid);
      });
      gapZs.forEach((gz, i) => {
        addFramedPainting(roomGroup, halfW - 0.06, 1.78, gz, -Math.PI / 2, 1.38, 2.65, ghostGallery[i % ghostGallery.length]);
      });

      // LEFT WALL: LEVELS 6, 7, 8, 9, BASEMENT + Ghost Paintings sized EXACTLY to fit each 1.73m gap between doors!
      zSlots.forEach((z, idx) => {
        if (idx < 4) {
          const lid = idx + 6;
          const unlocked = currentState && (currentState.unlockedDoors.includes(lid) || currentState.assembledPuzzlePieces.includes(lid - 1));
          addArchedDoor(roomGroup, -halfW, z, Math.PI / 2, !unlocked, false, lid);
        } else {
          const basementUnlocked = Boolean(currentState && currentState.vaultUnlocked);
          addArchedDoor(roomGroup, -halfW, z, Math.PI / 2, !basementUnlocked, false, null, ['BASEMENT', basementUnlocked ? 'OPEN' : 'LOCKED']);
        }
      });
      gapZs.forEach((gz, i) => {
        addFramedPainting(roomGroup, -halfW + 0.06, 1.78, gz, Math.PI / 2, 1.38, 2.65, ghostGallery[(i + 2) % ghostGallery.length]);
      });

      // South: HUGE Monumental Main Entrance Escape Gate + Security Vault Enter Code Machine!
      const allDone = Boolean(currentState && currentState.assembledPuzzlePieces.length >= 9);
      const hasKey = Boolean(currentState && currentState.hasMainDoorKey);
      addArchedDoor(roomGroup, 0, halfD, Math.PI, !hasKey, true, null);
      addCodeMachinePedestal(roomGroup, 3.3, halfD - 0.95, allDone);

      // Warm flickering grand chandelier lighting up the massive hall
      const chand = new THREE.Mesh(new THREE.TorusGeometry(1.9, 0.1, 8, 28), new THREE.MeshStandardMaterial({ color: 0xd4ad52, metalness: 0.78 }));
      chand.rotation.x = Math.PI / 2;
      chand.position.set(0, 5.8, 0);
      roomGroup.add(chand);
      addCandle(roomGroup, -1.75, 5.8, 0, 6.2, 22);
      addCandle(roomGroup, 1.75, 5.8, 0, 6.2, 22);
      addCandle(roomGroup, 0, 5.8, -1.75, 5.8, 20);
      addCandle(roomGroup, 0, 5.8, 1.75, 5.8, 20);
      return;
    }

    // 2b. Secret Basement Room (holds the Main Door Escape Key!)
    if (room.id === 'escape_basement') {
      const stoneMat = new THREE.MeshStandardMaterial({ color: 0x262e32, roughness: 0.9 });
      const pedestal = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.15, 1.4), stoneMat);
      pedestal.position.set(0, 0.58, -2.5);
      roomGroup.add(pedestal);

      if (!(currentState && currentState.hasMainDoorKey)) {
        const keyGlow = new THREE.Mesh(
          new THREE.TorusGeometry(0.28, 0.06, 10, 20),
          new THREE.MeshBasicMaterial({ color: 0xffe07d })
        );
        keyGlow.position.set(0, 1.65, -2.5);
        roomGroup.add(keyGlow);
        const keyShaft = new THREE.Mesh(
          new THREE.BoxGeometry(0.55, 0.08, 0.08),
          new THREE.MeshBasicMaterial({ color: 0xffe07d })
        );
        keyShaft.position.set(0.35, 1.65, -2.5);
        roomGroup.add(keyShaft);
        const kLight = new THREE.PointLight(0xffd766, 5.0, 10, 1.5);
        kLight.position.set(0, 1.9, -2.2);
        roomGroup.add(kLight);
      }

      addCandle(roomGroup, -3.2, 1.2, -3.5, 3.0, 9);
      addCandle(roomGroup, 3.2, 1.2, -3.5, 3.0, 9);
      addArchedDoor(roomGroup, 0, 5.55, Math.PI, false, false, null, ['BASEMENT', 'EXIT']);
      return;
    }

    // 3. Day 1 Forgotten Library
    if (room.id === 'level_1_library') {
      addWindow(roomGroup, 1.2, 2.8, -5.62, 2.6, 3.6);
      addBookshelf(roomGroup, -4.6, -5.1, 0, 3.2);
      addBookshelf(roomGroup, -6.3, -1.6, Math.PI / 2, 3.4);
      addBookshelf(roomGroup, -6.3, 2.2, Math.PI / 2, 3.0);
      addBookshelf(roomGroup, 4.8, -5.1, 0, 2.6);

      // Broken Grandfather Clock
      const clockBody = new THREE.Mesh(new THREE.BoxGeometry(1.05, 3.6, 0.75), new THREE.MeshStandardMaterial({ color: 0x2e1a12, roughness: 0.8 }));
      clockBody.position.set(-2.0, 1.8, -4.9);
      const clockDial = new THREE.Mesh(new THREE.CircleGeometry(0.38, 24), new THREE.MeshBasicMaterial({ map: Textures3D.getClockFace() }));
      clockDial.position.set(-2.0, 2.85, -4.51);
      roomGroup.add(clockBody, clockDial);

      // Framed Librarian Photo on right wall
      addFramedPainting(roomGroup, 6.62, 2.35, -1.8, -Math.PI / 2, 2.3, 1.35, 'assets/objects/mg1-librarian-photo.jpg');

      // Study Desk (left side)
      const deskMat = new THREE.MeshStandardMaterial({ color: 0x3b2316, roughness: 0.82 });
      const deskTop = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.16, 1.5), deskMat);
      deskTop.position.set(-3.6, 1.02, 1.2);
      const deskLegs = new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.96, 1.2), new THREE.MeshStandardMaterial({ color: 0x24150e, roughness: 0.85 }));
      deskLegs.position.set(-3.6, 0.48, 1.2);
      roomGroup.add(deskTop, deskLegs);

      addCandle(roomGroup, -3.1, 1.1, 0.9, 3.4, 9);
      addCandle(roomGroup, 2.4, 0.02, 0.5, 2.8, 7);
      addArchedDoor(roomGroup, 0, 5.55, Math.PI, false);
      return;
    }

    // 4. Unique 3D Props for Days 2–9 Rooms
    addArchedDoor(roomGroup, 0, 5.55, Math.PI, false);
    if (room.hasRainWindow) addWindow(roomGroup, 0, 2.8, -5.62, 2.3, 3.2);
    const propMat = new THREE.MeshStandardMaterial({ color: room.levelId === 3 ? 0x3b4950 : room.levelId === 5 ? 0x26443d : room.levelId === 7 ? 0x453555 : 0x382419, roughness: 0.78 });
    [-3.4, 3.4].forEach(px => {
      const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.9, 3.4, 0.9), propMat);
      pillar.position.set(px, 1.7, -3.5);
      roomGroup.add(pillar);
      const table = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.85, 1.1), propMat);
      table.position.set(px, 0.42, 0.5);
      roomGroup.add(table);
    });
    const centerAltar = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.0, 1.2), propMat);
    centerAltar.position.set(0, 0.5, -2.5);
    roomGroup.add(centerAltar);
    addCandle(roomGroup, -3.4, 0.86, 0.5, 2.8, 8);
    addCandle(roomGroup, 3.4, 0.86, 0.5, 2.8, 8);
    addCandle(roomGroup, 0, 1.02, -2.5, 3.2, 9);
    if (room.levelId === 2) addFramedPainting(roomGroup, 0, 2.6, -5.58, 0, 1.6, 1.8, 'assets/backgrounds/room-bedroom.jpg');
    else if (room.levelId === 5 || room.levelId === 9) addFramedPainting(roomGroup, 0, 2.6, -5.58, 0, 1.8, 1.8, 'assets/objects/chapter1-painting.jpg');
    else if (room.levelId === 7) addFramedPainting(roomGroup, -3.0, 2.6, -5.58, 0, 1.4, 2.2, 'assets/objects/chapter1-painting.jpg');
    else addFramedPainting(roomGroup, 0, 2.6, -5.58, 0, 1.8, 1.4, 'assets/objects/puzzle-piece-1.jpg');
  }

  let currentState = null;

  function rebuildRoom(room, state) {
    currentState = state;
    if (roomGroup) {
      scene.remove(roomGroup);
    }
    candleFlames = [];
    markerMeshes = [];
    roomGroup = new THREE.Group();
    builtRoomId = room.id;

    buildRoomShell(room);
    buildRoomDetails(room);

    // Floating 3D interactable beacon crystals/rings synced to room.interactables (raised on staircase landing!)
    for (const item of room.interactables) {
      const ix = toWorldX(item.x, room);
      const iz = toWorldZ(item.y, room);
      const iy = getStairElevation(room, ix, iz);
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(0.46, 0.045, 8, 24),
        new THREE.MeshBasicMaterial({ color: 0xe6b85a, transparent: true, opacity: 0.72 })
      );
      ring.rotation.x = Math.PI / 2;
      ring.position.set(ix, iy + 0.08, iz);
      ring.userData = { id: item.id, action: item.action, miniGameId: item.miniGameId };
      roomGroup.add(ring);

      const orb = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.16, 0),
        new THREE.MeshBasicMaterial({ color: 0xffd27a })
      );
      orb.position.set(ix, iy + 1.35, iz);
      roomGroup.add(orb);

      markerMeshes.push({ ring, orb, item, baseY: iy });
    }

    scene.add(roomGroup);
  }

  function renderFrame(room, player, nearest, state, dt) {
    if (!glRenderer || !scene || !camera) return;

    const doorKey = room.id === 'ground_floor_hall'
      ? `${room.id}_${state.unlockedDoors.length}_${state.assembledPuzzlePieces.length}_${state.vaultUnlocked}_${state.hasMainDoorKey}`
      : room.id === 'escape_basement'
        ? `${room.id}_${state.hasMainDoorKey}`
        : room.id;
    if (builtRoomId !== doorKey) {
      rebuildRoom(room, state);
      builtRoomId = doorKey;
    }

    // Update player 3D transform, manual stair elevation & smooth facing rotation
    const { W, D } = getRoomDims(room);
    const px = toWorldX(player.x, room);
    const pz = toWorldZ(player.y, room);
    const py = getStairElevation(room, px, pz);
    playerGroup.position.set(px, py, pz);

    const dirToYaw = { up: 0, down: Math.PI, left: Math.PI / 2, right: -Math.PI / 2 };
    const targetYaw = typeof player.yaw === 'number' && !Number.isNaN(player.yaw)
      ? player.yaw
      : (dirToYaw[player.dir] ?? 0);
    smoothPlayerYaw = lerpAngle(smoothPlayerYaw, targetYaw, Math.min(1, dt * 12));
    playerGroup.rotation.y = smoothPlayerYaw;

    const anim = Movement.getAnim();
    if (anim.isMoving) {
      const swing = Math.sin(anim.walkPhase) * 0.55;
      playerParts.leftLeg.rotation.x = swing;
      playerParts.rightLeg.rotation.x = -swing;
      playerParts.leftArm.rotation.x = -swing * 0.7;
      playerParts.rightArm.rotation.x = swing * 0.4;
      playerGroup.position.y = py + Math.abs(Math.sin(anim.walkPhase)) * 0.06;
      // Gently return manual peek offset behind character while walking (when not dragging)
      if (!dragging) {
        camYaw = lerpAngle(camYaw, 0, Math.min(1, dt * 2.5));
      }
    } else {
      playerParts.leftLeg.rotation.x *= 0.85;
      playerParts.rightLeg.rotation.x *= 0.85;
      playerParts.leftArm.rotation.x *= 0.85;
      playerParts.rightArm.rotation.x *= 0.85;
      playerGroup.position.y = py;
    }

    // Camera positioning — smoothly rotates behind character & rises up the stairs!
    const fx = HorrorManager.getEffects();
    const desiredCamYaw = smoothPlayerYaw + camYaw;
    currentCamYaw = lerpAngle(currentCamYaw, desiredCamYaw, Math.min(1, dt * 5.2));

    if (cameraMode === 'first') {
      camera.position.set(px + fx.ox * 0.015, py + 1.58 + fx.oy * 0.015, pz);
      camera.lookAt(
        px - Math.sin(currentCamYaw) * 5,
        py + 1.55 - Math.sin(camPitch) * 4.5,
        pz - Math.cos(currentCamYaw) * 5
      );
    } else {
      const dist = isPortraitView ? 5.6 : 4.6;
      let cx = px + Math.sin(currentCamYaw) * dist;
      let cz = pz + Math.cos(currentCamYaw) * dist;
      // Keep camera safely inside room walls
      cx = Math.max(-(W / 2 - 0.55), Math.min(W / 2 - 0.55, cx));
      cz = Math.max(-(D / 2 - 0.55), Math.min(D / 2 - 0.55, cz));
      const camY = Math.max(0.65, Math.min(6.4, py + 1.9 + camPitch * 2.6));
      camera.position.set(
        cx + fx.ox * 0.02,
        camY + fx.oy * 0.02,
        cz
      );
      const lookAheadX = px - Math.sin(currentCamYaw) * 1.4;
      const lookAheadZ = pz - Math.cos(currentCamYaw) * 1.4;
      const lookY = Math.max(0.2, Math.min(6.8, py + 1.35 - camPitch * 2.8));
      camera.lookAt(lookAheadX, lookY, lookAheadZ);
    }

    // Candle & door light flicker (stays clearly visible with moody horror flutter!)
    const t = performance.now() / 1000;
    for (const c of candleFlames) {
      const fl = Math.max(0.28, (0.86 + Math.sin(t * 10 + c.phase) * 0.14) * (0.45 + 0.55 * fx.flicker));
      c.light.intensity = c.baseIntensity * fl;
      c.flame.scale.set(1, Math.max(0.65, fl), 1);
    }
    if (playerLantern) {
      playerLantern.intensity = Math.max(2.6, 8.5 * (0.58 + 0.42 * fx.flicker));
    }

    // Marker rotation & completion colors
    for (const m of markerMeshes) {
      const isDone = m.item.action === 'minigame' && state.completedMiniGames.includes(m.item.miniGameId);
      const isNear = nearest && nearest.id === m.item.id;
      m.orb.rotation.y += dt * 1.8;
      m.orb.position.y = (m.baseY || 0) + 1.2 + Math.sin(t * 2.5 + m.item.x) * 0.14;
      m.ring.material.color.setHex(isDone ? 0x34d399 : isNear ? 0xffd778 : 0xd44038);
      m.orb.material.color.setHex(isDone ? 0x34d399 : isNear ? 0xfff0aa : 0xe05545);
      m.ring.scale.setScalar(isNear ? 1.25 : 0.92);
    }

    // Particles removed indoors for clean visibility (check safely if re-enabled later)
    if (dustPoints) {
      const dArr = dustPoints.geometry.attributes.position.array;
      for (let i = 0; i < dArr.length; i += 3) {
        dArr[i + 1] += dt * 0.08;
        if (dArr[i + 1] > 5) dArr[i + 1] = 0.3;
      }
      dustPoints.geometry.attributes.position.needsUpdate = true;
    }
    if (rainPoints) {
      const rArr = rainPoints.geometry.attributes.position.array;
      for (let i = 0; i < rArr.length; i += 3) {
        rArr[i + 1] -= dt * 9.5;
        if (rArr[i + 1] < 0) rArr[i + 1] = 6;
      }
      rainPoints.geometry.attributes.position.needsUpdate = true;
    }

    // Periodic lightning flash
    nextFlashTimer -= dt;
    if (nextFlashTimer <= 0) {
      flashIntensity = 4.2;
      nextFlashTimer = 14 + Math.random() * 18;
      setTimeout(() => AudioSystem.playThunder(0.75), 250 + Math.random() * 600);
    }
    if (flashIntensity > 0) {
      flashIntensity = Math.max(0, flashIntensity - dt * 8.5);
    }
    lightningLight.intensity = flashIntensity;

    glRenderer.render(scene, camera);

    // Floating crisp [E] prompt + highlight touch action button when in range
    if (promptEl) {
      if (nearest) {
        promptEl.textContent = `[E] ${nearest.label}`;
        promptEl.classList.remove('hidden');
      } else {
        promptEl.classList.add('hidden');
      }
    }
    const touchBtn = document.getElementById('btn-touch-interact');
    if (touchBtn) {
      touchBtn.classList.toggle('active', Boolean(nearest));
    }
  }

  return {
    init,
    handleResize,
    triggerTransitionFade,
    toggleCameraMode,
    getCameraMode,
    renderFrame
  };
})();
