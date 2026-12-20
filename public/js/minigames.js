/**
 * minigames.js
 * Levels 1–5: 30 COMPLETELY DIFFERENT playable mini-games (6 unique mechanics per level!).
 * Levels 6–9: Curated mixes of earlier levels' mechanics with fresh names & harder parameters.
 */

import { GameRegistry } from './gameRegistry.js';
import { GameKit } from './gameKit.js';

const PHOTO_TARGETS = [
  { id: 'mask', label: 'Porcelain Mask', x: 15.5, y: 35, r: 8 },
  { id: 'cuff', label: 'Bloodied Cuff', x: 37, y: 78, r: 8 },
  { id: 'key', label: 'Antique Key', x: 46.5, y: 90, r: 9 },
  { id: 'watch', label: 'Pocket Watch', x: 62, y: 80, r: 8 },
  { id: 'ghost', label: 'Shadow Figure', x: 84, y: 48, r: 10 }
];

const DEFINITIONS = [
  // ================= LEVEL 1: FORGOTTEN LIBRARY (6 Unique Games) =================
  { id: 'l1_photo_inspect', levelId: 1, kind: 'photo_hunt', title: 'Librarian Photo Hunt', objective: 'Spot all 5 suspicious details inside the photo.', imageSrc: 'assets/objects/mg1-librarian-photo.jpg', targets: PHOTO_TARGETS },
  { id: 'l1_torn_diary', levelId: 1, kind: 'missing_number', title: 'Missing Shelf Numbers', objective: 'Find the missing number (?) to complete the pattern.', sequence: [2, 4, 6, null, 10], missingAnswer: 8 },
  { id: 'l1_broken_clock', levelId: 1, kind: 'clock_sync', title: 'Broken Library Clock', objective: 'Set the clock hands to 03:17.', targetHour: 3, targetMinute: 17 },
  { id: 'l1_invisible_ink', levelId: 1, kind: 'misplaced_puzzle', title: 'Misplaced Gate Painting', objective: 'Swap the misplaced picture tiles back into order.', imageSrc: 'assets/objects/puzzle-piece-1.jpg', startOrder: [2, 0, 3, 1] },
  { id: 'l1_sound_shelf', levelId: 1, kind: 'invisible_ink', title: 'Candle Ink Cipher', objective: 'Scratch the parchment with the candle & enter the code.', secretCode: 'B4W' },
  { id: 'l1_symbol_compartment', levelId: 1, kind: 'symbol_dials', title: 'Brass Shelf Lock', objective: 'Align the 4 occult dials to match the carved pattern.', symbols: ['🌙', '🗝️', '🕯️', '👁️', '💀', '⏳'], targetSequence: ['🌙', '🗝️', '🕯️', '👁️'] },

  // ================= LEVEL 2: LOCKED BEDROOM (6 NEW Unique Games) =================
  { id: 'l2_mirror_rotate', levelId: 2, kind: 'mirror_angle', title: 'Align Vanity Mirrors', objective: 'Rotate all 4 mirror shards straight UP (0°).', angles: [90, 270, 180, 45] },
  { id: 'l2_family_photo', levelId: 2, kind: 'memory_pairs', title: 'Haunted Card Match', objective: 'Flip and match all 4 pairs of spooky symbols.', icons: ['💀', '🕯️', '🗝️', '🌙'] },
  { id: 'l2_correct_drawer', levelId: 2, kind: 'combo_tumbler', title: 'Wardrobe Tumbler Lock', objective: 'Rotate the 3 brass number wheels to 3-4-3.', code: '343' },
  { id: 'l2_handwriting', levelId: 2, kind: 'color_wires', title: 'Lamp Wire Matching', objective: 'Connect each colored plug to its matching socket.' },
  { id: 'l2_footprints', levelId: 2, kind: 'grid_odd_one', title: 'Find the Odd Rune', objective: 'Click the ONE symbol that does not match the others.', baseSym: '🕯️', oddSym: '🔥' },
  { id: 'l2_wardrobe_combo', levelId: 2, kind: 'simon_flash', title: 'Mirror Flash Sequence', objective: 'Watch the flashing pads and repeat the exact sequence.', pattern: [0, 2, 1, 3] },

  // ================= LEVEL 3: UNDERGROUND BASEMENT (6 NEW Unique Games) =================
  { id: 'l3_dark_maze', levelId: 3, kind: 'dark_maze', title: 'Basement Corridor Maze', objective: 'Navigate from S to E through the dark maze.' },
  { id: 'l3_pipe_network', levelId: 3, kind: 'pipe_align', title: 'Steam Pipe Alignment', objective: 'Rotate every brass pipe horizontally to flow steam.' },
  { id: 'l3_sound_source', levelId: 3, kind: 'sound_sonar', title: 'Leak Sonar Locator', objective: 'Ping each pipe and pick the strongest echo source.', targetIdx: 2 },
  { id: 'l3_pressure_plates', levelId: 3, kind: 'weight_scale', title: 'Mechanical Weight Scale', objective: 'Combine iron weights to total EXACTLY 14 kg.', targetKg: 14, weights: [2, 3, 5, 6, 8] },
  { id: 'l3_weight_balance', levelId: 3, kind: 'valve_pressure', title: 'Boiler Pressure Valve', objective: 'Dial the pressure gauge to EXACTLY 65 PSI.', targetPsi: 65 },
  { id: 'l3_switch_order', levelId: 3, kind: 'switch_panel', title: 'Basement Breaker Box', objective: 'Flip switches to match ON · OFF · ON · ON.', target: [true, false, true, true] },

  // ================= LEVEL 4: FORBIDDEN CORRIDOR (6 NEW Unique Games) =================
  { id: 'l4_ghost_shadow', levelId: 4, kind: 'path_trace', title: 'Safe Floor-Tile Order', objective: 'Step strictly on tiles 1 → 2 → 3 → 4 → 5 → 6.' },
  { id: 'l4_corridor_map', levelId: 4, kind: 'tally_cipher', title: 'Wall Scratch Tally Code', objective: 'Count each group of scratch marks to unlock.', groups: ['|||', '|', '||||'] },
  { id: 'l4_real_door', levelId: 4, kind: 'binary_lamps', title: 'Hallway Binary Lamps', objective: 'Toggle lamps (8-4-2-1) to sum to EXACTLY 11.', targetSum: 11 },
  { id: 'l4_dir_sound', levelId: 4, kind: 'ring_wheel', title: 'Concentric Rune Wheel', objective: 'Align Outer, Middle & Inner rings to ✦.' },
  { id: 'l4_floor_tiles', levelId: 4, kind: 'compass_walk', title: 'Compass Trail Lock', objective: 'Follow the arrow trail: ↑ → → ↓', path: ['N', 'E', 'E', 'S'] },
  { id: 'l4_wall_marks', levelId: 4, kind: 'reaction_stop', title: 'Pendulum Timing Lock', objective: 'Press STOP when the golden marker enters the green zone!' },

  // ================= LEVEL 5: ABANDONED LABORATORY (6 NEW Unique Games) =================
  { id: 'l5_chem_symbols', levelId: 5, kind: 'chem_order', title: 'Reagent Vial Sequence', objective: 'Select chemical formulas in exact order.', formula: ['H2O', 'Ag', 'Fe', 'Cu'] },
  { id: 'l5_temperature', levelId: 5, kind: 'beaker_balance', title: 'Mercury Beaker Balance', objective: 'Balance BOTH beakers to 50 mL.', targetMl: 50 },
  { id: 'l5_circuit', levelId: 5, kind: 'circuit_relay', title: 'Relay Circuit Bridge', objective: 'Close R1, R3, R4 — keep cracked R2 OPEN.' },
  { id: 'l5_experiment_id', levelId: 5, kind: 'roman_code', title: 'Roman Vial Code', objective: 'Convert IV · IX · II into 3 digits.', romans: ['IV', 'IX', 'II'] },
  { id: 'l5_liquid_balance', levelId: 5, kind: 'grid_lights_out', title: 'Lab Lamp Grid', objective: 'Switch ALL 4 laboratory lamps ON.' },
  { id: 'l5_diagram', levelId: 5, kind: 'radar_align', title: 'Signal Frequency Sync', objective: 'Match Target: 70 Hz and 40%.', freq: 70, amp: 40 },

  // ================= LEVEL 6: HAUNTED ATTIC (MIX of L1–L5!) =================
  { id: 'l6_moved_doll', levelId: 6, kind: 'memory_pairs', title: 'Attic Doll Pairs', objective: 'Match all 4 cursed attic symbol pairs.', icons: ['🪆', '🕸️', '👁️', '🔑'] },
  { id: 'l6_furniture_arrange', levelId: 6, kind: 'dark_maze', title: 'Rafter Obstacle Maze', objective: 'Cross from S to E avoiding collapsed boards.' },
  { id: 'l6_follow_prints', levelId: 6, kind: 'missing_number', title: 'Missing Beam Numbers', objective: 'Find the missing number (?) in the sequence.', sequence: [3, 6, 12, null, 48], missingAnswer: 24 },
  { id: 'l6_music_box', levelId: 6, kind: 'reaction_stop', title: 'Music-Box Gear Stop', objective: 'Stop the needle inside the glowing green notch!' },
  { id: 'l6_wooden_gear', levelId: 6, kind: 'roman_code', title: 'Attic Trunk Roman Lock', objective: 'Convert VI · III · VIII into 3 digits.', romans: ['VI', 'III', 'VIII'] },
  { id: 'l6_attic_obstacle', levelId: 6, kind: 'clock_sync', title: 'Bell-Tower Attic Clock', objective: 'Set the hands to 08:10.', targetHour: 8, targetMinute: 10 },

  // ================= LEVEL 7: SECRET CHAPEL (MIX of L1–L5!) =================
  { id: 'l7_light_beams', levelId: 7, kind: 'ring_wheel', title: 'Halo Symbol Wheel', objective: 'Align all 3 chapel rings to ✦.' },
  { id: 'l7_statues', levelId: 7, kind: 'simon_flash', title: 'Altar Candle Flash', objective: 'Watch & repeat the 5-flash chapel pattern.', pattern: [1, 3, 0, 2, 1] },
  { id: 'l7_musical_seq', levelId: 7, kind: 'beaker_balance', title: 'Holy Oil Balance', objective: 'Equalize BOTH chalices to 70 mL.', targetMl: 70 },
  { id: 'l7_symbol_wheel', levelId: 7, kind: 'pipe_align', title: 'Organ Pipe Flow', objective: 'Align all organ pipes horizontally (━).' },
  { id: 'l7_arch_pattern', levelId: 7, kind: 'invisible_ink', title: 'Altar Wax Cipher', objective: 'Warm the darkened parchment to read the 3-char code.', secretCode: 'H3P' },
  { id: 'l7_candle_chamber', levelId: 7, kind: 'binary_lamps', title: 'Chapel Binary Candles', objective: 'Toggle candles (8-4-2-1) to sum to EXACTLY 13.', targetSum: 13 },

  // ================= LEVEL 8: SHADOW CHAMBER (MIX of L1–L5!) =================
  { id: 'l8_shadow_match', levelId: 8, kind: 'grid_odd_one', title: 'Spot the False Shadow', objective: 'Click the ONE mismatched shadow glyph.', baseSym: '🌑', oddSym: '🌘' },
  { id: 'l8_perspective', levelId: 8, kind: 'weight_scale', title: 'Obsidian Scale Balance', objective: 'Combine weights to total EXACTLY 17 kg.', targetKg: 17, weights: [3, 4, 6, 7, 10] },
  { id: 'l8_bad_reflection', levelId: 8, kind: 'path_trace', title: 'Chamber Tile Sequence', objective: 'Step strictly on tiles 1 → 2 → 3 → 4 → 5 → 6.' },
  { id: 'l8_layout_rebuild', levelId: 8, kind: 'radar_align', title: 'Shadow Wave Sync', objective: 'Match Target: 85 Hz and 55%.', freq: 85, amp: 55 },
  { id: 'l8_overlap_silh', levelId: 8, kind: 'mirror_angle', title: 'Eclipse Mirror Alignment', objective: 'Rotate all 4 shadow mirrors straight UP (0°).', angles: [135, 225, 90, 315] },
  { id: 'l8_secret_passage', levelId: 8, kind: 'misplaced_puzzle', title: 'Misplaced Shadow Piece', objective: 'Swap misplaced tiles to restore the painting.', imageSrc: 'assets/objects/chapter1-painting.jpg', startOrder: [3, 1, 2, 0] },

  // ================= LEVEL 9: FINAL SECRET ROOM (MASTER MIX of L1–L5!) =================
  { id: 'l9_timeline', levelId: 9, kind: 'combo_tumbler', title: 'Final Vault Tumbler', objective: 'Set the final brass wheels to 9-5-4.', code: '954' },
  { id: 'l9_mech_lock', levelId: 9, kind: 'switch_panel', title: 'Master Breaker Lock', objective: 'Match schematic: OFF · ON · ON · OFF.', target: [false, true, true, false] },
  { id: 'l9_evidence_id', levelId: 9, kind: 'compass_walk', title: 'Secret Chamber Compass', objective: 'Follow arrows: → ↓ ← ↑ →', path: ['E', 'S', 'W', 'N', 'E'] },
  { id: 'l9_hidden_msg', levelId: 9, kind: 'circuit_relay', title: 'Chronometer Power Bridge', objective: 'Close R1, R3, R4 — keep R2 OPEN.' },
  { id: 'l9_logic_puzzle', levelId: 9, kind: 'tally_cipher', title: 'Final Tally Inscription', objective: 'Count each group of crimson marks.', groups: ['||||', '||', '|||'] },
  { id: 'l9_final_investigation', levelId: 9, kind: 'symbol_dials', title: 'The Last Seal Lock', objective: 'Align all 4 master runes to finish Day 9!', symbols: ['🌙', '🗝️', '🕯️', '👁️', '💀', '⏳'], targetSequence: ['👁️', '🕯️', '💀', '🗝️'] }
];

