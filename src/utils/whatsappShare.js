/**
 * WhatsApp Coordination Utilities for Mama & Papa / Pendamping
 * Formats Indonesian clinical status summaries cleanly without em dashes.
 */

export function normalizeIndoPhone(raw) {
  if (!raw) return '';
  let digits = String(raw).replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('0')) {
    digits = `62${digits.slice(1)}`;
  } else if (digits.startsWith('8')) {
    digits = `62${digits}`;
  }
  return digits;
}

export function buildWhatsAppUrl(phone, text) {
  const normalized = normalizeIndoPhone(phone);
  const encoded = encodeURIComponent(text);
  return normalized
    ? `https://wa.me/${normalized}?text=${encoded}`
    : `https://wa.me/?text=${encoded}`;
}

export function openWhatsAppMessage(phone, text) {
  const url = buildWhatsAppUrl(phone, text);
  window.open(url, '_blank', 'noopener,noreferrer');
}

export function buildContractionAlertMessage({ profile, contractions = [], is511 = false }) {
  const mama = profile?.mamaName || 'Mama';
  const hosp = profile?.hospitalName || 'RS rujukan pilihan';
  const latest = contractions.slice(0, 3);
  const summaryLines = latest
    .map((c, idx) => {
      const time = new Date(c.startTime).toLocaleTimeString('id-ID', {
        hour: '2-digit',
        minute: '2-digit',
      });
      const interval = c.intervalMinutes !== null && c.intervalMinutes !== undefined
        ? `, jarak ${c.intervalMinutes} menit`
        : '';
      return `- #${contractions.length - idx} (${time}): ${c.durationSeconds} dtk (${c.intensity}${interval})`;
    })
    .join('\n');

  const header = is511
    ? `SIAGA 5-1-1 PERSALINAN (${mama})`
    : `Update Kontraksi (${mama})`;
  const footer = is511
    ? `Pola kontraksi 5-1-1 terdeteksi. Mohon segera bersiap berangkat ke ${hosp}.`
    : `Tercatat ${contractions.length} kontraksi pada sesi pemantauan ini.`;

  return `${header}\n\nCatatan kontraksi terakhir:\n${summaryLines || '- Belum ada rekaman'}\n\n${footer}`;
}

export function buildKickSummaryMessage({ profile, kicks = 0, durationFormatted = '00:00', isTargetReached = false }) {
  const mama = profile?.mamaName || 'Mama';
  const status = isTargetReached
    ? 'Target minimal 10 gerakan tercapai.'
    : `Sedang dipantau (${kicks}/10 gerakan sejauh ini).`;
  return `Update Gerakan Janin (${mama})\n- Total gerakan: ${kicks} tendangan\n- Durasi pantau: ${durationFormatted}\n- Status: ${status}`;
}

export function buildHospitalBagMessage({ profile, packedCount = 0, totalCount = 0, pendingItems = [] }) {
  const mama = profile?.mamaName || 'Mama';
  const remaining = totalCount - packedCount;
  const preview = pendingItems
    .slice(0, 8)
    .map((item) => `- ${item.title}${item.qty ? ` (${item.qty})` : ''}`)
    .join('\n');
  const moreLine = pendingItems.length > 8 ? `\n...dan ${pendingItems.length - 8} barang lainnya.` : '';

  if (remaining <= 0) {
    return `Tas Persalinan (${mama}): Semua ${totalCount} barang sudah lengkap siap dibawa ke RS.`;
  }

  return `Checklist Tas Persalinan (${mama})\nSudah siap: ${packedCount}/${totalCount} barang (kurang ${remaining}).\n\nBarang yang belum masuk tas:\n${preview}${moreLine}`;
}

