/**
 * levels.js
 * All 9 fully playable Chapter 1 Levels (Days 1–9, 54 total unique mini-games!).
 */

export const LEVELS = [
  {
    id: 1, chapterId: 1, dayLabel: 'Day 1', name: 'Forgotten Library', floor: 0,
    roomId: 'level_1_library', weather: 'light_rain', rainProfile: 'library',
    isPlayable: true, puzzleImage: 'assets/objects/puzzle-piece-1.jpg',
    miniGameIds: ['l1_photo_inspect','l1_torn_diary','l1_broken_clock','l1_invisible_ink','l1_sound_shelf','l1_symbol_compartment']
  },
  {
    id: 2, chapterId: 1, dayLabel: 'Day 2', name: 'Locked Bedroom', floor: 0,
    roomId: 'level_2_locked_bedroom', weather: 'light_rain', rainProfile: 'bedroom',
    isPlayable: true, puzzleImage: 'assets/backgrounds/room-bedroom.jpg',
    miniGameIds: ['l2_mirror_rotate','l2_family_photo','l2_correct_drawer','l2_handwriting','l2_footprints','l2_wardrobe_combo']
  },
  {
    id: 3, chapterId: 1, dayLabel: 'Day 3', name: 'Underground Basement', floor: 0,
    roomId: 'level_3_basement', weather: 'foggy_rain', rainProfile: 'basement',
    isPlayable: true, puzzleImage: 'assets/backgrounds/room-corridor.jpg',
    miniGameIds: ['l3_dark_maze','l3_pipe_network','l3_sound_source','l3_pressure_plates','l3_weight_balance','l3_switch_order']
  },
  {
    id: 4, chapterId: 1, dayLabel: 'Day 4', name: 'Forbidden Corridor', floor: 0,
    roomId: 'level_4_corridor', weather: 'heavy_rain', rainProfile: 'corridor',
    isPlayable: true, puzzleImage: 'assets/backgrounds/room-corridor.jpg',
    miniGameIds: ['l4_ghost_shadow','l4_corridor_map','l4_real_door','l4_dir_sound','l4_floor_tiles','l4_wall_marks']
  },
  {
    id: 5, chapterId: 1, dayLabel: 'Day 5', name: 'Abandoned Laboratory', floor: 0,
    roomId: 'level_5_lab', weather: 'thunderstorm', rainProfile: 'corridor',
    isPlayable: true, puzzleImage: 'assets/objects/chapter1-painting.jpg',
    miniGameIds: ['l5_chem_symbols','l5_temperature','l5_circuit','l5_experiment_id','l5_liquid_balance','l5_diagram']
  },
  {
    id: 6, chapterId: 1, dayLabel: 'Day 6', name: 'Haunted Attic', floor: 0,
    roomId: 'level_6_attic', weather: 'windy_storm', rainProfile: 'attic',
    isPlayable: true, puzzleImage: 'assets/backgrounds/title-mansion.jpg',
    miniGameIds: ['l6_moved_doll','l6_furniture_arrange','l6_follow_prints','l6_music_box','l6_wooden_gear','l6_attic_obstacle']
  },
  {
    id: 7, chapterId: 1, dayLabel: 'Day 7', name: 'Secret Chapel', floor: 0,
    roomId: 'level_7_chapel', weather: 'thunderstorm', rainProfile: 'corridor',
    isPlayable: true, puzzleImage: 'assets/objects/chapter1-painting.jpg',
    miniGameIds: ['l7_light_beams','l7_statues','l7_musical_seq','l7_symbol_wheel','l7_arch_pattern','l7_candle_chamber']
  },
  {
    id: 8, chapterId: 1, dayLabel: 'Day 8', name: 'Shadow Chamber', floor: 0,
    roomId: 'level_8_shadow', weather: 'foggy_rain', rainProfile: 'corridor',
    isPlayable: true, puzzleImage: 'assets/objects/puzzle-piece-1.jpg',
    miniGameIds: ['l8_shadow_match','l8_perspective','l8_bad_reflection','l8_layout_rebuild','l8_overlap_silh','l8_secret_passage']
  },
  {
    id: 9, chapterId: 1, dayLabel: 'Day 9', name: 'Final Secret Room', floor: 0,
    roomId: 'level_9_secret', weather: 'intense_storm', rainProfile: 'attic',
    isPlayable: true, puzzleImage: 'assets/objects/chapter1-painting.jpg',
    miniGameIds: ['l9_timeline','l9_mech_lock','l9_evidence_id','l9_hidden_msg','l9_logic_puzzle','l9_final_investigation']
  }
];

export function getLevel(id) {
  return LEVELS.find(l => l.id === Number(id)) || null;
}
