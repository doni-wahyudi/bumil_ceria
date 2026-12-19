import {
  getProfile,
  getHospitalBagItems,
  getDoctorVisits,
  getDoctorQuestions,
  getTTDStats,
  getUSGRecords,
  getMaternalVitals,
  STORAGE_KEYS,
} from './storage';
import {
  formatDateID,
  calculateDueDate,
  getCurrentWeek,
  getCurrentDay,
  getTrimester,
} from './pregnancyCalc';
import { SYMPTOM_CATALOG, SEVERITY_LEVELS, SLEEP_OPTIONS } from '../data/symptomCatalog';

const SYMPTOM_LABEL_MAP = Object.fromEntries(SYMPTOM_CATALOG.map((s) => [s.id, s.label]));
const SEVERITY_LABEL_MAP = Object.fromEntries(SEVERITY_LEVELS.map((s) => [s.id, s.label]));
const SLEEP_LABEL_MAP = Object.fromEntries(SLEEP_OPTIONS.map((s) => [s.id, s.label]));

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Generate a printable HTML medical summary document and open the browser print dialog.
 */
export async function printMedicalSummary() {
  const [profile, visits, bagItems, questions, ttdStats, usgRecords, vitals] = await Promise.all([
    getProfile(),
    getDoctorVisits(),
    getHospitalBagItems(),
    getDoctorQuestions(),
    getTTDStats(),
    getUSGRecords(),
    getMaternalVitals(),
  ]);

  if (!profile) return;

  const currentWeek = profile.hpht ? getCurrentWeek(profile.hpht) : '-';
  const currentDay = profile.hpht ? getCurrentDay(profile.hpht) : 0;
  const dueDate = profile.hpht ? calculateDueDate(profile.hpht) : '-';
  const trimester = profile.hpht ? getTrimester(currentWeek) : null;
  const p4k = profile.p4k || {};
  const latestUsg = usgRecords[0] || null;
  const latestVital = vitals[0] || null;

  const printWindow = window.open('', '_blank');
  if (!printWindow) {
    alert('Harap izinkan pop-up browser untuk mencetak ringkasan medis.');
    return;
  }

  const vitalsRows = vitals.length > 0
    ? vitals
        .map(
          (v) => `
      <tr>
        <td style="padding: 8px; border: 1px solid #ddd;">${escapeHtml(formatDateID(v.date))}</td>
        <td style="padding: 8px; border: 1px solid #ddd; text-align: center;">Mg ${escapeHtml(v.week)}</td>
        <td style="padding: 8px; border: 1px solid #ddd; text-align: center;">${v.systolic && v.diastolic ? `${escapeHtml(v.systolic)}/${escapeHtml(v.diastolic)}` : '-'}</td>
        <td style="padding: 8px; border: 1px solid #ddd; text-align: center;">${v.weight ? `${escapeHtml(v.weight)} kg` : '-'}</td>
        <td style="padding: 8px; border: 1px solid #ddd; text-align: center;">${v.hemoglobin ? `${escapeHtml(v.hemoglobin)} g/dL` : '-'} / ${v.lila ? `${escapeHtml(v.lila)} cm` : '-'}</td>
        <td style="padding: 8px; border: 1px solid #ddd;">${escapeHtml([v.symptoms, v.notes].filter(Boolean).join(' · ') || '-')}</td>
      </tr>
    `
        )
        .join('')
    : '';

  const usgRows = usgRecords.length > 0
    ? usgRecords
        .map(
          (u) => `
      <tr>
        <td style="padding: 8px; border: 1px solid #ddd;">${escapeHtml(formatDateID(u.date))}</td>
        <td style="padding: 8px; border: 1px solid #ddd; text-align: center;">Mg ${escapeHtml(u.week)}</td>
        <td style="padding: 8px; border: 1px solid #ddd; text-align: center;">${u.efw ? `${escapeHtml(u.efw)} g` : '-'}</td>
        <td style="padding: 8px; border: 1px solid #ddd; text-align: center;">${u.djj ? `${escapeHtml(u.djj)} bpm` : '-'}</td>
        <td style="padding: 8px; border: 1px solid #ddd; text-align: center;">${u.afi ? `${escapeHtml(u.afi)} cm` : '-'} / ${escapeHtml(u.placenta || '-')}</td>
        <td style="padding: 8px; border: 1px solid #ddd;">${escapeHtml(u.notes || '-')}</td>
      </tr>
    `
        )
        .join('')
    : '';

  const legacyVisitsRows = visits.length > 0
    ? visits
        .map(
          (v) => `
      <tr>
        <td style="padding: 8px; border: 1px solid #ddd;">${escapeHtml(formatDateID(v.date))}</td>
        <td style="padding: 8px; border: 1px solid #ddd; text-align: center;">Mg ${escapeHtml(v.week)}</td>
        <td style="padding: 8px; border: 1px solid #ddd; text-align: center;">${escapeHtml(v.bloodPressure || '-')}</td>
        <td style="padding: 8px; border: 1px solid #ddd; text-align: center;">${v.motherWeight ? `${escapeHtml(v.motherWeight)} kg` : '-'}</td>
        <td style="padding: 8px; border: 1px solid #ddd; text-align: center;">${escapeHtml(v.babyWeight || '-')}</td>
        <td style="padding: 8px; border: 1px solid #ddd;">${escapeHtml(v.doctorNotes || '-')}</td>
      </tr>
    `
        )
        .join('')
    : '';

  const questionsList = questions.length > 0
    ? questions
        .map(
          (q) => `
      <li style="margin-bottom: 6px;">
        <strong>[${q.isAnswered ? '✓ Terjawab' : 'Perlu Ditanyakan'}]</strong> ${escapeHtml(q.text)}
      </li>
    `
        )
        .join('')
    : '<p style="color: #888;">Tidak ada catatan pertanyaan.</p>';

  const htmlContent = `
    <!DOCTYPE html>
    <html lang="id">
    <head>
      <meta charset="UTF-8">
      <title>Ringkasan Medis Kehamilan | Sahabat Bumil</title>
      <style>
        body {
          font-family: 'Segoe UI', Arial, sans-serif;
          color: #2D2926;
          padding: 24px;
          margin: 0;
          font-size: 13px;
          line-height: 1.5;
        }
        .header {
          border-bottom: 2px solid #D88EAA;
          padding-bottom: 12px;
          margin-bottom: 18px;
          display: flex;
          justify-content: space-between;
          align-items: flex-end;
        }
        .header h1 {
          margin: 0;
          color: #B8698A;
          font-size: 22px;
        }
        .header p {
          margin: 2px 0 0 0;
          color: #666;
          font-size: 12px;
        }
        .grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 16px;
          margin-bottom: 18px;
        }
        .card {
          background: #FDF8F4;
          border: 1px solid #EDE8E3;
          border-radius: 8px;
          padding: 12px;
        }
        .card h3 {
          margin-top: 0;
          margin-bottom: 8px;
          color: #5A8E92;
          font-size: 14px;
          border-bottom: 1px dashed #EDE8E3;
          padding-bottom: 4px;
        }
        .row {
          display: flex;
          justify-content: space-between;
          margin-bottom: 4px;
          gap: 10px;
        }
        .row span { color: #666; }
        .row strong { color: #2D2926; text-align: right; }
        table {
          width: 100%;
          border-collapse: collapse;
          margin-top: 10px;
          font-size: 12px;
        }
        th {
          background: #7EAEB2;
          color: white;
          padding: 8px;
          border: 1px solid #5A8E92;
          text-align: left;
        }
        .footer {
          margin-top: 24px;
          border-top: 1px solid #ddd;
          padding-top: 10px;
          text-align: center;
          font-size: 11px;
          color: #999;
        }
        @media print {
          body { padding: 0; }
          .no-print { display: none; }
        }
      </style>
    </head>
    <body>
      <div class="header">
        <div>
          <h1>Sahabat Bumil: Ringkasan Medis Kehamilan</h1>
          <p>Dokumen Portabel Pemantauan Kehamilan Calon Orang Tua</p>
        </div>
        <div style="text-align: right;">
          <p>Dicetak: ${escapeHtml(formatDateID(new Date().toISOString().split('T')[0]))}</p>
        </div>
      </div>

      <div class="grid">
        <div class="card">
          <h3>Identitas Calon Orang Tua</h3>
          <div class="row"><span>Nama Calon Mama:</span> <strong>${escapeHtml(profile.mamaName || 'Mama')}</strong></div>
          <div class="row"><span>Nama Calon Papa:</span> <strong>${escapeHtml(profile.papaName || 'Papa')}</strong></div>
          <div class="row"><span>Asuransi / Pembayaran:</span> <strong style="text-transform: uppercase;">${escapeHtml(profile.insuranceType || 'BPJS')}</strong></div>
          <div class="row"><span>Faskes / Rumah Sakit:</span> <strong>${escapeHtml(profile.hospitalName || 'Belum diisi')}</strong></div>
          <div class="row"><span>Dokter Kandungan / Bidan:</span> <strong>${escapeHtml(profile.doctorName || 'Belum diisi')}</strong></div>
        </div>

        <div class="card">
          <h3>Data Gestasi &amp; Kelahiran</h3>
          <div class="row"><span>Kehamilan:</span> <strong>Anak ke-${escapeHtml(profile.childNumber || 1)}${profile.babyNickname ? ` (${escapeHtml(profile.babyNickname)})` : ''}</strong></div>
          <div class="row"><span>Hari Pertama Haid Terakhir (HPHT):</span> <strong>${escapeHtml(profile.hpht ? formatDateID(profile.hpht) : '-')}</strong></div>
          <div class="row"><span>Hari Perkiraan Lahir (HPL):</span> <strong style="color: #D88EAA; font-size: 14px;">${escapeHtml(dueDate !== '-' ? formatDateID(dueDate) : '-')}</strong></div>
          <div class="row"><span>Usia Kehamilan Saat Ini:</span> <strong>Minggu ${escapeHtml(currentWeek)}, Hari ke-${escapeHtml(currentDay)}</strong></div>
          <div class="row"><span>Trimester:</span> <strong>${escapeHtml(trimester?.label || '-')}</strong></div>
          <div class="row"><span>Konsumsi TTD (Buku KIA):</span> <strong>${escapeHtml(ttdStats.count)} / ${escapeHtml(ttdStats.target)} tablet</strong></div>
          <div class="row"><span>Barang Tas Bersalin Siap:</span> <strong>${escapeHtml(bagItems.length)} item dipacking</strong></div>
        </div>
      </div>

      <div class="card" style="margin-bottom: 18px;">
        <h3>Kartu P4K &amp; Rencana Persalinan (Buku KIA)</h3>
        <div class="grid" style="margin-bottom: 0; gap: 12px;">
          <div>
            <div class="row"><span>Gol. Darah / Rhesus:</span> <strong>${p4k.bloodType ? escapeHtml(`${p4k.bloodType} ${p4k.rhesus || ''}`.trim()) : 'Belum diisi'}</strong></div>
            <div class="row"><span>Calon Pendonor 1:</span> <strong>${p4k.donor1Name ? `${escapeHtml(p4k.donor1Name)} (${escapeHtml(p4k.donor1Phone || '-')})` : 'Belum diisi'}</strong></div>
            <div class="row"><span>Calon Pendonor 2:</span> <strong>${p4k.donor2Name ? `${escapeHtml(p4k.donor2Name)} (${escapeHtml(p4k.donor2Phone || '-')})` : 'Belum diisi'}</strong></div>
          </div>
          <div>
            <div class="row"><span>Transportasi Siaga:</span> <strong>${escapeHtml(p4k.transport || 'Belum diisi')}</strong></div>
            <div class="row"><span>RS / Faskes Cadangan:</span> <strong>${escapeHtml(p4k.backupHospital || 'Belum diisi')}</strong></div>
            <div class="row"><span>Pendamping &amp; Preferensi:</span> <strong>${escapeHtml(p4k.companion || profile.papaName || '-')} (IMD: ${p4k.imdPreference !== false ? 'Ya' : 'Tidak'}, Rawat Gabung: ${p4k.roomingInPreference !== false ? 'Ya' : 'Tidak'})</strong></div>
          </div>
        </div>
      </div>

      ${(latestUsg || latestVital) ? `
      <div class="grid">
        <div class="card">
          <h3>Biometri USG Terakhir</h3>
          ${latestUsg ? `
            <div class="row"><span>Tanggal / Usia:</span> <strong>${escapeHtml(formatDateID(latestUsg.date))} (Mg ${escapeHtml(latestUsg.week)})</strong></div>
            <div class="row"><span>Taksiran Berat (TBJ) &amp; DJJ:</span> <strong>${latestUsg.efw ? `${escapeHtml(latestUsg.efw)} g` : '-'} / ${latestUsg.djj ? `${escapeHtml(latestUsg.djj)} bpm` : '-'}</strong></div>
            <div class="row"><span>AFI &amp; Plasenta:</span> <strong>${latestUsg.afi ? `${escapeHtml(latestUsg.afi)} cm` : '-'} / ${escapeHtml(latestUsg.placenta || '-')}</strong></div>
          ` : '<p style="color:#888;margin:0;">Belum ada catatan USG.</p>'}
        </div>
        <div class="card">
          <h3>Tanda Vital Ibu Terakhir</h3>
          ${latestVital ? `
            <div class="row"><span>Tanggal / Usia:</span> <strong>${escapeHtml(formatDateID(latestVital.date))} (Mg ${escapeHtml(latestVital.week)})</strong></div>
            <div class="row"><span>Tensi &amp; Berat Badan:</span> <strong>${latestVital.systolic ? `${escapeHtml(latestVital.systolic)}/${escapeHtml(latestVital.diastolic)} mmHg` : '-'} / ${latestVital.weight ? `${escapeHtml(latestVital.weight)} kg` : '-'}</strong></div>
            <div class="row"><span>Hb &amp; LiLA:</span> <strong>${latestVital.hemoglobin ? `${escapeHtml(latestVital.hemoglobin)} g/dL` : '-'} / ${latestVital.lila ? `${escapeHtml(latestVital.lila)} cm` : '-'}</strong></div>
          ` : '<p style="color:#888;margin:0;">Belum ada catatan vital ibu.</p>'}
        </div>
      </div>
      ` : ''}

      <div style="margin-bottom: 20px;">
        <h3 style="color: #5A8E92; margin-bottom: 6px;">Riwayat Tanda Vital Ibu (Buku KIA)</h3>
        <table>
          <thead>
            <tr>
              <th>Tanggal Periksa</th>
              <th style="text-align: center;">Usia</th>
              <th style="text-align: center;">Tensi (mmHg)</th>
              <th style="text-align: center;">BB Mama</th>
              <th style="text-align: center;">Hb / LiLA</th>
              <th>Keluhan &amp; Catatan</th>
            </tr>
          </thead>
          <tbody>
            ${vitalsRows || '<tr><td colspan="6" style="padding: 12px; text-align: center; color: #888;">Belum ada riwayat tanda vital ibu</td></tr>'}
          </tbody>
        </table>
      </div>

      <div style="margin-bottom: 20px;">
        <h3 style="color: #5A8E92; margin-bottom: 6px;">Riwayat Pemeriksaan USG Janin</h3>
        <table>
          <thead>
            <tr>
              <th>Tanggal USG</th>
              <th style="text-align: center;">Usia</th>
              <th style="text-align: center;">TBJ (EFW)</th>
              <th style="text-align: center;">DJJ</th>
              <th style="text-align: center;">AFI / Plasenta</th>
              <th>Catatan Dokter</th>
            </tr>
          </thead>
          <tbody>
            ${usgRows || '<tr><td colspan="6" style="padding: 12px; text-align: center; color: #888;">Belum ada riwayat catatan USG</td></tr>'}
          </tbody>
        </table>
      </div>

      ${legacyVisitsRows ? `
      <div style="margin-bottom: 20px;">
        <h3 style="color: #5A8E92; margin-bottom: 6px;">Arsip Catatan Kontrol Dokter</h3>
        <table>
          <thead>
            <tr>
              <th>Tanggal Periksa</th>
              <th style="text-align: center;">Usia</th>
              <th style="text-align: center;">Tensi (mmHg)</th>
              <th style="text-align: center;">BB Mama</th>
              <th style="text-align: center;">Janin / TFU</th>
              <th>Catatan &amp; Resep Medis</th>
            </tr>
          </thead>
          <tbody>
            ${legacyVisitsRows}
          </tbody>
        </table>
      </div>
      ` : ''}

      <div>
        <h3 style="color: #5A8E92; margin-bottom: 6px;">Daftar Catatan &amp; Pertanyaan untuk Dokter</h3>
        <ul style="padding-left: 20px; font-size: 12px;">
          ${questionsList}
        </ul>
      </div>

      <div class="footer">
        Dokumen ini dihasilkan secara otomatis oleh Sahabat Bumil • Aplikasi Pendamping Kehamilan Mama &amp; Papa
      </div>

      <script>
        window.onload = function() {
          window.print();
        }
      </script>
    </body>
    </html>
  `;

  printWindow.document.open();
  printWindow.document.write(htmlContent);
  printWindow.document.close();
}

