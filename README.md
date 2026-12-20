# THE LAST CODE
> *"Nine Days. Fifty-Four Fragments. One Hidden Code."*

An expandable 2D gothic horror puzzle adventure built with HTML5, CSS3, ES6+ JavaScript modules, HTML5 Canvas, procedural multi-channel Web Audio, and custom painterly gothic horror artwork — **web version first, desktop & mobile ready**.

## What Is Completed & Playable Right Now (Stage 1 & Stage 2 — Day 1 Complete!)

- **Main Menu & Atmospheric Title Screen** with `title-mansion.jpg`, animated rain streaks, `NEW GAME`, `CONTINUE`, `HOW TO PLAY`, `SETTINGS`, `CREDITS`, and `EXIT GAME`.
- **Explorable 9-Floor Physical Mansion:**
  - **Floor 9:** Personal Bedroom (Safe Room) with Bed (Save & Sleep), Puzzle Assembly Desk, 3×3 Chapter Painting Board, Old Journal, and exit door to Landing.
  - **Floors 2–8:** Connected haunted corridors with staircases up/down and physical locked level doors.
  - **Floor 1:** Grand Hall with **Main Entrance Keypad**, ghost sketch clue, staircase up to Floor 2, and physical door to **Day 1: Forgotten Library**.
- **Player Movement & World Renderer:**
  - `WASD` / `Arrow Keys` / circular on-screen **D-Pad**, `E` to interact, `ESC` to pause.
  - Smooth collision detection against walls & furniture, animated explorer character with backpack & flickering lantern cone, floating `[E]` interaction prompts, dust motes, candle flicker, rain, lightning flashes, and passing ghost shadows.
- **Complete Day 1 – Forgotten Library (6 Distinct, Zero-Repeat Mini-Games):**
  1. **Suspicious Librarian Photograph** — Hidden-object hunt on antique 1920s photograph (Porcelain Mask, Bloodied Cuff, Antique Key, Pocket Watch, Shadow Figure).
  2. **Reconstruct the Torn Diary Page** — Swap 4 torn strips into order (reveals stopped time **`03:17`**).
  3. **Synchronize the Broken Clock** — Set the interactive grandfather clock hands to **`03:17`**.
  4. **Reveal the Invisible Ink** — Move the candle lantern across darkened parchment canvas to expose **`B4W`**.
  5. **Follow the Sound Clue** — Stereo-panned knocking echo locator across 5 bookshelves (**Shelf #4**).
  6. **Hidden Compartment Lock** — Align 4 rotating occult dials to **`🌙 · 🗝️ · 🕯️ · 👁️`**.
- **Personal Bedroom Manual 6-Piece Jigsaw Assembly:** Drag & drop (or click) irregular jigsaw pieces cut from `puzzle-piece-1.jpg`. Assembling all 6 fragments produces the Day 1 Master Piece and unlocks **Floor 2 Door**.
- **Additional Systems Built:** Tabbed Inventory (`Fragments`, `Puzzle Pieces`, `Items`, `Clues`), Detective Journal, Chapter 1 3×3 Painting 180° Flip Board, Main Entrance Numeric Keypad, 30-Minute Active Playtime Horror Reminder (+ test trigger inside Pause Menu), Sleep Sequence, Multi-Channel Audio Volume Controls, and Full Save/Resume (`localStorage`).

## Honest Expansion Status (Days 2–9)
- Physical doors for Days 2–9 exist on Floors 2–9 and enforce sequential lock rules (`THIS DOOR IS SEALED` until the prior day's puzzle piece is assembled).
- Once Day 1's puzzle piece is assembled, Floor 2's door unlocks and honestly displays the planned unique challenge list for **Day 2 – Locked Bedroom** rather than reusing old mini-games.

## Running Locally on Windows
```powershell
cd C:\Users\madir\.gemini\antigravity\scratch\the-last-code
node server.js
```
Open **http://localhost:3000** in Chrome or Edge.

## Future Desktop & Mobile Packaging
All browser-specific persistence, vibration, and exit calls are isolated inside `public/js/platformAdapter.js`:
- **Desktop (Electron):** Wrap `./public` in a lightweight Electron `BrowserWindow` and swap `PlatformAdapter.storage` to file/electron-store if desired.
- **Mobile (Capacitor):** Point `capacitor.config.json` `webDir` to `public` and build Android/iOS directly — touch D-pad & pointer events are already supported.
"# The-Last-Code" 
"# The-Last-Code" 
