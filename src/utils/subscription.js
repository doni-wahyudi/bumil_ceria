/**
 * Subscription & 30-Day Free Trial entitlement + Midtrans Snap integration utility.
 *
 * Security & Resilience Principles:
 *  - Server time from Supabase Postgres RPC `get_my_entitlement()` is the source of truth.
 *  - Cached locally with a 72-hour offline grace window so PWA users aren't locked out by poor signal.
 *  - In local dev / guest test mode, defaults to an active trial (and supports `?trial_preview=expiring|expired|active|lifetime`
 *    strictly when `isGuestModeAllowed()` is true so QA can test every banner/paywall state).
 */

import { getSupabase, isSupabaseConfigured } from './supabaseClient';
import { isGuestModeAllowed } from './guestMode';
import { TRIAL_DURATION_DAYS } from '../data/subscriptionPlans';

const ENTITLEMENT_CACHE_KEY = 'sahabat_bumil_entitlement_v1';
const OFFLINE_GRACE_MS = 72 * 60 * 60 * 1000; // 72 hours offline grace for PWA reliability

const DEFAULT_DEV_ENTITLEMENT = {
  authenticated: true,
  access_state: 'trialing',
  is_active: true,
  plan_code: 'trial_30d',
  days_left: TRIAL_DURATION_DAYS,
  trial_started_at: null,
  trial_ends_at: null,
  paid_until: null,
  last_order_id: null,
  source: 'local',
};

function getTestPreviewOverride() {
  if (typeof window === 'undefined' || !isGuestModeAllowed()) return null;
  try {
    const params = new URLSearchParams(window.location.search);
    const preview = params.get('trial_preview');
    if (preview) {
      sessionStorage.setItem('sahabat_bumil_trial_preview', preview);
    }
    const activePreview = preview || sessionStorage.getItem('sahabat_bumil_trial_preview');
    if (!activePreview || activePreview === 'clear') {
      sessionStorage.removeItem('sahabat_bumil_trial_preview');
      return null;
    }

    const now = Date.now();
    if (activePreview === 'expiring') {
      return {
        ...DEFAULT_DEV_ENTITLEMENT,
        access_state: 'trialing',
        is_active: true,
        days_left: 5,
        trial_started_at: new Date(now - 25 * 86400000).toISOString(),
        trial_ends_at: new Date(now + 5 * 86400000).toISOString(),
        source: 'preview',
      };
    }
    if (activePreview === 'expired') {
      return {
        ...DEFAULT_DEV_ENTITLEMENT,
        access_state: 'expired',
        is_active: false,
        days_left: 0,
        trial_started_at: new Date(now - 31 * 86400000).toISOString(),
        trial_ends_at: new Date(now - 1 * 86400000).toISOString(),
        source: 'preview',
      };
    }
    if (activePreview === 'active') {
      return {
        ...DEFAULT_DEV_ENTITLEMENT,
        access_state: 'active',
        is_active: true,
        plan_code: 'pregnancy_pass_12m',
        days_left: 365,
        paid_until: new Date(now + 365 * 86400000).toISOString(),
        source: 'preview',
      };
    }
    if (activePreview === 'lifetime') {
      return {
        ...DEFAULT_DEV_ENTITLEMENT,
        access_state: 'lifetime',
        is_active: true,
        plan_code: 'lifetime',
        days_left: null,
        paid_until: null,
        source: 'preview',
      };
    }
  } catch {
    // Ignore storage access errors
  }
  return null;
}

export function readCachedEntitlement(userId) {
  if (typeof window === 'undefined' || !userId) return null;
  try {
    const raw = localStorage.getItem(ENTITLEMENT_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed?.userId !== userId || !parsed?.data) return null;
    const ageMs = Date.now() - (parsed.cachedAt || 0);
    if (ageMs > OFFLINE_GRACE_MS) return null;
    return { ...parsed.data, source: 'cache' };
  } catch {
    return null;
  }
}

export function saveCachedEntitlement(userId, data) {
  if (typeof window === 'undefined' || !userId || !data) return;
  try {
    localStorage.setItem(
      ENTITLEMENT_CACHE_KEY,
      JSON.stringify({ userId, data, cachedAt: Date.now() }),
    );
  } catch {
    // Ignore storage quota errors
  }
}

