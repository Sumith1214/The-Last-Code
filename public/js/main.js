/**
 * main.js
 * Connects menus, HUD, D-pad, modals, Inventory/Journal, Puzzle Assembly,
 * Chapter Painting, Keypad, 30-Minute Reminder, Sleep Overlay & Credits.
 */

import { Storage } from './storage.js';
import { AudioSystem } from './audio.js';
import { Movement } from './movement.js';
import { Renderer3D as Renderer } from './renderer3d.js';
import { Game } from './game.js';
import { MiniGameUI } from './minigames.js';
import { PuzzleAssembly } from './puzzle.js';
import { InventoryUI } from './inventory.js';
import { STORY } from './story.js';
import { getLevel } from './levels.js';
import { PlatformAdapter } from './platformAdapter.js';

const $ = (id) => document.getElementById(id);

let currentInvTab = 'fragments';
let keypadInput = '';

function showScreen(screenId) {
  document.querySelectorAll('.tlc-screen').forEach(s => s.classList.remove('active'));
  $(screenId).classList.add('active');
}

function showToast(msg) {
  const wrap = $('tlc-toasts');
  const el = document.createElement('div');
  el.className = 'tlc-toast';
  el.textContent = msg;
  wrap.appendChild(el);
  setTimeout(() => {
    el.classList.add('out');
    setTimeout(() => el.remove(), 350);
  }, 3400);
}

function openModal(id) {
  $(id).classList.remove('hidden');
  Game.setModalOpen(true);
}

function closeModal(id) {
  $(id).classList.add('hidden');
  // Check if any modal remains open
  const anyOpen = [...document.querySelectorAll('.tlc-modal')].some(m => !m.classList.contains('hidden'));
  Game.setModalOpen(anyOpen);
}

function updateHud(state, room) {
  const lvl = state.currentLevel || 1;
  const frags = (state.collectedFragments[lvl] || []).length;
  $('hud-chapter').textContent = `Chapter ${state.currentChapter} – Day ${lvl}`;
  $('hud-location').textContent = room ? room.name : room.floorLabel || 'Mansion';
  $('hud-fragments').textContent = `Fragments: ${frags}/6`;
  $('hud-objective').textContent = Game.getActiveObjective();
  $('btn-continue').disabled = !Storage.hasSave();
}

function syncSettingsUI() {
  const s = Game.getState().settings;
  $('set-music').value = Math.round(s.musicVolume * 100);
  $('set-sfx').value = Math.round(s.sfxVolume * 100);
  $('set-weather').value = Math.round(s.weatherVolume * 100);
  $('set-ambience').value = Math.round(s.ambienceVolume * 100);
  $('set-mute').checked = s.muted;
}

function showIntroOverlay() {
  const box = $('intro-text');
  box.innerHTML = STORY.introLines.map(l => `<p>${l}</p>`).join('');
  openModal('modal-intro');
}

let restTimerId = null;

function showSleepOverlay(options = {}) {
  const { durationSeconds = 10, heading = 'Resting in 1st Floor Bedroom...', nextDayLabel = null, onWake = null } = options;
  if (restTimerId) {
    clearInterval(restTimerId);
    restTimerId = null;
  }

  $('sleep-heading').textContent = heading;
  $('sleep-text').innerHTML = STORY.sleepLines.map(l => `<p>${l}</p>`).join('');
  const wakeBtn = $('btn-sleep-wake');
  const countdownEl = $('sleep-countdown');
  const fillEl = $('sleep-progress-fill');

  let remaining = durationSeconds;
  countdownEl.textContent = nextDayLabel
    ? `${nextDayLabel} starts in ${remaining}s...`
    : `Resting... ${remaining}s remaining`;
  fillEl.style.width = '0%';
  wakeBtn.disabled = true;
  wakeBtn.textContent = `Resting (${remaining}s)...`;

  openModal('modal-sleep');

  restTimerId = setInterval(() => {
    remaining -= 1;
    const pct = Math.min(100, Math.round(((durationSeconds - remaining) / durationSeconds) * 100));
    fillEl.style.width = `${pct}%`;

    if (remaining <= 0) {
      clearInterval(restTimerId);
      restTimerId = null;
      wakeBtn.disabled = false;
      wakeBtn.textContent = 'Wake Up';
      closeModal('modal-sleep');
      if (typeof onWake === 'function') {
        onWake();
      } else {
        showToast('You wake up refreshed in your 1st Floor Bedroom.');
      }
      return;
    }

    countdownEl.textContent = nextDayLabel
      ? `${nextDayLabel} starts in ${remaining}s...`
      : `Resting... ${remaining}s remaining`;
    wakeBtn.textContent = `Resting (${remaining}s)...`;
  }, 1000);
}

