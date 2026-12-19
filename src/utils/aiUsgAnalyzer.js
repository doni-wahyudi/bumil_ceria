/**
 * Unified BYOK (Bring Your Own Key) Vision AI client for reading USG printouts/screens
 * and generating Indonesian narrative guidance.
 *
 * SECURITY RULE:
 * API keys are stored strictly on-device (localStorage or sessionStorage)
 * and NEVER synced to Supabase or exported into JSON backups.
 */

const AI_CONFIG_STORAGE_KEY = 'bumilceria_ai_config';

export const AI_PROVIDER_PRESETS = {
  gemini: {
    id: 'gemini',
    label: 'Google Gemini (Disarankan)',
    defaultModel: 'gemini-2.5-flash',
    suggestions: ['gemini-2.5-flash', 'gemini-2.5-pro', 'gemini-2.0-flash'],
    baseUrl: 'https://generativelanguage.googleapis.com/v1beta',
    keyPlaceholder: 'AIza...',
    helpText: 'Kuota gratis harian tersedia dari Google AI Studio dan akurat membaca hasil print thermal USG.',
  },
  openai: {
    id: 'openai',
    label: 'OpenAI',
    defaultModel: 'gpt-4o-mini',
    suggestions: ['gpt-4o-mini', 'gpt-4o', 'gpt-4.1-mini'],
    baseUrl: 'https://api.openai.com/v1',
    keyPlaceholder: 'sk-...',
    helpText: 'Mendukung model vision GPT-4o / GPT-4o-mini langsung melalui API key OpenAI.',
  },
  openrouter: {
    id: 'openrouter',
    label: 'OpenRouter',
    defaultModel: 'google/gemini-2.5-flash',
    suggestions: ['google/gemini-2.5-flash', 'openai/gpt-4o-mini', 'anthropic/claude-3.5-sonnet'],
    baseUrl: 'https://openrouter.ai/api/v1',
    keyPlaceholder: 'sk-or-v1-...',
    helpText: 'Satu API key untuk memilih berbagai model vision (Gemini, GPT-4o, Claude).',
  },
  openai_compatible: {
    id: 'openai_compatible',
    label: 'OpenAI-Compatible Custom API',
    defaultModel: '',
    suggestions: [],
    baseUrl: '',
    keyPlaceholder: 'API key atau Bearer token',
    helpText: 'Mendukung Groq, Together, Mistral, Ollama, vLLM, atau proxy /v1/chat/completions lainnya.',
  },
};

const DEFAULT_AI_CONFIG = {
  provider: 'gemini',
  apiKey: '',
  model: AI_PROVIDER_PRESETS.gemini.defaultModel,
  baseUrl: AI_PROVIDER_PRESETS.gemini.baseUrl,
  storageMode: 'local', // 'local' | 'session'
};

export function getAIConfig() {
  if (typeof window === 'undefined') return { ...DEFAULT_AI_CONFIG };
  try {
    const rawSession = sessionStorage.getItem(AI_CONFIG_STORAGE_KEY);
    if (rawSession) {
      const parsed = JSON.parse(rawSession);
      return normalizeAIConfig({ ...parsed, storageMode: 'session' });
    }
    const rawLocal = localStorage.getItem(AI_CONFIG_STORAGE_KEY);
    if (rawLocal) {
      const parsed = JSON.parse(rawLocal);
      return normalizeAIConfig({ ...parsed, storageMode: parsed.storageMode || 'local' });
    }
  } catch {
    // Fallback cleanly if storage is malformed
  }
  return { ...DEFAULT_AI_CONFIG };
}

function normalizeAIConfig(raw) {
  const provider = AI_PROVIDER_PRESETS[raw?.provider] ? raw.provider : 'gemini';
  const preset = AI_PROVIDER_PRESETS[provider];
  return {
    provider,
    apiKey: String(raw?.apiKey || '').trim(),
    model: String(raw?.model ?? preset.defaultModel).trim(),
    baseUrl: String(raw?.baseUrl ?? preset.baseUrl).trim(),
    storageMode: raw?.storageMode === 'session' ? 'session' : 'local',
  };
}

export function saveAIConfig(config) {
  const normalized = normalizeAIConfig(config);
  if (typeof window === 'undefined') return normalized;
  const payload = JSON.stringify(normalized);
  if (normalized.storageMode === 'session') {
    sessionStorage.setItem(AI_CONFIG_STORAGE_KEY, payload);
    localStorage.removeItem(AI_CONFIG_STORAGE_KEY);
  } else {
    localStorage.setItem(AI_CONFIG_STORAGE_KEY, payload);
    sessionStorage.removeItem(AI_CONFIG_STORAGE_KEY);
  }
  return normalized;
}

