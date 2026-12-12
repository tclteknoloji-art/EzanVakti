import type { LivePrayerState, SavedLocation } from '../types';
import { formatTitleTr } from '../api/diyanet';

function getArcPoint(cx: number, cy: number, r: number, progressPct: number): { x: number; y: number } {
  // 0% -> left (180 deg), 100% -> right (0 deg)
  const clamped = Math.min(100, Math.max(0, progressPct));
  const angleRad = Math.PI * (1 - clamped / 100);
  return {
    x: cx + r * Math.cos(angleRad),
    y: cy - r * Math.sin(angleRad),
  };
}

export function renderLoadingScreen(location: SavedLocation, message = 'Diyanet vakitleri yükleniyor...'): string {
  return `
    <div class="min-h-[100dvh] w-full flex flex-col items-center justify-center bg-[#09090B] text-[#FAFAFA] px-6 safe-top safe-bottom">
      <div class="w-12 h-12 rounded-full border-2 border-zinc-800 border-t-cyan-400 animate-spin mb-4"></div>
      <p class="text-sm font-medium text-zinc-300">${message}</p>
      <p class="text-xs text-zinc-500 mt-1">${formatTitleTr(location.ilceAdi)}, ${formatTitleTr(location.sehirAdi)}</p>
    </div>
  `;
}

export function renderErrorScreen(message: string): string {
  return `
    <div class="min-h-[100dvh] w-full flex flex-col items-center justify-center bg-[#09090B] text-[#FAFAFA] px-6 text-center safe-top safe-bottom">
      <div class="w-12 h-12 rounded-2xl bg-red-950/60 border border-red-800/50 flex items-center justify-center text-red-400 text-xl mb-4">!</div>
      <h1 class="text-base font-semibold text-white">Vakitler Alınamadı</h1>
      <p class="text-xs text-zinc-400 mt-1.5 max-w-xs leading-relaxed">${message}</p>
      <div class="flex gap-2.5 mt-5">
        <button id="btn-retry" class="px-4 py-2 rounded-xl bg-cyan-500 text-zinc-950 text-xs font-semibold active:scale-95 transition">
          Tekrar Dene
        </button>
        <button id="btn-open-loc-err" class="px-4 py-2 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-200 text-xs font-medium active:scale-95 transition">
          Şehir Seç
        </button>
      </div>
    </div>
  `;
}

