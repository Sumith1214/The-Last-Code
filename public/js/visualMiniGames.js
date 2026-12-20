/**
 * visualMiniGames.js
 * Clean, zero-sentence, visual/tactile mini-game engines shared across all 9 Days:
 *  1) Hidden Object Photo Hunt
 *  2) Missing Number Pattern
 *  3) Analog Clock Sync
 *  4) Misplaced Picture Tile Swap (real painting crop!)
 *  5) Invisible Ink Candle Reveal
 *  6) Occult Brass Symbol Dial Lock
 */

import { AudioSystem } from './audio.js';

export const VisualGames = {
  /* 1. Missing Number Grid / Sequence */
  renderMissingNumber(def, container, onComplete, onToast) {
    const seqHtml = def.sequence.map(n =>
      n === null ? `<span class="num-slot missing">?</span>` : `<span class="num-slot">${n}</span>`
    ).join('');

    container.innerHTML = `
      <div class="num-seq-row">${seqHtml}</div>
      <div class="mg-actions-row">
        <input type="number" id="mn-input" class="tlc-input" placeholder="Missing number..." style="min-width:210px;" />
        <button class="btn-tlc btn-tlc-primary" id="mn-check">Confirm</button>
      </div>
    `;

    const submit = () => {
      const got = Number(container.querySelector('#mn-input').value.trim());
      if (got === def.missingAnswer) {
        AudioSystem.playFragment();
        onToast(`Correct! Missing number: ${def.missingAnswer}`);
        setTimeout(() => onComplete(def), 420);
      } else {
        AudioSystem.playError();
        onToast('Check the number pattern between each box and try again!');
      }
    };
    container.querySelector('#mn-check').onclick = submit;
    container.querySelector('#mn-input').addEventListener('keydown', (e) => { if (e.key === 'Enter') submit(); });
  },

  /* 2. Analog Clock Sync (unique hour:minute per Day!) */
  renderClock(def, container, onComplete, onToast) {
    let hour = 12;
    let minute = 0;
    const targetText = `${String(def.targetHour).padStart(2, '0')}:${String(def.targetMinute).padStart(2, '0')}`;

    container.innerHTML = `
      <div class="mg-clock-wrap">
        <svg id="mg-clock-svg" viewBox="0 0 240 240" class="mg-clock-svg">
          <defs>
            <radialGradient id="clkFace" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stop-color="#2c241b"/>
              <stop offset="100%" stop-color="#110c0a"/>
            </radialGradient>
          </defs>
          <circle cx="120" cy="120" r="108" fill="url(#clkFace)" stroke="#c79a4b" stroke-width="6"/>
          <circle cx="120" cy="120" r="98" fill="none" stroke="#6e4d23" stroke-width="2" stroke-dasharray="4 4"/>
          ${[12,1,2,3,4,5,6,7,8,9,10,11].map((n, i) => {
            const a = (i * 30 - 90) * Math.PI / 180;
            return `<text x="${120 + Math.cos(a) * 80}" y="${120 + Math.sin(a) * 80 + 5}" text-anchor="middle" fill="#f0cf85" font-family="Georgia,serif" font-size="16" font-weight="bold">${n}</text>`;
          }).join('')}
          <line id="clk-hour" x1="120" y1="120" x2="120" y2="66" stroke="#f0cf85" stroke-width="6" stroke-linecap="round"/>
          <line id="clk-min" x1="120" y1="120" x2="120" y2="42" stroke="#d9534f" stroke-width="3.5" stroke-linecap="round"/>
          <circle cx="120" cy="120" r="6" fill="#f0cf85"/>
        </svg>

        <div class="mg-clock-controls">
          <div class="mg-clock-readout" id="clk-readout">12:00</div>
          <div class="mg-clock-row">
            <span>Hour:</span>
            <button class="btn-tlc btn-tlc-sm" id="clk-h-minus">−</button>
            <button class="btn-tlc btn-tlc-sm" id="clk-h-plus">+</button>
          </div>
          <div class="mg-clock-row">
            <span>Minute:</span>
            <button class="btn-tlc btn-tlc-sm" id="clk-m-m5">−5</button>
            <button class="btn-tlc btn-tlc-sm" id="clk-m-minus">−1</button>
            <button class="btn-tlc btn-tlc-sm" id="clk-m-plus">+1</button>
            <button class="btn-tlc btn-tlc-sm" id="clk-m-p5">+5</button>
          </div>
          <div class="badge-gold" style="margin-top:4px;">Target: ${targetText}</div>
          <button class="btn-tlc btn-tlc-primary" id="clk-lock-btn">Lock Clock Hands</button>
        </div>
      </div>
    `;

    function updateClock() {
      const hAngle = ((hour % 12) + minute / 60) * 30;
      const mAngle = minute * 6;
      container.querySelector('#clk-hour').setAttribute('transform', `rotate(${hAngle} 120 120)`);
      container.querySelector('#clk-min').setAttribute('transform', `rotate(${mAngle} 120 120)`);
      container.querySelector('#clk-readout').textContent = `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
    }

    container.querySelector('#clk-h-minus').onclick = () => { AudioSystem.playTick(); hour = hour === 1 ? 12 : hour - 1; updateClock(); };
    container.querySelector('#clk-h-plus').onclick = () => { AudioSystem.playTick(); hour = hour === 12 ? 1 : hour + 1; updateClock(); };
    container.querySelector('#clk-m-minus').onclick = () => { AudioSystem.playTick(); minute = (minute + 59) % 60; updateClock(); };
    container.querySelector('#clk-m-plus').onclick = () => { AudioSystem.playTick(); minute = (minute + 1) % 60; updateClock(); };
    container.querySelector('#clk-m-m5').onclick = () => { AudioSystem.playTick(); minute = (minute + 55) % 60; updateClock(); };
    container.querySelector('#clk-m-p5').onclick = () => { AudioSystem.playTick(); minute = (minute + 5) % 60; updateClock(); };
    container.querySelector('#clk-lock-btn').onclick = () => {
      if (hour === def.targetHour && minute === def.targetMinute) {
        AudioSystem.playUnlockFanfare();
        onToast(`Clock locked at ${targetText}!`);
        setTimeout(() => onComplete(def), 450);
      } else {
        AudioSystem.playError();
        onToast(`Set hands to ${targetText}!`);
      }
    };
    updateClock();
  },

  /* 3. Misplaced Visual Tile Puzzle (real cropped image tiles!) */
  renderMisplacedPuzzle(def, container, onComplete, onToast) {
    const imgSrc = def.imageSrc || 'assets/objects/puzzle-piece-1.jpg';
    const count = 4; // Crisp 2×2 misplaced painting puzzle
    let order = [...(def.startOrder || [2, 0, 3, 1])];
    let selected = null;

    container.innerHTML = `
      <div class="misplaced-grid" id="mp-grid"></div>
      <div class="mg-actions-row">
        <button class="btn-tlc btn-tlc-primary" id="mp-verify">Verify Picture</button>
      </div>
    `;
    const grid = container.querySelector('#mp-grid');

    const draw = () => {
      grid.innerHTML = '';
      order.forEach((tileIdx, slotIdx) => {
        const col = tileIdx % 2;
        const row = Math.floor(tileIdx / 2);
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `misplaced-tile ${selected === slotIdx ? 'selected' : ''}`;
        btn.style.backgroundImage = `url('${imgSrc}')`;
        btn.style.backgroundSize = '200% 200%';
        btn.style.backgroundPosition = `${col * 100}% ${row * 100}%`;
        btn.innerHTML = `<span class="mp-badge">${tileIdx + 1}</span>`;
        btn.onclick = () => {
          AudioSystem.playClick();
          if (selected === null) {
            selected = slotIdx;
          } else if (selected === slotIdx) {
            selected = null;
          } else {
            [order[selected], order[slotIdx]] = [order[slotIdx], order[selected]];
            selected = null;
            AudioSystem.playSnap();
          }
          draw();
        };
        grid.appendChild(btn);
      });
    };

    container.querySelector('#mp-verify').onclick = () => {
      if (order.every((v, i) => v === i)) {
        AudioSystem.playFragment();
        onToast('Misplaced puzzle restored!');
        setTimeout(() => onComplete(def), 420);
      } else {
        AudioSystem.playError();
        onToast('Swap two tiles until the painting aligns cleanly (1-2 on top, 3-4 on bottom).');
      }
    };
    draw();
  },

  /* 4. Invisible Ink Candle Reveal */
  renderInvisibleInk(def, container, onComplete, onToast) {
    const code = def.secretCode || 'B4W';
    container.innerHTML = `
      <div class="mg-ink-wrap"><canvas id="mg-ink-canvas" width="520" height="200"></canvas></div>
      <div class="mg-actions-row">
        <input type="text" id="mg-ink-input" maxlength="6" placeholder="Code (e.g. ${code.slice(0,1)}..)" class="tlc-input" style="min-width:210px;" />
        <button class="btn-tlc btn-tlc-primary" id="mg-ink-submit">Verify Code</button>
      </div>
    `;
    const canvas = container.querySelector('#mg-ink-canvas');
    const ctx = canvas.getContext('2d');
    const bg = document.createElement('canvas');
    bg.width = canvas.width; bg.height = canvas.height;
    const bctx = bg.getContext('2d');
    bctx.fillStyle = '#2a2016'; bctx.fillRect(0, 0, bg.width, bg.height);
    bctx.strokeStyle = '#6c4d2d'; bctx.lineWidth = 6; bctx.strokeRect(8, 8, bg.width - 16, bg.height - 16);
    bctx.fillStyle = '#ff6b5a'; bctx.font = 'bold 62px Georgia, serif'; bctx.textAlign = 'center';
    bctx.fillText(code.split('').join(' '), bg.width / 2, 122);

    const mask = document.createElement('canvas');
    mask.width = canvas.width; mask.height = canvas.height;
    const mctx = mask.getContext('2d');
    mctx.fillStyle = '#070609'; mctx.fillRect(0, 0, mask.width, mask.height);
    mctx.fillStyle = 'rgba(220,185,120,0.4)'; mctx.font = '16px Inter, sans-serif'; mctx.textAlign = 'center';
    mctx.fillText('Drag candle here to reveal hidden code...', mask.width / 2, mask.height / 2);

    const repaint = () => { ctx.drawImage(bg, 0, 0); ctx.drawImage(mask, 0, 0); };
    repaint();
    let drawing = false;
    const scratch = (cx, cy) => {
      const r = canvas.getBoundingClientRect();
      const x = ((cx - r.left) / r.width) * canvas.width;
      const y = ((cy - r.top) / r.height) * canvas.height;
      mctx.globalCompositeOperation = 'destination-out';
      const g = mctx.createRadialGradient(x, y, 8, x, y, 46);
      g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)');
      mctx.fillStyle = g; mctx.beginPath(); mctx.arc(x, y, 46, 0, Math.PI * 2); mctx.fill();
      mctx.globalCompositeOperation = 'source-over';
      repaint();
    };
    canvas.addEventListener('pointerdown', (e) => { drawing = true; scratch(e.clientX, e.clientY); });
    canvas.addEventListener('pointermove', (e) => { if (drawing || e.buttons === 1) scratch(e.clientX, e.clientY); });
    window.addEventListener('pointerup', () => { drawing = false; });

    container.querySelector('#mg-ink-submit').onclick = () => {
      const val = container.querySelector('#mg-ink-input').value.trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
      if (val === code) { AudioSystem.playFragment(); onToast(`Code revealed: ${code}!`); setTimeout(() => onComplete(def), 420); }
      else { AudioSystem.playError(); onToast('Scratch the center with your candle to read the hidden code.'); }
    };
  },

  /* 5. Brass Symbol Dial Lock */
  renderSymbolDials(def, container, onComplete, onToast) {
    const syms = def.symbols || ['🌙', '🗝️', '🕯️', '👁️', '💀', '⏳'];
    const want = def.targetSequence;
    const indices = [3, 1, 5, 2];
    container.innerHTML = `
      <div class="badge-gold" style="display:block;width:fit-content;margin:0 auto 12px;">Match: ${want.join('  ·  ')}</div>
      <div class="mg-dials-row" id="vd-row"></div>
      <div class="mg-actions-row"><button class="btn-tlc btn-tlc-primary" id="vd-go">Unlock Mechanism</button></div>
    `;
    const row = container.querySelector('#vd-row');
    const draw = () => {
      row.innerHTML = '';
      indices.forEach((si, slot) => {
        const box = document.createElement('div');
        box.className = 'mg-dial-slot';
        box.innerHTML = `<button class="btn-tlc btn-tlc-sm" data-u="${slot}">▲</button><div class="mg-dial-symbol">${syms[si]}</div><button class="btn-tlc btn-tlc-sm" data-d="${slot}">▼</button>`;
        box.querySelector('[data-u]').onclick = () => { AudioSystem.playTick(); indices[slot] = (indices[slot] + 1) % syms.length; draw(); };
        box.querySelector('[data-d]').onclick = () => { AudioSystem.playTick(); indices[slot] = (indices[slot] - 1 + syms.length) % syms.length; draw(); };
        row.appendChild(box);
      });
    };
    container.querySelector('#vd-go').onclick = () => {
      const picked = indices.map(i => syms[i]);
      if (picked.every((s, i) => s === want[i])) { AudioSystem.playUnlockFanfare(); onToast('Lock opened!'); setTimeout(() => onComplete(def), 420); }
      else { AudioSystem.playError(); onToast(`Align dials to: ${want.join(' · ')}`); }
    };
    draw();
  },

  /* 6. Hidden Object Photo Hunt */
  renderPhotoHunt(def, container, onComplete, onToast) {
    const found = new Set();
    const imgSrc = def.imageSrc || 'assets/objects/mg1-librarian-photo.jpg';
    container.innerHTML = `
      <div class="mg-photo-layout">
        <div class="mg-photo-stage" id="mg-photo-stage">
          <img src="${imgSrc}" alt="Investigation Photo" draggable="false" />
          <div class="mg-photo-markers" id="mg-photo-markers"></div>
        </div>
        <div class="mg-photo-sidebar">
          <div class="mg-counter">Found: <strong id="mg-photo-count">0</strong> / ${def.targets.length}</div>
          <ul class="mg-obj-list" id="mg-photo-list">
            ${def.targets.map(t => `<li data-tid="${t.id}"><span>○</span> ${t.label}</li>`).join('')}
          </ul>
        </div>
      </div>
    `;
    const stage = container.querySelector('#mg-photo-stage');
    const markers = container.querySelector('#mg-photo-markers');
    const list = container.querySelector('#mg-photo-list');
    const countEl = container.querySelector('#mg-photo-count');

    stage.addEventListener('click', (e) => {
      const rect = stage.getBoundingClientRect();
      const cx = ((e.clientX - rect.left) / rect.width) * 100;
      const cy = ((e.clientY - rect.top) / rect.height) * 100;
      let hit = null;
      for (const t of def.targets) {
        if (!found.has(t.id) && Math.hypot(cx - t.x, cy - t.y) <= t.r) { hit = t; break; }
      }
      if (hit) {
        found.add(hit.id); AudioSystem.playSnap();
        const ring = document.createElement('div');
        ring.className = 'mg-found-ring'; ring.style.left = `${hit.x}%`; ring.style.top = `${hit.y}%`;
        markers.appendChild(ring);
        const li = list.querySelector(`[data-tid="${hit.id}"]`);
        if (li) { li.classList.add('found'); li.querySelector('span').textContent = '✓'; }
        countEl.textContent = found.size;
        onToast(`Spotted: ${hit.label}!`);
        if (found.size === def.targets.length) setTimeout(() => onComplete(def), 480);
      } else {
        AudioSystem.playError();
        const miss = document.createElement('div');
        miss.className = 'mg-miss-x'; miss.style.left = `${cx}%`; miss.style.top = `${cy}%`; miss.textContent = '✕';
        markers.appendChild(miss); setTimeout(() => miss.remove(), 500);
      }
    });
  }
};
