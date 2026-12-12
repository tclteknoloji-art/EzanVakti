import './style.css';
import type { DiyanetDaySchedule, SavedLocation } from './types';
import {
  DEFAULT_LOCATION,
  detectLocationByGPS,
  fetchMonthlySchedule,
  findDaySchedules,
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

function getEffectiveNow(today: DiyanetDaySchedule): Date {
  const realNow = new Date();
  if (!demoParam) return realNow;

  const simulated = new Date(realNow);
  let targetSec = 0;

  if (demoParam === 'kerahat') {
    // 15 minutes after Gunes (Sabah Kerahati -> Tam Bordo)
    targetSec = parseHHMMToSec(today.Gunes) + 15 * 60;
  } else if (demoParam === 'urgent') {
    // 6 minutes before Ikindi (Son dakikalar -> Kırmızı)
    targetSec = parseHHMMToSec(today.Ikindi) - 6 * 60;
  } else if (demoParam === 'warning') {
    // 22 minutes before Ikindi (Azalıyor -> Turuncu)
    targetSec = parseHHMMToSec(today.Ikindi) - 22 * 60;
  } else if (demoParam === 'normal') {
    // 25 minutes after Ogle (Normal -> Turkuaz)
    targetSec = parseHHMMToSec(today.Ogle) + 25 * 60;
  } else {
    return realNow;
  }

  const h = Math.floor(targetSec / 3600) % 24;
  const m = Math.floor((targetSec % 3600) / 60);
  simulated.setHours(h, m, realNow.getSeconds(), 0);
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

function renderTick(): void {
  if (monthlySchedule.length === 0) return;

  const { today, tomorrow, yesterday } = findDaySchedules(monthlySchedule, new Date());
  const now = getEffectiveNow(today);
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

async function loadAndStart(): Promise<void> {
  if (tickTimer !== null) {
    window.clearInterval(tickTimer);
    tickTimer = null;
  }

  appEl.innerHTML = renderLoadingScreen(currentLocation);

  try {
    monthlySchedule = await fetchMonthlySchedule(currentLocation.ilceId);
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

// Bootstrap: load saved location (or try silent GPS on very first visit)
async function init(): Promise<void> {
  const saved = loadSavedLocation();
  if (!saved && 'geolocation' in navigator) {
    // Start loading default right away so screen is never stuck,
    // and silently upgrade to GPS location if user grants permission
    loadAndStart();
    try {
      const gpsLoc = await detectLocationByGPS();
      if (gpsLoc.ilceId !== currentLocation.ilceId) {
        currentLocation = gpsLoc;
        await loadAndStart();
      }
    } catch {
      // Permission denied or unavailable; keep default & user can tap city to pick
    }
  } else {
    await loadAndStart();
  }
}

init();
