import type { CountryCode, DiyanetDistrict } from '../types';

export interface ExtraDistrict {
  label: string;
  ilceId: string;
}

export interface QuickPlace {
  country: CountryCode;
  label: string;
  subtitle: string;
  sehirId: string;
  sehirAdi: string;
  ilceId: string;
  ilceAdi: string;
  keywords: string[];
}

/**
 * Diyanet API groups central districts of Turkish metropolitan provinces (Büyükşehirler)
 * under the province center's IlceID because they share identical astronomical prayer times.
 * This table restores ALL missing central districts so users can search and see their exact district
 * (e.g. Bağcılar, Kadıköy, Beşiktaş, Çankaya, Konak, Nilüfer) while using the official Diyanet IlceID.
 */
export const TR_EXTRA_DISTRICTS: Record<string, ExtraDistrict[]> = {
  // İSTANBUL (539) — Merkez IlceID: 9541 (Avcılar 17865, Başakşehir, Esenyurt vb. zaten API'de var)
  '539': [
    { label: 'ADALAR', ilceId: '9541' },
    { label: 'ATAŞEHİR', ilceId: '9541' },
    { label: 'BAĞCILAR', ilceId: '9541' },
    { label: 'BAHÇELİEVLER', ilceId: '9541' },
    { label: 'BAKIRKÖY', ilceId: '9541' },
    { label: 'BAYRAMPAŞA', ilceId: '9541' },
    { label: 'BEŞİKTAŞ', ilceId: '9541' },
    { label: 'BEYKOZ', ilceId: '9541' },
    { label: 'BEYOĞLU', ilceId: '9541' },
    { label: 'ESENLER', ilceId: '9541' },
    { label: 'EYÜPSULTAN', ilceId: '9541' },
    { label: 'FATİH', ilceId: '9541' },
    { label: 'GAZİOSMANPAŞA', ilceId: '9541' },
    { label: 'GÜNGÖREN', ilceId: '9541' },
    { label: 'KADIKÖY', ilceId: '9541' },
    { label: 'KAĞITHANE', ilceId: '9541' },
    { label: 'SARIYER', ilceId: '9541' },
    { label: 'ŞİŞLİ', ilceId: '9541' },
    { label: 'ÜMRANİYE', ilceId: '9541' },
    { label: 'ÜSKÜDAR', ilceId: '9541' },
    { label: 'ZEYTİNBURNU', ilceId: '9541' },
  ],
  // ANKARA (506) — Merkez IlceID: 9206
  '506': [
    { label: 'ALTINDAĞ', ilceId: '9206' },
    { label: 'ÇANKAYA', ilceId: '9206' },
    { label: 'ETİMESGUT', ilceId: '9206' },
    { label: 'GÖLBAŞI', ilceId: '9206' },
    { label: 'KEÇİÖREN', ilceId: '9206' },
    { label: 'MAMAK', ilceId: '9206' },
    { label: 'PURSAKLAR', ilceId: '9206' },
    { label: 'SİNCAN', ilceId: '9206' },
    { label: 'YENİMAHALLE', ilceId: '9206' },
  ],
  // İZMİR (540) — Merkez IlceID: 9560
  '540': [
    { label: 'BALÇOVA', ilceId: '9560' },
    { label: 'BAYRAKLI', ilceId: '9560' },
    { label: 'BORNOVA', ilceId: '9560' },
    { label: 'BUCA', ilceId: '9560' },
    { label: 'ÇİĞLİ', ilceId: '9560' },
    { label: 'GAZİEMİR', ilceId: '9560' },
    { label: 'KARABAĞLAR', ilceId: '9560' },
    { label: 'KARŞIYAKA', ilceId: '9560' },
    { label: 'KONAK', ilceId: '9560' },
    { label: 'NARLIDERE', ilceId: '9560' },
  ],
  // BURSA (520) — Merkez IlceID: 9335
  '520': [
    { label: 'NİLÜFER', ilceId: '9335' },
    { label: 'OSMANGAZİ', ilceId: '9335' },
    { label: 'YILDIRIM', ilceId: '9335' },
  ],
  // ANTALYA (507) — Merkez IlceID: 9225
  '507': [
    { label: 'AKSU', ilceId: '9225' },
    { label: 'DÖŞEMEALTI', ilceId: '9225' },
    { label: 'KEPEZ', ilceId: '9225' },
    { label: 'KONYAALTI', ilceId: '9225' },
    { label: 'MURATPAŞA', ilceId: '9225' },
  ],
  // ADANA (500) — Merkez IlceID: 9146
  '500': [
    { label: 'ÇUKUROVA', ilceId: '9146' },
    { label: 'SARIÇAM', ilceId: '9146' },
    { label: 'SEYHAN', ilceId: '9146' },
    { label: 'YÜREĞİR', ilceId: '9146' },
  ],
  // KONYA (552) — Merkez IlceID: 9676
  '552': [
    { label: 'KARATAY', ilceId: '9676' },
    { label: 'MERAM', ilceId: '9676' },
    { label: 'SELÇUKLU', ilceId: '9676' },
  ],
  // GAZİANTEP (532) — Merkez IlceID: 9479
  '532': [
    { label: 'ŞAHİNBEY', ilceId: '9479' },
    { label: 'ŞEHİTKAMİL', ilceId: '9479' },
  ],
  // KOCAELİ (551) — Merkez IlceID: 9654
  '551': [
    { label: 'BAŞİSKELE', ilceId: '9654' },
    { label: 'İZMİT', ilceId: '9654' },
    { label: 'KARTEPE', ilceId: '9654' },
  ],
  // MERSİN (557) — Merkez IlceID: 9737
  '557': [
    { label: 'AKDENİZ', ilceId: '9737' },
    { label: 'MEZİTLİ', ilceId: '9737' },
    { label: 'TOROSLAR', ilceId: '9737' },
    { label: 'YENİŞEHİR', ilceId: '9737' },
  ],
  // KAYSERİ (546) — Merkez IlceID: 9620
  '546': [
    { label: 'KOCASİNAN', ilceId: '9620' },
    { label: 'MELİKGAZİ', ilceId: '9620' },
    { label: 'TALAS', ilceId: '9620' },
  ],
  // ESKİŞEHİR (531) — Merkez IlceID: 9470
  '531': [
    { label: 'ODUNPAZARI', ilceId: '9470' },
    { label: 'TEPEBAŞI', ilceId: '9470' },
  ],
  // SAMSUN (566) — Merkez IlceID: 9819
  '566': [
    { label: 'ATAKUM', ilceId: '9819' },
    { label: 'CANİK', ilceId: '9819' },
    { label: 'İLKADIM', ilceId: '9819' },
  ],
  // TRABZON (574) — Merkez IlceID: 9905
  '574': [
    { label: 'ORTAHİSAR', ilceId: '9905' },
  ],
  // DİYARBAKIR (525) — Merkez IlceID: 9402
  '525': [
    { label: 'BAĞLAR', ilceId: '9402' },
    { label: 'KAYAPINAR', ilceId: '9402' },
    { label: 'SUR', ilceId: '9402' },
    { label: 'YENİŞEHİR', ilceId: '9402' },
  ],
  // ŞANLIURFA (567) — Merkez IlceID: 9831
  '567': [
    { label: 'EYYÜBİYE', ilceId: '9831' },
    { label: 'HALİLİYE', ilceId: '9831' },
    { label: 'KARAKÖPRÜ', ilceId: '9831' },
  ],
  // SAKARYA (565) — Merkez IlceID: 9807
  '565': [
    { label: 'ADAPAZARI', ilceId: '9807' },
    { label: 'ARİFİYE', ilceId: '9807' },
    { label: 'ERENLER', ilceId: '9807' },
    { label: 'SERDİVAN', ilceId: '9807' },
  ],
  // HATAY (536) — Merkez IlceID: 20089
  '536': [
    { label: 'ANTAKYA', ilceId: '20089' },
    { label: 'DEFNE', ilceId: '20089' },
  ],
};

