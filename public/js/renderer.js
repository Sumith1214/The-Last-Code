/**
 * renderer.js
 * Atmospheric 2D Canvas renderer for THE LAST CODE.
 * Draws real illustrated gothic room paintings, interactive floor markers,
 * animated player explorer character with warm flashlight cone, passing horror shadows,
 * candle flicker, rain, lightning, and floating [E] prompts.
 */

import { WeatherManager } from './weather.js';
import { HorrorManager } from './horror.js';
import { Movement } from './movement.js';

export const Renderer = (() => {
  const imageCache = new Map();
  let canvas = null;
  let ctx = null;
  let fadeAlpha = 0;

  const dustMotes = Array.from({ length: 28 }, () => ({
    x: Math.random(),
    y: Math.random(),
    r: 0.9 + Math.random() * 1.8,
    speed: 0.008 + Math.random() * 0.015,
    phase: Math.random() * Math.PI * 2
  }));

  function init(canvasEl) {
    canvas = canvasEl;
    ctx = canvas.getContext('2d');
    // Preload room backgrounds so floor transitions never flash black
    [
      'assets/backgrounds/room-bedroom.jpg',
      'assets/backgrounds/room-corridor.jpg',
      'assets/backgrounds/room-grand-hall.jpg',
      'assets/backgrounds/room-library.jpg'
    ].forEach(getImage);
    handleResize();
    window.addEventListener('resize', handleResize);
  }

  function handleResize() {
    if (!canvas) return;
    const rect = canvas.parentElement.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(320, Math.floor(rect.width * dpr));
    canvas.height = Math.max(240, Math.floor(rect.height * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    WeatherManager.resize(rect.width, rect.height);
  }

  function getImage(src) {
    if (!src) return null;
    if (imageCache.has(src)) return imageCache.get(src);
    const img = new Image();
    img.src = src;
    imageCache.set(src, img);
    return img;
  }

  function triggerTransitionFade() {
    fadeAlpha = 0.95;
  }

  function drawCoverImage(img, w, h) {
    if (!img || !img.complete || img.naturalWidth === 0) {
      const grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, '#11101b');
      grad.addColorStop(1, '#050509');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
      return;
    }
    const iw = img.naturalWidth;
    const ih = img.naturalHeight;
    const scale = Math.max(w / iw, h / ih);
    const dw = iw * scale;
    const dh = ih * scale;
    const dx = (w - dw) / 2;
    const dy = (h - dh) / 2;
    ctx.drawImage(img, dx, dy, dw, dh);
  }

  function drawPlayer(px, py, dir, isMoving, walkPhase, scale = 1) {
    ctx.save();
    ctx.translate(px, py);
    ctx.scale(scale, scale);

    const bob = isMoving ? Math.abs(Math.sin(walkPhase)) * 5 : Math.sin(performance.now() / 420) * 1.4;
    const legSwing = isMoving ? Math.sin(walkPhase) * 8 : 0;

    // Ground shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.58)';
    ctx.beginPath();
    ctx.ellipse(0, 2, 18, 7, 0, 0, Math.PI * 2);
    ctx.fill();

    // Boots / Legs
    ctx.strokeStyle = '#13151d';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-6, -24 - bob * 0.3);
    ctx.lineTo(-7 + legSwing * 0.5, -2);
    ctx.moveTo(6, -24 - bob * 0.3);
    ctx.lineTo(7 - legSwing * 0.5, -2);
    ctx.stroke();

    // Hoodie torso
    const torsoGrad = ctx.createLinearGradient(0, -64, 0, -20);
    torsoGrad.addColorStop(0, '#4d5466');
    torsoGrad.addColorStop(1, '#262b38');
    ctx.fillStyle = torsoGrad;
    ctx.beginPath();
    ctx.roundRect(-14, -56 - bob, 28, 36, 9);
    ctx.fill();

    // Backpack (prominent from back/side view like reference art)
    if (dir === 'up' || dir === 'left' || dir === 'right') {
      ctx.fillStyle = '#3b2419';
      const bx = dir === 'left' ? 4 : dir === 'right' ? -15 : -10;
      ctx.beginPath();
      ctx.roundRect(bx, -51 - bob, dir === 'up' ? 20 : 12, 23, 5);
      ctx.fill();
      ctx.strokeStyle = '#6c4932';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }

    // Warm rim light on shoulders
    ctx.strokeStyle = 'rgba(246, 213, 122, 0.35)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(0, -52 - bob, 14, Math.PI, 0, false);
    ctx.stroke();

    // Head
    ctx.fillStyle = '#d6b69d';
    ctx.beginPath();
    ctx.arc(0, -69 - bob, 12.5, 0, Math.PI * 2);
    ctx.fill();

    // Hair
    ctx.fillStyle = '#18141a';
    ctx.beginPath();
    if (dir === 'up') {
      ctx.arc(0, -70 - bob, 13.5, 0, Math.PI * 2);
    } else {
      ctx.arc(0, -72 - bob, 13.5, Math.PI, 0, false);
    }
    ctx.fill();

    // Small glowing lantern / flashlight in right hand
    const lx = dir === 'left' ? -18 : 18;
    const ly = -34 - bob;
    ctx.fillStyle = '#fde68a';
    ctx.beginPath();
    ctx.arc(lx, ly, 4, 0, Math.PI * 2);
    ctx.fill();
    const lg = ctx.createRadialGradient(lx, ly, 2, lx, ly, 36);
    lg.addColorStop(0, 'rgba(255, 224, 150, 0.55)');
    lg.addColorStop(1, 'rgba(255, 190, 90, 0)');
    ctx.fillStyle = lg;
    ctx.beginPath();
    ctx.arc(lx, ly, 36, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  function renderFrame(room, player, nearest, state, dt) {
    if (!ctx || !canvas) return;
    const rect = canvas.parentElement.getBoundingClientRect();
    const w = rect.width;
    const h = rect.height;

    const fx = HorrorManager.getEffects();

    ctx.save();
    ctx.translate(fx.ox, fx.oy);

    // 1. Background room artwork
    drawCoverImage(getImage(room.bg), w, h);

    // 2. Interactive subtle glow markers
    const pulse = 0.65 + 0.35 * Math.sin(performance.now() / 360);
    for (const item of room.interactables) {
      const ix = (item.x / 100) * w;
      const iy = (item.y / 100) * h;
      const isNear = nearest && nearest.id === item.id;
      const isDone = item.action === 'minigame' && state.completedMiniGames.includes(item.miniGameId);

      // Soft floor beacon
      const r = isNear ? 30 : 22;
      const g = ctx.createRadialGradient(ix, iy, 2, ix, iy, r);
      if (isDone) {
        g.addColorStop(0, 'rgba(52, 211, 153, 0.55)');
        g.addColorStop(1, 'rgba(52, 211, 153, 0)');
      } else if (isNear) {
        g.addColorStop(0, 'rgba(246, 213, 122, 0.85)');
        g.addColorStop(1, 'rgba(246, 213, 122, 0)');
      } else {
        g.addColorStop(0, `rgba(220, 95, 70, ${0.42 * pulse})`);
        g.addColorStop(1, 'rgba(180, 40, 30, 0)');
      }
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(ix, iy, r, 0, Math.PI * 2);
      ctx.fill();

      // Tiny icon badge
      ctx.font = `${isNear ? 20 : 16}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(isDone ? '✓' : item.icon, ix, iy);
    }

    // 3. Player character
    const px = (player.x / 100) * w;
    const py = (player.y / 100) * h;
    const anim = Movement.getAnim();
    const charScale = Math.max(0.75, Math.min(1.25, h / 640));
    drawPlayer(px, py, player.dir, anim.isMoving, anim.walkPhase, charScale);

    // 4. Passing eerie shadow figure (horror event)
    if (fx.shadowAlpha > 0.02) {
      ctx.save();
      ctx.globalAlpha = fx.shadowAlpha * 0.45;
      ctx.fillStyle = '#050508';
      const sx = fx.shadowX * w;
      const sy = h * 0.56;
      ctx.beginPath();
      ctx.ellipse(sx, sy, 22, 74, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 5. Floating dust motes
    ctx.fillStyle = 'rgba(245, 228, 190, 0.32)';
    for (const m of dustMotes) {
      m.y -= m.speed * dt;
      if (m.y < 0) { m.y = 1; m.x = Math.random(); }
      const mx = (m.x + Math.sin(performance.now() / 1600 + m.phase) * 0.01) * w;
      const my = m.y * h;
      ctx.beginPath();
      ctx.arc(mx, my, m.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // 6. Dark atmospheric vignette + candlelight lantern glow around player
    const vig = ctx.createRadialGradient(px, py - 24, 70, px, py - 24, Math.max(w, h) * 0.72);
    vig.addColorStop(0, `rgba(255, 200, 120, ${0.06 * fx.flicker})`);
    vig.addColorStop(0.45, `rgba(4, 5, 10, ${0.32 + (1 - fx.flicker) * 0.25})`);
    vig.addColorStop(1, `rgba(2, 3, 7, ${0.80})`);
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, w, h);

    // 7. Weather (rain + lightning + silhouette)
    WeatherManager.render(ctx, room);

    // 8. Contextual floating [E] interaction prompt (cleanly positioned above player & hotspot)
    if (nearest) {
      const ix = (nearest.x / 100) * w;
      const iy = (nearest.y / 100) * h;
      const text = `[E] ${nearest.label}`;
      ctx.font = '600 13px Inter, sans-serif';
      const tw = ctx.measureText(text).width + 24;
      const bx = Math.max(12, Math.min(w - tw - 12, ix - tw / 2));
      const headSafeY = py - 98 * charScale;
      const by = Math.max(76, Math.min(iy - 52, headSafeY - 18));

      ctx.fillStyle = 'rgba(10, 9, 14, 0.88)';
      ctx.strokeStyle = 'rgba(218, 174, 86, 0.82)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(bx, by, tw, 30, 8);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#f6d57a';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(text, bx + tw / 2, by + 15);
    }

    ctx.restore();

    // Room transition fade
    if (fadeAlpha > 0.01) {
      ctx.fillStyle = `rgba(3, 4, 8, ${fadeAlpha})`;
      ctx.fillRect(0, 0, w, h);
      fadeAlpha = Math.max(0, fadeAlpha - dt * 2.2);
    }
  }

  return {
    init,
    handleResize,
    triggerTransitionFade,
    renderFrame
  };
})();
