export interface ParsedLead {
  fullName?: string;
  whatsapp?: string;
  entryDate?: string;
  requestedAmount?: number;
  source?: string;
  purpose?: string;
  cedula?: string;
}

const MONTH_MAP: Record<string, string> = {
  ene: '01',
  enero: '01',
  feb: '02',
  febrero: '02',
  mar: '03',
  marzo: '03',
  abr: '04',
  abril: '04',
  may: '05',
  mayo: '05',
  jun: '06',
  junio: '06',
  jul: '07',
  julio: '07',
  ago: '08',
  agosto: '08',
  sep: '09',
  sept: '09',
  septiembre: '09',
  oct: '10',
  octubre: '10',
  nov: '11',
  noviembre: '11',
  dic: '12',
  diciembre: '12',
};

export function parseLeadText(rawText: string): ParsedLead {
  const text = rawText.trim();
  if (!text) return {};

  const result: ParsedLead = {};

  // 1. Phone (Colombian mobile 3xx or +57 3xx or labelled)
  const phoneMatch =
    text.match(/(?:tel[eé]fono|cel(?:ular)?|whatsapp|wpp|contacto)\s*[:\-]?\s*(?:\+?57\s*)?(3\d{2}[\s.-]?\d{3}[\s.-]?\d{4})/i) ||
    text.match(/(?:\+?57\s*)?(3\d{2}[\s.-]?\d{3}[\s.-]?\d{4})/);
  if (phoneMatch && phoneMatch[1]) {
    result.whatsapp = phoneMatch[1].replace(/[^\d]/g, '');
  }

  // 2. Cedula
  const cedulaMatch = text.match(/(?:c[eé]dula|c\.?c\.?|documento|id)\s*[:\-]?\s*([\d.]{6,14})/i);
  if (cedulaMatch && cedulaMatch[1]) {
    result.cedula = cedulaMatch[1].trim();
  }

  // 3. Date (YYYY-MM-DD, DD/MM/YYYY, DD-MM-YYYY, or "15 de diciembre de 2026")
  const isoMatch = text.match(/\b(20\d{2})[-/](\d{1,2})[-/](\d{1,2})\b/);
  const dmyMatch = text.match(/\b(\d{1,2})[-/](\d{1,2})[-/](20\d{2})\b/);
  const spanishDateMatch = text.match(
    /\b(\d{1,2})\s+de\s+([a-záéíóú]+)(?:\s+(?:de|del)\s+(20\d{2}))?\b/i
  );

  if (isoMatch) {
    result.entryDate = `${isoMatch[1]}-${isoMatch[2].padStart(2, '0')}-${isoMatch[3].padStart(2, '0')}`;
  } else if (dmyMatch) {
    result.entryDate = `${dmyMatch[3]}-${dmyMatch[2].padStart(2, '0')}-${dmyMatch[1].padStart(2, '0')}`;
  } else if (spanishDateMatch) {
    const day = spanishDateMatch[1].padStart(2, '0');
    const monthKey = spanishDateMatch[2].toLowerCase();
    const month = MONTH_MAP[monthKey];
    const year = spanishDateMatch[3] || new Date().getFullYear().toString();
    if (month) {
      result.entryDate = `${year}-${month}-${day}`;
    }
  }

  // 4. Amount ($100.000.000, 100 millones, 80M, 150.000.000)
  const millonesMatch = text.match(/\$?\s*(\d+(?:[.,]\d+)?)\s*(?:millones|millon|m\b)/i);
  const fullMoneyMatch = text.match(/(?:monto|valor|necesita|solicita|cr[eé]dito|presupuesto|\$)\s*[:\-]?\s*\$?\s*(\d{1,3}(?:[.,]\d{3}){2,3}|\d{7,10})/i);

  if (millonesMatch) {
    const base = Number.parseFloat(millonesMatch[1].replace(',', '.'));
    if (Number.isFinite(base) && base > 0) {
      result.requestedAmount = Math.round(base * 1_000_000);
    }
  } else if (fullMoneyMatch) {
    const cleaned = Number.parseInt(fullMoneyMatch[1].replace(/[^\d]/g, ''), 10);
    if (Number.isFinite(cleaned) && cleaned > 0) {
      result.requestedAmount = cleaned;
    }
  }

  // 5. Source / Origen
  const labelledSource = text.match(/(?:origen|referido(?:\s+por)?|campa[ñn]a|fuente|proviene\s+de|canal)\s*[:\-]?\s*([^\n,;]+)/i);
  if (labelledSource && labelledSource[1]) {
    result.source = labelledSource[1].trim();
  } else {
    const knownSources = ['Facebook', 'Instagram', 'TikTok', 'Google', 'Referido', 'WhatsApp', 'YouTube', 'Pauta'];
    const found = knownSources.find((src) => new RegExp(`\\b${src}\\b`, 'i').test(text));
    if (found) {
      result.source = found;
    }
  }

  // 6. Purpose
  const purposeKeywords: Array<[RegExp, string]> = [
    [/\b(?:casa|vivienda|apartamento|inmueble|hipoteca)\b/i, 'Casa'],
    [/\b(?:carro|veh[ií]culo|camioneta|auto|moto)\b/i, 'Carro'],
    [/\b(?:negocio|empresa|local|capital de trabajo|emprendimiento)\b/i, 'Negocio'],
    [/\b(?:libre inversi[oó]n|personal|viaje|estudio)\b/i, 'Libre inversión'],
  ];
  for (const [regex, label] of purposeKeywords) {
    if (regex.test(text)) {
      result.purpose = label;
      break;
    }
  }

  // 7. Full Name
  const labelledName = text.match(/(?:nombre(?:\s+completo)?|cliente|se[ñn]or(?:a)?|sr\.?|sra\.?)\s*[:\-]?\s*([A-ZÁÉÍÓÚÑ][a-záéíóúñ]+(?:\s+[A-ZÁÉÍÓÚÑ][a-záéíóúñ]+){1,3})/i);
  if (labelledName && labelledName[1]) {
    result.fullName = labelledName[1].trim();
  } else {
    // Try line-by-line or first capitalized 2-4 word name not matching labels
    const lines = text
      .split(/[\n,;]+/)
      .map((l) => l.trim())
      .filter(Boolean);
    for (const line of lines) {
      if (
        /^(?:nombre|tel|cel|whatsapp|fecha|monto|origen|referido|c[eé]dula|para)/i.test(line) ||
        /\d/.test(line)
      ) {
        continue;
      }
      const words = line.split(/\s+/);
      if (words.length >= 2 && words.length <= 4 && words.every((w) => /^[A-Za-zÁÉÍÓÚÑáéíóúñ]{2,}$/.test(w))) {
        result.fullName = words
          .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
          .join(' ');
        break;
      }
    }
  }

  return result;
}
