/**
 * minigames_d6_d7.js
 * Day 6 (Haunted Attic) & Day 7 (Secret Chapel) — 12 unique playable mini-games.
 */

import { GameRegistry } from './gameRegistry.js';
import { AudioSystem } from './audio.js';

export const DAY6_MINIGAMES = [
  GameRegistry.register({
    id: 'l6_moved_doll', levelId: 6, title: 'Identify the Moved Doll',
    mechanic: 'doll_position_diff', fragmentIndex: 0, fragmentName: 'D6 Fragment I – Porcelain Eye',
    objective: 'Compare the attic snapshot to the room log and spot which doll moved while your back was turned.',
    rewardClue: { id: 'clue_l6_doll', title: 'Red-Ribbon Doll', detail: 'Doll #3 turned toward the old wooden trunk.', levelId: 6 }
  }),
  GameRegistry.register({
    id: 'l6_furniture_arrange', levelId: 6, title: 'Arrange Attic Furniture',
    mechanic: 'room_slot_matching', fragmentIndex: 1, fragmentName: 'D6 Fragment II – Dusty Crate',
    objective: 'Restore the furniture positions from the old photo: Trunk Left · Chair Center · Lamp Right.',
    rewardClue: { id: 'clue_l6_furn', title: 'Hidden Floorboard', detail: 'Moving the chair uncovered muddy attic prints.', levelId: 6 }
  }),
  GameRegistry.register({
    id: 'l6_follow_prints', levelId: 6, title: 'Follow Attic Footprints',
    mechanic: 'compass_path_trace', fragmentIndex: 2, fragmentName: 'D6 Fragment III – Dust Track',
    objective: 'Follow the trail description: North → East → East → South to locate the music box.',
    rewardClue: { id: 'clue_l6_box', title: 'Rusted Music Box', detail: 'A folded strip inside plays four notes.', levelId: 6 }
  }),
  GameRegistry.register({
    id: 'l6_music_box', levelId: 6, title: 'Decode the Music-Box Message',
    mechanic: 'melody_code_entry', fragmentIndex: 3, fragmentName: 'D6 Fragment IV – Brass Comb',
    objective: 'Convert the 4 music box pitch letters into the 4-letter hidden word (H-O-M-E).',
    rewardClue: { id: 'clue_l6_melody', title: 'Lullaby Word', detail: 'The melody spelled "HOME" — etched beside the roof gear.', levelId: 6 }
  }),
  GameRegistry.register({
    id: 'l6_wooden_gear', levelId: 6, title: 'Rotating Wooden Mechanism',
    mechanic: 'gear_ratio_align', fragmentIndex: 4, fragmentName: 'D6 Fragment V – Oak Tooth',
    objective: 'Turn the 3 attic rafters gears until all 3 notches face EAST (90° →).',
    rewardClue: { id: 'clue_l6_gear', title: 'Unlatched Beam', detail: 'The gear cleared the fallen rafters path.', levelId: 6 }
  }),
  GameRegistry.register({
    id: 'l6_attic_obstacle', levelId: 6, title: 'Attic Obstacle Crossing',
    mechanic: 'beam_balance_steps', fragmentIndex: 5, fragmentName: 'D6 Fragment VI – Roof Slate',
    objective: 'Pick only the 3 solid roof beams (avoiding cracked rot boards) to reach the skylight fragment.',
    rewardClue: { id: 'clue_l6_done', title: 'Day 6 Complete', detail: 'All 6 Haunted Attic fragments recovered! Return to your 1st Floor Bedroom Desk.', levelId: 6 }
  })
];

