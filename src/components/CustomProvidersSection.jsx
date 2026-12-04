import { useState, useEffect } from 'react';
import {
  Plus,
  Phone,
  Star,
  Trash2,
  MapPin,
  Stethoscope,
  MessageCircle,
  CalendarPlus,
} from 'lucide-react';
import {
  getCustomProviders,
  saveCustomProvider,
  deleteCustomProvider,
  toggleFavoriteProvider,
} from '../utils/storage';
import { exportAppointmentToCalendar } from '../utils/calendarExport';
import { formatLocalYMD } from '../utils/pregnancyCalc';
import './CustomProvidersSection.css';

const PROVIDER_TYPES = [
  { id: 'RS / RSIA', label: 'RS / RSIA' },
  { id: 'Dokter Sp.OG', label: 'Dokter Sp.OG' },
  { id: 'Bidan / Klinik', label: 'Bidan / Klinik' },
];

function cleanPhoneHref(phone) {
  return String(phone || '').replace(/[^\d+]/g, '');
}

function cleanWaNumber(phone) {
  const digits = String(phone || '').replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('0')) return `62${digits.slice(1)}`;
  return digits;
}

function CustomProvidersSection() {
  const [providers, setProviders] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    name: '',
    type: 'RS / RSIA',
    doctorName: '',
    city: '',
    phone: '',
    notes: '',
    isFavorite: true,
  });
  const [error, setError] = useState('');
  const [apptProviderId, setApptProviderId] = useState(null);
  const [apptDate, setApptDate] = useState(() => formatLocalYMD(new Date()));
  const [apptTime, setApptTime] = useState('09:00');

  useEffect(() => {
    let cancelled = false;
    getCustomProviders().then((list) => {
      if (!cancelled) setProviders(list);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.phone.trim()) {
      setError('Yuk lengkapi nama RS/bidan/dokter dan nomor teleponnya dulu ya Ma.');
      return;
    }
    setError('');
    const updated = await saveCustomProvider({
      name: form.name.trim(),
      type: form.type,
      doctorName: form.doctorName.trim(),
      city: form.city.trim(),
      phone: form.phone.trim(),
      notes: form.notes.trim(),
      isFavorite: form.isFavorite,
    });
    setProviders(updated);
    setForm({
      name: '',
      type: 'RS / RSIA',
      doctorName: '',
      city: '',
      phone: '',
      notes: '',
      isFavorite: true,
    });
    setShowForm(false);
  };

  const handleToggleFav = async (id) => {
    const updated = await toggleFavoriteProvider(id);
    setProviders(updated);
  };

  const handleDelete = async (id) => {
    const updated = await deleteCustomProvider(id);
    setProviders(updated);
  };

  return (
    <section className="cp-section card animate-fade-in-up" aria-label="Faskes dan dokter pribadi">
      <div className="cp-head">
        <div>
          <span className="cp-eyebrow">Bebas Kota · Di Mana Saja di Indonesia</span>
          <h2 className="cp-title">Faskes, Bidan &amp; Dokter Pribadi Saya</h2>
          <p className="cp-sub">
            Simpan kontak RS, klinik, bidan, atau Sp.OG langganan Mama agar mudah dihubungi kapan saja.
          </p>
        </div>
        <button
          type="button"
          className="btn btn-primary btn-sm cp-add-btn"
          onClick={() => setShowForm((prev) => !prev)}
        >
          <Plus size={15} aria-hidden="true" />
          <span>{showForm ? 'Tutup Form' : 'Tambah Kontak'}</span>
        </button>
      </div>

      {showForm && (
        <form className="cp-form" onSubmit={handleSave}>
          <div className="cp-type-row" role="group" aria-label="Pilih kategori kontak">
            {PROVIDER_TYPES.map((t) => (
              <button
                key={t.id}
                type="button"
                className={`cp-type-pill ${form.type === t.id ? 'cp-type-pill--active' : ''}`}
                onClick={() => setForm((f) => ({ ...f, type: t.id }))}
                aria-pressed={form.type === t.id}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="cp-field">
            <label htmlFor="cp-name">Nama RS / Klinik / Bidan</label>
            <input
              id="cp-name"
              type="text"
              value={form.name}
              onChange={(e) => {
                setForm((f) => ({ ...f, name: e.target.value }));
                if (error) setError('');
              }}
              placeholder="Contoh: RSIA Bunda Jakarta / Klinik Bidan Sari"
            />
          </div>

          <div className="cp-grid-2">
            <div className="cp-field">
              <label htmlFor="cp-doctor">Nama Dokter / Bidan (opsional)</label>
              <input
                id="cp-doctor"
                type="text"
                value={form.doctorName}
                onChange={(e) => setForm((f) => ({ ...f, doctorName: e.target.value }))}
                placeholder="dr. Rina, Sp.OG"
              />
            </div>
            <div className="cp-field">
              <label htmlFor="cp-city">Kota / Lokasi (opsional)</label>
              <input
                id="cp-city"
                type="text"
                value={form.city}
                onChange={(e) => setForm((f) => ({ ...f, city: e.target.value }))}
                placeholder="Bandung / Surabaya / Jakarta"
              />
            </div>
          </div>

          <div className="cp-field">
            <label htmlFor="cp-phone">Nomor Telepon IGD / WhatsApp</label>
            <input
              id="cp-phone"
              type="tel"
              value={form.phone}
              onChange={(e) => {
                setForm((f) => ({ ...f, phone: e.target.value }));
                if (error) setError('');
              }}
              placeholder="0812-xxxx-xxxx atau (021) xxx-xxxx"
            />
          </div>

          <div className="cp-field">
            <label htmlFor="cp-notes">Catatan jadwal praktik (opsional)</label>
            <input
              id="cp-notes"
              type="text"
              value={form.notes}
              onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
              placeholder="Misal: Praktik Selasa & Jumat sore, terima BPJS"
            />
          </div>

          {error && (
            <p className="cp-error" role="alert">
              {error}
            </p>
          )}

          <button type="submit" className="btn btn-primary btn-full cp-submit">
            Simpan Kontak Faskes
          </button>
        </form>
      )}

      {providers.length === 0 && !showForm ? (
        <p className="cp-empty">
          Belum ada faskes pribadi yang disimpan. Tambah RS, bidan, atau Sp.OG pilihan Mama supaya langsung muncul di bagian paling atas.
        </p>
      ) : (
        <div className="cp-list">
          {providers.map((p) => {
            const wa = cleanWaNumber(p.phone);
            const showAppt = apptProviderId === p.id;
            return (
              <article key={p.id} className="cp-item">
                <div className="cp-item-top">
                  <div className="cp-item-info">
                    <span className="cp-type-badge">{p.type}</span>
                    <h3>{p.name}</h3>
                    {p.doctorName && (
                      <span className="cp-meta-line">
                        <Stethoscope size={13} aria-hidden="true" /> {p.doctorName}
                      </span>
                    )}
                    {p.city && (
                      <span className="cp-meta-line">
                        <MapPin size={13} aria-hidden="true" /> {p.city}
                      </span>
                    )}
                    {p.notes && <p className="cp-notes">{p.notes}</p>}
                  </div>
                  <div className="cp-item-icon-actions">
                    <button
                      type="button"
                      className={`cp-icon-btn ${p.isFavorite ? 'cp-icon-btn--fav' : ''}`}
                      onClick={() => handleToggleFav(p.id)}
                      aria-label={p.isFavorite ? `Hapus favorit ${p.name}` : `Jadikan favorit ${p.name}`}
                    >
                      <Star size={16} fill={p.isFavorite ? 'currentColor' : 'none'} aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      className="cp-icon-btn"
                      onClick={() => handleDelete(p.id)}
                      aria-label={`Hapus ${p.name}`}
                    >
                      <Trash2 size={15} aria-hidden="true" />
                    </button>
                  </div>
                </div>

                <div className="cp-cta-row">
                  <a href={`tel:${cleanPhoneHref(p.phone)}`} className="btn btn-primary btn-sm cp-cta">
                    <Phone size={14} aria-hidden="true" />
                    <span>Telepon</span>
                  </a>
                  {wa && (
                    <a
                      href={`https://wa.me/${wa}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-secondary btn-sm cp-cta"
                    >
                      <MessageCircle size={14} aria-hidden="true" />
                      <span>WhatsApp</span>
                    </a>
                  )}
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm cp-cta"
                    onClick={() => setApptProviderId(showAppt ? null : p.id)}
                  >
                    <CalendarPlus size={14} aria-hidden="true" />
                    <span>Jadwal Kontrol</span>
                  </button>
                </div>

                {showAppt && (
                  <div className="cp-appt-box">
                    <div className="cp-grid-2">
                      <div className="cp-field">
                        <label htmlFor={`cp-date-${p.id}`}>Tanggal Kontrol</label>
                        <input
                          id={`cp-date-${p.id}`}
                          type="date"
                          value={apptDate}
                          onChange={(e) => setApptDate(e.target.value)}
                        />
                      </div>
                      <div className="cp-field">
                        <label htmlFor={`cp-time-${p.id}`}>Jam</label>
                        <input
                          id={`cp-time-${p.id}`}
                          type="time"
                          value={apptTime}
                          onChange={(e) => setApptTime(e.target.value)}
                        />
                      </div>
                    </div>
                    <button
                      type="button"
                      className="btn btn-primary btn-sm btn-full"
                      style={{ minHeight: '44px' }}
                      onClick={() => {
                        exportAppointmentToCalendar({
                          title: `Kontrol ${p.doctorName || p.name}`,
                          dateStr: apptDate,
                          timeStr: apptTime,
                          location: [p.name, p.city].filter(Boolean).join(', '),
                          description: p.notes || `Kontrol kehamilan di ${p.name}`,
                        });
                        setApptProviderId(null);
                      }}
                    >
                      <CalendarPlus size={14} aria-hidden="true" />
                      <span>Simpan ke Kalender HP (.ics)</span>
                    </button>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}

export default CustomProvidersSection;
