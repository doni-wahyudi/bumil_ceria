/**
 * Vision AI extractor for reading supplement composition / nutrition facts photos.
 * Reuses the existing on-device BYOK AI configuration from aiUsgAnalyzer.js.
 */

import { callVisionProvider, getAIConfig } from './aiUsgAnalyzer';

export async function compressSupplementPhoto(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Gagal membaca file gambar suplemen.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Format gambar tidak dapat dibaca.'));
      img.onload = () => {
        const maxDim = 1400;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          const scale = maxDim / Math.max(width, height);
          width = Math.round(width * scale);
          height = Math.round(height * scale);
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.86);
        resolve(dataUrl);
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

function toSafeNumber(val) {
  if (val === null || val === undefined || val === '') return 0;
  if (typeof val === 'number') return Number.isFinite(val) && val >= 0 ? val : 0;
  const cleaned = String(val).replace(',', '.').replace(/[^\d.]/g, '');
  const parsed = parseFloat(cleaned);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
}

export async function analyzeSupplementLabelImage(dataUrl, cfg = null) {
  const activeCfg = cfg || getAIConfig();
  const prompt = `Kamu adalah asisten apoteker klinis kehamilan di Indonesia.
Baca foto label komposisi / informasi nilai gizi (Supplement Facts) suplemen atau susu ibu hamil pada gambar ini dengan teliti.

ATURAN EKSTRAKSI PENTING:
1. Ambil kandungan PER 1 TAKARAN SAJI (1 tablet / 1 kapsul / 1 sachet / 1 gelas sesuai tabel label).
2. Konversi satuan dengan teliti:
   - calcium: dalam mg Kalsium elemental (bila tertulis Calcium Carbonate 500 mg tanpa elemental, tulis 200 dan jelaskan di notes; bila tertulis Kalsium / Ca 500 mg atau elemental, tulis angkanya langsung).
   - iron: dalam mg Zat Besi elemental (bila tertulis Ferrous Fumarate 90 mg = ~30 mg elemental Fe, jelaskan di notes).
   - folate: dalam mcg Asam Folat (1 mg = 1000 mcg, misal 0.4 mg = 400 mcg).
   - vitD: dalam IU Vitamin D / D3 (1 mcg = 40 IU, misal 10 mcg = 400 IU).
   - dha: dalam mg DHA (ambil khusus DHA bila terpisah dari EPA; bila hanya tertulis Omega-3 tanpa rincian DHA, perkirakan dan jelaskan di notes).
   - iodine: dalam mcg Yodium / Iodine / Potassium Iodide.
   - zinc: dalam mg Zinc / Seng.
   - vitA: dalam IU Vitamin A (1 mcg RE = 3.33 IU).
3. Bila suatu zat tidak tercantum pada label, isi 0. Jangan mengarang angka yang tidak ada di gambar.

Balas HANYA dengan JSON valid dengan struktur persis berikut:
{
  "productName": "Nama produk dari kemasan atau Suplemen Hasil Scan",
  "servingDescription": "Contoh: 1 kapsul lunak / 1 tablet / 1 gelas",
  "dailyQty": 1,
  "nutrients": {
    "calcium": 0,
    "iron": 0,
    "folate": 0,
    "vitD": 0,
    "dha": 0,
    "iodine": 0,
    "zinc": 0,
    "vitA": 0
  },
  "notes": "Catatan singkat hasil pembacaan label dalam bahasa Indonesia (maks 2 kalimat)."
}`;

  const raw = await callVisionProvider({
    prompt,
    dataUrl,
    mimeType: 'image/jpeg',
    cfg: activeCfg,
    expectJson: true,
  });

  const n = raw?.nutrients || {};
  return {
    productName: String(raw?.productName || 'Suplemen Hasil Scan').trim(),
    servingDescription: String(raw?.servingDescription || '1 takaran saji').trim(),
    dailyQty: Math.max(0.5, Math.min(6, toSafeNumber(raw?.dailyQty) || 1)),
    nutrients: {
      calcium: toSafeNumber(n.calcium),
      iron: toSafeNumber(n.iron),
      folate: toSafeNumber(n.folate),
      vitD: toSafeNumber(n.vitD),
      dha: toSafeNumber(n.dha),
      iodine: toSafeNumber(n.iodine),
      zinc: toSafeNumber(n.zinc),
      vitA: toSafeNumber(n.vitA),
    },
    notes: String(raw?.notes || '').trim(),
  };
}