export function clearCachedEntitlement() {
  if (typeof window === 'undefined') return;
  try {
    localStorage.removeItem(ENTITLEMENT_CACHE_KEY);
  } catch {
    // Ignore storage errors
  }
}

/**
 * Fetch authoritative entitlement from Supabase RPC `get_my_entitlement()`.
 * Falls back gracefully to local cache while offline, or active trial in guest/dev mode.
 */
export async function fetchUserEntitlement(session) {
  const preview = getTestPreviewOverride();
  if (preview) return preview;

  if (!session || session.isGuest || !isSupabaseConfigured) {
    const now = Date.now();
    return {
      ...DEFAULT_DEV_ENTITLEMENT,
      trial_started_at: new Date(now).toISOString(),
      trial_ends_at: new Date(now + TRIAL_DURATION_DAYS * 86400000).toISOString(),
      source: session?.isGuest ? 'guest' : 'local',
    };
  }

  const userId = session?.user?.id;
  const supabase = getSupabase();
  if (!supabase || !userId) {
    return { ...DEFAULT_DEV_ENTITLEMENT, source: 'local' };
  }

  try {
    const { data, error } = await supabase.rpc('get_my_entitlement');
    if (error) {
      // If migration SQL hasn't been executed on Supabase yet (function not found),
      // avoid locking out production users while alerting developer in console.
      const msg = (error.message || '').toLowerCase();
      if (error.code === '42883' || error.code === 'PGRST202' || msg.includes('get_my_entitlement')) {
        console.warn('[Billing] RPC get_my_entitlement belum terpasang di Supabase. Jalankan supabase_billing_migration.sql.');
        return { ...DEFAULT_DEV_ENTITLEMENT, source: 'migration_pending' };
      }
      const cached = readCachedEntitlement(userId);
      if (cached) return cached;
      return { ...DEFAULT_DEV_ENTITLEMENT, source: 'fallback' };
    }

    if (data && typeof data === 'object') {
      const normalized = {
        authenticated: Boolean(data.authenticated),
        access_state: data.access_state || 'trialing',
        is_active: data.is_active !== false,
        plan_code: data.plan_code || 'trial_30d',
        days_left: typeof data.days_left === 'number' ? data.days_left : null,
        trial_started_at: data.trial_started_at || null,
        trial_ends_at: data.trial_ends_at || null,
        paid_until: data.paid_until || null,
        last_order_id: data.last_order_id || null,
        server_now: data.server_now || null,
        source: 'server',
      };
      saveCachedEntitlement(userId, normalized);
      return normalized;
    }
  } catch {
    const cached = readCachedEntitlement(userId);
    if (cached) return cached;
  }

  return { ...DEFAULT_DEV_ENTITLEMENT, source: 'fallback' };
}

/**
 * Fetch user's recent Midtrans payment transactions from Supabase (read-only via RLS).
 */
export async function fetchPaymentHistory(session) {
  if (!session || session.isGuest || !isSupabaseConfigured) return [];
  const supabase = getSupabase();
  if (!supabase) return [];
  try {
    const { data, error } = await supabase
      .from('payment_transactions')
      .select('order_id, plan_code, gross_amount, status, payment_type, snap_redirect_url, paid_at, created_at')
      .order('created_at', { ascending: false })
      .limit(10);
    if (error || !Array.isArray(data)) return [];
    return data;
  } catch {
    return [];
  }
}

/**
 * Dynamically load Midtrans Snap.js only when needed for checkout.
 */
function loadMidtransSnapScript(clientKey, isProduction) {
  if (typeof window === 'undefined') return Promise.resolve(false);
  if (window.snap && typeof window.snap.pay === 'function') {
    return Promise.resolve(true);
  }
  if (!clientKey) return Promise.resolve(false);

  const src = isProduction
    ? 'https://app.midtrans.com/snap/snap.js'
    : 'https://app.sandbox.midtrans.com/snap/snap.js';

  return new Promise((resolve) => {
    const existing = document.querySelector(`script[data-midtrans-snap="true"]`);
    if (existing) {
      if (existing.getAttribute('src') === src) {
        if (window.snap) {
          resolve(true);
          return;
        }
        existing.addEventListener('load', () => resolve(Boolean(window.snap)), { once: true });
        existing.addEventListener('error', () => resolve(false), { once: true });
        return;
      }
      existing.remove();
    }

    const script = document.createElement('script');
    script.src = src;
    script.async = true;
    script.setAttribute('data-client-key', clientKey);
    script.setAttribute('data-midtrans-snap', 'true');
    script.onload = () => resolve(Boolean(window.snap));
    script.onerror = () => resolve(false);
    document.head.appendChild(script);
  });
}

