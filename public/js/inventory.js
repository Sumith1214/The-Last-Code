/**
 * inventory.js
 * Renders the gothic tabbed Inventory (Fragments, Puzzle Pieces, Items, Clues)
 * and the player's Story Journal.
 */

import { ALL_MINIGAMES_BY_DAY } from './minigames.js';

export const InventoryUI = {
  render(state, tab, contentEl, previewEl) {
    contentEl.innerHTML = '';
    previewEl.innerHTML = '<p class="mg-hint-note">Select an entry to inspect it.</p>';

    if (tab === 'fragments') {
      const allMgs = Object.values(ALL_MINIGAMES_BY_DAY).flat().filter(Boolean);
      const frags = Object.values(state.collectedFragments).flat();
      if (frags.length === 0) {
        contentEl.innerHTML = '<p class="mg-empty">No fragments recovered yet. Explore Days 1–9 on the Ground Floor.</p>';
        return;
      }
      frags.forEach((fid) => {
        const mg = allMgs.find(m => m.id === fid);
        const card = document.createElement('button');
        card.type = 'button';
        card.className = 'inv-slot-card';
        card.innerHTML = `<span class="inv-emoji">🧩</span><strong>${mg ? mg.fragmentName : fid}</strong>`;
        card.onclick = () => {
          previewEl.innerHTML = `
            <img src="assets/objects/puzzle-piece-1.jpg" class="preview-thumb" alt="Fragment preview"/>
            <h4>${mg ? mg.fragmentName : fid}</h4>
            <p>A torn fragment of Day ${mg ? mg.levelId : '?'}’s cursed painting. Assemble all 6 at the 1st Floor Bedroom Desk.</p>
          `;
        };
        contentEl.appendChild(card);
      });
      return;
    }

    if (tab === 'pieces') {
      if (state.assembledPuzzlePieces.length === 0) {
        contentEl.innerHTML = '<p class="mg-empty">No large puzzle pieces assembled yet.</p>';
        return;
      }
      state.assembledPuzzlePieces.forEach(lvl => {
        const card = document.createElement('button');
        card.type = 'button';
        card.className = 'inv-slot-card';
        card.innerHTML = `<span class="inv-emoji">🖼️</span><strong>Day ${lvl} Master Piece</strong>`;
        card.onclick = () => {
          previewEl.innerHTML = `
            <img src="assets/objects/puzzle-piece-1.jpg" class="preview-thumb" alt="Assembled piece"/>
            <h4>Day ${lvl} Large Puzzle Piece</h4>
            <p>Assembled at the 1st Floor Bedroom Desk. Belongs inside the Chapter 1 3×3 Painting.</p>
          `;
        };
        contentEl.appendChild(card);
      });
      return;
    }

    if (tab === 'items') {
      if (state.inventoryItems.length === 0) {
        contentEl.innerHTML = '<p class="mg-empty">Your bag is empty.</p>';
        return;
      }
      state.inventoryItems.forEach(item => {
        const card = document.createElement('button');
        card.type = 'button';
        card.className = 'inv-slot-card';
        card.innerHTML = `<span class="inv-emoji">${item.icon}</span><strong>${item.name}</strong>`;
        card.onclick = () => {
          previewEl.innerHTML = `<h4>${item.icon} ${item.name}</h4><p>${item.desc}</p>`;
        };
        contentEl.appendChild(card);
      });
      return;
    }

    if (tab === 'clues') {
      if (state.clues.length === 0) {
        contentEl.innerHTML = '<p class="mg-empty">No clues recorded yet. Inspect ghost sketches and solve mini-games.</p>';
        return;
      }
      state.clues.forEach(c => {
        const card = document.createElement('button');
        card.type = 'button';
        card.className = 'inv-slot-card';
        card.innerHTML = `<span class="inv-emoji">📜</span><strong>${c.title}</strong>`;
        card.onclick = () => {
          previewEl.innerHTML = `<h4>${c.title}</h4><p>${c.detail}</p>`;
        };
        contentEl.appendChild(card);
      });
    }
  },

  renderJournal(state, container) {
    container.innerHTML = [...state.journalEntries].reverse().map(j => `
      <article class="journal-entry">
        <span class="j-day">DAY ${j.day}</span>
        <h4>${j.title}</h4>
        <p>${j.text}</p>
      </article>
    `).join('');
  }
};