export const DAY7_MINIGAMES = [
  GameRegistry.register({
    id: 'l7_light_beams', levelId: 7, title: 'Redirect Light Beams',
    mechanic: 'chapel_beam_mirror', fragmentIndex: 0, fragmentName: 'D7 Fragment I – Stained Shard',
    objective: 'Aim all 3 chapel brass reflectors to 45° so the moonlight strikes the center altar.',
    rewardClue: { id: 'clue_l7_beam', title: 'Lit Inscription', detail: 'Light hit the marble base revealing statue positions.', levelId: 7 }
  }),
  GameRegistry.register({
    id: 'l7_statues', levelId: 7, title: 'Arrange Chapel Statues',
    mechanic: 'statue_facing_order', fragmentIndex: 1, fragmentName: 'D7 Fragment II – Stone Wing',
    objective: 'Set each angel statue facing: Left → Center → Right.',
    rewardClue: { id: 'clue_l7_stat', title: 'Organ Chime', detail: 'Turning the angels unlocked the chapel organ.', levelId: 7 }
  }),
  GameRegistry.register({
    id: 'l7_musical_seq', levelId: 7, title: 'Reconstruct Musical Sequence',
    mechanic: 'organ_note_playback', fragmentIndex: 2, fragmentName: 'D7 Fragment III – Organ Pipe',
    objective: 'Play the stained-glass hymn notes in order: C → E → G → C.',
    rewardClue: { id: 'clue_l7_music', title: 'Resonant Hymn', detail: 'The chord vibrated the rotating stone wheel behind the pulpit.', levelId: 7 }
  }),
  GameRegistry.register({
    id: 'l7_symbol_wheel', levelId: 7, title: 'Rotating Symbol Wheel',
    mechanic: 'concentric_ring_align', fragmentIndex: 3, fragmentName: 'D7 Fragment IV – Halo Sigil',
    objective: 'Align the Outer, Middle, and Inner chapel wheel rings to 12 o’clock (✦).',
    rewardClue: { id: 'clue_l7_wheel', title: 'Architectural Mark', detail: 'Hidden arches form a repeating pattern of 3-6-9.', levelId: 7 }
  }),
  GameRegistry.register({
    id: 'l7_arch_pattern', levelId: 7, title: 'Architectural Pattern',
    mechanic: 'number_pattern_chapel', fragmentIndex: 4, fragmentName: 'D7 Fragment V – Carved Stone',
    objective: 'Complete the stained-glass rib count sequence: 3 , 6 , 9 , 12 , ?',
    rewardClue: { id: 'clue_l7_arch', title: 'Crypt Entry', detail: 'The hidden chamber sits beneath the 15th arch.', levelId: 7 }
  }),
  GameRegistry.register({
    id: 'l7_candle_chamber', levelId: 7, title: 'Candlelight Hidden Chamber',
    mechanic: 'candle_extinguish_riddle', fragmentIndex: 5, fragmentName: 'D7 Fragment VI – Tallow Wax',
    objective: 'Light the 3 cardinal altar candles (North, East, West) while leaving South dark.',
    rewardClue: { id: 'clue_l7_done', title: 'Day 7 Complete', detail: 'All 6 Secret Chapel fragments recovered! Return to your 1st Floor Bedroom Desk.', levelId: 7 }
  })
];

