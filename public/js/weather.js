/**
 * weather.js
 * Rain particles, drips, lightning flashes, and controlled thunder intervals.
 * Supports multiple weather presets & per-room acoustic profiles.
 */

import { AudioSystem } from './audio.js';

export const WEATHER_PRESETS = {
  clear_night: { rainCount: 0, speed: 0, wind: 0, lightningMin: 999, lightningMax: 999, intensity: 0.1 },
  light_rain: { rainCount: 65, speed: 6, wind: 0.7, lightningMin: 20, lightningMax: 38, intensity: 0.55 },
  heavy_rain: { rainCount: 140, speed: 10, wind: 2.2, lightningMin: 12, lightningMax: 24, intensity: 0.85 },
  thunderstorm: { rainCount: 185, speed: 13, wind: 3.1, lightningMin: 8, lightningMax: 16, intensity: 1.0 },
  windy_storm: { rainCount: 160, speed: 12, wind: 4.5, lightningMin: 10, lightningMax: 20, intensity: 0.95 },
  foggy_rain: { rainCount: 95, speed: 5, wind: 0.5, lightningMin: 18, lightningMax: 34, intensity: 0.65 },
  intense_storm: { rainCount: 220, speed: 15, wind: 3.8, lightningMin: 6, lightningMax: 13, intensity: 1.15 }
};

export const WeatherManager = (() => {
  let presetName = 'light_rain';
  let drops = [];
  let flashAlpha = 0;
  let ghostInFlash = false;
  let nextLightningTimer = 14;
  let width = 1280;
  let height = 720;

  function resize(w, h) {
    width = w;
    height = h;
    seedDrops();
  }

  function setPreset(name, rainProfile = 'corridor') {
    presetName = WEATHER_PRESETS[name] ? name : 'light_rain';
    const p = WEATHER_PRESETS[presetName];
    AudioSystem.setRoomRainProfile(rainProfile, p.intensity);
    nextLightningTimer = p.lightningMin + Math.random() * (p.lightningMax - p.lightningMin);
    seedDrops();
  }

  function seedDrops() {
    const p = WEATHER_PRESETS[presetName];
    drops = [];
    for (let i = 0; i < p.rainCount; i++) {
      drops.push({
        x: Math.random() * width,
        y: Math.random() * height,
        len: 10 + Math.random() * 18,
        speed: p.speed * (0.75 + Math.random() * 0.5),
        alpha: 0.14 + Math.random() * 0.25
      });
    }
  }

  function triggerLightning(forceGhost = false) {
    flashAlpha = 0.72;
    ghostInFlash = forceGhost || Math.random() < 0.28;
    const p = WEATHER_PRESETS[presetName];
    setTimeout(() => AudioSystem.playThunder(p.intensity), 180 + Math.random() * 650);
  }

  function update(dt) {
    const p = WEATHER_PRESETS[presetName];
    for (const d of drops) {
      d.x += p.wind * dt * 60;
      d.y += d.speed * dt * 60;
      if (d.y > height) {
        d.y = -d.len;
        d.x = Math.random() * width;
      }
      if (d.x > width) d.x -= width;
      if (d.x < 0) d.x += width;
    }

    if (flashAlpha > 0) {
      flashAlpha = Math.max(0, flashAlpha - dt * 1.9);
      if (flashAlpha <= 0.02) ghostInFlash = false;
    }

    nextLightningTimer -= dt;
    if (nextLightningTimer <= 0 && p.lightningMin < 100) {
      triggerLightning();
      nextLightningTimer = p.lightningMin + Math.random() * (p.lightningMax - p.lightningMin);
    }
  }

  function render(ctx, room) {
    // Only render rain over windows/exterior or subtle indoor mist streaks
    const rainMul = room && room.isExterior ? 1.0 : room && room.hasRainWindow ? 0.58 : 0.18;
    if (rainMul > 0 && drops.length) {
      ctx.save();
      ctx.strokeStyle = 'rgba(186, 214, 248, 0.55)';
      ctx.lineWidth = room && room.isExterior ? 1.5 : 1.1;
      for (const d of drops) {
        ctx.globalAlpha = d.alpha * rainMul;
        ctx.beginPath();
        ctx.moveTo(d.x, d.y);
        ctx.lineTo(d.x + WEATHER_PRESETS[presetName].wind * 2.4, d.y + d.len);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Lightning illumination flash
    if (flashAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(210, 228, 255, ${flashAlpha * 0.48})`;
      ctx.fillRect(0, 0, width, height);

      // Occasional distant ghost silhouette during lightning
      if (ghostInFlash && room && room.hasRainWindow) {
        ctx.globalAlpha = Math.min(0.65, flashAlpha);
        ctx.fillStyle = '#0a0e1a';
        const gx = width * 0.51;
        const gy = height * 0.30;
        ctx.beginPath();
        ctx.arc(gx, gy - 26, 13, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(gx - 18, gy + 45);
        ctx.quadraticCurveTo(gx - 14, gy - 12, gx, gy - 14);
        ctx.quadraticCurveTo(gx + 14, gy - 12, gx + 18, gy + 45);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }
  }

  return {
    resize,
    setPreset,
    triggerLightning,
    update,
    render,
    getPreset: () => presetName
  };
})();
