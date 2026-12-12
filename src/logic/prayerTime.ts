import type {
  ArcTheme,
  DiyanetDaySchedule,
  LivePrayerState,
  PrayerKey,
  PrayerSlot,
} from '../types';

const PRAYER_META: { key: PrayerKey; field: keyof DiyanetDaySchedule; label: string }[] = [
  { key: 'imsak', field: 'Imsak', label: 'İmsak' },
  { key: 'gunes', field: 'Gunes', label: 'Güneş' },
  { key: 'ogle', field: 'Ogle', label: 'Öğle' },
  { key: 'ikindi', field: 'Ikindi', label: 'İkindi' },
  { key: 'aksam', field: 'Aksam', label: 'Akşam' },
  { key: 'yatsi', field: 'Yatsi', label: 'Yatsı' },
];

const KERAHAT_MINUTES = 45;

export function parseHHMMToSec(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number);
  return (h * 60 + m) * 60;
}

export function formatHHMMSS(totalSec: number): string {
  const safe = Math.max(0, Math.floor(totalSec));
  const h = Math.floor(safe / 3600);
  const m = Math.floor((safe % 3600) / 60);
  const s = safe % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function lerp(a: number, b: number, t: number): number {
  return Math.round(a + (b - a) * Math.min(1, Math.max(0, t)));
}

function rgbToHex(r: number, g: number, b: number): string {
  return '#' + [r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('');
}

/**
 * Smoothly transitions arc color as the current prayer window nears its end:
 * - Normal: Cyan (#22D3EE)
 * - Warning (last 30 min or >70% elapsed): Amber/Orange (#F59E0B -> #F97316)
 * - Urgent (last 15 min or >86% elapsed): Vivid Red (#EF4444 -> #DC2626)
 * - Kerahat: Deep Burgundy / Tam Bordo (#9F1239 / #881337)
 */
export function computeArcTheme(
  isKerahat: boolean,
  remainingSec: number,
  progress: number
): ArcTheme {
  if (isKerahat) {
    return {
      level: 'kerahat',
      arcColor: '#BE123C',
      arcDark: '#881337',
      arcGlow: 'rgba(159, 18, 57, 0.72)',
      ambientRadial: 'radial-gradient(circle at 50% 24%, rgba(159, 18, 57, 0.28) 0%, rgba(20, 22, 27, 0) 68%)',
      accentText: '#FDA4AF',
      badgeBg: 'rgba(136, 19, 55, 0.55)',
      badgeText: '#FECDD3',
      badgeBorder: 'rgba(225, 29, 72, 0.6)',
      rowBg: 'rgba(136, 19, 55, 0.30)',
      activeNeuBg: 'linear-gradient(145deg, #5c0c23, #330613)',
      rowBorder: 'rgba(225, 29, 72, 0.55)',
      dotColor: '#E11D48',
      metaThemeColor: '#1C0D12',
      pulse: false,
    };
  }

  const remainingMin = remainingSec / 60;

  // Urgent red zone: <= 15 min left OR >= 86% of slot elapsed
  if (remainingMin <= 15 || progress >= 86) {
    const t = Math.min(1, Math.max(0, (15 - remainingMin) / 10));
    const r = lerp(239, 220, t);
    const g = lerp(68, 38, t);
    const b = lerp(68, 38, t);
    const hex = rgbToHex(r, g, b);
    return {
      level: 'urgent',
      arcColor: hex,
      arcDark: '#991B1B',
      arcGlow: `rgba(${r}, ${g}, ${b}, 0.62)`,
      ambientRadial: `radial-gradient(circle at 50% 24%, rgba(${r}, ${g}, ${b}, 0.20) 0%, rgba(20, 22, 27, 0) 65%)`,
      accentText: '#FCA5A5',
      badgeBg: 'rgba(127, 29, 29, 0.48)',
      badgeText: '#FECACA',
      badgeBorder: 'rgba(239, 68, 68, 0.5)',
      rowBg: 'rgba(239, 68, 68, 0.16)',
      activeNeuBg: 'linear-gradient(145deg, #4c1111, #2a0808)',
      rowBorder: 'rgba(239, 68, 68, 0.5)',
      dotColor: '#EF4444',
      metaThemeColor: '#1B1113',
      pulse: remainingMin <= 5,
    };
  }

  // Warning amber-orange zone: 15..35 min left OR 68..86% elapsed
  if (remainingMin <= 35 || progress >= 68) {
    const t = Math.min(1, Math.max(0, (35 - remainingMin) / 20));
    const r = lerp(245, 249, t);
    const g = lerp(158, 115, t);
    const b = lerp(11, 22, t);
    const hex = rgbToHex(r, g, b);
    return {
      level: 'warning',
      arcColor: hex,
      arcDark: '#C2410C',
      arcGlow: `rgba(${r}, ${g}, ${b}, 0.52)`,
      ambientRadial: `radial-gradient(circle at 50% 24%, rgba(${r}, ${g}, ${b}, 0.16) 0%, rgba(20, 22, 27, 0) 65%)`,
      accentText: '#FDBA74',
      badgeBg: 'rgba(120, 53, 15, 0.45)',
      badgeText: '#FDE68A',
      badgeBorder: 'rgba(249, 115, 22, 0.45)',
      rowBg: 'rgba(245, 158, 11, 0.14)',
      activeNeuBg: 'linear-gradient(145deg, #431e09, #291105)',
      rowBorder: 'rgba(249, 115, 22, 0.48)',
      dotColor: '#F97316',
      metaThemeColor: '#14161B',
      pulse: false,
    };
  }

  // Normal cyan zone
  const t = Math.max(0, (progress - 45) / 23);
  const r = lerp(34, 56, t);
  const g = lerp(211, 189, t);
  const b = lerp(238, 248, t);
  const hex = rgbToHex(r, g, b);
  return {
    level: 'normal',
    arcColor: hex,
    arcDark: '#0E7490',
    arcGlow: 'rgba(34, 211, 238, 0.50)',
    ambientRadial: 'radial-gradient(circle at 50% 24%, rgba(34, 211, 238, 0.13) 0%, rgba(20, 22, 27, 0) 65%)',
    accentText: '#67E8F9',
    badgeBg: 'rgba(8, 51, 68, 0.48)',
    badgeText: '#A5F3FC',
    badgeBorder: 'rgba(34, 211, 238, 0.36)',
    rowBg: 'rgba(34, 211, 238, 0.12)',
    activeNeuBg: 'linear-gradient(145deg, #0e3a47, #09242d)',
    rowBorder: 'rgba(34, 211, 238, 0.45)',
    dotColor: '#22D3EE',
    metaThemeColor: '#14161B',
    pulse: false,
  };
}

export function buildLivePrayerState(
  today: DiyanetDaySchedule,
  tomorrow: DiyanetDaySchedule | null,
  yesterday: DiyanetDaySchedule | null,
  now: Date
): LivePrayerState {
  const nowSec = now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds();
  const nextDayImsakStr = tomorrow ? tomorrow.Imsak : today.Imsak;

  const starts = PRAYER_META.map((m) => parseHHMMToSec(today[m.field]));

  const slots: PrayerSlot[] = PRAYER_META.map((m, i) => {
    const startSec = starts[i];
    const endSec = i < 5 ? starts[i + 1] : parseHHMMToSec(nextDayImsakStr) + 86400;
    return {
      key: m.key,
      label: m.label,
      startStr: today[m.field],
      endStr: i < 5 ? today[PRAYER_META[i + 1].field] : nextDayImsakStr,
      startSec,
      endSec,
      durationSec: endSec - startSec,
    };
  });

  // Determine active prayer slot
  let activeIdx = 5; // Default to Yatsı (before today's Imsak -> ongoing from yesterday's Yatsı)
  let effectiveNowSec = nowSec;
  let activeStartSec = slots[5].startSec;
  let activeEndSec = slots[5].endSec;

  if (nowSec < starts[0]) {
    // Between 00:00 and Imsak -> still in yesterday's Yatsı
    activeIdx = 5;
    const prevYatsiStr = yesterday ? yesterday.Yatsi : today.Yatsi;
    activeStartSec = parseHHMMToSec(prevYatsiStr) - 86400;
    activeEndSec = starts[0];
    effectiveNowSec = nowSec;
  } else {
    for (let i = 0; i < 6; i++) {
      if (nowSec >= slots[i].startSec && nowSec < slots[i].endSec) {
        activeIdx = i;
        activeStartSec = slots[i].startSec;
        activeEndSec = slots[i].endSec;
        effectiveNowSec = nowSec;
        break;
      }
    }
  }

  const active = slots[activeIdx];
  const next = slots[(activeIdx + 1) % 6];

  // Check Kerahat windows:
  // 1) Sabah Kerahati: Gunes .. Gunes + 45 min
  // 2) Istiva Kerahati: Ogle - 45 min .. Ogle
  // 3) Isfirar Kerahati: Aksam - 45 min .. Aksam
  const gunesSec = starts[1];
  const ogleSec = starts[2];
  const aksamSec = starts[4];
  const kerahatSec = KERAHAT_MINUTES * 60;

  let isKerahat = false;
  let kerahatLabel = '';
  let kerahatRemainingMin = 0;

  if (nowSec >= gunesSec && nowSec < gunesSec + kerahatSec) {
    isKerahat = true;
    kerahatLabel = 'Kerahat Vakti · Güneş Doğuşu';
    kerahatRemainingMin = Math.ceil((gunesSec + kerahatSec - nowSec) / 60);
  } else if (nowSec >= ogleSec - kerahatSec && nowSec < ogleSec) {
    isKerahat = true;
    kerahatLabel = 'Kerahat Vakti · Öğle Öncesi';
    kerahatRemainingMin = Math.ceil((ogleSec - nowSec) / 60);
  } else if (nowSec >= aksamSec - kerahatSec && nowSec < aksamSec) {
    isKerahat = true;
    kerahatLabel = 'Kerahat Vakti · Gün Batımı';
    kerahatRemainingMin = Math.ceil((aksamSec - nowSec) / 60);
  }

  const totalSlotDur = Math.max(1, activeEndSec - activeStartSec);
  const remainingSec = Math.max(0, activeEndSec - effectiveNowSec);
  const elapsedSec = Math.max(0, effectiveNowSec - activeStartSec);
  const progress = Math.min(100, Math.max(0, (elapsedSec / totalSlotDur) * 100));

  // During Sabah Kerahati (first 45 min after Gunes), show countdown to Kerahat exit if desired,
  // while still clearly showing active slot progress & next prayer (Öğle).
  const displayRemainingSec =
    isKerahat && activeIdx === 1 && nowSec < gunesSec + kerahatSec
      ? gunesSec + kerahatSec - nowSec
      : remainingSec;

  const displayProgress =
    isKerahat && activeIdx === 1 && nowSec < gunesSec + kerahatSec
      ? Math.min(100, Math.max(0, ((nowSec - gunesSec) / kerahatSec) * 100))
      : progress;

  const theme = computeArcTheme(isKerahat, remainingSec, progress);

  const statusHeading = isKerahat
    ? kerahatLabel
    : activeIdx === 1
      ? 'İşrak / Duha Vakti'
      : `${active.label} Vakti`;

  const isPreImsak = nowSec < starts[0];

  return {
    today,
    slots,
    activeIdx,
    isPreImsak,
    active,
    next,
    isKerahat,
    kerahatLabel,
    kerahatRemainingMin,
    statusHeading,
    countdownHHMMSS: formatHHMMSS(displayRemainingSec),
    remainingTotalMin: Math.ceil(displayRemainingSec / 60),
    remainingSec,
    progress: displayProgress,
    theme,
  };
}
