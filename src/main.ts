import './style.css';
import type { DiyanetDaySchedule, SavedLocation } from './types';
import {
  DEFAULT_LOCATION,
  detectLocationByGPS,
  fetchMonthlySchedule,
  findDaySchedules,
  getLocationTimeZone,
  getNowInTimeZone,
  loadSavedLocation,
} from './api/diyanet';
import { buildLivePrayerState, parseHHMMToSec } from './logic/prayerTime';
import { renderErrorScreen, renderLoadingScreen, renderMainApp } from './ui/render';
import { LocationModal } from './ui/modal';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

const appEl = document.getElementById('app')!;

let currentLocation: SavedLocation = loadSavedLocation() || DEFAULT_LOCATION;
let monthlySchedule: DiyanetDaySchedule[] = [];
let tickTimer: number | null = null;
let deferredInstallPrompt: BeforeInstallPromptEvent | null = null;

// Optional URL demo mode (?demo=kerahat | urgent | warning | normal) for verifying visual states
const demoParam = new URLSearchParams(window.location.search).get('demo');

function getEffectiveNow(today: DiyanetDaySchedule, tzNow: Date): Date {
  if (!demoParam) return tzNow;

  const simulated = new Date(tzNow);
  let targetSec = 0;

  if (demoParam === 'kerahat') {
    targetSec = parseHHMMToSec(today.Gunes) + 15 * 60;
  } else if (demoParam === 'urgent') {
    targetSec = parseHHMMToSec(today.Ikindi) - 6 * 60;
  } else if (demoParam === 'warning') {
    targetSec = parseHHMMToSec(today.Ikindi) - 22 * 60;
  } else if (demoParam === 'normal') {
    targetSec = parseHHMMToSec(today.Ogle) + 25 * 60;
  } else {
    return tzNow;
  }

  const h = Math.floor(targetSec / 3600) % 24;
  const m = Math.floor((targetSec % 3600) / 60);
  simulated.setHours(h, m, tzNow.getSeconds(), 0);
  return simulated;
}

const modal = new LocationModal({
  onSelectLocation: async (loc) => {
    currentLocation = loc;
    await loadAndStart();
  },
  onTriggerInstall: async () => {
    if (!deferredInstallPrompt) return;
    await deferredInstallPrompt.prompt();
    await deferredInstallPrompt.userChoice;
    deferredInstallPrompt = null;
    renderTick();
  },
  canInstallNative: () => deferredInstallPrompt !== null,
});

let isRefreshingSchedule = false;

function renderTick(): void {
  if (monthlySchedule.length === 0 || modal.isOpen()) return;

  const tz = getLocationTimeZone(currentLocation);
  const tzNow = getNowInTimeZone(tz);
  const { today, tomorrow, yesterday, isExactToday } = findDaySchedules(monthlySchedule, tzNow);

  // If app stayed open past the cached 30-day window, refresh silently in background
  if (!isExactToday && !isRefreshingSchedule) {
    isRefreshingSchedule = true;
    fetchMonthlySchedule(currentLocation.ilceId, tz)
      .then((fresh) => {
        monthlySchedule = fresh;
      })
      .catch(() => {})
      .finally(() => {
        isRefreshingSchedule = false;
      });
  }

  const now = getEffectiveNow(today, tzNow);
  const liveState = buildLivePrayerState(today, tomorrow, yesterday, now);

  appEl.innerHTML = renderMainApp(liveState, currentLocation, deferredInstallPrompt !== null);

  appEl.querySelector('#btn-open-location')?.addEventListener('click', () => {
    modal.open(currentLocation);
  });

  appEl.querySelector('#btn-install-footer')?.addEventListener('click', async () => {
    if (!deferredInstallPrompt) return;
    await deferredInstallPrompt.prompt();
    await deferredInstallPrompt.userChoice;
    deferredInstallPrompt = null;
    renderTick();
  });
}

// Re-sync immediately when phone screen wakes up or returns to foreground
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') {
    renderTick();
  }
});

