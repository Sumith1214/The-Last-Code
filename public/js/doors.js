/**
 * doors.js
 * Physical door locking rules.
 * IMPORTANT: Next level's door ONLY unlocks after the previous level's 6 fragments
 * are manually assembled into their large puzzle piece inside Floor 9 Bedroom.
 */

import { getLevel } from './levels.js';

const SEALED_MESSAGES = [
  'THIS DOOR IS SEALED.',
  'YOU MUST COMPLETE THE PREVIOUS MYSTERY.',
  'SOMETHING IS WAITING BEHIND THIS DOOR.'
];

export const DoorSystem = {
  isLevelDoorUnlocked(state, levelId) {
    if (levelId === 1) return true; // Level 1 is accessible once the player physically descends to Floor 1!
    // Must have assembled previous level's puzzle piece in the bedroom
    return state.assembledPuzzlePieces.includes(levelId - 1) || state.unlockedDoors.includes(levelId);
  },

  inspectLevelDoor(state, levelId) {
    const level = getLevel(levelId);
    const unlocked = DoorSystem.isLevelDoorUnlocked(state, levelId);

    if (!unlocked) {
      const prev = levelId - 1;
      const frags = (state.collectedFragments[prev] || []).length;
      const extra = frags >= 6
        ? `You collected all 6 fragments for Day ${prev} — go upstairs to your 1st Floor Bedroom Desk and assemble the puzzle piece first.`
        : `Complete Day ${prev} and assemble its puzzle piece in your 1st Floor Bedroom.`;
      return {
        canEnter: false,
        title: `${level ? level.name : `Level ${levelId}`} — Sealed`,
        message: SEALED_MESSAGES[(levelId - 1) % SEALED_MESSAGES.length],
        subMessage: extra
      };
    }

    if (level && !level.isPlayable) {
      return {
        canEnter: false,
        isExpansion: true,
        title: `${level.dayLabel}: ${level.name}`,
        message: 'DOOR UNLOCKED — EXPANSION CONTENT NOT YET BUILT',
        subMessage: `Planned unique challenges for ${level.dayLabel}: ${level.plannedChallenges.join(' • ')}. (Day 1 – Forgotten Library is fully playable first!)`
      };
    }

    return {
      canEnter: true,
      level,
      roomId: level.roomId
    };
  }
};