export const ALL_MINIGAMES_BY_DAY = {};

DEFINITIONS.forEach(raw => {
  const day = raw.levelId;
  if (!ALL_MINIGAMES_BY_DAY[day]) ALL_MINIGAMES_BY_DAY[day] = [];
  const idx = ALL_MINIGAMES_BY_DAY[day].length;
  const reg = GameRegistry.register({
    ...raw,
    mechanic: `${raw.kind}_${raw.id}`,
    fragmentIndex: idx,
    fragmentName: `D${day} Fragment ${idx + 1}`,
    rewardClue: {
      id: `clue_${raw.id}`,
      title: raw.title,
      detail: `Fragment ${idx + 1}/6 recovered for Day ${day}.`,
      levelId: day
    }
  });
  ALL_MINIGAMES_BY_DAY[day].push(reg);
});

export const DAY1_MINIGAMES = ALL_MINIGAMES_BY_DAY[1];

export const MiniGameUI = {
  render(gameDef, container, { onComplete, onToast }) {
    container.innerHTML = '';
    const fn = GameKit[gameDef.kind];
    if (typeof fn === 'function') {
      fn(gameDef, container, onComplete, onToast);
    } else {
      container.innerHTML = `<p class="mg-hint-note center">Mini-game unavailable: ${gameDef.kind}</p>`;
    }
  }
};