/**
 * Fixes known ASCII/typo spellings from Diyanet API for cleaner display.
 */
export const DISTRICT_DISPLAY_FIXES: Record<string, string> = {
  ARNAVUTKOY: 'ARNAVUTKÖY',
  CUBUK: 'ÇUBUK',
  CESME: 'ÇEŞME',
  SEFERIHISAR: 'SEFERİHİSAR',
  'CAPELLE AAN DEN LJSSEL': 'CAPELLE AAN DEN IJSSEL',
};

/**
 * Exact Dutch city/municipality/neighborhood aliases mapped to official Diyanet NL names.
 */
export const NL_ALIASES: Record<string, string> = {
  'S GRAVENHAGE': 'DEN HAAG',
  'S-GRAVENHAGE': 'DEN HAAG',
  'THE HAGUE': 'DEN HAAG',
  LAHEY: 'DEN HAAG',
  SCHEVENINGEN: 'DEN HAAG',
  'S HERTOGENBOSCH': 'S-HERTOGENBOSCH',
  'S-HERTOGENBOSCH': 'S-HERTOGENBOSCH',
  'DEN BOSCH': 'S-HERTOGENBOSCH',
  HERTOGENBOSCH: 'S-HERTOGENBOSCH',
  ALMERE: 'ALMERE-STAD',
  'ALMERE STAD': 'ALMERE-STAD',
  'ALMERE HAVEN': 'ALMERE-HAVEN',
  'ALMERE BUITEN': 'ALMERE-STAD',
  'ALMERE POORT': 'ALMERE-STAD',
  SCHIPHOL: 'HOOFDDORP',
  'HAARLEMMERMEER': 'HOOFDDORP',
  'CAPELLE AAN DEN IJSSEL': 'CAPELLE AAN DEN LJSSEL',
  'AMSTERDAM NOORD': 'AMSTERDAM',
  'AMSTERDAM ZUID': 'AMSTERDAM',
  'AMSTERDAM ZUIDOOST': 'AMSTERDAM',
  'AMSTERDAM WEST': 'AMSTERDAM',
  'AMSTERDAM OOST': 'AMSTERDAM',
  BIJLMER: 'AMSTERDAM',
  BIJLMERMEER: 'AMSTERDAM',
  'ROTTERDAM ZUID': 'ROTTERDAM',
  'ROTTERDAM CENTRUM': 'ROTTERDAM',
  'ROTTERDAM NOORD': 'ROTTERDAM',
  FEIJENOORD: 'ROTTERDAM',
  KANALENEILAND: 'UTRECHT',
  OVERWECHT: 'UTRECHT',
  RIJSWIJK: 'RIJSWIJK (Z-H)',
  ZAANSTAD: 'ZAANSTAD',
  ZAANDAM: 'ZAANDAM',
};

