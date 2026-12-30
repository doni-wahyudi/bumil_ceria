import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import {
  CORS_HEADERS,
  jsonResponse,
  mapMidtransStatus,
  sha512Hex,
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
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';
    const midtransServerKey = Deno.env.get('MIDTRANS_SERVER_KEY') || '';

    if (!supabaseUrl || !supabaseServiceKey || !midtransServerKey) {
      return jsonResponse({ error: 'Webhook configuration incomplete.' }, 500);
    }

    const notification = await req.json().catch(() => null);
    if (!notification || typeof notification !== 'object') {
      return jsonResponse({ error: 'Invalid JSON payload' }, 400);
    }

    const orderId = String(notification.order_id || '');
    const statusCode = String(notification.status_code || '');
    const grossAmount = String(notification.gross_amount || '');
    const signatureKey = String(notification.signature_key || '').toLowerCase();
    const transactionStatus = String(notification.transaction_status || '');
    const fraudStatus = String(notification.fraud_status || '');
    const transactionId = notification.transaction_id ? String(notification.transaction_id) : null;
    const paymentType = notification.payment_type ? String(notification.payment_type) : null;

    if (!orderId || !statusCode || !grossAmount || !signatureKey) {
      return jsonResponse({ error: 'Missing required Midtrans fields' }, 400);
    }

    // Verify authentic Midtrans SHA-512 signature
    const expectedSignature = await sha512Hex(
      `${orderId}${statusCode}${grossAmount}${midtransServerKey}`,
    );
    if (signatureKey !== expectedSignature) {
      return jsonResponse({ error: 'Invalid signature' }, 403);
    }

    const adminClient = createClient(supabaseUrl, supabaseServiceKey);

    const { data: txRow, error: fetchErr } = await adminClient
      .from('payment_transactions')
      .select('order_id, gross_amount, status')
      .eq('order_id', orderId)
      .maybeSingle();

    if (fetchErr || !txRow) {
      // Return 200 for unknown test ping notifications so Midtrans dashboard test succeeds
      return jsonResponse({ ok: true, ignored: true, reason: 'order_not_found' });
    }

    // Sanity check gross_amount matches server record
    if (Math.round(Number(grossAmount)) !== txRow.gross_amount) {
      return jsonResponse({ error: 'Amount mismatch' }, 400);
    }

    const mappedStatus = mapMidtransStatus(transactionStatus, fraudStatus);

    if (mappedStatus === 'paid') {
      const { data: rpcRes, error: rpcErr } = await adminClient.rpc(
        'activate_paid_transaction',
        {
          p_order_id: orderId,
          p_midtrans_transaction_id: transactionId,
          p_midtrans_status: transactionStatus,
          p_payment_type: paymentType,
          p_raw_notification: notification,
        },
      );

      if (rpcErr) {
        return jsonResponse({ error: rpcErr.message }, 500);
      }
      return jsonResponse({ ok: true, status: 'paid', result: rpcRes });
    }

    // Non-paid status update (do not downgrade an already paid transaction unless refunded)
    if (txRow.status !== 'paid' || mappedStatus === 'refunded') {
      await adminClient
        .from('payment_transactions')
        .update({
          status: mappedStatus,
          midtrans_transaction_id: transactionId,
          midtrans_status: transactionStatus,
          payment_type: paymentType,
          raw_notification: notification,
          updated_at: new Date().toISOString(),
        })
        .eq('order_id', orderId);
    }

    return jsonResponse({ ok: true, status: mappedStatus });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Webhook error';
    return jsonResponse({ error: message }, 500);
  }
});
