import { describe, expect, it } from 'vitest';
import {
  mergeDistrictList,
  QUICK_SEARCH_PLACES,
  TR_EXTRA_DISTRICTS,
} from '../src/data/locations';
import {
  normalizeTr,
  resolveNetherlandsFromGeocode,
  resolveTurkeyDistrictFromGeocode,
} from '../src/api/diyanet';
import type { DiyanetCity, DiyanetDistrict } from '../src/types';

// Official Diyanet Istanbul list (19 items returned by API)
const OFFICIAL_ISTANBUL: DiyanetDistrict[] = [
  { IlceAdi: 'ARNAVUTKOY', IlceAdiEn: 'ARNAVUTKOY', IlceID: '17864' },
  { IlceAdi: 'AVCILAR', IlceAdiEn: 'AVCILAR', IlceID: '17865' },
  { IlceAdi: 'BAŞAKŞEHİR', IlceAdiEn: 'BASAKSEHIR', IlceID: '17866' },
  { IlceAdi: 'BEYLİKDÜZÜ', IlceAdiEn: 'BEYLIKDUZU', IlceID: '17867' },
  { IlceAdi: 'BÜYÜKÇEKMECE', IlceAdiEn: 'BUYUKCEKMECE', IlceID: '9536' },
  { IlceAdi: 'ÇATALCA', IlceAdiEn: 'CATALCA', IlceID: '9537' },
  { IlceAdi: 'ÇEKMEKÖY', IlceAdiEn: 'CEKMEKOY', IlceID: '17869' },
  { IlceAdi: 'ESENYURT', IlceAdiEn: 'ESENYURT', IlceID: '17870' },
  { IlceAdi: 'İSTANBUL', IlceAdiEn: 'ISTANBUL', IlceID: '9541' },
  { IlceAdi: 'KARTAL', IlceAdiEn: 'KARTAL', IlceID: '9544' },
  { IlceAdi: 'KÜÇÜKÇEKMECE', IlceAdiEn: 'KUCUKCEKMECE', IlceID: '9542' },
  { IlceAdi: 'MALTEPE', IlceAdiEn: 'MALTEPE', IlceID: '9543' },
  { IlceAdi: 'PENDİK', IlceAdiEn: 'PENDIK', IlceID: '9545' },
  { IlceAdi: 'SANCAKTEPE', IlceAdiEn: 'SANCAKTEPE', IlceID: '17871' },
  { IlceAdi: 'ŞİLE', IlceAdiEn: 'SILE', IlceID: '9548' },
  { IlceAdi: 'SİLİVRİ', IlceAdiEn: 'SILIVRI', IlceID: '9540' },
  { IlceAdi: 'SULTANBEYLİ', IlceAdiEn: 'SULTANBEYLI', IlceID: '9546' },
  { IlceAdi: 'SULTANGAZİ', IlceAdiEn: 'SULTANGAZI', IlceID: '17873' },
  { IlceAdi: 'TUZLA', IlceAdiEn: 'TUZLA', IlceID: '9547' },
];

const ISTANBUL_CITY: DiyanetCity = {
  SehirAdi: 'İSTANBUL',
  SehirAdiEn: 'ISTANBUL',
  SehirID: '539',
};

const SAMPLE_NL_CITIES: DiyanetDistrict[] = [
  { IlceAdi: 'AMSTERDAM', IlceAdiEn: 'AMSTERDAM', IlceID: '13976' },
  { IlceAdi: 'ROTTERDAM', IlceAdiEn: 'ROTTERDAM', IlceID: '13980' },
  { IlceAdi: 'DEN HAAG', IlceAdiEn: 'DEN HAAG', IlceID: '13977' },
  { IlceAdi: 'UTRECHT', IlceAdiEn: 'UTRECHT', IlceID: '13975' },
  { IlceAdi: 'EINDHOVEN', IlceAdiEn: 'EINDHOVEN', IlceID: '13978' },
  { IlceAdi: 'ALMERE-STAD', IlceAdiEn: 'ALMERE-STAD', IlceID: '13906' },
  { IlceAdi: 'ALMERE-HAVEN', IlceAdiEn: 'ALMERE-HAVEN', IlceID: '13902' },
  { IlceAdi: 'S-HERTOGENBOSCH', IlceAdiEn: 'S-HERTOGENBOSCH', IlceID: '13886' },
  { IlceAdi: 'HOOFDDORP', IlceAdiEn: 'HOOFDDORP', IlceID: '13931' },
  { IlceAdi: 'ZAANDAM', IlceAdiEn: 'ZAANDAM', IlceID: '13712' },
  { IlceAdi: 'ZAANSTAD', IlceAdiEn: 'ZAANSTAD', IlceID: '13730' },
  { IlceAdi: 'CAPELLE AAN DEN LJSSEL', IlceAdiEn: 'CAPELLE AAN DEN LJSSEL', IlceID: '13914' },
  { IlceAdi: 'RIJSWIJK (Z-H)', IlceAdiEn: 'RIJSWIJK (Z-H)', IlceID: '13759' },
];

