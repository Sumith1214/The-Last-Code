/**
 * mansion.js
 * Streamlined 2-floor horror mansion:
 *  - 1st Floor (Upstairs): Personal Bedroom (Safe Room)
 *  - Ground Floor: Grand Central Hall with Main Entrance + ALL 9 physical Level Doors
 *  - Level 1 Room: Forgotten Library (fully playable!)
 *
 * Still data-driven so future chapters/wings can plug in effortlessly.
 */

export const MANSION_ROOMS = {
  /* ==================== 1ST FLOOR: PERSONAL BEDROOM (SAFE ROOM) ==================== */
  floor_1_bedroom: {
    id: 'floor_1_bedroom',
    floor: 1,
    floorLabel: '1st Floor',
    name: 'Personal Bedroom (Safe Room)',
    bg: 'assets/backgrounds/room-bedroom.jpg',
    weather: 'light_rain',
    rainProfile: 'bedroom',
    hasRainWindow: true,
    isSafeRoom: true,
    bounds: { minX: 8, maxX: 92, minY: 44, maxY: 90 },
    colliders: [
      { x: 8, y: 44, w: 22, h: 24 },   // Old wooden bed
      { x: 66, y: 44, w: 22, h: 18 }   // Puzzle desk
    ],
    interactables: [
      {
        id: 'bed_sleep',
        label: 'Rest in Bed (Save & Sleep)',
        icon: '🛏️',
        x: 22, y: 63, r: 10,
        action: 'sleep'
      },
      {
        id: 'puzzle_desk',
        label: 'Puzzle Assembly Desk',
        icon: '🧩',
        x: 72, y: 60, r: 10,
        action: 'open_puzzle_assembly'
      },
      {
        id: 'bedroom_painting',
        label: 'Strange Wall Painting (3×3 Board)',
        icon: '🖼️',
        x: 29, y: 48, r: 9,
        action: 'open_chapter_painting'
      },
      {
        id: 'bedroom_journal',
        label: 'Old Journal',
        icon: '📖',
        x: 42, y: 50, r: 8,
        action: 'open_journal'
      },
      {
        id: 'stairs_down_to_ground',
        label: 'Personal Door (Out to Stairs)',
        icon: '🚪',
        x: 50, y: 88, r: 11,
        action: 'stairs',
        targetRoom: 'ground_floor_hall',
        spawn: { x: 50, y: 44, dir: 'down' }
      }
    ]
  },

  /* ==================== GROUND FLOOR: GRAND HALL WITH ALL 9 LEVEL DOORS ==================== */
  ground_floor_hall: {
    id: 'ground_floor_hall',
    floor: 0,
    floorLabel: 'Ground Floor',
    name: 'Ground Floor – Grand Hall',
    bg: 'assets/backgrounds/room-grand-hall.jpg',
    weather: 'heavy_rain',
    rainProfile: 'corridor',
    hasRainWindow: false,
    bounds: { minX: 8, maxX: 92, minY: 42, maxY: 94 },
    colliders: [],
    interactables: [
      // Top Landing of Manual Grand Staircase → 1st Floor PERSONAL DOOR
      {
        id: 'stairs_up_bedroom',
        label: 'Personal Door (1st Floor Bedroom)',
        icon: '🚪',
        x: 50, y: 45, r: 10,
        action: 'stairs',
        targetRoom: 'floor_1_bedroom',
        spawn: { x: 50, y: 78, dir: 'up' }
      },
      // RIGHT WALL: LEVELS 1, 2, 3, 4, 5 (aligned cleanly with 24×26m hall doors!)
      { id: 'door_level_1', label: 'Level 1: Forgotten Library', icon: '📚', x: 91, y: 50, r: 9, action: 'level_door', levelId: 1 },
      { id: 'door_level_2', label: 'Level 2: Locked Bedroom', icon: '🔒', x: 91, y: 59, r: 9, action: 'level_door', levelId: 2 },
      { id: 'door_level_3', label: 'Level 3: Underground Basement', icon: '🔒', x: 91, y: 68, r: 9, action: 'level_door', levelId: 3 },
      { id: 'door_level_4', label: 'Level 4: Forbidden Corridor', icon: '🔒', x: 91, y: 77, r: 9, action: 'level_door', levelId: 4 },
      { id: 'door_level_5', label: 'Level 5: Abandoned Laboratory', icon: '🔒', x: 91, y: 86, r: 9, action: 'level_door', levelId: 5 },
      // LEFT WALL: LEVELS 6, 7, 8, 9, BASEMENT (adjacent to Main Entrance!)
      { id: 'door_level_6', label: 'Level 6: Haunted Attic', icon: '🔒', x: 9, y: 50, r: 9, action: 'level_door', levelId: 6 },
      { id: 'door_level_7', label: 'Level 7: Secret Chapel', icon: '🔒', x: 9, y: 59, r: 9, action: 'level_door', levelId: 7 },
      { id: 'door_level_8', label: 'Level 8: Shadow Chamber', icon: '🔒', x: 9, y: 68, r: 9, action: 'level_door', levelId: 8 },
      { id: 'door_level_9', label: 'Level 9: Final Secret Room', icon: '🔒', x: 9, y: 77, r: 9, action: 'level_door', levelId: 9 },
      { id: 'door_basement', label: 'Basement (Main Door Key Vault)', icon: '🗝️', x: 9, y: 86, r: 9, action: 'basement_door' },
      // South Center: Security Vault Enter Code Machine & Monumental Main Entrance Gate
      {
        id: 'security_vault_keypad',
        label: 'Security Vault (Enter Code)',
        icon: '🔢',
        x: 64, y: 90, r: 10,
        action: 'security_vault'
      },
      {
        id: 'main_entrance_keypad',
        label: 'Main Entrance Escape Door',
        icon: '🔐',
        x: 46, y: 91, r: 10,
        action: 'main_entrance'
      }
    ]
  },

  /* ==================== SECRET BASEMENT (CONTAINS MAIN DOOR ESCAPE KEY!) ==================== */
  escape_basement: {
    id: 'escape_basement',
    floor: -1,
    floorLabel: 'Basement',
    name: 'Basement – Escape Key Vault',
    bg: 'assets/backgrounds/room-corridor.jpg',
    weather: 'heavy_rain',
    rainProfile: 'basement',
    hasRainWindow: false,
    bounds: { minX: 12, maxX: 88, minY: 46, maxY: 90 },
    colliders: [],
    interactables: [
      {
        id: 'basement_escape_key',
        label: 'Main Door Escape Key',
        icon: '🗝️',
        x: 50, y: 52, r: 12,
        action: 'pickup_escape_key'
      },
      {
        id: 'exit_basement',
        label: 'Return to Ground Floor Hall',
        icon: '🚪',
        x: 50, y: 88, r: 10,
        action: 'travel',
        targetRoom: 'ground_floor_hall',
        spawn: { x: 22, y: 85, dir: 'right' }
      }
    ]
  },

  /* ==================== LEVEL 1: FORGOTTEN LIBRARY ==================== */
  level_1_library: {
    id: 'level_1_library',
    floor: 0,
    floorLabel: 'Ground Floor',
    name: 'Day 1 – Forgotten Library',
    levelId: 1,
    bg: 'assets/backgrounds/room-library.jpg',
    weather: 'light_rain',
    rainProfile: 'library',
    hasRainWindow: true,
    bounds: { minX: 10, maxX: 90, minY: 46, maxY: 91 },
    colliders: [
      { x: 6, y: 68, w: 30, h: 16 } // Desk on left side
    ],
    interactables: [
      { id: 'mg_l1_photo', label: 'Librarian Photograph', icon: '📷', x: 78, y: 54, r: 11, action: 'minigame', miniGameId: 'l1_photo_inspect' },
      { id: 'mg_l1_diary', label: 'Torn Diary Pages', icon: '📄', x: 56, y: 76, r: 10, action: 'minigame', miniGameId: 'l1_torn_diary' },
      { id: 'mg_l1_clock', label: 'Broken Grandfather Clock', icon: '🕰️', x: 34, y: 52, r: 10, action: 'minigame', miniGameId: 'l1_broken_clock' },
      { id: 'mg_l1_ink', label: 'Candlelit Parchment', icon: '🕯️', x: 68, y: 72, r: 10, action: 'minigame', miniGameId: 'l1_invisible_ink' },
      { id: 'mg_l1_shelf', label: 'Hollow Bookshelves', icon: '🔊', x: 18, y: 56, r: 11, action: 'minigame', miniGameId: 'l1_sound_shelf' },
      { id: 'mg_l1_symbols', label: 'Hidden Compartment', icon: '⚙️', x: 49, y: 50, r: 10, action: 'minigame', miniGameId: 'l1_symbol_compartment' },
      {
        id: 'exit_library',
        label: 'Return to Ground Floor Hall',
        icon: '🚪',
        x: 50, y: 89, r: 10,
        action: 'travel',
        targetRoom: 'ground_floor_hall',
        spawn: { x: 78, y: 51, dir: 'left' }
      }
    ]
  }
};