function openInventory(tab = currentInvTab) {
  currentInvTab = tab;
  document.querySelectorAll('[data-inv-tab]').forEach(b => b.classList.toggle('active', b.dataset.invTab === tab));
  InventoryUI.render(Game.getState(), tab, $('inv-grid'), $('inv-preview'));
  openModal('modal-inventory');
}

function openMiniGameModal(def) {
  const alreadySolved = Game.getState().completedMiniGames.includes(def.id);
  $('mg-title').textContent = def.title;
  $('mg-objective').textContent = def.objective;
  $('mg-status-chip').textContent = alreadySolved ? 'FRAGMENT RECOVERED' : def.fragmentName;

  if (alreadySolved) {
    $('mg-container').innerHTML = `
      <div class="mg-already-done">
        <span style="font-size:2.4rem;">🧩</span>
        <h3>Challenge Already Completed</h3>
        <p>You already recovered <strong>${def.fragmentName}</strong>. Duplicate fragments are not awarded on replay.</p>
      </div>
    `;
  } else {
    MiniGameUI.render(def, $('mg-container'), {
      onToast: showToast,
      onComplete: (completedDef) => {
        const res = Game.completeMiniGame(completedDef);
        closeModal('modal-minigame');
        if (res.count === 6) {
          showToast('ALL SIX FRAGMENTS COLLECTED! Head upstairs to your 1st Floor Bedroom Desk.');
          $('msg-title').textContent = 'ALL SIX FRAGMENTS COLLECTED';
          $('msg-body').textContent = 'RETURN TO YOUR ROOM AND COMPLETE THE PICTURE.';
          $('msg-sub').textContent = 'Head upstairs to the 1st Floor Personal Bedroom → Puzzle Assembly Desk.';
          openModal('modal-message');
        } else {
          showToast(`Fragment recovered! (${res.count}/6)`);
        }
      }
    });
  }

  openModal('modal-minigame');
}

function openPuzzleAssemblyModal(levelId = 1) {
  const state = Game.getState();
  const lvl = getLevel(levelId);
  const collectedCount = (state.collectedFragments[levelId] || []).length;
  const placedSlots = { ...(state.puzzleAssemblySlots[levelId] || {}) };

  $('pa-title').textContent = `Day ${levelId}: ${lvl.name} – Shattered Picture`;
  const container = $('pa-container');
  container.innerHTML = '';

  // Day selector tabs so players can inspect/assemble ANY Day 1–9 from the Bedroom Desk!
  const tabs = document.createElement('div');
  tabs.className = 'inv-tabs';
  tabs.style.flexWrap = 'wrap';
  for (let d = 1; d <= 9; d++) {
    const cnt = (state.collectedFragments[d] || []).length;
    const done = state.assembledPuzzlePieces.includes(d);
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `inv-tab ${d === levelId ? 'active' : ''}`;
    btn.textContent = done ? `D${d} ✓` : `D${d} (${cnt}/6)`;
    btn.onclick = () => openPuzzleAssemblyModal(d);
    tabs.appendChild(btn);
  }
  const boardWrap = document.createElement('div');
  container.append(tabs, boardWrap);

  PuzzleAssembly.renderSixPieceBoard(boardWrap, {
    levelId,
    imageSrc: lvl.puzzleImage,
    collectedCount,
    placedSlots,
    onToast: showToast,
    onPlace: (slotIdx, pieceIdx) => Game.savePuzzleSlot(levelId, slotIdx, pieceIdx),
    onAllAssembled: (lid) => {
      Game.markPuzzlePieceAssembled(lid);
      closeModal('modal-assembly');
      if (lid === 9) {
        showSleepOverlay({
          durationSeconds: 10,
          heading: 'DAY 9 COMPLETE — RESTING...',
          nextDayLabel: 'Final Chapter Painting Reveal',
          onWake: () => {
            showToast('All 9 Days Complete! Rotate the 3×3 Bedroom Painting 180°!');
            $('msg-title').textContent = 'ALL 9 MASTER PIECES COMPLETED!';
            $('msg-body').textContent = 'ROTATE THE 3×3 BEDROOM PAINTING 180°.';
            $('msg-sub').textContent = 'Inspect the Strange Wall Painting in your 1st Floor Bedroom to reveal the Main Entrance Escape Code!';
            openModal('modal-message');
          }
        });
      } else {
        const nextDay = lid + 1;
        showSleepOverlay({
          durationSeconds: 10,
          heading: `DAY ${lid} COMPLETE — RESTING...`,
          nextDayLabel: `Day ${nextDay}`,
          onWake: () => {
            showToast(`Day ${nextDay} has begun! Day ${nextDay}’s door is unlocked downstairs.`);
            $('msg-title').textContent = `DAY ${nextDay} BEGINS`;
            $('msg-body').textContent = `DAY ${nextDay} DOOR HAS BEEN UNLOCKED.`;
            $('msg-sub').textContent = `Go downstairs to the Ground Floor Hall and enter Day ${nextDay}!`;
            openModal('modal-message');
          }
        });
      }
    }
  });
  openModal('modal-assembly');
}

