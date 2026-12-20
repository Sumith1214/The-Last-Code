/**
 * minigames_d4_d5.js
 * Day 4 (Forbidden Corridor) & Day 5 (Abandoned Laboratory) — 12 unique playable mini-games.
 */

import { GameRegistry } from './gameRegistry.js';
import { AudioSystem } from './audio.js';

export const DAY4_MINIGAMES = [
  GameRegistry.register({
    id: 'l4_ghost_shadow', levelId: 4, title: 'Identify the Ghost Shadow',
    mechanic: 'shadow_anomaly_spot', fragmentIndex: 0, fragmentName: 'D4 Fragment I – Hallway Shade',
    objective: 'Four silhouettes line the corridor wall. Click the ONE shadow with NO matching object.',
    rewardClue: { id: 'clue_l4_shadow', title: 'Unattached Shadow', detail: 'A tall figure stands behind the east arch without casting a reflection.', levelId: 4 }
  }),
  GameRegistry.register({
    id: 'l4_corridor_map', levelId: 4, title: 'Reconstruct the Corridor Map',
    mechanic: 'wing_label_ordering', fragmentIndex: 1, fragmentName: 'D4 Fragment II – Torn Blueprint',
    objective: 'Order the corridor sections from Entrance to Secret Arch: Gate → Gallery → Mirrors → Arch.',
    rewardClue: { id: 'clue_l4_map', title: 'False Wall', detail: 'The map exposes a decoy door at the Hall of Mirrors.', levelId: 4 }
  }),
  GameRegistry.register({
    id: 'l4_real_door', levelId: 4, title: 'Real Door Among Reflections',
    mechanic: 'reflection_odd_one_out', fragmentIndex: 2, fragmentName: 'D4 Fragment III – Tarnished Hinge',
    objective: 'Three doors reflect backward light; ONE casts a true warm candle shadow. Pick the real door.',
    rewardClue: { id: 'clue_l4_door', title: 'True Threshold', detail: 'Only Door C had warm wax drippings on its handle.', levelId: 4 }
  }),
  GameRegistry.register({
    id: 'l4_dir_sound', levelId: 4, title: 'Directional Sound Puzzle',
    mechanic: 'directional_sequence_listen', fragmentIndex: 3, fragmentName: 'D4 Fragment IV – Acoustic Tuning',
    objective: 'Click Play Echoes, listen to the stereo L → R → L pattern, and repeat it.',
    rewardClue: { id: 'clue_l4_sound', title: 'Echo Pattern', detail: 'The corridor floorboards vibrate on Left → Right → Left.', levelId: 4 }
  }),
  GameRegistry.register({
    id: 'l4_floor_tiles', levelId: 4, title: 'Safe Floor-Tile Sequence',
    mechanic: 'memory_path_tiles', fragmentIndex: 4, fragmentName: 'D4 Fragment V – Cracked Marble',
    objective: 'Step strictly on the numbered crimson tiles in order: 1 → 2 → 3 → 4.',
    rewardClue: { id: 'clue_l4_tiles', title: 'Hidden Seam', detail: 'A narrow vertical groove opened along the plaster.', levelId: 4 }
  }),
  GameRegistry.register({
    id: 'l4_wall_marks', levelId: 4, title: 'Wall Marking Hidden Passage',
    mechanic: 'glyph_cipher_entry', fragmentIndex: 5, fragmentName: 'D4 Fragment VI – Chalk Glyph',
    objective: 'Count the scratched tally marks per row (||| · | · ||||) to reveal the passage code.',
    rewardClue: { id: 'clue_l4_done', title: 'Day 4 Complete', detail: 'All 6 Forbidden Corridor fragments recovered! Return to your 1st Floor Bedroom Desk.', levelId: 4 }
  })
];

