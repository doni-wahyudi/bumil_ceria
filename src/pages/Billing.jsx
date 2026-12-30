import { useState, useEffect, useCallback } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  Crown,
  Sparkles,
  Check,
  ShieldCheck,
  Clock,
  RefreshCw,
  CreditCard,
  AlertCircle,
  CheckCircle2,
  Receipt,
  ChevronDown,
  Lock,
  Ticket,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  SUBSCRIPTION_PLANS,
  PAYMENT_METHODS_LIST,
  BILLING_FAQ,
  TRIAL_DURATION_DAYS,
  formatRupiah,
  getPlanDisplayName,
} from '../data/subscriptionPlans';
import {
  createMidtransCheckout,
  openMidtransSnapPayment,
  verifyMidtransOrderStatus,
  fetchPaymentHistory,
  redeemVoucherCode,
  fetchClaimedVouchers,
  normalizeVoucherCode,
} from '../utils/subscription';
import { isSupabaseConfigured } from '../utils/supabaseClient';
import { formatDateID } from '../utils/pregnancyCalc';
import { hapticSuccess, hapticTap } from '../utils/haptics';
import './Billing.css';

const TX_STATUS_LABELS = {
  paid: { label: 'Lunas', tone: 'paid' },
  pending: { label: 'Menunggu Bayar', tone: 'pending' },
  expired: { label: 'Kedaluwarsa', tone: 'muted' },
  failed: { label: 'Gagal', tone: 'failed' },
  refunded: { label: 'Dikembalikan', tone: 'muted' },
};

