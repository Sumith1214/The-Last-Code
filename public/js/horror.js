/**
 * horror.js
 * Controlled supernatural horror event manager (never interrupts active puzzles!).
 * Escalates gently with current level.
 */

import { AudioSystem } from './audio.js';

export const HorrorManager = (() => {
  let flicker = 1.0;
  let burstTimer = 0;
  let burstMode = false;
  let nextBurstTimer = 4.5;
  let shakeTime = 0;
  let shakeMag = 0;
  let shadowX = -1;
  let shadowAlpha = 0;
  let nextEventTimer = 14;
  let suppressed = false;

  function setSuppressed(flag) {
    suppressed = Boolean(flag);
  }

  function triggerShake(magnitude = 5, duration = 0.45) {
    shakeMag = magnitude;
    shakeTime = duration;
  }

  function update(dt, levelId = 1) {
    // Periodic dramatic horror light flicker bursts + subtle dim flutter
    if (burstTimer > 0) {
      burstTimer -= dt;
      // Sharp stutter between near pitch-dark and partial light
      flicker = Math.random() < 0.55 ? 0.06 : 0.72;
      if (burstTimer <= 0) {
        burstMode = false;
        flicker = 0.92;
      }
    } else {
      flicker = 0.86 + Math.sin(performance.now() / 180) * 0.06 + (Math.random() - 0.5) * 0.08;
      nextBurstTimer -= dt;
      if (nextBurstTimer <= 0 && !suppressed) {
        burstMode = true;
        burstTimer = 0.45 + Math.random() * 0.85; // brief eerie sputter
        nextBurstTimer = 5.5 + Math.random() * 9.0;
      }
    }

    if (shakeTime > 0) {
      shakeTime = Math.max(0, shakeTime - dt);
    }

    if (shadowAlpha > 0) {
      shadowAlpha = Math.max(0, shadowAlpha - dt * 0.65);
      shadowX += dt * 0.24;
    }

    if (suppressed) return;

    nextEventTimer -= dt;
    if (nextEventTimer <= 0) {
      const intensity = Math.min(1, levelId / 9);
      const roll = Math.random();
      if (roll < 0.35) {
        // Light dip flicker
        flicker = 0.35;
      } else if (roll < 0.65) {
        AudioSystem.playWhisper();
      } else if (roll < 0.85) {
        shadowX = 0.15;
        shadowAlpha = 0.55;
      } else {
        triggerShake(3 + intensity * 4, 0.4);
      }
      // Controlled spacing — never overwhelming spam
      nextEventTimer = Math.max(12, 26 - levelId * 1.3) + Math.random() * 14;
    }
  }

  function getEffects() {
    const ox = shakeTime > 0 ? (Math.random() * 2 - 1) * shakeMag : 0;
    const oy = shakeTime > 0 ? (Math.random() * 2 - 1) * shakeMag : 0;
    return { flicker, ox, oy, shadowX, shadowAlpha };
  }

  return {
    setSuppressed,
    triggerShake,
    update,
    getEffects
  };
})();
