/**
 * minigames_d2_d3.js
 * Day 2 (Locked Bedroom) & Day 3 (Underground Basement) — 12 unique playable mini-games.
 */

import { GameRegistry } from './gameRegistry.js';
import { AudioSystem } from './audio.js';

export const DAY2_MINIGAMES = [
  GameRegistry.register({
    id: 'l2_mirror_rotate', levelId: 2, title: 'Rotate Mirrors to Align Reflection',
    mechanic: 'mirror_angle_alignment', fragmentIndex: 0, fragmentName: 'D2 Fragment I – Cracked Glass',
    objective: 'Rotate all 4 vanity mirror shards until every shard forms a straight vertical reflection (0° / 180° aligned ↑).',
    rewardClue: { id: 'clue_l2_mirror', title: 'Aligned Reflection', detail: 'A figure inside the glass pointed toward the middle drawer.', levelId: 2 }
  }),
  GameRegistry.register({
    id: 'l2_family_photo', levelId: 2, title: 'Reconstruct the Family Photograph',
    mechanic: 'photo_tile_swap_2x2', fragmentIndex: 1, fragmentName: 'D2 Fragment II – Torn Portrait',
    objective: 'Click any two tiles in the 2×2 portrait grid to swap them into the correct order (Top-L, Top-R, Bot-L, Bot-R).',
    rewardClue: { id: 'clue_l2_photo', title: 'Scratched Out Face', detail: 'On the back of the portrait is written: "3rd drawer hides the truth."', levelId: 2 }
  }),
  GameRegistry.register({
    id: 'l2_correct_drawer', levelId: 2, title: 'Identify the Correct Drawer',
    mechanic: 'visual_clue_drawer_pick', fragmentIndex: 2, fragmentName: 'D2 Fragment III – Brass Knob',
    objective: 'Read the three scratch marks and open the ONE drawer matching every clue.',
    rewardClue: { id: 'clue_l2_drawer', title: 'Stained Velvet Key', detail: 'Inside Drawer #3 rests a smeared ink note.', levelId: 2 }
  }),
  GameRegistry.register({
    id: 'l2_handwriting', levelId: 2, title: 'Decode Distorted Handwriting',
    mechanic: 'reversed_text_decoder', fragmentIndex: 3, fragmentName: 'D2 Fragment IV – Inked Letter',
    objective: 'The diary note was written backwards inside a mirror. Read and type the decoded word.',
    rewardClue: { id: 'clue_l2_note', title: 'Mirror Warning', detail: 'Reversed letters spell "SILENCE" — a reminder not to wake what listens.', levelId: 2 }
  }),
  GameRegistry.register({
    id: 'l2_footprints', levelId: 2, title: 'Match Footprints to Objects',
    mechanic: 'footprint_evidence_match', fragmentIndex: 4, fragmentName: 'D2 Fragment V – Muddy Sole',
    objective: 'Match each bloody footprint trail to the object where it stopped.',
    rewardClue: { id: 'clue_l2_steps', title: 'Wardrobe Trail', detail: 'Small wet prints ended right in front of the antique wardrobe lock.', levelId: 2 }
  }),
  GameRegistry.register({
    id: 'l2_wardrobe_combo', levelId: 2, title: 'Mechanical Wardrobe Combination',
    mechanic: 'three_tumbler_wardrobe', fragmentIndex: 5, fragmentName: 'D2 Fragment VI – Cedar Splinter',
    objective: 'Set the 3 brass wardrobe tumblers to: Drawer # (3) · Portrait Count (4) · Letters in "ASH" (3) → 3-4-3.',
    rewardClue: { id: 'clue_l2_done', title: 'Day 2 Complete', detail: 'Return to your 1st Floor Bedroom Desk to assemble Day 2’s puzzle piece.', levelId: 2 }
  })
];

