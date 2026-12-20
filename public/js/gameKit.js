/**
 * gameKit.js
 * 30 genuinely distinct, zero-sentence, visual/tactile mini-game engines!
 * Levels 1–5 each use 6 completely different games.
 * Levels 6–9 mix earlier games with harder parameters & unique names.
 */

import { AudioSystem } from './audio.js';
import { VisualGames } from './visualMiniGames.js';

export const GameKit = {
  /* === LEVEL 1 Mechanics (delegated to VisualGames) === */
  photo_hunt: (d, c, ok, t) => VisualGames.renderPhotoHunt(d, c, ok, t),
  missing_number: (d, c, ok, t) => VisualGames.renderMissingNumber(d, c, ok, t),
  clock_sync: (d, c, ok, t) => VisualGames.renderClock(d, c, ok, t),
  misplaced_puzzle: (d, c, ok, t) => VisualGames.renderMisplacedPuzzle(d, c, ok, t),
  invisible_ink: (d, c, ok, t) => VisualGames.renderInvisibleInk(d, c, ok, t),
  symbol_dials: (d, c, ok, t) => VisualGames.renderSymbolDials(d, c, ok, t),

  /* === LEVEL 2 Mechanics === */
  mirror_angle(def, container, onComplete, onToast) {
    const angles = [...(def.angles || [90, 270, 180, 45])];
    container.innerHTML = `<div class="mg-dials-row" id="ma-row"></div><div class="mg-actions-row"><button class="btn-tlc btn-tlc-primary" id="ma-go">Align Mirrors</button></div>`;
    const row = container.querySelector('#ma-row');
    const draw = () => {
      row.innerHTML = '';
      angles.forEach((a, i) => {
        const b = document.createElement('button');
        b.className = 'mg-dial-slot';
        b.innerHTML = `<div class="mg-dial-symbol" style="transform:rotate(${a}deg);transition:0.16s;">⬆</div><span>#${i + 1} (${a}°)</span>`;
        b.onclick = () => { AudioSystem.playTick(); angles[i] = (angles[i] + 45) % 360; draw(); };
        row.appendChild(b);
      });
    };
    container.querySelector('#ma-go').onclick = () => {
      if (angles.every(a => a === 0)) { AudioSystem.playUnlockFanfare(); onToast('All mirrors aligned upright (0°)!'); setTimeout(() => onComplete(def), 400); }
      else { AudioSystem.playError(); onToast('Rotate every arrow straight UP (0°).'); }
    };
    draw();
  },

  memory_pairs(def, container, onComplete, onToast) {
    const icons = def.icons || ['💀', '🕯️', '🗝️', '🌙'];
    const deck = [...icons, ...icons].sort(() => Math.random() - 0.5);
    const matched = new Set();
    let open = [];
    let locked = false;
    container.innerHTML = `<div class="gk-mem-grid" id="mem-grid"></div>`;
    const grid = container.querySelector('#mem-grid');
    deck.forEach((sym, i) => {
      const b = document.createElement('button');
      b.className = 'gk-mem-card';
      b.textContent = '?';
      b.onclick = () => {
        if (locked || matched.has(i) || open.includes(i)) return;
        AudioSystem.playClick();
        b.textContent = sym; b.classList.add('flipped');
        open.push(i);
        if (open.length === 2) {
          const [a, bIdx] = open;
          if (deck[a] === deck[bIdx]) {
            AudioSystem.playSnap();
            matched.add(a); matched.add(bIdx);
            grid.children[a].classList.add('matched');
            grid.children[bIdx].classList.add('matched');
            open = [];
            if (matched.size === deck.length) { AudioSystem.playFragment(); onToast('All pairs matched!'); setTimeout(() => onComplete(def), 450); }
          } else {
            locked = true; AudioSystem.playError();
            setTimeout(() => {
              grid.children[a].textContent = '?'; grid.children[a].classList.remove('flipped');
              grid.children[bIdx].textContent = '?'; grid.children[bIdx].classList.remove('flipped');
              open = []; locked = false;
            }, 650);
          }
        }
      };
      grid.appendChild(b);
    });
  },

  combo_tumbler(def, container, onComplete, onToast) {
    const code = def.code || '343';
    const d = [0, 0, 0];
    container.innerHTML = `<div class="badge-gold" style="display:block;width:fit-content;margin:0 auto 12px;">Code: ${code.split('').join(' - ')}</div><div class="mg-dials-row" id="ct-row"></div><div class="mg-actions-row"><button class="btn-tlc btn-tlc-primary" id="ct-go">Open Lock</button></div>`;
    const row = container.querySelector('#ct-row');
    const draw = () => {
      row.innerHTML = '';
      d.forEach((v, i) => {
        const box = document.createElement('div');
        box.className = 'mg-dial-slot';
        box.innerHTML = `<button class="btn-tlc btn-tlc-sm" data-u="${i}">▲</button><div class="mg-dial-symbol">${v}</div><button class="btn-tlc btn-tlc-sm" data-d="${i}">▼</button>`;
        box.querySelector('[data-u]').onclick = () => { AudioSystem.playTick(); d[i] = (d[i] + 1) % 10; draw(); };
        box.querySelector('[data-d]').onclick = () => { AudioSystem.playTick(); d[i] = (d[i] + 9) % 10; draw(); };
        row.appendChild(box);
      });
    };
    container.querySelector('#ct-go').onclick = () => {
      if (d.join('') === code) { AudioSystem.playUnlockFanfare(); onToast('Tumbler unlocked!'); setTimeout(() => onComplete(def), 400); }
      else { AudioSystem.playError(); onToast(`Dial ${code.split('').join('-')}.`); }
    };
    draw();
  },

  color_wires(def, container, onComplete, onToast) {
    const colors = [['Red', '#d43030'], ['Gold', '#e5b94c'], ['Cyan', '#22b8cf']];
    const target = [2, 0, 1];
    let selLeft = null;
    const connected = new Set();
    container.innerHTML = `<div class="gk-wire-grid"><div id="wl"></div><div id="wr"></div></div>`;
    const wl = container.querySelector('#wl'), wr = container.querySelector('#wr');
    colors.forEach(([name, hex], i) => {
      const lb = document.createElement('button');
      lb.className = 'btn-tlc'; lb.style.borderLeft = `8px solid ${hex}`; lb.textContent = name;
      lb.onclick = () => { AudioSystem.playClick(); selLeft = i; [...wl.children].forEach(x => x.classList.remove('btn-tlc-primary')); lb.classList.add('btn-tlc-primary'); };
      wl.appendChild(lb);

      const ri = target[i];
      const [rName, rHex] = colors[ri];
      const rb = document.createElement('button');
      rb.className = 'btn-tlc'; rb.style.borderRight = `8px solid ${rHex}`; rb.textContent = `${rName} Socket`;
      rb.onclick = () => {
        if (selLeft === null) return;
        if (selLeft === ri) {
          AudioSystem.playSnap(); connected.add(ri); rb.disabled = true; rb.style.opacity = '0.5';
          wl.children[selLeft].disabled = true; wl.children[selLeft].style.opacity = '0.5';
          selLeft = null;
          if (connected.size === 3) { AudioSystem.playUnlockFanfare(); onToast('All wires connected!'); setTimeout(() => onComplete(def), 420); }
        } else { AudioSystem.playError(); onToast('Colors do not match!'); }
      };
      wr.appendChild(rb);
    });
  },

  grid_odd_one(def, container, onComplete, onToast) {
    const baseSym = def.baseSym || '🕯️';
    const oddSym = def.oddSym || '🔥';
    const oddIdx = Math.floor(Math.random() * 12);
    container.innerHTML = `<div class="gk-odd-grid" id="odd-grid"></div>`;
    const g = container.querySelector('#odd-grid');
    for (let i = 0; i < 12; i++) {
      const b = document.createElement('button');
      b.className = 'gk-odd-cell';
      b.textContent = i === oddIdx ? oddSym : baseSym;
      b.onclick = () => {
        if (i === oddIdx) { AudioSystem.playFragment(); onToast('Found the odd symbol!'); setTimeout(() => onComplete(def), 380); }
        else { AudioSystem.playError(); onToast('Look closer — find the ONE different tile.'); }
      };
      g.appendChild(b);
    }
  },

  simon_flash(def, container, onComplete, onToast) {
    const pattern = def.pattern || [0, 2, 1, 3];
    let input = [];
    container.innerHTML = `<div class="mg-actions-row"><button class="btn-tlc" id="sf-play">▶ Flash Pattern</button></div><div class="gk-simon-grid" id="sf-grid"></div><p class="mg-hint-note center" id="sf-out">Repeat: —</p>`;
    const g = container.querySelector('#sf-grid');
    const colors = ['#b91c1c', '#d97706', '#0e7490', '#6d28d9'];
    const btns = colors.map((col, i) => {
      const b = document.createElement('button');
      b.className = 'gk-simon-pad'; b.style.background = col; b.textContent = i + 1;
      b.onclick = () => {
        AudioSystem.playTick();
        b.classList.add('lit'); setTimeout(() => b.classList.remove('lit'), 200);
        input.push(i);
        container.querySelector('#sf-out').textContent = `Repeat: ${input.map(x => x + 1).join('-')}`;
        if (input[input.length - 1] !== pattern[input.length - 1]) {
          AudioSystem.playError(); onToast('Wrong pad — click Flash Pattern to watch again.'); input = [];
          container.querySelector('#sf-out').textContent = 'Repeat: —'; return;
        }
        if (input.length === pattern.length) { AudioSystem.playUnlockFanfare(); onToast('Sequence matched!'); setTimeout(() => onComplete(def), 420); }
      };
      g.appendChild(b); return b;
    });
    container.querySelector('#sf-play').onclick = () => {
      input = [];
      pattern.forEach((idx, step) => {
        setTimeout(() => {
          AudioSystem.playTick();
          btns[idx].classList.add('lit');
          setTimeout(() => btns[idx].classList.remove('lit'), 320);
        }, step * 520);
      });
    };
  },

  /* === LEVEL 3 Mechanics === */
  dark_maze(def, container, onComplete, onToast) {
    const grid = def.grid || [
      [0,1,0,0,0],
      [0,1,0,1,0],
      [0,0,0,1,0],
      [1,1,0,1,0],
      [0,0,0,0,2]
    ];
    let px = 0, py = 0;
    container.innerHTML = `<div class="mg-maze-grid" id="mz-g"></div><div class="mg-actions-row">${[['0,-1','▲'],['-1,0','◀'],['0,1','▼'],['1,0','▶']].map(([m,l]) => `<button class="btn-tlc btn-tlc-sm" data-m="${m}">${l}</button>`).join('')}</div>`;
    const gEl = container.querySelector('#mz-g');
    const draw = () => {
      gEl.innerHTML = '';
      for (let y = 0; y < 5; y++) for (let x = 0; x < 5; x++) {
        const c = document.createElement('div');
        c.className = `mg-maze-cell ${grid[y][x]===1?'wall':''} ${x===px&&y===py?'player':''} ${grid[y][x]===2?'exit':''}`;
        c.textContent = x===px&&y===py?'●':grid[y][x]===2?'E':x===0&&y===0?'S':'';
        gEl.appendChild(c);
      }
    };
    container.querySelectorAll('[data-m]').forEach(b => b.onclick = () => {
      const [dx, dy] = b.dataset.m.split(',').map(Number);
      const nx = px + dx, ny = py + dy;
      if (nx>=0&&nx<5&&ny>=0&&ny<5&&grid[ny][nx]!==1) {
        AudioSystem.playFootstep(); px = nx; py = ny; draw();
        if (grid[ny][nx] === 2) { AudioSystem.playFragment(); onToast('Maze cleared!'); setTimeout(() => onComplete(def), 380); }
      } else AudioSystem.playError();
    });
    draw();
  },

  pipe_align(def, container, onComplete, onToast) {
    const rot = [90, 0, 90, 90];
    container.innerHTML = `<div class="mg-dials-row" id="pa-r"></div><div class="mg-actions-row"><button class="btn-tlc btn-tlc-primary" id="pa-go">Flow Steam</button></div>`;
    const row = container.querySelector('#pa-r');
    const draw = () => {
      row.innerHTML = '';
      rot.forEach((r, i) => {
        const b = document.createElement('button'); b.className = 'mg-dial-slot';
        b.innerHTML = `<div class="mg-dial-symbol" style="transform:rotate(${r}deg);">━</div><span>Pipe ${i + 1}</span>`;
        b.onclick = () => { AudioSystem.playTick(); rot[i] = (rot[i] + 90) % 180; draw(); };
        row.appendChild(b);
      });
    };
    container.querySelector('#pa-go').onclick = () => {
      if (rot.every(r => r === 0)) { AudioSystem.playUnlockFanfare(); onToast('Pipes aligned!'); setTimeout(() => onComplete(def), 400); }
      else { AudioSystem.playError(); onToast('Rotate every pipe horizontal (━).'); }
    };
    draw();
  },

  weight_scale(def, container, onComplete, onToast) {
    const target = def.targetKg || 14;
    const weights = def.weights || [2, 3, 5, 6, 8];
    const picked = new Set();
    container.innerHTML = `<div class="badge-gold" style="display:block;width:fit-content;margin:0 auto 12px;">Target: ${target} kg &nbsp;|&nbsp; Now: <span id="ws-n">0</span> kg</div><div class="mg-actions-row" id="ws-r"></div>`;
    weights.forEach(w => {
      const b = document.createElement('button'); b.className = 'btn-tlc'; b.textContent = `${w} kg`;
      b.onclick = () => {
        AudioSystem.playClick();
        picked.has(w) ? picked.delete(w) : picked.add(w);
        b.classList.toggle('btn-tlc-primary', picked.has(w));
        const s = [...picked].reduce((a, x) => a + x, 0);
        container.querySelector('#ws-n').textContent = s;
        if (s === target) { AudioSystem.playUnlockFanfare(); onToast(`Balanced at ${target} kg!`); setTimeout(() => onComplete(def), 400); }
      };
      container.querySelector('#ws-r').appendChild(b);
    });
  },

  switch_panel(def, container, onComplete, onToast) {
    const target = def.target || [true, false, true, true];
    const sw = [false, true, false, false];
    container.innerHTML = `<div class="badge-gold" style="display:block;width:fit-content;margin:0 auto 12px;">${target.map(x => x ? 'ON' : 'OFF').join(' · ')}</div><div class="mg-dials-row" id="sp-r"></div><div class="mg-actions-row"><button class="btn-tlc btn-tlc-primary" id="sp-go">Engage</button></div>`;
    const row = container.querySelector('#sp-r');
    const draw = () => {
      row.innerHTML = '';
      sw.forEach((on, i) => {
        const b = document.createElement('button'); b.className = `btn-tlc ${on ? 'btn-tlc-primary' : ''}`;
        b.innerHTML = `SW ${i + 1}<br/><strong>${on ? 'ON' : 'OFF'}</strong>`;
        b.onclick = () => { AudioSystem.playTick(); sw[i] = !sw[i]; draw(); };
        row.appendChild(b);
      });
    };
    container.querySelector('#sp-go').onclick = () => {
      if (sw.every((v, i) => v === target[i])) { AudioSystem.playUnlockFanfare(); onToast('Switches locked!'); setTimeout(() => onComplete(def), 400); }
      else { AudioSystem.playError(); onToast(`Set: ${target.map(x => x ? 'ON' : 'OFF').join(' · ')}`); }
    };
    draw();
  },

  sound_sonar(def, container, onComplete, onToast) {
    const target = def.targetIdx ?? 2;
    let pick = null;
    container.innerHTML = `<div class="mg-shelves-row" style="grid-template-columns:repeat(4,1fr);" id="sn-r"></div><div class="mg-actions-row"><button class="btn-tlc btn-tlc-primary" id="sn-go" disabled>Open Source</button></div>`;
    const row = container.querySelector('#sn-r'), go = container.querySelector('#sn-go');
    ['Pipe A', 'Pipe B', 'Pipe C', 'Pipe D'].forEach((n, i) => {
      const c = document.createElement('div'); c.className = 'mg-shelf-card';
      c.innerHTML = `<div class="shelf-icon">🔊</div><strong>${n}</strong><div class="echo-bar"><span class="echo-fill"></span></div><button class="btn-tlc btn-tlc-sm">Ping</button>`;
      c.querySelector('button').onclick = () => {
        const d = Math.abs(i - target);
        AudioSystem.playShelfKnock((i - 1.5) * 0.5, Math.max(0.12, 0.55 - d * 0.16));
        c.querySelector('.echo-fill').style.width = `${Math.max(18, 100 - d * 28)}%`;
        pick = i; [...row.children].forEach(x => x.classList.remove('selected')); c.classList.add('selected'); go.disabled = false;
      };
      row.appendChild(c);
    });
    go.onclick = () => {
      if (pick === target) { AudioSystem.playFragment(); onToast('Active source located!'); setTimeout(() => onComplete(def), 400); }
      else { AudioSystem.playError(); onToast('Pick the strongest echo bar!'); }
    };
  },

  valve_pressure(def, container, onComplete, onToast) {
    const target = def.targetPsi || 65;
    container.innerHTML = `<div class="mg-cipher-card" id="vp-v">30 PSI</div><div class="mg-actions-row"><input type="range" id="vp-s" min="10" max="100" value="30" style="width:280px;"/><button class="btn-tlc btn-tlc-primary" id="vp-g">Lock (${target})</button></div>`;
    const s = container.querySelector('#vp-s');
    s.oninput = () => container.querySelector('#vp-v').textContent = `${s.value} PSI`;
    container.querySelector('#vp-g').onclick = () => {
      if (Number(s.value) === target) { AudioSystem.playUnlockFanfare(); onToast(`Locked at ${target} PSI!`); setTimeout(() => onComplete(def), 400); }
      else { AudioSystem.playError(); onToast(`Dial gauge to EXACTLY ${target} PSI.`); }
    };
  },

  /* === LEVEL 4 Mechanics === */
  path_trace(def, container, onComplete, onToast) {
    let next = 1;
    const nums = [5, 2, 6, 1, 4, 3];
    container.innerHTML = `<div class="gk-mem-grid" style="grid-template-columns:repeat(3,1fr);" id="pt-g"></div>`;
    nums.forEach(n => {
      const b = document.createElement('button'); b.className = 'mg-tile-2x2'; b.innerHTML = `<strong>${n}</strong>`;
      b.onclick = () => {
        if (n === next) { AudioSystem.playSnap(); b.classList.add('selected'); b.disabled = true; next++; if (next > 6) { AudioSystem.playFragment(); onToast('Path completed!'); setTimeout(() => onComplete(def), 400); } }
        else { AudioSystem.playError(); onToast(`Tap tile #${next}!`); }
      };
      container.querySelector('#pt-g').appendChild(b);
    });
  },

  tally_cipher(def, container, onComplete, onToast) {
    const groups = def.groups || ['|||', '|', '||||'];
    const ans = groups.map(g => g.length).join('');
    container.innerHTML = `<div class="mg-cipher-card">${groups.join('  ·  ')}</div><div class="mg-actions-row"><input class="tlc-input" id="tc-i" placeholder="Digits..." style="min-width:190px;"/><button class="btn-tlc btn-tlc-primary" id="tc-g">Unlock</button></div>`;
    container.querySelector('#tc-g').onclick = () => {
      if (container.querySelector('#tc-i').value.replace(/\D/g, '') === ans) { AudioSystem.playFragment(); onToast(`Unlocked (${ans})!`); setTimeout(() => onComplete(def), 400); }
      else { AudioSystem.playError(); onToast('Count each group of scratch marks!'); }
    };
  },

  binary_lamps(def, container, onComplete, onToast) {
    const target = def.targetSum || 11;
    const vals = [8, 4, 2, 1];
    const on = [false, false, false, false];
    container.innerHTML = `<div class="badge-gold" style="display:block;width:fit-content;margin:0 auto 12px;">Target: ${target} &nbsp;|&nbsp; Sum: <span id="bl-s">0</span></div><div class="mg-dials-row" id="bl-r"></div>`;
    const row = container.querySelector('#bl-r');
    const draw = () => {
      row.innerHTML = '';
      const sum = vals.reduce((a, v, i) => a + (on[i] ? v : 0), 0);
      container.querySelector('#bl-s').textContent = sum;
      vals.forEach((v, i) => {
        const b = document.createElement('button'); b.className = `btn-tlc ${on[i] ? 'btn-tlc-primary' : ''}`;
        b.innerHTML = `${on[i] ? '💡' : '○'}<br/><strong>${v}</strong>`;
        b.onclick = () => { AudioSystem.playTick(); on[i] = !on[i]; draw(); if (vals.reduce((a, x, j) => a + (on[j] ? x : 0), 0) === target) { AudioSystem.playUnlockFanfare(); onToast(`Binary sum = ${target}!`); setTimeout(() => onComplete(def), 420); } };
        row.appendChild(b);
      });
    };
    draw();
  },

  ring_wheel(def, container, onComplete, onToast) {
    const rings = [2, 1, 3];
    const syms = ['✦', '☽', '✝', '☉'];
    container.innerHTML = `<div class="mg-dials-row" id="rw-r"></div><div class="mg-actions-row"><button class="btn-tlc btn-tlc-primary" id="rw-g">Align to ✦</button></div>`;
    const row = container.querySelector('#rw-r');
    const draw = () => {
      row.innerHTML = '';
      ['Outer', 'Middle', 'Inner'].forEach((lbl, i) => {
        const b = document.createElement('button'); b.className = 'mg-dial-slot';
        b.innerHTML = `<strong>${lbl}</strong><div class="mg-dial-symbol">${syms[rings[i]]}</div>`;
        b.onclick = () => { AudioSystem.playTick(); rings[i] = (rings[i] + 1) % 4; draw(); };
        row.appendChild(b);
      });
    };
    container.querySelector('#rw-g').onclick = () => {
      if (rings.every(r => r === 0)) { AudioSystem.playUnlockFanfare(); onToast('Rings aligned!'); setTimeout(() => onComplete(def), 400); }
      else { AudioSystem.playError(); onToast('Set all 3 rings to ✦.'); }
    };
    draw();
  },

  compass_walk(def, container, onComplete, onToast) {
    const want = def.path || ['N', 'E', 'E', 'S'];
    let got = [];
    const arrows = { N: '↑', E: '→', S: '↓', W: '←' };
    container.innerHTML = `<div class="badge-gold" style="display:block;width:fit-content;margin:0 auto 12px;">${want.map(d => arrows[d]).join('  ')}</div><div class="mg-actions-row">${['N','E','S','W'].map(d => `<button class="btn-tlc" data-d="${d}">${arrows[d]} ${d}</button>`).join('')}</div><p class="mg-hint-note center" id="cw-o">—</p>`;
    container.querySelectorAll('[data-d]').forEach(b => b.onclick = () => {
      AudioSystem.playFootstep(); got.push(b.dataset.d); container.querySelector('#cw-o').textContent = got.map(d => arrows[d]).join(' ');
      if (got.length === want.length) {
        if (got.join('') === want.join('')) { AudioSystem.playFragment(); onToast('Path unlocked!'); setTimeout(() => onComplete(def), 380); }
        else { AudioSystem.playError(); onToast('Follow the exact arrows!'); got = []; container.querySelector('#cw-o').textContent = '—'; }
      }
    });
  },

  reaction_stop(def, container, onComplete, onToast) {
    let pos = 0, dir = 1, active = true;
    container.innerHTML = `<div class="gk-track"><div class="gk-zone"></div><div class="gk-marker" id="rs-m"></div></div><div class="mg-actions-row"><button class="btn-tlc btn-tlc-primary" id="rs-go">STOP!</button></div>`;
    const m = container.querySelector('#rs-m');
    const timer = setInterval(() => {
      if (!active) return;
      pos += dir * 2.4;
      if (pos >= 96) dir = -1;
      if (pos <= 0) dir = 1;
      m.style.left = `${pos}%`;
    }, 20);
    container.querySelector('#rs-go').onclick = () => {
      if (!active) return;
      if (pos >= 40 && pos <= 60) {
        active = false; clearInterval(timer);
        AudioSystem.playUnlockFanfare(); onToast('Bullseye lock!'); setTimeout(() => onComplete(def), 420);
      } else { AudioSystem.playError(); onToast('Stop inside the green center zone!'); }
    };
  },

  /* === LEVEL 5 Mechanics === */
  beaker_balance(def, container, onComplete, onToast) {
    const t = def.targetMl || 50;
    container.innerHTML = `<div class="mg-actions-row"><label>A: <strong id="ba">20</strong> mL <input type="range" id="sa" min="0" max="100" value="20"/></label><label>B: <strong id="bb">80</strong> mL <input type="range" id="sb" min="0" max="100" value="80"/></label></div><div class="mg-actions-row"><button class="btn-tlc btn-tlc-primary" id="bb-g">Lock (${t} mL)</button></div>`;
    const sa = container.querySelector('#sa'), sb = container.querySelector('#sb');
    sa.oninput = () => container.querySelector('#ba').textContent = sa.value;
    sb.oninput = () => container.querySelector('#bb').textContent = sb.value;
    container.querySelector('#bb-g').onclick = () => {
      if (Number(sa.value) === t && Number(sb.value) === t) { AudioSystem.playUnlockFanfare(); onToast(`Balanced at ${t} mL!`); setTimeout(() => onComplete(def), 400); }
      else { AudioSystem.playError(); onToast(`Set BOTH beakers to ${t} mL.`); }
    };
  },

  circuit_relay(def, container, onComplete, onToast) {
    const r = [false, false, false, false];
    container.innerHTML = `<div class="badge-gold" style="display:block;width:fit-content;margin:0 auto 12px;">Close R1 · R3 · R4 &nbsp;|&nbsp; Open R2</div><div class="mg-dials-row" id="cr-r"></div><div class="mg-actions-row"><button class="btn-tlc btn-tlc-primary" id="cr-g">Power</button></div>`;
    const row = container.querySelector('#cr-r');
    const draw = () => {
      row.innerHTML = '';
      r.forEach((on, i) => {
        const b = document.createElement('button'); b.className = `btn-tlc ${on ? 'btn-tlc-primary' : ''}`;
        b.innerHTML = `R${i + 1}<br/><strong>${on ? 'CLOSED' : 'OPEN'}</strong>`;
        b.onclick = () => { AudioSystem.playTick(); r[i] = !r[i]; draw(); };
        row.appendChild(b);
      });
    };
    container.querySelector('#cr-g').onclick = () => {
      if (r[0] && !r[1] && r[2] && r[3]) { AudioSystem.playUnlockFanfare(); onToast('Circuit energized!'); setTimeout(() => onComplete(def), 400); }
      else { AudioSystem.playError(); onToast('Close R1, R3, R4 — keep R2 OPEN!'); }
    };
    draw();
  },

  chem_order(def, container, onComplete, onToast) {
    const want = def.formula || ['H2O', 'Ag', 'Fe', 'Cu'];
    let picked = [];
    container.innerHTML = `<div class="badge-gold" style="display:block;width:fit-content;margin:0 auto 12px;">${want.join(' → ')}</div><div class="mg-actions-row" id="co-r"></div>`;
    [...want].sort().forEach(s => {
      const b = document.createElement('button'); b.className = 'btn-tlc'; b.textContent = s;
      b.onclick = () => {
        if (picked.includes(s)) return;
        AudioSystem.playClick(); picked.push(s); b.classList.add('btn-tlc-primary');
        if (picked.length === want.length) {
          if (picked.every((x, i) => x === want[i])) { AudioSystem.playFragment(); onToast('Formula mixed!'); setTimeout(() => onComplete(def), 400); }
          else { AudioSystem.playError(); onToast(`Order: ${want.join(' → ')}`); picked = []; container.querySelectorAll('#co-r button').forEach(x => x.classList.remove('btn-tlc-primary')); }
        }
      };
      container.querySelector('#co-r').appendChild(b);
    });
  },

  roman_code(def, container, onComplete, onToast) {
    const romans = def.romans || ['IV', 'IX', 'II'];
    const map = { I:1, II:2, III:3, IV:4, V:5, VI:6, VII:7, VIII:8, IX:9 };
    const ans = romans.map(r => map[r]).join('');
    container.innerHTML = `<div class="mg-cipher-card">${romans.join('  ·  ')}</div><div class="mg-actions-row"><input class="tlc-input" id="rc-i" placeholder="Digits..." style="min-width:190px;"/><button class="btn-tlc btn-tlc-primary" id="rc-g">Submit</button></div>`;
    container.querySelector('#rc-g').onclick = () => {
      if (container.querySelector('#rc-i').value.replace(/\D/g, '') === ans) { AudioSystem.playFragment(); onToast(`Decoded: ${ans}!`); setTimeout(() => onComplete(def), 400); }
      else { AudioSystem.playError(); onToast('Convert each Roman numeral into its digit.'); }
    };
  },

  grid_lights_out(def, container, onComplete, onToast) {
    const lit = [true, false, true, false];
    container.innerHTML = `<div class="badge-gold" style="display:block;width:fit-content;margin:0 auto 12px;">Turn ALL 4 Lamps ON</div><div class="mg-grid-2x2" id="lo-g"></div>`;
    const g = container.querySelector('#lo-g');
    const draw = () => {
      g.innerHTML = '';
      lit.forEach((on, i) => {
        const b = document.createElement('button'); b.className = `mg-tile-2x2 ${on ? 'selected' : ''}`;
        b.innerHTML = `<strong>${on ? '💡' : '○'}</strong><span>Lamp ${i + 1}</span>`;
        b.onclick = () => {
          AudioSystem.playTick();
          lit[i] = !lit[i];
          draw();
          if (lit.every(Boolean)) { AudioSystem.playUnlockFanfare(); onToast('All 4 lamps lit!'); setTimeout(() => onComplete(def), 400); }
        };
        g.appendChild(b);
      });
    };
    draw();
  },

  radar_align(def, container, onComplete, onToast) {
    const tf = def.freq || 70, ta = def.amp || 40;
    container.innerHTML = `<div class="badge-gold" style="display:block;width:fit-content;margin:0 auto 12px;">Target: ${tf} Hz · ${ta}%</div><div class="mg-actions-row"><label>Freq: <strong id="rf-v">20</strong> Hz <input type="range" id="rf" min="10" max="100" value="20"/></label><label>Amp: <strong id="ra-v">80</strong>% <input type="range" id="ra" min="10" max="100" value="80"/></label></div><div class="mg-actions-row"><button class="btn-tlc btn-tlc-primary" id="rad-g">Sync Signal</button></div>`;
    const rf = container.querySelector('#rf'), ra = container.querySelector('#ra');
    rf.oninput = () => container.querySelector('#rf-v').textContent = rf.value;
    ra.oninput = () => container.querySelector('#ra-v').textContent = ra.value;
    container.querySelector('#rad-g').onclick = () => {
      if (Number(rf.value) === tf && Number(ra.value) === ta) { AudioSystem.playUnlockFanfare(); onToast('Signal synced!'); setTimeout(() => onComplete(def), 400); }
      else { AudioSystem.playError(); onToast(`Match ${tf} Hz and ${ta}%.`); }
    };
  }
};
