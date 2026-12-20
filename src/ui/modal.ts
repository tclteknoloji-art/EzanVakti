import type { CountryCode, DiyanetCity, DiyanetDistrict, SavedLocation } from '../types';
import {
  detectLocationByGPS,
  fetchDistricts,
  fetchNetherlandsCities,
  fetchTurkishCities,
  formatTitleTr,
  getLocationCountry,
  NETHERLANDS_CITY_ID,
  normalizeTr,
  saveLocation,
} from '../api/diyanet';

import { QUICK_SEARCH_PLACES, type QuickPlace } from '../data/locations';

export interface ModalCallbacks {
  onSelectLocation: (loc: SavedLocation) => void;
  onTriggerInstall: () => void;
  canInstallNative: () => boolean;
}

export class LocationModal {
  private overlay: HTMLDivElement | null = null;
  private activeCountry: CountryCode = 'TR';
  private cities: DiyanetCity[] = [];
  private nlCities: DiyanetDistrict[] = [];
  private districts: DiyanetDistrict[] = [];
  private selectedCity: DiyanetCity | null = null;
  private searchQuery = '';
  private gpsLoading = false;
  private statusMessage = '';
  private callbacks: ModalCallbacks;

  constructor(callbacks: ModalCallbacks) {
    this.callbacks = callbacks;
  }

  public async open(currentLocation: SavedLocation): Promise<void> {
    if (this.overlay) this.close();

    this.activeCountry = getLocationCountry(currentLocation);
    this.selectedCity = null;
    this.districts = [];
    this.searchQuery = '';
    this.statusMessage = '';
    this.gpsLoading = false;

    const div = document.createElement('div');
    div.id = 'location-modal-overlay';
    div.className =
      'fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4';
    div.addEventListener('click', (e) => {
      if (e.target === div) this.close();
    });

    document.body.appendChild(div);
    this.overlay = div;

    this.render(currentLocation);
    await this.loadActiveCountryList(currentLocation);
  }

  private async loadActiveCountryList(currentLocation: SavedLocation): Promise<void> {
    this.statusMessage = '';
    try {
      if (this.activeCountry === 'TR') {
        if (this.cities.length === 0) {
          this.cities = await fetchTurkishCities();
        }
      } else {
        if (this.nlCities.length === 0) {
          this.nlCities = await fetchNetherlandsCities();
        }
      }
      this.render(currentLocation);
    } catch {
      this.statusMessage = 'Şehir listesi yüklenemedi. İnternet bağlantınızı kontrol edin.';
      this.render(currentLocation);
    }
  }

  public isOpen(): boolean {
    return this.overlay !== null;
  }

  public close(): void {
    if (this.overlay) {
      this.overlay.remove();
      this.overlay = null;
    }
  }

  private isIOS(): boolean {
    return /iPad|iPhone|iPod/.test(navigator.userAgent) && !('MSStream' in window);
  }

  private isStandalone(): boolean {
    return (
      window.matchMedia('(display-mode: standalone)').matches ||
      (navigator as unknown as { standalone?: boolean }).standalone === true
    );
  }

  private findQuickMatches(country: CountryCode, normQuery: string): QuickPlace[] {
    if (!normQuery) return [];
    return QUICK_SEARCH_PLACES.filter((p) => {
      if (p.country !== country) return false;
      if (normalizeTr(p.label).includes(normQuery)) return true;
      if (normalizeTr(p.ilceAdi).includes(normQuery)) return true;
      return p.keywords.some((kw) => normalizeTr(kw).includes(normQuery));
    }).slice(0, 14);
  }

