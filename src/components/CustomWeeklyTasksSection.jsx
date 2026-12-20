import { useState, useMemo } from 'react';
import {
  Bell,
  CalendarPlus,
  Check,
  Clock,
  Pencil,
  Plus,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import {
  CUSTOM_TASK_CATEGORIES,
  CUSTOM_TASK_ROLES,
  CUSTOM_TASK_TEMPLATES,
  getCustomCategoryMeta,
  getCustomRoleLabel,
  matchesRoleScope,
} from '../data/customWeeklyTaskData';
import { formatDateID } from '../utils/pregnancyCalc';
import { exportCustomTaskToCalendar } from '../utils/calendarExport';
import {
  getNotificationPermission,
  isNotificationSupported,
  requestNotificationPermission,
} from '../utils/supplementNotifications';
import { hapticSuccess, hapticTap } from '../utils/haptics';
import './CustomWeeklyTasksSection.css';

const WEEKS_LIST = Array.from({ length: 40 }, (_, i) => i + 1);

function createEmptyForm(currentWeek, activeRole) {
  return {
    id: '',
    title: '',
    category: 'usg',
    role: activeRole === 'papa' ? 'papa' : 'both',
    week: Math.max(1, Math.min(40, Number(currentWeek) || 1)),
    priority: 'medium',
    date: '',
    time: '',
    reminderEnabled: true,
    notes: '',
  };
}

function CustomWeeklyTasksSection({
  tasks = [],
  currentWeek = 1,
  activeRole = 'mama',
  scopeFilter = 'all',
  statusFilter = 'all',
  hpht = '',
  defaultOpenForm = false,
  onSave,
  onToggle,
  onDelete,
}) {
  const [showForm, setShowForm] = useState(Boolean(defaultOpenForm));
  const [showAllRoles, setShowAllRoles] = useState(false);
  const [form, setForm] = useState(() => createEmptyForm(currentWeek, activeRole));
  const [feedback, setFeedback] = useState('');
  const [notifPerm, setNotifPerm] = useState(() => getNotificationPermission());

  const flashFeedback = (msg) => {
    setFeedback(msg);
    window.setTimeout(() => setFeedback(''), 3000);
  };

  const visibleTasks = useMemo(() => {
    return tasks
      .filter((task) => {
        if (!showAllRoles && !matchesRoleScope(task.role, activeRole)) return false;
        if (scopeFilter === 'currentWeek' && Number(task.week) !== Number(currentWeek)) return false;
        if (statusFilter === 'pending' && task.completed) return false;
        if (statusFilter === 'done' && !task.completed) return false;
        return true;
      })
      .sort((a, b) => {
        if (Boolean(a.completed) !== Boolean(b.completed)) return a.completed ? 1 : -1;
        const aIsCur = Number(a.week) === Number(currentWeek);
        const bIsCur = Number(b.week) === Number(currentWeek);
        if (aIsCur !== bIsCur) return aIsCur ? -1 : 1;
        const weekDiff = (Number(a.week) || 1) - (Number(b.week) || 1);
        if (weekDiff !== 0) return weekDiff;
        return String(a.date || '9999-99-99').localeCompare(String(b.date || '9999-99-99'));
      });
  }, [tasks, showAllRoles, activeRole, scopeFilter, currentWeek, statusFilter]);

  const roleTasksCount = useMemo(
    () => tasks.filter((t) => showAllRoles || matchesRoleScope(t.role, activeRole)).length,
    [tasks, showAllRoles, activeRole],
  );

  const handleOpenNew = () => {
    hapticTap();
    setForm(createEmptyForm(currentWeek, activeRole));
    setShowForm(true);
  };

  const handleStartEdit = (task) => {
    hapticTap();
    setForm({
      id: task.id,
      title: task.title || '',
      category: task.category || 'lainnya',
      role: task.role || 'both',
      week: Number(task.week) || currentWeek,
      priority: task.priority === 'high' ? 'high' : 'medium',
      date: task.date || '',
      time: task.time || '',
      reminderEnabled: task.reminderEnabled !== false,
      notes: task.notes || '',
    });
    setShowForm(true);
  };

  const handleApplyTemplate = (tpl) => {
    hapticTap();
    setForm((prev) => ({
      ...prev,
      title: tpl.title,
      category: tpl.category,
      role: tpl.role,
      priority: tpl.priority,
      time: tpl.time || prev.time,
      reminderEnabled: Boolean(tpl.time || prev.time),
      notes: tpl.notes || '',
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    await onSave({
      ...form,
      title: form.title.trim(),
      notes: form.notes.trim(),
      reminderEnabled: Boolean(form.reminderEnabled && form.time),
    });
    hapticSuccess();
    flashFeedback(
      form.id
        ? 'Jadwal kustom diperbarui.'
        : `Jadwal untuk Minggu ${form.week} berhasil ditambahkan.`,
    );
    setForm(createEmptyForm(currentWeek, activeRole));
    setShowForm(false);
  };

  const handleEnableNotif = async () => {
    hapticTap();
    const perm = await requestNotificationPermission();
    setNotifPerm(perm);
    if (perm === 'granted') {
      flashFeedback('Notifikasi pengingat jadwal diaktifkan.');
    }
  };

  const handleExportIcs = (task) => {
    hapticTap();
    const ok = exportCustomTaskToCalendar({ task, hpht });
    if (ok) {
      flashFeedback(`Alarm kalender (.ics) untuk "${task.title}" berhasil diunduh.`);
    }
  };

  return (
    <section
      className="cwt-card card animate-fade-in-up"
      aria-label="Jadwal dan ceklis mingguan kustom Mama dan Papa"
    >
      <div className="cwt-head">
        <div className="cwt-head__text">
          <div className="cwt-head__title-row">
            <h2>Jadwal &amp; Ceklis Kustom</h2>
            <span className="cwt-count-badge tabular-nums">{roleTasksCount}</span>
          </div>
          <p className="cwt-head__sub">
            Atur sendiri jadwal USG, kontrol dokter, yoga, atau pengingat per minggu.
          </p>
        </div>

        <button
          type="button"
          className={`cwt-add-btn ${showForm ? 'cwt-add-btn--close' : ''}`}
          onClick={() => (showForm ? setShowForm(false) : handleOpenNew())}
          aria-expanded={showForm}
          aria-controls="cwt-form-panel"
        >
          {showForm ? (
            <>
              <X size={15} aria-hidden="true" />
              <span>Tutup</span>
            </>
          ) : (
            <>
              <Plus size={15} aria-hidden="true" />
              <span>Tambah</span>
            </>
          )}
        </button>
      </div>

      {feedback && (
        <p className="cwt-feedback" role="status" aria-live="polite">
          {feedback}
        </p>
      )}

      {/* Collapsible Add / Edit Form */}
      {showForm && (
        <form id="cwt-form-panel" className="cwt-form" onSubmit={handleSubmit}>
          <div className="cwt-templates">
            <span className="cwt-field-label">
              <Sparkles size={13} aria-hidden="true" />
              <span>Isi cepat (opsional)</span>
            </span>
            <div className="cwt-template-chips">
              {CUSTOM_TASK_TEMPLATES.map((tpl) => (
                <button
                  key={tpl.id}
                  type="button"
                  className="cwt-template-chip"
                  onClick={() => handleApplyTemplate(tpl)}
                >
                  {tpl.title}
                </button>
              ))}
            </div>
          </div>

          <div className="cwt-field">
            <label htmlFor="cwt-title" className="cwt-field-label">
              Nama jadwal atau ceklis *
            </label>
            <input
              id="cwt-title"
              type="text"
              className="cwt-input"
              placeholder="Misal: USG 4D, Kontrol dr. Sp.OG, Yoga Gym Ball"
              value={form.title}
              onChange={(e) => setForm((prev) => ({ ...prev, title: e.target.value }))}
              required
              maxLength={120}
            />
          </div>

          <div className="cwt-grid-2">
            <div className="cwt-field">
              <label htmlFor="cwt-week" className="cwt-field-label">
                Minggu kehamilan
              </label>
              <select
                id="cwt-week"
                className="cwt-input tabular-nums"
                value={form.week}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, week: parseInt(e.target.value, 10) || 1 }))
                }
              >
                {WEEKS_LIST.map((w) => (
                  <option key={w} value={w}>
                    Minggu {w} {w === currentWeek ? '(Minggu ini)' : ''}
                  </option>
                ))}
              </select>
            </div>

            <div className="cwt-field">
              <label htmlFor="cwt-category" className="cwt-field-label">
                Kategori
              </label>
              <select
                id="cwt-category"
                className="cwt-input"
                value={form.category}
                onChange={(e) => setForm((prev) => ({ ...prev, category: e.target.value }))}
              >
                {CUSTOM_TASK_CATEGORIES.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.emoji} {cat.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="cwt-grid-2">
            <div className="cwt-field">
              <span className="cwt-field-label">Untuk siapa</span>
              <div className="cwt-seg-group" role="group" aria-label="Pilih peran pemilik jadwal">
                {CUSTOM_TASK_ROLES.map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    aria-pressed={form.role === r.id}
                    className={`cwt-seg-btn ${form.role === r.id ? 'cwt-seg-btn--active' : ''}`}
                    onClick={() => setForm((prev) => ({ ...prev, role: r.id }))}
                  >
                    {r.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="cwt-field">
              <span className="cwt-field-label">Prioritas</span>
              <div className="cwt-seg-group" role="group" aria-label="Pilih prioritas tugas">
                <button
                  type="button"
                  aria-pressed={form.priority === 'medium'}
                  className={`cwt-seg-btn ${form.priority === 'medium' ? 'cwt-seg-btn--active' : ''}`}
                  onClick={() => setForm((prev) => ({ ...prev, priority: 'medium' }))}
                >
                  Normal
                </button>
                <button
                  type="button"
                  aria-pressed={form.priority === 'high'}
                  className={`cwt-seg-btn ${form.priority === 'high' ? 'cwt-seg-btn--active' : ''}`}
                  onClick={() => setForm((prev) => ({ ...prev, priority: 'high' }))}
                >
                  Penting
                </button>
              </div>
            </div>
          </div>

          <div className="cwt-grid-2">
            <div className="cwt-field">
              <label htmlFor="cwt-date" className="cwt-field-label">
                Tanggal (opsional)
              </label>
              <input
                id="cwt-date"
                type="date"
                className="cwt-input tabular-nums"
                value={form.date}
                onChange={(e) => setForm((prev) => ({ ...prev, date: e.target.value }))}
              />
            </div>

            <div className="cwt-field">
              <label htmlFor="cwt-time" className="cwt-field-label">
                Jam pengingat (opsional)
              </label>
              <input
                id="cwt-time"
                type="time"
                className="cwt-input tabular-nums"
                value={form.time}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    time: e.target.value,
                    reminderEnabled: Boolean(e.target.value),
                  }))
                }
              />
            </div>
          </div>

          {form.time && (
            <div className="cwt-reminder-opt">
              <label className="cwt-checkbox-row">
                <input
                  type="checkbox"
                  checked={Boolean(form.reminderEnabled)}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, reminderEnabled: e.target.checked }))
                  }
                />
                <span>
                  Munculkan pengingat di aplikasi pada jam <strong className="tabular-nums">{form.time}</strong>
                </span>
              </label>
              {isNotificationSupported() && notifPerm !== 'granted' && (
                <button
                  type="button"
                  className="cwt-notif-inline-btn"
                  onClick={handleEnableNotif}
                >
                  <Bell size={13} aria-hidden="true" />
                  <span>Izinkan Notifikasi HP</span>
                </button>
              )}
            </div>
          )}

          <div className="cwt-field">
            <label htmlFor="cwt-notes" className="cwt-field-label">
              Catatan tambahan (opsional)
            </label>
            <input
              id="cwt-notes"
              type="text"
              className="cwt-input"
              placeholder="Misal: Nama RS, bawa Buku KIA, atau perlengkapan yoga"
              value={form.notes}
              onChange={(e) => setForm((prev) => ({ ...prev, notes: e.target.value }))}
              maxLength={180}
            />
          </div>

          <div className="cwt-form-actions">
            <button
              type="button"
              className="btn btn-secondary btn-sm cwt-form-btn"
              onClick={() => {
                setShowForm(false);
                setForm(createEmptyForm(currentWeek, activeRole));
              }}
            >
              Batal
            </button>
            <button type="submit" className="btn btn-primary btn-sm cwt-form-btn">
              {form.id ? 'Simpan Perubahan' : 'Simpan Jadwal'}
            </button>
          </div>
        </form>
      )}

      {/* Role filter chip when there are custom tasks */}
      {tasks.length > 0 && (
        <div className="cwt-toolbar">
          <button
            type="button"
            className={`cwt-role-filter-btn ${showAllRoles ? 'cwt-role-filter-btn--active' : ''}`}
            onClick={() => setShowAllRoles((prev) => !prev)}
            aria-pressed={showAllRoles}
          >
            {showAllRoles
              ? 'Menampilkan semua peran (Mama & Papa)'
              : `Khusus ${activeRole === 'mama' ? 'Mama' : 'Papa'} & Bersama`}
          </button>
        </div>
      )}

      {/* Custom Task Items List */}
      {visibleTasks.length > 0 ? (
        <div className="cwt-list">
          {visibleTasks.map((task) => {
            const cat = getCustomCategoryMeta(task.category);
            const isCurrentWeek = Number(task.week) === Number(currentWeek);
            return (
              <div
                key={task.id}
                className={`cwt-item ${task.completed ? 'cwt-item--done' : ''}`}
              >
                <button
                  type="button"
                  className="cwt-item__main"
                  onClick={() => {
                    hapticTap();
                    onToggle(task.id);
                  }}
                  aria-pressed={Boolean(task.completed)}
                  aria-label={`${task.completed ? 'Selesai' : 'Belum selesai'}: ${task.title}`}
                >
                  <span
                    className={`cwt-item__box ${task.completed ? 'cwt-item__box--done' : ''}`}
                    aria-hidden="true"
                  >
                    {task.completed && <Check size={14} strokeWidth={3} />}
                  </span>

                  <span className="cwt-item__body">
                    <span className="cwt-item__title-row">
                      <span className="cwt-item__title">{task.title}</span>
                      {task.priority === 'high' && !task.completed && (
                        <span className="badge badge-usg cwt-item__prio">Penting</span>
                      )}
                    </span>

                    <span className="cwt-item__meta tabular-nums">
                      <span className={`cwt-meta-chip ${isCurrentWeek ? 'cwt-meta-chip--cur' : ''}`}>
                        Mg {task.week}
                      </span>
                      <span className="cwt-meta-chip">
                        {cat.emoji} {cat.shortLabel}
                      </span>
                      <span className="cwt-meta-chip">{getCustomRoleLabel(task.role)}</span>
                      {task.date && (
                        <span className="cwt-meta-chip">{formatDateID(task.date)}</span>
                      )}
                      {task.time && (
                        <span className="cwt-meta-chip cwt-meta-chip--time">
                          <Clock size={11} aria-hidden="true" />
                          <span>{task.time}</span>
                        </span>
                      )}
                    </span>

                    {task.notes && <span className="cwt-item__notes">{task.notes}</span>}
                  </span>
                </button>

                <div className="cwt-item__actions">
                  <button
                    type="button"
                    className="cwt-icon-btn"
                    onClick={() => handleExportIcs(task)}
                    aria-label={`Simpan ${task.title} ke kalender HP`}
                    title="Simpan ke Kalender HP (.ics)"
                  >
                    <CalendarPlus size={15} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    className="cwt-icon-btn"
                    onClick={() => handleStartEdit(task)}
                    aria-label={`Edit ${task.title}`}
                    title="Edit jadwal"
                  >
                    <Pencil size={15} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    className="cwt-icon-btn cwt-icon-btn--danger"
                    onClick={() => {
                      hapticTap();
                      onDelete(task.id);
                    }}
                    aria-label={`Hapus ${task.title}`}
                    title="Hapus jadwal"
                  >
                    <Trash2 size={15} aria-hidden="true" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        !showForm && (
          <div className="cwt-empty">
            <p>
              {tasks.length === 0
                ? 'Belum ada jadwal kustom. Tambahkan jadwal USG, kontrol dokter, atau kelas yoga agar tidak terlewat.'
                : 'Tidak ada jadwal kustom yang cocok dengan filter minggu/status saat ini.'}
            </p>
            {tasks.length === 0 && (
              <button
                type="button"
                className="btn btn-secondary btn-sm cwt-empty-btn"
                onClick={handleOpenNew}
              >
                <Plus size={14} aria-hidden="true" />
                <span>Buat Jadwal Mingguan Pertama</span>
              </button>
            )}
          </div>
        )
      )}
    </section>
  );
}

export default CustomWeeklyTasksSection;
