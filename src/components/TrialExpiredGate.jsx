import { useNavigate } from 'react-router-dom';
import { Crown, ShieldCheck, Download, PhoneCall, Ticket } from 'lucide-react';
import './TrialExpiredGate.css';

/**
 * Empathetic soft-paywall shown on locked routes after the 30-day free trial expires.
 * Never deletes user data and always keeps /billing, /profile (export PDF/JSON),
 * /hospitals, /emergency-ready, and / accessible.
 */
function TrialExpiredGate() {
  const navigate = useNavigate();

  return (
    <div className="page-content teg-wrap">
      <section className="teg-card card animate-fade-in-up" aria-labelledby="teg-title">
        <div className="teg-icon" aria-hidden="true">
          <Crown size={28} />
        </div>
        <span className="teg-badge">Masa Uji Coba 30 Hari Selesai</span>
        <h1 id="teg-title">Lanjutkan Perjalanan Bersama Sahabat Bumil</h1>
        <p className="teg-desc">
          Seluruh catatan kehamilan, USG, dan jurnal Mama tetap tersimpan aman. Aktifkan paket sekali bayar untuk membuka kembali semua fitur dan sinkronisasi cloud.
        </p>

        <div className="teg-price-highlights">
          <div className="teg-price-pill">
            <strong>Rp 59.000</strong>
            <span>Paket 1 Kehamilan (12 Bulan)</span>
          </div>
          <div className="teg-price-pill teg-price-pill--best">
            <strong>Rp 99.000</strong>
            <span>Seumur Hidup · Multi-Kehamilan</span>
          </div>
        </div>

        <button
          type="button"
          className="btn btn-primary btn-full teg-main-btn"
          onClick={() => navigate('/billing')}
        >
          <Crown size={17} aria-hidden="true" />
          <span>Pilih Paket &amp; Bayar via Midtrans</span>
        </button>

        <button
          type="button"
          className="btn btn-secondary btn-full"
          onClick={() => navigate('/billing#voucher-card')}
        >
          <Ticket size={15} aria-hidden="true" />
          <span>Punya Kode Voucher Tester? Klaim di Sini</span>
        </button>

        <div className="teg-safe-links">
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => navigate('/profile')}
          >
            <Download size={14} aria-hidden="true" />
            <span>Ekspor PDF / JSON di Profil</span>
          </button>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => navigate('/emergency-ready')}
          >
            <PhoneCall size={14} aria-hidden="true" />
            <span>Info Darurat &amp; IGD</span>
          </button>
        </div>

        <p className="teg-note">
          <ShieldCheck size={14} aria-hidden="true" />
          <span>Bayar sekali via QRIS, E-Wallet, atau VA · Tanpa auto-debit bulanan</span>
        </p>
      </section>
    </div>
  );
}

export default TrialExpiredGate;
