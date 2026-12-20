/**
 * puzzle.js
 * 1) Personal Bedroom 6-Piece Manual Jigsaw Drag-and-Drop Assembly (clips actual oil painting into irregular pieces!)
 * 2) Chapter 1 3×3 Final Painting Assembly with 180° flip suspense reveal.
 */

import { AudioSystem } from './audio.js';
import { getChapterById } from './chapters.js';

function drawJigsawPath(ctx, x, y, w, h, top, right, bottom, left) {
  const tab = Math.min(w, h) * 0.20;
  ctx.beginPath();
  ctx.moveTo(x, y);

  // Top edge
  if (top === 0) {
    ctx.lineTo(x + w, y);
  } else {
    ctx.lineTo(x + w * 0.36, y);
    ctx.bezierCurveTo(x + w * 0.34, y + tab * top, x + w * 0.66, y + tab * top, x + w * 0.64, y);
    ctx.lineTo(x + w, y);
  }
  // Right edge
  if (right === 0) {
    ctx.lineTo(x + w, y + h);
  } else {
    ctx.lineTo(x + w, y + h * 0.36);
    ctx.bezierCurveTo(x + w + tab * right, y + h * 0.34, x + w + tab * right, y + h * 0.66, x + w, y + h * 0.64);
    ctx.lineTo(x + w, y + h);
  }
  // Bottom edge
  if (bottom === 0) {
    ctx.lineTo(x, y + h);
  } else {
    ctx.lineTo(x + w * 0.64, y + h);
    ctx.bezierCurveTo(x + w * 0.66, y + h + tab * bottom, x + w * 0.34, y + h + tab * bottom, x + w * 0.36, y + h);
    ctx.lineTo(x, y + h);
  }
  // Left edge
  if (left === 0) {
    ctx.closePath();
  } else {
    ctx.lineTo(x, y + h * 0.64);
    ctx.bezierCurveTo(x + tab * left, y + h * 0.66, x + tab * left, y + h * 0.34, x, y + h * 0.36);
    ctx.closePath();
  }
}

/* Irregular jigsaw edge maps for 3×2 grid */
const SIX_EDGES = [
  { top: 0, right: 1, bottom: 1, left: 0 },
  { top: 0, right: -1, bottom: -1, left: -1 },
  { top: 0, right: 0, bottom: 1, left: 1 },
  { top: -1, right: -1, bottom: 0, left: 0 },
  { top: 1, right: 1, bottom: 0, left: 1 },
  { top: -1, right: 0, bottom: 0, left: -1 }
];

