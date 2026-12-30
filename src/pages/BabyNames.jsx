import { useState, useEffect, useMemo, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Baby,
  Heart,
  HeartHandshake,
  Search,
  Trash2,
  MessageCircle,
  Check,
  PenLine,
  Shuffle,
  BookOpen,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  NAME_GENDERS,
  NAME_STYLES,
  SINGLE_BABY_NAMES,
  CURATED_COMBOS,
  FAVORITE_TAG_OPTIONS,
} from '../data/babyNamesData';
import { openWhatsAppMessage } from '../utils/whatsappShare';
import { callVisionProvider, getAIConfig, hasAIConfig } from '../utils/aiUsgAnalyzer';
import { loadSavedBabyNames, saveBabyNamesList } from '../utils/babyNamesStorage';
import Pagination from '../components/Pagination';
import './BabyNames.css';

const COMBOS_PER_PAGE = 10;
const WORDS_PER_PAGE = 12;

function BabyNames() {
  const navigate = useNavigate();
  const { profile, activePregnancyId, updatePregnancy } = useApp();
  const idCounterRef = useRef(1);

  const [tab, setTab] = useState('rangkaian'); // 'rangkaian' | 'kamus' | 'rangkai' | 'favorit'
  const [gender, setGender] = useState('all');
  const [style, setStyle] = useState('all');
  const [query, setQuery] = useState('');
  const [letterFilter, setLetterFilter] = useState('all');
  const [comboPage, setComboPage] = useState(1);
  const [wordPage, setWordPage] = useState(1);

  const [favorites, setFavorites] = useState(() => loadSavedBabyNames(activePregnancyId));
  const [appliedNameMsg, setAppliedNameMsg] = useState('');

  // Custom Rangkai Nama state
  const [firstId, setFirstId] = useState('bn-rayyan');
  const [middleId, setMiddleId] = useState('bn-zafran');
  const [lastId, setLastId] = useState('bn-alfarizi');
  const [familySuffix, setFamilySuffix] = useState(() => {
    const papaParts = String(profile?.papaName || '').trim().split(/\s+/);
    return papaParts.length > 1 ? papaParts[papaParts.length - 1] : '';
  });

  // Optional AI Name Generator (uses existing on-device BYOK config)
  const [aiMoodPrompt, setAiMoodPrompt] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState('');
  const [aiSuggestions, setAiSuggestions] = useState([]);
  const aiAvailable = hasAIConfig();

  useEffect(() => {
    saveBabyNamesList(activePregnancyId, favorites);
  }, [activePregnancyId, favorites]);

  const letters = useMemo(() => {
    const set = new Set(SINGLE_BABY_NAMES.map((n) => n.name.charAt(0).toUpperCase()));
    return ['all', ...Array.from(set).sort()];
  }, []);

  const filteredCombos = useMemo(() => {
    const q = query.trim().toLowerCase();
    return CURATED_COMBOS.filter((c) => {
      if (gender !== 'all' && c.gender !== gender && c.gender !== 'unisex') return false;
      if (style !== 'all' && c.style !== style) return false;
      if (q && !`${c.fullName} ${c.meaningSummary} ${c.nickname}`.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [gender, style, query]);

  const filteredSingleNames = useMemo(() => {
    const q = query.trim().toLowerCase();
    return SINGLE_BABY_NAMES.filter((n) => {
      if (gender !== 'all' && n.gender !== gender && n.gender !== 'unisex') return false;
      if (style !== 'all' && n.style !== style) return false;
      if (letterFilter !== 'all' && n.name.charAt(0).toUpperCase() !== letterFilter) return false;
      if (q && !`${n.name} ${n.meaning} ${n.origin}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [gender, style, letterFilter, query]);

  const totalComboPages = Math.max(1, Math.ceil(filteredCombos.length / COMBOS_PER_PAGE));
  const safeComboPage = Math.min(Math.max(1, comboPage), totalComboPages);
  const paginatedCombos = useMemo(() => {
    const start = (safeComboPage - 1) * COMBOS_PER_PAGE;
    return filteredCombos.slice(start, start + COMBOS_PER_PAGE);
  }, [filteredCombos, safeComboPage]);

  const totalWordPages = Math.max(1, Math.ceil(filteredSingleNames.length / WORDS_PER_PAGE));
  const safeWordPage = Math.min(Math.max(1, wordPage), totalWordPages);
  const paginatedSingleNames = useMemo(() => {
    const start = (safeWordPage - 1) * WORDS_PER_PAGE;
    return filteredSingleNames.slice(start, start + WORDS_PER_PAGE);
  }, [filteredSingleNames, safeWordPage]);

  const resetPages = () => {
    setComboPage(1);
    setWordPage(1);
  };

  const handleComboPageChange = (nextPage) => {
    setComboPage(nextPage);
    window.scrollTo({ top: 0, left: 0, behavior: 'smooth' });
  };

  const handleWordPageChange = (nextPage) => {
    setWordPage(nextPage);
    window.scrollTo({ top: 0, left: 0, behavior: 'smooth' });
  };

  const builderCandidates = useMemo(() => {
    if (gender === 'all') return SINGLE_BABY_NAMES;
    return SINGLE_BABY_NAMES.filter((n) => n.gender === gender || n.gender === 'unisex');
  }, [gender]);

  const firstObj = SINGLE_BABY_NAMES.find((n) => n.id === firstId) || builderCandidates[0];
  const middleObj =
    SINGLE_BABY_NAMES.find((n) => n.id === middleId) || builderCandidates[1] || builderCandidates[0];
  const lastObj = lastId === 'none' ? null : SINGLE_BABY_NAMES.find((n) => n.id === lastId) || null;

  const builtFullName = [
    firstObj?.name,
    middleObj?.id !== firstObj?.id ? middleObj?.name : '',
    lastObj && lastObj.id !== firstObj?.id && lastObj.id !== middleObj?.id ? lastObj.name : '',
    familySuffix.trim(),
  ]
    .filter(Boolean)
    .join(' ');

  const builtMeaningParts = [
    firstObj ? `${firstObj.name}: ${firstObj.meaning}` : '',
    middleObj && middleObj.id !== firstObj?.id ? `${middleObj.name}: ${middleObj.meaning}` : '',
    lastObj && lastObj.id !== firstObj?.id && lastObj.id !== middleObj?.id
      ? `${lastObj.name}: ${lastObj.meaning}`
      : '',
  ].filter(Boolean);

  const isSaved = (fullName) =>
    favorites.some((f) => f.fullName.toLowerCase() === String(fullName || '').trim().toLowerCase());

  const handleToggleFavorite = (entry) => {
    const cleanName = String(entry.fullName || '').trim();
    if (!cleanName) return;
    if (isSaved(cleanName)) {
      setFavorites((prev) =>
        prev.filter((f) => f.fullName.toLowerCase() !== cleanName.toLowerCase()),
      );
      return;
    }
    const seq = idCounterRef.current++;
    setFavorites((prev) => [
      {
        id: `fav-${prev.length + 1}-${seq}`,
        fullName: cleanName,
        meaningSummary: entry.meaningSummary || '',
        gender: entry.gender || 'unisex',
        nickname: entry.nickname || cleanName.split(/\s+/)[0],
        tag: 'both',
      },
      ...prev,
    ]);
  };

  const handleUpdateFavTag = (id, tag) => {
    setFavorites((prev) => prev.map((f) => (f.id === id ? { ...f, tag } : f)));
  };

  const handleShuffleBuilder = () => {
    const pool = builderCandidates.length >= 3 ? builderCandidates : SINGLE_BABY_NAMES;
    const pick = () => pool[Math.floor(Math.random() * pool.length)];
    const a = pick();
    let b = pick();
    let c = pick();
    let guard = 0;
    while (b.id === a.id && guard < 10) {
      b = pick();
      guard++;
    }
    guard = 0;
    while ((c.id === a.id || c.id === b.id) && guard < 10) {
      c = pick();
      guard++;
    }
    setFirstId(a.id);
    setMiddleId(b.id);
    setLastId(c.id);
  };

  const handleSetProfileNickname = async (nickname) => {
    if (!activePregnancyId || !updatePregnancy) return;
    const clean = String(nickname || '').trim();
    if (!clean) return;
    await updatePregnancy(activePregnancyId, { babyNickname: clean });
    setAppliedNameMsg(`"${clean}" dipasang sebagai nama panggilan Si Kecil di profil.`);
  };

  const handleShareWhatsApp = () => {
    if (favorites.length === 0) return;
    const lines = favorites.map((f, i) => {
      const tagLabel = FAVORITE_TAG_OPTIONS.find((t) => t.id === f.tag)?.label || 'Favorit';
      return `${i + 1}. ${f.fullName} (${tagLabel})\n   Arti: ${f.meaningSummary || '-'}`;
    });
    const text = `Daftar Pilihan Nama Si Kecil (${profile?.mamaName || 'Mama'} & ${profile?.papaName || 'Papa'}):\n\n${lines.join('\n\n')}`;
    openWhatsAppMessage('', text);
  };

  const handleGenerateAiNames = async (e) => {
    e.preventDefault();
    setAiError('');
    if (!aiAvailable) {
      setAiError('API Key AI belum diatur. Atur di menu Catatan & USG AI atau Suplemen jika ingin memakai saran AI.');
      return;
    }
    setAiLoading(true);
    try {
      const cfg = getAIConfig();
      const genderHint =
        gender === 'boy' ? 'Laki-laki' : gender === 'girl' ? 'Perempuan' : 'Unisex atau campur Putra & Putri';
      const styleHint = NAME_STYLES.find((s) => s.id === style)?.label || 'Islami & Indonesia';
      const prompt = `Kamu adalah konsultan pemberian nama bayi Indonesia yang hangat dan berpengetahuan luas (bahasa Arab/Islami, Nusantara, & modern bermakna baik).
Buatkan 5 rekomendasi rangkaian nama bayi (masing-masing 2-3 kata) dengan kriteria:
- Jenis kelamin: ${genderHint}
- Nuansa: ${styleHint}
- Nama orang tua sebagai referensi harmoni (opsional): Mama ${profile?.mamaName || '-'}, Papa ${profile?.papaName || '-'}
- Harapan khusus orang tua: ${aiMoodPrompt.trim() || 'Sehat, saleh/salehah, cerdas, berakhlak lembut, membawa keberkahan'}

Balas HANYA JSON valid:
{
  "recommendations": [
    {
      "fullName": "Contoh Nama Lengkap",
      "nickname": "Panggilan",
      "gender": "boy",
      "meaningSummary": "Arti gabungan lengkap dalam 1-2 kalimat bahasa Indonesia."
    }
  ]
}`;
      const res = await callVisionProvider({ prompt, cfg, expectJson: true });
      const list = Array.isArray(res?.recommendations) ? res.recommendations : [];
      if (list.length === 0) {
        throw new Error('Tidak ada rekomendasi yang diterima.');
      }
      setAiSuggestions(list);
    } catch (err) {
      setAiError(err?.message || 'Gagal meminta ide nama dari AI.');
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <div className="page-content bn-page" id="baby-names-page">
      <header className="bn-header animate-fade-in-up">
        <button type="button" className="bn-back-btn" onClick={() => navigate(-1)} aria-label="Kembali">
          <ArrowLeft size={20} aria-hidden="true" />
        </button>
        <div className="bn-header__text">
          <span className="bn-header__badge">
            <Baby size={13} aria-hidden="true" />
            Nama &amp; Doa untuk Si Kecil
          </span>
          <h1>Rekomendasi Nama Bayi</h1>
          <p className="bn-header__sub">
            Cari arti nama Islami, Nusantara &amp; modern, rangkai nama, lalu simpan favorit Mama &amp; Papa.
          </p>
        </div>
      </header>

      {/* Main Mode Tabs */}
      <div className="bn-tabs" role="tablist" aria-label="Fitur nama bayi">
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'rangkaian'}
          className={`bn-tab ${tab === 'rangkaian' ? 'bn-tab--active' : ''}`}
          onClick={() => setTab('rangkaian')}
        >
          <HeartHandshake size={15} aria-hidden="true" />
          <span>Rangkaian</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'kamus'}
          className={`bn-tab ${tab === 'kamus' ? 'bn-tab--active' : ''}`}
          onClick={() => setTab('kamus')}
        >
          <BookOpen size={15} aria-hidden="true" />
          <span>Kamus Nama</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'rangkai'}
          className={`bn-tab ${tab === 'rangkai' ? 'bn-tab--active' : ''}`}
          onClick={() => setTab('rangkai')}
        >
          <PenLine size={15} aria-hidden="true" />
          <span>Rangkai</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'favorit'}
          className={`bn-tab ${tab === 'favorit' ? 'bn-tab--active' : ''}`}
          onClick={() => setTab('favorit')}
        >
          <Heart size={15} aria-hidden="true" />
          <span>Favorit ({favorites.length})</span>
        </button>
      </div>

      {appliedNameMsg && (
        <div className="bn-toast card" role="status">
          <Check size={16} aria-hidden="true" />
          <span>{appliedNameMsg}</span>
        </div>
      )}

      {/* Filter Bar (shown on browse & builder tabs) */}
      {tab !== 'favorit' && (
        <section className="bn-filters card" aria-label="Filter pilihan nama">
          <div className="bn-pill-row" role="group" aria-label="Pilih jenis kelamin">
            {NAME_GENDERS.map((g) => (
              <button
                key={g.id}
                type="button"
                aria-pressed={gender === g.id}
                className={`bn-chip ${gender === g.id ? 'bn-chip--active' : ''}`}
                onClick={() => {
                  setGender(g.id);
                  resetPages();
                }}
              >
                {g.label}
              </button>
            ))}
          </div>

          <div className="bn-pill-row" role="group" aria-label="Pilih nuansa nama">
            {NAME_STYLES.map((s) => (
              <button
                key={s.id}
                type="button"
                aria-pressed={style === s.id}
                className={`bn-chip ${style === s.id ? 'bn-chip--active' : ''}`}
                onClick={() => {
                  setStyle(s.id);
                  resetPages();
                }}
              >
                {s.label}
              </button>
            ))}
          </div>

          {tab !== 'rangkai' && (
            <div className="bn-search-box">
              <Search size={16} aria-hidden="true" />
              <label htmlFor="bn-search-input" className="sr-only">
                Cari nama atau arti
              </label>
              <input
                id="bn-search-input"
                type="search"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  resetPages();
                }}
                placeholder="Cari kata atau arti (misal: cahaya, cerdas, berkah)..."
              />
            </div>
          )}
        </section>
      )}

      {/* TAB 1: Curated Full Combinations + Optional AI Generator */}
      {tab === 'rangkaian' && (
        <div className="bn-section">
          {/* Optional AI Inspirator */}
          <form className="bn-ai-card card" onSubmit={handleGenerateAiNames}>
            <div className="bn-ai-head">
              <strong>Minta Ide Rangkaian dari AI (Opsional)</strong>
              <span className="bn-ai-sub">
                Tuliskan harapan doa atau huruf awal yang diinginkan Mama &amp; Papa.
              </span>
            </div>
            <div className="bn-ai-row">
              <label htmlFor="bn-ai-prompt" className="sr-only">
                Harapan atau kriteria nama bayi
              </label>
              <input
                id="bn-ai-prompt"
                type="text"
                value={aiMoodPrompt}
                onChange={(e) => setAiMoodPrompt(e.target.value)}
                placeholder="Contoh: Awalan huruf A, bermakna cahaya & berbakti"
              />
              <button type="submit" className="btn btn-primary btn-sm" disabled={aiLoading}>
                {aiLoading ? 'Merangkai...' : 'Buat Ide'}
              </button>
            </div>
            {aiError && (
              <p className="bn-error" role="alert">
                {aiError}
              </p>
            )}
          </form>

          {aiSuggestions.length > 0 && (
            <div className="bn-list">
              {aiSuggestions.map((item, idx) => {
                const saved = isSaved(item.fullName);
                return (
                  <article key={`ai-${idx}`} className="bn-card bn-card--ai card">
                    <div className="bn-card__top">
                      <div>
                        <span className="bn-tag">Inspirasi AI · {item.nickname || 'Si Kecil'}</span>
                        <h2 className="bn-card__name">{item.fullName}</h2>
                      </div>
                      <button
                        type="button"
                        className={`bn-fav-btn ${saved ? 'bn-fav-btn--saved' : ''}`}
                        onClick={() => handleToggleFavorite(item)}
                        aria-pressed={saved}
                        aria-label={saved ? `Hapus ${item.fullName} dari favorit` : `Simpan ${item.fullName} ke favorit`}
                      >
                        <Heart size={17} fill={saved ? 'currentColor' : 'none'} aria-hidden="true" />
                      </button>
                    </div>
                    <p className="bn-card__meaning">{item.meaningSummary}</p>
                  </article>
                );
              })}
            </div>
          )}

          {filteredCombos.length === 0 ? (
            <div className="bn-empty card">
              <p>Belum ada rangkaian nama yang cocok dengan filter ini. Coba ganti filter atau kata kunci ya Ma.</p>
            </div>
          ) : (
            <>
              <div className="bn-list">
                {paginatedCombos.map((combo) => {
                  const saved = isSaved(combo.fullName);
                  return (
                    <article key={combo.id} className="bn-card card">
                      <div className="bn-card__top">
                        <div>
                          <span className="bn-tag">
                            {combo.gender === 'boy' ? 'Putra' : combo.gender === 'girl' ? 'Putri' : 'Unisex'} · Panggilan: {combo.nickname}
                          </span>
                          <h2 className="bn-card__name">{combo.fullName}</h2>
                        </div>
                        <button
                          type="button"
                          className={`bn-fav-btn ${saved ? 'bn-fav-btn--saved' : ''}`}
                          onClick={() => handleToggleFavorite(combo)}
                          aria-pressed={saved}
                          aria-label={saved ? `Hapus ${combo.fullName} dari favorit` : `Simpan ${combo.fullName} ke favorit`}
                        >
                          <Heart size={17} fill={saved ? 'currentColor' : 'none'} aria-hidden="true" />
                        </button>
                      </div>
                      <p className="bn-card__meaning">{combo.meaningSummary}</p>
                    </article>
                  );
                })}
              </div>
              <Pagination
                currentPage={safeComboPage}
                totalItems={filteredCombos.length}
                pageSize={COMBOS_PER_PAGE}
                onPageChange={handleComboPageChange}
                itemLabel="rangkaian nama"
              />
            </>
          )}
        </div>
      )}

      {/* TAB 2: Single-Word Name Dictionary with Initial A-Z Filter */}
      {tab === 'kamus' && (
        <div className="bn-section">
          <div className="bn-az-bar" role="group" aria-label="Filter huruf awal nama">
            {letters.map((ltr) => (
              <button
                key={ltr}
                type="button"
                aria-pressed={letterFilter === ltr}
                className={`bn-az-btn ${letterFilter === ltr ? 'bn-az-btn--active' : ''}`}
                onClick={() => {
                  setLetterFilter(ltr);
                  setWordPage(1);
                }}
              >
                {ltr === 'all' ? 'Semua' : ltr}
              </button>
            ))}
          </div>

          {filteredSingleNames.length === 0 ? (
            <div className="bn-empty card">
              <p>Tidak ditemukan unsur nama yang cocok. Coba pilih huruf lain atau reset pencarian.</p>
            </div>
          ) : (
            <>
              <div className="bn-word-grid">
                {paginatedSingleNames.map((entry) => {
                  const saved = isSaved(entry.name);
                  return (
                    <article key={entry.id} className="bn-word-card card">
                      <div className="bn-card__top">
                        <div>
                          <span className="bn-tag">{entry.origin}</span>
                          <div className="bn-word-title-row">
                            <h2 className="bn-card__name">{entry.name}</h2>
                            {entry.arabic && (
                              <span className="bn-arabic" lang="ar" dir="rtl">
                                {entry.arabic}
                              </span>
                            )}
                          </div>
                        </div>
                        <button
                          type="button"
                          className={`bn-fav-btn ${saved ? 'bn-fav-btn--saved' : ''}`}
                          onClick={() =>
                            handleToggleFavorite({
                              fullName: entry.name,
                              meaningSummary: entry.meaning,
                              gender: entry.gender,
                              nickname: entry.name,
                            })
                          }
                          aria-pressed={saved}
                          aria-label={saved ? `Hapus ${entry.name} dari favorit` : `Simpan ${entry.name} ke favorit`}
                        >
                          <Heart size={16} fill={saved ? 'currentColor' : 'none'} aria-hidden="true" />
                        </button>
                      </div>
                      <p className="bn-card__meaning">{entry.meaning}</p>
                    </article>
                  );
                })}
              </div>
              <Pagination
                currentPage={safeWordPage}
                totalItems={filteredSingleNames.length}
                pageSize={WORDS_PER_PAGE}
                onPageChange={handleWordPageChange}
                itemLabel="nama"
              />
            </>
          )}
        </div>
      )}

      {/* TAB 3: Interactive Rangkai Nama Builder */}
      {tab === 'rangkai' && (
        <div className="bn-section">
          <section className="bn-builder-preview card" aria-label="Pratinjau rangkaian nama">
            <span className="bn-tag">Pratinjau Rangkaian Nama</span>
            <h2 className="bn-builder-name">{builtFullName || 'Pilih Unsur Nama'}</h2>
            <ul className="bn-builder-meanings">
              {builtMeaningParts.map((m) => (
                <li key={m}>{m}</li>
              ))}
              {familySuffix.trim() && (
                <li>
                  <strong>{familySuffix.trim()}:</strong> Nama keluarga / marga
                </li>
              )}
            </ul>
            <div className="bn-builder-actions">
              <button type="button" className="btn btn-secondary btn-sm" onClick={handleShuffleBuilder}>
                <Shuffle size={15} aria-hidden="true" />
                <span>Acak Harmonis</span>
              </button>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() =>
                  handleToggleFavorite({
                    fullName: builtFullName,
                    meaningSummary: builtMeaningParts.join(' | '),
                    gender: firstObj?.gender || 'unisex',
                    nickname: firstObj?.name,
                  })
                }
              >
                <Heart size={15} aria-hidden="true" />
                <span>{isSaved(builtFullName) ? 'Tersimpan di Favorit' : 'Simpan Rangkaian'}</span>
              </button>
            </div>
          </section>

          <section className="bn-builder-controls card" aria-label="Pilih kata penyusun nama">
            <div className="bn-field">
              <label htmlFor="bn-first-select">Nama Depan</label>
              <select
                id="bn-first-select"
                value={firstObj?.id || ''}
                onChange={(e) => setFirstId(e.target.value)}
              >
                {builderCandidates.map((n) => (
                  <option key={n.id} value={n.id}>
                    {n.name} ({n.origin})
                  </option>
                ))}
              </select>
            </div>

            <div className="bn-field">
              <label htmlFor="bn-middle-select">Nama Tengah</label>
              <select
                id="bn-middle-select"
                value={middleObj?.id || ''}
                onChange={(e) => setMiddleId(e.target.value)}
              >
                {builderCandidates.map((n) => (
                  <option key={n.id} value={n.id}>
                    {n.name} ({n.origin})
                  </option>
                ))}
              </select>
            </div>

            <div className="bn-field">
              <label htmlFor="bn-last-select">Nama Ketiga (Opsional)</label>
              <select id="bn-last-select" value={lastId} onChange={(e) => setLastId(e.target.value)}>
                <option value="none">Tanpa nama ketiga</option>
                {builderCandidates.map((n) => (
                  <option key={n.id} value={n.id}>
                    {n.name} ({n.origin})
                  </option>
                ))}
              </select>
            </div>

            <div className="bn-field">
              <label htmlFor="bn-family-suffix">Nama Belakang / Nama Ayah (Opsional)</label>
              <input
                id="bn-family-suffix"
                type="text"
                value={familySuffix}
                onChange={(e) => setFamilySuffix(e.target.value)}
                placeholder="Contoh: Wahyudi"
              />
            </div>
          </section>
        </div>
      )}

      {/* TAB 4: Saved Favorites & Compare */}
      {tab === 'favorit' && (
        <div className="bn-section">
          {favorites.length === 0 ? (
            <div className="bn-empty card">
              <p>
                Belum ada nama yang disimpan. Tekan ikon hati pada nama yang Mama atau Papa sukai untuk mengumpulkannya di sini.
              </p>
            </div>
          ) : (
            <>
              <div className="bn-fav-bar">
                <button
                  type="button"
                  className="btn btn-secondary btn-full"
                  onClick={handleShareWhatsApp}
                >
                  <MessageCircle size={16} aria-hidden="true" />
                  <span>Diskusikan Daftar Favorit via WhatsApp</span>
                </button>
              </div>

              <div className="bn-list">
                {favorites.map((fav) => (
                  <article key={fav.id} className="bn-card card">
                    <div className="bn-card__top">
                      <div>
                        <h2 className="bn-card__name">{fav.fullName}</h2>
                        {fav.meaningSummary && (
                          <p className="bn-card__meaning">{fav.meaningSummary}</p>
                        )}
                      </div>
                      <button
                        type="button"
                        className="bn-del-btn"
                        onClick={() => handleToggleFavorite(fav)}
                        aria-label={`Hapus ${fav.fullName} dari favorit`}
                      >
                        <Trash2 size={15} aria-hidden="true" />
                      </button>
                    </div>

                    <div className="bn-fav-footer">
                      <div className="bn-pill-row" role="group" aria-label={`Status pilihan untuk ${fav.fullName}`}>
                        {FAVORITE_TAG_OPTIONS.map((opt) => (
                          <button
                            key={opt.id}
                            type="button"
                            aria-pressed={fav.tag === opt.id}
                            className={`bn-chip bn-chip--sm ${
                              fav.tag === opt.id ? 'bn-chip--active' : ''
                            }`}
                            onClick={() => handleUpdateFavTag(fav.id, opt.id)}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>

                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        onClick={() => handleSetProfileNickname(fav.nickname || fav.fullName.split(' ')[0])}
                      >
                        <Check size={14} aria-hidden="true" />
                        <span>Pakai sbg Panggilan</span>
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}

export default BabyNames;