export const DAY3_MINIGAMES = [
  GameRegistry.register({
    id: 'l3_dark_maze', levelId: 3, title: 'Navigate the Dark Basement Maze',
    mechanic: 'grid_maze_navigation', fragmentIndex: 0, fragmentName: 'D3 Fragment I – Damp Stone',
    objective: 'Guide the glowing dot from S to E through the dark basement corridors using arrow buttons.',
    rewardClue: { id: 'clue_l3_maze', title: 'Flooded Junction', detail: 'A valve map hung at the exit of the dark maze.', levelId: 3 }
  }),
  GameRegistry.register({
    id: 'l3_pipe_network', levelId: 3, title: 'Complete the Pipe Network',
    mechanic: 'pipe_rotation_flow', fragmentIndex: 1, fragmentName: 'D3 Fragment II – Rusted Elbow',
    objective: 'Rotate the 4 brass pipe sections so steam flows straight from LEFT inlet to RIGHT outlet.',
    rewardClue: { id: 'clue_l3_pipe', title: 'Drained Cistern', detail: 'Water receded, revealing three rhythmic dripping echoes.', levelId: 3 }
  }),
  GameRegistry.register({
    id: 'l3_sound_source', levelId: 3, title: 'Locate the Source of the Sound',
    mechanic: 'drip_frequency_radar', fragmentIndex: 2, fragmentName: 'D3 Fragment III – Iron Valve',
    objective: 'Listen to the sonar drip rate across 4 basement corners and pinpoint the active leak.',
    rewardClue: { id: 'clue_l3_drip', title: 'Floor Drain Grate', detail: 'Under the dripping pipe lie four sunken pressure plates.', levelId: 3 }
  }),
  GameRegistry.register({
    id: 'l3_pressure_plates', levelId: 3, title: 'Pressure-Plate Sequence',
    mechanic: 'ordered_plate_step', fragmentIndex: 3, fragmentName: 'D3 Fragment IV – Copper Plate',
    objective: 'Press the 4 stone plates in ascending weight order: Feather → Key → Book → Anvil.',
    rewardClue: { id: 'clue_l3_plate', title: 'Counterweight Lever', detail: 'The floor unlocked the hanging iron scale.', levelId: 3 }
  }),
  GameRegistry.register({
    id: 'l3_weight_balance', levelId: 3, title: 'Balance the Mechanical Weight',
    mechanic: 'scale_equilibrium_math', fragmentIndex: 4, fragmentName: 'D3 Fragment V – Lead Weight',
    objective: 'The left pan holds 14 kg. Pick weights totaling EXACTLY 14 kg on the right pan to level the beam.',
    rewardClue: { id: 'clue_l3_scale', title: 'Breaker Box', detail: 'Leveling the scale powered the basement switch panel.', levelId: 3 }
  }),
  GameRegistry.register({
    id: 'l3_switch_order', levelId: 3, title: 'Arrange Basement Switches',
    mechanic: 'toggle_switch_binary', fragmentIndex: 5, fragmentName: 'D3 Fragment VI – Fused Coil',
    objective: 'Flip the 4 iron switches to match the red schematic pattern: ON · OFF · ON · ON.',
    rewardClue: { id: 'clue_l3_done', title: 'Day 3 Complete', detail: 'All 6 Underground Basement fragments recovered! Return to your 1st Floor Bedroom Desk.', levelId: 3 }
  })
];