describe('QA: Türkiye İl / İlçe / Semt Doğruluğu', () => {
  const mergedIstanbul = mergeDistrictList('539', OFFICIAL_ISTANBUL, normalizeTr);

  it('İstanbul tüm 39 ilçeyi (Bağcılar, Avcılar, Kadıköy, Beşiktaş vb.) eksiksiz içerir', () => {
    const names = mergedIstanbul.map((d) => normalizeTr(d.IlceAdi));
    const required = [
      'ADALAR', 'ARNAVUTKOY', 'ATASEHIR', 'AVCILAR', 'BAGCILAR', 'BAHCELIEVLER',
      'BAKIRKOY', 'BASAKSEHIR', 'BAYRAMPASA', 'BESIKTAS', 'BEYKOZ', 'BEYLIKDUZU',
      'BEYOGLU', 'BUYUKCEKMECE', 'CATALCA', 'CEKMEKOY', 'ESENLER', 'ESENYURT',
      'EYUPSULTAN', 'FATIH', 'GAZIOSMANPASA', 'GUNGOREN', 'KADIKOY', 'KAGITHANE',
      'KARTAL', 'KUCUKCEKMECE', 'MALTEPE', 'PENDIK', 'SANCAKTEPE', 'SARIYER',
      'SILE', 'SILIVRI', 'SISLI', 'SULTANBEYLI', 'SULTANGAZI', 'TUZLA',
      'UMRANIYE', 'USKUDAR', 'ZEYTINBURNU',
    ];
    for (const req of required) {
      expect(names, `İstanbul eksik ilçe: ${req}`).toContain(req);
    }
    // Bağcılar -> 9541 (İstanbul Merkez), Avcılar -> 17865 (Avcılar)
    expect(mergedIstanbul.find((d) => normalizeTr(d.IlceAdi) === 'BAGCILAR')?.IlceID).toBe('9541');
    expect(mergedIstanbul.find((d) => normalizeTr(d.IlceAdi) === 'AVCILAR')?.IlceID).toBe('17865');
    // Arnavutköy yazım düzeltmesi
    expect(mergedIstanbul.find((d) => d.IlceID === '17864')?.IlceAdi).toBe('ARNAVUTKÖY');
  });

  it('Ankara, İzmir, Bursa, Antalya, Konya merkez ilçeleri tanımlıdır', () => {
    expect(TR_EXTRA_DISTRICTS['506'].map((d) => d.label)).toContain('ÇANKAYA');
    expect(TR_EXTRA_DISTRICTS['506'].map((d) => d.label)).toContain('KEÇİÖREN');
    expect(TR_EXTRA_DISTRICTS['540'].map((d) => d.label)).toContain('KONAK');
    expect(TR_EXTRA_DISTRICTS['540'].map((d) => d.label)).toContain('KARŞIYAKA');
    expect(TR_EXTRA_DISTRICTS['520'].map((d) => d.label)).toContain('NİLÜFER');
    expect(TR_EXTRA_DISTRICTS['507'].map((d) => d.label)).toContain('MURATPAŞA');
    expect(TR_EXTRA_DISTRICTS['552'].map((d) => d.label)).toContain('SELÇUKLU');
  });

  it('Semt aramaları (Güneşli, Florya, Taksim, Kızılay, Alsancak) doğru ilçeyi bulur', () => {
    const searchTR = (term: string) => {
      const q = normalizeTr(term);
      return QUICK_SEARCH_PLACES.filter(
        (p) =>
          p.country === 'TR' &&
          (normalizeTr(p.label).includes(q) ||
            normalizeTr(p.ilceAdi).includes(q) ||
            p.keywords.some((k) => normalizeTr(k).includes(q)))
      );
    };

    expect(searchTR('bağcılar')[0]?.ilceAdi).toBe('BAĞCILAR');
    expect(searchTR('avcılar')[0]?.ilceAdi).toBe('AVCILAR');
    expect(searchTR('güneşli')[0]?.ilceAdi).toBe('BAĞCILAR');
    expect(searchTR('florya')[0]?.ilceAdi).toBe('BAKIRKÖY');
    expect(searchTR('taksim')[0]?.ilceAdi).toBe('BEYOĞLU');
    expect(searchTR('kızılay')[0]?.ilceAdi).toBe('ÇANKAYA');
    expect(searchTR('alsancak')[0]?.ilceAdi).toBe('KONAK');
  });

  it('GPS doğrulaması İstanbul Bağcılar, Avcılar ve Kadıköy için birebir doğru ilçeyi seçer', () => {
    const bagcilar = resolveTurkeyDistrictFromGeocode(
      ISTANBUL_CITY,
      ['Bağcılar', 'İstanbul'],
      mergedIstanbul
    );
    expect(bagcilar.ilceAdi).toBe('BAĞCILAR');
    expect(bagcilar.ilceId).toBe('9541');

    const avcilar = resolveTurkeyDistrictFromGeocode(
      ISTANBUL_CITY,
      ['Avcılar', 'Merkez Mahallesi', 'İstanbul'],
      mergedIstanbul
    );
    expect(avcilar.ilceAdi).toBe('AVCILAR');
    expect(avcilar.ilceId).toBe('17865');

    const kadikoy = resolveTurkeyDistrictFromGeocode(
      ISTANBUL_CITY,
      ['Kadıköy', 'Caferağa', 'İstanbul'],
      mergedIstanbul
    );
    expect(kadikoy.ilceAdi).toBe('KADIKÖY');
    expect(kadikoy.ilceId).toBe('9541');
  });
});

