import type { LivePrayerState, SavedLocation } from '../types';
import { formatTitleTr } from '../api/diyanet';

function getArcPoint(cx: number, cy: number, r: number, progressPct: number): { x: number; y: number } {
  const clamped = Math.min(100, Math.max(0, progressPct));
  const angleRad = Math.PI * (1 - clamped / 100);
  return {
    x: cx + r * Math.cos(angleRad),
    y: cy - r * Math.sin(angleRad),
  };
}

export function renderLoadingScreen(location: SavedLocation, message = 'Diyanet vakitleri yükleniyor...'): string {
  return `
    <div class="min-h-[100dvh] w-full flex flex-col items-center justify-center neu-bg text-[#FAFAFA] px-6 safe-top safe-bottom">
      <div class="neu-raised w-16 h-16 rounded-full flex items-center justify-center mb-4">
        <div class="w-8 h-8 rounded-full border-2 border-zinc-700 border-t-cyan-400 animate-spin"></div>
      </div>
      <p class="text-sm font-medium text-zinc-200">${message}</p>
      <p class="text-xs text-zinc-500 mt-1">${formatTitleTr(location.ilceAdi)}, ${formatTitleTr(location.sehirAdi)}</p>
    </div>
  `;
}

export function renderErrorScreen(message: string): string {
  return `
    <div class="min-h-[100dvh] w-full flex flex-col items-center justify-center neu-bg text-[#FAFAFA] px-6 text-center safe-top safe-bottom">
      <div class="neu-inset w-14 h-14 rounded-2xl flex items-center justify-center text-red-400 text-xl font-bold mb-4">!</div>
      <h1 class="text-base font-semibold text-white">Vakitler Alınamadı</h1>
      <p class="text-xs text-zinc-400 mt-1.5 max-w-xs leading-relaxed">${message}</p>
      <div class="flex gap-3 mt-5">
        <button id="btn-retry" class="neu-raised px-5 py-2.5 rounded-2xl text-cyan-300 text-xs font-semibold">
          Tekrar Dene
        </button>
        <button id="btn-open-loc-err" class="neu-raised px-5 py-2.5 rounded-2xl text-zinc-200 text-xs font-medium">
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

  const metaTheme = document.getElementById('meta-theme-color');
  if (metaTheme) {
    metaTheme.setAttribute('content', theme.metaThemeColor);
  }

  // 3D Sun Arc geometry
  const cx = 140;
  const cy = 128;
  const r = 108;
  const semiCircumference = Math.PI * r;
  const dashOffset = semiCircumference * (1 - progress / 100);
  const tip = getArcPoint(cx, cy, r, progress);

  const ilceLabel = formatTitleTr(location.ilceAdi);
  const sehirLabel = formatTitleTr(location.sehirAdi);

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
      class="min-h-[100dvh] w-full flex flex-col items-center justify-between px-4 sm:px-6 safe-top safe-bottom transition-colors duration-700 neu-bg"
      style="background-image: ${theme.ambientRadial};"
    >
      <div class="w-full max-w-[420px] flex-1 flex flex-col justify-between gap-4 py-1.5">
        <!-- Top Header: Raised 3D Location Pill + Minimal Diamond CEVAHİR Brand & Dates -->
        <header class="flex items-center justify-between gap-2 pt-0.5">
          <div class="flex items-center gap-2 min-w-0">
            <button
              id="btn-open-location"
              type="button"
              class="neu-raised px-3 py-2 rounded-2xl text-left flex items-center gap-2 focus:outline-none min-w-0"
              aria-label="Konum ve şehir seçimi"
            >
              <span
                class="w-2.5 h-2.5 rounded-full shrink-0 transition-all duration-500"
                style="background: ${theme.arcColor}; box-shadow: 0 0 10px ${theme.arcGlow};"
              ></span>
              <div class="flex flex-col leading-tight min-w-0">
                <span class="inline-flex items-center gap-1 text-sm font-semibold tracking-tight text-white">
                  <span class="truncate max-w-[110px] sm:max-w-[140px]">${ilceLabel}</span>
                  <svg class="w-3.5 h-3.5 text-zinc-400 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">
                    <path d="m6 9 6 6 6-6"/>
                  </svg>
                </span>
                <span class="text-[11px] text-zinc-500 truncate max-w-[125px]">
                  ${sehirLabel} · ${location.source === 'gps' ? 'GPS' : 'Seçili'}
                </span>
              </div>
            </button>

            <span class="top-brand-signature" aria-label="Cevahir">
              <svg
                width="11"
                height="11"
                viewBox="0 0 16 16"
                fill="none"
                aria-hidden="true"
                class="top-brand-gem"
              >
                <path
                  d="M8 1.2L14 6.2L8 14.8L2 6.2L8 1.2Z"
                  stroke="#7DD3FC"
                  stroke-width="1.5"
                  fill="rgba(125, 211, 252, 0.22)"
                />
                <path d="M2.6 6.2H13.4" stroke="#7DD3FC" stroke-width="1.1" />
              </svg>
              <span>CEVAHİR</span>
            </span>
          </div>

          <div class="text-right shrink-0 pr-0.5">
            <div class="text-xs font-semibold text-zinc-200">${shortMiladi}</div>
            <div class="text-[11px] text-zinc-500 mt-0.5">${today.HicriTarihUzun || ''}</div>
          </div>
        </header>

        <!-- Centerpiece: Deep Recessed 3D Neumorphic Dish with Güneş Yayı -->
        <section class="neu-inset rounded-[32px] px-4 pt-4 pb-4 flex flex-col items-center my-auto">
          <!-- Status Heading -->
          <div
            class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold tracking-widest uppercase mb-1.5 transition-all duration-500 ${theme.pulse ? 'animate-gentle-pulse' : ''}"
            style="color: ${theme.accentText};"
          >
            <span class="w-1.5 h-1.5 rounded-full" style="background: ${theme.dotColor}; box-shadow: 0 0 8px ${theme.arcGlow};"></span>
            <span>${state.statusHeading}</span>
          </div>

          <!-- 3D Recessed Channel + Specular Sun Arc -->
          <div class="relative w-full max-w-[285px] flex flex-col items-center">
            <svg viewBox="0 0 280 144" class="w-full h-auto overflow-visible select-none" aria-hidden="true">
              <defs>
                <filter id="neu-arc-glow" x="-35%" y="-35%" width="170%" height="170%">
                  <feDropShadow dx="0" dy="2" stdDeviation="5" flood-color="${theme.arcGlow}" />
                </filter>
                <linearGradient id="neu-arc-tube" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stop-color="#ffffff" stop-opacity="0.65" />
                  <stop offset="45%" stop-color="${theme.arcColor}" stop-opacity="1" />
                  <stop offset="100%" stop-color="${theme.arcDark}" stop-opacity="1" />
                </linearGradient>
              </defs>
              <!-- Outer carved groove -->
              <path
                d="M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}"
                fill="none"
                stroke="#08090c"
                stroke-width="15"
                stroke-linecap="round"
              />
              <!-- Inner recessed track -->
              <path
                d="M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}"
                fill="none"
                stroke="#20232b"
                stroke-width="11"
                stroke-linecap="round"
              />
              <!-- Glowing 3D progress tube -->
              <path
                d="M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}"
                fill="none"
                stroke="url(#neu-arc-tube)"
                stroke-width="11"
                stroke-linecap="round"
                stroke-dasharray="${semiCircumference.toFixed(2)}"
                stroke-dashoffset="${dashOffset.toFixed(2)}"
                filter="url(#neu-arc-glow)"
                class="transition-all duration-700"
              />
              <!-- Specular glass highlight along top of arc -->
              <path
                d="M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}"
                fill="none"
                stroke="rgba(255, 255, 255, 0.32)"
                stroke-width="2.5"
                stroke-linecap="round"
                stroke-dasharray="${semiCircumference.toFixed(2)}"
                stroke-dashoffset="${dashOffset.toFixed(2)}"
                class="transition-all duration-700"
              />
              <!-- 3D Sphere Sun Tip -->
              <circle
                cx="${tip.x.toFixed(2)}"
                cy="${tip.y.toFixed(2)}"
                r="8"
                fill="${theme.arcColor}"
                filter="url(#neu-arc-glow)"
              />
              <circle
                cx="${(tip.x - 1.8).toFixed(2)}"
                cy="${(tip.y - 2).toFixed(2)}"
                r="3.6"
                fill="#FFFFFF"
                opacity="0.92"
              />
            </svg>

            <!-- Countdown inside the 3D dish -->
            <div class="-mt-[68px] text-center space-y-1 z-10">
              <div class="text-[38px] sm:text-[42px] leading-none font-mono font-bold tabular-nums tracking-tight text-white drop-shadow ${theme.pulse ? 'animate-gentle-pulse' : ''}">
                ${countdownHHMMSS}
              </div>
              <div class="text-xs text-zinc-400">
                ${subCountdownLine}
              </div>
            </div>
          </div>

          <!-- Raised 3D Mini-Pods for Başlangıç / Kalan / Bitiş -->
          <div class="w-full flex items-center justify-between gap-2 mt-5 px-0.5">
            <div class="neu-raised-sm px-3.5 py-2 rounded-2xl text-center min-w-[88px]">
              <div class="text-[9px] tracking-widest uppercase text-zinc-500 font-semibold">Başlangıç</div>
              <div class="text-sm font-mono font-bold tabular-nums text-zinc-100 mt-0.5">${active.startStr}</div>
            </div>

            <div class="text-center px-1">
              <div class="text-[9px] tracking-widest uppercase text-zinc-500 font-semibold">Kalan</div>
              <div class="text-xs font-bold tabular-nums mt-0.5" style="color: ${theme.accentText};">${humanRem}</div>
            </div>

            <div class="neu-raised-sm px-3.5 py-2 rounded-2xl text-center min-w-[88px]">
              <div class="text-[9px] tracking-widest uppercase text-zinc-500 font-semibold">Bitiş</div>
              <div class="text-sm font-mono font-bold tabular-nums mt-0.5" style="color: ${theme.accentText};">${active.endStr}</div>
            </div>
          </div>
        </section>

        <!-- 6 Raised 3D Neumorphic Prayer Buttons -->
        <section class="w-full space-y-2">
          ${slots
            .map((slot, idx) => {
              const isActive = idx === activeIdx;
              const isPast = !state.isPreImsak && idx < activeIdx;
              return `
                <div
                  role="button"
                  tabindex="0"
                  class="w-full flex items-center justify-between px-4 py-3 rounded-2xl text-sm transition-all duration-300 ${
                    isActive ? '' : 'neu-raised'
                  }"
                  style="${
                    isActive
                      ? `background: ${theme.activeNeuBg}; box-shadow: inset 3px 3px 9px rgba(0, 0, 0, 0.65), 0 0 16px ${theme.arcGlow}; border: 1px solid ${theme.rowBorder};`
                      : ''
                  }"
                >
                  <div class="flex items-center gap-2.5">
                    <span
                      class="w-2 h-2 rounded-full transition-colors"
                      style="background: ${isActive ? theme.arcColor : '#2e323d'}; ${
                        isActive ? `box-shadow: 0 0 8px ${theme.arcGlow};` : ''
                      }"
                    ></span>
                    <span class="${
                      isActive
                        ? 'font-bold text-white'
                        : isPast
                          ? 'text-zinc-500 font-medium'
                          : 'text-zinc-200 font-medium'
                    }">
                      ${slot.label}
                    </span>
                    ${
                      isActive && isKerahat
                        ? `<span class="text-[10px] px-2 py-0.5 rounded-full bg-[#881337]/80 text-rose-200 font-bold tracking-wider">KERAHAT</span>`
                        : ''
                    }
                  </div>
                  <div class="font-mono tabular-nums text-xs sm:text-[13px] flex items-center gap-1.5">
                    <span class="${isActive ? 'text-white font-bold' : isPast ? 'text-zinc-500' : 'text-zinc-200 font-medium'}">
                      ${slot.startStr}
                    </span>
                    <span class="text-zinc-600">–</span>
                    <span style="${isActive ? `color: ${theme.accentText};` : ''}" class="${isActive ? 'font-bold' : 'text-zinc-500'}">
                      ${slot.endStr}
                    </span>
                  </div>
                </div>
              `;
            })
            .join('')}

          <!-- Discreet Footer -->
          <footer class="flex items-center justify-between px-1.5 pt-2 text-[11px] text-zinc-500">
            <span>Cevahir</span>
            ${
              canInstallPWA
                ? `<button id="btn-install-footer" type="button" class="text-zinc-300 hover:text-white underline underline-offset-2 transition">Ana Ekrana Ekle</button>`
                : `<span>Çevrimdışı Hazır</span>`
            }
          </footer>
        </section>
      </div>
    </div>
  `;
}
