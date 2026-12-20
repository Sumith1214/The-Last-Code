/**
 * gameRegistry.js
 * Central no-repeat mini-game registry.
 * Enforces unique IDs, distinct gameplay mechanics, and persistent used tracking.
 */

export const GameRegistry = (() => {
  const registry = new Map();

  function register(gameDef) {
    if (!gameDef || !gameDef.id) {
      throw new Error('[GameRegistry] Mini-game requires a unique id.');
    }
    if (registry.has(gameDef.id)) {
      throw new Error(`[GameRegistry] Duplicate mini-game ID detected: ${gameDef.id}`);
    }
    // Check mechanic uniqueness within same level
    for (const existing of registry.values()) {
      if (existing.levelId === gameDef.levelId && existing.mechanic === gameDef.mechanic) {
        throw new Error(`[GameRegistry] Repeated mechanic "${gameDef.mechanic}" in Level ${gameDef.levelId}`);
      }
    }
    registry.set(gameDef.id, gameDef);
    return gameDef;
  }

  function get(id) {
    return registry.get(id) || null;
  }

  function getForLevel(levelId) {
    return [...registry.values()].filter(g => g.levelId === Number(levelId));
  }

  function getAll() {
    return [...registry.values()];
  }

  function markUsed(saveState, id) {
    if (!saveState.usedMiniGameRegistry.includes(id)) {
      saveState.usedMiniGameRegistry.push(id);
    }
  }

  function isRepeatedElsewhere(id, targetLevelId) {
    const entry = registry.get(id);
    if (!entry) return false;
    return entry.levelId !== Number(targetLevelId);
  }

  return {
    register,
    get,
    getForLevel,
    getAll,
    markUsed,
    isRepeatedElsewhere
  };
})();
