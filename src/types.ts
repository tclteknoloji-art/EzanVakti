export interface DiyanetCity {
  SehirAdi: string;
  SehirAdiEn: string;
  SehirID: string;
}

export interface DiyanetDistrict {
  IlceAdi: string;
  IlceAdiEn: string;
  IlceID: string;
}

export interface DiyanetDaySchedule {
  MiladiTarihKisa: string;   // "12.12.2026"
  MiladiTarihUzun: string;   // "12 Aralık 2026 Cumartesi"
  HicriTarihUzun: string;    // "3 Recep 1448"
  Imsak: string;             // "06:41"
  Gunes: string;             // "08:13"
  Ogle: string;              // "13:04"
  Ikindi: string;            // "15:23"
  Aksam: string;             // "17:44"
  Yatsi: string;             // "19:10"
}

export type CountryCode = 'TR' | 'NL';

export interface SavedLocation {
  ulkeKodu?: CountryCode;
  sehirId: string;
  sehirAdi: string;
  ilceId: string;
  ilceAdi: string;
  source: 'gps' | 'manual';
}

export type PrayerKey = 'imsak' | 'gunes' | 'ogle' | 'ikindi' | 'aksam' | 'yatsi';

export interface PrayerSlot {
  key: PrayerKey;
  label: string;
  startStr: string;
  endStr: string;
  startSec: number;
  endSec: number;
  durationSec: number;
}

export type UrgencyLevel = 'normal' | 'warning' | 'urgent' | 'kerahat';

export interface ArcTheme {
  level: UrgencyLevel;
  arcColor: string;
  arcDark: string;
  arcGlow: string;
  ambientRadial: string;
  accentText: string;
  badgeBg: string;
  badgeText: string;
  badgeBorder: string;
  rowBg: string;
  activeNeuBg: string;
  rowBorder: string;
  dotColor: string;
  metaThemeColor: string;
  pulse: boolean;
}

export interface LivePrayerState {
  today: DiyanetDaySchedule;
  slots: PrayerSlot[];
  activeIdx: number;
  isPreImsak: boolean;
  active: PrayerSlot;
  next: PrayerSlot;
  isKerahat: boolean;
  kerahatLabel: string;
  kerahatRemainingMin: number;
  statusHeading: string;
  countdownHHMMSS: string;
  remainingTotalMin: number;
  remainingSec: number;
  progress: number; // 0..100
  theme: ArcTheme;
}
