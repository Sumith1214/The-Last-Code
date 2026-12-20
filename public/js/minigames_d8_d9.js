/**
 * minigames_d8_d9.js
 * Day 8 (Shadow Chamber) & Day 9 (Final Secret Room) — 12 unique playable mini-games.
 * Completing Day 9's puzzle piece lets you assemble the 3×3 Chapter 1 Painting and reveal the final code!
 */

import { GameRegistry } from './gameRegistry.js';
import { AudioSystem } from './audio.js';

export const DAY8_MINIGAMES = [
  GameRegistry.register({
    id: 'l8_shadow_match', levelId: 8, title: 'Match Shadows to Objects',
    mechanic: 'silhouette_pairing', fragmentIndex: 0, fragmentName: 'D8 Fragment I – Ink Silhouette',
    objective: 'Identify which object casts the jagged crescent-with-handle shadow.',
    rewardClue: { id: 'clue_l8_shad', title: 'Sickle Key Shadow', detail: 'A curved brass key was hidden inside the east alcove.', levelId: 8 }
  }),
  GameRegistry.register({
    id: 'l8_perspective', levelId: 8, title: 'Perspective Illusion Puzzle',
    mechanic: 'depth_scale_select', fragmentIndex: 1, fragmentName: 'D8 Fragment II – Angled Frame',
    objective: 'Two pillars appear unequal in fog; select the mathematically taller measurement.',
    rewardClue: { id: 'clue_l8_persp', title: 'Measured Hall', detail: 'True geometry breaks the chamber illusion.', levelId: 8 }
  }),
  GameRegistry.register({
    id: 'l8_bad_reflection', levelId: 8, title: 'Identify Incorrect Reflection',
    mechanic: 'mirror_mismatch_pick', fragmentIndex: 2, fragmentName: 'D8 Fragment III – Silver Shard',
    objective: 'Spot which mirror reflection contradicts the real candlelit room.',
    rewardClue: { id: 'clue_l8_refl', title: 'False Glass', detail: 'Mirror #2 showed the door ajar even while bolted shut.', levelId: 8 }
  }),
  GameRegistry.register({
    id: 'l8_layout_rebuild', levelId: 8, title: 'Reconstruct Changing Layout',
    mechanic: 'rotating_chamber_order', fragmentIndex: 3, fragmentName: 'D8 Fragment IV – Moving Stone',
    objective: 'Click the 4 compass chambers in clockwise rotation starting from North: N → E → S → W.',
    rewardClue: { id: 'clue_l8_lay', title: 'Frozen Walls', detail: 'The shifting room locked neatly into place.', levelId: 8 }
  }),
  GameRegistry.register({
    id: 'l8_overlap_silh', levelId: 8, title: 'Match Overlapping Silhouettes',
    mechanic: 'composite_shape_decode', fragmentIndex: 4, fragmentName: 'D8 Fragment V – Dual Mask',
    objective: 'Two overlapped silhouettes combine a Key + Hourglass. Choose the matching secret word.',
    rewardClue: { id: 'clue_l8_comp', title: 'Key of Time', detail: 'The hourglass silhouette points to Day 9’s secret chamber.', levelId: 8 }
  }),
  GameRegistry.register({
    id: 'l8_secret_passage', levelId: 8, title: 'Multi-Clue Secret Passage',
    mechanic: 'multi_clue_code_lock', fragmentIndex: 5, fragmentName: 'D8 Fragment VI – Obsidian Seal',
    objective: 'Combine clues: Hours on Clock (3) · Solid Attic Beams (3) · Mirror # (2) → 32? Wait: enter 3-3-2.',
    rewardClue: { id: 'clue_l8_done', title: 'Day 8 Complete', detail: 'All 6 Shadow Chamber fragments recovered! Return to your 1st Floor Bedroom Desk.', levelId: 8 }
  })
];

