/**
 * chapters.js
 * Expandable chapter configuration (9 levels per chapter; unlimited chapters).
 * The ultimate escape condition always targets the FINAL configured chapter.
 */

export const CHAPTERS = [
  {
    id: 1,
    title: 'Forgotten Mansion',
    levelRange: [1, 9],
    locationPack: 'mansion_core',
    paintingImage: 'assets/objects/chapter1-painting.jpg',
    hiddenBackMessage: 'BELOW THE STONES, ENTER THIS CODE AT THE MAIN ENTRANCE TO ESCAPE.',
    hiddenBackCode: '9541',
    isAvailable: true
  },
  {
    id: 2,
    title: 'Underground Secrets',
    levelRange: [10, 18],
    locationPack: 'underground_wings',
    paintingImage: null,
    hiddenBackMessage: 'EXPANSION CHAPTER — NOT YET RELEASED',
    hiddenBackCode: null,
    isAvailable: false
  },
  {
    id: 3,
    title: 'House of Shadows',
    levelRange: [19, 27],
    locationPack: 'shadow_wing',
    paintingImage: null,
    hiddenBackMessage: 'EXPANSION CHAPTER — NOT YET RELEASED',
    hiddenBackCode: null,
    isAvailable: false
  }
];

export const FINAL_ESCAPE_CONFIG = {
  // Final escape code is only revealed when the configured final chapter is completed.
  finalChapterId: CHAPTERS.length, // Currently moves automatically if chapters are added!
  escapeCode: '9541', // Placeholder final escape code (never revealed after Chapter 1!)
  demoTestCode: '9541'
};

export function getChapterById(id) {
  return CHAPTERS.find(c => c.id === Number(id)) || CHAPTERS[0];
}

export function getChapterForLevel(levelId) {
  return CHAPTERS.find(c => levelId >= c.levelRange[0] && levelId <= c.levelRange[1]) || {
    id: Math.ceil(levelId / 9),
    title: `Future Chapter ${Math.ceil(levelId / 9)}`,
    levelRange: [(Math.ceil(levelId / 9) - 1) * 9 + 1, Math.ceil(levelId / 9) * 9],
    isAvailable: false
  };
}

export function isUltimateFinalChapter(chapterId) {
  return Number(chapterId) === FINAL_ESCAPE_CONFIG.finalChapterId;
}