/**
 * Generate a printable HTML Islamic Journal & Memory Recap document.
 */
export function printIslamicJournalRecap({
  profile,
  pregnancyData,
  journalEntries = [],
  islamicDailyLogs = {},
  islamicLibraryDone = [],
}) {
  if (!profile) return;
  const printWindow = window.open('', '_blank');
  if (!printWindow) {
    alert('Harap izinkan pop-up browser untuk mencetak rekap catatan bumil.');
    return;
  }

  const childLabel = `Anak ke-${profile.childNumber || 1}${profile.babyNickname ? ` (${profile.babyNickname})` : ''}`;
  const currentWeek = pregnancyData?.currentWeek || '-';
  const currentDay = pregnancyData?.currentDay || 0;
  const activeDays = Object.values(islamicDailyLogs).filter((arr) => Array.isArray(arr) && arr.length > 0).length;
  const totalAmalan = Object.values(islamicDailyLogs).reduce(
    (sum, arr) => sum + (Array.isArray(arr) ? arr.length : 0),
    0
  );

  const entriesHtml =
    journalEntries.length > 0
      ? journalEntries
          .map(
            (j) => `
          <div style="border: 1px solid #EDE6DF; border-radius: 8px; padding: 12px; margin-bottom: 10px; background: #FDF8F4;">
            <div style="display:flex; justify-content:space-between; font-size:12px; color:#5C5650; margin-bottom:4px;">
              <strong>Mg ${escapeHtml(j.week)}, Hr ${escapeHtml(j.day || 0)} (TM ${escapeHtml(j.trimester || 1)})</strong>
              <span>${escapeHtml(formatDateID(j.date))} · Mood: ${escapeHtml(j.mood || 'tenang')}</span>
            </div>
            ${j.title ? `<div style="font-weight:700; font-size:14px; margin-bottom:4px;">${escapeHtml(j.title)}</div>` : ''}
            <p style="margin:0 0 6px; font-size:13px; white-space:pre-line;">${escapeHtml(j.content)}</p>
            ${j.gratitude ? `<p style="margin:0 0 4px; font-size:12px; color:#2E6468;"><strong>Syukur:</strong> ${escapeHtml(j.gratitude)}</p>` : ''}
            ${j.prayer ? `<p style="margin:0; font-size:12px; color:#943B5E; font-style:italic;"><strong>Doa:</strong> &quot;${escapeHtml(j.prayer)}&quot;</p>` : ''}
          </div>
        `
          )
          .join('')
      : '<p style="color:#6B6560;">Belum ada catatan bumil tersimpan.</p>';

  const html = `
    <!DOCTYPE html>
    <html lang="id">
    <head>
      <meta charset="UTF-8">
      <title>Rekap Catatan Bumil | Sahabat Bumil</title>
      <style>
        body { font-family: 'Segoe UI', Arial, sans-serif; color: #2D2926; padding: 24px; margin: 0; font-size: 13px; line-height: 1.5; }
        h1 { margin: 0; color: #943B5E; font-size: 21px; }
        .sub { color: #5C5650; margin: 4px 0 16px; font-size: 12px; }
        .summary { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; margin-bottom: 18px; }
        .box { background: #FAF2EA; border: 1px solid #EDE6DF; border-radius: 8px; padding: 10px; }
        .box span { display: block; font-size: 11px; color: #5C5650; }
        .box strong { font-size: 15px; color: #2E6468; }
        @media print { body { padding: 0; } }
      </style>
    </head>
    <body>
      <h1>Rekap Perjalanan &amp; Doa Bumil: ${escapeHtml(childLabel)}</h1>
      <p class="sub">${escapeHtml(profile.mamaName || 'Mama')} &amp; ${escapeHtml(profile.papaName || 'Papa')} · Usia Kehamilan: Minggu ${escapeHtml(currentWeek)}, Hari ke-${escapeHtml(currentDay)}</p>

      <div class="summary">
        <div class="box"><span>Hari Aktif Beramal</span><strong>${escapeHtml(activeDays)} hari (${escapeHtml(totalAmalan)} amalan)</strong></div>
        <div class="box"><span>Pustaka &amp; Murottal</span><strong>${escapeHtml(islamicLibraryDone.length)} selesai</strong></div>
        <div class="box"><span>Catatan Bumil</span><strong>${escapeHtml(journalEntries.length)} catatan</strong></div>
      </div>

      <h2 style="font-size:15px; color:#2E6468; margin-bottom:8px;">Kumpulan Catatan, Syukur &amp; Doa</h2>
      ${entriesHtml}
      <script>window.onload = function() { window.print(); };</script>
    </body>
    </html>
  `;

  printWindow.document.open();
  printWindow.document.write(html);
  printWindow.document.close();
}