export const DAY9_MINIGAMES = [
  GameRegistry.register({
    id: 'l9_timeline', levelId: 9, title: 'Reconstruct Mansion Timeline',
    mechanic: 'master_timeline_sort', fragmentIndex: 0, fragmentName: 'D9 Fragment I – Chronology',
    objective: 'Order Blackwood Manor’s true history from earliest to latest.',
    rewardClue: { id: 'clue_l9_time', title: 'True History', detail: '1926 Built → 1927 Experiment → 1928 Sealed → Tonight Awakened.', levelId: 9 }
  }),
  GameRegistry.register({
    id: 'l9_mech_lock', levelId: 9, title: 'Multi-Stage Mechanical Lock',
    mechanic: 'three_stage_vault_dial', fragmentIndex: 1, fragmentName: 'D9 Fragment II – Brass Tumbler',
    objective: 'Enter the 4-digit sum lock combining Day 1 clock digits: 0 · 3 · 1 · 7.',
    rewardClue: { id: 'clue_l9_lock', title: 'Inner Vault Open', detail: 'The vault revealed evidence tying all 8 rooms together.', levelId: 9 }
  }),
  GameRegistry.register({
    id: 'l9_evidence_id', levelId: 9, title: 'Cross-Level Evidence Check',
    mechanic: 'multi_level_evidence_verify', fragmentIndex: 2, fragmentName: 'D9 Fragment III – Case File',
    objective: 'Identify the TRUE invention hidden inside Blackwood Manor across Days 1–8.',
    rewardClue: { id: 'clue_l9_ev', title: 'Verified Evidence', detail: 'Every clue pointed to the Echo Chronometer protecting the truth.', levelId: 9 }
  }),
  GameRegistry.register({
    id: 'l9_hidden_msg', levelId: 9, title: 'Complex Hidden Message',
    mechanic: 'caesar_final_decode', fragmentIndex: 3, fragmentName: 'D9 Fragment IV – Crimson Scroll',
    objective: 'Decode the Caesar +1 word (shift each letter backward by 1): "FTDBQF".',
    rewardClue: { id: 'clue_l9_msg', title: 'Final Command', detail: 'The crimson scroll reads: "ESCAPE".', levelId: 9 }
  }),
  GameRegistry.register({
    id: 'l9_logic_puzzle', levelId: 9, title: 'Multi-Part Final Logic',
    mechanic: 'final_logic_deduction', fragmentIndex: 4, fragmentName: 'D9 Fragment V – Truth Prism',
    objective: 'Total Days (9) × Fragments per Day (6) = ? Enter the total fragment count.',
    rewardClue: { id: 'clue_l9_logic', title: '54 Fragments', detail: '9 Days × 6 Fragments = 54 — the mansion’s exact count.', levelId: 9 }
  }),
  GameRegistry.register({
    id: 'l9_final_investigation', levelId: 9, title: 'Final Mystery Investigation',
    mechanic: 'final_case_verdict', fragmentIndex: 5, fragmentName: 'D9 Fragment VI – The Last Seal',
    objective: 'Deliver your final verdict to claim the 54th fragment and complete Chapter 1!',
    rewardClue: { id: 'clue_l9_done', title: 'All 54 Fragments Recovered!', detail: 'Assemble Day 9 in your 1st Floor Bedroom Desk, then rotate the 3×3 painting 180° to reveal the Main Entrance Escape Code!', levelId: 9 }
  })
];