export function getRoom(roomId) {
  return MANSION_ROOMS[roomId] || MANSION_ROOMS.floor_1_bedroom;
}

/* Dynamically register Days 2–9 playable 3D rooms connected straight to Ground Floor Hall */
const EXTRA_LEVEL_ROOMS = [
  { id: 'level_2_locked_bedroom', levelId: 2, name: 'Day 2 – Locked Bedroom', weather: 'light_rain', rainProfile: 'bedroom', exitSpawn: { x: 78, y: 59, dir: 'left' }, icons: ['🪞','🖼️','🗄️','✍️','👣','🚪'], labels: ['Vanity Mirror Shards','Family Portrait','Locked Drawers','Mirror Handwriting','Muddy Footprints','Antique Wardrobe'], mgs: ['l2_mirror_rotate','l2_family_photo','l2_correct_drawer','l2_handwriting','l2_footprints','l2_wardrobe_combo'] },
  { id: 'level_3_basement', levelId: 3, name: 'Day 3 – Underground Basement', weather: 'foggy_rain', rainProfile: 'basement', exitSpawn: { x: 78, y: 68, dir: 'left' }, icons: ['🕸️','🔧','💧','🪨','⚖️','🔌'], labels: ['Dark Maze','Pipe Network','Sound Leak','Pressure Plates','Weight Scale','Switch Panel'], mgs: ['l3_dark_maze','l3_pipe_network','l3_sound_source','l3_pressure_plates','l3_weight_balance','l3_switch_order'] },
  { id: 'level_4_corridor', levelId: 4, name: 'Day 4 – Forbidden Corridor', weather: 'heavy_rain', rainProfile: 'corridor', exitSpawn: { x: 78, y: 77, dir: 'left' }, icons: ['👤','🗺️','🚪','🔊','🟥','🧱'], labels: ['Ghost Shadow','Corridor Map','Real Door','Stereo Echoes','Crimson Tiles','Wall Markings'], mgs: ['l4_ghost_shadow','l4_corridor_map','l4_real_door','l4_dir_sound','l4_floor_tiles','l4_wall_marks'] },
  { id: 'level_5_lab', levelId: 5, name: 'Day 5 – Abandoned Laboratory', weather: 'thunderstorm', rainProfile: 'corridor', exitSpawn: { x: 78, y: 85, dir: 'left' }, icons: ['🧪','🌡️','⚡','🔬','⚗️','📐'], labels: ['Chemical Symbols','Furnace Boiler','Broken Circuit','Experiment Log','Mercury Beakers','Lab Diagram'], mgs: ['l5_chem_symbols','l5_temperature','l5_circuit','l5_experiment_id','l5_liquid_balance','l5_diagram'] },
  { id: 'level_6_attic', levelId: 6, name: 'Day 6 – Haunted Attic', weather: 'windy_storm', rainProfile: 'attic', exitSpawn: { x: 22, y: 51, dir: 'right' }, icons: ['🪆','🪑','👣','🎵','⚙️','🪵'], labels: ['Moved Doll','Attic Layout','Dust Footprints','Music Box','Oak Gear Mechanism','Roof Beams'], mgs: ['l6_moved_doll','l6_furniture_arrange','l6_follow_prints','l6_music_box','l6_wooden_gear','l6_attic_obstacle'] },
  { id: 'level_7_chapel', levelId: 7, name: 'Day 7 – Secret Chapel', weather: 'thunderstorm', rainProfile: 'corridor', exitSpawn: { x: 22, y: 59, dir: 'right' }, icons: ['✨','🗿','🎹','☸️','🏛️','🕯️'], labels: ['Light Mirrors','Angel Statues','Chapel Organ','Symbol Wheel','Arch Pattern','Altar Candles'], mgs: ['l7_light_beams','l7_statues','l7_musical_seq','l7_symbol_wheel','l7_arch_pattern','l7_candle_chamber'] },
  { id: 'level_8_shadow', levelId: 8, name: 'Day 8 – Shadow Chamber', weather: 'foggy_rain', rainProfile: 'corridor', exitSpawn: { x: 22, y: 68, dir: 'right' }, icons: ['🌑','📐','🪞','🧭','⌛','🔏'], labels: ['Shadow Match','Perspective Hall','False Mirror','Chamber Compass','Overlapping Shapes','Secret Seal'], mgs: ['l8_shadow_match','l8_perspective','l8_bad_reflection','l8_layout_rebuild','l8_overlap_silh','l8_secret_passage'] },
  { id: 'level_9_secret', levelId: 9, name: 'Day 9 – Final Secret Room', weather: 'intense_storm', rainProfile: 'attic', exitSpawn: { x: 22, y: 77, dir: 'right' }, icons: ['🕰️','🔐','🗂️','📜','🧠','⚖️'], labels: ['Mansion Timeline','Mechanical Vault','Evidence File','Crimson Scroll','Final Logic','Final Verdict'], mgs: ['l9_timeline','l9_mech_lock','l9_evidence_id','l9_hidden_msg','l9_logic_puzzle','l9_final_investigation'] }
];