export function clearAIConfig() {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(AI_CONFIG_STORAGE_KEY);
  sessionStorage.removeItem(AI_CONFIG_STORAGE_KEY);
}

export function hasAIConfig(config = null) {
  const cfg = config ? normalizeAIConfig(config) : getAIConfig();
  if (!cfg.apiKey) return false;
  if (cfg.provider === 'openai_compatible') {
    return Boolean(cfg.baseUrl && cfg.model);
  }
  return Boolean(cfg.model);
}

export function normalizeChatCompletionsUrl(rawBaseUrl) {
  const cleaned = String(rawBaseUrl || '').trim().replace(/\/+$/, '');
  if (!cleaned) return '';
  if (/\/chat\/completions$/i.test(cleaned)) {
    return cleaned;
  }
  return `${cleaned}/chat/completions`;
}

function extractBase64Parts(dataUrl, fallbackMime = 'image/webp') {
  const str = String(dataUrl || '');
  const match = str.match(/^data:([^;]+);base64,(.+)$/);
  if (match) {
    return { mimeType: match[1] || fallbackMime, base64: match[2] };
  }
  return { mimeType: fallbackMime, base64: str };
}

function parseJsonResponse(text) {
  const raw = String(text || '').trim();
  if (!raw) {
    throw new Error('Model AI mengembalikan respons kosong.');
  }
  const stripped = raw
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  try {
    return JSON.parse(stripped);
  } catch {
    const start = stripped.indexOf('{');
    const end = stripped.lastIndexOf('}');
    if (start !== -1 && end > start) {
      return JSON.parse(stripped.slice(start, end + 1));
    }
    throw new Error('Respons AI tidak berbentuk JSON yang valid. Coba ulangi atau pilih model vision yang lebih kuat.');
  }
}

function formatProviderHttpError(status, bodyText) {
  let detail = '';
  try {
    const parsed = JSON.parse(bodyText);
    detail = parsed?.error?.message || parsed?.message || '';
  } catch {
    detail = String(bodyText || '').slice(0, 180);
  }
  if (status === 401 || status === 403) {
    return 'API Key sepertinya belum cocok atau belum memiliki izin akses. Yuk periksa lagi API Key-nya ya Ma.';
  }
  if (status === 404) {
    return `Model atau alamat API belum ditemukan (${detail || '404'}). Yuk cek kembali nama model dan Base URL-nya.`;
  }
  if (status === 429) {
    return 'Kuota pemakaian API Key sedang penuh sementara. Istirahat sebentar lalu coba lagi beberapa saat ya Ma.';
  }
  return `Permintaan ke AI belum berhasil tersambung (HTTP ${status})${detail ? `: ${detail}` : '.'}`;
}

export async function callVisionProvider({ prompt, dataUrl = null, mimeType = 'image/webp', cfg, expectJson = true }) {
  return callProvider({ prompt, dataUrl, mimeType, cfg, expectJson });
}

