import type {
  CountryCode,
  DiyanetCity,
  DiyanetDaySchedule,
  DiyanetDistrict,
  SavedLocation,
} from '../types';
import { mergeDistrictList, NL_ALIASES } from '../data/locations';

const API_BASE = 'https://ezanvakti.emushaf.net';
const TURKEY_COUNTRY_ID = '2';
export const NETHERLANDS_CITY_ID = '721';

const LS_LOCATION_KEY = 'ezanvakti_location_v1';
const LS_CITIES_KEY = 'ezanvakti_tr_cities_v1';
const LS_DISTRICTS_PREFIX = 'ezanvakti_districts_v1_';
const LS_SCHEDULE_PREFIX = 'ezanvakti_schedule_v1_';

export const DEFAULT_LOCATION: SavedLocation = {
  ulkeKodu: 'TR',
  sehirId: '539',
  sehirAdi: 'İSTANBUL',
  ilceId: '17865',
  ilceAdi: 'AVCILAR',
  source: 'manual',
};

export function getLocationCountry(loc: SavedLocation): CountryCode {
  if (loc.ulkeKodu) return loc.ulkeKodu;
  return loc.sehirId === NETHERLANDS_CITY_ID ? 'NL' : 'TR';
}

export function getLocationTimeZone(loc: SavedLocation): string {
  return getLocationCountry(loc) === 'NL' ? 'Europe/Amsterdam' : 'Europe/Istanbul';
}

/**
 * Returns a Date object whose local getFullYear/getMonth/getDate/getHours/getMinutes/getSeconds
 * reflect the exact wall-clock time in the target IANA timezone (e.g. Europe/Amsterdam or Europe/Istanbul).
 */
export function getNowInTimeZone(timeZone: string, baseDate = new Date()): Date {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).formatToParts(baseDate);

  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value || 0);
  const hour = get('hour') % 24;
  return new Date(get('year'), get('month') - 1, get('day'), hour, get('minute'), get('second'));
}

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
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toUpperCase()
    .replace(/[^A-Z0-9\s-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function formatTitleTr(str: string): string {
  return str
    .trim()
    .toLocaleLowerCase('tr-TR')
    .split(' ')
    .map((w) => (w ? w[0].toLocaleUpperCase('tr-TR') + w.slice(1) : ''))
    .join(' ');
}

export function loadSavedLocation(): SavedLocation | null {
  try {
    const raw = localStorage.getItem(LS_LOCATION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as SavedLocation;
    if (!parsed.ulkeKodu) {
      parsed.ulkeKodu = parsed.sehirId === NETHERLANDS_CITY_ID ? 'NL' : 'TR';
    }
    return parsed;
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
        return mergeDistrictList(sehirId, parsed.data, normalizeTr);
      }
    }
  } catch {
    // ignore
  }

  const res = await fetchWithTimeout(`${API_BASE}/ilceler/${sehirId}`, 8000);
  if (!res.ok) throw new Error('İlçe listesi alınamadı');
  const data = (await res.json()) as DiyanetDistrict[];

  try {
    localStorage.setItem(key, JSON.stringify({ ts: Date.now(), data }));
  } catch {
    // ignore
  }
  return mergeDistrictList(sehirId, data, normalizeTr);
}

export async function fetchNetherlandsCities(): Promise<DiyanetDistrict[]> {
  return fetchDistricts(NETHERLANDS_CITY_ID);
}

export function formatDateDDMMYYYY(d: Date): string {
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const yyyy = d.getFullYear();
  return `${dd}.${mm}.${yyyy}`;
}

async function fetchWithTimeout(url: string, timeoutMs = 7000): Promise<Response> {
  const controller = new AbortController();
  const id = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { signal: controller.signal });
  } finally {
    window.clearTimeout(id);
  }
}