async function loadAndStart(loadingTitle = 'Vakitler yükleniyor...'): Promise<void> {
  if (tickTimer !== null) {
    window.clearInterval(tickTimer);
    tickTimer = null;
  }

  appEl.innerHTML = renderLoadingScreen(currentLocation, loadingTitle);

  try {
    const tz = getLocationTimeZone(currentLocation);
    monthlySchedule = await fetchMonthlySchedule(currentLocation.ilceId, tz);
    renderTick();
    tickTimer = window.setInterval(renderTick, 1000);
  } catch (err) {
    const msg =
      err instanceof Error ? err.message : 'Diyanet sunucusuna bağlanırken bir hata oluştu.';
    appEl.innerHTML = renderErrorScreen(msg);
    appEl.querySelector('#btn-retry')?.addEventListener('click', () => loadAndStart());
    appEl.querySelector('#btn-open-loc-err')?.addEventListener('click', () => modal.open(currentLocation));
  }
}

// Listen for PWA install prompt
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredInstallPrompt = e as BeforeInstallPromptEvent;
  renderTick();
});

// Register Service Worker for offline PWA support
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}

const LS_GPS_TRIED_KEY = 'ezanvakti_gps_tried_v1';

function hasTriedAutoGPS(): boolean {
  try {
    return localStorage.getItem(LS_GPS_TRIED_KEY) === '1';
  } catch {
    // If localStorage is blocked (e.g. private/in-app browser), never auto-prompt GPS repeatedly
    return true;
  }
}

function markAutoGPSTried(): void {
  try {
    localStorage.setItem(LS_GPS_TRIED_KEY, '1');
  } catch {
    // ignore
  }
}

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = window.setTimeout(() => reject(new Error('timeout')), ms);
    promise
      .then((val) => {
        window.clearTimeout(timer);
        resolve(val);
      })
      .catch((err) => {
        window.clearTimeout(timer);
        reject(err);
      });
  });
}

async function isGeolocationDenied(): Promise<boolean> {
  try {
    if ('permissions' in navigator && navigator.permissions.query) {
      const perm = await navigator.permissions.query({ name: 'geolocation' as PermissionName });
      return perm.state === 'denied';
    }
  } catch {
    // Safari does not always support permissions.query for geolocation
  }
  return false;
}

// Bootstrap: live GPS verification on first connect (and on launch when user is in GPS mode)
// showing the 3D spinning Ayasofya Camii medallion while verifying.
async function init(): Promise<void> {
  if (demoParam === 'splash') {
    appEl.innerHTML = renderLoadingScreen(null, 'Konumunuz doğrulanıyor...', 'GPS ile il ve ilçe bulunuyor');
    return;
  }

  const saved = loadSavedLocation();
  const canGeo = 'geolocation' in navigator;

  // Case 1: Very first visit -> show Ayasofya spinning logo and verify live GPS once
  if (!saved && !hasTriedAutoGPS() && canGeo) {
    markAutoGPSTried();

    if (!(await isGeolocationDenied())) {
      appEl.innerHTML = renderLoadingScreen(null, 'Konumunuz doğrulanıyor...', 'GPS ile il ve ilçe bulunuyor');
      try {
        const gpsLoc = await withTimeout(detectLocationByGPS(), 9000);
        currentLocation = gpsLoc;
      } catch {
        // Permission denied or unavailable; fall back cleanly to default location
      }
    }
    await loadAndStart('Vakitler hazırlanıyor...');
    return;
  }

  // Case 2: Returning user in GPS mode -> quick live verification with Ayasofya splash
  // so traveling across districts/cities/countries updates automatically without repeating prompts if denied.
  if (saved && saved.source === 'gps' && canGeo && !(await isGeolocationDenied())) {
    appEl.innerHTML = renderLoadingScreen(
      saved,
      'Konum doğrulanıyor...',
      `${saved.ilceAdi} · Anlık GPS kontrolü`
    );
    try {
      const gpsLoc = await withTimeout(detectLocationByGPS(), 4500);
      currentLocation = gpsLoc;
    } catch {
      // Offline or indoors; keep last verified GPS location seamlessly
    }
    await loadAndStart('Vakitler hazırlanıyor...');
    return;
  }

  // Case 3: Manual city selection -> load directly
  await loadAndStart('Vakitler hazırlanıyor...');
}

init();
