/**
 * storage.js
 * Full Save & Resume system built on PlatformAdapter (localStorage).
 * Stores exact chapter, level, floor, room, player position, fragments,
 * puzzle assembly placements, used mini-game registry, active playtime, and clues.
 */

import { PlatformAdapter } from './platformAdapter.js';

const SAVE_KEY = 'the_last_code_save_v1';

export function createDefaultSave() {
  return {
    version: 1,
    hasStarted: false,
    currentChapter: 1,
    currentLevel: 1,
    currentRoomId: 'floor_1_bedroom',
    currentFloor: 1,
    player: {
      x: 52,
      y: 66,
      dir: 'down'
    },
    activeMiniGameId: null,
    miniGameDrafts: {},        // { miniGameId: partialState }
    completedMiniGames: [],    // [miniGameId, ...]
    usedMiniGameRegistry: [],  // persistent no-repeat list
    collectedFragments: {},    // { levelId: [fragmentId, ...] }
    assembledPuzzlePieces: [], // [levelId, ...]
    puzzleAssemblySlots: {},   // { levelId: { slotIndex: fragmentId } }
    chapterPaintingSlots: {},  // { chapterId: { slotIndex: levelId } }
    completedChapters: [],     // [chapterId, ...]
    discoveredCodes: [],       // [{ chapterId, code, message }]
    unlockedDoors: [1],        // physical level doors unlocked (Level 1 unlocked once player wakes up & explores!)
    inventoryItems: [],        // [{ id, name, icon, desc }]
    clues: [],                 // [{ id, title, detail, levelId }]
    journalEntries: [
      {
        id: 'j_wakeup',
        day: 1,
        title: 'Waking in the Storm',
        text: 'Heavy rain hammers the tall window. I woke on the 1st Floor in a room that is not mine. Downstairs on the Ground Floor sit nine sealed doors and the locked main entrance.'
      }
    ],
    activePlaySeconds: 0,
    nextReminderAt: 1800,      // 30 minutes of ACTIVE play
    score: 0,
    achievements: [],
    vaultUnlocked: false,      // true after entering 9541 at Security Vault (unlocks Basement!)
    hasMainDoorKey: false,     // true after finding the Main Door Key inside Basement
    endingCompleted: false,
    settings: {
      musicVolume: 0.45,
      sfxVolume: 0.65,
      weatherVolume: 0.55,
      ambienceVolume: 0.45,
      muted: false
    },
    savedAt: null
  };
}

export const Storage = {
  hasSave() {
    const raw = PlatformAdapter.storage.get(SAVE_KEY);
    if (!raw) return false;
    try {
      const parsed = JSON.parse(raw);
      return Boolean(parsed && parsed.hasStarted);
    } catch {
      return false;
    }
  },

  load() {
    const raw = PlatformAdapter.storage.get(SAVE_KEY);
    if (!raw) return createDefaultSave();
    try {
      const parsed = JSON.parse(raw);
      const base = createDefaultSave();
      const merged = {
        ...base,
        ...parsed,
        player: { ...base.player, ...(parsed.player || {}) },
        settings: { ...base.settings, ...(parsed.settings || {}) }
      };
      // Migrate old multi-floor room IDs cleanly into the streamlined 2-floor mansion
      if (merged.currentRoomId === 'floor_9_bedroom') {
        merged.currentRoomId = 'floor_1_bedroom';
        merged.currentFloor = 1;
      } else if (merged.currentRoomId !== 'floor_1_bedroom' && merged.currentRoomId !== 'ground_floor_hall' && merged.currentRoomId !== 'escape_basement' && !merged.currentRoomId.startsWith('level_')) {
        merged.currentRoomId = 'ground_floor_hall';
        merged.currentFloor = 0;
        merged.player = { x: 50, y: 68, dir: 'up', yaw: 0 };
      }
      return merged;
    } catch (err) {
      console.warn('[Storage] Failed parsing save, returning fresh state.', err);
      return createDefaultSave();
    }
  },

  save(state) {
    const payload = {
      ...state,
      savedAt: new Date().toISOString()
    };
    return PlatformAdapter.storage.set(SAVE_KEY, JSON.stringify(payload));
  },

  reset() {
    PlatformAdapter.storage.remove(SAVE_KEY);
    return createDefaultSave();
  }
};
