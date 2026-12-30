import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import {
  CORS_HEADERS,
  getMidtransAuthHeader,
  getMidtransCoreBaseUrl,
  jsonResponse,
  mapMidtransStatus,
} from '../_shared/midtrans.ts';

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: CORS_HEADERS });
  }

  if (req.method !== 'POST') {
    return jsonResponse({ error: 'Method not allowed' }, 405);
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL') || '';
    const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY') || '';
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';
    const midtransServerKey = Deno.env.get('MIDTRANS_SERVER_KEY') || '';

    if (!supabaseUrl || !supabaseAnonKey || !supabaseServiceKey || !midtransServerKey) {
      return jsonResponse({ error: 'Konfigurasi Midtrans belum lengkap.' }, 500);
    }

    const authHeader = req.headers.get('Authorization') || '';
    if (!authHeader.startsWith('Bearer ')) {
      return jsonResponse({ error: 'Sesi login diperlukan.' }, 401);
    }

    const userClient = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authHeader } },
    });
    const { data: userData, error: userErr } = await userClient.auth.getUser();
    if (userErr || !userData?.user) {
      return jsonResponse({ error: 'Token login tidak valid.' }, 401);
    }
    const user = userData.user;

    const payload = await req.json().catch(() => ({}));
    const orderId = String(payload?.orderId || '').trim();
    if (!orderId) {
      return jsonResponse({ error: 'orderId wajib diisi.' }, 400);
    }

    const adminClient = createClient(supabaseUrl, supabaseServiceKey);

    // Ensure order belongs to requesting user
    const { data: txRow, error: txErr } = await adminClient
      .from('payment_transactions')
      .select('order_id, user_id, plan_code, gross_amount, status')
      .eq('order_id', orderId)
      .eq('user_id', user.id)
      .maybeSingle();

    if (txErr || !txRow) {
      return jsonResponse({ error: 'Transaksi tidak ditemukan.' }, 404);
    }

    if (txRow.status === 'paid') {
      return jsonResponse({ ok: true, status: 'paid', plan_code: txRow.plan_code });
    }

    // Query Midtrans Core Status API directly
    const statusRes = await fetch(
      `${getMidtransCoreBaseUrl()}/${encodeURIComponent(orderId)}/status`,
      {
        method: 'GET',
        headers: {
          Accept: 'application/json',
          Authorization: getMidtransAuthHeader(midtransServerKey),
        },
      },
    );

    const statusJson = await statusRes.json().catch(() => ({}));
    if (!statusRes.ok && statusJson?.status_code === '404') {
      return jsonResponse({ ok: true, status: 'pending', midtrans_status: 'not_paid_yet' });
    }

    const mappedStatus = mapMidtransStatus(
      statusJson?.transaction_status,
      statusJson?.fraud_status,
    );

    if (mappedStatus === 'paid') {
      const { error: rpcErr } = await adminClient.rpc('activate_paid_transaction', {
        p_order_id: orderId,
        p_midtrans_transaction_id: statusJson?.transaction_id || null,
        p_midtrans_status: statusJson?.transaction_status || null,
        p_payment_type: statusJson?.payment_type || null,
        p_raw_notification: statusJson,
      });

      if (rpcErr) {
        return jsonResponse({ error: rpcErr.message }, 500);
      }
      return jsonResponse({ ok: true, status: 'paid', plan_code: txRow.plan_code });
    }

    await adminClient
      .from('payment_transactions')
      .update({
        status: mappedStatus,
        midtrans_transaction_id: statusJson?.transaction_id || null,
        midtrans_status: statusJson?.transaction_status || null,
        payment_type: statusJson?.payment_type || null,
        raw_notification: statusJson,
        updated_at: new Date().toISOString(),
      })
      .eq('order_id', orderId);

    return jsonResponse({
      ok: true,
      status: mappedStatus,
      midtrans_status: statusJson?.transaction_status || null,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Gagal mengecek status pembayaran.';
    return jsonResponse({ error: message }, 500);
  }
});