/**
 * Call Supabase Edge Function `midtrans-create-snap` to initiate payment.
 */
export async function createMidtransCheckout({ planCode, customerName }) {
  const supabase = getSupabase();
  if (!supabase) {
    return {
      ok: false,
      error: 'Koneksi Supabase belum aktif. Masuk dengan akun terdaftar untuk melakukan pembayaran.',
    };
  }

  try {
    const { data, error } = await supabase.functions.invoke('midtrans-create-snap', {
      body: { planCode, customerName },
    });

    if (error) {
      let msg = error.message || 'Gagal menghubungi server pembayaran.';
      try {
        const ctxBody = await error.context?.json?.();
        if (ctxBody?.error) msg = ctxBody.error;
      } catch {
        // Keep default message
      }
      return { ok: false, error: msg };
    }

    if (!data?.token && !data?.redirect_url) {
      return { ok: false, error: data?.error || 'Token pembayaran Midtrans tidak diterima.' };
    }

    return { ok: true, data };
  } catch (err) {
    return {
      ok: false,
      error: err?.message || 'Tidak dapat terhubung ke layanan pembayaran Midtrans.',
    };
  }
}

/**
 * Open Midtrans Snap Popup if clientKey + script available, else redirect to Snap URL.
 */
export async function openMidtransSnapPayment(checkoutData, callbacks = {}) {
  const { token, redirect_url: redirectUrl, client_key: serverClientKey, is_production: isProd } =
    checkoutData || {};
  const clientKey = serverClientKey || import.meta.env.VITE_MIDTRANS_CLIENT_KEY || '';

  if (token && clientKey) {
    const loaded = await loadMidtransSnapScript(clientKey, Boolean(isProd));
    if (loaded && window.snap && typeof window.snap.pay === 'function') {
      window.snap.pay(token, {
        onSuccess: (result) => callbacks.onSuccess?.(result),
        onPending: (result) => callbacks.onPending?.(result),
        onError: (result) => callbacks.onError?.(result),
        onClose: () => callbacks.onClose?.(),
      });
      return { mode: 'popup' };
    }
  }

  if (redirectUrl) {
    window.location.href = redirectUrl;
    return { mode: 'redirect' };
  }

  return { mode: 'failed' };
}

/**
 * Manually trigger status verification via `midtrans-check-status` Edge Function.
 */
export async function verifyMidtransOrderStatus(orderId) {
  const supabase = getSupabase();
  if (!supabase || !orderId) {
    return { ok: false, error: 'Order ID atau koneksi Supabase tidak tersedia.' };
  }

  try {
    const { data, error } = await supabase.functions.invoke('midtrans-check-status', {
      body: { orderId },
    });
    if (error) {
      let msg = error.message || 'Gagal memeriksa status pembayaran.';
      try {
        const ctxBody = await error.context?.json?.();
        if (ctxBody?.error) msg = ctxBody.error;
      } catch {
        // Ignore parse error
      }
      return { ok: false, error: msg };
    }
    return { ok: true, data };
  } catch (err) {
    return { ok: false, error: err?.message || 'Gagal memeriksa status pembayaran.' };
  }
}

const PENDING_VOUCHER_KEY = 'sahabat_bumil_pending_voucher';

export function normalizeVoucherCode(code) {
  return String(code || '').trim().toUpperCase();
}

/**
 * Invite-only registration gate.
 * Defaults to TRUE for Early Tester phase; set `VITE_REQUIRE_SIGNUP_VOUCHER=false`
 * when ready to re-open public registration.
 */
export function isSignupVoucherRequired() {
  return String(import.meta.env.VITE_REQUIRE_SIGNUP_VOUCHER ?? 'true').toLowerCase() !== 'false';
}

/**
 * Validate whether a voucher code is available BEFORE creating an auth account.
 * Fail-closed: if RPC is missing or errors, registration is blocked until fixed.
 */