/**
 * Export all Sahabat Bumil localStorage data to a downloadable JSON file.
 */
export async function exportDataToJSON() {
  const exportData = {
    exportedAt: new Date().toISOString(),
    appVersion: 'Sahabat Bumil v1.1',
    data: {},
  };

  for (let i = 0; i < localStorage.length; i += 1) {
    const key = localStorage.key(i);
    if (!key) continue;
    if (key.startsWith('bumpbuddy_') || Object.values(STORAGE_KEYS).includes(key)) {
      const raw = localStorage.getItem(key);
      if (raw) {
        try {
          exportData.data[key] = JSON.parse(raw);
        } catch {
          exportData.data[key] = raw;
        }
      }
    }
  }

  const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  const dateStr = new Date().toISOString().split('T')[0];
  link.download = `bumpbuddy_backup_${dateStr}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Import and restore data from a JSON file.
 * @param {File} file
 * @returns {Promise<{ success: boolean, message: string }>}
 */
export async function importDataFromJSON(file) {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const parsed = JSON.parse(e.target.result);
        if (!parsed.data) {
          resolve({ success: false, message: 'Format file cadangan tidak valid.' });
          return;
        }

        Object.entries(parsed.data).forEach(([key, val]) => {
          if (typeof val === 'object') {
            localStorage.setItem(key, JSON.stringify(val));
          } else {
            localStorage.setItem(key, String(val));
          }
        });

        resolve({ success: true, message: 'Semua data berhasil dipulihkan!' });
      } catch (err) {
        resolve({ success: false, message: `Gagal membaca file: ${err.message}` });
      }
    };
    reader.onerror = () => resolve({ success: false, message: 'Gagal membuka file.' });
    reader.readAsText(file);
  });
}

/**
 * Print a clean, gentle Birth Plan document ready to bring to the hospital.
 */
export function printBirthPlan({ profile, pregnancyData, plan }) {
  const win = window.open('', '_blank');
  if (!win) return;
  const mama = escapeHtml(profile?.mamaName || profile?.name || 'Mama');
  const papa = escapeHtml(profile?.papaName || profile?.partnerName || 'Papa');
  const renderList = (arr) =>
    (arr || []).length > 0
      ? `<ul>${arr.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}</ul>`
      : '<p style="color:#777;">Belum dipilih</p>';

  win.document.open();
  win.document.write(`<!doctype html><html lang="id"><head><meta charset="utf-8" />
    <title>Rencana Persalinan - ${mama}</title>
    <style>
      body { font-family: 'Segoe UI', sans-serif; color: #2d2926; max-width: 720px; margin: 28px auto; padding: 0 20px; line-height: 1.6; }
      h1 { color: #b8527a; margin-bottom: 4px; }
      h2 { color: #2e6468; font-size: 1rem; border-bottom: 1px solid #e2dad2; padding-bottom: 4px; margin-top: 20px; }
      .meta { font-size: 0.9rem; color: #5c5650; margin-bottom: 18px; }
      ul { margin: 8px 0; padding-left: 20px; }
      .note { background: #fdf8f4; border-left: 3px solid #b8527a; padding: 10px 14px; margin-top: 14px; font-size: 0.9rem; }
    </style></head><body>
    <h1>Rencana Persalinan (Birth Plan)</h1>
    <div class="meta"><strong>${mama} &amp; ${papa}</strong> · Anak ke-${escapeHtml(profile?.childNumber || 1)} · Usia Kehamilan Mg ${escapeHtml(pregnancyData?.currentWeek || '-')}</div>
    <p><em>Harapan ini disiapkan untuk berdiskusi hangat bersama tim dokter/bidan. Keselamatan ibu dan bayi selalu menjadi prioritas utama.</em></p>
    <h2>1. Pendamping &amp; Harapan Utama</h2>
    <p><strong>Pendamping:</strong> ${escapeHtml(plan?.companion || '-')}</p>
    <p><strong>Harapan:</strong> ${escapeHtml(plan?.deliveryHope || '-')}</p>
    <h2>2. Suasana Ruang Bersalin</h2>
    ${renderList(plan?.ambiance)}
    <h2>3. Kenyamanan &amp; Mengelola Kontraksi</h2>
    ${renderList(plan?.painComfort)}
    <h2>4. Setelah Si Kecil Lahir</h2>
    ${renderList(plan?.afterBirth)}
    ${plan?.allergies || plan?.specialNotes ? `<div class="note">
      ${plan.allergies ? `<p><strong>Alergi / Kondisi Khusus:</strong> ${escapeHtml(plan.allergies)}</p>` : ''}
      ${plan.specialNotes ? `<p><strong>Pesan untuk Tim Medis:</strong> ${escapeHtml(plan.specialNotes)}</p>` : ''}
    </div>` : ''}
    <script>window.onload = function(){ window.print(); };</script>
  </body></html>`);
  win.document.close();
}

/**
 * Print recent daily symptom summary to show during Ob-Gyn / Midwife checkups.
 */
export function printSymptomRecap({ profile, pregnancyData, logs = [], frequencyStats = [], rangeDays = 14 }) {
  const win = window.open('', '_blank');
  if (!win) return;
  const mama = escapeHtml(profile?.mamaName || profile?.name || 'Mama');
  const freqHtml = frequencyStats.length
    ? `<ul>${frequencyStats.map((f) => `<li><strong>${escapeHtml(f.meta?.label || f.id)}:</strong> ${escapeHtml(f.count)} kali</li>`).join('')}</ul>`
    : '<p>Tidak ada keluhan dominan tercatat.</p>';
  const rowsHtml = logs.length
    ? logs
        .map(
          (l) => `<tr>
            <td>${escapeHtml(formatDateID(l.date))}</td>
            <td>Mg ${escapeHtml(l.week)}</td>
            <td>${
              (l.symptoms || [])
                .map((s) => {
                  const symLabel = SYMPTOM_LABEL_MAP[s.id] || s.id;
                  const sevLabel = SEVERITY_LABEL_MAP[s.severity] || s.severity;
                  return `${escapeHtml(symLabel)} (${escapeHtml(sevLabel)})`;
                })
                .join(', ') || '-'
            }</td>
            <td>${escapeHtml(SLEEP_LABEL_MAP[l.sleepQuality] || l.sleepQuality || '-')}</td>
            <td>${escapeHtml(l.notes || '-')}</td>
          </tr>`,
        )
        .join('')
    : '<tr><td colspan="5">Belum ada catatan pada rentang ini.</td></tr>';

  win.document.open();
  win.document.write(`<!doctype html><html lang="id"><head><meta charset="utf-8" />
    <title>Rekap Gejala Harian - ${mama}</title>
    <style>
      body { font-family: 'Segoe UI', sans-serif; color: #2d2926; max-width: 760px; margin: 28px auto; padding: 0 20px; line-height: 1.5; }
      h1 { color: #b8527a; margin-bottom: 4px; }
      h2 { color: #2e6468; font-size: 1rem; margin-top: 20px; }
      table { width: 100%; border-collapse: collapse; margin-top: 10px; font-size: 0.85rem; }
      th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
      th { background: #fdf8f4; }
    </style></head><body>
    <h1>Rekap Kondisi &amp; Gejala Harian (${escapeHtml(rangeDays)} Hari Terakhir)</h1>
    <p><strong>${mama}</strong> · Anak ke-${escapeHtml(profile?.childNumber || 1)} · Usia Kehamilan Mg ${escapeHtml(pregnancyData?.currentWeek || '-')}, Hr ${escapeHtml(pregnancyData?.currentDay || 0)}</p>
    <h2>Ringkasan Frekuensi Keluhan</h2>
    ${freqHtml}
    <h2>Catatan Harian</h2>
    <table><thead><tr><th>Tanggal</th><th>Usia</th><th>Keluhan</th><th>Tidur</th><th>Catatan</th></tr></thead><tbody>${rowsHtml}</tbody></table>
    <script>window.onload = function(){ window.print(); };</script>
  </body></html>`);
  win.document.close();
}
