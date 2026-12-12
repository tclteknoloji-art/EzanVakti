import type { DiyanetCity, DiyanetDistrict, SavedLocation } from '../types';
import {
  detectLocationByGPS,
  fetchDistricts,
  fetchTurkishCities,
  formatTitleTr,
  normalizeTr,
  saveLocation,
} from '../api/diyanet';

export interface ModalCallbacks {
  onSelectLocation: (loc: SavedLocation) => void;
  onTriggerInstall: () => void;
  canInstallNative: () => boolean;
}

export class LocationModal {
  private overlay: HTMLDivElement | null = null;
  private cities: DiyanetCity[] = [];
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

    try {
      this.cities = await fetchTurkishCities();
      this.render(currentLocation);
    } catch {
      this.statusMessage = 'Şehir listesi yüklenemedi. İnternet bağlantınızı kontrol edin.';
      this.render(currentLocation);
    }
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

  private render(currentLocation: SavedLocation): void {
    if (!this.overlay) return;

    const showInstallGuide = !this.isStandalone();
    const isNativeInstall = this.callbacks.canInstallNative();
    const isIOS = this.isIOS();

    const q = normalizeTr(this.searchQuery);

    let listHtml = '';
    if (!this.selectedCity) {
      const filtered = this.cities.filter((c) => !q || normalizeTr(c.SehirAdi).includes(q));
      if (this.cities.length === 0 && !this.statusMessage) {
        listHtml = `<div class="py-8 text-center text-xs text-zinc-500">İller yükleniyor...</div>`;
      } else if (filtered.length === 0) {
        listHtml = `<div class="py-8 text-center text-xs text-zinc-500">İl bulunamadı</div>`;
      } else {
        listHtml = filtered
          .map((c) => {
            const isCurr = c.SehirID === currentLocation.sehirId;
            return `
              <button
                data-city-id="${c.SehirID}"
                type="button"
                class="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-left text-sm transition ${
                  isCurr
                    ? 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 font-medium'
                    : 'bg-zinc-900/70 text-zinc-200 hover:bg-zinc-800/90 border border-transparent'
                }"
              >
                <span>${formatTitleTr(c.SehirAdi)}</span>
                <span class="text-zinc-500 text-xs">›</span>
              </button>
            `;
          })
          .join('');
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
            const isCurr = d.IlceID === currentLocation.ilceId;
            return `
              <button
                data-district-id="${d.IlceID}"
                type="button"
                class="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-left text-sm transition ${
                  isCurr
                    ? 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 font-medium'
                    : 'bg-zinc-900/70 text-zinc-200 hover:bg-zinc-800/90 border border-transparent'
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

    this.overlay.innerHTML = `
      <div class="w-full sm:max-w-md bg-[#111114] border-t sm:border border-zinc-800 rounded-t-3xl sm:rounded-3xl overflow-hidden shadow-2xl flex flex-col max-h-[86dvh] safe-bottom">
        <!-- Modal Header -->
        <div class="px-5 pt-4 pb-3 border-b border-zinc-800/80 flex items-center justify-between">
          <div class="flex items-center gap-2">
            ${
              this.selectedCity
                ? `<button id="btn-back-cities" type="button" class="w-7 h-7 rounded-lg bg-zinc-800 text-zinc-200 text-sm flex items-center justify-center hover:bg-zinc-700">‹</button>`
                : ''
            }
            <div>
              <h2 class="text-sm font-semibold text-white">
                ${this.selectedCity ? `${formatTitleTr(this.selectedCity.SehirAdi)} — İlçe Seçin` : 'Konum & İl Seçimi'}
              </h2>
              <p class="text-[11px] text-zinc-500">Diyanet İşleri Başkanlığı vakitleri</p>
            </div>
          </div>
          <button id="btn-close-modal" type="button" class="w-8 h-8 rounded-full bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white text-xs flex items-center justify-center">
            ✕
          </button>
        </div>

        <!-- GPS Button & Search -->
        <div class="p-4 space-y-3 border-b border-zinc-800/60">
          ${
            !this.selectedCity
              ? `
                <button
                  id="btn-gps-detect"
                  type="button"
                  ${this.gpsLoading ? 'disabled' : ''}
                  class="w-full py-2.5 px-4 rounded-xl bg-cyan-500 hover:bg-cyan-400 disabled:opacity-60 text-zinc-950 text-xs font-semibold flex items-center justify-center gap-2 transition active:scale-[0.99]"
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
              placeholder="${this.selectedCity ? 'İlçe ara...' : 'İl ara (örn: İstanbul, Ankara, İzmir...)'}"
              class="w-full pl-9 pr-3 py-2.5 rounded-xl bg-[#09090B] border border-zinc-800 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-cyan-500/70"
            />
            <svg class="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>
            </svg>
          </div>
        </div>

        <!-- Scrollable List -->
        <div id="loc-list" class="flex-1 overflow-y-auto custom-scroll p-3 space-y-1.5 min-h-[220px]">
          ${listHtml}
        </div>

        <!-- PWA Home Screen Guide -->
        ${
          showInstallGuide
            ? `
              <div class="px-4 py-3 bg-[#0B0B0E] border-t border-zinc-800/80">
                ${
                  isNativeInstall
                    ? `
                      <button id="btn-pwa-install" type="button" class="w-full py-2 px-3 rounded-xl bg-zinc-900 border border-zinc-700 hover:border-zinc-500 text-zinc-200 text-xs font-medium flex items-center justify-center gap-2 transition">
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
            ? `${err.message} Aşağıdan il/ilçe seçebilirsiniz.`
            : 'Konum izni alınamadı. Aşağıdan il ve ilçe seçebilirsiniz.';
        this.render(currentLocation);
      }
    });

    this.overlay.querySelector('#btn-pwa-install')?.addEventListener('click', () => {
      this.callbacks.onTriggerInstall();
    });

    // City clicks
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

    // District clicks
    this.overlay.querySelectorAll<HTMLButtonElement>('[data-district-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (!this.selectedCity) return;
        const distId = btn.dataset.districtId!;
        const dist = this.districts.find((d) => d.IlceID === distId);
        if (!dist) return;
        const loc: SavedLocation = {
          sehirId: this.selectedCity.SehirID,
          sehirAdi: this.selectedCity.SehirAdi,
          ilceId: dist.IlceID,
          ilceAdi: dist.IlceAdi,
          source: 'manual',
        };
        saveLocation(loc);
        this.close();
        this.callbacks.onSelectLocation(loc);
      });
    });
  }
}