export async function checkVoucherAvailable(rawCode) {
  const code = normalizeVoucherCode(rawCode);
  if (!code) {
    return { valid: false, error: 'Kode voucher wajib diisi untuk mendaftar.' };
  }

  const supabase = getSupabase();
  if (!supabase) {
    return {
      valid: false,
      error: 'Koneksi Supabase belum aktif. Pendaftaran dengan voucher membutuhkan koneksi server.',
    };
  }

  try {
    const { data, error } = await supabase.rpc('check_voucher_available', { p_code: code });
    if (error) {
      const msg = (error.message || '').toLowerCase();
      if (
        error.code === '42883' ||
        error.code === 'PGRST202' ||
        msg.includes('check_voucher_available')
      ) {
        return {
          valid: false,
          error: 'Validasi voucher belum aktif di database. Jalankan ulang supabase_billing_migration.sql di Supabase.',
        };
      }
      return { valid: false, error: error.message || 'Gagal memvalidasi kode voucher.' };
    }

    if (!data?.valid) {
      return {
        valid: false,
        error: data?.error || 'Kode voucher tidak valid atau sudah digunakan.',
      };
    }

    return { valid: true, code };
  } catch (err) {
    return { valid: false, error: err?.message || 'Gagal memeriksa kode voucher. Coba lagi.' };
  }
}

export function savePendingVoucher(code) {
  if (typeof window === 'undefined') return;
  const clean = normalizeVoucherCode(code);
  try {
    if (clean) localStorage.setItem(PENDING_VOUCHER_KEY, clean);
    else localStorage.removeItem(PENDING_VOUCHER_KEY);
  } catch {
    // Ignore storage errors
  }
}

export function getPendingVoucher() {
  if (typeof window === 'undefined') return '';
  try {
    return normalizeVoucherCode(localStorage.getItem(PENDING_VOUCHER_KEY) || '');
  } catch {
    return '';
  }
}

export function clearPendingVoucher() {
  if (typeof window === 'undefined') return;
  try {
    localStorage.removeItem(PENDING_VOUCHER_KEY);
  } catch {
    // Ignore storage errors
  }
}

/**
 * Redeem a single-use voucher code atomically via Supabase RPC `redeem_voucher_code`.
 */
export async function redeemVoucherCode(rawCode) {
  const code = normalizeVoucherCode(rawCode);
  if (!code) {
    return { ok: false, error: 'Masukkan kode voucher terlebih dahulu.' };
  }

  const supabase = getSupabase();
  if (!supabase) {
    return {
      ok: false,
      error: 'Klaim voucher hanya aktif saat masuk dengan akun email terdaftar (koneksi Supabase aktif).',
    };
  }

  try {
    const { data, error } = await supabase.rpc('redeem_voucher_code', { p_code: code });
    if (error) {
      const msg = (error.message || '').toLowerCase();
      if (error.code === '42883' || error.code === 'PGRST202' || msg.includes('redeem_voucher_code')) {
        return {
          ok: false,
          error: 'Sistem voucher belum diaktifkan di database Supabase. Jalankan supabase_billing_migration.sql terlebih dahulu.',
        };
      }
      return { ok: false, error: error.message || 'Gagal mengklaim kode voucher.' };
    }

    if (!data?.ok) {
      return { ok: false, error: data?.error || 'Kode voucher tidak valid atau sudah digunakan.' };
    }

    clearPendingVoucher();
    return {
      ok: true,
      code: data.code || code,
      plan_code: data.plan_code || 'lifetime',
      label: data.label || 'Akses Gratis Tester',
    };
  } catch (err) {
    return { ok: false, error: err?.message || 'Gagal menghubungi server untuk klaim voucher.' };
  }
}

/**
 * Fetch vouchers already claimed by the currently authenticated user (RLS allows own claimed rows only).
 */
export async function fetchClaimedVouchers(session) {
  if (!session || session.isGuest || !isSupabaseConfigured) return [];
  const supabase = getSupabase();
  if (!supabase) return [];
  try {
    const { data, error } = await supabase
      .from('voucher_codes')
      .select('code, label, plan_code, claimed_at')
      .order('claimed_at', { ascending: false })
      .limit(5);
    if (error || !Array.isArray(data)) return [];
    return data;
  } catch {
    return [];
  }
}