function openChapterPaintingModal(chapterId = 1) {
  PuzzleAssembly.renderChapterPaintingBoard($('cp-container'), {
    chapterId,
    assembledLevels: Game.getState().assembledPuzzlePieces,
    onFlipReveal: (ch) => {
      showToast(`Chapter ${ch.id} hidden code revealed: ${ch.hiddenBackCode}`);
    }
  });
  openModal('modal-painting');
}

function openKeypadModal() {
  keypadInput = '';
  $('keypad-display').textContent = '----';
  $('keypad-msg').textContent = 'Enter the final escape code.';
  $('keypad-msg').className = 'keypad-msg';
  openModal('modal-keypad');
}

function startEscapeCinematic() {
  closeModal('modal-keypad');
  showScreen('screen-escape');
  const s = Game.getState();
  $('vic-chapters').textContent = s.completedChapters.length;
  $('vic-levels').textContent = s.assembledPuzzlePieces.length;
  $('vic-minigames').textContent = s.completedMiniGames.length;
  $('vic-fragments').textContent = Object.values(s.collectedFragments).reduce((a, b) => a + b.length, 0);
  $('vic-time').textContent = Game.formatTime(s.activePlaySeconds);
  $('vic-score').textContent = s.score;
}

/* ---------- Wire Everything ---------- */
function init() {
  // Automatically detect phone / tablet / desktop and adapt UI + 3D viewport live
  PlatformAdapter.watchDeviceChanges(() => {
    Renderer.handleResize();
  });
  Renderer.init($('game-canvas'));

  Game.configure({
    onHudUpdate: updateHud,
    onSaveIndicator: () => {
      const ind = $('hud-saved-dot');
      if (!ind) return;
      ind.classList.add('flash');
      setTimeout(() => ind.classList.remove('flash'), 750);
    },
    onShowIntro: showIntroOverlay,
    onOpenMiniGame: openMiniGameModal,
    onOpenPuzzleAssembly: openPuzzleAssemblyModal,
    onOpenChapterPainting: openChapterPaintingModal,
    onOpenJournal: () => {
      InventoryUI.renderJournal(Game.getState(), $('journal-list'));
      openModal('modal-journal');
    },
    onOpenKeypad: openKeypadModal,
    onEscapeVictory: startEscapeCinematic,
    onSleepSequence: (opts) => showSleepOverlay(opts),
    onShowReminder: () => openModal('modal-reminder'),
    onDoorMessage: (check) => {
      $('msg-title').textContent = check.title;
      $('msg-body').textContent = check.message;
      $('msg-sub').textContent = check.subMessage || '';
      openModal('modal-message');
    },
    onShowClue: (title, text) => {
      $('msg-title').textContent = title;
      $('msg-body').textContent = text;
      $('msg-sub').textContent = 'Recorded in your Clues tab inside the Inventory.';
      openModal('modal-message');
    }
  });

  // Main menu buttons
  $('btn-continue').disabled = !Storage.hasSave();
  $('btn-new-game').onclick = () => {
    AudioSystem.unlock();
    AudioSystem.playClick();
    if (Storage.hasSave()) {
      $('confirm-text').textContent = 'Start a brand new game? Your current saved mansion progress will be replaced.';
      openModal('modal-confirm-new');
    } else {
      showScreen('screen-game');
      Renderer.handleResize();
      Game.startNewGame();
    }
  };
  $('btn-confirm-new-yes').onclick = () => {
    closeModal('modal-confirm-new');
    showScreen('screen-game');
    Renderer.handleResize();
    Game.startNewGame();
  };
  $('btn-continue').onclick = () => {
    AudioSystem.unlock();
    AudioSystem.playClick();
    showScreen('screen-game');
    Renderer.handleResize();
    Game.continueGame();
  };
  $('btn-how-to').onclick = () => { AudioSystem.unlock(); AudioSystem.playClick(); openModal('modal-howto'); };
  $('btn-menu-settings').onclick = () => { AudioSystem.unlock(); syncSettingsUI(); openModal('modal-settings'); };
  $('btn-credits').onclick = () => { AudioSystem.unlock(); AudioSystem.playClick(); openModal('modal-credits'); };
  $('btn-exit-game').onclick = () => {
    if (!PlatformAdapter.exitApp()) {
      showToast('You can close this browser tab to exit (progress auto-saves).');
    }
  };

  // HUD buttons
  $('btn-hud-inv').onclick = () => { AudioSystem.playClick(); openInventory(); };
  $('btn-hud-journal').onclick = () => {
    AudioSystem.playClick();
    InventoryUI.renderJournal(Game.getState(), $('journal-list'));
    openModal('modal-journal');
  };
  const fsBtn = $('btn-hud-fs');
  if (fsBtn) {
    fsBtn.onclick = () => {
      AudioSystem.playClick();
      PlatformAdapter.toggleFullscreen();
      setTimeout(() => Renderer.handleResize(), 180);
    };
  }
  $('btn-hud-pause').onclick = () => { AudioSystem.playClick(); Game.setPaused(true); openModal('modal-pause'); };
  $('btn-hud-settings').onclick = () => { AudioSystem.playClick(); syncSettingsUI(); openModal('modal-settings'); };
  const camBtn = $('btn-hud-cam');
  if (camBtn) {
    camBtn.onclick = () => {
      AudioSystem.playClick();
      const mode = Renderer.toggleCameraMode();
      camBtn.querySelector('small').textContent = mode === 'first' ? '1st Person' : '3rd Person';
      showToast(mode === 'first' ? 'Camera: First-Person 3D' : 'Camera: Third-Person 3D');
    };
  }
  window.addEventListener('keydown', (e) => {
    if (e.key.toLowerCase() === 'v' && $('screen-game').classList.contains('active')) {
      const mode = Renderer.toggleCameraMode();
      if (camBtn) camBtn.querySelector('small').textContent = mode === 'first' ? '1st Person' : '3rd Person';
      showToast(mode === 'first' ? 'Camera: First-Person 3D' : 'Camera: Third-Person 3D');
    }
  });

  // Quick interactive button (center D-pad + dedicated right-thumb mobile button)
  const triggerInteract = () => {
    PlatformAdapter.vibrate(20);
    Game.interactNearest();
  };
  $('btn-hud-interact').onclick = triggerInteract;
  const touchInteractBtn = $('btn-touch-interact');
  if (touchInteractBtn) {
    touchInteractBtn.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      AudioSystem.unlock();
      triggerInteract();
    });
  }

  // Multi-touch safe D-pad controls (supports simultaneous look-drag with 2nd thumb!)
  document.querySelectorAll('[data-move]').forEach(btn => {
    const dir = btn.dataset.move;
    const vec = dir === 'up' ? [0, -1] : dir === 'down' ? [0, 1] : dir === 'left' ? [-1, 0] : [1, 0];
    let activePid = null;
    const start = (e) => {
      e.preventDefault();
      e.stopPropagation();
      activePid = e.pointerId;
      try { btn.setPointerCapture(e.pointerId); } catch {}
      AudioSystem.unlock();
      PlatformAdapter.vibrate(12);
      Movement.setVirtual(vec[0], vec[1]);
    };
    const stop = (e) => {
      if (activePid !== null && e.pointerId !== activePid) return;
      activePid = null;
      Movement.setVirtual(0, 0);
    };
    btn.addEventListener('pointerdown', start);
    btn.addEventListener('pointerup', stop);
    btn.addEventListener('pointercancel', stop);
  });

  // Pause modal actions
  $('btn-pause-resume').onclick = () => { closeModal('modal-pause'); Game.setPaused(false); };
  $('btn-pause-save').onclick = () => { Game.save(); AudioSystem.playSnap(); showToast('Progress saved safely!'); };
  $('btn-pause-reminder-test').onclick = () => { closeModal('modal-pause'); Game.setPaused(false); openModal('modal-reminder'); };
  $('btn-pause-menu').onclick = () => {
    closeModal('modal-pause');
    Game.setPaused(false);
    Game.save();
    Game.stopLoop();
    $('btn-continue').disabled = !Storage.hasSave();
    showScreen('screen-menu');
  };

  // 30-minute reminder
  $('btn-rem-continue').onclick = () => { closeModal('modal-reminder'); showToast('Stay alert. The storm deepens.'); };
  $('btn-rem-sleep').onclick = () => { closeModal('modal-reminder'); Game.triggerSleepSequence(); };

  // Inventory tabs
  document.querySelectorAll('[data-inv-tab]').forEach(btn => {
    btn.onclick = () => { AudioSystem.playClick(); openInventory(btn.dataset.invTab); };
  });

  // Settings sliders
  ['music', 'sfx', 'weather', 'ambience'].forEach(k => {
    $(`set-${k}`).addEventListener('input', (e) => {
      AudioSystem.unlock();
      Game.updateSettings({ [`${k}Volume`]: Number(e.target.value) / 100 });
    });
  });
  $('set-mute').addEventListener('change', (e) => {
    AudioSystem.unlock();
    Game.updateSettings({ muted: e.target.checked });
  });
  $('btn-settings-reset').onclick = () => {
    closeModal('modal-settings');
    $('confirm-text').textContent = 'Permanently delete ALL saved progress, clues, fragments, and puzzle pieces?';
    openModal('modal-confirm-new');
  };

  // Keypad buttons
  document.querySelectorAll('[data-kp]').forEach(btn => {
    btn.onclick = () => {
      AudioSystem.playTick();
      const val = btn.dataset.kp;
      if (val === 'C') {
        keypadInput = '';
      } else if (val === 'E') {
        if (Game.validateKeypadCode(keypadInput)) {
          closeModal('modal-keypad');
          showToast('BASEMENT DOOR UNLOCKED! Find the Main Door Escape Key inside.');
          $('msg-title').textContent = 'SECURITY VAULT UNLOCKED!';
          $('msg-body').textContent = 'THE BASEMENT DOOR IS NOW OPEN.';
          $('msg-sub').textContent = 'Enter the newly lit BASEMENT door on the left wall (right beside the Main Door) to find the Main Door Escape Key!';
          openModal('modal-message');
          return;
        } else {
          $('keypad-msg').textContent = 'ACCESS DENIED. THE MANSION IS STILL HOLDING YOU.';
          $('keypad-msg').className = 'keypad-msg error';
          keypadInput = '';
        }
      } else if (keypadInput.length < 4) {
        keypadInput += val;
      }
      $('keypad-display').textContent = keypadInput.padEnd(4, '-');
    };
  });

  // Escape victory back to menu
  $('btn-victory-menu').onclick = () => showScreen('screen-menu');

  // Close buttons for modals
  document.querySelectorAll('[data-close]').forEach(btn => {
    btn.onclick = () => {
      const id = btn.dataset.close;
      closeModal(id);
      if (id === 'modal-pause') Game.setPaused(false);
    };
  });

  // Movement keyboard listeners
  Movement.attachListeners(
    () => Game.interactNearest(),
    () => {
      if (!$('screen-game').classList.contains('active')) return;
      const pauseOpen = !$('modal-pause').classList.contains('hidden');
      if (pauseOpen) {
        closeModal('modal-pause');
        Game.setPaused(false);
      } else {
        Game.setPaused(true);
        openModal('modal-pause');
      }
    }
  );
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
