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

async function loadAndStart(): Promise<void> {
  if (tickTimer !== null) {
    window.clearInterval(tickTimer);
    tickTimer = null;
  }

  appEl.innerHTML = renderLoadingScreen(currentLocation);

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

// Bootstrap: load saved location (and attempt auto-GPS at most ONCE on first visit)
async function init(): Promise<void> {
  const saved = loadSavedLocation();
  if (!saved && !hasTriedAutoGPS() && 'geolocation' in navigator) {
    // Start loading default right away so screen is never stuck
    loadAndStart();

    // Mark tried immediately so app NEVER repeatedly asks for location on future opens
    markAutoGPSTried();

    // Skip silently if browser already knows permission is denied
    try {
      if ('permissions' in navigator && navigator.permissions.query) {
        const perm = await navigator.permissions.query({ name: 'geolocation' as PermissionName });
        if (perm.state === 'denied') return;
      }
    } catch {
      // Safari does not always support permissions.query for geolocation
    }

    try {
      const gpsLoc = await detectLocationByGPS();
      if (gpsLoc.ilceId !== currentLocation.ilceId) {
        currentLocation = gpsLoc;
        await loadAndStart();
      }
    } catch {
      // Permission denied or unavailable; keep default & user can tap city to pick manually
    }
  } else {
    await loadAndStart();
  }
}

init();
