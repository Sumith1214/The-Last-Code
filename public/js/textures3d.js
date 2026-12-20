/**
 * textures3d.js
 * Lightweight procedural CanvasTextures for Three.js gothic horror architecture.
 * Zero external downloads required — instant crisp wood, stone, wallpaper, blood, & windows.
 */

import * as THREE from './vendor/three.module.min.js';

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return { c, ctx: c.getContext('2d') };
}

export const Textures3D = (() => {
  const cache = {};

  function getFloorWood(withBlood = false) {
    const key = withBlood ? 'floor_blood' : 'floor_wood';
    if (cache[key]) return cache[key];
    const { c, ctx } = makeCanvas(512, 512);
    ctx.fillStyle = '#241813';
    ctx.fillRect(0, 0, 512, 512);

    const rows = 8;
    const rh = 512 / rows;
    for (let r = 0; r < rows; r++) {
      const shade = 26 + ((r * 17) % 16);
      ctx.fillStyle = `rgb(${shade + 10}, ${shade}, ${shade - 8})`;
      ctx.fillRect(0, r * rh, 512, rh - 2);
      // Grain lines
      ctx.strokeStyle = 'rgba(0,0,0,0.22)';
      for (let g = 0; g < 6; g++) {
        ctx.beginPath();
        const gy = r * rh + (g + 0.5) * (rh / 6);
        ctx.moveTo(0, gy);
        ctx.bezierCurveTo(170, gy + ((g % 2) ? 4 : -4), 340, gy - 3, 512, gy);
        ctx.stroke();
      }
      // Plank joint
      const jx = (r * 137 + 90) % 512;
      ctx.fillStyle = '#0d0806';
      ctx.fillRect(jx, r * rh, 3, rh);
      ctx.fillRect(0, r * rh + rh - 2, 512, 2);
    }

    if (withBlood) {
      ctx.fillStyle = 'rgba(110, 12, 16, 0.55)';
      for (let i = 0; i < 4; i++) {
        ctx.beginPath();
        ctx.ellipse(150 + i * 65, 240 + (i % 2) * 35, 36 + i * 6, 18, i * 0.4, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(3, 3);
    tex.colorSpace = THREE.SRGBColorSpace;
    cache[key] = tex;
    return tex;
  }

  function getWallpaper(tint = '#1e161b', withSketch = false) {
    const key = `wall_${tint}_${withSketch}`;
    if (cache[key]) return cache[key];
    const { c, ctx } = makeCanvas(512, 512);
    ctx.fillStyle = tint;
    ctx.fillRect(0, 0, 512, 512);

    // Subtle gothic vertical stripes
    for (let x = 0; x < 512; x += 32) {
      ctx.fillStyle = x % 64 === 0 ? 'rgba(255,255,255,0.035)' : 'rgba(0,0,0,0.14)';
      ctx.fillRect(x, 0, 16, 370);
    }
    // Wainscoting wood panel lower third
    ctx.fillStyle = '#1d1410';
    ctx.fillRect(0, 360, 512, 152);
    ctx.fillStyle = '#38261c';
    ctx.fillRect(0, 355, 512, 8);
    ctx.strokeStyle = '#0c0806';
    ctx.lineWidth = 4;
    for (let x = 16; x < 512; x += 128) {
      ctx.strokeRect(x, 382, 96, 108);
    }

    // Cracks & grime
    ctx.strokeStyle = 'rgba(0,0,0,0.35)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(110, 40);
    ctx.lineTo(132, 130);
    ctx.lineTo(118, 210);
    ctx.stroke();

    if (withSketch) {
      // Rough charcoal ghost sketch
      ctx.strokeStyle = 'rgba(18, 14, 16, 0.72)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(256, 165, 22, 30, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(232, 198);
      ctx.lineTo(222, 320);
      ctx.moveTo(280, 198);
      ctx.lineTo(290, 320);
      ctx.stroke();
      ctx.fillStyle = 'rgba(120, 16, 20, 0.45)';
      ctx.beginPath();
      ctx.arc(248, 160, 4, 0, Math.PI * 2);
      ctx.arc(264, 160, 4, 0, Math.PI * 2);
      ctx.fill();
    }

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    tex.colorSpace = THREE.SRGBColorSpace;
    cache[key] = tex;
    return tex;
  }

  function getCarpet() {
    if (cache.carpet) return cache.carpet;
    const { c, ctx } = makeCanvas(256, 512);
    ctx.fillStyle = '#4e1216';
    ctx.fillRect(0, 0, 256, 512);
    ctx.strokeStyle = '#c2984b';
    ctx.lineWidth = 8;
    ctx.strokeRect(14, 14, 228, 484);
    ctx.strokeStyle = 'rgba(220, 180, 95, 0.32)';
    ctx.lineWidth = 3;
    ctx.strokeRect(30, 30, 196, 452);
    // Subtle dark blood stain
    ctx.fillStyle = 'rgba(25, 4, 6, 0.55)';
    ctx.beginPath();
    ctx.ellipse(128, 220, 52, 70, 0.25, 0, Math.PI * 2);
    ctx.fill();
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.ClampToEdgeWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.colorSpace = THREE.SRGBColorSpace;
    cache.carpet = tex;
    return tex;
  }

  function getMoonWindow() {
    if (cache.window) return cache.window;
    const { c, ctx } = makeCanvas(256, 512);
    const g = ctx.createLinearGradient(0, 0, 0, 512);
    g.addColorStop(0, '#122244');
    g.addColorStop(0.6, '#1f355e');
    g.addColorStop(1, '#0d1528');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 512);
    // Full moon
    ctx.fillStyle = '#e6f0ff';
    ctx.shadowColor = '#a8cbff';
    ctx.shadowBlur = 40;
    ctx.beginPath();
    ctx.arc(138, 128, 42, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
    // Leaded gothic window mullions
    ctx.strokeStyle = '#0e0b0d';
    ctx.lineWidth = 10;
    ctx.strokeRect(4, 4, 248, 504);
    ctx.beginPath();
    ctx.moveTo(128, 0); ctx.lineTo(128, 512);
    ctx.moveTo(0, 170); ctx.lineTo(256, 170);
    ctx.moveTo(0, 340); ctx.lineTo(256, 340);
    ctx.stroke();
    // Rain streaks
    ctx.strokeStyle = 'rgba(200, 225, 255, 0.32)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 40; i++) {
      const rx = Math.random() * 256;
      const ry = Math.random() * 512;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 8, ry + 34);
      ctx.stroke();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    cache.window = tex;
    return tex;
  }

  function getClockFace() {
    if (cache.clockFace) return cache.clockFace;
    const { c, ctx } = makeCanvas(256, 256);
    ctx.fillStyle = '#e8dcc2';
    ctx.beginPath();
    ctx.arc(128, 128, 120, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#5f421f';
    ctx.lineWidth = 12;
    ctx.stroke();
    ctx.fillStyle = '#18110c';
    ctx.font = 'bold 24px Georgia';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (let i = 1; i <= 12; i++) {
      const a = (i * 30 - 90) * Math.PI / 180;
      ctx.fillText(String(i), 128 + Math.cos(a) * 86, 128 + Math.sin(a) * 86);
    }
    // Stopped at 03:17
    ctx.strokeStyle = '#15100c';
    ctx.lineWidth = 8;
    ctx.beginPath(); ctx.moveTo(128, 128); ctx.lineTo(182, 134); ctx.stroke();
    ctx.strokeStyle = '#9e1b1e';
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(128, 128); ctx.lineTo(205, 108); ctx.stroke();
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    cache.clockFace = tex;
    return tex;
  }

  function getDoorPlaque(num) {
    const key = `plaque_${num}`;
    if (cache[key]) return cache[key];
    const { c, ctx } = makeCanvas(256, 128);
    // Rich matte black base
    ctx.fillStyle = '#090707';
    ctx.fillRect(0, 0, 256, 128);
    // Antique gold border frame
    ctx.strokeStyle = '#f0c665';
    ctx.lineWidth = 10;
    ctx.strokeRect(8, 8, 240, 112);
    ctx.strokeStyle = '#8a6824';
    ctx.lineWidth = 3;
    ctx.strokeRect(20, 20, 216, 88);
    // Subtle corner rivets
    ctx.fillStyle = '#f0c665';
    [[26,26],[230,26],[26,102],[230,102]].forEach(([rx, ry]) => {
      ctx.beginPath(); ctx.arc(rx, ry, 4.5, 0, Math.PI * 2); ctx.fill();
    });
    // Crisp engraved gold label & huge number
    ctx.fillStyle = '#e8c46a';
    ctx.font = 'bold 26px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('LEVEL', 128, 46);
    ctx.fillStyle = '#ffe08a';
    ctx.font = 'bold 62px Georgia, serif';
    ctx.fillText(String(num), 128, 100);

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    cache[key] = tex;
    return tex;
  }

  function getNamePlaque(line1, line2 = '') {
    const key = `nplaque_${line1}_${line2}`;
    if (cache[key]) return cache[key];
    const { c, ctx } = makeCanvas(320, 128);
    ctx.fillStyle = '#090707';
    ctx.fillRect(0, 0, 320, 128);
    ctx.strokeStyle = '#f0c665';
    ctx.lineWidth = 10;
    ctx.strokeRect(8, 8, 304, 112);
    ctx.strokeStyle = '#8a6824';
    ctx.lineWidth = 3;
    ctx.strokeRect(20, 20, 280, 88);
    ctx.fillStyle = '#f0c665';
    [[26,26],[294,26],[26,102],[294,102]].forEach(([rx, ry]) => {
      ctx.beginPath(); ctx.arc(rx, ry, 4.5, 0, Math.PI * 2); ctx.fill();
    });
    ctx.textAlign = 'center';
    if (line2) {
      ctx.fillStyle = '#e8c46a';
      ctx.font = 'bold 30px Georgia, serif';
      ctx.fillText(line1, 160, 56);
      ctx.fillStyle = '#ffe08a';
      ctx.font = 'bold 34px Georgia, serif';
      ctx.fillText(line2, 160, 96);
    } else {
      ctx.fillStyle = '#ffe08a';
      ctx.font = 'bold 34px Georgia, serif';
      ctx.fillText(line1, 160, 74);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    cache[key] = tex;
    return tex;
  }

  function getKeypadScreen(powered = false) {
    const key = `keypad_${powered}`;
    if (cache[key]) return cache[key];
    const { c, ctx } = makeCanvas(256, 160);
    ctx.fillStyle = powered ? '#0a2216' : '#1b0909';
    ctx.fillRect(0, 0, 256, 160);
    ctx.strokeStyle = powered ? '#34d399' : '#c93838';
    ctx.lineWidth = 8;
    ctx.strokeRect(6, 6, 244, 148);
    ctx.fillStyle = powered ? '#6ee7b7' : '#f87171';
    ctx.font = 'bold 26px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(powered ? 'ENTER CODE' : 'LOCKED', 128, 66);
    ctx.font = 'bold 34px monospace';
    ctx.fillText(powered ? '[ _ _ _ _ ]' : 'OFFLINE', 128, 118);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    cache[key] = tex;
    return tex;
  }

  function getImageTexture(url) {
    if (cache[url]) return cache[url];
    const loader = new THREE.TextureLoader();
    const tex = loader.load(url);
    tex.colorSpace = THREE.SRGBColorSpace;
    cache[url] = tex;
    return tex;
  }

  return {
    getFloorWood,
    getWallpaper,
    getCarpet,
    getMoonWindow,
    getClockFace,
    getDoorPlaque,
    getNamePlaque,
    getKeypadScreen,
    getImageTexture
  };
})();