export function renderMainApp(
  state: LivePrayerState,
  location: SavedLocation,
  canInstallPWA: boolean
): string {
  const { theme, active, next, slots, activeIdx, progress, isKerahat, countdownHHMMSS, remainingTotalMin, today } = state;

  // Update browser theme-color dynamically (especially visible on mobile status bar!)
  const metaTheme = document.getElementById('meta-theme-color');
  if (metaTheme) {
    metaTheme.setAttribute('content', theme.metaThemeColor);
  }

  // Arc geometry
  const cx = 140;
  const cy = 132;
  const r = 112;
  const semiCircumference = Math.PI * r;
  const dashOffset = semiCircumference * (1 - progress / 100);
  const tip = getArcPoint(cx, cy, r, progress);

  const ilceLabel = formatTitleTr(location.ilceAdi);
  const sehirLabel = formatTitleTr(location.sehirAdi);

  // Short Miladi date (e.g. "12 Ara 2026")
  const miladiParts = today.MiladiTarihUzun ? today.MiladiTarihUzun.split(' ') : [];
  const shortMiladi =
    miladiParts.length >= 3
      ? `${miladiParts[0]} ${miladiParts[1].slice(0, 3)} ${miladiParts[2]}`
      : today.MiladiTarihKisa;

  const subCountdownLine = isKerahat
    ? activeIdx === 1
      ? `Kerahatin çıkmasına <strong class="text-white font-semibold">${remainingTotalMin} dk</strong>`
      : `<strong class="text-white font-semibold">${next.label}</strong> vaktine <strong class="text-white font-semibold">${remainingTotalMin} dk</strong>`
    : `<strong class="text-white font-semibold">${next.label}</strong> vaktine <strong class="text-white font-semibold">${remainingTotalMin} dk</strong> kaldı`;

  const remainingHours = Math.floor(remainingTotalMin / 60);
  const remainingMinsMod = remainingTotalMin % 60;
  const humanRem =
    remainingHours > 0 ? `${remainingHours} sa ${remainingMinsMod} dk` : `${remainingTotalMin} dk`;

  return `
    <div
      class="min-h-[100dvh] w-full flex flex-col items-center justify-between px-4 sm:px-6 safe-top safe-bottom transition-colors duration-700"
      style="background-color: #09090B; background-image: ${theme.ambientRadial};"
    >
      <div class="w-full max-w-[420px] flex-1 flex flex-col justify-between gap-4 py-1">
        <!-- Top Header: Location & Dates -->
        <header class="flex items-start justify-between gap-3 pt-1">
          <button
            id="btn-open-location"
            type="button"
            class="group text-left flex flex-col focus:outline-none active:opacity-80 transition"
            aria-label="Konum ve şehir seçimi"
          >
            <span class="inline-flex items-center gap-1.5 text-base font-semibold tracking-tight text-white">
              <svg class="w-3.5 h-3.5 shrink-0 transition-colors" style="color: ${theme.accentText};" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/>
                <circle cx="12" cy="10" r="3"/>
              </svg>
              <span>${ilceLabel}</span>
              <svg class="w-3.5 h-3.5 text-zinc-500 group-hover:text-zinc-300 transition" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                <path d="m6 9 6 6 6-6"/>
              </svg>
            </span>
            <span class="text-xs text-zinc-500 pl-5 mt-0.5">
              ${sehirLabel} · ${location.source === 'gps' ? 'GPS' : 'Seçili'}
            </span>
          </button>

          <div class="text-right shrink-0">
            <div class="text-xs font-medium text-zinc-200">${shortMiladi}</div>
            <div class="text-[11px] text-zinc-500 mt-0.5">${today.HicriTarihUzun || ''}</div>
          </div>
        </header>

        <!-- Centerpiece: Güneş Yayı (Arc Chronograph) -->
        <section class="flex flex-col items-center justify-center my-auto py-2">
          <!-- Status Badge -->
          <div
            class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold tracking-wider uppercase border mb-2 transition-all duration-500 ${theme.pulse ? 'animate-gentle-pulse' : ''}"
            style="background: ${theme.badgeBg}; color: ${theme.badgeText}; border-color: ${theme.badgeBorder};"
          >
            <span class="w-1.5 h-1.5 rounded-full" style="background: ${theme.dotColor};"></span>
            <span>${state.statusHeading}</span>
          </div>

          <!-- SVG Sun Arc -->
          <div class="relative w-full max-w-[300px] flex flex-col items-center">
            <svg viewBox="0 0 280 152" class="w-full h-auto overflow-visible select-none" aria-hidden="true">
              <defs>
                <filter id="arc-glow" x="-30%" y="-30%" width="160%" height="160%">
                  <feDropShadow dx="0" dy="0" stdDeviation="5" flood-color="${theme.arcGlow}" />
                </filter>
              </defs>
              <!-- Base track -->
              <path
                d="M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}"
                fill="none"
                stroke="#1F1F24"
                stroke-width="11"
                stroke-linecap="round"
              />
              <!-- Active progress arc -->
              <path
                d="M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}"
                fill="none"
                stroke="${theme.arcColor}"
                stroke-width="11"
                stroke-linecap="round"
                stroke-dasharray="${semiCircumference.toFixed(2)}"
                stroke-dashoffset="${dashOffset.toFixed(2)}"
                filter="url(#arc-glow)"
                class="transition-all duration-700"
              />
              <!-- Glowing tip indicator -->
              <circle
                cx="${tip.x.toFixed(2)}"
                cy="${tip.y.toFixed(2)}"
                r="6.5"
                fill="#FAFAFA"
                stroke="${theme.arcColor}"
                stroke-width="3"
                filter="url(#arc-glow)"
              />
            </svg>

            <!-- Countdown inside the arc -->
            <div class="-mt-[74px] text-center space-y-1 z-10">
              <div class="text-[40px] sm:text-[44px] leading-none font-mono font-bold tabular-nums tracking-tight text-white ${theme.pulse ? 'animate-gentle-pulse' : ''}">
                ${countdownHHMMSS}
              </div>
              <div class="text-xs text-zinc-400">
                ${subCountdownLine}
              </div>
            </div>

            <!-- Start & End Time Anchors -->
            <div class="w-full flex items-center justify-between px-2 pt-5">
              <div class="text-left">
                <div class="text-[10px] tracking-widest uppercase text-zinc-500 font-medium">Başlangıç</div>
                <div class="text-sm font-mono font-semibold tabular-nums text-zinc-200 mt-0.5">${active.startStr}</div>
              </div>
              <div class="text-center">
                <div class="text-[10px] tracking-widest uppercase text-zinc-600 font-medium">Kalan</div>
                <div class="text-xs font-medium tabular-nums mt-0.5" style="color: ${theme.accentText};">${humanRem}</div>
              </div>
              <div class="text-right">
                <div class="text-[10px] tracking-widest uppercase text-zinc-500 font-medium">Bitiş</div>
                <div class="text-sm font-mono font-semibold tabular-nums mt-0.5" style="color: ${theme.accentText};">${active.endStr}</div>
              </div>
            </div>
          </div>
        </section>

        <!-- 6-Row OLED Prayer Timetable (Start – End) -->
        <section class="w-full">
          <div class="rounded-2xl bg-[#111114]/95 border border-zinc-800/80 divide-y divide-zinc-800/60 overflow-hidden shadow-xl">
            ${slots
              .map((slot, idx) => {
                const isActive = idx === activeIdx;
                const isPast = idx < activeIdx;
                return `
                  <div
                    class="flex items-center justify-between px-4 py-3 text-sm transition-colors duration-500"
                    style="${
                      isActive
                        ? `background: ${theme.rowBg}; box-shadow: inset 2px 0 0 ${theme.arcColor};`
                        : ''
                    }"
                  >
                    <div class="flex items-center gap-2.5">
                      <span
                        class="w-1.5 h-1.5 rounded-full transition-colors"
                        style="background: ${isActive ? theme.dotColor : 'transparent'};"
                      ></span>
                      <span class="${
                        isActive
                          ? 'font-semibold text-white'
                          : isPast
                            ? 'text-zinc-500'
                            : 'text-zinc-300 font-medium'
                      }">
                        ${slot.label}
                      </span>
                      ${
                        isActive && isKerahat
                          ? `<span class="text-[10px] px-1.5 py-0.5 rounded bg-[#881337]/70 text-rose-200 font-semibold tracking-wide">KERAHAT</span>`
                          : ''
                      }
                    </div>
                    <div class="font-mono tabular-nums text-xs sm:text-[13px] flex items-center gap-1.5">
                      <span class="${isActive ? 'text-white font-semibold' : isPast ? 'text-zinc-500' : 'text-zinc-200'}">
                        ${slot.startStr}
                      </span>
                      <span class="text-zinc-600">–</span>
                      <span style="${isActive ? `color: ${theme.accentText};` : ''}" class="${isActive ? 'font-semibold' : 'text-zinc-500'}">
                        ${slot.endStr}
                      </span>
                    </div>
                  </div>
                `;
              })
              .join('')}
          </div>

          <!-- Discreet Footer -->
          <footer class="flex items-center justify-between px-1 pt-3 text-[11px] text-zinc-600">
            <span>Diyanet İşleri Başkanlığı</span>
            ${
              canInstallPWA
                ? `<button id="btn-install-footer" type="button" class="text-zinc-400 hover:text-white underline underline-offset-2 transition">Ana Ekrana Ekle</button>`
                : `<span>Çevrimdışı Hazır</span>`
            }
          </footer>
        </section>
      </div>
    </div>
  `;
}
