/**
 * platformAdapter.js
 * Decouples THE LAST CODE from browser-only APIs and adapts UI/controls
 * automatically for Phone (portrait/landscape), Tablet, Laptop & Desktop.
 */

export const PlatformAdapter = (() => {
  const isElectron = typeof window !== 'undefined' && Boolean(window.process && window.process.versions && window.process.versions.electron);
  const isCapacitor = typeof window !== 'undefined' && Boolean(window.Capacitor);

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

  function isTouchCapable() {
    if (typeof window === 'undefined') return false;
    return (
      'ontouchstart' in window ||
      (navigator && navigator.maxTouchPoints > 0) ||
      (window.matchMedia && window.matchMedia('(pointer: coarse)').matches)
    );
  }

  function detectDevice() {
    if (typeof window === 'undefined') {
      return { profile: 'desktop', orientation: 'landscape', input: 'pointer', width: 1280, height: 720 };
    }
    const w = window.innerWidth;
    const h = window.innerHeight;
    const orientation = w >= h ? 'landscape' : 'portrait';
    const touch = isTouchCapable();
    const minDim = Math.min(w, h);
    const maxDim = Math.max(w, h);

    let profile = 'desktop';
    if (maxDim <= 920 && minDim <= 540) {
      profile = orientation === 'portrait' ? 'phone-portrait' : 'phone-landscape';
    } else if (w <= 600) {
      profile = 'phone-portrait';
    } else if (touch && maxDim <= 1366 && minDim <= 1024) {
      profile = 'tablet';
    } else if (w <= 1024) {
      profile = 'tablet';
    }

    return {
      profile,
      orientation,
      input: touch ? 'touch' : 'pointer',
      isMobile: profile.startsWith('phone'),
      isTablet: profile === 'tablet',
      isDesktop: profile === 'desktop',
      isTouchDevice: touch,
      width: w,
      height: h
    };
  }

  function applyDeviceAttributes() {
    const info = detectDevice();
    if (typeof document !== 'undefined' && document.documentElement) {
      const root = document.documentElement;
      root.dataset.device = info.profile;
      root.dataset.orientation = info.orientation;
      root.dataset.input = info.input;
    }
    return info;
  }

  function watchDeviceChanges(onChange) {
    const handler = () => {
      const info = applyDeviceAttributes();
      if (typeof onChange === 'function') onChange(info);
    };
    handler();
    window.addEventListener('resize', handler);
    window.addEventListener('orientationchange', () => setTimeout(handler, 120));
    return () => {
      window.removeEventListener('resize', handler);
    };
  }

  function toggleFullscreen() {
    if (typeof document === 'undefined') return false;
    const fsEl = document.fullscreenElement || document.webkitFullscreenElement;
    try {
      if (!fsEl) {
        const req = document.documentElement.requestFullscreen || document.documentElement.webkitRequestFullscreen;
        if (req) { req.call(document.documentElement); return true; }
      } else {
        const ex = document.exitFullscreen || document.webkitExitFullscreen;
        if (ex) { ex.call(document); return false; }
      }
    } catch {
      return false;
    }
    return false;
  }

  function exitApp() {
    if (isElectron && window.close) {
      window.close();
      return true;
    }
    return false;
  }

  function vibrate(ms = 22) {
    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      try { navigator.vibrate(ms); } catch {}
    }
  }

  function getInfo() {
    return {
      runtime: isElectron ? 'electron' : isCapacitor ? 'capacitor' : 'web',
      ...detectDevice()
    };
  }

  return {
    storage,
    detectDevice,
    applyDeviceAttributes,
    watchDeviceChanges,
    toggleFullscreen,
    exitApp,
    vibrate,
    getInfo
  };
})();