export const DAY5_MINIGAMES = [
  GameRegistry.register({
    id: 'l5_chem_symbols', levelId: 5, title: 'Arrange Chemical Symbols',
    mechanic: 'element_formula_sort', fragmentIndex: 0, fragmentName: 'D5 Fragment I – Glass Vial',
    objective: 'Assemble the symbols for Water + Silver + Iron: H2O · Ag · Fe.',
    rewardClue: { id: 'clue_l5_chem', title: 'Reagent Formula', detail: 'The mixture requires warming to exactly 65°C.', levelId: 5 }
  }),
  GameRegistry.register({
    id: 'l5_temperature', levelId: 5, title: 'Control Furnace Temperature',
    mechanic: 'thermostat_target_dial', fragmentIndex: 1, fragmentName: 'D5 Fragment II – Brass Gauge',
    objective: 'Use the slider to hold the experiment boiler at EXACTLY 65°C.',
    rewardClue: { id: 'clue_l5_temp', title: 'Stabilized Boil', detail: 'Power flickered off — the main lab circuit must be bridged.', levelId: 5 }
  }),
  GameRegistry.register({
    id: 'l5_circuit', levelId: 5, title: 'Complete the Electrical Circuit',
    mechanic: 'wire_bridge_toggles', fragmentIndex: 2, fragmentName: 'D5 Fragment III – Copper Wire',
    objective: 'Close the 3 broken relays (R1, R3, R4) while keeping damaged R2 OPEN.',
    rewardClue: { id: 'clue_l5_circ', title: 'Lab Notes Active', detail: 'The microscope projector illuminated the experiment log.', levelId: 5 }
  }),
  GameRegistry.register({
    id: 'l5_experiment_id', levelId: 5, title: 'Identify the Experiment',
    mechanic: 'evidence_deduction_lab', fragmentIndex: 3, fragmentName: 'D5 Fragment IV – Stained Chart',
    objective: 'From the notes (sound needle, silver coil, copper dish), identify what was built.',
    rewardClue: { id: 'clue_l5_exp', title: 'Echo Chronometer', detail: 'The doctor was trying to trap human voice memories in sound waves.', levelId: 5 }
  }),
  GameRegistry.register({
    id: 'l5_liquid_balance', levelId: 5, title: 'Balance Liquid Levels',
    mechanic: 'beaker_level_slider', fragmentIndex: 4, fragmentName: 'D5 Fragment V – Mercury Tube',
    objective: 'Equalize Beaker A and Beaker B to BOTH read exactly 50 mL.',
    rewardClue: { id: 'clue_l5_liq', title: 'Pressure Seal', detail: 'Equalizing the mercury freed the torn diagram sheet.', levelId: 5 }
  }),
  GameRegistry.register({
    id: 'l5_diagram', levelId: 5, title: 'Damaged Scientific Diagram',
    mechanic: 'diagram_part_order', fragmentIndex: 5, fragmentName: 'D5 Fragment VI – Blueprint Core',
    objective: 'Order the signal path from start to finish: Voice → Needle → Coil → Capsule.',
    rewardClue: { id: 'clue_l5_done', title: 'Day 5 Complete', detail: 'All 6 Abandoned Laboratory fragments recovered! Return to your 1st Floor Bedroom Desk.', levelId: 5 }
  })
];

