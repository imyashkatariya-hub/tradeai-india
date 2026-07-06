// India's IN-FORCE trade agreements, keyed by UN M49 numeric country code
// (the codes UN Comtrade returns). This states which agreement EXISTS between
// India and a country — a public fact — NOT a preferential duty rate. The actual
// preferential rate + rules-of-origin must be verified against the agreement's
// tariff schedule (see #5, which is dataset-gated). Not-yet-in-force agreements
// (e.g. India–EFTA TEPA, signed 2024) are intentionally excluded so we never
// imply a benefit that isn't available yet.

export interface FtaInfo {
  agreement: string; // full name
  short: string; // short label for badges
}

// Bilateral / most-comprehensive agreement listed where a country is covered by
// several (e.g. Singapore has both ASEAN-FTA and CECA — CECA is shown).
const FTA_BY_CODE: Record<string, FtaInfo> = {
  '784': { agreement: 'India–UAE CEPA', short: 'UAE CEPA' },
  '36': { agreement: 'India–Australia ECTA', short: 'Australia ECTA' },
  '392': { agreement: 'India–Japan CEPA', short: 'Japan CEPA' },
  '410': { agreement: 'India–Korea CEPA', short: 'Korea CEPA' },
  '702': { agreement: 'India–Singapore CECA', short: 'Singapore CECA' },
  '458': { agreement: 'India–Malaysia CECA', short: 'Malaysia CECA' },
  '764': { agreement: 'India–Thailand FTA (Early Harvest)', short: 'Thailand EHS' },
  '480': { agreement: 'India–Mauritius CECPA', short: 'Mauritius CECPA' },
  '152': { agreement: 'India–Chile PTA', short: 'Chile PTA' },
  // ASEAN (AIFTA) members without a deeper bilateral shown above
  '360': { agreement: 'India–ASEAN FTA (AIFTA)', short: 'ASEAN FTA' }, // Indonesia
  '704': { agreement: 'India–ASEAN FTA (AIFTA)', short: 'ASEAN FTA' }, // Vietnam
  '608': { agreement: 'India–ASEAN FTA (AIFTA)', short: 'ASEAN FTA' }, // Philippines
  '104': { agreement: 'India–ASEAN FTA (AIFTA)', short: 'ASEAN FTA' }, // Myanmar
  '116': { agreement: 'India–ASEAN FTA (AIFTA)', short: 'ASEAN FTA' }, // Cambodia
  '418': { agreement: 'India–ASEAN FTA (AIFTA)', short: 'ASEAN FTA' }, // Laos
  '96': { agreement: 'India–ASEAN FTA (AIFTA)', short: 'ASEAN FTA' }, // Brunei
  // South Asia (SAFTA); Sri Lanka also has the deeper ISLFTA
  '144': { agreement: 'India–Sri Lanka FTA (ISLFTA)', short: 'Sri Lanka FTA' },
  '50': { agreement: 'SAFTA', short: 'SAFTA' }, // Bangladesh
  '524': { agreement: 'SAFTA', short: 'SAFTA' }, // Nepal
  '64': { agreement: 'SAFTA', short: 'SAFTA' }, // Bhutan
  '462': { agreement: 'SAFTA', short: 'SAFTA' }, // Maldives
  '4': { agreement: 'SAFTA', short: 'SAFTA' }, // Afghanistan
  // India–MERCOSUR PTA
  '32': { agreement: 'India–MERCOSUR PTA', short: 'MERCOSUR PTA' }, // Argentina
  '76': { agreement: 'India–MERCOSUR PTA', short: 'MERCOSUR PTA' }, // Brazil
  '600': { agreement: 'India–MERCOSUR PTA', short: 'MERCOSUR PTA' }, // Paraguay
  '858': { agreement: 'India–MERCOSUR PTA', short: 'MERCOSUR PTA' }, // Uruguay
};

export function getFtaForCountry(code: string | number): FtaInfo | null {
  return FTA_BY_CODE[String(code)] ?? null;
}