export function renderD2D3(def, container, { onComplete, onToast }) {
  // === DAY 2 ===
  if (def.id === 'l2_mirror_rotate') {
    const angles = [90, 270, 90, 45];
    container.innerHTML = `<div class="mg-dials-row" id="m-row"></div><div class="mg-actions-row"><button class="btn-tlc btn-tlc-primary" id="m-chk">Lock Mirrors</button></div>`;
    const row = container.querySelector('#m-row');
    const draw = () => {
      row.innerHTML = '';
      angles.forEach((ang, i) => {
        const b = document.createElement('button');
        b.className = 'mg-dial-slot';
        b.innerHTML = `<div class="mg-dial-symbol" style="transform:rotate(${ang}deg);transition:transform 0.2s;">⬆</div><span>Shard ${i + 1} (${ang}°)</span>`;
        b.onclick = () => { AudioSystem.playTick(); angles[i] = (angles[i] + 45) % 360; draw(); };
        row.appendChild(b);
      });
    };
    container.querySelector('#m-chk').onclick = () => {
      if (angles.every(a => a === 0)) { AudioSystem.playUnlockFanfare(); onToast('All 4 mirror shards aligned!'); setTimeout(() => onComplete(def), 400); }
      else { AudioSystem.playError(); onToast('Rotate every mirror shard to point straight UP (0°).'); }
    };
    return draw();
  }

  if (def.id === 'l2_family_photo') {
    const labels = ['Father (Top-L)', 'Mother (Top-R)', 'Child (Bot-L)', 'Shadow (Bot-R)'];
    let order = [2, 0, 3, 1];
    let sel = null;
    container.innerHTML = `<div class="mg-grid-2x2" id="fp-grid"></div><div class="mg-actions-row"><button class="btn-tlc btn-tlc-primary" id="fp-chk">Verify Portrait</button></div>`;
    const grid = container.querySelector('#fp-grid');
    const draw = () => {
      grid.innerHTML = '';
      order.forEach((val, idx) => {
        const btn = document.createElement('button');
        btn.className = `mg-tile-2x2 ${sel === idx ? 'selected' : ''}`;
        btn.innerHTML = `<strong>${val + 1}</strong><span>${labels[val]}</span>`;
        btn.onclick = () => {
          AudioSystem.playClick();
          if (sel === null) sel = idx;
          else { [order[sel], order[idx]] = [order[idx], order[sel]]; sel = null; AudioSystem.playSnap(); }
          draw();
        };
        grid.appendChild(btn);
      });
    };
    container.querySelector('#fp-chk').onclick = () => {
      if (order.every((v, i) => v === i)) { AudioSystem.playFragment(); onToast('Family portrait restored!'); setTimeout(() => onComplete(def), 400); }
      else { AudioSystem.playError(); onToast('Arrange tiles 1 → 2 (top row), 3 → 4 (bottom row).'); }
    };
    return draw();
  }

  if (def.id === 'l2_correct_drawer') {
    container.innerHTML = `
      <p class="mg-hint-note center">Clues: <em>Not the top drawer. Not the bottom drawer. Has brass scratches on the right handle.</em></p>
      <div class="mg-drawer-stack">
        <button class="mg-diary-strip" data-d="1">Drawer #1 (Top) — Clean oak handle, dusty</button>
        <button class="mg-diary-strip" data-d="2">Drawer #2 (Upper-Mid) — Cracked glass knob</button>
        <button class="mg-diary-strip" data-d="3">Drawer #3 (Lower-Mid) — Brass scratches on right handle</button>
        <button class="mg-diary-strip" data-d="4">Drawer #4 (Bottom) — Sealed with dried wax</button>
      </div>`;
    container.querySelectorAll('[data-d]').forEach(b => b.onclick = () => {
      if (b.dataset.d === '3') { AudioSystem.playUnlockFanfare(); onToast('Drawer #3 slides open!'); setTimeout(() => onComplete(def), 400); }
      else { AudioSystem.playError(); onToast('Empty — re-read the brass scratch clue.'); }
    });
    return;
  }

  if (def.id === 'l2_handwriting') {
    container.innerHTML = `
      <div class="mg-cipher-card">ECNELIS</div>
      <p class="mg-hint-note center">Read the mirror-reversed handwriting backwards and type the real word.</p>
      <div class="mg-actions-row">
        <input class="tlc-input" id="hw-in" placeholder="Decoded word..." style="min-width:220px;" />
        <button class="btn-tlc btn-tlc-primary" id="hw-chk">Decode</button>
      </div>`;
    container.querySelector('#hw-chk').onclick = () => {
      const v = container.querySelector('#hw-in').value.trim().toUpperCase();
      if (v === 'SILENCE') { AudioSystem.playFragment(); onToast('Decoded: SILENCE!'); setTimeout(() => onComplete(def), 400); }
      else { AudioSystem.playError(); onToast('Read E-C-N-E-L-I-S from right to left.'); }
    };
    return;
  }

  if (def.id === 'l2_footprints') {
    const pairs = [['Tiny Wet Prints', 'Wardrobe'], ['Heavy Boot Prints', 'Window'], ['Bare Bloody Prints', 'Mirror']];
    container.innerHTML = `
      <p class="mg-hint-note center">Select the exact object where the <strong>Tiny Wet Prints</strong> ended.</p>
      <div class="mg-actions-row">
        <button class="btn-tlc" data-fp="Window">Window</button>
        <button class="btn-tlc" data-fp="Mirror">Mirror</button>
        <button class="btn-tlc" data-fp="Wardrobe">Wardrobe</button>
        <button class="btn-tlc" data-fp="Bed">Under Bed</button>
      </div>
      <p class="mg-hint-note center" style="margin-top:12px;">Clue log: Heavy boots stopped near broken glass • Bare feet stood facing reflections • Small wet drops crept inside the cedar doors.</p>`;
    container.querySelectorAll('[data-fp]').forEach(b => b.onclick = () => {
      if (b.dataset.fp === 'Wardrobe') { AudioSystem.playFragment(); onToast('Matched! Wet prints lead to the Wardrobe!'); setTimeout(() => onComplete(def), 400); }
      else { AudioSystem.playError(); onToast('Follow the clue: "Small wet drops crept inside the cedar doors."'); }
    });
    return;
  }

  if (def.id === 'l2_wardrobe_combo') {
    const digits = [0, 0, 0];
    container.innerHTML = `<div class="mg-dials-row" id="wc-row"></div><div class="mg-actions-row"><button class="btn-tlc btn-tlc-primary" id="wc-go">Open Wardrobe</button></div>`;
    const row = container.querySelector('#wc-row');
    const draw = () => {
      row.innerHTML = '';
      digits.forEach((d, i) => {
        const box = document.createElement('div');
        box.className = 'mg-dial-slot';
        box.innerHTML = `<button class="btn-tlc btn-tlc-sm" data-u="${i}">▲</button><div class="mg-dial-symbol">${d}</div><button class="btn-tlc btn-tlc-sm" data-d="${i}">▼</button>`;
        box.querySelector('[data-u]').onclick = () => { AudioSystem.playTick(); digits[i] = (digits[i] + 1) % 10; draw(); };
        box.querySelector('[data-d]').onclick = () => { AudioSystem.playTick(); digits[i] = (digits[i] + 9) % 10; draw(); };
        row.appendChild(box);
      });
    };
    container.querySelector('#wc-go').onclick = () => {
      if (digits.join('') === '343') { AudioSystem.playUnlockFanfare(); onToast('The antique wardrobe opens!'); setTimeout(() => onComplete(def), 450); }
      else { AudioSystem.playError(); onToast('Target code: 3 - 4 - 3.'); }
    };
    return draw();
  }

  // === DAY 3 ===
  if (def.id === 'l3_dark_maze') {
    const grid = [
      [0,1,0,0,0],
      [0,1,0,1,0],
      [0,0,0,1,0],
      [1,1,0,1,0],
      [0,0,0,0,2]
    ];
    let px = 0, py = 0;
    container.innerHTML = `
      <div class="mg-maze-grid" id="mz-grid"></div>
      <div class="mg-actions-row">
        <button class="btn-tlc btn-tlc-sm" data-m="0,-1">▲</button>
        <button class="btn-tlc btn-tlc-sm" data-m="-1,0">◀</button>
        <button class="btn-tlc btn-tlc-sm" data-m="0,1">▼</button>
        <button class="btn-tlc btn-tlc-sm" data-m="1,0">▶</button>
      </div>`;
    const gEl = container.querySelector('#mz-grid');
    const draw = () => {
      gEl.innerHTML = '';
      for (let y = 0; y < 5; y++) for (let x = 0; x < 5; x++) {
        const cell = document.createElement('div');
        cell.className = `mg-maze-cell ${grid[y][x] === 1 ? 'wall' : ''} ${x === px && y === py ? 'player' : ''} ${grid[y][x] === 2 ? 'exit' : ''}`;
        cell.textContent = x === px && y === py ? '●' : grid[y][x] === 2 ? 'E' : (x === 0 && y === 0 ? 'S' : '');
        gEl.appendChild(cell);
      }
    };
    container.querySelectorAll('[data-m]').forEach(b => b.onclick = () => {
      const [dx, dy] = b.dataset.m.split(',').map(Number);
      const nx = px + dx, ny = py + dy;
      if (nx >= 0 && nx < 5 && ny >= 0 && ny < 5 && grid[ny][nx] !== 1) {
        AudioSystem.playFootstep(); px = nx; py = ny; draw();
        if (grid[ny][nx] === 2) { AudioSystem.playFragment(); onToast('Escaped the dark basement maze!'); setTimeout(() => onComplete(def), 400); }
      } else AudioSystem.playError();
    });
    return draw();
  }

  if (def.id === 'l3_pipe_network') {
    const rot = [90, 0, 90, 90]; // all horizontal when rot === 0 or 180
    container.innerHTML = `<div class="mg-dials-row" id="pp-row"></div><div class="mg-actions-row"><button class="btn-tlc btn-tlc-primary" id="pp-chk">Release Steam</button></div>`;
    const row = container.querySelector('#pp-row');
    const draw = () => {
      row.innerHTML = '';
      rot.forEach((r, i) => {
        const b = document.createElement('button');
        b.className = 'mg-dial-slot';
        b.innerHTML = `<div class="mg-dial-symbol" style="transform:rotate(${r}deg);">━</div><span>Pipe ${i + 1}</span>`;
        b.onclick = () => { AudioSystem.playTick(); rot[i] = (rot[i] + 90) % 180; draw(); };
        row.appendChild(b);
      });
    };
    container.querySelector('#pp-chk').onclick = () => {
      if (rot.every(r => r === 0)) { AudioSystem.playUnlockFanfare(); onToast('Steam surges cleanly through the pipes!'); setTimeout(() => onComplete(def), 400); }
      else { AudioSystem.playError(); onToast('Align every pipe horizontally (━) so steam connects.'); }
    };
    return draw();
  }

  if (def.id === 'l3_sound_source') {
    let pick = null;
    container.innerHTML = `<div class="mg-shelves-row" style="grid-template-columns:repeat(4,1fr);" id="ss-row"></div><div class="mg-actions-row"><button class="btn-tlc btn-tlc-primary" id="ss-go" disabled>Open Grate</button></div>`;
    const row = container.querySelector('#ss-row');
    const go = container.querySelector('#ss-go');
    ['North Wall', 'East Drain', 'South Sump', 'West Pipe'].forEach((name, i) => {
      const target = 1;
      const card = document.createElement('div');
      card.className = 'mg-shelf-card';
      card.innerHTML = `<div class="shelf-icon">💧</div><strong>${name}</strong><div class="echo-bar"><span class="echo-fill"></span></div><button class="btn-tlc btn-tlc-sm">🔊 Sonar</button>`;
      card.querySelector('button').onclick = () => {
        const dist = Math.abs(i - target);
        AudioSystem.playShelfKnock((i - 1.5) * 0.5, Math.max(0.12, 0.55 - dist * 0.16));
        card.querySelector('.echo-fill').style.width = `${Math.max(18, 100 - dist * 28)}%`;
        pick = i; [...row.children].forEach(c => c.classList.remove('selected')); card.classList.add('selected'); go.disabled = false;
      };
      row.appendChild(card);
    });
    go.onclick = () => {
      if (pick === 1) { AudioSystem.playFragment(); onToast('Found the active leak beneath the East Drain!'); setTimeout(() => onComplete(def), 400); }
      else { AudioSystem.playError(); onToast('Compare the sonar bars — pick the strongest drip!'); }
    };
    return;
  }

  if (def.id === 'l3_pressure_plates') {
    const seq = ['Anvil', 'Feather', 'Book', 'Key'];
    const want = ['Feather', 'Key', 'Book', 'Anvil'];
    let picked = [];
    container.innerHTML = `<p class="mg-hint-note center">Order from <strong>lightest → heaviest</strong>: Feather → Key → Book → Anvil</p><div class="mg-actions-row" id="pl-row"></div><p class="mg-hint-note center" id="pl-out">Pressed: none</p>`;
    const row = container.querySelector('#pl-row');
    const out = container.querySelector('#pl-out');
    seq.forEach(item => {
      const b = document.createElement('button');
      b.className = 'btn-tlc';
      b.textContent = item;
      b.onclick = () => {
        AudioSystem.playTick();
        if (picked.includes(item)) return;
        picked.push(item);
        out.textContent = `Pressed: ${picked.join(' → ')}`;
        if (picked.length === 4) {
          if (picked.every((p, i) => p === want[i])) { AudioSystem.playUnlockFanfare(); onToast('Pressure plates unlocked!'); setTimeout(() => onComplete(def), 400); }
          else { AudioSystem.playError(); onToast('Wrong weight order! Resetting plates...'); picked = []; out.textContent = 'Pressed: none'; }
        }
      };
      row.appendChild(b);
    });
    return;
  }

  if (def.id === 'l3_weight_balance') {
    const weights = [2, 3, 5, 6, 8];
    const picked = new Set();
    container.innerHTML = `<p class="mg-hint-note center">Left Pan: <strong>14 kg</strong> &nbsp;|&nbsp; Right Pan: <strong id="wb-sum">0 kg</strong></p><div class="mg-actions-row" id="wb-row"></div>`;
    const row = container.querySelector('#wb-row');
    const sumEl = container.querySelector('#wb-sum');
    weights.forEach(w => {
      const b = document.createElement('button');
      b.className = 'btn-tlc';
      b.textContent = `${w} kg`;
      b.onclick = () => {
        AudioSystem.playClick();
        if (picked.has(w)) picked.delete(w); else picked.add(w);
        b.classList.toggle('btn-tlc-primary', picked.has(w));
        const total = [...picked].reduce((a, c) => a + c, 0);
        sumEl.textContent = `${total} kg`;
        if (total === 14) { AudioSystem.playUnlockFanfare(); onToast('Scale balanced perfectly at 14 kg!'); setTimeout(() => onComplete(def), 450); }
      };
      row.appendChild(b);
    });
    return;
  }

  if (def.id === 'l3_switch_order') {
    const sw = [false, true, false, false];
    const target = [true, false, true, true];
    container.innerHTML = `<div class="mg-dials-row" id="sw-row"></div><div class="mg-actions-row"><button class="btn-tlc btn-tlc-primary" id="sw-go">Engage Breaker</button></div>`;
    const row = container.querySelector('#sw-row');
    const draw = () => {
      row.innerHTML = '';
      sw.forEach((on, i) => {
        const b = document.createElement('button');
        b.className = `btn-tlc ${on ? 'btn-tlc-primary' : ''}`;
        b.innerHTML = `Switch ${i + 1}<br/><strong>${on ? 'ON' : 'OFF'}</strong>`;
        b.onclick = () => { AudioSystem.playTick(); sw[i] = !sw[i]; draw(); };
        row.appendChild(b);
      });
    };
    container.querySelector('#sw-go').onclick = () => {
      if (sw.every((v, i) => v === target[i])) { AudioSystem.playUnlockFanfare(); onToast('Breaker powered! Day 3 complete.'); setTimeout(() => onComplete(def), 450); }
      else { AudioSystem.playError(); onToast('Match schematic: ON · OFF · ON · ON.'); }
    };
    return draw();
  }
}
