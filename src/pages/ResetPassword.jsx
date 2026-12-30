import { useState } from 'react';
import { updatePassword } from '../utils/supabaseClient';
import {
  Heart,
  Lock,
  Eye,
  EyeOff,
  AlertCircle,
  CheckCircle2,
  KeyRound,
  LogOut,
} from 'lucide-react';
import './Login.css';

const MIN_PASSWORD_LENGTH = 8;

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

function mapUpdatePasswordError(message = '') {
  const msg = message.toLowerCase();
  if (msg.includes('different from the old') || msg.includes('same password')) {
    return 'Kata sandi baru harus berbeda dari kata sandi sebelumnya.';
  }
  if (msg.includes('expired') || msg.includes('invalid') || msg.includes('session missing')) {
    return 'Tautan reset sudah kedaluwarsa. Minta tautan baru dari halaman Masuk.';
  }
  if (msg.includes('rate limit') || msg.includes('too many') || msg.includes('seconds')) {
    return 'Terlalu banyak percobaan. Tunggu sebentar lalu coba lagi.';
  }
  return message || 'Gagal menyimpan kata sandi baru. Coba lagi.';
}

export default function ResetPassword({ email, onDone, onCancel }) {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const strength = getPasswordStrength(password);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!password || !confirmPassword) {
      setError('Yuk isi kata sandi baru dan konfirmasinya dulu ya.');
      return;
    }
    if (password.length < MIN_PASSWORD_LENGTH) {
      setError(`Kata sandi baru minimal ${MIN_PASSWORD_LENGTH} karakter.`);
      return;
    }
    if (password !== confirmPassword) {
      setError('Konfirmasi kata sandi belum sama. Periksa kembali ya.');
      return;
    }

    setLoading(true);
    setError('');
    const { error: updateErr } = await updatePassword(password);
    setLoading(false);

    if (updateErr) {
      setError(mapUpdatePasswordError(updateErr.message));
      return;
    }

    setSuccess(true);
  };

  return (
    <main className="login-page" id="reset-password-page">
      <div className="login-bg" aria-hidden="true" />

      <section className="login-card animate-fade-in-up" aria-labelledby="reset-pw-title">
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

        {success ? (
          <div className="auth-confirm-box" role="status" aria-live="polite">
            <div className="auth-confirm-box__icon" aria-hidden="true">
              <CheckCircle2 size={28} />
            </div>
            <h1 id="reset-pw-title" className="auth-confirm-box__title">
              Kata Sandi Diperbarui
            </h1>
            <p className="text-xs auth-confirm-box__desc">
              Alhamdulillah, kata sandi akun Anda berhasil diganti. Sekarang Mama &amp; Papa bisa langsung melanjutkan menggunakan aplikasi.
            </p>
            <button
              type="button"
              className="btn btn-primary btn-full login-btn"
              onClick={onDone}
            >
              Lanjut ke Sahabat Bumil
            </button>
          </div>
        ) : (
          <>
            <h1 id="reset-pw-title" className="login-title">Atur Kata Sandi Baru</h1>
            <p className="login-subtitle">
              {email ? `Untuk akun ${email}` : 'Buat kata sandi baru agar akun tetap aman'}
            </p>

            <form className="login-form" onSubmit={handleSubmit} noValidate>
              <div className="input-group">
                <label htmlFor="reset-new-password">
                  <Lock size={14} aria-hidden="true" />
                  <span>Kata Sandi Baru</span>
                </label>
                <div className="input-password-wrapper">
                  <input
                    id="reset-new-password"
                    type={showPassword ? 'text' : 'password'}
                    className="input-field"
                    placeholder={`Minimal ${MIN_PASSWORD_LENGTH} karakter`}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete="new-password"
                    aria-describedby="reset-password-hint"
                    disabled={loading}
                  />
                  <button
                    type="button"
                    className="password-toggle-btn"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                    aria-pressed={showPassword}
                  >
                    {showPassword ? <EyeOff size={16} aria-hidden="true" /> : <Eye size={16} aria-hidden="true" />}
                  </button>
                </div>
                <div className="auth-strength" id="reset-password-hint">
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
                    {password
                      ? `Kekuatan: ${strength.label}`
                      : `Gunakan minimal ${MIN_PASSWORD_LENGTH} karakter, campur huruf dan angka.`}
                  </span>
                </div>
              </div>

              <div className="input-group auth-password-group">
                <label htmlFor="reset-confirm-password">
                  <Lock size={14} aria-hidden="true" />
                  <span>Ulangi Kata Sandi Baru</span>
                </label>
                <input
                  id="reset-confirm-password"
                  type={showPassword ? 'text' : 'password'}
                  className="input-field"
                  placeholder="Ketik ulang kata sandi baru"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  autoComplete="new-password"
                  disabled={loading}
                />
              </div>

              {error && (
                <div className="login-error animate-scale-in" role="alert">
                  <AlertCircle size={15} aria-hidden="true" style={{ flexShrink: 0 }} />
                  <span>{error}</span>
                </div>
              )}

              <button
                type="submit"
                className="btn btn-primary btn-full login-btn"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <span className="login-spinner" aria-hidden="true" />
                    <span>Menyimpan...</span>
                  </>
                ) : (
                  <>
                    <KeyRound size={16} aria-hidden="true" />
                    <span>Simpan Kata Sandi Baru</span>
                  </>
                )}
              </button>
            </form>

            <div className="auth-guest-row">
              <button
                type="button"
                className="btn btn-ghost text-xs auth-guest-btn"
                onClick={onCancel}
                disabled={loading}
              >
                <LogOut size={14} aria-hidden="true" />
                <span>Batal &amp; Kembali ke Halaman Masuk</span>
              </button>
            </div>
          </>
        )}

        <p className="login-footer">
          <Heart size={12} fill="currentColor" aria-hidden="true" />
          <span>Sahabat Bumil v1.1 · Bersama dalam ikhtiar dan doa</span>
        </p>
      </section>
    </main>
  );
}
