import{An as e,Cn as t,En as n,On as r,Qn as i,Xn as a,Zn as o,ar as s,jn as c,kn as l,lr as u,sr as d,ur as f}from"./index-Ctd8_A7t.js";import{n as p,r as m,t as h}from"./symptomCatalog-BRhLC78Z.js";var g=Object.fromEntries(m.map(e=>[e.id,e.label])),_=Object.fromEntries(h.map(e=>[e.id,e.label])),v=Object.fromEntries(p.map(e=>[e.id,e.label]));function y(e){return String(e??``).replace(/&/g,`&amp;`).replace(/</g,`&lt;`).replace(/>/g,`&gt;`).replace(/"/g,`&quot;`).replace(/'/g,`&#39;`)}async function b(){let[c,p,m,h,g,_,v]=await Promise.all([d(),o(),i(),a(),u(),f(),s()]);if(!c)return;let b=c.hpht?l(c.hpht):`-`,x=c.hpht?r(c.hpht):0,S=c.hpht?t(c.hpht):`-`,C=c.hpht?e(b):null,w=c.p4k||{},T=_[0]||null,E=v[0]||null,D=window.open(``,`_blank`);if(!D){alert(`Harap izinkan pop-up browser untuk mencetak ringkasan medis.`);return}let O=v.length>0?v.map(e=>`
      <tr>
        <td style="padding: 8px; border: 1px solid #ddd;">${y(n(e.date))}</td>
        <td style="padding: 8px; border: 1px solid #ddd; text-align: center;">Mg ${y(e.week)}</td>
        <td style="padding: 8px; border: 1px solid #ddd; text-align: center;">${e.systolic&&e.diastolic?`${y(e.systolic)}/${y(e.diastolic)}`:`-`}</td>
        <td style="padding: 8px; border: 1px solid #ddd; text-align: center;">${e.weight?`${y(e.weight)} kg`:`-`}</td>
        <td style="padding: 8px; border: 1px solid #ddd; text-align: center;">${e.hemoglobin?`${y(e.hemoglobin)} g/dL`:`-`} / ${e.lila?`${y(e.lila)} cm`:`-`}</td>
        <td style="padding: 8px; border: 1px solid #ddd;">${y([e.symptoms,e.notes].filter(Boolean).join(` · `)||`-`)}</td>
      </tr>
    `).join(``):``,k=_.length>0?_.map(e=>`
      <tr>
        <td style="padding: 8px; border: 1px solid #ddd;">${y(n(e.date))}</td>
        <td style="padding: 8px; border: 1px solid #ddd; text-align: center;">Mg ${y(e.week)}</td>
        <td style="padding: 8px; border: 1px solid #ddd; text-align: center;">${e.efw?`${y(e.efw)} g`:`-`}</td>
        <td style="padding: 8px; border: 1px solid #ddd; text-align: center;">${e.djj?`${y(e.djj)} bpm`:`-`}</td>
        <td style="padding: 8px; border: 1px solid #ddd; text-align: center;">${e.afi?`${y(e.afi)} cm`:`-`} / ${y(e.placenta||`-`)}</td>
        <td style="padding: 8px; border: 1px solid #ddd;">${y(e.notes||`-`)}</td>
      </tr>
    `).join(``):``,A=p.length>0?p.map(e=>`
      <tr>
        <td style="padding: 8px; border: 1px solid #ddd;">${y(n(e.date))}</td>
        <td style="padding: 8px; border: 1px solid #ddd; text-align: center;">Mg ${y(e.week)}</td>
        <td style="padding: 8px; border: 1px solid #ddd; text-align: center;">${y(e.bloodPressure||`-`)}</td>
        <td style="padding: 8px; border: 1px solid #ddd; text-align: center;">${e.motherWeight?`${y(e.motherWeight)} kg`:`-`}</td>
        <td style="padding: 8px; border: 1px solid #ddd; text-align: center;">${y(e.babyWeight||`-`)}</td>
        <td style="padding: 8px; border: 1px solid #ddd;">${y(e.doctorNotes||`-`)}</td>
      </tr>
    `).join(``):``,j=h.length>0?h.map(e=>`
      <li style="margin-bottom: 6px;">
        <strong>[${e.isAnswered?`✓ Terjawab`:`Perlu Ditanyakan`}]</strong> ${y(e.text)}
      </li>
    `).join(``):`<p style="color: #888;">Tidak ada catatan pertanyaan.</p>`,M=`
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
          <p>Dicetak: ${y(n(new Date().toISOString().split(`T`)[0]))}</p>
        </div>
      </div>

      <div class="grid">
        <div class="card">
          <h3>Identitas Calon Orang Tua</h3>
          <div class="row"><span>Nama Calon Mama:</span> <strong>${y(c.mamaName||`Mama`)}</strong></div>
          <div class="row"><span>Nama Calon Papa:</span> <strong>${y(c.papaName||`Papa`)}</strong></div>
          <div class="row"><span>Asuransi / Pembayaran:</span> <strong style="text-transform: uppercase;">${y(c.insuranceType||`BPJS`)}</strong></div>
          <div class="row"><span>Faskes / Rumah Sakit:</span> <strong>${y(c.hospitalName||`Belum diisi`)}</strong></div>
          <div class="row"><span>Dokter Kandungan / Bidan:</span> <strong>${y(c.doctorName||`Belum diisi`)}</strong></div>
        </div>

        <div class="card">
          <h3>Data Gestasi &amp; Kelahiran</h3>
          <div class="row"><span>Kehamilan:</span> <strong>Anak ke-${y(c.childNumber||1)}${c.babyNickname?` (${y(c.babyNickname)})`:``}</strong></div>
          <div class="row"><span>Hari Pertama Haid Terakhir (HPHT):</span> <strong>${y(c.hpht?n(c.hpht):`-`)}</strong></div>
          <div class="row"><span>Hari Perkiraan Lahir (HPL):</span> <strong style="color: #D88EAA; font-size: 14px;">${y(S===`-`?`-`:n(S))}</strong></div>
          <div class="row"><span>Usia Kehamilan Saat Ini:</span> <strong>Minggu ${y(b)}, Hari ke-${y(x)}</strong></div>
          <div class="row"><span>Trimester:</span> <strong>${y(C?.label||`-`)}</strong></div>
          <div class="row"><span>Konsumsi TTD (Buku KIA):</span> <strong>${y(g.count)} / ${y(g.target)} tablet</strong></div>
          <div class="row"><span>Barang Tas Bersalin Siap:</span> <strong>${y(m.length)} item dipacking</strong></div>
        </div>
      </div>

      <div class="card" style="margin-bottom: 18px;">
        <h3>Kartu P4K &amp; Rencana Persalinan (Buku KIA)</h3>
        <div class="grid" style="margin-bottom: 0; gap: 12px;">
          <div>
            <div class="row"><span>Gol. Darah / Rhesus:</span> <strong>${w.bloodType?y(`${w.bloodType} ${w.rhesus||``}`.trim()):`Belum diisi`}</strong></div>
            <div class="row"><span>Calon Pendonor 1:</span> <strong>${w.donor1Name?`${y(w.donor1Name)} (${y(w.donor1Phone||`-`)})`:`Belum diisi`}</strong></div>
            <div class="row"><span>Calon Pendonor 2:</span> <strong>${w.donor2Name?`${y(w.donor2Name)} (${y(w.donor2Phone||`-`)})`:`Belum diisi`}</strong></div>
          </div>
          <div>
            <div class="row"><span>Transportasi Siaga:</span> <strong>${y(w.transport||`Belum diisi`)}</strong></div>
            <div class="row"><span>RS / Faskes Cadangan:</span> <strong>${y(w.backupHospital||`Belum diisi`)}</strong></div>
            <div class="row"><span>Pendamping &amp; Preferensi:</span> <strong>${y(w.companion||c.papaName||`-`)} (IMD: ${w.imdPreference===!1?`Tidak`:`Ya`}, Rawat Gabung: ${w.roomingInPreference===!1?`Tidak`:`Ya`})</strong></div>
          </div>
        </div>
      </div>

      ${T||E?`
      <div class="grid">
        <div class="card">
          <h3>Biometri USG Terakhir</h3>
          ${T?`
            <div class="row"><span>Tanggal / Usia:</span> <strong>${y(n(T.date))} (Mg ${y(T.week)})</strong></div>
            <div class="row"><span>Taksiran Berat (TBJ) &amp; DJJ:</span> <strong>${T.efw?`${y(T.efw)} g`:`-`} / ${T.djj?`${y(T.djj)} bpm`:`-`}</strong></div>
            <div class="row"><span>AFI &amp; Plasenta:</span> <strong>${T.afi?`${y(T.afi)} cm`:`-`} / ${y(T.placenta||`-`)}</strong></div>
          `:`<p style="color:#888;margin:0;">Belum ada catatan USG.</p>`}
        </div>
        <div class="card">
          <h3>Tanda Vital Ibu Terakhir</h3>
          ${E?`
            <div class="row"><span>Tanggal / Usia:</span> <strong>${y(n(E.date))} (Mg ${y(E.week)})</strong></div>
            <div class="row"><span>Tensi &amp; Berat Badan:</span> <strong>${E.systolic?`${y(E.systolic)}/${y(E.diastolic)} mmHg`:`-`} / ${E.weight?`${y(E.weight)} kg`:`-`}</strong></div>
            <div class="row"><span>Hb &amp; LiLA:</span> <strong>${E.hemoglobin?`${y(E.hemoglobin)} g/dL`:`-`} / ${E.lila?`${y(E.lila)} cm`:`-`}</strong></div>
          `:`<p style="color:#888;margin:0;">Belum ada catatan vital ibu.</p>`}
        </div>
      </div>
      `:``}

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
            ${O||`<tr><td colspan="6" style="padding: 12px; text-align: center; color: #888;">Belum ada riwayat tanda vital ibu</td></tr>`}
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
            ${k||`<tr><td colspan="6" style="padding: 12px; text-align: center; color: #888;">Belum ada riwayat catatan USG</td></tr>`}
          </tbody>
        </table>
      </div>

      ${A?`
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
            ${A}
          </tbody>
        </table>
      </div>
      `:``}

      <div>
        <h3 style="color: #5A8E92; margin-bottom: 6px;">Daftar Catatan &amp; Pertanyaan untuk Dokter</h3>
        <ul style="padding-left: 20px; font-size: 12px;">
          ${j}
        </ul>
      </div>

      <div class="footer">
        Dokumen ini dihasilkan secara otomatis oleh Sahabat Bumil • Aplikasi Pendamping Kehamilan Mama &amp; Papa
      </div>

      <script>
        window.onload = function() {
          window.print();
        }
      <\/script>
    </body>
    </html>
  `;D.document.open(),D.document.write(M),D.document.close()}function x({profile:e,pregnancyData:t,journalEntries:r=[],islamicDailyLogs:i={},islamicLibraryDone:a=[]}){if(!e)return;let o=window.open(``,`_blank`);if(!o){alert(`Harap izinkan pop-up browser untuk mencetak rekap catatan bumil.`);return}let s=`Anak ke-${e.childNumber||1}${e.babyNickname?` (${e.babyNickname})`:``}`,c=t?.currentWeek||`-`,l=t?.currentDay||0,u=Object.values(i).filter(e=>Array.isArray(e)&&e.length>0).length,d=Object.values(i).reduce((e,t)=>e+(Array.isArray(t)?t.length:0),0),f=r.length>0?r.map(e=>`
          <div style="border: 1px solid #EDE6DF; border-radius: 8px; padding: 12px; margin-bottom: 10px; background: #FDF8F4;">
            <div style="display:flex; justify-content:space-between; font-size:12px; color:#5C5650; margin-bottom:4px;">
              <strong>Mg ${y(e.week)}, Hr ${y(e.day||0)} (TM ${y(e.trimester||1)})</strong>
              <span>${y(n(e.date))} · Mood: ${y(e.mood||`tenang`)}</span>
            </div>
            ${e.title?`<div style="font-weight:700; font-size:14px; margin-bottom:4px;">${y(e.title)}</div>`:``}
            <p style="margin:0 0 6px; font-size:13px; white-space:pre-line;">${y(e.content)}</p>
            ${e.gratitude?`<p style="margin:0 0 4px; font-size:12px; color:#2E6468;"><strong>Syukur:</strong> ${y(e.gratitude)}</p>`:``}
            ${e.prayer?`<p style="margin:0; font-size:12px; color:#943B5E; font-style:italic;"><strong>Doa:</strong> &quot;${y(e.prayer)}&quot;</p>`:``}
          </div>
        `).join(``):`<p style="color:#6B6560;">Belum ada catatan bumil tersimpan.</p>`,p=`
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
      <h1>Rekap Perjalanan &amp; Doa Bumil: ${y(s)}</h1>
      <p class="sub">${y(e.mamaName||`Mama`)} &amp; ${y(e.papaName||`Papa`)} · Usia Kehamilan: Minggu ${y(c)}, Hari ke-${y(l)}</p>

      <div class="summary">
        <div class="box"><span>Hari Aktif Beramal</span><strong>${y(u)} hari (${y(d)} amalan)</strong></div>
        <div class="box"><span>Pustaka &amp; Murottal</span><strong>${y(a.length)} selesai</strong></div>
        <div class="box"><span>Catatan Bumil</span><strong>${y(r.length)} catatan</strong></div>
      </div>

      <h2 style="font-size:15px; color:#2E6468; margin-bottom:8px;">Kumpulan Catatan, Syukur &amp; Doa</h2>
      ${f}
      <script>window.onload = function() { window.print(); };<\/script>
    </body>
    </html>
  `;o.document.open(),o.document.write(p),o.document.close()}async function S(){let e={exportedAt:new Date().toISOString(),appVersion:`Sahabat Bumil v1.1`,data:{}};for(let t=0;t<localStorage.length;t+=1){let n=localStorage.key(t);if(n&&(n.startsWith(`bumpbuddy_`)||Object.values(c).includes(n))){let t=localStorage.getItem(n);if(t)try{e.data[n]=JSON.parse(t)}catch{e.data[n]=t}}}let t=new Blob([JSON.stringify(e,null,2)],{type:`application/json`}),n=URL.createObjectURL(t),r=document.createElement(`a`);r.href=n,r.download=`bumpbuddy_backup_${new Date().toISOString().split(`T`)[0]}.json`,document.body.appendChild(r),r.click(),document.body.removeChild(r),URL.revokeObjectURL(n)}async function C(e){return new Promise(t=>{let n=new FileReader;n.onload=e=>{try{let n=JSON.parse(e.target.result);if(!n.data){t({success:!1,message:`Format file cadangan tidak valid.`});return}Object.entries(n.data).forEach(([e,t])=>{typeof t==`object`?localStorage.setItem(e,JSON.stringify(t)):localStorage.setItem(e,String(t))}),t({success:!0,message:`Semua data berhasil dipulihkan!`})}catch(e){t({success:!1,message:`Gagal membaca file: ${e.message}`})}},n.onerror=()=>t({success:!1,message:`Gagal membuka file.`}),n.readAsText(e)})}function w({profile:e,pregnancyData:t,plan:n}){let r=window.open(``,`_blank`);if(!r)return;let i=y(e?.mamaName||e?.name||`Mama`),a=y(e?.papaName||e?.partnerName||`Papa`),o=e=>(e||[]).length>0?`<ul>${e.map(e=>`<li>${y(e)}</li>`).join(``)}</ul>`:`<p style="color:#777;">Belum dipilih</p>`;r.document.open(),r.document.write(`<!doctype html><html lang="id"><head><meta charset="utf-8" />
    <title>Rencana Persalinan - ${i}</title>
    <style>
      body { font-family: 'Segoe UI', sans-serif; color: #2d2926; max-width: 720px; margin: 28px auto; padding: 0 20px; line-height: 1.6; }
      h1 { color: #b8527a; margin-bottom: 4px; }
      h2 { color: #2e6468; font-size: 1rem; border-bottom: 1px solid #e2dad2; padding-bottom: 4px; margin-top: 20px; }
      .meta { font-size: 0.9rem; color: #5c5650; margin-bottom: 18px; }
      ul { margin: 8px 0; padding-left: 20px; }
      .note { background: #fdf8f4; border-left: 3px solid #b8527a; padding: 10px 14px; margin-top: 14px; font-size: 0.9rem; }
    </style></head><body>
    <h1>Rencana Persalinan (Birth Plan)</h1>
    <div class="meta"><strong>${i} &amp; ${a}</strong> · Anak ke-${y(e?.childNumber||1)} · Usia Kehamilan Mg ${y(t?.currentWeek||`-`)}</div>
    <p><em>Harapan ini disiapkan untuk berdiskusi hangat bersama tim dokter/bidan. Keselamatan ibu dan bayi selalu menjadi prioritas utama.</em></p>
    <h2>1. Pendamping &amp; Harapan Utama</h2>
    <p><strong>Pendamping:</strong> ${y(n?.companion||`-`)}</p>
    <p><strong>Harapan:</strong> ${y(n?.deliveryHope||`-`)}</p>
    <h2>2. Suasana Ruang Bersalin</h2>
    ${o(n?.ambiance)}
    <h2>3. Kenyamanan &amp; Mengelola Kontraksi</h2>
    ${o(n?.painComfort)}
    <h2>4. Setelah Si Kecil Lahir</h2>
    ${o(n?.afterBirth)}
    ${n?.allergies||n?.specialNotes?`<div class="note">
      ${n.allergies?`<p><strong>Alergi / Kondisi Khusus:</strong> ${y(n.allergies)}</p>`:``}
      ${n.specialNotes?`<p><strong>Pesan untuk Tim Medis:</strong> ${y(n.specialNotes)}</p>`:``}
    </div>`:``}
    <script>window.onload = function(){ window.print(); };<\/script>
  </body></html>`),r.document.close()}function T({profile:e,pregnancyData:t,logs:r=[],frequencyStats:i=[],rangeDays:a=14}){let o=window.open(``,`_blank`);if(!o)return;let s=y(e?.mamaName||e?.name||`Mama`),c=i.length?`<ul>${i.map(e=>`<li><strong>${y(e.meta?.label||e.id)}:</strong> ${y(e.count)} kali</li>`).join(``)}</ul>`:`<p>Tidak ada keluhan dominan tercatat.</p>`,l=r.length?r.map(e=>`<tr>
            <td>${y(n(e.date))}</td>
            <td>Mg ${y(e.week)}</td>
            <td>${(e.symptoms||[]).map(e=>{let t=g[e.id]||e.id,n=_[e.severity]||e.severity;return`${y(t)} (${y(n)})`}).join(`, `)||`-`}</td>
            <td>${y(v[e.sleepQuality]||e.sleepQuality||`-`)}</td>
            <td>${y(e.notes||`-`)}</td>
          </tr>`).join(``):`<tr><td colspan="5">Belum ada catatan pada rentang ini.</td></tr>`;o.document.open(),o.document.write(`<!doctype html><html lang="id"><head><meta charset="utf-8" />
    <title>Rekap Gejala Harian - ${s}</title>
    <style>
      body { font-family: 'Segoe UI', sans-serif; color: #2d2926; max-width: 760px; margin: 28px auto; padding: 0 20px; line-height: 1.5; }
      h1 { color: #b8527a; margin-bottom: 4px; }
      h2 { color: #2e6468; font-size: 1rem; margin-top: 20px; }
      table { width: 100%; border-collapse: collapse; margin-top: 10px; font-size: 0.85rem; }
      th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
      th { background: #fdf8f4; }
    </style></head><body>
    <h1>Rekap Kondisi &amp; Gejala Harian (${y(a)} Hari Terakhir)</h1>
    <p><strong>${s}</strong> · Anak ke-${y(e?.childNumber||1)} · Usia Kehamilan Mg ${y(t?.currentWeek||`-`)}, Hr ${y(t?.currentDay||0)}</p>
    <h2>Ringkasan Frekuensi Keluhan</h2>
    ${c}
    <h2>Catatan Harian</h2>
    <table><thead><tr><th>Tanggal</th><th>Usia</th><th>Keluhan</th><th>Tidur</th><th>Catatan</th></tr></thead><tbody>${l}</tbody></table>
    <script>window.onload = function(){ window.print(); };<\/script>
  </body></html>`),o.document.close()}export{b as a,x as i,C as n,T as o,w as r,S as t};