export const PuzzleAssembly = {
  renderSixPieceBoard(container, { levelId, imageSrc, collectedCount, placedSlots, onPlace, onAllAssembled, onToast }) {
    container.innerHTML = '';

    if (collectedCount === 0) {
      container.innerHTML = `<p class="mg-hint-note center">You have not collected any Day ${levelId} fragments yet. Go downstairs to the Ground Floor Hall and enter <strong>Day ${levelId}</strong>.</p>`;
      return;
    }

    const wrap = document.createElement('div');
    wrap.className = 'jigsaw-layout';
    wrap.innerHTML = `
      <div class="jigsaw-tray-panel">
        <div class="tray-title">Collected Fragments (${collectedCount}/6)</div>
        <div class="jigsaw-tray" id="jigsaw-tray"></div>
        <p class="mg-hint-note">Drag a fragment onto its matching slot (or click fragment then click board slot).</p>
      </div>
      <div class="jigsaw-board-panel">
        <div class="tray-title">Assembled: <strong id="jigsaw-done-count">${Object.keys(placedSlots).length}</strong> / 6</div>
        <div class="jigsaw-board" id="jigsaw-board"></div>
      </div>
    `;
    container.appendChild(wrap);

    const tray = wrap.querySelector('#jigsaw-tray');
    const board = wrap.querySelector('#jigsaw-board');
    const doneCountEl = wrap.querySelector('#jigsaw-done-count');

    const img = new Image();
    img.src = imageSrc;

    // Single exact 3:2 master canvas so board slots AND fragments share identical pixel crops!
    const CELL = 200;
    const MASTER_W = CELL * 3; // 600
    const MASTER_H = CELL * 2; // 400
    const masterCanvas = document.createElement('canvas');
    masterCanvas.width = MASTER_W;
    masterCanvas.height = MASTER_H;

    let selectedPieceIdx = null;

    function buildMasterCrop() {
      const mctx = masterCanvas.getContext('2d');
      mctx.clearRect(0, 0, MASTER_W, MASTER_H);
      if (!img.complete || img.naturalWidth === 0) {
        mctx.fillStyle = '#241b2e';
        mctx.fillRect(0, 0, MASTER_W, MASTER_H);
        return;
      }
      // Exact object-fit: cover crop matching 3:2 (600×400)
      const targetRatio = MASTER_W / MASTER_H;
      const srcRatio = img.naturalWidth / img.naturalHeight;
      let sx = 0, sy = 0, sw = img.naturalWidth, sh = img.naturalHeight;
      if (srcRatio > targetRatio) {
        sw = img.naturalHeight * targetRatio;
        sx = (img.naturalWidth - sw) / 2;
      } else {
        sh = img.naturalWidth / targetRatio;
        sy = (img.naturalHeight - sh) / 2;
      }
      mctx.drawImage(img, sx, sy, sw, sh, 0, 0, MASTER_W, MASTER_H);
    }

    function buildPieceDataURL(idx) {
      const col = idx % 3;
      const row = Math.floor(idx / 3);
      const c = document.createElement('canvas');
      c.width = CELL;
      c.height = CELL;
      const cx = c.getContext('2d');
      // Exact 1:1 crop equal to the deck slot!
      cx.drawImage(masterCanvas, col * CELL, row * CELL, CELL, CELL, 0, 0, CELL, CELL);
      return c.toDataURL('image/jpeg', 0.94);
    }

    function attemptPlace(pieceIdx, slotIdx) {
      if (placedSlots[slotIdx] !== undefined) return;
      if (pieceIdx === slotIdx) {
        placedSlots[slotIdx] = pieceIdx;
        AudioSystem.playSnap();
        onPlace(slotIdx, pieceIdx);
        onToast(`Fragment #${pieceIdx + 1} snapped into place!`);
        selectedPieceIdx = null;
        renderPieces();

        if (Object.keys(placedSlots).length === 6) {
          AudioSystem.playUnlockFanfare();
          setTimeout(() => onAllAssembled(levelId), 600);
        }
      } else {
        AudioSystem.playError();
        onToast('That fragment doesn’t fit this slot. Match the cropped painting edges!');
      }
    }

    function renderPieces() {
      buildMasterCrop();
      tray.innerHTML = '';
      board.innerHTML = '';
      doneCountEl.textContent = Object.keys(placedSlots).length;

      // Board 3×2 — every slot is exact square matching its fragment crop!
      for (let slot = 0; slot < 6; slot++) {
        const cell = document.createElement('div');
        cell.className = `jigsaw-slot ${placedSlots[slot] !== undefined ? 'filled' : ''}`;
        const url = buildPieceDataURL(slot);
        cell.style.backgroundImage = `url('${url}')`;
        cell.style.backgroundSize = '100% 100%';
        cell.style.backgroundPosition = 'center';

        if (placedSlots[slot] !== undefined) {
          const pieceImg = document.createElement('img');
          pieceImg.src = url;
          pieceImg.className = 'placed-piece-img';
          pieceImg.alt = `Fragment ${slot + 1}`;
          cell.appendChild(pieceImg);
        } else {
          cell.innerHTML = `<span class="slot-hint">${slot + 1}</span>`;
        }

        cell.addEventListener('dragover', (e) => e.preventDefault());
        cell.addEventListener('drop', (e) => {
          e.preventDefault();
          const pid = Number(e.dataTransfer.getData('text/plain'));
          if (!Number.isNaN(pid)) attemptPlace(pid, slot);
        });
        cell.addEventListener('click', () => {
          if (selectedPieceIdx !== null) attemptPlace(selectedPieceIdx, slot);
        });

        board.appendChild(cell);
      }

      // Tray pieces (only collected & unplaced) — exact same 1:1 crop & deck slot size!
      for (let idx = 0; idx < collectedCount; idx++) {
        if (Object.values(placedSlots).includes(idx)) continue;
        const item = document.createElement('button');
        item.type = 'button';
        item.draggable = true;
        item.className = `jigsaw-tray-piece ${selectedPieceIdx === idx ? 'selected' : ''}`;
        item.innerHTML = `<img src="${buildPieceDataURL(idx)}" alt="Fragment ${idx + 1}" /><span>#${idx + 1}</span>`;

        item.addEventListener('dragstart', (e) => {
          e.dataTransfer.setData('text/plain', String(idx));
          selectedPieceIdx = idx;
        });
        item.addEventListener('click', () => {
          AudioSystem.playClick();
          selectedPieceIdx = selectedPieceIdx === idx ? null : idx;
          renderPieces();
        });
        tray.appendChild(item);
      }

      if (tray.children.length === 0 && Object.keys(placedSlots).length < 6) {
        tray.innerHTML = `<p class="mg-hint-note">Collect the remaining ${6 - collectedCount} fragments from Day ${levelId}.</p>`;
      }
    }

    if (img.complete && img.naturalWidth > 0) {
      renderPieces();
    } else {
      img.onload = renderPieces;
      img.onerror = renderPieces;
    }
  },

  renderChapterPaintingBoard(container, { chapterId, assembledLevels, onFlipReveal }) {
    const ch = getChapterById(chapterId);
    const hasCount = assembledLevels.length;

    container.innerHTML = `
      <p class="mg-hint-note center">Assemble all 9 large puzzle pieces to complete <strong>Chapter ${ch.id}: ${ch.title}</strong> and rotate the painting 180° to uncover its hidden message.</p>
      <div class="painting-flip-scene">
        <div class="painting-flip-card" id="painting-flip-card">
          <div class="painting-face painting-front">
            <div class="chapter-grid-3x3" id="chapter-grid-3x3"></div>
          </div>
          <div class="painting-face painting-back">
            <div class="back-inscription">
              <span class="badge-gold">CHAPTER ${ch.id} REVEALED</span>
              <h4>${ch.hiddenBackCode || 'LOCKED'}</h4>
              <p>${ch.hiddenBackMessage}</p>
            </div>
          </div>
        </div>
      </div>
      <div class="mg-actions-row">
        <span class="mg-counter">Completed Pieces: <strong>${hasCount}</strong> / 9</span>
        ${hasCount >= 9 ? `<button class="btn-tlc btn-tlc-primary" id="btn-flip-painting">Rotate Painting 180°</button>` : `<span class="mg-hint-note">Assemble more Days in the Bedroom Desk to fill all 9 slots.</span>`}
      </div>
    `;

    const grid = container.querySelector('#chapter-grid-3x3');
    for (let i = 0; i < 9; i++) {
      const levelId = ch.levelRange[0] + i;
      const unlocked = assembledLevels.includes(levelId);
      const cell = document.createElement('div');
      cell.className = `chap-cell ${unlocked ? 'unlocked' : 'locked'}`;
      if (unlocked && ch.paintingImage) {
        const col = i % 3;
        const row = Math.floor(i / 3);
        cell.style.backgroundImage = `url('${ch.paintingImage}')`;
        cell.style.backgroundPosition = `${col * 50}% ${row * 50}%`;
        cell.style.backgroundSize = '300% 300%';
      } else {
        cell.innerHTML = `<span>Day ${levelId}</span>`;
      }
      grid.appendChild(cell);
    }

    const flipBtn = container.querySelector('#btn-flip-painting');
    if (flipBtn) {
      flipBtn.onclick = () => {
        AudioSystem.playSuspenseFlip();
        container.querySelector('#painting-flip-card').classList.add('flipped');
        if (onFlipReveal) onFlipReveal(ch);
      };
    }
  }
};