function Billing() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { profile, session, entitlement, entitlementLoading, refreshEntitlement } = useApp();

  const [selectedPlan, setSelectedPlan] = useState('lifetime');
  const [payingPlan, setPayingPlan] = useState(null);
  const [checkingOrderId, setCheckingOrderId] = useState(null);
  const [notice, setNotice] = useState(null); // { type: 'success' | 'info' | 'error', text }
  const [history, setHistory] = useState([]);
  const [claimedVouchers, setClaimedVouchers] = useState([]);
  const [voucherCode, setVoucherCode] = useState(() =>
    normalizeVoucherCode(searchParams.get('voucher') || ''),
  );
  const [redeemingVoucher, setRedeemingVoucher] = useState(false);
  const [openFaqIdx, setOpenFaqIdx] = useState(null);

  const isGuest = Boolean(session?.isGuest);
  const canPay = isSupabaseConfigured && Boolean(session) && !isGuest;
  const accessState = entitlement?.access_state || 'trialing';
  const isLifetime = accessState === 'lifetime';
  const isPaid12m = accessState === 'active';
  const isExpired = accessState === 'expired';
  const daysLeft = entitlement?.days_left;

  const loadHistory = useCallback(async () => {
    const [txRows, voucherRows] = await Promise.all([
      fetchPaymentHistory(session),
      fetchClaimedVouchers(session),
    ]);
    setHistory(txRows);
    setClaimedVouchers(voucherRows);
  }, [session]);

  useEffect(() => {
    let cancelled = false;
    Promise.all([fetchPaymentHistory(session), fetchClaimedVouchers(session)]).then(
      ([txRows, voucherRows]) => {
        if (!cancelled) {
          setHistory(txRows);
          setClaimedVouchers(voucherRows);
        }
      },
    );
    return () => {
      cancelled = true;
    };
  }, [session]);

  const handleRedeemVoucher = async (e) => {
    e.preventDefault();
    hapticTap();
    setNotice(null);

    const clean = normalizeVoucherCode(voucherCode);
    if (!clean) {
      setNotice({ type: 'error', text: 'Masukkan kode voucher terlebih dahulu ya Ma.' });
      return;
    }
    if (!canPay) {
      setNotice({
        type: 'info',
        text: 'Klaim kode voucher hanya aktif setelah masuk dengan akun email terdaftar (bukan Mode Tamu).',
      });
      return;
    }

    setRedeemingVoucher(true);
    const res = await redeemVoucherCode(clean);
    setRedeemingVoucher(false);

    if (!res.ok) {
      setNotice({ type: 'error', text: res.error });
      return;
    }

    hapticSuccess();
    setVoucherCode('');
    await Promise.all([refreshEntitlement(), loadHistory()]);
    setNotice({
      type: 'success',
      text: `Alhamdulillah! Voucher ${res.code} (${res.label}) berhasil diklaim. ${getPlanDisplayName(res.plan_code, res.plan_code === 'lifetime' ? 'lifetime' : 'active')} kini aktif!`,
    });
  };

  const handleCheckOrder = useCallback(
    async (orderId) => {
      if (!orderId) return;
      setCheckingOrderId(orderId);
      setNotice(null);
      const res = await verifyMidtransOrderStatus(orderId);
      setCheckingOrderId(null);

      if (!res.ok) {
        setNotice({ type: 'error', text: res.error });
        return;
      }

      const status = res.data?.status;
      await Promise.all([refreshEntitlement(), loadHistory()]);

      if (status === 'paid') {
        hapticSuccess();
        setNotice({
          type: 'success',
          text: 'Alhamdulillah! Pembayaran terverifikasi dan paket Mama sudah aktif.',
        });
      } else if (status === 'pending') {
        setNotice({
          type: 'info',
          text: 'Pembayaran masih menunggu konfirmasi. Jika baru saja transfer/scan QRIS, tunggu 5–10 detik lalu cek ulang.',
        });
      } else {
        setNotice({
          type: 'error',
          text: `Status transaksi: ${TX_STATUS_LABELS[status]?.label || status || 'Belum dibayar'}. Silakan buat transaksi baru jika ingin mencoba lagi.`,
        });
      }
    },
    [refreshEntitlement, loadHistory],
  );

  // Auto-check order when returning from Midtrans Finish Redirect URL (?order_id=...)
  const returnOrderId = searchParams.get('order_id');
  useEffect(() => {
    if (!returnOrderId || !canPay) return;
    let cancelled = false;
    (async () => {
      await Promise.resolve();
      if (cancelled) return;
      await handleCheckOrder(returnOrderId);
      if (!cancelled) {
        const next = new URLSearchParams(searchParams);
        next.delete('order_id');
        next.delete('status_code');
        next.delete('transaction_status');
        setSearchParams(next, { replace: true });
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [returnOrderId, canPay, handleCheckOrder, searchParams, setSearchParams]);

  const handlePayPlan = async (planCode) => {
    hapticTap();
    setNotice(null);

    if (!canPay) {
      setNotice({
        type: 'info',
        text: 'Pembayaran aktif setelah masuk dengan akun email terdaftar (bukan Mode Tamu / pratinjau lokal).',
      });
      return;
    }

    setPayingPlan(planCode);
    const checkoutRes = await createMidtransCheckout({
      planCode,
      customerName: profile?.mamaName || 'Mama Sahabat Bumil',
    });

    if (!checkoutRes.ok) {
      setPayingPlan(null);
      setNotice({ type: 'error', text: checkoutRes.error });
      return;
    }

    const orderId = checkoutRes.data.order_id;
    await loadHistory();

    const openRes = await openMidtransSnapPayment(checkoutRes.data, {
      onSuccess: async () => {
        setPayingPlan(null);
        await handleCheckOrder(orderId);
      },
      onPending: async () => {
        setPayingPlan(null);
        await loadHistory();
        setNotice({
          type: 'info',
          text: 'Instruksi pembayaran sudah dibuat. Setelah selesai bayar, ketuk "Cek Status" pada riwayat transaksi di bawah.',
        });
      },
      onError: () => {
        setPayingPlan(null);
        setNotice({
          type: 'error',
          text: 'Pembayaran tidak berhasil diproses. Silakan coba metode pembayaran lain.',
        });
      },
      onClose: () => {
        setPayingPlan(null);
        loadHistory();
      },
    });

    if (openRes.mode === 'failed') {
      setPayingPlan(null);
      setNotice({
        type: 'error',
        text: 'Jendela pembayaran Midtrans gagal dibuka. Coba muat ulang halaman.',
      });
    }
  };

  const trialProgressPct =
    accessState === 'trialing' && typeof daysLeft === 'number'
      ? Math.max(4, Math.min(100, Math.round(((TRIAL_DURATION_DAYS - daysLeft) / TRIAL_DURATION_DAYS) * 100)))
      : isExpired
        ? 100
        : 0;

  return (
    <div className="page-content bill-page" id="billing-page">
      <header className="bill-header animate-fade-in-up">
        <button
          type="button"
          className="bill-back-btn"
          onClick={() => navigate(-1)}
          aria-label="Kembali"
        >
          <ArrowLeft size={20} aria-hidden="true" />
        </button>
        <div className="bill-header__text">
          <span className="bill-header__badge">
            <Crown size={13} aria-hidden="true" />
            Paket &amp; Masa Uji Coba
          </span>
          <h1>Aktivasi Sahabat Bumil</h1>
          <p className="bill-header__sub">
            Gratis 30 hari penuh, lanjut sekali bayar tanpa langganan bulanan otomatis.
          </p>
        </div>
      </header>

      {/* Current Entitlement Summary Card */}
      <section
        className={`bill-status-card card bill-status-card--${accessState} animate-fade-in-up`}
        aria-label="Status paket saat ini"
      >
        <div className="bill-status-card__top">
          <div className="bill-status-card__icon" aria-hidden="true">
            {isLifetime ? (
              <Crown size={22} />
            ) : isPaid12m ? (
              <CheckCircle2 size={22} />
            ) : isExpired ? (
              <Lock size={22} />
            ) : (
              <Clock size={22} />
            )}
          </div>
          <div className="bill-status-card__info">
            <span className="bill-status-pill">
              {entitlementLoading
                ? 'Memeriksa status...'
                : isLifetime
                  ? 'Aktif Selamanya'
                  : isPaid12m
                    ? 'Paket Aktif'
                    : isExpired
                      ? 'Uji Coba Selesai'
                      : `Uji Coba · Sisa ${daysLeft ?? TRIAL_DURATION_DAYS} Hari`}
            </span>
            <h2>{getPlanDisplayName(entitlement?.plan_code, accessState)}</h2>
            <p>
              {isLifetime
                ? 'Terima kasih sudah menjadi bagian dari Sahabat Bumil! Seluruh fitur & multi-kehamilan aktif selamanya.'
                : isPaid12m && entitlement?.paid_until
                  ? `Aktif hingga ${formatDateID(entitlement.paid_until)} (sisa ${daysLeft} hari). Bisa upgrade ke Seumur Hidup kapan saja.`
                  : isExpired
                    ? 'Masa uji coba 30 hari telah berakhir. Data Mama tetap aman—aktifkan paket di bawah untuk lanjut mencatat & cloud sync.'
                    : entitlement?.trial_ends_at
                      ? `Nikmati seluruh fitur gratis hingga ${formatDateID(entitlement.trial_ends_at)}. Tidak ada auto-debit.`
                      : 'Nikmati seluruh fitur penuh selama 30 hari pertama tanpa biaya.'}
            </p>
          </div>
        </div>

        {(accessState === 'trialing' || isExpired) && (
          <div className="bill-trial-meter">
            <div className="bill-trial-meter__bar" aria-hidden="true">
              <div
                className="bill-trial-meter__fill"
                style={{ width: `${trialProgressPct}%` }}
              />
            </div>
            <div className="bill-trial-meter__labels tabular-nums">
              <span>Hari 1</span>
              <span>
                {isExpired
                  ? '30/30 hari selesai'
                  : `Tersisa ${daysLeft ?? TRIAL_DURATION_DAYS} dari ${TRIAL_DURATION_DAYS} hari`}
              </span>
            </div>
          </div>
        )}

        {canPay && (
          <button
            type="button"
            className="btn btn-ghost btn-sm bill-refresh-btn"
            onClick={async () => {
              hapticTap();
              await Promise.all([refreshEntitlement(), loadHistory()]);
            }}
            disabled={entitlementLoading}
          >
            <RefreshCw size={14} className={entitlementLoading ? 'bill-spin' : ''} aria-hidden="true" />
            <span>Perbarui Status Akun</span>
          </button>
        )}
      </section>

      {notice && (
        <div
          className={`bill-notice bill-notice--${notice.type} animate-scale-in`}
          role={notice.type === 'error' ? 'alert' : 'status'}
        >
          {notice.type === 'success' ? (
            <CheckCircle2 size={16} aria-hidden="true" />
          ) : (
            <AlertCircle size={16} aria-hidden="true" />
          )}
          <span>{notice.text}</span>
        </div>
      )}

      {/* Two Plan Options: 59k (1 Kehamilan) & 99k (Seumur Hidup) */}
      {!isLifetime && (
        <section className="bill-plans-section" aria-label="Pilihan paket Sahabat Bumil">
          <div className="bill-section-head">
            <h2>Pilih Paket Aktivasi</h2>
            <span className="text-xs text-secondary">Sekali bayar · Tanpa auto-debit</span>
          </div>

          <div className="bill-plans-grid">
            {SUBSCRIPTION_PLANS.map((plan) => {
              const isSelected = selectedPlan === plan.code;
              const isBusy = payingPlan === plan.code;
              const isCurrent12m = isPaid12m && plan.code === 'pregnancy_pass_12m';

              return (
                <article
                  key={plan.code}
                  className={`bill-plan-card card ${
                    plan.recommended ? 'bill-plan-card--recommended' : ''
                  } ${isSelected ? 'bill-plan-card--selected' : ''}`}
                  onClick={() => setSelectedPlan(plan.code)}
                >
                  <div className="bill-plan-card__head">
                    <div>
                      <span
                        className={`bill-plan-badge ${
                          plan.recommended ? 'bill-plan-badge--best' : ''
                        }`}
                      >
                        {plan.recommended && <Sparkles size={11} aria-hidden="true" />}
                        {plan.badge}
                      </span>
                      <h3>{plan.name}</h3>
                    </div>
                    <div className="bill-plan-price tabular-nums">
                      <strong>{formatRupiah(plan.price)}</strong>
                      <span>{plan.periodLabel}</span>
                    </div>
                  </div>

                  <p className="bill-plan-desc">{plan.subtitle}</p>

                  <ul className="bill-plan-features">
                    {plan.features.map((feat) => (
                      <li key={feat}>
                        <Check size={14} aria-hidden="true" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>

                  <button
                    type="button"
                    className={`btn btn-full bill-pay-btn ${
                      plan.recommended ? 'btn-primary' : 'btn-secondary'
                    }`}
                    onClick={(e) => {
                      e.stopPropagation();
                      handlePayPlan(plan.code);
                    }}
                    disabled={Boolean(payingPlan)}
                  >
                    {isBusy ? (
                      <>
                        <RefreshCw size={15} className="bill-spin" aria-hidden="true" />
                        <span>Menyiapkan Midtrans...</span>
                      </>
                    ) : (
                      <>
                        <CreditCard size={16} aria-hidden="true" />
                        <span>
                          {isCurrent12m
                            ? `Perpanjang +12 Bulan (${formatRupiah(plan.price)})`
                            : `Aktifkan ${plan.shortName} · ${formatRupiah(plan.price)}`}
                        </span>
                      </>
                    )}
                  </button>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* Voucher Redemption Card (for 10 Early Testers & Promo Codes) */}
      {!isLifetime && (
        <section
          id="voucher-card"
          className="bill-voucher-card card"
          aria-label="Klaim kode voucher tester"
        >
          <div className="bill-voucher-head">
            <span className="bill-voucher-icon" aria-hidden="true">
              <Ticket size={18} />
            </span>
            <div>
              <h2>Punya Kode Voucher / Akses Tester?</h2>
              <p className="text-xs text-secondary">
                Masukkan kode voucher unik Anda untuk aktivasi gratis. Setiap kode hanya bisa diklaim 1 kali oleh 1 akun.
              </p>
            </div>
          </div>

          <form className="bill-voucher-form" onSubmit={handleRedeemVoucher}>
            <label htmlFor="billing-voucher-input" className="sr-only">
              Kode Voucher
            </label>
            <input
              id="billing-voucher-input"
              type="text"
              className="input-field bill-voucher-input"
              placeholder="SB-TEST01-XXXX"
              value={voucherCode}
              onChange={(e) => setVoucherCode(e.target.value.toUpperCase())}
              autoComplete="off"
              spellCheck={false}
              disabled={redeemingVoucher}
            />
            <button
              type="submit"
              className="btn btn-secondary bill-voucher-btn"
              disabled={redeemingVoucher || !voucherCode.trim()}
            >
              {redeemingVoucher ? (
                <>
                  <RefreshCw size={14} className="bill-spin" aria-hidden="true" />
                  <span>Memproses...</span>
                </>
              ) : (
                <span>Klaim</span>
              )}
            </button>
          </form>
        </section>
      )}

      {/* Claimed Voucher Badge (when user already redeemed a voucher) */}
      {claimedVouchers.length > 0 && (
        <section className="bill-voucher-card card" aria-label="Voucher yang telah diklaim">
          <div className="bill-section-head">
            <h2>
              <Ticket size={16} aria-hidden="true" />
              <span>Voucher Aktif di Akun Ini</span>
            </h2>
          </div>
          <div className="bill-history-list">
            {claimedVouchers.map((v) => (
              <div key={v.code} className="bill-tx-row">
                <div className="bill-tx-info">
                  <strong>{v.label || 'Kode Voucher'}</strong>
                  <span className="bill-tx-meta">
                    {getPlanDisplayName(v.plan_code, v.plan_code === 'lifetime' ? 'lifetime' : 'active')}
                    {v.claimed_at ? ` · Diklaim ${formatDateID(v.claimed_at)}` : ''}
                  </span>
                  <span className="bill-tx-id">{v.code}</span>
                </div>
                <span className="bill-tx-badge bill-tx-badge--paid">Terklaim</span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Midtrans Trust & Payment Methods */}
      <section className="bill-trust-card card" aria-label="Metode pembayaran aman Midtrans">
        <div className="bill-trust-head">
          <ShieldCheck size={18} color="var(--color-secondary-dark)" aria-hidden="true" />
          <div>
            <h3>Pembayaran Aman via Midtrans</h3>
            <p className="text-xs text-secondary">
              Aktivasi otomatis setelah pembayaran terkonfirmasi. Didukung metode populer Indonesia:
            </p>
          </div>
        </div>
        <div className="bill-methods-row">
          {PAYMENT_METHODS_LIST.map((m) => (
            <span key={m} className="bill-method-pill">
              {m}
            </span>
          ))}
        </div>
      </section>

      {/* Recent Payment Transactions */}
      {history.length > 0 && (
        <section className="bill-history-card card" aria-label="Riwayat transaksi">
          <div className="bill-section-head">
            <h2>
              <Receipt size={16} aria-hidden="true" />
              <span>Riwayat Transaksi</span>
            </h2>
          </div>
          <div className="bill-history-list">
            {history.map((tx) => {
              const meta = TX_STATUS_LABELS[tx.status] || { label: tx.status, tone: 'muted' };
              const isChecking = checkingOrderId === tx.order_id;
              return (
                <div key={tx.order_id} className="bill-tx-row">
                  <div className="bill-tx-info">
                    <strong>{getPlanDisplayName(tx.plan_code)}</strong>
                    <span className="bill-tx-meta tabular-nums">
                      {formatRupiah(tx.gross_amount)}
                      {tx.payment_type ? ` · ${tx.payment_type.replace(/_/g, ' ')}` : ''}
                      {tx.created_at ? ` · ${formatDateID(tx.created_at)}` : ''}
                    </span>
                    <span className="bill-tx-id">{tx.order_id}</span>
                  </div>
                  <div className="bill-tx-right">
                    <span className={`bill-tx-badge bill-tx-badge--${meta.tone}`}>
                      {meta.label}
                    </span>
                    {tx.status === 'pending' && (
                      <div className="bill-tx-actions">
                        {tx.snap_redirect_url && (
                          <a
                            href={tx.snap_redirect_url}
                            className="btn btn-primary btn-xs"
                            rel="noopener noreferrer"
                          >
                            Lanjut Bayar
                          </a>
                        )}
                        <button
                          type="button"
                          className="btn btn-ghost btn-xs"
                          onClick={() => handleCheckOrder(tx.order_id)}
                          disabled={isChecking}
                        >
                          {isChecking ? 'Mengecek...' : 'Cek Status'}
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* FAQ */}
      <section className="bill-faq-card card" aria-label="Pertanyaan umum paket dan trial">
        <h2 className="bill-faq-title">Pertanyaan Umum</h2>
        <div className="bill-faq-list">
          {BILLING_FAQ.map((item, idx) => {
            const isOpen = openFaqIdx === idx;
            return (
              <div key={item.q} className="bill-faq-item">
                <button
                  type="button"
                  className="bill-faq-q"
                  aria-expanded={isOpen}
                  onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    size={16}
                    className={`bill-faq-chevron ${isOpen ? 'bill-faq-chevron--open' : ''}`}
                    aria-hidden="true"
                  />
                </button>
                {isOpen && <p className="bill-faq-a">{item.a}</p>}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}

export default Billing;