async function callProvider({ prompt, dataUrl = null, mimeType = 'image/webp', cfg, expectJson = true }) {
  const config = normalizeAIConfig(cfg || getAIConfig());
  if (!config.apiKey) {
    throw new Error('API Key AI belum diisi. Atur terlebih dahulu agar pemindaian bisa berjalan.');
  }
  const preset = AI_PROVIDER_PRESETS[config.provider];
  const model = config.model || preset.defaultModel;
  if (!model) {
    throw new Error('Nama model AI belum diisi.');
  }

  if (config.provider === 'gemini') {
    const baseUrl = (config.baseUrl || preset.baseUrl).replace(/\/+$/, '');
    const url = `${baseUrl}/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(config.apiKey)}`;
    const parts = [{ text: prompt }];
    if (dataUrl) {
      const img = extractBase64Parts(dataUrl, mimeType);
      parts.push({
        inline_data: {
          mime_type: img.mimeType,
          data: img.base64,
        },
      });
    }
    const body = {
      contents: [{ role: 'user', parts }],
      generationConfig: {
        temperature: 0.1,
        ...(expectJson ? { responseMimeType: 'application/json' } : {}),
      },
    };
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    const text = await res.text();
    if (!res.ok) {
      throw new Error(formatProviderHttpError(res.status, text));
    }
    const json = JSON.parse(text);
    const outText = json?.candidates?.[0]?.content?.parts?.map((p) => p.text || '').join('') || '';
    return expectJson ? parseJsonResponse(outText) : outText;
  }

  // OpenAI / OpenRouter / OpenAI-Compatible Custom Endpoint
  const baseUrl = config.provider === 'openai_compatible'
    ? config.baseUrl
    : (config.baseUrl || preset.baseUrl);
  const endpoint = normalizeChatCompletionsUrl(baseUrl);
  if (!endpoint) {
    throw new Error('Base URL API OpenAI-Compatible belum diisi.');
  }

  const content = dataUrl
    ? [
        { type: 'text', text: prompt },
        { type: 'image_url', image_url: { url: dataUrl } },
      ]
    : prompt;

  const headers = {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${config.apiKey}`,
  };
  if (config.provider === 'openrouter' && typeof window !== 'undefined') {
    headers['HTTP-Referer'] = window.location.origin;
    headers['X-Title'] = 'Sahabat Bumil';
  }

  const buildBody = (withResponseFormat) => ({
    model,
    temperature: 0.1,
    messages: [{ role: 'user', content }],
    ...(withResponseFormat ? { response_format: { type: 'json_object' } } : {}),
  });

  let res = await fetch(endpoint, {
    method: 'POST',
    headers,
    body: JSON.stringify(buildBody(expectJson && config.provider !== 'openai_compatible')),
  });
  let text = await res.text();

  // Retry cleanly if endpoint rejects response_format parameter
  if (!res.ok && res.status === 400 && expectJson) {
    res = await fetch(endpoint, {
      method: 'POST',
      headers,
      body: JSON.stringify(buildBody(false)),
    });
    text = await res.text();
  }

  if (!res.ok) {
    throw new Error(formatProviderHttpError(res.status, text));
  }
  const json = JSON.parse(text);
  const outText = json?.choices?.[0]?.message?.content || '';
  return expectJson ? parseJsonResponse(outText) : outText;
}

/**
 * Validate provider credentials and endpoint reachability using a tiny text request.
 */
export async function testAIConnection(cfg) {
  try {
    const result = await callProvider({
      prompt: 'Balas tepat dengan JSON: {"status":"ok"}',
      cfg,
      expectJson: true,
    });
    if (result && (result.status === 'ok' || Object.keys(result).length > 0)) {
      return { ok: true, message: 'Koneksi API berhasil! Siap digunakan untuk membaca foto USG.' };
    }
    return { ok: true, message: 'Koneksi API berhasil tersambung.' };
  } catch (err) {
    return {
      ok: false,
      message: err?.message || 'Koneksi gagal. Periksa API Key, model, atau kebijakan CORS endpoint.',
    };
  }
}

function toFiniteNumber(val) {
  if (val === null || val === undefined || val === '') return null;
  if (typeof val === 'number') return Number.isFinite(val) ? val : null;
  const cleaned = String(val).replace(',', '.').replace(/[^\d.-]/g, '');
  if (!cleaned) return null;
  const n = parseFloat(cleaned);
  return Number.isFinite(n) ? n : null;
}

/**
 * Sanitize raw OCR values against plausible obstetrics bounds and fix common cm/kg vs mm/g mistakes.
 */
export function sanitizeExtractedUsg(raw = {}) {
  const unitWarnings = [];
  const rawFieldConf = raw?.confidence?.fields || {};
  const fieldConf = { ...rawFieldConf };

  const normalizeMm = (key, rawVal, minMm, maxMm, cmThreshold) => {
    let n = toFiniteNumber(rawVal);
    if (n === null || n <= 0) return '';
    if (n < cmThreshold && n * 10 <= maxMm && n * 10 >= minMm) {
      n = Math.round(n * 10 * 10) / 10;
      fieldConf[key] = 'medium';
      unitWarnings.push(`${key.toUpperCase()} terdeteksi dalam satuan cm dan dikonversi ke mm.`);
    }
    if (n < minMm || n > maxMm) {
      fieldConf[key] = 'low';
    }
    return String(Math.round(n * 10) / 10);
  };

  let efwNum = toFiniteNumber(raw.efw);
  let efwStr = '';
  if (efwNum !== null && efwNum > 0) {
    if (efwNum <= 7) {
      efwNum = Math.round(efwNum * 1000);
      fieldConf.efw = 'medium';
      unitWarnings.push('EFW/TBJ terdeteksi dalam kg dan dikonversi ke gram.');
    } else {
      efwNum = Math.round(efwNum);
    }
    if (efwNum < 10 || efwNum > 6500) {
      fieldConf.efw = 'low';
    }
    efwStr = String(efwNum);
  }

  let djjNum = toFiniteNumber(raw.djj);
  let djjStr = '';
  if (djjNum !== null && djjNum > 0) {
    djjNum = Math.round(djjNum);
    if (djjNum < 60 || djjNum > 220) {
      fieldConf.djj = 'low';
    }
    djjStr = String(djjNum);
  }

  let afiNum = toFiniteNumber(raw.afi);
  let afiStr = '';
  if (afiNum !== null && afiNum > 0) {
    if (afiNum > 45 && afiNum <= 400) {
      afiNum = Math.round((afiNum / 10) * 10) / 10;
      fieldConf.afi = 'medium';
      unitWarnings.push('AFI terdeteksi dalam mm dan dikonversi ke cm.');
    }
    if (afiNum < 0.5 || afiNum > 40) {
      fieldConf.afi = 'low';
    }
    afiStr = String(Math.round(afiNum * 10) / 10);
  }

  const gaWNum = toFiniteNumber(raw.gaWeeks);
  const gaWeeks = gaWNum !== null && gaWNum >= 3 && gaWNum <= 43 ? Math.round(gaWNum) : '';
  const gaDNum = toFiniteNumber(raw.gaDays);
  const gaDays = gaDNum !== null && gaDNum >= 0 && gaDNum <= 6 ? Math.round(gaDNum) : '';

  const isoDate = (s) => (typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s.trim()) ? s.trim() : '');

  const normalizeGender = (g) => {
    const s = String(g || '').toLowerCase();
    if (/laki|male|boy|cowok|\bxy\b/.test(s)) return 'Laki-laki';
    if (/perempuan|wanita|female|girl|cewek|\bxx\b/.test(s)) return 'Perempuan';
    return 'Belum Jelas';
  };

  return {
    date: isoDate(raw.date),
    gaUsgWeeks: gaWeeks,
    gaUsgDays: gaDays,
    eddUsg: isoDate(raw.eddUsg),
    crl: normalizeMm('crl', raw.crl, 2, 140, 12),
    bpd: normalizeMm('bpd', raw.bpd, 10, 120, 12),
    hc: normalizeMm('hc', raw.hc, 45, 420, 45),
    ac: normalizeMm('ac', raw.ac, 40, 460, 45),
    fl: normalizeMm('fl', raw.fl, 5, 95, 10),
    efw: efwStr,
    djj: djjStr,
    afi: afiStr,
    placenta: String(raw.placenta || '').trim(),
    placentaGrade: String(raw.placentaGrade || '').trim(),
    presentation: String(raw.presentation || '').trim(),
    gender: normalizeGender(raw.gender),
    doctorName: String(raw.doctorName || '').trim(),
    clinicName: String(raw.clinicName || '').trim(),
    notes: String(raw.notes || '').trim(),
    confidence: {
      overall: ['high', 'medium', 'low'].includes(raw?.confidence?.overall)
        ? raw.confidence.overall
        : 'medium',
      fields: fieldConf,
      unitWarnings,
    },
  };
}

/**
 * Extract structured USG biometry & clinical findings from an uploaded ultrasound image.
 */
export async function extractUsgFromImage(dataUrl, mimeType = 'image/webp', cfg = null) {
  if (!dataUrl) {
    throw new Error('Gambar USG tidak ditemukan.');
  }

  const prompt = [
    'Anda adalah asisten OCR medis obstetri yang sangat teliti membaca foto layar atau hasil cetak USG kehamilan.',
    'Ekstrak data biometri dan temuan USG berikut HANYA jika memang terlihat pada gambar. Jika tidak terbaca atau tidak ada, isi null.',
    'Konversikan panjang biometri (CRL, BPD, HC, AC, FL) ke milimeter (mm), berat taksiran (EFW/TBJ) ke gram (g), AFI/SDP ke sentimeter (cm), dan detak jantung (FHR/DJJ) ke bpm.',
    'Kembalikan HANYA JSON murni sesuai skema berikut tanpa teks tambahan:',
    '{',
    '  "date": "YYYY-MM-DD atau null",',
    '  "gaWeeks": number atau null,',
    '  "gaDays": number (0-6) atau null,',
    '  "eddUsg": "YYYY-MM-DD atau null",',
    '  "crl": number atau null,',
    '  "bpd": number atau null,',
    '  "hc": number atau null,',
    '  "ac": number atau null,',
    '  "fl": number atau null,',
    '  "efw": number atau null,',
    '  "djj": number atau null,',
    '  "afi": number atau null,',
    '  "placenta": "ringkasan letak plasenta (mis. Korpus Posterior (Aman), Anterior, Previa) atau null",',
    '  "placentaGrade": "0 | I | II | III atau null",',
    '  "presentation": "Presentasi Kepala | Sungsang | Lintang | Belum Menetap atau null",',
    '  "gender": "Laki-laki | Perempuan | Belum Jelas",',
    '  "doctorName": "string atau null",',
    '  "clinicName": "string atau null",',
    '  "notes": "catatan singkat tambahan yang tercantum di layar USG (bahasa Indonesia) atau null",',
    '  "confidence": {',
    '    "overall": "high | medium | low",',
    '    "fields": { "bpd": "high|medium|low", "hc": "high|medium|low", "ac": "high|medium|low", "fl": "high|medium|low", "efw": "high|medium|low", "djj": "high|medium|low", "afi": "high|medium|low" }',
    '  }',
    '}',
  ].join('\n');

  const rawJson = await callProvider({ prompt, dataUrl, mimeType, cfg, expectJson: true });
  return sanitizeExtractedUsg(rawJson);
}

/**
 * Generate empathetic Indonesian interpretation grounded strictly in deterministic prediction metrics.
 * Only anonymized numerical/clinical summaries are sent (no names, phone numbers, or identifiers).
 */
export async function generateUsgAINarrative({ prediction, latestUsg, clinicalContext }, cfg = null) {
  const payload = {
    usiaKehamilanMinggu: latestUsg?.week || null,
    tbjGram: latestUsg?.efw ? Number(latestUsg.efw) : null,
    bpdMm: latestUsg?.bpd ? Number(latestUsg.bpd) : null,
    hcMm: latestUsg?.hc ? Number(latestUsg.hc) : null,
    acMm: latestUsg?.ac ? Number(latestUsg.ac) : null,
    flMm: latestUsg?.fl ? Number(latestUsg.fl) : null,
    djjBpm: latestUsg?.djj ? Number(latestUsg.djj) : null,
    afiCm: latestUsg?.afi ? Number(latestUsg.afi) : null,
    posisiJanin: latestUsg?.presentation || null,
    plasenta: latestUsg?.placenta || null,
    persentilEstimasi: prediction?.currentPercentile ?? null,
    statusKurva: prediction?.currentStatusLabel || null,
    rasioHcAc: prediction?.hcAcEval?.label || null,
    proyeksiBeratLahirGram: prediction?.projectedBirthRange
      ? `${prediction.projectedBirthRange.minG}-${prediction.projectedBirthRange.maxG}`
      : null,
    korelasiKlinis: (prediction?.correlations || []).map((c) => `${c.title}: ${c.detail}`),
    kehamilanKembar: clinicalContext?.pregnancyType === 'twin',
    statusGulaDarah: clinicalContext?.gdmStatus || 'none',
  };

  const prompt = [
    'Anda adalah sahabat bidan dan edukator kehamilan di Indonesia yang sangat lembut, hangat, empatik, dan selalu memotivasi.',
    'Jelaskan arti data skrining USG teranonimisasi berikut kepada ibu hamil dengan bahasa yang sangat halus, menenangkan, dan positif karena ibu hamil mudah merasa cemas.',
    'Awali ringkasan dengan kalimat apresiasi atau ketenangan bagi Mama, hindari bahasa medis yang kaku, menyalahkan, atau menakutkan, dan jangan mendiagnosis.',
    'Jika ada angka yang perlu dipantau (seperti berat sedikit mungil, berat cukup besar, tensi, atau gula darah), sampaikan dengan lembut sebagai hal yang bisa dijaga bersama dokter, bukan sebagai ancaman.',
    'Jangan mengubah atau menghitung ulang angka proyeksi dari data yang sudah disediakan.',
    `Data terstruktur: ${JSON.stringify(payload)}`,
    'Kembalikan HANYA JSON murni:',
    '{',
    '  "summary": "2-3 kalimat ringkasan hangat, lembut, dan memotivasi tentang perkembangan si Kecil sesuai angkanya.",',
    '  "tips": ["langkah lembut nutrisi atau kebiasaan sehat yang mudah dilakukan Mama 1", "tip lembut 2"],',
    '  "doctorQuestions": ["pertanyaan ramah dan spesifik yang nyaman ditanyakan ke Sp.OG saat kontrol berikutnya"]',
    '}',
  ].join('\n');

  const parsed = await callProvider({ prompt, cfg, expectJson: true });
  return {
    summary: String(parsed?.summary || '').trim(),
    tips: Array.isArray(parsed?.tips) ? parsed.tips.map(String).filter(Boolean).slice(0, 4) : [],
    doctorQuestions: Array.isArray(parsed?.doctorQuestions)
      ? parsed.doctorQuestions.map(String).filter(Boolean).slice(0, 4)
      : [],
  };
}
