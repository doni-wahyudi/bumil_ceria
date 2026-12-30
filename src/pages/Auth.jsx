import { useState, useEffect } from 'react';
import {
  signIn,
  signUp,
  resendSignupEmail,
  resetPasswordForEmail,
  isSupabaseConfigured,
} from '../utils/supabaseClient';
import {
  Heart,
  LogIn,
  UserPlus,
  Eye,
  EyeOff,
  AlertCircle,
  Mail,
  Lock,
  ShieldCheck,
  Smartphone,
  MailCheck,
  RefreshCw,
  KeyRound,
  ArrowLeft,
  Ticket,
  CheckCircle2,
} from 'lucide-react';
import {
  savePendingVoucher,
  normalizeVoucherCode,
  checkVoucherAvailable,
  isSignupVoucherRequired,
} from '../utils/subscription';
import './Login.css';

const MIN_PASSWORD_LENGTH = 8;
const RESEND_COOLDOWN_SECONDS = 60;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function getPasswordStrength(pw) {
  if (!pw) return { level: 0, label: '' };
  let score = 0;
  if (pw.length >= MIN_PASSWORD_LENGTH) score += 1;
  if (pw.length >= 12) score += 1;
  if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) score += 1;
  if (/\d/.test(pw)) score += 1;
  if (/[^A-Za-z0-9]/.test(pw)) score += 1;
  if (pw.length < MIN_PASSWORD_LENGTH) return { level: 1, label: 'Terlalu pendek' };
  if (score <= 2) return { level: 2, label: 'Cukup' };
  if (score === 3) return { level: 3, label: 'Baik' };
  return { level: 4, label: 'Kuat' };
}

function mapSignUpError(message = '') {
  const msg = message.toLowerCase();
  if (msg.includes('already registered') || msg.includes('already been registered')) {
    return 'Email ini sudah terdaftar. Silakan masuk dengan kata sandi Anda.';
  }
  if (msg.includes('rate limit') || msg.includes('too many') || msg.includes('seconds')) {
    return 'Terlalu banyak percobaan dalam waktu singkat. Tunggu beberapa menit lalu coba lagi.';
  }
  if (msg.includes('signups not allowed') || msg.includes('signup is disabled')) {
    return 'Pendaftaran akun baru sedang dinonaktifkan sementara. Silakan hubungi Admin.';
  }
  if (msg.includes('password')) {
    return 'Kata sandi belum memenuhi syarat. Gunakan minimal 8 karakter.';
  }
  if (msg.includes('invalid') && msg.includes('email')) {
    return 'Format email tidak valid. Periksa kembali penulisan email Anda.';
  }
  return message || 'Gagal mendaftar. Coba lagi beberapa saat lagi.';
}

