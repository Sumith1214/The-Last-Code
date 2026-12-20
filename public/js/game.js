/**
 * game.js
 * Core game orchestrator: fixed-timestep loop, active playtime tracker,
 * 30-minute horror reminder, room transitions, saves, Day 1 progression,
 * and final entrance keypad + escape cinematic trigger.
 */

import { Storage } from './storage.js';
import { AudioSystem } from './audio.js';
import { WeatherManager } from './weather.js';
import { HorrorManager } from './horror.js';
import { getRoom } from './mansion.js';
import { DoorSystem } from './doors.js';
import { Movement } from './movement.js';
import { Renderer3D as Renderer } from './renderer3d.js';
import { GameRegistry } from './gameRegistry.js';
import { getLevel } from './levels.js';
import { FINAL_ESCAPE_CONFIG } from './chapters.js';

export const Game = (() => {
  let state = Storage.load();
  let rafId = null;
  let lastTime = 0;
  let running = false;
  let paused = false;
  let modalOpen = false;
  let autoSaveTimer = 0;
  let activeTimeAccum = 0;

  let uiCallbacks = {};

  function configure(callbacks) {
    uiCallbacks = callbacks;
  }

  function getState() {
    return state;
  }

  function getCurrentRoom() {
    return getRoom(state.currentRoomId);
  }

  function save() {
    Storage.save(state);
    if (uiCallbacks.onSaveIndicator) uiCallbacks.onSaveIndicator();
  }

  function startNewGame() {
    state = Storage.reset();
    state.hasStarted = true;
    state.currentChapter = 1;
    state.currentLevel = 1;
    state.currentRoomId = 'floor_1_bedroom';
    state.currentFloor = 1;
    state.player = { x: 46, y: 69, dir: 'up', yaw: 0 };
    save();
    enterRoom('floor_1_bedroom', { x: 46, y: 69, dir: 'up' }, true);
    if (uiCallbacks.onShowIntro) uiCallbacks.onShowIntro();
    startLoop();
  }

  function continueGame() {
    state = Storage.load();
    if (!state.hasStarted) {
      startNewGame();
      return;
    }
    AudioSystem.setSettings(state.settings);
    enterRoom(state.currentRoomId, state.player, true);
    startLoop();
  }

  function enterRoom(roomId, spawn, silent = false) {
    const room = getRoom(roomId);
    state.currentRoomId = room.id;
    state.currentFloor = room.floor;
    if (spawn) {
      state.player.x = spawn.x;
      state.player.y = spawn.y;
      if (spawn.dir) {
        state.player.dir = spawn.dir;
        const map = { up: 0, down: Math.PI, left: Math.PI / 2, right: -Math.PI / 2 };
        state.player.yaw = map[spawn.dir] ?? 0;
      }
    }
    if (room.levelId) {
      state.currentLevel = room.levelId;
    }
    WeatherManager.setPreset(room.weather || 'light_rain', room.rainProfile || 'corridor');
    if (!silent) {
      AudioSystem.playDoorOpen();
      Renderer.triggerTransitionFade();
    }
    save();
    if (uiCallbacks.onHudUpdate) uiCallbacks.onHudUpdate(state, room);
  }

  function setPaused(flag) {
    paused = Boolean(flag);
    Movement.setDisabled(paused || modalOpen);
    HorrorManager.setSuppressed(paused || modalOpen);
  }

  function setModalOpen(flag) {
    modalOpen = Boolean(flag);
    Movement.setDisabled(paused || modalOpen);
    HorrorManager.setSuppressed(paused || modalOpen);
  }

  function startLoop() {
    running = true;
    lastTime = performance.now();
    if (rafId) cancelAnimationFrame(rafId);

    const tick = (now) => {
      if (!running) return;
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const room = getCurrentRoom();
      if (!paused && !modalOpen && !document.hidden) {
        Movement.update(dt, state.player, room);
        WeatherManager.update(dt);
        HorrorManager.update(dt, state.currentLevel);

        // Active gameplay time tracking (ignores paused/hidden tab time!)
        activeTimeAccum += dt;
        if (activeTimeAccum >= 1) {
          state.activePlaySeconds += Math.floor(activeTimeAccum);
          activeTimeAccum -= Math.floor(activeTimeAccum);

          if (state.activePlaySeconds >= state.nextReminderAt) {
            state.nextReminderAt = state.activePlaySeconds + 1800; // Next reminder in 30 more mins
            save();
            if (uiCallbacks.onShowReminder) uiCallbacks.onShowReminder();
          }
        }

        // Periodic autosave every 12 seconds of movement
        autoSaveTimer += dt;
        if (autoSaveTimer >= 12) {
          autoSaveTimer = 0;
          save();
        }
      }

      const nearest = Movement.getNearestInteractable(state.player, room);
      Renderer.renderFrame(room, state.player, nearest, state, dt);

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
  }

  function stopLoop() {
    running = false;
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  function interactNearest() {
    if (paused || modalOpen) return;
    const room = getCurrentRoom();
    const target = Movement.getNearestInteractable(state.player, room);
    if (!target) return;

    AudioSystem.unlock();

    if (target.action === 'travel' || target.action === 'stairs') {
      enterRoom(target.targetRoom, target.spawn);
      return;
    }

    if (target.action === 'level_door') {
      const check = DoorSystem.inspectLevelDoor(state, target.levelId);
      if (check.canEnter) {
        enterRoom(check.roomId, { x: 50, y: 80, dir: 'up' });
      } else {
        AudioSystem.playDoorLocked();
        if (uiCallbacks.onDoorMessage) uiCallbacks.onDoorMessage(check);
      }
      return;
    }

    if (target.action === 'minigame') {
      const def = GameRegistry.get(target.miniGameId);
      if (!def) return;
      state.activeMiniGameId = def.id;
      save();
      if (uiCallbacks.onOpenMiniGame) uiCallbacks.onOpenMiniGame(def);
      return;
    }

    if (target.action === 'clue') {
      addClue({ id: target.clueId, title: target.title, detail: target.text, levelId: room.floor });
      AudioSystem.playFragment();
      if (uiCallbacks.onShowClue) uiCallbacks.onShowClue(target.title, target.text);
      return;
    }

    if (target.action === 'open_puzzle_assembly') {
      if (uiCallbacks.onOpenPuzzleAssembly) uiCallbacks.onOpenPuzzleAssembly(state.currentLevel || 1);
      return;
    }

    if (target.action === 'open_chapter_painting') {
      if (uiCallbacks.onOpenChapterPainting) uiCallbacks.onOpenChapterPainting(1);
      return;
    }

    if (target.action === 'open_journal') {
      if (uiCallbacks.onOpenJournal) uiCallbacks.onOpenJournal();
      return;
    }

    if (target.action === 'sleep') {
      triggerSleepSequence();
      return;
    }

    if (target.action === 'basement_door') {
      if (!state.vaultUnlocked) {
        AudioSystem.playDoorLocked();
        if (uiCallbacks.onDoorMessage) {
          uiCallbacks.onDoorMessage({
            title: 'BASEMENT — SEALED',
            message: 'ENTER THE CODE AT THE SECURITY VAULT FIRST.',
            subMessage: `Complete all 9 Levels (${state.assembledPuzzlePieces.length}/9 done), rotate the 3×3 Bedroom Painting to reveal the code, then enter it on the Security Vault machine beside the Main Door.`
          });
        }
        return;
      }
      enterRoom('escape_basement', { x: 50, y: 80, dir: 'up' });
      return;
    }

    if (target.action === 'pickup_escape_key') {
      if (!state.hasMainDoorKey) {
        state.hasMainDoorKey = true;
        state.inventoryItems.push({
          id: 'main_door_key',
          name: 'Main Door Escape Key',
          icon: '🗝️',
          desc: 'Heavy ornate iron key recovered from the Basement. Unlocks the Main Entrance Gate on the Ground Floor!'
        });
        state.score += 500;
        save();
        AudioSystem.playUnlockFanfare();
        if (uiCallbacks.onShowClue) {
          uiCallbacks.onShowClue('MAIN DOOR ESCAPE KEY FOUND!', 'You recovered the heavy iron Escape Key! Exit the Basement and unlock the Main Entrance Door right beside it to escape.');
        }
        if (uiCallbacks.onHudUpdate) uiCallbacks.onHudUpdate(state, getCurrentRoom());
      } else {
        if (uiCallbacks.onShowClue) {
          uiCallbacks.onShowClue('Pedestal Empty', 'You already carry the Main Door Escape Key inside your Inventory.');
        }
      }
      return;
    }

    if (target.action === 'security_vault') {
      if (state.assembledPuzzlePieces.length < 9) {
        AudioSystem.playDoorLocked();
        if (uiCallbacks.onDoorMessage) {
          uiCallbacks.onDoorMessage({
            title: 'Security Vault — OFFLINE',
            message: 'ACCESS SEALED UNTIL ALL 9 LEVELS ARE COMPLETED.',
            subMessage: `Complete & assemble all 9 Master Pieces in your 1st Floor Bedroom first (${state.assembledPuzzlePieces.length}/9 completed).`
          });
        }
        return;
      }
      if (state.vaultUnlocked) {
        if (uiCallbacks.onShowClue) {
          uiCallbacks.onShowClue('Security Vault — UNLOCKED', 'The Basement door on the left wall (beside the Main Door) is now open! Go inside to find the Main Door Escape Key.');
        }
        return;
      }
      if (uiCallbacks.onOpenKeypad) uiCallbacks.onOpenKeypad();
      return;
    }

    if (target.action === 'main_entrance') {
      if (state.hasMainDoorKey) {
        state.endingCompleted = true;
        save();
        AudioSystem.playVictory();
        if (uiCallbacks.onEscapeVictory) uiCallbacks.onEscapeVictory();
        return;
      }
      AudioSystem.playDoorLocked();
      if (uiCallbacks.onDoorMessage) {
        uiCallbacks.onDoorMessage({
          title: 'Main Entrance Escape Door — LOCKED',
          message: state.vaultUnlocked
            ? 'FIND THE MAIN DOOR KEY INSIDE THE BASEMENT.'
            : 'THIS ESCAPE DOOR REQUIRES THE BASEMENT KEY.',
          subMessage: state.vaultUnlocked
            ? 'Enter the open BASEMENT door right beside this gate to recover the Main Door Escape Key!'
            : 'Complete all 9 Levels → enter the code on the Security Vault machine → unlock the Basement → retrieve the Escape Key.'
        });
      }
      return;
    }
  }

  function addClue(clue) {
    if (!state.clues.some(c => c.id === clue.id)) {
      state.clues.push(clue);
      save();
    }
  }

  function completeMiniGame(def) {
    state.activeMiniGameId = null;
    const alreadyDone = state.completedMiniGames.includes(def.id);
    if (!alreadyDone) {
      state.completedMiniGames.push(def.id);
      GameRegistry.markUsed(state, def.id);
      if (!state.collectedFragments[def.levelId]) {
        state.collectedFragments[def.levelId] = [];
      }
      if (!state.collectedFragments[def.levelId].includes(def.id)) {
        state.collectedFragments[def.levelId].push(def.id);
        state.score += 150;
      }
      if (def.rewardClue) {
        addClue(def.rewardClue);
      }
      const frags = state.collectedFragments[def.levelId].length;
      if (frags === 6) {
        state.journalEntries.push({
          id: `j_frags_${def.levelId}`,
          day: def.levelId,
          title: `All 6 Fragments Recovered (Day ${def.levelId})`,
          text: `Head upstairs to your 1st Floor Personal Bedroom Desk and manually assemble Day ${def.levelId}’s painting piece.`
        });
      }
      AudioSystem.playFragment();
      save();
    }
    if (uiCallbacks.onHudUpdate) uiCallbacks.onHudUpdate(state, getCurrentRoom());
    return {
      alreadyDone,
      count: (state.collectedFragments[def.levelId] || []).length
    };
  }

  function savePuzzleSlot(levelId, slotIdx, pieceIdx) {
    if (!state.puzzleAssemblySlots[levelId]) state.puzzleAssemblySlots[levelId] = {};
    state.puzzleAssemblySlots[levelId][slotIdx] = pieceIdx;
    save();
  }

  function markPuzzlePieceAssembled(levelId) {
    const nextLvl = Math.min(9, levelId + 1);
    if (!state.assembledPuzzlePieces.includes(levelId)) {
      state.assembledPuzzlePieces.push(levelId);
      state.score += 500;
      if (levelId < 9 && !state.unlockedDoors.includes(nextLvl)) {
        state.unlockedDoors.push(nextLvl);
      }
      if (levelId < 9) {
        state.currentLevel = nextLvl;
      }
      if (!state.achievements.includes('first_piece')) {
        state.achievements.push('first_piece');
      }
      state.journalEntries.push({
        id: `j_piece_${levelId}`,
        day: levelId,
        title: `Day ${levelId} Puzzle Piece Completed!`,
        text: levelId < 9
          ? `After resting in the 1st Floor Bedroom, Day ${nextLvl} began. Downstairs on the Ground Floor Hall, Day ${nextLvl}’s door unlocked.`
          : 'All 9 Days completed! Rotate the 3×3 Bedroom Painting 180° to reveal the Main Entrance Escape Code.'
      });
      save();
    }
    // Automatically send player safely beside the 1st Floor Bedroom bed to rest!
    enterRoom('floor_1_bedroom', { x: 38, y: 69, dir: 'left' }, true);
    if (uiCallbacks.onHudUpdate) uiCallbacks.onHudUpdate(state, getCurrentRoom());
  }

  function triggerSleepSequence(options = {}) {
    save();
    enterRoom('floor_1_bedroom', { x: 38, y: 69, dir: 'left' }, true);
    if (uiCallbacks.onSleepSequence) uiCallbacks.onSleepSequence(options);
  }

  function validateKeypadCode(code) {
    // Entering the right code unlocks the BASEMENT door so the player can find the Main Door Key!
    if (code === FINAL_ESCAPE_CONFIG.escapeCode) {
      state.vaultUnlocked = true;
      state.journalEntries.push({
        id: 'j_vault_open',
        day: 9,
        title: 'Security Vault Unlocked!',
        text: 'Entering 9541 unlocked the Basement door adjacent to the Main Entrance. The Escape Key waits down inside.'
      });
      save();
      AudioSystem.playUnlockFanfare();
      if (uiCallbacks.onHudUpdate) uiCallbacks.onHudUpdate(state, getCurrentRoom());
      return true;
    }
    AudioSystem.playError();
    return false;
  }

  function updateSettings(partial) {
    state.settings = { ...state.settings, ...partial };
    AudioSystem.setSettings(state.settings);
    save();
  }

  function resetAll() {
    state = Storage.reset();
    save();
    stopLoop();
  }

  function getActiveObjective() {
    const lvl = state.currentLevel || 1;
    const frags = (state.collectedFragments[lvl] || []).length;
    if (state.hasMainDoorKey) {
      return 'Escape Key recovered! Unlock the Main Entrance Escape Door to escape!';
    }
    if (state.vaultUnlocked) {
      return 'BASEMENT UNLOCKED! Enter the Basement door beside the Main Door for the Escape Key.';
    }
    if (state.assembledPuzzlePieces.length >= 9) {
      return 'All 9 pieces done! Flip the 3×3 Bedroom Painting → enter code at Security Vault!';
    }
    if (frags >= 6 && !state.assembledPuzzlePieces.includes(lvl)) {
      return `All 6 fragments for Day ${lvl} collected! Go upstairs to Bedroom Desk to assemble.`;
    }
    if (state.currentRoomId.startsWith('level_')) {
      return `Day ${lvl} – Fragments Recovered: ${frags}/6`;
    }
    if (state.currentRoomId === 'ground_floor_hall') {
      const next = Math.min(9, state.assembledPuzzlePieces.length + 1);
      return `Right: Levels 1–5 · Left: Levels 6–9 & Basement (Next: Level ${next}).`;
    }
    return 'Go downstairs to the Ground Floor Hall (Levels 1–5 right, 6–9 & Basement left).';
  }

  return {
    configure,
    getState,
    getCurrentRoom,
    save,
    startNewGame,
    continueGame,
    enterRoom,
    setPaused,
    setModalOpen,
    interactNearest,
    completeMiniGame,
    savePuzzleSlot,
    markPuzzlePieceAssembled,
    triggerSleepSequence,
    validateKeypadCode,
    updateSettings,
    resetAll,
    getActiveObjective,
    stopLoop,
    formatTime(secs) {
      const m = Math.floor(secs / 60);
      const s = secs % 60;
      return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
    }
  };
})();
