import{n as e}from"./jsx-runtime-ByRH__gN.js";import{En as t,In as n,Ln as r,Mn as i,Pn as a,Qt as o,Tn as s,an as c,in as l,on as u,rn as d,tn as f,wn as p}from"./index-CVy95zN5.js";var m={name:`printer`,size:24,node:[[`path`,{d:`M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2`,key:`143wyd`}],[`path`,{d:`M6 9V3a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v6`,key:`1itne7`}],[`rect`,{x:`6`,y:`14`,width:`12`,height:`8`,rx:`1`,key:`1ue0tg`}]]};m.node;var h=e(m);async function g(){let[e,u,m,h,g,_,v]=await Promise.all([a(),s(),t(),p(),n(),r(),i()]);if(!e)return;let y=e.hpht?l(e.hpht):`-`,b=e.hpht?d(e.hpht):0,x=e.hpht?o(e.hpht):`-`,S=e.hpht?c(y):null,C=e.p4k||{},w=_[0]||null,T=v[0]||null,E=window.open(``,`_blank`);if(!E){alert(`Harap izinkan pop-up browser untuk mencetak ringkasan medis.`);return}let D=u.length>0?u.map(e=>`
      <tr>
        <td style="padding: 8px; border: 1px solid #ddd;">${f(e.date)}</td>
        <td style="padding: 8px; border: 1px solid #ddd; text-align: center;">Mg ${e.week}</td>
        <td style="padding: 8px; border: 1px solid #ddd; text-align: center;">${e.bloodPressure||`-`}</td>
        <td style="padding: 8px; border: 1px solid #ddd; text-align: center;">${e.motherWeight?`${e.motherWeight} kg`:`-`}</td>
        <td style="padding: 8px; border: 1px solid #ddd; text-align: center;">${e.babyWeight||`-`}</td>
        <td style="padding: 8px; border: 1px solid #ddd;">${e.doctorNotes||`-`}</td>
      </tr>
    `).join(``):`<tr><td colspan="6" style="padding: 12px; text-align: center; color: #888;">Belum ada riwayat catatan kontrol</td></tr>`,O=h.length>0?h.map(e=>`
      <li style="margin-bottom: 6px;">
        <strong>[${e.isAnswered?`✓ Terjawab`:`Perlu Ditanyakan`}]</strong> ${e.text}
      </li>
    `).join(``):`<p style="color: #888;">Tidak ada catatan pertanyaan.</p>`,k=`
    <!DOCTYPE html>
    <html lang="id">
    <head>
      <meta charset="UTF-8">
      <title>Ringkasan Medis Kehamilan | Bumil Ceria</title>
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
        }
        .row span { color: #666; }
        .row strong { color: #2D2926; }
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
          <h1>Bumil Ceria: Ringkasan Medis Kehamilan</h1>
          <p>Dokumen Portabel Pemantauan Kehamilan Calon Orang Tua</p>
        </div>
        <div style="text-align: right;">
          <p>Dicetak: ${f(new Date().toISOString().split(`T`)[0])}</p>
        </div>
      </div>

      <div class="grid">
        <div class="card">
          <h3>Identitas Calon Orang Tua</h3>
          <div class="row"><span>Nama Calon Mama:</span> <strong>${e.mamaName}</strong></div>
          <div class="row"><span>Nama Calon Papa:</span> <strong>${e.papaName}</strong></div>
          <div class="row"><span>Asuransi / Pembayaran:</span> <strong style="text-transform: uppercase;">${e.insuranceType||`BPJS`}</strong></div>
          <div class="row"><span>Faskes / Rumah Sakit:</span> <strong>${e.hospitalName||`Belum diisi`}</strong></div>
          <div class="row"><span>Dokter Kandungan / Bidan:</span> <strong>${e.doctorName||`Belum diisi`}</strong></div>
        </div>

        <div class="card">
          <h3>Data Gestasi & Kelahiran</h3>
          <div class="row"><span>Kehamilan:</span> <strong>Anak ke-${e.childNumber||1}${e.babyNickname?` (${e.babyNickname})`:``}</strong></div>
          <div class="row"><span>Hari Pertama Haid Terakhir (HPHT):</span> <strong>${f(e.hpht)}</strong></div>
          <div class="row"><span>Hari Perkiraan Lahir (HPL):</span> <strong style="color: #D88EAA; font-size: 14px;">${f(x)}</strong></div>
          <div class="row"><span>Usia Kehamilan Saat Ini:</span> <strong>Minggu ${y}, Hari ke-${b}</strong></div>
          <div class="row"><span>Trimester:</span> <strong>${S?.label||`-`}</strong></div>
          <div class="row"><span>Konsumsi TTD (Buku KIA):</span> <strong>${g.count} / ${g.target} tablet</strong></div>
          <div class="row"><span>Barang Tas Bersalin Siap:</span> <strong>${m.length} item dipacking</strong></div>
        </div>
      </div>

      <div class="card" style="margin-bottom: 18px;">
        <h3>Kartu P4K &amp; Rencana Persalinan (Buku KIA)</h3>
        <div class="grid" style="margin-bottom: 0; gap: 12px;">
          <div>
            <div class="row"><span>Gol. Darah / Rhesus:</span> <strong>${C.bloodType?`${C.bloodType} ${C.rhesus||``}`.trim():`Belum diisi`}</strong></div>
            <div class="row"><span>Calon Pendonor 1:</span> <strong>${C.donor1Name?`${C.donor1Name} (${C.donor1Phone||`-`})`:`Belum diisi`}</strong></div>
            <div class="row"><span>Calon Pendonor 2:</span> <strong>${C.donor2Name?`${C.donor2Name} (${C.donor2Phone||`-`})`:`Belum diisi`}</strong></div>
          </div>
          <div>
            <div class="row"><span>Transportasi Siaga:</span> <strong>${C.transport||`Belum diisi`}</strong></div>
            <div class="row"><span>RS / Faskes Cadangan:</span> <strong>${C.backupHospital||`Belum diisi`}</strong></div>
            <div class="row"><span>Pendamping &amp; Preferensi:</span> <strong>${C.companion||e.papaName||`-`} (IMD: ${C.imdPreference===!1?`Tidak`:`Ya`}, Rawat Gabung: ${C.roomingInPreference===!1?`Tidak`:`Ya`})</strong></div>
          </div>
        </div>
      </div>

      ${w||T?`
      <div class="grid">
        <div class="card">
          <h3>Biometri USG Terakhir</h3>
          ${w?`
            <div class="row"><span>Tanggal / Usia:</span> <strong>${f(w.date)} (Mg ${w.week})</strong></div>
            <div class="row"><span>Taksiran Berat (TBJ) &amp; DJJ:</span> <strong>${w.efw?`${w.efw} g`:`-`} / ${w.djj?`${w.djj} bpm`:`-`}</strong></div>
            <div class="row"><span>AFI &amp; Plasenta:</span> <strong>${w.afi?`${w.afi} cm`:`-`} / ${w.placenta||`-`}</strong></div>
          `:`<p style="color:#888;margin:0;">Belum ada catatan USG.</p>`}
        </div>
        <div class="card">
          <h3>Tanda Vital Ibu Terakhir</h3>
          ${T?`
            <div class="row"><span>Tanggal / Usia:</span> <strong>${f(T.date)} (Mg ${T.week})</strong></div>
            <div class="row"><span>Tensi &amp; Berat Badan:</span> <strong>${T.systolic?`${T.systolic}/${T.diastolic} mmHg`:`-`} / ${T.weight?`${T.weight} kg`:`-`}</strong></div>
            <div class="row"><span>Hb &amp; LiLA:</span> <strong>${T.hemoglobin?`${T.hemoglobin} g/dL`:`-`} / ${T.lila?`${T.lila} cm`:`-`}</strong></div>
          `:`<p style="color:#888;margin:0;">Belum ada catatan vital ibu.</p>`}
        </div>
      </div>
      `:``}

      <div style="margin-bottom: 20px;">
        <h3 style="color: #5A8E92; margin-bottom: 6px;">Riwayat Pemeriksaan & Kontrol Dokter</h3>
        <table>
          <thead>
            <tr>
              <th>Tanggal Periksa</th>
              <th style="text-align: center;">Usia</th>
              <th style="text-align: center;">Tensi (mmHg)</th>
              <th style="text-align: center;">BB Mama</th>
              <th style="text-align: center;">Janin / TFU</th>
              <th>Catatan & Resep Medis</th>
            </tr>
          </thead>
          <tbody>
            ${D}
          </tbody>
        </table>
      </div>

      <div>
        <h3 style="color: #5A8E92; margin-bottom: 6px;">Daftar Catatan & Pertanyaan untuk Dokter</h3>
        <ul style="padding-left: 20px; font-size: 12px;">
          ${O}
        </ul>
      </div>

      <div class="footer">
        Dokumen ini dihasilkan secara otomatis oleh Bumil Ceria • Aplikasi Pendamping Kehamilan Mama & Papa (Bandar Lampung)
      </div>

      <script>
        window.onload = function() {
          window.print();
        }
      <\/script>
    </body>
    </html>
  `;E.document.open(),E.document.write(k),E.document.close()}function _({profile:e,pregnancyData:t,journalEntries:n=[],islamicDailyLogs:r={},islamicLibraryDone:i=[]}){if(!e)return;let a=window.open(``,`_blank`);if(!a){alert(`Harap izinkan pop-up browser untuk mencetak rekap catatan bumil.`);return}let o=`Anak ke-${e.childNumber||1}${e.babyNickname?` (${e.babyNickname})`:``}`,s=t?.currentWeek||`-`,c=t?.currentDay||0,l=Object.values(r).filter(e=>Array.isArray(e)&&e.length>0).length,u=Object.values(r).reduce((e,t)=>e+(Array.isArray(t)?t.length:0),0),d=e=>String(e||``).replace(/&/g,`&amp;`).replace(/</g,`&lt;`).replace(/>/g,`&gt;`).replace(/"/g,`&quot;`),p=n.length>0?n.map(e=>`
          <div style="border: 1px solid #EDE6DF; border-radius: 8px; padding: 12px; margin-bottom: 10px; background: #FDF8F4;">
            <div style="display:flex; justify-content:space-between; font-size:12px; color:#5C5650; margin-bottom:4px;">
              <strong>Mg ${e.week}, Hr ${e.day||0} (TM ${e.trimester||1})</strong>
              <span>${f(e.date)} · Mood: ${d(e.mood||`tenang`)}</span>
            </div>
            ${e.title?`<div style="font-weight:700; font-size:14px; margin-bottom:4px;">${d(e.title)}</div>`:``}
            <p style="margin:0 0 6px; font-size:13px; white-space:pre-line;">${d(e.content)}</p>
            ${e.gratitude?`<p style="margin:0 0 4px; font-size:12px; color:#2E6468;"><strong>Syukur:</strong> ${d(e.gratitude)}</p>`:``}
            ${e.prayer?`<p style="margin:0; font-size:12px; color:#943B5E; font-style:italic;"><strong>Doa:</strong> &quot;${d(e.prayer)}&quot;</p>`:``}
          </div>
        `).join(``):`<p style="color:#6B6560;">Belum ada catatan bumil tersimpan.</p>`,m=`
    <!DOCTYPE html>
    <html lang="id">
    <head>
      <meta charset="UTF-8">
      <title>Rekap Catatan Bumil | Bumil Ceria</title>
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
      <h1>Rekap Perjalanan &amp; Doa Bumil: ${d(o)}</h1>
      <p class="sub">${d(e.mamaName||`Mama`)} &amp; ${d(e.papaName||`Papa`)} · Usia Kehamilan: Minggu ${s}, Hari ke-${c}</p>

      <div class="summary">
        <div class="box"><span>Hari Aktif Beramal</span><strong>${l} hari (${u} amalan)</strong></div>
        <div class="box"><span>Pustaka &amp; Murottal</span><strong>${i.length} selesai</strong></div>
        <div class="box"><span>Catatan Bumil</span><strong>${n.length} catatan</strong></div>
      </div>

      <h2 style="font-size:15px; color:#2E6468; margin-bottom:8px;">Kumpulan Catatan, Syukur &amp; Doa</h2>
      ${p}
      <script>window.onload = function() { window.print(); };<\/script>
    </body>
    </html>
  `;a.document.open(),a.document.write(m),a.document.close()}async function v(){let e={exportedAt:new Date().toISOString(),appVersion:`Bumil Ceria v1.1`,data:{}};for(let t=0;t<localStorage.length;t+=1){let n=localStorage.key(t);if(n&&(n.startsWith(`bumpbuddy_`)||Object.values(u).includes(n))){let t=localStorage.getItem(n);if(t)try{e.data[n]=JSON.parse(t)}catch{e.data[n]=t}}}let t=new Blob([JSON.stringify(e,null,2)],{type:`application/json`}),n=URL.createObjectURL(t),r=document.createElement(`a`);r.href=n,r.download=`bumpbuddy_backup_${new Date().toISOString().split(`T`)[0]}.json`,document.body.appendChild(r),r.click(),document.body.removeChild(r),URL.revokeObjectURL(n)}async function y(e){return new Promise(t=>{let n=new FileReader;n.onload=e=>{try{let n=JSON.parse(e.target.result);if(!n.data){t({success:!1,message:`Format file cadangan tidak valid.`});return}Object.entries(n.data).forEach(([e,t])=>{typeof t==`object`?localStorage.setItem(e,JSON.stringify(t)):localStorage.setItem(e,String(t))}),t({success:!0,message:`Semua data berhasil dipulihkan!`})}catch(e){t({success:!1,message:`Gagal membaca file: ${e.message}`})}},n.onerror=()=>t({success:!1,message:`Gagal membuka file.`}),n.readAsText(e)})}function b({profile:e,pregnancyData:t,plan:n}){let r=window.open(``,`_blank`);if(!r)return;let i=e?.mamaName||e?.name||`Mama`,a=e?.papaName||e?.partnerName||`Papa`,o=e=>(e||[]).length>0?`<ul>${e.map(e=>`<li>${e}</li>`).join(``)}</ul>`:`<p style="color:#777;">Belum dipilih</p>`;r.document.write(`<!doctype html><html lang="id"><head><meta charset="utf-8" />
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
    <div class="meta"><strong>${i} &amp; ${a}</strong> · Anak ke-${e?.childNumber||1} · Usia Kehamilan Mg ${t?.currentWeek||`-`}</div>
    <p><em>Harapan ini disiapkan untuk berdiskusi hangat bersama tim dokter/bidan. Keselamatan ibu dan bayi selalu menjadi prioritas utama.</em></p>
    <h2>1. Pendamping &amp; Harapan Utama</h2>
    <p><strong>Pendamping:</strong> ${n?.companion||`-`}</p>
    <p><strong>Harapan:</strong> ${n?.deliveryHope||`-`}</p>
    <h2>2. Suasana Ruang Bersalin</h2>
    ${o(n?.ambiance)}
    <h2>3. Kenyamanan &amp; Mengelola Kontraksi</h2>
    ${o(n?.painComfort)}
    <h2>4. Setelah Si Kecil Lahir</h2>
    ${o(n?.afterBirth)}
    ${n?.allergies||n?.specialNotes?`<div class="note">
      ${n.allergies?`<p><strong>Alergi / Kondisi Khusus:</strong> ${n.allergies}</p>`:``}
      ${n.specialNotes?`<p><strong>Pesan untuk Tim Medis:</strong> ${n.specialNotes}</p>`:``}
    </div>`:``}
    <script>window.onload = function(){ window.print(); };<\/script>
  </body></html>`),r.document.close()}function x({profile:e,pregnancyData:t,logs:n=[],frequencyStats:r=[],rangeDays:i=14}){let a=window.open(``,`_blank`);if(!a)return;let o=e?.mamaName||e?.name||`Mama`,s=r.length?`<ul>${r.map(e=>`<li><strong>${e.meta.label}:</strong> ${e.count} kali</li>`).join(``)}</ul>`:`<p>Tidak ada keluhan dominan tercatat.</p>`,c=n.length?n.map(e=>`<tr>
            <td>${f(e.date)}</td>
            <td>Mg ${e.week}</td>
            <td>${(e.symptoms||[]).map(e=>`${e.id} (${e.severity})`).join(`, `)||`-`}</td>
            <td>${e.sleepQuality||`-`}</td>
            <td>${e.notes||`-`}</td>
          </tr>`).join(``):`<tr><td colspan="5">Belum ada catatan pada rentang ini.</td></tr>`;a.document.write(`<!doctype html><html lang="id"><head><meta charset="utf-8" />
    <title>Rekap Gejala Harian - ${o}</title>
    <style>
      body { font-family: 'Segoe UI', sans-serif; color: #2d2926; max-width: 760px; margin: 28px auto; padding: 0 20px; line-height: 1.5; }
      h1 { color: #b8527a; margin-bottom: 4px; }
      h2 { color: #2e6468; font-size: 1rem; margin-top: 20px; }
      table { width: 100%; border-collapse: collapse; margin-top: 10px; font-size: 0.85rem; }
      th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
      th { background: #fdf8f4; }
    </style></head><body>
    <h1>Rekap Kondisi &amp; Gejala Harian (${i} Hari Terakhir)</h1>
    <p><strong>${o}</strong> · Anak ke-${e?.childNumber||1} · Usia Kehamilan Mg ${t?.currentWeek||`-`}, Hr ${t?.currentDay||0}</p>
    <h2>Ringkasan Frekuensi Keluhan</h2>
    ${s}
    <h2>Catatan Harian</h2>
    <table><thead><tr><th>Tanggal</th><th>Usia</th><th>Keluhan</th><th>Tidur</th><th>Catatan</th></tr></thead><tbody>${c}</tbody></table>
    <script>window.onload = function(){ window.print(); };<\/script>
  </body></html>`),a.document.close()}export{g as a,_ as i,y as n,x as o,b as r,h as s,v as t};