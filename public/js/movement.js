/**
 * movement.js
 * Smooth WASD + Arrow Keys + D-pad movement, collision detection,
 * direction orientation, walk cycle animation, and footsteps.
 */

import { AudioSystem } from './audio.js';

export const Movement = (() => {
  const keys = new Set();
  const virtualDir = { x: 0, y: 0 };
  let walkPhase = 0;
  let stepCooldown = 0;
  let isMoving = false;
  let disabled = false;

  const WALK_MPS = 4.6;   // True 3D forward speed in meters/second (smooth & responsive!)
  const BACK_MPS = 3.2;   // Backward speed in meters/second
  const TURN_SPEED = 2.1; // Smooth turning radians/second

  // Exact scale matching renderer3d.js so walking forward is NEVER diagonal or stretched!
  function getMetersPerUnit(room) {
    if (room && room.id === 'ground_floor_hall') {
      return { mx: 22.0 / 100, mz: 23.8 / 50 };
    }
    return { mx: 11.6 / 100, mz: 9.2 / 50 };
  }

  function dirToAngle(dir) {
    if (dir === 'down') return Math.PI;
    if (dir === 'left') return Math.PI / 2;
    if (dir === 'right') return -Math.PI / 2;
    return 0; // 'up' faces -Z (into the room)
  }

  function angleToDir(yaw) {
    const n = ((yaw % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
    if (n >= Math.PI * 0.25 && n < Math.PI * 0.75) return 'left';
    if (n >= Math.PI * 0.75 && n < Math.PI * 1.25) return 'down';
    if (n >= Math.PI * 1.25 && n < Math.PI * 1.75) return 'right';
    return 'up';
  }

  function attachListeners(onInteract, onPause) {
    window.addEventListener('keydown', (e) => {
      const k = e.key.toLowerCase();
      if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) {
        if (!disabled) e.preventDefault();
      }
      if (k === 'escape') {
        if (typeof onPause === 'function') onPause();
        return;
      }
      if (k === 'e' && !disabled && !e.repeat) {
        if (typeof onInteract === 'function') onInteract();
        return;
      }
      keys.add(k);
    });

    window.addEventListener('keyup', (e) => {
      keys.delete(e.key.toLowerCase());
    });

    window.addEventListener('blur', () => {
      keys.clear();
      virtualDir.x = 0;
      virtualDir.y = 0;
    });
  }

  function setVirtual(dx, dy) {
    virtualDir.x = dx;
    virtualDir.y = dy;
  }

  function setDisabled(flag) {
    disabled = Boolean(flag);
    if (disabled) {
      keys.clear();
      virtualDir.x = 0;
      virtualDir.y = 0;
    }
  }

  function collides(nx, ny, room) {
    if (nx < room.bounds.minX || nx > room.bounds.maxX || ny < room.bounds.minY || ny > room.bounds.maxY) {
      return true;
    }
    const pad = 2.6;
    for (const c of room.colliders || []) {
      if (nx > c.x - pad && nx < c.x + c.w + pad && ny > c.y - pad && ny < c.y + c.h + pad) {
        return true;
      }
    }
    return false;
  }

  function rescueIfStuck(player, room) {
    if (!collides(player.x, player.y, room)) return;
    // Clamp inside room bounds first
    player.x = Math.max(room.bounds.minX + 1, Math.min(room.bounds.maxX - 1, player.x));
    player.y = Math.max(room.bounds.minY + 1, Math.min(room.bounds.maxY - 1, player.y));
    if (!collides(player.x, player.y, room)) return;
    // Push outward toward safe center spawn
    const targetX = 50;
    const targetY = Math.max(room.bounds.minY + 8, Math.min(room.bounds.maxY - 8, 70));
    for (let step = 1; step <= 20; step++) {
      const tx = player.x + ((targetX - player.x) * step) / 20;
      const ty = player.y + ((targetY - player.y) * step) / 20;
      if (!collides(tx, ty, room)) {
        player.x = tx;
        player.y = ty;
        return;
      }
    }
    player.x = targetX;
    player.y = targetY;
  }

  function update(dt, player, room) {
    if (disabled) {
      isMoving = false;
      return;
    }

    // Guarantee player can never be permanently trapped inside a collider
    rescueIfStuck(player, room);

    if (typeof player.yaw !== 'number' || Number.isNaN(player.yaw)) {
      player.yaw = dirToAngle(player.dir);
    }

    let forward = -virtualDir.y;
    let turn = -virtualDir.x;
    if (keys.has('w') || keys.has('arrowup')) forward += 1;
    if (keys.has('s') || keys.has('arrowdown')) forward -= 1;
    if (keys.has('a') || keys.has('arrowleft')) turn += 1;   // turn counter-clockwise (left)
    if (keys.has('d') || keys.has('arrowright')) turn -= 1;  // turn clockwise (right)

    // Smoothly turn character heading (camera follows smoothly in renderer3d.js!)
    if (Math.abs(turn) > 0.01) {
      player.yaw += Math.sign(turn) * TURN_SPEED * dt;
      player.dir = angleToDir(player.yaw);
    }

    if (Math.abs(forward) > 0.01) {
      isMoving = true;
      // Compute true 3D meter-space forward step so player moves EXACTLY straight along yaw!
      const { mx, mz } = getMetersPerUnit(room);
      const speedMps = forward > 0 ? WALK_MPS : BACK_MPS;
      const meterStep = Math.sign(forward) * speedMps * dt;
      const dWorldX = -Math.sin(player.yaw) * meterStep;
      const dWorldZ = -Math.cos(player.yaw) * meterStep;

      const tryX = player.x + dWorldX / mx;
      const tryY = player.y + dWorldZ / mz;

      if (!collides(tryX, player.y, room)) player.x = tryX;
      if (!collides(player.x, tryY, room)) player.y = tryY;

      walkPhase += dt * 10;
      stepCooldown -= dt;
      if (stepCooldown <= 0) {
        AudioSystem.playFootstep();
        stepCooldown = 0.34;
      }
    } else if (Math.abs(turn) > 0.01) {
      // Gentle turn-in-place stepping animation
      isMoving = true;
      walkPhase += dt * 6;
    } else {
      isMoving = false;
      walkPhase = 0;
    }
  }

  function getNearestInteractable(player, room) {
    if (!room || !room.interactables) return null;
    let best = null;
    let bestDist = Infinity;
    for (const item of room.interactables) {
      const dist = Math.hypot(player.x - item.x, player.y - item.y);
      if (dist <= (item.r || 10) + 5 && dist < bestDist) {
        best = item;
        bestDist = dist;
      }
    }
    return best;
  }

  return {
    attachListeners,
    setVirtual,
    setDisabled,
    update,
    getNearestInteractable,
    getAnim: () => ({ isMoving, walkPhase })
  };
})();