export function renderD6D7(def, container, { onComplete, onToast }) {
  // === DAY 6 ===
  if (def.id === 'l6_moved_doll') {
    container.innerHTML = `<div class="mg-grid-2x2">
      <button class="mg-tile-2x2" data-dl="1"><strong>Doll #1</strong><span>Facing West (Same)</span></button>
      <button class="mg-tile-2x2" data-dl="2"><strong>Doll #2</strong><span>Eyes Closed (Same)</span></button>
      <button class="mg-tile-2x2" data-dl="3"><strong>Doll #3</strong><span>Red Ribbon — Head turned 90°!</span></button>
      <button class="mg-tile-2x2" data-dl="4"><strong>Doll #4</strong><span>Sitting by Crate (Same)</span></button>
    </div>`;
    container.querySelectorAll('[data-dl]').forEach(b => b.onclick = () => {
      if (b.dataset.dl === '3') { AudioSystem.playWhisper(); AudioSystem.playFragment(); onToast('Doll #3 moved toward the trunk!'); setTimeout(() => onComplete(def), 400); }
      else { AudioSystem.playError(); onToast('That doll stayed in the same spot.'); }
    });
    return;
  }

  if (def.id === 'l6_furniture_arrange') {
    let slots = ['Lamp', 'Trunk', 'Chair'];
    const want = ['Trunk', 'Chair', 'Lamp'];
    let sel = null;
    container.innerHTML = `<p class="mg-hint-note center">Order left-to-right: <strong>Trunk → Chair → Lamp</strong></p><div class="mg-actions-row" id="fa-row"></div><div class="mg-actions-row"><button class="btn-tlc btn-tlc-primary" id="fa-go">Confirm Layout</button></div>`;
    const row = container.querySelector('#fa-row');
    const draw = () => {
      row.innerHTML = '';
      slots.forEach((s, i) => {
        const b = document.createElement('button');
        b.className = `btn-tlc ${sel === i ? 'btn-tlc-primary' : ''}`;
        b.textContent = `${i + 1}. ${s}`;
        b.onclick = () => { AudioSystem.playClick(); if (sel === null) sel = i; else { [slots[sel], slots[i]] = [slots[i], slots[sel]]; sel = null; } draw(); };
        row.appendChild(b);
      });
    };
    container.querySelector('#fa-go').onclick = () => {
      if (slots.every((s, i) => s === want[i])) { AudioSystem.playFragment(); onToast('Attic matches the old photograph!'); setTimeout(() => onComplete(def), 400); }
      else { AudioSystem.playError(); onToast('Match: Trunk · Chair · Lamp.'); }
    };
    return draw();
  }

  if (def.id === 'l6_follow_prints') {
    let path = [];
    const want = ['N', 'E', 'E', 'S'];
    container.innerHTML = `<p class="mg-hint-note center">Trace: <strong>N → E → E → S</strong></p><div class="mg-actions-row">${['N','E','S','W'].map(d => `<button class="btn-tlc" data-p="${d}">${d}</button>`).join('')}</div><p class="mg-hint-note center" id="fp-log">Path: —</p>`;
    container.querySelectorAll('[data-p]').forEach(b => b.onclick = () => {
      AudioSystem.playFootstep(); path.push(b.dataset.p);
      container.querySelector('#fp-log').textContent = `Path: ${path.join(' → ')}`;
      if (path.length === 4) {
        if (path.join('') === want.join('')) { AudioSystem.playFragment(); onToast('Found the rusted music box!'); setTimeout(() => onComplete(def), 400); }
        else { AudioSystem.playError(); onToast('Follow N → E → E → S!'); path = []; container.querySelector('#fp-log').textContent = 'Path: —'; }
      }
    });
    return;
  }

  if (def.id === 'l6_music_box') {
    container.innerHTML = `<div class="mg-cipher-card">♪ 8-15-13-5 ♪</div><p class="mg-hint-note center">Decode A=1..Z=26 to find the 4-letter lullaby word.</p><div class="mg-actions-row"><input class="tlc-input" id="mb-in" placeholder="4-letter word" style="min-width:200px;"/><button class="btn-tlc btn-tlc-primary" id="mb-go">Unlock Box</button></div>`;
    container.querySelector('#mb-go').onclick = () => {
      if (container.querySelector('#mb-in').value.trim().toUpperCase() === 'HOME') { AudioSystem.playUnlockFanfare(); onToast('Music box plays "HOME"!'); setTimeout(() => onComplete(def), 400); }
      else { AudioSystem.playError(); onToast('8=H, 15=O, 13=M, 5=E.'); }
    };
    return;
  }

  if (def.id === 'l6_wooden_gear') {
    const g = [0, 180, 270];
    container.innerHTML = `<div class="mg-dials-row" id="wg-row"></div><div class="mg-actions-row"><button class="btn-tlc btn-tlc-primary" id="wg-go">Engage Gears</button></div>`;
    const row = container.querySelector('#wg-row');
    const draw = () => {
      row.innerHTML = '';
      g.forEach((a, i) => {
        const b = document.createElement('button');
        b.className = 'mg-dial-slot';
        b.innerHTML = `<div class="mg-dial-symbol" style="transform:rotate(${a}deg);">⬆</div><span>Gear ${i + 1} (${a}°)</span>`;
        b.onclick = () => { AudioSystem.playTick(); g[i] = (g[i] + 90) % 360; draw(); };
        row.appendChild(b);
      });
    };
    container.querySelector('#wg-go').onclick = () => {
      if (g.every(a => a === 90)) { AudioSystem.playUnlockFanfare(); onToast('All 3 oak gears face East (90°)!'); setTimeout(() => onComplete(def), 400); }
      else { AudioSystem.playError(); onToast('Rotate every gear to 90° (pointing right →).'); }
    };
    return draw();
  }

  if (def.id === 'l6_attic_obstacle') {
    const boards = [
      { id: 1, text: 'Beam A — Thick dry oak', solid: true },
      { id: 2, text: 'Beam B — Cracked hollow rot', solid: false },
      { id: 3, text: 'Beam C — Iron-bolted joist', solid: true },
      { id: 4, text: 'Beam D — Wet splintered plank', solid: false },
      { id: 5, text: 'Beam E — Reinforced ridge beam', solid: true }
    ];
    const picked = new Set();
    container.innerHTML = `<p class="mg-hint-note center">Select all <strong>3 solid oak/iron beams</strong> to cross safely.</p><div class="mg-diary-list" id="ob-list"></div>`;
    const list = container.querySelector('#ob-list');
    boards.forEach(bd => {
      const btn = document.createElement('button');
      btn.className = 'mg-diary-strip';
      btn.textContent = bd.text;
      btn.onclick = () => {
        if (!bd.solid) { AudioSystem.playError(); onToast('It creaked! Avoid cracked/wet boards.'); return; }
        AudioSystem.playSnap(); picked.add(bd.id); btn.classList.add('selected'); btn.disabled = true;
        if (picked.size === 3) { AudioSystem.playFragment(); onToast('Reached the skylight fragment safely!'); setTimeout(() => onComplete(def), 400); }
      };
      list.appendChild(btn);
    });
    return;
  }

  // === DAY 7 ===
  if (def.id === 'l7_light_beams') {
    const ang = [0, 90, 135];
    container.innerHTML = `<div class="mg-dials-row" id="lb-row"></div><div class="mg-actions-row"><button class="btn-tlc btn-tlc-primary" id="lb-go">Focus Moonlight</button></div>`;
    const row = container.querySelector('#lb-row');
    const draw = () => {
      row.innerHTML = '';
      ang.forEach((a, i) => {
        const b = document.createElement('button');
        b.className = 'mg-dial-slot';
        b.innerHTML = `<div class="mg-dial-symbol" style="transform:rotate(${a}deg);">╱</div><span>Mirror ${i + 1} (${a}°)</span>`;
        b.onclick = () => { AudioSystem.playTick(); ang[i] = (ang[i] + 45) % 180; draw(); };
        row.appendChild(b);
      });
    };
    container.querySelector('#lb-go').onclick = () => {
      if (ang.every(a => a === 45)) { AudioSystem.playUnlockFanfare(); onToast('Moonlight blazes across the altar!'); setTimeout(() => onComplete(def), 400); }
      else { AudioSystem.playError(); onToast('Aim all 3 mirrors to 45°.'); }
    };
    return draw();
  }

  if (def.id === 'l7_statues') {
    const f = ['Right', 'Left', 'Center'];
    const want = ['Left', 'Center', 'Right'];
    const opts = ['Left', 'Center', 'Right'];
    container.innerHTML = `<div class="mg-dials-row" id="st-row"></div><div class="mg-actions-row"><button class="btn-tlc btn-tlc-primary" id="st-go">Check Statues</button></div>`;
    const row = container.querySelector('#st-row');
    const draw = () => {
      row.innerHTML = '';
      f.forEach((dir, i) => {
        const b = document.createElement('button');
        b.className = 'mg-dial-slot';
        b.innerHTML = `<strong>Angel #${i + 1}</strong><div class="mg-dial-symbol" style="width:92px;font-size:0.95rem;">${dir}</div>`;
        b.onclick = () => { AudioSystem.playTick(); f[i] = opts[(opts.indexOf(dir) + 1) % 3]; draw(); };
        row.appendChild(b);
      });
    };
    container.querySelector('#st-go').onclick = () => {
      if (f.every((v, i) => v === want[i])) { AudioSystem.playFragment(); onToast('Statues face outward cleanly!'); setTimeout(() => onComplete(def), 400); }
      else { AudioSystem.playError(); onToast('Set Angels 1→3 to: Left · Center · Right.'); }
    };
    return draw();
  }

  if (def.id === 'l7_musical_seq') {
    const notes = { C: 261.63, E: 329.63, G: 392.0, C2: 523.25 };
    let seq = [];
    container.innerHTML = `<p class="mg-hint-note center">Play hymn notes: <strong>C → E → G → C(High)</strong></p><div class="mg-actions-row">
      <button class="btn-tlc" data-n="C">C</button><button class="btn-tlc" data-n="E">E</button><button class="btn-tlc" data-n="G">G</button><button class="btn-tlc" data-n="C2">C (High)</button>
    </div><p class="mg-hint-note center" id="ms-log">Played: —</p>`;
    container.querySelectorAll('[data-n]').forEach(b => b.onclick = () => {
      AudioSystem.playShelfKnock(0, 0.3);
      seq.push(b.dataset.n);
      container.querySelector('#ms-log').textContent = `Played: ${seq.join(' → ')}`;
      if (seq.length === 4) {
        if (seq.join(',') === 'C,E,G,C2') { AudioSystem.playUnlockFanfare(); onToast('The stained-glass hymn resonated!'); setTimeout(() => onComplete(def), 400); }
        else { AudioSystem.playError(); onToast('Play: C → E → G → C (High).'); seq = []; container.querySelector('#ms-log').textContent = 'Played: —'; }
      }
    });
    return;
  }

  if (def.id === 'l7_symbol_wheel') {
    const rings = [2, 1, 3];
    const syms = ['✦', '☽', '✝', '☉'];
    container.innerHTML = `<div class="mg-dials-row" id="wh-row"></div><div class="mg-actions-row"><button class="btn-tlc btn-tlc-primary" id="wh-go">Align Wheel</button></div>`;
    const row = container.querySelector('#wh-row');
    const draw = () => {
      row.innerHTML = '';
      ['Outer', 'Middle', 'Inner'].forEach((lbl, i) => {
        const b = document.createElement('button');
        b.className = 'mg-dial-slot';
        b.innerHTML = `<strong>${lbl}</strong><div class="mg-dial-symbol">${syms[rings[i]]}</div>`;
        b.onclick = () => { AudioSystem.playTick(); rings[i] = (rings[i] + 1) % syms.length; draw(); };
        row.appendChild(b);
      });
    };
    container.querySelector('#wh-go').onclick = () => {
      if (rings.every(r => r === 0)) { AudioSystem.playUnlockFanfare(); onToast('All 3 chapel rings aligned to ✦!'); setTimeout(() => onComplete(def), 400); }
      else { AudioSystem.playError(); onToast('Set all three rings to ✦.'); }
    };
    return draw();
  }

  if (def.id === 'l7_arch_pattern') {
    container.innerHTML = `<div class="mg-cipher-card">3 ,  6 ,  9 ,  12 ,  ?</div><div class="mg-actions-row"><input class="tlc-input" id="ap-in" placeholder="Next number..." style="min-width:190px;"/><button class="btn-tlc btn-tlc-primary" id="ap-go">Carve Number</button></div>`;
    container.querySelector('#ap-go').onclick = () => {
      if (container.querySelector('#ap-in').value.trim() === '15') { AudioSystem.playFragment(); onToast('Correct: 15th arch unlocked!'); setTimeout(() => onComplete(def), 400); }
      else { AudioSystem.playError(); onToast('Each rib adds +3.'); }
    };
    return;
  }

  if (def.id === 'l7_candle_chamber') {
    const c = { North: false, East: false, South: true, West: false };
    container.innerHTML = `<p class="mg-hint-note center">Light <strong>North, East, West</strong> — keep <strong>South</strong> unlit.</p><div class="mg-dials-row" id="cc-row"></div><div class="mg-actions-row"><button class="btn-tlc btn-tlc-primary" id="cc-go">Reveal Crypt</button></div>`;
    const row = container.querySelector('#cc-row');
    const draw = () => {
      row.innerHTML = '';
      Object.keys(c).forEach(k => {
        const b = document.createElement('button');
        b.className = `btn-tlc ${c[k] ? 'btn-tlc-primary' : ''}`;
        b.innerHTML = `${c[k] ? '🕯️' : '○'} ${k}<br/><strong>${c[k] ? 'LIT' : 'DARK'}</strong>`;
        b.onclick = () => { AudioSystem.playTick(); c[k] = !c[k]; draw(); };
        row.appendChild(b);
      });
    };
    container.querySelector('#cc-go').onclick = () => {
      if (c.North && c.East && c.West && !c.South) { AudioSystem.playUnlockFanfare(); onToast('Crypt floor opens! Day 7 complete.'); setTimeout(() => onComplete(def), 450); }
      else { AudioSystem.playError(); onToast('Light North, East, West only (leave South DARK).'); }
    };
    return draw();
  }
}