export function renderD8D9(def, container, { onComplete, onToast }) {
  // === DAY 8 ===
  if (def.id === 'l8_shadow_match') {
    container.innerHTML = `<div class="mg-diary-list">
      <button class="mg-diary-strip" data-s="1">A. Square Wooden Box</button>
      <button class="mg-diary-strip" data-s="2">B. Curved Brass Sickle-Key</button>
      <button class="mg-diary-strip" data-s="3">C. Tall Brass Candlestick</button>
    </div>`;
    container.querySelectorAll('[data-s]').forEach(b => b.onclick = () => {
      if (b.dataset.s === '2') { AudioSystem.playFragment(); onToast('Matched the jagged crescent shadow!'); setTimeout(() => onComplete(def), 400); }
      else { AudioSystem.playError(); onToast('Look for the curved crescent + handle.'); }
    });
    return;
  }

  if (def.id === 'l8_perspective') {
    container.innerHTML = `<p class="mg-hint-note center">Pillar A stands 8m away appearing 2m tall. Pillar B stands 2m away appearing 2m tall. Which pillar is actually taller?</p><div class="mg-actions-row"><button class="btn-tlc" data-p="A">Pillar A (8m away)</button><button class="btn-tlc" data-p="B">Pillar B (2m away)</button><button class="btn-tlc" data-p="E">Equal</button></div>`;
    container.querySelectorAll('[data-p]').forEach(b => b.onclick = () => {
      if (b.dataset.p === 'A') { AudioSystem.playFragment(); onToast('Correct! Further away = much taller in true scale.'); setTimeout(() => onComplete(def), 400); }
      else { AudioSystem.playError(); onToast('An object farther away that looks the same height is actually taller!'); }
    });
    return;
  }

  if (def.id === 'l8_bad_reflection') {
    container.innerHTML = `<div class="mg-diary-list">
      <button class="mg-diary-strip" data-r="1">Mirror #1 — Flame bends with draft (Consistent)</button>
      <button class="mg-diary-strip" data-r="2">Mirror #2 — Door appears OPEN while bolted shut!</button>
      <button class="mg-diary-strip" data-r="3">Mirror #3 — Dust lies still on floor (Consistent)</button>
    </div>`;
    container.querySelectorAll('[data-r]').forEach(b => b.onclick = () => {
      if (b.dataset.r === '2') { AudioSystem.playWhisper(); AudioSystem.playFragment(); onToast('Mirror #2 lies about the door!'); setTimeout(() => onComplete(def), 400); }
      else { AudioSystem.playError(); onToast('That reflection matches reality.'); }
    });
    return;
  }

  if (def.id === 'l8_layout_rebuild') {
    let seq = [];
    container.innerHTML = `<p class="mg-hint-note center">Click clockwise from North: <strong>N → E → S → W</strong></p><div class="mg-actions-row">${['N','E','S','W'].map(d => `<button class="btn-tlc" data-c="${d}">${d}</button>`).join('')}</div><p class="mg-hint-note center" id="lr-out">—</p>`;
    container.querySelectorAll('[data-c]').forEach(b => b.onclick = () => {
      AudioSystem.playTick(); seq.push(b.dataset.c); container.querySelector('#lr-out').textContent = seq.join(' → ');
      if (seq.length === 4) {
        if (seq.join('') === 'NESW') { AudioSystem.playUnlockFanfare(); onToast('Chamber walls locked in place!'); setTimeout(() => onComplete(def), 400); }
        else { AudioSystem.playError(); onToast('Clockwise order: N → E → S → W.'); seq = []; container.querySelector('#lr-out').textContent = '—'; }
      }
    });
    return;
  }

  if (def.id === 'l8_overlap_silh') {
    container.innerHTML = `<div class="mg-cipher-card">🗝️ + ⏳</div><div class="mg-actions-row"><button class="btn-tlc" data-o="TIME">KEY OF TIME</button><button class="btn-tlc" data-o="GOLD">CROWN OF GOLD</button><button class="btn-tlc" data-o="FIRE">RING OF FIRE</button></div>`;
    container.querySelectorAll('[data-o]').forEach(b => b.onclick = () => {
      if (b.dataset.o === 'TIME') { AudioSystem.playFragment(); onToast('Matched: Key of Time!'); setTimeout(() => onComplete(def), 400); }
      else { AudioSystem.playError(); onToast('Key + Hourglass = Key of Time.'); }
    });
    return;
  }

  if (def.id === 'l8_secret_passage') {
    container.innerHTML = `<div class="mg-actions-row"><input class="tlc-input" id="sp-in" placeholder="3-digit code (332)" style="min-width:220px;"/><button class="btn-tlc btn-tlc-primary" id="sp-go">Open Seal</button></div>`;
    container.querySelector('#sp-go').onclick = () => {
      if (container.querySelector('#sp-in').value.replace(/\D/g, '') === '332') { AudioSystem.playDoorOpen(); onToast('Secret passage unsealed (3-3-2)!'); setTimeout(() => onComplete(def), 400); }
      else { AudioSystem.playError(); onToast('Combine the three clues: 3 · 3 · 2.'); }
    };
    return;
  }

  // === DAY 9 ===
  if (def.id === 'l9_timeline') {
    let items = ['1928: Mansion Sealed', '1926: Manor Built', 'Tonight: Awakening', '1927: Echo Experiment'];
    const want = ['1926: Manor Built', '1927: Echo Experiment', '1928: Mansion Sealed', 'Tonight: Awakening'];
    let sel = null;
    container.innerHTML = `<div class="mg-diary-list" id="tl-list"></div><div class="mg-actions-row"><button class="btn-tlc btn-tlc-primary" id="tl-go">Confirm Timeline</button></div>`;
    const list = container.querySelector('#tl-list');
    const draw = () => {
      list.innerHTML = '';
      items.forEach((txt, i) => {
        const b = document.createElement('button');
        b.className = `mg-diary-strip ${sel === i ? 'selected' : ''}`;
        b.innerHTML = `<span class="strip-num">${i + 1}</span><span>${txt}</span>`;
        b.onclick = () => { AudioSystem.playClick(); if (sel === null) sel = i; else { [items[sel], items[i]] = [items[i], items[sel]]; sel = null; } draw(); };
        list.appendChild(b);
      });
    };
    container.querySelector('#tl-go').onclick = () => {
      if (items.every((t, i) => t === want[i])) { AudioSystem.playFragment(); onToast('True timeline reconstructed!'); setTimeout(() => onComplete(def), 400); }
      else { AudioSystem.playError(); onToast('Order earliest → latest (1926 → 1927 → 1928 → Tonight).'); }
    };
    return draw();
  }

  if (def.id === 'l9_mech_lock') {
    container.innerHTML = `<div class="mg-actions-row"><input class="tlc-input" id="ml-in" placeholder="4-digit code (0317)" style="min-width:220px;"/><button class="btn-tlc btn-tlc-primary" id="ml-go">Turn Vault</button></div>`;
    container.querySelector('#ml-go').onclick = () => {
      if (container.querySelector('#ml-in').value.replace(/\D/g, '') === '0317') { AudioSystem.playUnlockFanfare(); onToast('Inner vault unlocked!'); setTimeout(() => onComplete(def), 400); }
      else { AudioSystem.playError(); onToast('Use Day 1 stopped clock time: 0317.'); }
    };
    return;
  }

  if (def.id === 'l9_evidence_id') {
    container.innerHTML = `<div class="mg-diary-list">
      <button class="mg-diary-strip" data-ev="1">A. Silver Mirror Portal</button>
      <button class="mg-diary-strip" data-ev="2">B. Echo Chronometer (voice-memory archive)</button>
      <button class="mg-diary-strip" data-ev="3">C. Underground Gold Mine</button>
    </div>`;
    container.querySelectorAll('[data-ev]').forEach(b => b.onclick = () => {
      if (b.dataset.ev === '2') { AudioSystem.playFragment(); onToast('Evidence verified!'); setTimeout(() => onComplete(def), 400); }
      else { AudioSystem.playError(); onToast('Remember the laboratory experiment from Day 5.'); }
    });
    return;
  }

  if (def.id === 'l9_hidden_msg') {
    // Verify: E+1=F, S+1=T, C+1=D, A+1=B, P+1=Q, E+1=F => FTDBQF
    container.innerHTML = `<div class="mg-cipher-card">FTDBQF</div><p class="mg-hint-note center">Shift each letter backward by 1 in the alphabet (F→E, T→S...)</p><div class="mg-actions-row"><input class="tlc-input" id="hm-in" placeholder="6-letter word" style="min-width:210px;"/><button class="btn-tlc btn-tlc-primary" id="hm-go">Decode</button></div>`;
    container.querySelector('#hm-go').onclick = () => {
      if (container.querySelector('#hm-in').value.trim().toUpperCase() === 'ESCAPE') { AudioSystem.playFragment(); onToast('Scroll decoded: ESCAPE!'); setTimeout(() => onComplete(def), 400); }
      else { AudioSystem.playError(); onToast('Shift F-T-D-B-Q-F backward by 1 letter each → ESCAPE.'); }
    };
    return;
  }

  if (def.id === 'l9_logic_puzzle') {
    container.innerHTML = `<div class="mg-cipher-card">9 × 6 = ?</div><div class="mg-actions-row"><input class="tlc-input" id="lp-in" placeholder="Total fragments" style="min-width:200px;"/><button class="btn-tlc btn-tlc-primary" id="lp-go">Confirm</button></div>`;
    container.querySelector('#lp-go').onclick = () => {
      if (container.querySelector('#lp-in').value.trim() === '54') { AudioSystem.playFragment(); onToast('54 Fragments verified!'); setTimeout(() => onComplete(def), 400); }
      else { AudioSystem.playError(); onToast('9 days × 6 fragments per day = 54.'); }
    };
    return;
  }

  if (def.id === 'l9_final_investigation') {
    container.innerHTML = `<p class="mg-hint-note center">Final Verdict: Why was the mansion sealed with 54 hidden fragments?</p><div class="mg-diary-list">
      <button class="mg-diary-strip" data-fv="A">A. To hide stolen jewels from the town</button>
      <button class="mg-diary-strip" data-fv="B">B. To protect the truth and memories inside the Echo Chronometer until a worthy mind assembled the Last Code</button>
      <button class="mg-diary-strip" data-fv="C">C. To trap explorers forever with no escape</button>
    </div>`;
    container.querySelectorAll('[data-fv]').forEach(b => b.onclick = () => {
      if (b.dataset.fv === 'B') { AudioSystem.playVictory(); onToast('Case Solved! Assemble Day 9 in your bedroom & flip the 3×3 painting!'); setTimeout(() => onComplete(def), 550); }
      else { AudioSystem.playError(); onToast('Re-read the lab notes and timeline — it was built to protect the truth.'); }
    });
  }
}
