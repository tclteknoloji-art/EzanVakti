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

export function renderAyasofyaSVG(size = 76): string {
  return `
    <svg width="${size}" height="${size}" viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <defs>
        <linearGradient id="as-dome" x1="60" y1="20" x2="60" y2="96" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#E0F2FE" />
          <stop offset="45%" stop-color="#38BDF8" />
          <stop offset="100%" stop-color="#0E7490" />
        </linearGradient>
        <linearGradient id="as-gold" x1="60" y1="8" x2="60" y2="30" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#FEF08A" />
          <stop offset="100%" stop-color="#F59E0B" />
        </linearGradient>
      </defs>

      <!-- Outer Left Minaret -->
      <path d="M16 94V38L19 25L22 38V94H16Z" fill="url(#as-dome)" opacity="0.92"/>
      <rect x="14.5" y="45" width="9" height="2.4" rx="1.2" fill="#E0F2FE"/>
      <rect x="14.5" y="57" width="9" height="2.4" rx="1.2" fill="#BAE6FD"/>
      <circle cx="19" cy="21.5" r="1.8" fill="url(#as-gold)"/>

      <!-- Inner Left Minaret -->
      <path d="M29 94V44L31.5 33L34 44V94H29Z" fill="url(#as-dome)" opacity="0.78"/>
      <rect x="27.8" y="50" width="7.4" height="2" rx="1" fill="#BAE6FD"/>

      <!-- Outer Right Minaret -->
      <path d="M98 94V38L101 25L104 38V94H98Z" fill="url(#as-dome)" opacity="0.92"/>
      <rect x="96.5" y="45" width="9" height="2.4" rx="1.2" fill="#E0F2FE"/>
      <rect x="96.5" y="57" width="9" height="2.4" rx="1.2" fill="#BAE6FD"/>
      <circle cx="101" cy="21.5" r="1.8" fill="url(#as-gold)"/>

      <!-- Inner Right Minaret -->
      <path d="M86 94V44L88.5 33L91 44V94H86Z" fill="url(#as-dome)" opacity="0.78"/>
      <rect x="84.8" y="50" width="7.4" height="2" rx="1" fill="#BAE6FD"/>

      <!-- Main Central Dome of Ayasofya -->
      <path d="M38 56C38 39 47.8 29 60 29C72.2 29 82 39 82 56H38Z" fill="url(#as-dome)"/>
      <!-- Finial & Crescent -->
      <line x1="60" y1="29" x2="60" y2="17" stroke="url(#as-gold)" stroke-width="2" stroke-linecap="round"/>
      <path d="M62.6 13.8A4.2 4.2 0 1 0 62.6 19.6A3.2 3.2 0 1 1 62.6 13.8Z" fill="url(#as-gold)"/>

      <!-- Flanking Half-Domes -->
      <path d="M28 66C28 57 34 52 43 52V66H28Z" fill="url(#as-dome)" opacity="0.88"/>
      <path d="M92 66C92 57 86 52 77 52V66H92Z" fill="url(#as-dome)" opacity="0.88"/>

      <!-- Main Sanctuary Facade -->
      <rect x="26" y="65" width="68" height="29" rx="3" fill="url(#as-dome)" opacity="0.95"/>

      <!-- Iconic Arched Windows & Imperial Gate -->
      <rect x="43" y="57" width="3.2" height="5" rx="1.6" fill="#121419"/>
      <rect x="50" y="56" width="3.2" height="6" rx="1.6" fill="#121419"/>
      <rect x="58.4" y="55.5" width="3.2" height="6.5" rx="1.6" fill="#121419"/>
      <rect x="66.8" y="56" width="3.2" height="6" rx="1.6" fill="#121419"/>
      <rect x="73.8" y="57" width="3.2" height="5" rx="1.6" fill="#121419"/>

      <!-- Lower Arches & Portal -->
      <path d="M54 94V79C54 75.7 56.7 73 60 73C63.3 73 66 75.7 66 79V94H54Z" fill="#121419"/>
      <path d="M36 94V82C36 80 37.6 78.5 39.5 78.5C41.4 78.5 43 80 43 82V94H36Z" fill="#121419" opacity="0.85"/>
      <path d="M77 94V82C77 80 78.6 78.5 80.5 78.5C82.4 78.5 84 80 84 82V94H77Z" fill="#121419" opacity="0.85"/>

      <!-- Horizon Base -->
      <rect x="12" y="94" width="96" height="3.5" rx="1.75" fill="#7DD3FC" opacity="0.7"/>
    </svg>
  `;
}

