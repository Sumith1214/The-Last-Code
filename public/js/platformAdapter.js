/**
 * platformAdapter.js
 * Decouples THE LAST CODE from browser-only APIs so the exact same game
 * can later be packaged for Desktop (Electron / Tauri) or Mobile (Capacitor).
 */

export const PlatformAdapter = (() => {
  const isElectron = typeof window !== 'undefined' && Boolean(window.process && window.process.versions && window.process.versions.electron);
  const isCapacitor = typeof window !== 'undefined' && Boolean(window.Capacitor);
  const isTouchDevice = typeof window !== 'undefined' && ('ontouchstart' in window || navigator.maxTouchPoints > 0);

  const storage = {
    get(key) {
      try { return window.localStorage.getItem(key); } catch { return null; }
    },
    set(key, value) {
      try { window.localStorage.setItem(key, value); return true; } catch { return false; }
    },
    remove(key) {
      try { window.localStorage.removeItem(key); return true; } catch { return false; }
    }
  };

  function exitApp() {
    if (isElectron && window.close) {
      window.close();
      return true;
    }
    return false;
  }

  function vibrate(ms = 35) {
    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      try { navigator.vibrate(ms); } catch {}
    }
  }

  function getInfo() {
    return {
      runtime: isElectron ? 'electron' : isCapacitor ? 'capacitor' : 'web',
      isTouchDevice,
      isDesktop: !isTouchDevice
    };
  }

  return {
    storage,
    exitApp,
    vibrate,
    getInfo
  };
})();