export default function Auth({ initialTab = 'login', onGuestLogin }) {
  const initialUrlVoucher =
    typeof window !== 'undefined'
      ? normalizeVoucherCode(new URLSearchParams(window.location.search).get('voucher') || '')
      : '';
  const [activeTab, setActiveTab] = useState(
    initialUrlVoucher || initialTab === 'register' || initialTab === 'info' ? 'register' : 'login'
  );

  // Shared field state
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Register-only state
  const requireVoucher = isSignupVoucherRequired();
  const [confirmPassword, setConfirmPassword] = useState('');
  const [voucherCode, setVoucherCode] = useState(initialUrlVoucher);
  const [voucherChecking, setVoucherChecking] = useState(false);
  const [voucherVerifiedCode, setVoucherVerifiedCode] = useState('');
  const [registeredEmail, setRegisteredEmail] = useState('');
  const [infoMessage, setInfoMessage] = useState('');
  const [resendCooldown, setResendCooldown] = useState(0);
  const [resending, setResending] = useState(false);

  // Forgot-password state
  const [showForgot, setShowForgot] = useState(false);
  const [resetSentEmail, setResetSentEmail] = useState('');

  const strength = getPasswordStrength(password);

  useEffect(() => {
    if (resendCooldown <= 0) return undefined;
    const timer = setTimeout(() => setResendCooldown((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [resendCooldown]);

  const switchTab = (tab) => {
    setActiveTab(tab);
    setError('');
    setInfoMessage('');
    setShowPassword(false);
    setShowForgot(false);
    setResetSentEmail('');
    if (tab !== 'register') {
      setRegisteredEmail('');
      setConfirmPassword('');
    }
  };

  const handleForgotSubmit = async (e) => {
    e.preventDefault();
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail) {
      setError('Tuliskan alamat email akun Anda dulu ya.');
      return;
    }
    if (!EMAIL_PATTERN.test(cleanEmail)) {
      setError('Format email belum benar. Contoh: nama@email.com');
      return;
    }

    setLoading(true);
    setError('');
    setInfoMessage('');
    const { error: resetError } = await resetPasswordForEmail(cleanEmail);
    setLoading(false);

    if (resetError) {
      setError(mapSignUpError(resetError.message));
      return;
    }

    setResetSentEmail(cleanEmail);
    setResendCooldown(RESEND_COOLDOWN_SECONDS);
  };

  const handleResendReset = async () => {
    if (!resetSentEmail || resendCooldown > 0 || resending) return;
    setResending(true);
    setError('');
    setInfoMessage('');
    const { error: resetError } = await resetPasswordForEmail(resetSentEmail);
    setResending(false);
    if (resetError) {
      setError(mapSignUpError(resetError.message));
      return;
    }
    setInfoMessage('Tautan reset dikirim ulang. Periksa kotak masuk dan folder spam.');
    setResendCooldown(RESEND_COOLDOWN_SECONDS);
  };

  // Handle Login submission
  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      setError('Yuk lengkapi email dan kata sandi dulu ya.');
      return;
    }
    setLoading(true);
    setError('');

    const { error: authError } = await signIn(email.trim(), password);
    setLoading(false);

    if (authError) {
      if (authError.message.includes('Invalid login credentials')) {
        setError('Email atau kata sandi salah. Silakan periksa kembali.');
      } else if (authError.message.includes('Email not confirmed')) {
        setError('Email belum dikonfirmasi. Periksa kotak masuk email Anda, atau daftar ulang untuk kirim ulang tautan konfirmasi.');
      } else {
        setError(authError.message || 'Gagal masuk. Coba lagi beberapa saat lagi.');
      }
    }
  };

  const handleCheckVoucher = async () => {
    const cleanVoucher = normalizeVoucherCode(voucherCode);
    setError('');
    if (!cleanVoucher) {
      setVoucherVerifiedCode('');
      setError('Masukkan kode voucher terlebih dahulu.');
      return;
    }
    setVoucherChecking(true);
    const res = await checkVoucherAvailable(cleanVoucher);
    setVoucherChecking(false);
    if (!res.valid) {
      setVoucherVerifiedCode('');
      setError(res.error);
      return;
    }
    setVoucherVerifiedCode(cleanVoucher);
  };

  // Handle Register submission
  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    const cleanEmail = email.trim().toLowerCase();
    const cleanVoucher = normalizeVoucherCode(voucherCode);

    if (requireVoucher && !cleanVoucher) {
      setError('Pendaftaran saat ini khusus menggunakan kode voucher. Masukkan kode voucher Anda dulu ya.');
      return;
    }
    if (!cleanEmail || !password || !confirmPassword) {
      setError('Yuk lengkapi email dan kata sandi dulu ya.');
      return;
    }
    if (!EMAIL_PATTERN.test(cleanEmail)) {
      setError('Format email belum benar. Contoh: nama@email.com');
      return;
    }
    if (password.length < MIN_PASSWORD_LENGTH) {
      setError(`Kata sandi minimal ${MIN_PASSWORD_LENGTH} karakter agar akun Mama lebih aman.`);
      return;
    }
    if (password !== confirmPassword) {
      setError('Konfirmasi kata sandi belum sama. Periksa kembali ya.');
      return;
    }

    setLoading(true);
    setError('');
    setInfoMessage('');

    // Always verify voucher availability server-side BEFORE creating the Auth user
    if (requireVoucher || cleanVoucher) {
      const checkRes = await checkVoucherAvailable(cleanVoucher);
      if (!checkRes.valid) {
        setLoading(false);
        setVoucherVerifiedCode('');
        setError(checkRes.error);
        return;
      }
      setVoucherVerifiedCode(cleanVoucher);
      savePendingVoucher(cleanVoucher);
    }

    const result = await signUp(
      cleanEmail,
      password,
      cleanVoucher ? { invite_voucher: cleanVoucher } : null,
    );
    setLoading(false);

    if (result.error) {
      setError(mapSignUpError(result.error.message));
      return;
    }
    if (result.alreadyRegistered) {
      setError('Email ini sudah terdaftar. Silakan masuk dengan kata sandi Anda.');
      return;
    }
    if (result.needsConfirmation) {
      setRegisteredEmail(cleanEmail);
      if (cleanVoucher) {
        setInfoMessage(`Kode voucher ${cleanVoucher} terverifikasi dan akan aktif otomatis setelah email dikonfirmasi & masuk.`);
      }
      setResendCooldown(RESEND_COOLDOWN_SECONDS);
      setPassword('');
      setConfirmPassword('');
    }
    // If a session came back (email confirmation disabled), the app auto-logs in via onAuthStateChange.
  };

  const handleResend = async () => {
    if (!registeredEmail || resendCooldown > 0 || resending) return;
    setResending(true);
    setError('');
    setInfoMessage('');
    const { error: resendError } = await resendSignupEmail(registeredEmail);
    setResending(false);
    if (resendError) {
      setError(mapSignUpError(resendError.message));
      return;
    }
    setInfoMessage('Email konfirmasi dikirim ulang. Periksa kotak masuk dan folder spam.');
    setResendCooldown(RESEND_COOLDOWN_SECONDS);
  };

  const goToLoginWithEmail = () => {
    const keepEmail = registeredEmail || email;
    switchTab('login');
    setEmail(keepEmail);
    setPassword('');
  };

  const renderPasswordToggle = () => (
    <button
      type="button"
      className="password-toggle-btn"
      onClick={() => setShowPassword(!showPassword)}
      aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
      aria-pressed={showPassword}
    >
      {showPassword ? <EyeOff size={16} aria-hidden="true" /> : <Eye size={16} aria-hidden="true" />}
    </button>
  );

  const renderError = () =>
    error && (
      <div className="login-error animate-scale-in" role="alert">
        <AlertCircle size={15} aria-hidden="true" style={{ flexShrink: 0 }} />
        <span>{error}</span>
      </div>
    );

  return (
    <main className="login-page" id="auth-page">
      <div className="login-bg" aria-hidden="true" />

      <section className="login-card animate-fade-in-up" aria-labelledby="auth-brand-title">
        {/* Logo */}
        <div className="login-logo">
          <img
            src={`${import.meta.env.BASE_URL}logo.jpg`}
            alt="Logo Sahabat Bumil"
            width={80}
            height={80}
            fetchPriority="high"
            className="login-logo__img"
          />
        </div>

        <h1 id="auth-brand-title" className="login-title">Sahabat Bumil</h1>
        <p className="login-subtitle">Bersama dalam ikhtiar dan doa</p>

        {/* Segmented Tab Switcher */}
        <div className="auth-tabs" role="tablist" aria-label="Pilihan akses">
          <button
            type="button"
            role="tab"
            id="tab-login"
            aria-selected={activeTab === 'login'}
            aria-controls="panel-login"
            className={`auth-tab ${activeTab === 'login' ? 'auth-tab--active' : ''}`}
            onClick={() => switchTab('login')}
          >
            <LogIn size={15} aria-hidden="true" />
            <span>Masuk</span>
          </button>
          <button
            type="button"
            role="tab"
            id="tab-register"
            aria-selected={activeTab === 'register'}
            aria-controls="panel-register"
            className={`auth-tab ${activeTab === 'register' ? 'auth-tab--active' : ''}`}
            onClick={() => switchTab('register')}
          >
            <UserPlus size={15} aria-hidden="true" />
            <span>Daftar</span>
          </button>
        </div>

        {/* TAB 1: LOGIN / FORGOT PASSWORD */}
        <div id="panel-login" role="tabpanel" aria-labelledby="tab-login" hidden={activeTab !== 'login'}>
          {!isSupabaseConfigured && (
            <div className="login-unconfigured" role="status">
              <AlertCircle size={18} aria-hidden="true" />
              <p>Pratinjau Lokal (Mode Offline)</p>
              <p className="text-xs login-unconfigured__desc">
                Sinkronisasi cloud tidak aktif di pratinjau lokal. Gunakan Mode Tamu untuk mengakses seluruh fitur di perangkat ini.
              </p>
              {onGuestLogin && (
                <button
                  type="button"
                  className="btn btn-primary btn-full login-btn"
                  onClick={onGuestLogin}
                >
                  <Smartphone size={16} aria-hidden="true" />
                  <span>Masuk Mode Tamu (Offline)</span>
                </button>
              )}
            </div>
          )}

          {showForgot ? (
            resetSentEmail ? (
              <div className="auth-confirm-box" role="status" aria-live="polite">
                <div className="auth-confirm-box__icon" aria-hidden="true">
                  <MailCheck size={26} />
                </div>
                <h2 className="auth-confirm-box__title">Cek Email Reset</h2>
                <p className="text-xs auth-confirm-box__desc">
                  Jika <strong className="auth-confirm-box__email">{resetSentEmail}</strong> terdaftar, tautan untuk mengatur ulang kata sandi telah dikirim. Cek kotak masuk atau folder spam.
                </p>

                {infoMessage && (
                  <div className="auth-confirm-box__notice" role="status">
                    <ShieldCheck size={14} aria-hidden="true" style={{ flexShrink: 0 }} />
                    <span>{infoMessage}</span>
                  </div>
                )}
                {activeTab === 'login' && renderError()}

                <button
                  type="button"
                  className="btn btn-secondary btn-full login-btn"
                  onClick={handleResendReset}
                  disabled={resendCooldown > 0 || resending}
                >
                  {resending ? (
                    <>
                      <span className="login-spinner" aria-hidden="true" />
                      <span>Mengirim ulang...</span>
                    </>
                  ) : (
                    <>
                      <RefreshCw size={15} aria-hidden="true" />
                      <span>
                        {resendCooldown > 0
                          ? `Kirim ulang tautan (${resendCooldown} dtk)`
                          : 'Kirim ulang tautan reset'}
                      </span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  className="btn btn-primary btn-full auth-confirm-box__login"
                  onClick={() => {
                    setShowForgot(false);
                    setResetSentEmail('');
                    setError('');
                    setInfoMessage('');
                  }}
                >
                  <ArrowLeft size={16} aria-hidden="true" />
                  <span>Kembali ke Masuk</span>
                </button>
              </div>
            ) : (
              <form className="login-form" onSubmit={handleForgotSubmit} noValidate>
                <p className="text-xs text-secondary auth-forgot-desc">
                  Masukkan email akun Anda. Kami akan mengirimkan tautan aman untuk membuat kata sandi baru.
                </p>
                <div className="input-group">
                  <label htmlFor="forgot-email">
                    <Mail size={14} aria-hidden="true" />
                    <span>Alamat Email</span>
                  </label>
                  <input
                    id="forgot-email"
                    type="email"
                    className="input-field"
                    placeholder="nama@email.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    autoComplete="email"
                    disabled={loading}
                  />
                </div>

                {activeTab === 'login' && renderError()}

                <button
                  type="submit"
                  className="btn btn-primary btn-full login-btn"
                  disabled={loading || !isSupabaseConfigured}
                >
                  {loading && activeTab === 'login' ? (
                    <>
                      <span className="login-spinner" aria-hidden="true" />
                      <span>Mengirim tautan...</span>
                    </>
                  ) : (
                    <>
                      <KeyRound size={16} aria-hidden="true" />
                      <span>Kirim Tautan Reset</span>
                    </>
                  )}
                </button>

                <div className="auth-switch-prompt">
                  <button
                    type="button"
                    className="auth-link-btn"
                    onClick={() => {
                      setShowForgot(false);
                      setError('');
                      setInfoMessage('');
                    }}
                  >
                    Kembali ke halaman Masuk
                  </button>
                </div>
              </form>
            )
          ) : (
            <>
              <form className="login-form" onSubmit={handleLoginSubmit} noValidate>
                <div className="input-group">
                  <label htmlFor="login-email">
                    <Mail size={14} aria-hidden="true" />
                    <span>Alamat Email</span>
                  </label>
                  <input
                    id="login-email"
                    type="email"
                    className="input-field"
                    placeholder="nama@email.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    autoComplete="email"
                    disabled={loading}
                  />
                </div>

                <div className="input-group auth-password-group">
                  <div className="auth-label-row">
                    <label htmlFor="login-password">
                      <Lock size={14} aria-hidden="true" />
                      <span>Kata Sandi</span>
                    </label>
                    {isSupabaseConfigured && (
                      <button
                        type="button"
                        className="auth-forgot-link"
                        onClick={() => {
                          setShowForgot(true);
                          setError('');
                          setInfoMessage('');
                        }}
                      >
                        Lupa kata sandi?
                      </button>
                    )}
                  </div>
                  <div className="input-password-wrapper">
                    <input
                      id="login-password"
                      type={showPassword ? 'text' : 'password'}
                      className="input-field"
                      placeholder="Masukkan kata sandi"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      autoComplete="current-password"
                      disabled={loading}
                    />
                    {renderPasswordToggle()}
                  </div>
                </div>

                {activeTab === 'login' && renderError()}

                <button
                  type="submit"
                  className="btn btn-primary btn-full login-btn"
                  disabled={loading}
                >
                  {loading && activeTab === 'login' ? (
                    <>
                      <span className="login-spinner" aria-hidden="true" />
                      <span>Memverifikasi...</span>
                    </>
                  ) : (
                    <>
                      <LogIn size={16} aria-hidden="true" />
                      <span>Masuk ke Sahabat Bumil</span>
                    </>
                  )}
                </button>
              </form>

              {isSupabaseConfigured && onGuestLogin && (
                <div className="auth-guest-row">
                  <button
                    type="button"
                    className="btn btn-ghost text-xs auth-guest-btn"
                    onClick={onGuestLogin}
                  >
                    <Smartphone size={14} aria-hidden="true" />
                    <span>Coba Tanpa Akun (Mode Tamu)</span>
                  </button>
                </div>
              )}

              {isSupabaseConfigured && (
                <div className="auth-switch-prompt">
                  <span>Belum memiliki akun? </span>
                  <button type="button" className="auth-link-btn" onClick={() => switchTab('register')}>
                    {requireVoucher ? 'Daftar dengan kode voucher' : 'Daftar dengan email'}
                  </button>
                </div>
              )}
            </>
          )}
        </div>

        {/* TAB 2: DAFTAR */}
        <div
          id="panel-register"
          role="tabpanel"
          aria-labelledby="tab-register"
          className="animate-fade-in-up"
          hidden={activeTab !== 'register'}
        >
          {!isSupabaseConfigured ? (
            <div className="login-unconfigured" role="status">
              <AlertCircle size={18} aria-hidden="true" />
              <p>Pendaftaran Email Belum Aktif</p>
              <p className="text-xs login-unconfigured__desc">
                Pendaftaran akun cloud butuh koneksi Supabase. Untuk sekarang, gunakan Mode Tamu dengan penyimpanan lokal di perangkat ini.
              </p>
              {onGuestLogin && (
                <button
                  type="button"
                  className="btn btn-primary btn-full login-btn"
                  onClick={onGuestLogin}
                >
                  <Smartphone size={16} aria-hidden="true" />
                  <span>Mulai dengan Mode Tamu</span>
                </button>
              )}
            </div>
          ) : registeredEmail ? (
            <div className="auth-confirm-box" role="status" aria-live="polite">
              <div className="auth-confirm-box__icon" aria-hidden="true">
                <MailCheck size={26} />
              </div>
              <h2 className="auth-confirm-box__title">Cek Email Anda</h2>
              <p className="text-xs auth-confirm-box__desc">
                Kami mengirim tautan konfirmasi ke <strong className="auth-confirm-box__email">{registeredEmail}</strong>.
                Buka email tersebut dan ketuk tautannya, lalu kembali ke sini untuk masuk. Jika belum terlihat, cek folder spam.
              </p>

              {infoMessage && (
                <div className="auth-confirm-box__notice" role="status">
                  <ShieldCheck size={14} aria-hidden="true" style={{ flexShrink: 0 }} />
                  <span>{infoMessage}</span>
                </div>
              )}
              {activeTab === 'register' && renderError()}

              <button
                type="button"
                className="btn btn-secondary btn-full login-btn"
                onClick={handleResend}
                disabled={resendCooldown > 0 || resending}
              >
                {resending ? (
                  <>
                    <span className="login-spinner" aria-hidden="true" />
                    <span>Mengirim ulang...</span>
                  </>
                ) : (
                  <>
                    <RefreshCw size={15} aria-hidden="true" />
                    <span>
                      {resendCooldown > 0
                        ? `Kirim ulang email (${resendCooldown} dtk)`
                        : 'Kirim ulang email konfirmasi'}
                    </span>
                  </>
                )}
              </button>

              <button
                type="button"
                className="btn btn-primary btn-full auth-confirm-box__login"
                onClick={goToLoginWithEmail}
              >
                <LogIn size={16} aria-hidden="true" />
                <span>Sudah Konfirmasi, Masuk</span>
              </button>
            </div>
          ) : (
            <form className="login-form" onSubmit={handleRegisterSubmit} noValidate>
              {requireVoucher && (
                <div className="auth-invite-banner" role="note">
                  <Ticket size={16} aria-hidden="true" />
                  <div>
                    <strong>Pendaftaran Khusus Pemilik Voucher</strong>
                    <span>
                      Saat ini pendaftaran dibuka terbatas untuk Early Tester. Masukkan kode voucher unik Anda untuk membuat akun.
                    </span>
                  </div>
                </div>
              )}

              <div className="input-group">
                <label htmlFor="register-voucher">
                  <Ticket size={14} aria-hidden="true" />
                  <span>{requireVoucher ? 'Kode Voucher Undangan *' : 'Kode Voucher (Opsional)'}</span>
                </label>
                <div className="auth-voucher-row">
                  <input
                    id="register-voucher"
                    type="text"
                    className="input-field auth-voucher-input"
                    placeholder="Contoh: SB-TEST01-XXXX"
                    value={voucherCode}
                    onChange={(e) => {
                      const next = e.target.value.toUpperCase();
                      setVoucherCode(next);
                      if (voucherVerifiedCode && normalizeVoucherCode(next) !== voucherVerifiedCode) {
                        setVoucherVerifiedCode('');
                      }
                    }}
                    autoComplete="off"
                    spellCheck={false}
                    required={requireVoucher}
                    disabled={loading}
                  />
                  <button
                    type="button"
                    className="btn btn-secondary auth-voucher-check-btn"
                    onClick={handleCheckVoucher}
                    disabled={loading || voucherChecking || !voucherCode.trim()}
                  >
                    {voucherChecking ? 'Cek...' : 'Cek Kode'}
                  </button>
                </div>
                {voucherVerifiedCode && normalizeVoucherCode(voucherCode) === voucherVerifiedCode ? (
                  <span className="auth-voucher-status" role="status">
                    <CheckCircle2 size={13} aria-hidden="true" />
                    <span>Kode {voucherVerifiedCode} valid &amp; siap digunakan</span>
                  </span>
                ) : (
                  <span className="auth-voucher-hint">
                    1 kode voucher hanya berlaku untuk 1 akun.
                  </span>
                )}
              </div>

              <div className="input-group">
                <label htmlFor="register-email">
                  <Mail size={14} aria-hidden="true" />
                  <span>Alamat Email</span>
                </label>
                <input
                  id="register-email"
                  type="email"
                  className="input-field"
                  placeholder="nama@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                  disabled={loading}
                />
              </div>

              <div className="input-group auth-password-group">
                <label htmlFor="register-password">
                  <Lock size={14} aria-hidden="true" />
                  <span>Kata Sandi</span>
                </label>
                <div className="input-password-wrapper">
                  <input
                    id="register-password"
                    type={showPassword ? 'text' : 'password'}
                    className="input-field"
                    placeholder={`Minimal ${MIN_PASSWORD_LENGTH} karakter`}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete="new-password"
                    aria-describedby="register-password-hint"
                    disabled={loading}
                  />
                  {renderPasswordToggle()}
                </div>
                <div className="auth-strength" id="register-password-hint">
                  <div className="auth-strength__bar" aria-hidden="true">
                    {[1, 2, 3, 4].map((seg) => (
                      <span
                        key={seg}
                        className={`auth-strength__seg ${
                          strength.level >= seg ? `auth-strength__seg--on-${strength.level}` : ''
                        }`}
                      />
                    ))}
                  </div>
                  <span className="auth-strength__label">
                    {password ? `Kekuatan: ${strength.label}` : `Gunakan minimal ${MIN_PASSWORD_LENGTH} karakter, campur huruf dan angka.`}
                  </span>
                </div>
              </div>

              <div className="input-group auth-password-group">
                <label htmlFor="register-confirm">
                  <Lock size={14} aria-hidden="true" />
                  <span>Ulangi Kata Sandi</span>
                </label>
                <div className="input-password-wrapper">
                  <input
                    id="register-confirm"
                    type={showPassword ? 'text' : 'password'}
                    className="input-field"
                    placeholder="Ketik ulang kata sandi"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    autoComplete="new-password"
                    disabled={loading}
                  />
                </div>
              </div>

              {activeTab === 'register' && renderError()}

              <button
                type="submit"
                className="btn btn-primary btn-full login-btn"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <span className="login-spinner" aria-hidden="true" />
                    <span>{requireVoucher ? 'Memvalidasi & mendaftar...' : 'Mendaftarkan...'}</span>
                  </>
                ) : (
                  <>
                    <UserPlus size={16} aria-hidden="true" />
                    <span>{requireVoucher ? 'Daftar dengan Voucher' : 'Daftar dengan Email'}</span>
                  </>
                )}
              </button>

              <p className="text-xs auth-register-note">
                {requireVoucher
                  ? 'Voucher otomatis aktif di akun Anda setelah email dikonfirmasi & masuk pertama kali.'
                  : 'Data kehamilan tersimpan di perangkat ini dan bisa disinkronkan ke akun lewat menu Profil.'}
              </p>
            </form>
          )}

          {isSupabaseConfigured && !registeredEmail && onGuestLogin && (
            <div className="auth-guest-row">
              <button
                type="button"
                className="btn btn-ghost text-xs auth-guest-btn"
                onClick={onGuestLogin}
              >
                <Smartphone size={14} aria-hidden="true" />
                <span>Coba Tanpa Akun (Mode Tamu)</span>
              </button>
            </div>
          )}

          {!registeredEmail && (
            <div className="auth-switch-prompt">
              <span>Sudah memiliki akun? </span>
              <button type="button" className="auth-link-btn" onClick={() => switchTab('login')}>
                Masuk sekarang
              </button>
            </div>
          )}
        </div>

        <p className="login-footer">
          <Heart size={12} fill="currentColor" aria-hidden="true" />
          <span>Sahabat Bumil v1.1 · Bersama dalam ikhtiar dan doa</span>
        </p>
      </section>
    </main>
  );
}