export async function fetchMonthlySchedule(
  ilceId: string,
  timeZone = 'Europe/Istanbul'
): Promise<DiyanetDaySchedule[]> {
  const key = `${LS_SCHEDULE_PREFIX}${ilceId}`;
  const todayStr = formatDateDDMMYYYY(getNowInTimeZone(timeZone));

  let staleFallback: DiyanetDaySchedule[] | null = null;

  try {
    const cached = localStorage.getItem(key);
    if (cached) {
      const parsed = JSON.parse(cached) as { ts: number; data: DiyanetDaySchedule[] };
      if (Array.isArray(parsed.data) && parsed.data.length > 0) {
        staleFallback = parsed.data;
        const hasToday = parsed.data.some((row) => row.MiladiTarihKisa === todayStr);
        if (hasToday) {
          return parsed.data;
        }
      }
    }
  } catch {
    // ignore
  }

  try {
    const res = await fetchWithTimeout(`${API_BASE}/vakitler/${ilceId}`, 8000);
    if (!res.ok) throw new Error('Diyanet vakit verisi alınamadı');
    const data = (await res.json()) as DiyanetDaySchedule[];

    try {
      localStorage.setItem(key, JSON.stringify({ ts: Date.now(), data }));
    } catch {
      // ignore
    }
    return data;
  } catch (err) {
    if (staleFallback) {
      return staleFallback;
    }
    throw err;
  }
}

export function findDaySchedules(
  schedule: DiyanetDaySchedule[],
  now: Date
): {
  today: DiyanetDaySchedule;
  tomorrow: DiyanetDaySchedule | null;
  yesterday: DiyanetDaySchedule | null;
  isExactToday: boolean;
} {
  const todayStr = formatDateDDMMYYYY(now);
  const tom = new Date(now);
  tom.setDate(tom.getDate() + 1);
  const tomStr = formatDateDDMMYYYY(tom);
  const yes = new Date(now);
  yes.setDate(yes.getDate() - 1);
  const yesStr = formatDateDDMMYYYY(yes);

  const exactToday = schedule.find((d) => d.MiladiTarihKisa === todayStr);
  const today = exactToday || schedule[0];
  const tomorrow = schedule.find((d) => d.MiladiTarihKisa === tomStr) || null;
  const yesterday = schedule.find((d) => d.MiladiTarihKisa === yesStr) || null;

  return { today, tomorrow, yesterday, isExactToday: Boolean(exactToday) };
}

export interface GeocodeInput {
  countryCode: string;
  provinceName: string;
  districtCandidates: string[];
}

/**
 * Pure, deterministic resolver that maps reverse-geocoded TR/NL address candidates
 * onto the exact Diyanet city/district (including merged metropolitan districts & Dutch aliases).
 */
export function resolveNetherlandsFromGeocode(
  districtCandidates: string[],
  nlCities: DiyanetDistrict[]
): SavedLocation {
  let matchedNl: DiyanetDistrict | undefined;
  let displayOverride: string | null = null;

  for (const cand of districtCandidates) {
    const rawNorm = normalizeTr(cand).replace(/^GEMEENTE\s+/, '').trim();
    if (!rawNorm) continue;
    const aliased = normalizeTr(NL_ALIASES[rawNorm] || rawNorm);

    if (rawNorm === 'DEN BOSCH' || rawNorm === 'S HERTOGENBOSCH' || rawNorm === 'S-HERTOGENBOSCH') {
      displayOverride = 'DEN BOSCH';
    }

    matchedNl =
      nlCities.find((d) => normalizeTr(d.IlceAdi) === aliased) ||
      nlCities.find((d) => normalizeTr(d.IlceAdi) === rawNorm) ||
      nlCities.find((d) => {
        const dNorm = normalizeTr(d.IlceAdi);
        return dNorm.startsWith(aliased + ' ') || dNorm.startsWith(aliased + '-') || dNorm.startsWith(aliased + '(');
      });
    if (matchedNl) break;
  }

  if (!matchedNl) {
    matchedNl = nlCities.find((d) => normalizeTr(d.IlceAdi) === 'AMSTERDAM') || nlCities[0];
  }

  return {
    ulkeKodu: 'NL',
    sehirId: NETHERLANDS_CITY_ID,
    sehirAdi: 'HOLLANDA',
    ilceId: matchedNl.IlceID,
    ilceAdi: (displayOverride || matchedNl.IlceAdi).trim(),
    source: 'gps',
  };
}