export function buildVitalAlertMessage({ profile, vital, flags = [] }) {
  const mama = profile?.mamaName || 'Mama';
  const hosp = profile?.hospitalName || 'faskes / dokter kandungan';
  const metrics = [];
  if (vital?.systolic && vital?.diastolic) {
    metrics.push(`Tensi: ${vital.systolic}/${vital.diastolic} mmHg`);
  }
  if (vital?.hemoglobin) {
    metrics.push(`Hb: ${vital.hemoglobin} g/dL`);
  }
  if (vital?.lila) {
    metrics.push(`LiLA: ${vital.lila} cm`);
  }
  const flagLines = flags.map((f) => `- ${f.title}: ${f.summary}`).join('\n');
  return `Perhatian Kondisi Kesehatan ${mama} (Mg ${vital?.week || '-'})\n${metrics.join(' | ')}\n\nIndikator yang perlu perhatian:\n${flagLines}\n\nMohon dampingi atau bantu jadwalkan konsultasi ke ${hosp}.`;
}

export function buildUsgPredictionMessage({ profile, prediction, latestUsg }) {
  const mama = profile?.mamaName || 'Mama';
  const wk = latestUsg?.week || '-';
  const lines = [`Ringkasan USG Janin ${mama} (Mg ${wk})`];
  if (latestUsg?.efw) lines.push(`- Taksiran Berat Janin (TBJ): ${latestUsg.efw} g`);
  if (latestUsg?.djj) lines.push(`- Detak Jantung Janin (DJJ): ${latestUsg.djj} bpm`);
  if (latestUsg?.presentation) lines.push(`- Posisi Janin: ${latestUsg.presentation}`);
  if (prediction?.projectedBirthRange) {
    const r = prediction.projectedBirthRange;
    lines.push(`- Proyeksi Berat Lahir (Mg 38-40): ${r.minG.toLocaleString('id-ID')} - ${r.maxG.toLocaleString('id-ID')} g (${r.categoryLabel})`);
  }
  if (prediction?.currentStatusLabel) {
    lines.push(`- Status Kurva Pertumbuhan: ${prediction.currentStatusLabel}`);
  }
  lines.push('\nCatatan: Proyeksi ini bersifat skrining matematis dan tetap dikonfirmasi langsung oleh Sp.OG saat kontrol berikutnya.');
  return lines.join('\n');
}

export function buildJournalRecapMessage({
  profile,
  pregnancyData,
  journalCount = 0,
  totalCheckmarks = 0,
  latestPrayer = '',
}) {
  const mama = profile?.mamaName || 'Mama';
  const childLabel = `Anak ke-${profile?.childNumber || 1}${profile?.babyNickname ? ` (${profile.babyNickname})` : ''}`;
  const wk = pregnancyData?.currentWeek || 1;
  const day = pregnancyData?.currentDay || 0;
  const lines = [
    `Rekap Perjalanan ${childLabel} (${mama})`,
    `- Usia Kehamilan: Minggu ${wk}, Hari ke-${day}`,
    `- Catatan Bumil Tertulis: ${journalCount} catatan`,
    `- Konsistensi Target Islami: ${totalCheckmarks} amalan tercentang`,
  ];
  if (latestPrayer) {
    lines.push(`\nDoa Mama Terbaru:\n"${latestPrayer}"`);
  }
  lines.push('\nMohon doa dan dukungannya terus ya Pa!');
  return lines.join('\n');
}

export function buildSupplementRestockMessage({ profile, items = [] }) {
  const mama = profile?.mamaName || 'Mama';
  const lines = [`Daftar Belanja Suplemen ${mama} (Stok Menipis)`];
  items.forEach((item, idx) => {
    const st = item.stock;
    const statusStr =
      st.remaining <= 0
        ? 'HABIS'
        : `sisa ${st.remaining} ${st.unit} (~${st.daysLeft} hari)`;
    lines.push(`${idx + 1}. ${item.displayName || item.name} (${statusStr})`);
  });
  lines.push('\nBantu belikan sebelum habis ya Pa, terima kasih banyak!');
  return lines.join('\n');
}