export function renderD4D5(def, container, { onComplete, onToast }) {
  // === DAY 4 ===
  if (def.id === 'l4_ghost_shadow') {
    const items = [
      { id: 1, icon: '🕯️', text: 'Candle → Short round shadow' },
      { id: 2, icon: '🪑', text: 'Chair → Four-legged shadow' },
      { id: 3, icon: '🚪', text: 'Doorframe → Tall woman silhouette (NO object!)' },
      { id: 4, icon: '🏺', text: 'Urn → Curved vase shadow' }
    ];
    container.innerHTML = `<div class="mg-diary-list">${items.map(i => `<button class="mg-diary-strip" data-g="${i.id}"><span>${i.icon}</span><span>${i.text}</span></button>`).join('')}</div>`;
    container.querySelectorAll('[data-g]').forEach(b => b.onclick = () => {
      if (b.dataset.g === '3') { AudioSystem.playWhisper(); AudioSystem.playFragment(); onToast('That shadow belongs to no object here...'); setTimeout(() => onComplete(def), 450); }
      else { AudioSystem.playError(); onToast('That shadow matches a real object.'); }
    });
    return;
  }

  if (def.id === 'l4_corridor_map') {
    let seq = ['Mirrors', 'Gate', 'Arch', 'Gallery'];
    const want = ['Gate', 'Gallery', 'Mirrors', 'Arch'];
    let sel = null;
    container.innerHTML = `<div class="mg-actions-row" id="cm-row"></div><div class="mg-actions-row"><button class="btn-tlc btn-tlc-primary" id="cm-go">Verify Map</button></div>`;
    const row = container.querySelector('#cm-row');
    const draw = () => {
      row.innerHTML = '';
      seq.forEach((s, i) => {
        const b = document.createElement('button');
        b.className = `btn-tlc ${sel === i ? 'btn-tlc-primary' : ''}`;
        b.textContent = `${i + 1}. ${s}`;
        b.onclick = () => {
          AudioSystem.playClick();
          if (sel === null) sel = i; else { [seq[sel], seq[i]] = [seq[i], seq[sel]]; sel = null; }
          draw();
        };
        row.appendChild(b);
      });
    };
    container.querySelector('#cm-go').onclick = () => {
      if (seq.every((s, i) => s === want[i])) { AudioSystem.playFragment(); onToast('Corridor blueprint aligned!'); setTimeout(() => onComplete(def), 400); }
      else { AudioSystem.playError(); onToast('Order: Gate → Gallery → Mirrors → Arch.'); }
    };
    return draw();
  }

  if (def.id === 'l4_real_door') {
    container.innerHTML = `<div class="mg-diary-list">
      <button class="mg-diary-strip" data-d="A">Door A — Handle reflected on wrong side</button>
      <button class="mg-diary-strip" data-d="B">Door B — Flame bends away from breeze</button>
      <button class="mg-diary-strip" data-d="C">Door C — True warm wax & steady shadow</button>
      <button class="mg-diary-strip" data-d="D">Door D — Text reads backwards</button>
    </div>`;
    container.querySelectorAll('[data-d]').forEach(b => b.onclick = () => {
      if (b.dataset.d === 'C') { AudioSystem.playDoorOpen(); onToast('Door C is real!'); setTimeout(() => onComplete(def), 400); }
      else { AudioSystem.playError(); onToast('Illusion! Inspect the shadows and wax.'); }
    });
    return;
  }

  if (def.id === 'l4_dir_sound') {
    let input = [];
    container.innerHTML = `
      <div class="mg-actions-row"><button class="btn-tlc" id="ds-play">🔊 Play Echo Pattern</button></div>
      <div class="mg-actions-row">
        <button class="btn-tlc btn-tlc-primary" data-dir="L">LEFT</button>
        <button class="btn-tlc btn-tlc-primary" data-dir="R">RIGHT</button>
      </div>
      <p class="mg-hint-note center" id="ds-out">Entered: —</p>`;
    container.querySelector('#ds-play').onclick = () => {
      AudioSystem.playShelfKnock(-0.9, 0.5);
      setTimeout(() => AudioSystem.playShelfKnock(0.9, 0.5), 420);
      setTimeout(() => AudioSystem.playShelfKnock(-0.9, 0.5), 840);
      onToast('Listen carefully: Left → Right → Left.');
    };
    container.querySelectorAll('[data-dir]').forEach(b => b.onclick = () => {
      AudioSystem.playShelfKnock(b.dataset.dir === 'L' ? -0.9 : 0.9, 0.4);
      input.push(b.dataset.dir);
      container.querySelector('#ds-out').textContent = `Entered: ${input.join(' → ')}`;
      if (input.length === 3) {
        if (input.join('') === 'LRL') { AudioSystem.playFragment(); onToast('Echo sequence matched!'); setTimeout(() => onComplete(def), 400); }
        else { AudioSystem.playError(); onToast('Try again: L → R → L.'); input = []; container.querySelector('#ds-out').textContent = 'Entered: —'; }
      }
    });
    return;
  }

  if (def.id === 'l4_floor_tiles') {
    let next = 1;
    const order = [3, 1, 4, 2];
    container.innerHTML = `<div class="mg-grid-2x2" id="ft-grid"></div>`;
    const grid = container.querySelector('#ft-grid');
    order.forEach(num => {
      const b = document.createElement('button');
      b.className = 'mg-tile-2x2';
      b.innerHTML = `<strong>${num}</strong><span>Tile</span>`;
      b.onclick = () => {
        if (num === next) {
          AudioSystem.playSnap(); b.classList.add('selected'); b.disabled = true; next++;
          if (next > 4) { AudioSystem.playUnlockFanfare(); onToast('Safe path crossed!'); setTimeout(() => onComplete(def), 400); }
        } else { AudioSystem.playError(); onToast(`Step on tile #${next} next!`); }
      };
      grid.appendChild(b);
    });
    return;
  }

  if (def.id === 'l4_wall_marks') {
    container.innerHTML = `
      <div class="mg-cipher-card">|||  ·  |  ·  ||||</div>
      <div class="mg-actions-row">
        <input class="tlc-input" id="wm-in" placeholder="3-digit code" style="min-width:200px;" />
        <button class="btn-tlc btn-tlc-primary" id="wm-go">Slide Stone</button>
      </div>`;
    container.querySelector('#wm-go').onclick = () => {
      if (container.querySelector('#wm-in').value.replace(/\D/g, '') === '314') { AudioSystem.playDoorOpen(); onToast('Hidden passage unsealed (3-1-4)!'); setTimeout(() => onComplete(def), 400); }
      else { AudioSystem.playError(); onToast('Count each group of lines: 3 · 1 · 4.'); }
    };
    return;
  }

  // === DAY 5 ===
  if (def.id === 'l5_chem_symbols') {
    let picked = [];
    container.innerHTML = `<p class="mg-hint-note center">Click in order: <strong>Water (H2O) → Silver (Ag) → Iron (Fe)</strong></p><div class="mg-actions-row" id="ch-row"></div>`;
    ['Fe', 'H2O', 'Au', 'Ag'].forEach(sym => {
      const b = document.createElement('button');
      b.className = 'btn-tlc';
      b.textContent = sym;
      b.onclick = () => {
        AudioSystem.playClick();
        if (picked.includes(sym)) return;
        picked.push(sym); b.classList.add('btn-tlc-primary');
        if (picked.length === 3) {
          if (picked.join(',') === 'H2O,Ag,Fe') { AudioSystem.playFragment(); onToast('Correct reagent formula!'); setTimeout(() => onComplete(def), 400); }
          else { AudioSystem.playError(); onToast('Reset! Select H2O → Ag → Fe.'); picked = []; container.querySelectorAll('#ch-row button').forEach(x => x.classList.remove('btn-tlc-primary')); }
        }
      };
      container.querySelector('#ch-row').appendChild(b);
    });
    return;
  }

  if (def.id === 'l5_temperature') {
    container.innerHTML = `
      <div class="mg-cipher-card" id="tp-val">35°C</div>
      <div class="mg-actions-row"><input type="range" id="tp-sl" min="20" max="100" value="35" style="width:280px;" /><button class="btn-tlc btn-tlc-primary" id="tp-go">Stabilize</button></div>`;
    const sl = container.querySelector('#tp-sl');
    sl.oninput = () => container.querySelector('#tp-val').textContent = `${sl.value}°C`;
    container.querySelector('#tp-go').onclick = () => {
      if (Number(sl.value) === 65) { AudioSystem.playUnlockFanfare(); onToast('Boiler locked at 65°C!'); setTimeout(() => onComplete(def), 400); }
      else { AudioSystem.playError(); onToast('Adjust boiler slider to EXACTLY 65°C.'); }
    };
    return;
  }

  if (def.id === 'l5_circuit') {
    const rel = [false, false, false, false];
    container.innerHTML = `<div class="mg-dials-row" id="cir-row"></div><div class="mg-actions-row"><button class="btn-tlc btn-tlc-primary" id="cir-go">Power On</button></div>`;
    const row = container.querySelector('#cir-row');
    const draw = () => {
      row.innerHTML = '';
      rel.forEach((on, i) => {
        const b = document.createElement('button');
        b.className = `btn-tlc ${on ? 'btn-tlc-primary' : ''}`;
        b.innerHTML = `R${i + 1}<br/><strong>${on ? 'CLOSED' : 'OPEN'}</strong>`;
        b.onclick = () => { AudioSystem.playTick(); rel[i] = !rel[i]; draw(); };
        row.appendChild(b);
      });
    };
    container.querySelector('#cir-go').onclick = () => {
      if (rel[0] && !rel[1] && rel[2] && rel[3]) { AudioSystem.playUnlockFanfare(); onToast('Power restored safely!'); setTimeout(() => onComplete(def), 400); }
      else { AudioSystem.playError(); onToast('Close R1, R3, R4 — keep damaged R2 OPEN!'); }
    };
    return draw();
  }

  if (def.id === 'l5_experiment_id') {
    container.innerHTML = `<div class="mg-diary-list">
      <button class="mg-diary-strip" data-ex="1">A. Gold alchemy furnace</button>
      <button class="mg-diary-strip" data-ex="2">B. Echo Chronometer (voice-memory recorder)</button>
      <button class="mg-diary-strip" data-ex="3">C. Weather lightning rod</button>
    </div>`;
    container.querySelectorAll('[data-ex]').forEach(b => b.onclick = () => {
      if (b.dataset.ex === '2') { AudioSystem.playFragment(); onToast('Confirmed: The Echo Chronometer!'); setTimeout(() => onComplete(def), 400); }
      else { AudioSystem.playError(); onToast('Check clues: sound needle + silver coil.'); }
    });
    return;
  }

  if (def.id === 'l5_liquid_balance') {
    container.innerHTML = `
      <div class="mg-actions-row">
        <label>Beaker A: <strong id="la">20</strong> mL <input type="range" id="sa" min="0" max="100" value="20"/></label>
        <label>Beaker B: <strong id="lb">80</strong> mL <input type="range" id="sb" min="0" max="100" value="80"/></label>
      </div>
      <div class="mg-actions-row"><button class="btn-tlc btn-tlc-primary" id="liq-go">Lock Valves</button></div>`;
    const sa = container.querySelector('#sa'), sb = container.querySelector('#sb');
    sa.oninput = () => container.querySelector('#la').textContent = sa.value;
    sb.oninput = () => container.querySelector('#lb').textContent = sb.value;
    container.querySelector('#liq-go').onclick = () => {
      if (Number(sa.value) === 50 && Number(sb.value) === 50) { AudioSystem.playUnlockFanfare(); onToast('Both beakers balanced at 50 mL!'); setTimeout(() => onComplete(def), 400); }
      else { AudioSystem.playError(); onToast('Set both Beaker A and Beaker B to 50 mL.'); }
    };
    return;
  }

  if (def.id === 'l5_diagram') {
    let seq = ['Coil', 'Voice', 'Capsule', 'Needle'];
    const want = ['Voice', 'Needle', 'Coil', 'Capsule'];
    let sel = null;
    container.innerHTML = `<div class="mg-actions-row" id="dg-row"></div><div class="mg-actions-row"><button class="btn-tlc btn-tlc-primary" id="dg-go">Verify Diagram</button></div>`;
    const row = container.querySelector('#dg-row');
    const draw = () => {
      row.innerHTML = '';
      seq.forEach((s, i) => {
        const b = document.createElement('button');
        b.className = `btn-tlc ${sel === i ? 'btn-tlc-primary' : ''}`;
        b.textContent = `${i + 1}. ${s}`;
        b.onclick = () => { AudioSystem.playClick(); if (sel === null) sel = i; else { [seq[sel], seq[i]] = [seq[i], seq[sel]]; sel = null; } draw(); };
        row.appendChild(b);
      });
    };
    container.querySelector('#dg-go').onclick = () => {
      if (seq.every((s, i) => s === want[i])) { AudioSystem.playFragment(); onToast('Scientific diagram completed!'); setTimeout(() => onComplete(def), 400); }
      else { AudioSystem.playError(); onToast('Order: Voice → Needle → Coil → Capsule.'); }
    };
    return draw();
  }
}
