import type { DiyanetCity, DiyanetDaySchedule, DiyanetDistrict, SavedLocation } from '../types';

const API_BASE = 'https://ezanvakti.emushaf.net';
const TURKEY_COUNTRY_ID = '2';

const LS_LOCATION_KEY = 'ezanvakti_location_v1';
const LS_CITIES_KEY = 'ezanvakti_tr_cities_v1';
const LS_DISTRICTS_PREFIX = 'ezanvakti_districts_v1_';
const LS_SCHEDULE_PREFIX = 'ezanvakti_schedule_v1_';

export const DEFAULT_LOCATION: SavedLocation = {
  sehirId: '539',
  sehirAdi: 'İSTANBUL',
  ilceId: '17865',
  ilceAdi: 'AVCILAR',
  source: 'manual',
};

export function normalizeTr(input: string): string {
  return input
    .trim()
    .replace(/İ/g, 'I')
    .replace(/ı/g, 'I')
    .replace(/i/g, 'I')
    .replace(/Ş/g, 'S')
    .replace(/ş/g, 'S')
    .replace(/Ğ/g, 'G')
    .replace(/ğ/g, 'G')
    .replace(/Ü/g, 'U')
    .replace(/ü/g, 'U')
    .replace(/Ö/g, 'O')
    .replace(/ö/g, 'O')
    .replace(/Ç/g, 'C')
    .replace(/ç/g, 'C')
    .toUpperCase()
    .replace(/[^A-Z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function formatTitleTr(str: string): string {
  return str
    .toLocaleLowerCase('tr-TR')
    .split(' ')
    .map((w) => (w ? w[0].toLocaleUpperCase('tr-TR') + w.slice(1) : ''))
    .join(' ');
}

export function loadSavedLocation(): SavedLocation | null {
  try {
    const raw = localStorage.getItem(LS_LOCATION_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as SavedLocation;
  } catch {
    return null;
  }
}

export function saveLocation(loc: SavedLocation): void {
  try {
    localStorage.setItem(LS_LOCATION_KEY, JSON.stringify(loc));
  } catch {
    // Ignore storage quota errors
  }
}

export async function fetchTurkishCities(): Promise<DiyanetCity[]> {
  try {
    const cached = localStorage.getItem(LS_CITIES_KEY);
    if (cached) {
      const parsed = JSON.parse(cached) as { ts: number; data: DiyanetCity[] };
      if (Date.now() - parsed.ts < 30 * 86400 * 1000 && parsed.data.length > 70) {
        return parsed.data;
      }
    }
  } catch {
    // ignore
  }

  const res = await fetch(`${API_BASE}/sehirler/${TURKEY_COUNTRY_ID}`);
  if (!res.ok) throw new Error('Şehir listesi alınamadı');
  const data = (await res.json()) as DiyanetCity[];

  try {
    localStorage.setItem(LS_CITIES_KEY, JSON.stringify({ ts: Date.now(), data }));
  } catch {
    // ignore
  }
  return data;
}

export async function fetchDistricts(sehirId: string): Promise<DiyanetDistrict[]> {
  const key = `${LS_DISTRICTS_PREFIX}${sehirId}`;
  try {
    const cached = localStorage.getItem(key);
    if (cached) {
      const parsed = JSON.parse(cached) as { ts: number; data: DiyanetDistrict[] };
      if (Date.now() - parsed.ts < 30 * 86400 * 1000 && parsed.data.length > 0) {
        return parsed.data;
      }
    }
  } catch {
    // ignore
  }

  const res = await fetch(`${API_BASE}/ilceler/${sehirId}`);
  if (!res.ok) throw new Error('İlçe listesi alınamadı');
  const data = (await res.json()) as DiyanetDistrict[];

  try {
    localStorage.setItem(key, JSON.stringify({ ts: Date.now(), data }));
  } catch {
    // ignore
  }
  return data;
}

export function formatDateDDMMYYYY(d: Date): string {
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const yyyy = d.getFullYear();
  return `${dd}.${mm}.${yyyy}`;
}

export async function fetchMonthlySchedule(ilceId: string): Promise<DiyanetDaySchedule[]> {
  const key = `${LS_SCHEDULE_PREFIX}${ilceId}`;
  const todayStr = formatDateDDMMYYYY(new Date());

  // Use cached 30-day schedule if it covers today
  try {
    const cached = localStorage.getItem(key);
    if (cached) {
      const parsed = JSON.parse(cached) as { ts: number; data: DiyanetDaySchedule[] };
      const hasToday = parsed.data.some((row) => row.MiladiTarihKisa === todayStr);
      if (hasToday) {
        return parsed.data;
      }
    }
  } catch {
    // ignore
  }

  const res = await fetch(`${API_BASE}/vakitler/${ilceId}`);
  if (!res.ok) throw new Error('Diyanet vakit verisi alınamadı');
  const data = (await res.json()) as DiyanetDaySchedule[];

  try {
    localStorage.setItem(key, JSON.stringify({ ts: Date.now(), data }));
  } catch {
    // ignore
  }
  return data;
}

export function findDaySchedules(
  schedule: DiyanetDaySchedule[],
  now: Date
): { today: DiyanetDaySchedule; tomorrow: DiyanetDaySchedule | null; yesterday: DiyanetDaySchedule | null } {
  const todayStr = formatDateDDMMYYYY(now);
  const tom = new Date(now);
  tom.setDate(tom.getDate() + 1);
  const tomStr = formatDateDDMMYYYY(tom);
  const yes = new Date(now);
  yes.setDate(yes.getDate() - 1);
  const yesStr = formatDateDDMMYYYY(yes);

  const today = schedule.find((d) => d.MiladiTarihKisa === todayStr) || schedule[0];
  const tomorrow = schedule.find((d) => d.MiladiTarihKisa === tomStr) || null;
  const yesterday = schedule.find((d) => d.MiladiTarihKisa === yesStr) || null;

  return { today, tomorrow, yesterday };
}

/**
 * Uses browser Geolocation + reverse geocoding (Nominatim, fallback BigDataCloud)
 * to automatically match the user's Turkish İl / İlçe to Diyanet's district ID.
 */
export async function detectLocationByGPS(): Promise<SavedLocation> {
  if (!('geolocation' in navigator)) {
    throw new Error('Tarayıcı konum özelliğini desteklemiyor.');
  }

  const pos = await new Promise<GeolocationPosition>((resolve, reject) => {
    navigator.geolocation.getCurrentPosition(resolve, reject, {
      enableHighAccuracy: false,
      timeout: 10000,
      maximumAge: 300000,
    });
  });

  const { latitude, longitude } = pos.coords;

  let provinceName = '';
  let districtCandidates: string[] = [];

  // Primary: OpenStreetMap Nominatim (gives exact Turkish district)
  try {
    const nomRes = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&accept-language=tr`
    );
    if (nomRes.ok) {
      const nom = await nomRes.json();
      const addr = nom.address || {};
      provinceName = addr.province || addr.state || addr.city || '';
      districtCandidates = [
        addr.town,
        addr.county,
        addr.city_district,
        addr.district,
        addr.municipality,
        addr.suburb,
        addr.city,
      ].filter(Boolean);
    }
  } catch {
    // Fallback below
  }

  // Fallback: BigDataCloud
  if (!provinceName) {
    const bdcRes = await fetch(
      `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${latitude}&longitude=${longitude}&localityLanguage=tr`
    );
    if (bdcRes.ok) {
      const bdc = await bdcRes.json();
      provinceName = bdc.principalSubdivision || bdc.city || '';
      districtCandidates = [bdc.locality, bdc.city].filter(Boolean);
    }
  }

  if (!provinceName) {
    throw new Error('Konumdan şehir bilgisi çözümlenemedi.');
  }

  const cities = await fetchTurkishCities();
  const normProv = normalizeTr(provinceName).replace(/\s+ILI$/, '').replace(/\s+PROVINCE$/, '');

  const matchedCity =
    cities.find((c) => normalizeTr(c.SehirAdi) === normProv) ||
    cities.find((c) => normProv.includes(normalizeTr(c.SehirAdi)) || normalizeTr(c.SehirAdi).includes(normProv));

  if (!matchedCity) {
    throw new Error(`"${provinceName}" Türkiye illeriyle eşleştirilemedi.`);
  }

  const districts = await fetchDistricts(matchedCity.SehirID);

  let matchedDistrict: DiyanetDistrict | undefined;
  for (const cand of districtCandidates) {
    const normCand = normalizeTr(cand);
    matchedDistrict =
      districts.find((d) => normalizeTr(d.IlceAdi) === normCand) ||
      districts.find((d) => normCand.includes(normalizeTr(d.IlceAdi)));
    if (matchedDistrict) break;
  }

  // If no exact district matched, fallback to city center (matching city name or first district)
  if (!matchedDistrict) {
    matchedDistrict =
      districts.find((d) => normalizeTr(d.IlceAdi) === normalizeTr(matchedCity.SehirAdi)) ||
      districts.find((d) => normalizeTr(d.IlceAdi) === 'MERKEZ') ||
      districts[0];
  }

  const loc: SavedLocation = {
    sehirId: matchedCity.SehirID,
    sehirAdi: matchedCity.SehirAdi,
    ilceId: matchedDistrict.IlceID,
    ilceAdi: matchedDistrict.IlceAdi,
    source: 'gps',
  };

  saveLocation(loc);
  return loc;
}