export function resolveTurkeyDistrictFromGeocode(
  matchedCity: DiyanetCity,
  districtCandidates: string[],
  mergedDistricts: DiyanetDistrict[]
): SavedLocation {
  let matchedDistrict: DiyanetDistrict | undefined;

  for (const cand of districtCandidates) {
    const normCand = normalizeTr(cand)
      .replace(/\s+ILCESI$/, '')
      .replace(/\s+MAHALLESI$/, '')
      .trim();
    if (!normCand) continue;

    matchedDistrict =
      mergedDistricts.find((d) => normalizeTr(d.IlceAdi) === normCand) ||
      mergedDistricts.find((d) => normCand.split(' ').includes(normalizeTr(d.IlceAdi)));
    if (matchedDistrict) break;
  }

  if (!matchedDistrict) {
    matchedDistrict =
      mergedDistricts.find((d) => normalizeTr(d.IlceAdi) === normalizeTr(matchedCity.SehirAdi)) ||
      mergedDistricts.find((d) => normalizeTr(d.IlceAdi) === 'MERKEZ') ||
      mergedDistricts[0];
  }

  return {
    ulkeKodu: 'TR',
    sehirId: matchedCity.SehirID,
    sehirAdi: matchedCity.SehirAdi,
    ilceId: matchedDistrict.IlceID,
    ilceAdi: matchedDistrict.IlceAdi.trim(),
    source: 'gps',
  };
}

async function getAccuratePosition(): Promise<GeolocationPosition> {
  // Try pinpoint GPS first, fall back to network/cell positioning if high-accuracy times out indoors
  try {
    return await new Promise<GeolocationPosition>((resolve, reject) => {
      navigator.geolocation.getCurrentPosition(resolve, reject, {
        enableHighAccuracy: true,
        timeout: 9000,
        maximumAge: 60000,
      });
    });
  } catch (err) {
    const geoErr = err as GeolocationPositionError | undefined;
    if (geoErr && geoErr.code === 1) {
      // PERMISSION_DENIED — do not retry
      throw err;
    }
    return await new Promise<GeolocationPosition>((resolve, reject) => {
      navigator.geolocation.getCurrentPosition(resolve, reject, {
        enableHighAccuracy: false,
        timeout: 8000,
        maximumAge: 180000,
      });
    });
  }
}

/**
 * Uses high-accuracy browser Geolocation + reverse geocoding (Nominatim zoom=14, fallback BigDataCloud)
 * to accurately match the user's exact district/city in Türkiye or Hollanda to Diyanet's ID.
 */
export async function detectLocationByGPS(): Promise<SavedLocation> {
  if (!('geolocation' in navigator)) {
    throw new Error('Tarayıcı konum özelliğini desteklemiyor.');
  }

  const pos = await getAccuratePosition();
  const { latitude, longitude } = pos.coords;

  let countryCode = '';
  let provinceName = '';
  let districtCandidates: string[] = [];

  try {
    const nomRes = await fetchWithTimeout(
      `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&zoom=14&accept-language=tr`,
      5000
    );
    if (nomRes.ok) {
      const nom = await nomRes.json();
      const addr = nom.address || {};
      countryCode = (addr.country_code || '').toUpperCase();
      provinceName = addr.province || addr.state || addr.city || '';
      districtCandidates = [
        addr.town,
        addr.city_district,
        addr.county,
        addr.municipality,
        addr.city,
        addr.village,
        addr.suburb,
      ].filter(Boolean);
    }
  } catch {
    // Fast failover to BigDataCloud below
  }

  if (!countryCode || (!provinceName && districtCandidates.length === 0)) {
    const bdcRes = await fetchWithTimeout(
      `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${latitude}&longitude=${longitude}&localityLanguage=tr`,
      5000
    );
    if (bdcRes.ok) {
      const bdc = await bdcRes.json();
      countryCode = (bdc.countryCode || countryCode || '').toUpperCase();
      provinceName = bdc.principalSubdivision || bdc.city || provinceName;
      districtCandidates = [bdc.locality, bdc.city, ...districtCandidates].filter(Boolean);
    }
  }

  if (countryCode === 'NL') {
    const nlCities = await fetchNetherlandsCities();
    const loc = resolveNetherlandsFromGeocode(districtCandidates, nlCities);
    saveLocation(loc);
    return loc;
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
    throw new Error(`"${provinceName}" desteklenen ülkelerle (Türkiye / Hollanda) eşleştirilemedi.`);
  }

  const mergedDistricts = await fetchDistricts(matchedCity.SehirID);
  const loc = resolveTurkeyDistrictFromGeocode(matchedCity, districtCandidates, mergedDistricts);
  saveLocation(loc);
  return loc;
}