describe('QA: Hollanda Şehir / Semt & GPS Doğruluğu', () => {
  const mergedNl = mergeDistrictList('721', SAMPLE_NL_CITIES, normalizeTr);

  it('Hollanda GPS çözümlemesi Gemeente, Lahey, Den Bosch, Almere, Schiphol ve Capelle için doğru ID verir', () => {
    expect(resolveNetherlandsFromGeocode(['Gemeente Amsterdam', 'Centrum'], mergedNl)).toMatchObject({
      ulkeKodu: 'NL',
      ilceId: '13976',
      ilceAdi: 'AMSTERDAM',
    });

    expect(resolveNetherlandsFromGeocode(["'s-Gravenhage", 'Scheveningen'], mergedNl)).toMatchObject({
      ulkeKodu: 'NL',
      ilceId: '13977',
      ilceAdi: 'DEN HAAG',
    });

    expect(resolveNetherlandsFromGeocode(["'s-Hertogenbosch"], mergedNl)).toMatchObject({
      ulkeKodu: 'NL',
      ilceId: '13886',
      ilceAdi: 'DEN BOSCH',
    });

    expect(resolveNetherlandsFromGeocode(['Almere'], mergedNl)).toMatchObject({
      ulkeKodu: 'NL',
      ilceId: '13906',
      ilceAdi: 'ALMERE-STAD',
    });

    expect(resolveNetherlandsFromGeocode(['Schiphol', 'Haarlemmermeer'], mergedNl)).toMatchObject({
      ulkeKodu: 'NL',
      ilceId: '13931',
      ilceAdi: 'HOOFDDORP',
    });

    expect(resolveNetherlandsFromGeocode(['Capelle aan den IJssel'], mergedNl)).toMatchObject({
      ulkeKodu: 'NL',
      ilceId: '13914',
    });

    expect(resolveNetherlandsFromGeocode(['Rijswijk'], mergedNl)).toMatchObject({
      ulkeKodu: 'NL',
      ilceId: '13759',
    });
  });

  it('Hollanda hızlı semt/alias aramaları (Lahey, Den Bosch, Schiphol, Almere) çalışır', () => {
    const searchNL = (term: string) => {
      const q = normalizeTr(term);
      return QUICK_SEARCH_PLACES.filter(
        (p) =>
          p.country === 'NL' &&
          (normalizeTr(p.label).includes(q) ||
            normalizeTr(p.ilceAdi).includes(q) ||
            p.keywords.some((k) => normalizeTr(k).includes(q)))
      );
    };

    expect(searchNL('lahey')[0]?.ilceId).toBe('13977');
    expect(searchNL('den bosch')[0]?.ilceId).toBe('13886');
    expect(searchNL('schiphol')[0]?.ilceId).toBe('13931');
    expect(searchNL('almere')[0]?.ilceId).toBe('13906');
  });
});
