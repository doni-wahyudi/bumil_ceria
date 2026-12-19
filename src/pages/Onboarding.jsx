import { useState } from 'react';
import { Heart, Calendar, Shield, ChevronRight, Building2, CreditCard, Cloud, LogOut } from 'lucide-react';
import { saveProfile, setOnboardingDone, fetchSupabaseToLocal } from '../utils/storage';
import { useApp } from '../context/AppContext';
import { formatLocalYMD } from '../utils/pregnancyCalc';
import DueDateMethodInput from '../components/DueDateMethodInput';
import './Onboarding.css';

const insuranceOptions = [
  { value: 'bpjs', label: 'BPJS Kesehatan', desc: 'Asuransi kesehatan pemerintah', icon: Shield },
  { value: 'asuransi_kerja', label: 'Asuransi dari Kantor', desc: 'Asuransi dari tempat kerja', icon: Building2 },
  { value: 'mandiri', label: 'Bayar Mandiri', desc: 'Bayar sendiri tanpa asuransi', icon: CreditCard },
];

function Onboarding() {
  const { refreshProfile, setOnboarded, session, handleLogout } = useApp();
  const [step, setStep] = useState(0);
  const [isRestoringCloud, setIsRestoringCloud] = useState(false);
  const [cloudNotice, setCloudNotice] = useState('');
  const [form, setForm] = useState({
    mamaName: '',
    papaName: '',
    childNumber: 1,
    babyNickname: '',
    hpht: '',
    hphtSource: 'hpht',
    insuranceType: '',
  });
  const [errors, setErrors] = useState({});

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: '' }));
  };

  const validateStep = () => {
    const newErrors = {};
    if (step === 1) {
      if (!form.mamaName.trim()) newErrors.mamaName = 'Boleh tuliskan nama panggilan Mama dulu ya';
      if (!form.papaName.trim()) newErrors.papaName = 'Boleh tuliskan nama panggilan Papa dulu ya';
    }
    if (step === 2) {
      if (!form.hpht) {
        newErrors.hpht = 'Yuk pilih salah satu patokan: tanggal HPHT, HPL USG, atau usia kandungan saat ini';
      } else {
        const hphtParts = String(form.hpht).split('-').map(Number);
        const hphtDate = new Date(hphtParts[0], (hphtParts[1] || 1) - 1, hphtParts[2] || 1);
        const todayStr = formatLocalYMD(new Date()).split('-').map(Number);
        const today = new Date(todayStr[0], todayStr[1] - 1, todayStr[2]);
        const diffDays = Math.floor((today.getTime() - hphtDate.getTime()) / (24 * 60 * 60 * 1000));
        if (diffDays < 0) newErrors.hpht = 'Sepertinya tanggalnya melewati hari ini, coba dicek lagi ya Ma';
        else if (diffDays > 294) newErrors.hpht = 'Perkiraan usia kehamilan tampak lebih dari 42 minggu, yuk cek lagi tanggalnya';
      }
    }
    if (step === 3) {
      if (!form.insuranceType) newErrors.insuranceType = 'Pilih salah satu jenis jaminan kesehatan dulu ya';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (step === 0) {
      setStep(1);
      return;
    }
    if (!validateStep()) return;
    if (step < 3) {
      setStep(step + 1);
    } else {
      handleSubmit();
    }
  };

  const handleSubmit = async () => {
    const childNum = Math.max(1, parseInt(form.childNumber, 10) || 1);
    await saveProfile({
      mamaName: form.mamaName.trim(),
      papaName: form.papaName.trim(),
      childNumber: childNum,
      babyNickname: form.babyNickname.trim(),
      hpht: form.hpht,
      hphtSource: form.hphtSource || 'hpht',
      insuranceType: form.insuranceType,
      hospitalName: '',
      hospitalAddress: '',
      doctorName: '',
      clinicalContext: {
        parity: childNum > 1 ? 'multipara' : 'first',
        dateSource: form.hphtSource || 'hpht',
      },
    });
    await setOnboardingDone();
    await refreshProfile();
    setOnboarded(true);
  };

  const handleRestoreFromCloud = async () => {
    setIsRestoringCloud(true);
    setCloudNotice('');
    const res = await fetchSupabaseToLocal();
    setIsRestoringCloud(false);
    if (res.success && res.hasProfile) {
      await setOnboardingDone();
      await refreshProfile();
      setOnboarded(true);
    } else {
      setCloudNotice(res.message || 'Belum ada data tersimpan di cloud untuk akun ini.');
    }
  };

  return (
    <div className="onboarding" id="onboarding-page">
      {/* Progress dots */}
      {step > 0 && (
        <div className="onboarding__progress" aria-label={`Langkah ${step} dari 3`}>
          {[1, 2, 3].map((s) => (
            <div
              key={s}
              className={`onboarding__dot ${step >= s ? 'onboarding__dot--active' : ''}`}
            />
          ))}
        </div>
      )}

      {/* Step 0: Welcome */}
      {step === 0 && (
        <div className="onboarding__step onboarding__welcome animate-fade-in-up">
          <div className="onboarding__hero">
            <div className="onboarding__hero-icon">
              <img
                src={`${import.meta.env.BASE_URL}logo.jpg`}
                alt="Logo Sahabat Bumil"
                width={80}
                height={80}
                fetchPriority="high"
                className="onboarding__hero-img"
              />
            </div>
            <h1 className="onboarding__title">Sahabat Bumil</h1>
            <p className="onboarding__subtitle">
              Bersama dalam ikhtiar dan doa: Panduan kehamilan minggu demi minggu untuk Mama dan Papa.
            </p>
          </div>

          <div className="onboarding__features stagger-children">
            <div className="onboarding__feature">
              <div className="onboarding__feature-icon" style={{ background: 'var(--color-mama-light)', color: 'var(--color-mama-dark)' }}>
                <Calendar size={20} aria-hidden="true" />
              </div>
              <div>
                <h2>Timeline Mingguan</h2>
                <p>Perkembangan bayi dan tips terarah setiap minggu</p>
              </div>
            </div>
            <div className="onboarding__feature">
              <div className="onboarding__feature-icon" style={{ background: 'var(--color-accent-light)', color: 'var(--color-accent-dark)' }}>
                <Shield size={20} aria-hidden="true" />
              </div>
              <div>
                <h2>Jadwal USG</h2>
                <p>Pengingat pemeriksaan penting sesuai usia kehamilan</p>
              </div>
            </div>
            <div className="onboarding__feature">
              <div className="onboarding__feature-icon" style={{ background: 'var(--color-success-light)', color: 'var(--color-success)' }}>
                <Heart size={20} aria-hidden="true" />
              </div>
              <div>
                <h2>Checklist Mama &amp; Papa</h2>
                <p>Tugas terpisah agar persiapan lebih tenang dan terarah</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Step 1: Names */}
      {step === 1 && (
        <div className="onboarding__step animate-fade-in-up">
          <div className="onboarding__step-header">
            <div className="onboarding__step-icon" style={{ background: 'var(--color-mama-light)', color: 'var(--color-mama-dark)' }}>
              <Heart size={24} aria-hidden="true" />
            </div>
            <h1>Hai, salam kenal!</h1>
            <p className="text-secondary">Siapa nama kalian berdua?</p>
          </div>

          <div className="onboarding__form">
            <div className="input-group">
              <label htmlFor="mama-name">Nama Mama</label>
              <input
                id="mama-name"
                type="text"
                className={`input-field ${errors.mamaName ? 'input-field--error' : ''}`}
                placeholder="Nama panggilan Mama"
                value={form.mamaName}
                onChange={(e) => handleChange('mamaName', e.target.value)}
              />
              {errors.mamaName && <span className="input-error" role="alert">{errors.mamaName}</span>}
            </div>

            <div className="input-group">
              <label htmlFor="papa-name">Nama Papa</label>
              <input
                id="papa-name"
                type="text"
                className={`input-field ${errors.papaName ? 'input-field--error' : ''}`}
                placeholder="Nama panggilan Papa"
                value={form.papaName}
                onChange={(e) => handleChange('papaName', e.target.value)}
              />
              {errors.papaName && <span className="input-error" role="alert">{errors.papaName}</span>}
            </div>

            <div className="input-group">
              <span className="eyebrow" style={{ display: 'block', marginBottom: '6px' }}>
                Kehamilan Anak ke-
              </span>
              <div className="onboarding__child-pills" role="group" aria-label="Pilih kehamilan anak ke berapa">
                {[1, 2, 3, 4].map((num) => {
                  const selected = Number(form.childNumber) === num;
                  return (
                    <button
                      key={num}
                      type="button"
                      aria-pressed={selected}
                      className={`onboarding__child-pill ${selected ? 'onboarding__child-pill--active' : ''}`}
                      onClick={() => handleChange('childNumber', num)}
                    >
                      {num === 4 ? 'Anak ke-4+' : `Anak ke-${num}`}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="input-group">
              <label htmlFor="baby-nickname">Nama Panggilan Calon Bayi (opsional)</label>
              <input
                id="baby-nickname"
                type="text"
                className="input-field"
                placeholder="Contoh: Dede / Adek / Si Kecil"
                value={form.babyNickname}
                onChange={(e) => handleChange('babyNickname', e.target.value)}
              />
            </div>
          </div>
        </div>
      )}

      {/* Step 2: HPHT / HPL USG / Usia Kandungan */}
      {step === 2 && (
        <div className="onboarding__step animate-fade-in-up">
          <div className="onboarding__step-header">
            <div className="onboarding__step-icon" style={{ background: 'var(--color-secondary-light)', color: 'var(--color-secondary-dark)' }}>
              <Calendar size={24} aria-hidden="true" />
            </div>
            <h1>Tentukan Perkiraan Lahir</h1>
            <p className="text-secondary">
              Pilih cara paling mudah: dari tanggal HPHT, langsung dari HPL hasil USG, atau dari usia kandungan saat ini.
            </p>
          </div>

          <div className="onboarding__form">
            <DueDateMethodInput
              value={form.hpht}
              source={form.hphtSource}
              idPrefix="onboarding-ddm"
              error={errors.hpht}
              onChange={(nextHpht, nextSource) => {
                setForm((prev) => ({ ...prev, hpht: nextHpht, hphtSource: nextSource }));
                setErrors((prev) => ({ ...prev, hpht: '' }));
              }}
            />
          </div>
        </div>
      )}

      {/* Step 3: Insurance */}
      {step === 3 && (
        <div className="onboarding__step animate-fade-in-up">
          <div className="onboarding__step-header">
            <div className="onboarding__step-icon" style={{ background: 'var(--color-accent-light)', color: 'var(--color-accent-dark)' }}>
              <Shield size={24} aria-hidden="true" />
            </div>
            <h1>Jenis asuransi kesehatan</h1>
            <p className="text-secondary">
              Membantu menyesuaikan informasi simulasi biaya dan prosedur rumah sakit.
            </p>
          </div>

          <div className="onboarding__options">
            {insuranceOptions.map((opt) => {
              const Icon = opt.icon;
              const selected = form.insuranceType === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  aria-pressed={selected}
                  className={`onboarding__option ${selected ? 'onboarding__option--selected' : ''}`}
                  onClick={() => handleChange('insuranceType', opt.value)}
                >
                  <span className="onboarding__option-icon">
                    <Icon size={20} aria-hidden="true" />
                  </span>
                  <div className="onboarding__option-text">
                    <strong>{opt.label}</strong>
                    <span>{opt.desc}</span>
                  </div>
                  {selected && (
                    <div className="onboarding__option-check" aria-hidden="true">✓</div>
                  )}
                </button>
              );
            })}
            {errors.insuranceType && <span className="input-error" role="alert">{errors.insuranceType}</span>}
          </div>
        </div>
      )}

      {/* Bottom action */}
      <div className="onboarding__actions">
        {step > 0 && (
          <button type="button" className="btn btn-ghost" onClick={() => setStep(step - 1)}>
            Kembali
          </button>
        )}
        <button type="button" className="btn btn-primary btn-full" onClick={handleNext}>
          <span>{step === 0 ? 'Mulai Perjalanan' : step === 3 ? 'Simpan & Masuk Beranda' : 'Lanjut'}</span>
          {step < 3 && <ChevronRight size={18} aria-hidden="true" />}
        </button>
      </div>

      {cloudNotice && (
        <p className="text-xs text-secondary" role="status" style={{ textAlign: 'center', marginTop: '10px' }}>
          {cloudNotice}
        </p>
      )}

      <div style={{ display: 'flex', justifyContent: 'center', gap: '12px', flexWrap: 'wrap', marginTop: '12px' }}>
        {session && !session.isGuest && (
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={handleRestoreFromCloud}
            disabled={isRestoringCloud}
          >
            <Cloud size={14} aria-hidden="true" />
            <span>{isRestoringCloud ? 'Memuat dari Cloud...' : 'Sudah punya data? Tarik dari Cloud'}</span>
          </button>
        )}
        {handleLogout && (
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={handleLogout}
          >
            <LogOut size={14} aria-hidden="true" />
            <span>Keluar / Ganti Akun</span>
          </button>
        )}
      </div>
    </div>
  );
}

export default Onboarding;