export function renderLoadingScreen(
  location: SavedLocation | null,
  message = 'Konumunuz doğrulanıyor...',
  subMessage?: string
): string {
  const locText =
    subMessage ??
    (location ? `${formatTitleTr(location.ilceAdi)}, ${formatTitleTr(location.sehirAdi)}` : 'GPS & Diyanet eşleştiriliyor');

  return `
    <div
      class="min-h-[100dvh] w-full flex flex-col items-center justify-center neu-bg text-[#FAFAFA] px-6 safe-top safe-bottom"
      style="background-image: radial-gradient(circle at 50% 42%, rgba(34, 211, 238, 0.14) 0%, rgba(20, 22, 27, 0) 62%);"
    >
      <!-- 3D Spinning Ayasofya Camii Medallion -->
      <div class="relative flex items-center justify-center w-44 h-44 mb-7 ayasofya-stage">
        <!-- Soft expanding GPS radar ring -->
        <div class="absolute inset-3 rounded-full border border-cyan-400/35 ayasofya-radar"></div>

        <!-- Deep 3D Neumorphic dish -->
        <div class="neu-inset absolute inset-2 rounded-full"></div>

        <!-- Orbiting glowing arc ring -->
        <svg class="absolute inset-0 w-full h-full ayasofya-orbit" viewBox="0 0 180 180" fill="none" aria-hidden="true">
          <defs>
            <linearGradient id="orbit-grad" x1="0" y1="0" x2="180" y2="180" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stop-color="#22D3EE" stop-opacity="1" />
              <stop offset="55%" stop-color="#38BDF8" stop-opacity="0.35" />
              <stop offset="100%" stop-color="#22D3EE" stop-opacity="0" />
            </linearGradient>
          </defs>
          <circle cx="90" cy="90" r="82" stroke="url(#orbit-grad)" stroke-width="3.5" stroke-linecap="round" stroke-dasharray="190 340" />
        </svg>

        <!-- Raised 3D Spinning Medallion with Ayasofya Camii -->
        <div
          class="neu-raised w-28 h-28 rounded-full flex items-center justify-center border border-cyan-400/25 ayasofya-spin-3d"
          style="box-shadow: 0 12px 28px rgba(0, 0, 0, 0.65), 0 0 22px rgba(34, 211, 238, 0.22), inset 0 1px 1px rgba(255, 255, 255, 0.14);"
        >
          ${renderAyasofyaSVG(78)}
        </div>
      </div>

      <!-- Status Text -->
      <div class="text-center space-y-1.5">
        <p class="text-sm font-semibold tracking-tight text-white">${message}</p>
        <p class="text-xs text-zinc-400">${locText}</p>
      </div>

      <!-- Subtle CEVAHİR Diamond Signature -->
      <div class="mt-8 inline-flex items-center gap-1.5 px-3 py-1 rounded-full neu-inset-sm text-[10px] font-semibold tracking-[0.18em] text-zinc-300">
        <svg width="10" height="10" viewBox="0 0 16 16" fill="none" aria-hidden="true">
          <path d="M8 1.2L14 6.2L8 14.8L2 6.2L8 1.2Z" stroke="#7DD3FC" stroke-width="1.5" fill="rgba(125, 211, 252, 0.22)" />
          <path d="M2.6 6.2H13.4" stroke="#7DD3FC" stroke-width="1.1" />
        </svg>
        <span>CEVAHİR</span>
      </div>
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
