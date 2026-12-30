import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import {
  CORS_HEADERS,
  SERVER_PLANS,
  getMidtransAuthHeader,
  getMidtransSnapBaseUrl,
  isMidtransProduction,
  jsonResponse,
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
    const midtransClientKey = Deno.env.get('MIDTRANS_CLIENT_KEY') || '';
    const appBaseUrl = (Deno.env.get('APP_BASE_URL') || 'https://doni-wahyudi.github.io/bumil_ceria').replace(/\/+$/, '');

    if (!supabaseUrl || !supabaseAnonKey || !supabaseServiceKey) {
      return jsonResponse({ error: 'Supabase environment belum lengkap.' }, 500);
    }
    if (!midtransServerKey) {
      return jsonResponse(
        { error: 'MIDTRANS_SERVER_KEY belum diatur di Supabase Edge Function Secrets.' },
        503,
      );
    }

    const authHeader = req.headers.get('Authorization') || '';
    if (!authHeader.startsWith('Bearer ')) {
      return jsonResponse({ error: 'Sesi login diperlukan untuk melakukan pembayaran.' }, 401);
    }

    // Verify authenticated user JWT
    const userClient = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authHeader } },
    });
    const { data: userData, error: userErr } = await userClient.auth.getUser();
    if (userErr || !userData?.user) {
      return jsonResponse({ error: 'Token login tidak valid atau sudah kedaluwarsa.' }, 401);
    }
    const user = userData.user;

    const payload = await req.json().catch(() => ({}));
    const planCode = String(payload?.planCode || '');
    const customerName = String(payload?.customerName || 'Mama Sahabat Bumil').slice(0, 80);

    const plan = SERVER_PLANS[planCode];
    if (!plan) {
      return jsonResponse({ error: 'Kode paket tidak valid.' }, 400);
    }

    const adminClient = createClient(supabaseUrl, supabaseServiceKey);

    // Block redundant checkout if user already has lifetime access
    const { data: existingSub } = await adminClient
      .from('user_subscriptions')
      .select('status, plan_code')
      .eq('user_id', user.id)
      .maybeSingle();

    if (existingSub?.status === 'lifetime' || existingSub?.plan_code === 'lifetime') {
      return jsonResponse(
        { error: 'Akun Mama sudah aktif dengan Paket Seumur Hidup.' },
        409,
      );
    }

    // Generate unique Midtrans order_id (max 50 chars)
    const randSuffix = crypto.randomUUID().replace(/-/g, '').slice(0, 8).toUpperCase();
    const orderId = `SB-${plan.shortCode}-${Date.now()}-${randSuffix}`;

    const midtransBody = {
      transaction_details: {
        order_id: orderId,
        gross_amount: plan.amount,
      },
      item_details: [
        {
          id: plan.code,
          price: plan.amount,
          quantity: 1,
          name: plan.name.slice(0, 50),
        },
      ],
      customer_details: {
        first_name: customerName,
        email: user.email || undefined,
      },
      callbacks: {
        finish: `${appBaseUrl}/billing?order_id=${encodeURIComponent(orderId)}`,
      },
      custom_field1: user.id,
      custom_field2: plan.code,
    };

    const snapRes = await fetch(getMidtransSnapBaseUrl(), {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        Authorization: getMidtransAuthHeader(midtransServerKey),
      },
      body: JSON.stringify(midtransBody),
    });

    const snapJson = await snapRes.json().catch(() => ({}));
    if (!snapRes.ok || !snapJson?.token) {
      return jsonResponse(
        {
          error:
            snapJson?.error_messages?.[0] ||
            snapJson?.status_message ||
            'Gagal membuat transaksi pembayaran Midtrans.',
        },
        502,
      );
    }

    const { error: insertErr } = await adminClient.from('payment_transactions').insert({
      order_id: orderId,
      user_id: user.id,
      plan_code: plan.code,
      gross_amount: plan.amount,
      status: 'pending',
      snap_token: snapJson.token,
      snap_redirect_url: snapJson.redirect_url || null,
    });

    if (insertErr) {
      return jsonResponse({ error: `Gagal menyimpan transaksi: ${insertErr.message}` }, 500);
    }

    return jsonResponse({
      order_id: orderId,
      plan_code: plan.code,
      gross_amount: plan.amount,
      token: snapJson.token,
      redirect_url: snapJson.redirect_url || null,
      client_key: midtransClientKey || null,
      is_production: isMidtransProduction(),
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Terjadi kesalahan server.';
    return jsonResponse({ error: message }, 500);
  }
});