const MG_COORDS = [
  [22, 54], [49, 50], [76, 54],
  [22, 74], [49, 76], [76, 74]
];

EXTRA_LEVEL_ROOMS.forEach(spec => {
  MANSION_ROOMS[spec.id] = {
    id: spec.id,
    floor: 0,
    floorLabel: 'Ground Floor',
    name: spec.name,
    levelId: spec.levelId,
    bg: 'assets/backgrounds/room-corridor.jpg',
    weather: spec.weather,
    rainProfile: spec.rainProfile,
    hasRainWindow: spec.levelId >= 5,
    bounds: { minX: 10, maxX: 90, minY: 46, maxY: 91 },
    colliders: [],
    interactables: [
      ...spec.mgs.map((mgId, i) => ({
        id: `mg_${mgId}`,
        label: spec.labels[i],
        icon: spec.icons[i],
        x: MG_COORDS[i][0],
        y: MG_COORDS[i][1],
        r: 10,
        action: 'minigame',
        miniGameId: mgId
      })),
      {
        id: `exit_level_${spec.levelId}`,
        label: 'Return to Ground Floor Hall',
        icon: '🚪',
        x: 50, y: 89, r: 10,
        action: 'travel',
        targetRoom: 'ground_floor_hall',
        spawn: spec.exitSpawn
      }
    ]
  };
});

export function registerRoom(roomDef) {
  MANSION_ROOMS[roomDef.id] = roomDef;
  return roomDef;
}