/**
 * Direct instant search catalog for districts & popular semtler in Türkiye and Hollanda.
 * Allows users to type "Bağcılar", "Avcılar", "Güneşli", "Kadıköy", "Çankaya", "Lahey", "Den Bosch", "Almere"
 * right in the main search bar without having to drill down into a province first.
 */
export const QUICK_SEARCH_PLACES: QuickPlace[] = [
  // İstanbul — tüm 39 ilçe + popüler semtler
  { country: 'TR', label: 'Avcılar', subtitle: 'İstanbul', sehirId: '539', sehirAdi: 'İSTANBUL', ilceId: '17865', ilceAdi: 'AVCILAR', keywords: ['avcilar', 'ambarli', 'cihangir', 'denizkoskler', 'firuzkoy', 'gumuspala', 'tahtakale', 'ispark'] },
  { country: 'TR', label: 'Bağcılar', subtitle: 'İstanbul', sehirId: '539', sehirAdi: 'İSTANBUL', ilceId: '9541', ilceAdi: 'BAĞCILAR', keywords: ['bagcilar', 'gunesli', 'mahmutbey', 'kirazli', 'yuzuncuyil', 'goztepe', 'demirkapi', 'yenigun'] },
  { country: 'TR', label: 'Bahçelievler', subtitle: 'İstanbul', sehirId: '539', sehirAdi: 'İSTANBUL', ilceId: '9541', ilceAdi: 'BAHÇELİEVLER', keywords: ['bahcelievler', 'sirinevler', 'yenibosna', 'kocasinan', 'soganli', 'yayla'] },
  { country: 'TR', label: 'Bakırköy', subtitle: 'İstanbul', sehirId: '539', sehirAdi: 'İSTANBUL', ilceId: '9541', ilceAdi: 'BAKIRKÖY', keywords: ['bakirkoy', 'florya', 'atakoy', 'yesilkoy', 'yesilyurt', 'incirli'] },
  { country: 'TR', label: 'Başakşehir', subtitle: 'İstanbul', sehirId: '539', sehirAdi: 'İSTANBUL', ilceId: '17866', ilceAdi: 'BAŞAKŞEHİR', keywords: ['basaksehir', 'kayasehir', 'bahcesehir', 'ikitelli', 'altinsehir'] },
  { country: 'TR', label: 'Beylikdüzü', subtitle: 'İstanbul', sehirId: '539', sehirAdi: 'İSTANBUL', ilceId: '17867', ilceAdi: 'BEYLİKDÜZÜ', keywords: ['beylikduzu', 'yakuplu', 'gurpinar', 'adnan kahveci', 'kavaklı'] },
  { country: 'TR', label: 'Esenyurt', subtitle: 'İstanbul', sehirId: '539', sehirAdi: 'İSTANBUL', ilceId: '17870', ilceAdi: 'ESENYURT', keywords: ['esenyurt', 'haramidere', 'kıraç', 'kirac', 'mehterceşme'] },
  { country: 'TR', label: 'Küçükçekmece', subtitle: 'İstanbul', sehirId: '539', sehirAdi: 'İSTANBUL', ilceId: '9542', ilceAdi: 'KÜÇÜKÇEKMECE', keywords: ['kucukcekmece', 'halkali', 'sefakoy', 'atakent', 'cennet', 'kanarya', 'ikitelli'] },
  { country: 'TR', label: 'Esenler', subtitle: 'İstanbul', sehirId: '539', sehirAdi: 'İSTANBUL', ilceId: '9541', ilceAdi: 'ESENLER', keywords: ['esenler', 'atışalanı', 'atisalani', 'otogar', 'dortyold'] },
  { country: 'TR', label: 'Güngören', subtitle: 'İstanbul', sehirId: '539', sehirAdi: 'İSTANBUL', ilceId: '9541', ilceAdi: 'GÜNGÖREN', keywords: ['gungoren', 'merter', 'haznedar', 'tozkoparan'] },
  { country: 'TR', label: 'Bayrampaşa', subtitle: 'İstanbul', sehirId: '539', sehirAdi: 'İSTANBUL', ilceId: '9541', ilceAdi: 'BAYRAMPAŞA', keywords: ['bayrampasa', 'kocatepe', 'yildirim'] },
  { country: 'TR', label: 'Gaziosmanpaşa', subtitle: 'İstanbul', sehirId: '539', sehirAdi: 'İSTANBUL', ilceId: '9541', ilceAdi: 'GAZİOSMANPAŞA', keywords: ['gaziosmanpasa', 'gop', 'kucukkoy', 'besyuzlevler'] },
  { country: 'TR', label: 'Sultangazi', subtitle: 'İstanbul', sehirId: '539', sehirAdi: 'İSTANBUL', ilceId: '17873', ilceAdi: 'SULTANGAZİ', keywords: ['sultangazi', 'cebeci', 'habibler', 'gazi mahallesi'] },
  { country: 'TR', label: 'Eyüpsultan', subtitle: 'İstanbul', sehirId: '539', sehirAdi: 'İSTANBUL', ilceId: '9541', ilceAdi: 'EYÜPSULTAN', keywords: ['eyupsultan', 'eyup', 'alibeykoy', 'gokturk', 'kemerburgaz', 'rami'] },
  { country: 'TR', label: 'Fatih', subtitle: 'İstanbul', sehirId: '539', sehirAdi: 'İSTANBUL', ilceId: '9541', ilceAdi: 'FATİH', keywords: ['fatih', 'eminonu', 'aksaray', 'laleli', 'sultanahmet', 'capa', 'findikzade', 'karagumruk', 'balat', 'fener'] },
  { country: 'TR', label: 'Zeytinburnu', subtitle: 'İstanbul', sehirId: '539', sehirAdi: 'İSTANBUL', ilceId: '9541', ilceAdi: 'ZEYTİNBURNU', keywords: ['zeytinburnu', 'ceviziibag', 'cevizlibag', 'kazlicesme'] },
  { country: 'TR', label: 'Beyoğlu', subtitle: 'İstanbul', sehirId: '539', sehirAdi: 'İSTANBUL', ilceId: '9541', ilceAdi: 'BEYOĞLU', keywords: ['beyoglu', 'taksim', 'karakoy', 'galata', 'kasimpasa', 'cihangir'] },
  { country: 'TR', label: 'Şişli', subtitle: 'İstanbul', sehirId: '539', sehirAdi: 'İSTANBUL', ilceId: '9541', ilceAdi: 'ŞİŞLİ', keywords: ['sisli', 'mecidiyekoy', 'nisantasi', 'osmanbey', 'okmeydani', 'bomonti', 'fulya'] },
  { country: 'TR', label: 'Beşiktaş', subtitle: 'İstanbul', sehirId: '539', sehirAdi: 'İSTANBUL', ilceId: '9541', ilceAdi: 'BEŞİKTAŞ', keywords: ['besiktas', 'levent', 'etiler', 'ortakoy', 'bebek', 'gayrettepe', 'ulus'] },
  { country: 'TR', label: 'Kağıthane', subtitle: 'İstanbul', sehirId: '539', sehirAdi: 'İSTANBUL', ilceId: '9541', ilceAdi: 'KAĞITHANE', keywords: ['kagithane', 'seyran', 'seyrantepe', 'gul tepe', 'gultepe', 'caglayan', 'sanayi'] },
  { country: 'TR', label: 'Sarıyer', subtitle: 'İstanbul', sehirId: '539', sehirAdi: 'İSTANBUL', ilceId: '9541', ilceAdi: 'SARIYER', keywords: ['sariyer', 'maslak', 'istinye', 'tarabya', 'yenikoy', 'zekeriyakoy', 'emirgan'] },
  { country: 'TR', label: 'Kadıköy', subtitle: 'İstanbul', sehirId: '539', sehirAdi: 'İSTANBUL', ilceId: '9541', ilceAdi: 'KADIKÖY', keywords: ['kadikoy', 'bostanci', 'suadiye', 'moda', 'acibadem', 'goztepe', 'kozyatagi', 'fenerbahce', 'erenkoy', 'caddebostan'] },
  { country: 'TR', label: 'Üsküdar', subtitle: 'İstanbul', sehirId: '539', sehirAdi: 'İSTANBUL', ilceId: '9541', ilceAdi: 'ÜSKÜDAR', keywords: ['uskudar', 'altunizade', 'camlica', 'cengelkoy', 'beylerbeyi', 'kuzguncuk', 'kisikli', 'acibadem'] },
  { country: 'TR', label: 'Ümraniye', subtitle: 'İstanbul', sehirId: '539', sehirAdi: 'İSTANBUL', ilceId: '9541', ilceAdi: 'ÜMRANİYE', keywords: ['umraniye', 'cakmak', 'ihlamurkuyu', 'dudullu', 'serifali', 'tepeustu'] },
  { country: 'TR', label: 'Ataşehir', subtitle: 'İstanbul', sehirId: '539', sehirAdi: 'İSTANBUL', ilceId: '9541', ilceAdi: 'ATAŞEHİR', keywords: ['atasehir', 'icerenkoy', 'kucukbakkalkoy', 'kayisdagi', 'ferhatpasa'] },
  { country: 'TR', label: 'Maltepe', subtitle: 'İstanbul', sehirId: '539', sehirAdi: 'İSTANBUL', ilceId: '9543', ilceAdi: 'MALTEPE', keywords: ['maltepe', 'kucukyali', 'ideal tepe', 'idealtepe', 'cevizi', 'cevizli', 'zümrütevler'] },
  { country: 'TR', label: 'Kartal', subtitle: 'İstanbul', sehirId: '539', sehirAdi: 'İSTANBUL', ilceId: '9544', ilceAdi: 'KARTAL', keywords: ['kartal', 'soganlik', 'yakacik', 'ugur mumcu'] },
  { country: 'TR', label: 'Pendik', subtitle: 'İstanbul', sehirId: '539', sehirAdi: 'İSTANBUL', ilceId: '9545', ilceAdi: 'PENDİK', keywords: ['pendik', 'kurtkoy', 'kaynarca', 'sabiha gokcen', 'velibaba'] },
  { country: 'TR', label: 'Tuzla', subtitle: 'İstanbul', sehirId: '539', sehirAdi: 'İSTANBUL', ilceId: '9547', ilceAdi: 'TUZLA', keywords: ['tuzla', 'icmeler', 'aydinli', 'orhanli'] },
  { country: 'TR', label: 'Beykoz', subtitle: 'İstanbul', sehirId: '539', sehirAdi: 'İSTANBUL', ilceId: '9541', ilceAdi: 'BEYKOZ', keywords: ['beykoz', 'kavacik', 'kanlica', 'pasabahce', 'riva'] },
  { country: 'TR', label: 'Çekmeköy', subtitle: 'İstanbul', sehirId: '539', sehirAdi: 'İSTANBUL', ilceId: '17869', ilceAdi: 'ÇEKMEKÖY', keywords: ['cekmekoy', 'tasdelen', 'alemdag', 'madenler'] },
  { country: 'TR', label: 'Sancaktepe', subtitle: 'İstanbul', sehirId: '539', sehirAdi: 'İSTANBUL', ilceId: '17871', ilceAdi: 'SANCAKTEPE', keywords: ['sancaktepe', 'samandira', 'sarigazi', 'yenidogan'] },
  { country: 'TR', label: 'Sultanbeyli', subtitle: 'İstanbul', sehirId: '539', sehirAdi: 'İSTANBUL', ilceId: '9546', ilceAdi: 'SULTANBEYLİ', keywords: ['sultanbeyli'] },
  { country: 'TR', label: 'Arnavutköy', subtitle: 'İstanbul', sehirId: '539', sehirAdi: 'İSTANBUL', ilceId: '17864', ilceAdi: 'ARNAVUTKÖY', keywords: ['arnavutkoy', 'istanbul havalimani', 'hadimkoy', 'bollca'] },
  { country: 'TR', label: 'Büyükçekmece', subtitle: 'İstanbul', sehirId: '539', sehirAdi: 'İSTANBUL', ilceId: '9536', ilceAdi: 'BÜYÜKÇEKMECE', keywords: ['buyukcekmece', 'mimaroba', 'sinanoba', 'kumburgaz', 'tepecik'] },
  { country: 'TR', label: 'Silivri', subtitle: 'İstanbul', sehirId: '539', sehirAdi: 'İSTANBUL', ilceId: '9540', ilceAdi: 'SİLİVRİ', keywords: ['silivri', 'selimpasa', 'gümüsyaka'] },
  { country: 'TR', label: 'Çatalca', subtitle: 'İstanbul', sehirId: '539', sehirAdi: 'İSTANBUL', ilceId: '9537', ilceAdi: 'ÇATALCA', keywords: ['catalca'] },
  { country: 'TR', label: 'Şile', subtitle: 'İstanbul', sehirId: '539', sehirAdi: 'İSTANBUL', ilceId: '9548', ilceAdi: 'ŞİLE', keywords: ['sile', 'agva'] },
  { country: 'TR', label: 'Adalar', subtitle: 'İstanbul', sehirId: '539', sehirAdi: 'İSTANBUL', ilceId: '9541', ilceAdi: 'ADALAR', keywords: ['adalar', 'buyukada', 'heybeliada'] },

  // Ankara — merkez ilçeler + semtler
  { country: 'TR', label: 'Çankaya', subtitle: 'Ankara', sehirId: '506', sehirAdi: 'ANKARA', ilceId: '9206', ilceAdi: 'ÇANKAYA', keywords: ['cankaya', 'kizilay', 'cayyolu', 'umitkoy', 'bahcelievler', 'dikmen', 'oran', 'balgat', 'tunali'] },
  { country: 'TR', label: 'Keçiören', subtitle: 'Ankara', sehirId: '506', sehirAdi: 'ANKARA', ilceId: '9206', ilceAdi: 'KEÇİÖREN', keywords: ['kecioren', 'etlik', 'incirli', 'ufuktepe'] },
  { country: 'TR', label: 'Yenimahalle', subtitle: 'Ankara', sehirId: '506', sehirAdi: 'ANKARA', ilceId: '9206', ilceAdi: 'YENİMAHALLE', keywords: ['yenimahalle', 'batikent', 'demetevler', 'ostim', 'ivedik'] },
  { country: 'TR', label: 'Etimesgut', subtitle: 'Ankara', sehirId: '506', sehirAdi: 'ANKARA', ilceId: '9206', ilceAdi: 'ETİMESGUT', keywords: ['etimesgut', 'eryaman', 'elvankent', 'baglica'] },
  { country: 'TR', label: 'Sincan', subtitle: 'Ankara', sehirId: '506', sehirAdi: 'ANKARA', ilceId: '9206', ilceAdi: 'SİNCAN', keywords: ['sincan', 'fatih', 'yenikent'] },
  { country: 'TR', label: 'Mamak', subtitle: 'Ankara', sehirId: '506', sehirAdi: 'ANKARA', ilceId: '9206', ilceAdi: 'MAMAK', keywords: ['mamak', 'natoyolu', 'akdere'] },
  { country: 'TR', label: 'Altındağ', subtitle: 'Ankara', sehirId: '506', sehirAdi: 'ANKARA', ilceId: '9206', ilceAdi: 'ALTINDAĞ', keywords: ['altindag', 'ulus', 'siteler', 'karapurcek'] },
  { country: 'TR', label: 'Gölbaşı', subtitle: 'Ankara', sehirId: '506', sehirAdi: 'ANKARA', ilceId: '9206', ilceAdi: 'GÖLBAŞI', keywords: ['golbasi', 'incek'] },
  { country: 'TR', label: 'Pursaklar', subtitle: 'Ankara', sehirId: '506', sehirAdi: 'ANKARA', ilceId: '9206', ilceAdi: 'PURSAKLAR', keywords: ['pursaklar', 'saray'] },

  // İzmir — merkez ilçeler + semtler
  { country: 'TR', label: 'Konak', subtitle: 'İzmir', sehirId: '540', sehirAdi: 'İZMİR', ilceId: '9560', ilceAdi: 'KONAK', keywords: ['konak', 'alsancak', 'goztepe', 'hatay', 'guzelyali', 'kemeralti'] },
  { country: 'TR', label: 'Karşıyaka', subtitle: 'İzmir', sehirId: '540', sehirAdi: 'İZMİR', ilceId: '9560', ilceAdi: 'KARŞIYAKA', keywords: ['karsiyaka', 'bostanli', 'mavisehir', 'alaybey'] },
  { country: 'TR', label: 'Bornova', subtitle: 'İzmir', sehirId: '540', sehirAdi: 'İZMİR', ilceId: '9560', ilceAdi: 'BORNOVA', keywords: ['bornova', 'evka', 'pinarbasi', 'isikkent'] },
  { country: 'TR', label: 'Buca', subtitle: 'İzmir', sehirId: '540', sehirAdi: 'İZMİR', ilceId: '9560', ilceAdi: 'BUCA', keywords: ['buca', 'sirinyer', 'tinaztepe'] },
  { country: 'TR', label: 'Bayraklı', subtitle: 'İzmir', sehirId: '540', sehirAdi: 'İZMİR', ilceId: '9560', ilceAdi: 'BAYRAKLI', keywords: ['bayrakli', 'manavkuyu', 'mansuroglu'] },
  { country: 'TR', label: 'Karabağlar', subtitle: 'İzmir', sehirId: '540', sehirAdi: 'İZMİR', ilceId: '9560', ilceAdi: 'KARABAĞLAR', keywords: ['karabaglar', 'yesilyurt', 'eskiizmir'] },
  { country: 'TR', label: 'Çiğli', subtitle: 'İzmir', sehirId: '540', sehirAdi: 'İZMİR', ilceId: '9560', ilceAdi: 'ÇİĞLİ', keywords: ['cigli', 'ataşehir', 'sasali'] },
  { country: 'TR', label: 'Gaziemir', subtitle: 'İzmir', sehirId: '540', sehirAdi: 'İZMİR', ilceId: '9560', ilceAdi: 'GAZİEMİR', keywords: ['gaziemir', 'adnan menderes'] },

  // Diğer büyükşehir merkez ilçeleri
  { country: 'TR', label: 'Nilüfer', subtitle: 'Bursa', sehirId: '520', sehirAdi: 'BURSA', ilceId: '9335', ilceAdi: 'NİLÜFER', keywords: ['nilufer', 'gorukle', 'ozluce', 'fethiye'] },
  { country: 'TR', label: 'Osmangazi', subtitle: 'Bursa', sehirId: '520', sehirAdi: 'BURSA', ilceId: '9335', ilceAdi: 'OSMANGAZİ', keywords: ['osmangazi', 'cekirge', 'heykel'] },
  { country: 'TR', label: 'Yıldırım', subtitle: 'Bursa', sehirId: '520', sehirAdi: 'BURSA', ilceId: '9335', ilceAdi: 'YILDIRIM', keywords: ['yildirim'] },
  { country: 'TR', label: 'Muratpaşa', subtitle: 'Antalya', sehirId: '507', sehirAdi: 'ANTALYA', ilceId: '9225', ilceAdi: 'MURATPAŞA', keywords: ['muratpasa', 'lara', 'kaleici'] },
  { country: 'TR', label: 'Konyaaltı', subtitle: 'Antalya', sehirId: '507', sehirAdi: 'ANTALYA', ilceId: '9225', ilceAdi: 'KONYAALTI', keywords: ['konyaalti', 'hurma', 'liman'] },
  { country: 'TR', label: 'Kepez', subtitle: 'Antalya', sehirId: '507', sehirAdi: 'ANTALYA', ilceId: '9225', ilceAdi: 'KEPEZ', keywords: ['kepez'] },
  { country: 'TR', label: 'Selçuklu', subtitle: 'Konya', sehirId: '552', sehirAdi: 'KONYA', ilceId: '9676', ilceAdi: 'SELÇUKLU', keywords: ['selcuklu', 'bosna hersek', 'yazir'] },
  { country: 'TR', label: 'Meram', subtitle: 'Konya', sehirId: '552', sehirAdi: 'KONYA', ilceId: '9676', ilceAdi: 'MERAM', keywords: ['meram'] },
  { country: 'TR', label: 'Karatay', subtitle: 'Konya', sehirId: '552', sehirAdi: 'KONYA', ilceId: '9676', ilceAdi: 'KARATAY', keywords: ['karatay'] },
  { country: 'TR', label: 'Seyhan', subtitle: 'Adana', sehirId: '500', sehirAdi: 'ADANA', ilceId: '9146', ilceAdi: 'SEYHAN', keywords: ['seyhan'] },
  { country: 'TR', label: 'Çukurova', subtitle: 'Adana', sehirId: '500', sehirAdi: 'ADANA', ilceId: '9146', ilceAdi: 'ÇUKUROVA', keywords: ['cukurova'] },
  { country: 'TR', label: 'Şahinbey', subtitle: 'Gaziantep', sehirId: '532', sehirAdi: 'GAZİANTEP', ilceId: '9479', ilceAdi: 'ŞAHİNBEY', keywords: ['sahinbey'] },
  { country: 'TR', label: 'Şehitkamil', subtitle: 'Gaziantep', sehirId: '532', sehirAdi: 'GAZİANTEP', ilceId: '9479', ilceAdi: 'ŞEHİTKAMİL', keywords: ['sehitkamil'] },
  { country: 'TR', label: 'İzmit', subtitle: 'Kocaeli', sehirId: '551', sehirAdi: 'KOCAELİ', ilceId: '9654', ilceAdi: 'İZMİT', keywords: ['izmit'] },

  // Hollanda — özel eşleştirmeler & Türkçe/semt aramaları
  { country: 'NL', label: 'Den Haag (Lahey)', subtitle: 'Hollanda', sehirId: '721', sehirAdi: 'HOLLANDA', ilceId: '13977', ilceAdi: 'DEN HAAG', keywords: ['den haag', 'lahey', 'the hague', 's-gravenhage', 's gravenhage', 'scheveningen'] },
  { country: 'NL', label: "Den Bosch ('s-Hertogenbosch)", subtitle: 'Hollanda', sehirId: '721', sehirAdi: 'HOLLANDA', ilceId: '13886', ilceAdi: 'DEN BOSCH', keywords: ['den bosch', 's-hertogenbosch', 'hertogenbosch'] },
  { country: 'NL', label: 'Almere (Stad)', subtitle: 'Hollanda', sehirId: '721', sehirAdi: 'HOLLANDA', ilceId: '13906', ilceAdi: 'ALMERE-STAD', keywords: ['almere', 'almere stad', 'almere buiten', 'almere poort'] },
  { country: 'NL', label: 'Schiphol / Hoofddorp', subtitle: 'Hollanda', sehirId: '721', sehirAdi: 'HOLLANDA', ilceId: '13931', ilceAdi: 'HOOFDDORP', keywords: ['schiphol', 'hoofddorp', 'haarlemmermeer'] },
  { country: 'NL', label: 'Capelle aan den IJssel', subtitle: 'Hollanda', sehirId: '721', sehirAdi: 'HOLLANDA', ilceId: '13914', ilceAdi: 'CAPELLE AAN DEN IJSSEL', keywords: ['capelle', 'capelle aan den ijssel'] },
  { country: 'NL', label: 'Amsterdam', subtitle: 'Hollanda', sehirId: '721', sehirAdi: 'HOLLANDA', ilceId: '13976', ilceAdi: 'AMSTERDAM', keywords: ['amsterdam', 'bijlmer', 'amsterdam noord', 'amsterdam west', 'amsterdam oost', 'amsterdam zuid'] },
  { country: 'NL', label: 'Rotterdam', subtitle: 'Hollanda', sehirId: '721', sehirAdi: 'HOLLANDA', ilceId: '13980', ilceAdi: 'ROTTERDAM', keywords: ['rotterdam', 'rotterdam zuid', 'feijenoord'] },
  { country: 'NL', label: 'Utrecht', subtitle: 'Hollanda', sehirId: '721', sehirAdi: 'HOLLANDA', ilceId: '13975', ilceAdi: 'UTRECHT', keywords: ['utrecht', 'kanaleneiland', 'overvecht'] },
];

/**
 * Merges official Diyanet districts with restored metropolitan central districts,
 * fixes known spelling quirks, deduplicates, and sorts alphabetically in Turkish.
 */
export function mergeDistrictList(
  sehirId: string,
  official: DiyanetDistrict[],
  normalizeFn: (s: string) => string
): DiyanetDistrict[] {
  const seen = new Set<string>();
  const result: DiyanetDistrict[] = [];

  const addItem = (label: string, ilceId: string) => {
    const cleaned = label.trim();
    const norm = normalizeFn(cleaned);
    if (!norm || seen.has(norm)) return;
    seen.add(norm);
    const fixed = DISTRICT_DISPLAY_FIXES[norm] || cleaned;
    result.push({
      IlceAdi: fixed,
      IlceAdiEn: fixed,
      IlceID: ilceId,
    });
  };

  for (const d of official) {
    addItem(d.IlceAdi, d.IlceID);
  }

  const extras = TR_EXTRA_DISTRICTS[sehirId] || [];
  for (const ex of extras) {
    addItem(ex.label, ex.ilceId);
  }

  result.sort((a, b) => a.IlceAdi.localeCompare(b.IlceAdi, 'tr-TR'));
  return result;
}