  private render(currentLocation: SavedLocation): void {
    if (!this.overlay) return;

    const showInstallGuide = !this.isStandalone();
    const isNativeInstall = this.callbacks.canInstallNative();
    const isIOS = this.isIOS();

    const q = normalizeTr(this.searchQuery);

    let listHtml = '';
    if (this.activeCountry === 'NL') {
      const quickMatches = this.findQuickMatches('NL', q);
      const quickIds = new Set(quickMatches.map((p) => p.ilceId));
      const filtered = this.nlCities.filter(
        (d) => !quickIds.has(d.IlceID) && (!q || normalizeTr(d.IlceAdi).includes(q))
      );

      if (this.nlCities.length === 0 && quickMatches.length === 0 && !this.statusMessage) {
        listHtml = `<div class="py-8 text-center text-xs text-zinc-500">Hollanda şehirleri yükleniyor...</div>`;
      } else if (filtered.length === 0 && quickMatches.length === 0) {
        listHtml = `<div class="py-8 text-center text-xs text-zinc-500">Şehir veya semt bulunamadı</div>`;
      } else {
        const quickHtml = quickMatches
          .map((p, i) => {
            const isCurr =
              p.ilceId === currentLocation.ilceId &&
              normalizeTr(p.ilceAdi) === normalizeTr(currentLocation.ilceAdi);
            return `
              <button
                data-quick-idx="${i}"
                data-quick-country="NL"
                type="button"
                class="w-full flex items-center justify-between px-4 py-2.5 rounded-2xl text-left text-sm transition ${
                  isCurr
                    ? 'neu-inset-sm text-cyan-300 border border-cyan-500/40 font-semibold'
                    : 'neu-raised-sm text-zinc-100 font-medium'
                }"
              >
                <span>${p.label}</span>
                <span class="text-[11px] text-zinc-500">${isCurr ? 'Seçili' : p.subtitle}</span>
              </button>
            `;
          })
          .join('');

        const cityHtml = filtered
          .map((d) => {
            const isCurr = d.IlceID === currentLocation.ilceId;
            return `
              <button
                data-nl-id="${d.IlceID}"
                type="button"
                class="w-full flex items-center justify-between px-4 py-2.5 rounded-2xl text-left text-sm transition ${
                  isCurr
                    ? 'neu-inset-sm text-cyan-300 border border-cyan-500/40 font-semibold'
                    : 'neu-raised-sm text-zinc-200 font-medium'
                }"
              >
                <span>${formatTitleTr(d.IlceAdi)}</span>
                ${isCurr ? '<span class="text-xs text-cyan-400">Seçili</span>' : ''}
              </button>
            `;
          })
          .join('');

        listHtml = quickHtml + cityHtml;
      }
    } else if (!this.selectedCity) {
      const quickMatches = this.findQuickMatches('TR', q);
      const filteredCities = this.cities.filter((c) => !q || normalizeTr(c.SehirAdi).includes(q));

      if (this.cities.length === 0 && quickMatches.length === 0 && !this.statusMessage) {
        listHtml = `<div class="py-8 text-center text-xs text-zinc-500">İller yükleniyor...</div>`;
      } else if (filteredCities.length === 0 && quickMatches.length === 0) {
        listHtml = `<div class="py-8 text-center text-xs text-zinc-500">İl, ilçe veya semt bulunamadı</div>`;
      } else {
        const quickHtml = quickMatches
          .map((p, i) => {
            const isCurr =
              p.ilceId === currentLocation.ilceId &&
              normalizeTr(p.ilceAdi) === normalizeTr(currentLocation.ilceAdi);
            return `
              <button
                data-quick-idx="${i}"
                data-quick-country="TR"
                type="button"
                class="w-full flex items-center justify-between px-4 py-2.5 rounded-2xl text-left text-sm transition ${
                  isCurr
                    ? 'neu-inset-sm text-cyan-300 border border-cyan-500/40 font-semibold'
                    : 'neu-raised-sm text-zinc-100 font-medium'
                }"
              >
                <span>${p.label}</span>
                <span class="text-[11px] text-cyan-400/80">${isCurr ? 'Seçili' : p.subtitle}</span>
              </button>
            `;
          })
          .join('');

        const cityHtml = filteredCities
          .map((c) => {
            const isCurr = c.SehirID === currentLocation.sehirId;
            return `
              <button
                data-city-id="${c.SehirID}"
                type="button"
                class="w-full flex items-center justify-between px-4 py-2.5 rounded-2xl text-left text-sm transition ${
                  isCurr
                    ? 'neu-inset-sm text-cyan-300 border border-cyan-500/40 font-semibold'
                    : 'neu-raised-sm text-zinc-200 font-medium'
                }"
              >
                <span>${formatTitleTr(c.SehirAdi)}</span>
                <span class="text-zinc-500 text-xs">İlçeler ›</span>
              </button>
            `;
          })
          .join('');

        listHtml = quickHtml + cityHtml;
      }
    } else {
      const filtered = this.districts.filter((d) => !q || normalizeTr(d.IlceAdi).includes(q));
      if (this.districts.length === 0) {
        listHtml = `<div class="py-8 text-center text-xs text-zinc-500">İlçeler yükleniyor...</div>`;
      } else if (filtered.length === 0) {
        listHtml = `<div class="py-8 text-center text-xs text-zinc-500">İlçe bulunamadı</div>`;
      } else {
        listHtml = filtered
          .map((d) => {
            const isCurr =
              d.IlceID === currentLocation.ilceId &&
              normalizeTr(d.IlceAdi) === normalizeTr(currentLocation.ilceAdi);
            return `
              <button
                data-district-id="${d.IlceID}"
                data-district-name="${d.IlceAdi}"
                type="button"
                class="w-full flex items-center justify-between px-4 py-2.5 rounded-2xl text-left text-sm transition ${
                  isCurr
                    ? 'neu-inset-sm text-cyan-300 border border-cyan-500/40 font-semibold'
                    : 'neu-raised-sm text-zinc-200 font-medium'
                }"
              >
                <span>${formatTitleTr(d.IlceAdi)}</span>
                ${isCurr ? '<span class="text-xs text-cyan-400">Seçili</span>' : ''}
              </button>
            `;
          })
          .join('');
      }
    }

    const headerTitle =
      this.activeCountry === 'NL'
        ? 'Hollanda — Şehir & Semt Seçimi'
        : this.selectedCity
          ? `${formatTitleTr(this.selectedCity.SehirAdi)} — İlçe Seçin`
          : 'Konum, İl, İlçe & Semt';

    const searchPlaceholder =
      this.activeCountry === 'NL'
        ? 'Şehir / semt ara (Amsterdam, Lahey, Den Bosch...)'
        : this.selectedCity
          ? 'İlçe ara (Bağcılar, Avcılar, Kadıköy...)'
          : 'İl, ilçe veya semt ara (Bağcılar, Avcılar, Güneşli...)';

    this.overlay.innerHTML = `
      <div class="w-full sm:max-w-md neu-bg border-t sm:border border-zinc-800/80 rounded-t-[32px] sm:rounded-[32px] overflow-hidden shadow-2xl flex flex-col max-h-[86dvh] safe-bottom">
        <!-- Modal Header -->
        <div class="px-5 pt-4 pb-3 border-b border-zinc-800/70 flex items-center justify-between">
          <div class="flex items-center gap-2.5">
            ${
              this.activeCountry === 'TR' && this.selectedCity
                ? `<button id="btn-back-cities" type="button" class="neu-raised-sm w-8 h-8 rounded-xl text-zinc-200 text-sm flex items-center justify-center">‹</button>`
                : ''
            }
            <div>
              <h2 class="text-sm font-semibold text-white">${headerTitle}</h2>
              <p class="text-[11px] text-zinc-500">Diyanet İşleri Başkanlığı · TR & NL</p>
            </div>
          </div>
          <button id="btn-close-modal" type="button" class="neu-raised-sm w-8 h-8 rounded-full text-zinc-400 hover:text-white text-xs flex items-center justify-center">
            ✕
          </button>
        </div>

        <!-- Country Switcher, GPS Button & Search -->
        <div class="p-4 space-y-3 border-b border-zinc-800/60">
          ${
            !this.selectedCity
              ? `
                <!-- 3D Neumorphic Country Tabs -->
                <div class="neu-inset-sm p-1 rounded-2xl grid grid-cols-2 gap-1.5">
                  <button
                    id="btn-country-tr"
                    type="button"
                    class="py-2 rounded-xl text-xs font-semibold transition flex items-center justify-center gap-1.5 ${
                      this.activeCountry === 'TR'
                        ? 'neu-raised-sm text-cyan-300'
                        : 'text-zinc-400 hover:text-zinc-200'
                    }"
                  >
                    <span>🇹🇷</span><span>Türkiye</span>
                  </button>
                  <button
                    id="btn-country-nl"
                    type="button"
                    class="py-2 rounded-xl text-xs font-semibold transition flex items-center justify-center gap-1.5 ${
                      this.activeCountry === 'NL'
                        ? 'neu-raised-sm text-cyan-300'
                        : 'text-zinc-400 hover:text-zinc-200'
                    }"
                  >
                    <span>🇳🇱</span><span>Hollanda</span>
                  </button>
                </div>

                <button
                  id="btn-gps-detect"
                  type="button"
                  ${this.gpsLoading ? 'disabled' : ''}
                  class="neu-raised w-full py-2.5 px-4 rounded-2xl text-cyan-300 disabled:opacity-60 text-xs font-semibold flex items-center justify-center gap-2"
                >
                  <svg class="w-4 h-4 ${this.gpsLoading ? 'animate-spin' : ''}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                    <circle cx="12" cy="12" r="3"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3"/>
                  </svg>
                  <span>${this.gpsLoading ? 'Konum Algılanıyor...' : 'Konumumu Otomatik Bul (GPS)'}</span>
                </button>
              `
              : ''
          }

          ${
            this.statusMessage
              ? `<div class="text-xs px-3 py-2 rounded-xl bg-red-950/50 border border-red-800/50 text-red-300">${this.statusMessage}</div>`
              : ''
          }

          <div class="relative">
            <input
              id="input-loc-search"
              type="text"
              value="${this.searchQuery}"
              placeholder="${searchPlaceholder}"
              class="neu-inset-sm w-full pl-9 pr-3 py-2.5 rounded-2xl text-sm text-white placeholder-zinc-500 focus:outline-none focus:ring-1 focus:ring-cyan-500/50"
            />
            <svg class="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>
            </svg>
          </div>
        </div>

        <!-- Scrollable List -->
        <div id="loc-list" class="flex-1 overflow-y-auto custom-scroll p-3.5 space-y-2 min-h-[220px]">
          ${listHtml}
        </div>

        <!-- PWA Home Screen Guide -->
        ${
          showInstallGuide
            ? `
              <div class="px-4 py-3 bg-[#101216] border-t border-zinc-800/80">
                ${
                  isNativeInstall
                    ? `
                      <button id="btn-pwa-install" type="button" class="neu-raised-sm w-full py-2 px-3 rounded-xl text-zinc-200 text-xs font-medium flex items-center justify-center gap-2">
                        <span>📲</span> Uygulamayı Ana Ekrana Ekle
                      </button>
                    `
                    : isIOS
                      ? `
                        <p class="text-[11px] text-zinc-400 text-center leading-relaxed">
                          <strong class="text-zinc-200">iPhone Ana Ekrana Ekle:</strong> Safari'de alt bardaki <strong>Paylaş</strong> simgesine dokunup <strong>"Ana Ekrana Ekle"</strong> seçin.
                        </p>
                      `
                      : `
                        <p class="text-[11px] text-zinc-500 text-center">
                          Tarayıcı menüsünden <strong>"Ana Ekrana Ekle"</strong> diyerek tam ekran uygulama gibi kullanabilirsiniz.
                        </p>
                      `
                }
              </div>
            `
            : ''
        }
      </div>
    `;

    // Bind events
    this.overlay.querySelector('#btn-close-modal')?.addEventListener('click', () => this.close());
    this.overlay.querySelector('#btn-back-cities')?.addEventListener('click', () => {
      this.selectedCity = null;
      this.districts = [];
      this.searchQuery = '';
      this.render(currentLocation);
    });

    this.overlay.querySelector('#btn-country-tr')?.addEventListener('click', async () => {
      if (this.activeCountry === 'TR') return;
      this.activeCountry = 'TR';
      this.selectedCity = null;
      this.searchQuery = '';
      this.render(currentLocation);
      await this.loadActiveCountryList(currentLocation);
    });

    this.overlay.querySelector('#btn-country-nl')?.addEventListener('click', async () => {
      if (this.activeCountry === 'NL') return;
      this.activeCountry = 'NL';
      this.selectedCity = null;
      this.searchQuery = '';
      this.render(currentLocation);
      await this.loadActiveCountryList(currentLocation);
    });

    const input = this.overlay.querySelector('#input-loc-search') as HTMLInputElement | null;
    if (input) {
      input.addEventListener('input', (e) => {
        this.searchQuery = (e.target as HTMLInputElement).value;
        this.render(currentLocation);
        const nextInput = this.overlay?.querySelector('#input-loc-search') as HTMLInputElement | null;
        if (nextInput) {
          nextInput.focus();
          nextInput.setSelectionRange(nextInput.value.length, nextInput.value.length);
        }
      });
    }

    this.overlay.querySelector('#btn-gps-detect')?.addEventListener('click', async () => {
      this.gpsLoading = true;
      this.statusMessage = '';
      this.render(currentLocation);
      try {
        const loc = await detectLocationByGPS();
        this.close();
        this.callbacks.onSelectLocation(loc);
      } catch (err) {
        this.gpsLoading = false;
        this.statusMessage =
          err instanceof Error && err.message
            ? `${err.message} Aşağıdan şehir seçebilirsiniz.`
            : 'Konum izni alınamadı. Aşağıdan şehir seçebilirsiniz.';
        this.render(currentLocation);
      }
    });

    this.overlay.querySelector('#btn-pwa-install')?.addEventListener('click', () => {
      this.callbacks.onTriggerInstall();
    });

    // Quick search (İlçe / Semt / Alias) clicks
    this.overlay.querySelectorAll<HTMLButtonElement>('[data-quick-idx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.quickIdx);
        const country = (btn.dataset.quickCountry || this.activeCountry) as CountryCode;
        const matches = this.findQuickMatches(country, q);
        const place = matches[idx];
        if (!place) return;
        const loc: SavedLocation = {
          ulkeKodu: place.country,
          sehirId: place.sehirId,
          sehirAdi: place.sehirAdi,
          ilceId: place.ilceId,
          ilceAdi: place.ilceAdi,
          source: 'manual',
        };
        saveLocation(loc);
        this.close();
        this.callbacks.onSelectLocation(loc);
      });
    });

    // NL city clicks
    this.overlay.querySelectorAll<HTMLButtonElement>('[data-nl-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const nlId = btn.dataset.nlId!;
        const found = this.nlCities.find((d) => d.IlceID === nlId);
        if (!found) return;
        const loc: SavedLocation = {
          ulkeKodu: 'NL',
          sehirId: NETHERLANDS_CITY_ID,
          sehirAdi: 'HOLLANDA',
          ilceId: found.IlceID,
          ilceAdi: found.IlceAdi.trim(),
          source: 'manual',
        };
        saveLocation(loc);
        this.close();
        this.callbacks.onSelectLocation(loc);
      });
    });

    // TR City clicks
    this.overlay.querySelectorAll<HTMLButtonElement>('[data-city-id]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const cityId = btn.dataset.cityId!;
        const city = this.cities.find((c) => c.SehirID === cityId);
        if (!city) return;
        this.selectedCity = city;
        this.districts = [];
        this.searchQuery = '';
        this.render(currentLocation);
        try {
          this.districts = await fetchDistricts(city.SehirID);
          this.render(currentLocation);
        } catch {
          this.statusMessage = 'İlçe listesi yüklenemedi.';
          this.render(currentLocation);
        }
      });
    });

    // TR District clicks (match by both ID and Name so shared metropolitan center IDs keep exact district name)
    this.overlay.querySelectorAll<HTMLButtonElement>('[data-district-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (!this.selectedCity) return;
        const distId = btn.dataset.districtId!;
        const distName = btn.dataset.districtName || '';
        const dist =
          this.districts.find((d) => d.IlceID === distId && d.IlceAdi === distName) ||
          this.districts.find((d) => d.IlceID === distId);
        if (!dist) return;
        const loc: SavedLocation = {
          ulkeKodu: 'TR',
          sehirId: this.selectedCity.SehirID,
          sehirAdi: this.selectedCity.SehirAdi,
          ilceId: dist.IlceID,
          ilceAdi: dist.IlceAdi.trim(),
          source: 'manual',
        };
        saveLocation(loc);
        this.close();
        this.callbacks.onSelectLocation(loc);
      });
    });
  }
}
