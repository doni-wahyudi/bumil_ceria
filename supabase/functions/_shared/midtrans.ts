// Shared Midtrans helpers for Supabase Edge Functions (Deno runtime)

export const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

export interface PlanDefinition {
  code: 'pregnancy_pass_12m' | 'lifetime';
  name: string;
  amount: number;
  shortCode: string;
}

// Server-side authoritative pricing — never trust amounts sent from client!
export const SERVER_PLANS: Record<string, PlanDefinition> = {
  pregnancy_pass_12m: {
    code: 'pregnancy_pass_12m',
    name: 'Sahabat Bumil — Paket 1 Kehamilan (12 Bulan)',
    amount: 59000,
    shortCode: 'P1K',
  },
  lifetime: {
    code: 'lifetime',
    name: 'Sahabat Bumil — Paket Seumur Hidup (Lifetime)',
    amount: 99000,
    shortCode: 'LFT',
  },
};

export function isMidtransProduction(): boolean {
  return (Deno.env.get('MIDTRANS_IS_PRODUCTION') || '').toLowerCase() === 'true';
}

export function getMidtransSnapBaseUrl(): string {
  return isMidtransProduction()
    ? 'https://app.midtrans.com/snap/v1/transactions'
    : 'https://app.sandbox.midtrans.com/snap/v1/transactions';
}

export function getMidtransCoreBaseUrl(): string {
  return isMidtransProduction()
    ? 'https://api.midtrans.com/v2'
    : 'https://api.sandbox.midtrans.com/v2';
}

export function getMidtransAuthHeader(serverKey: string): string {
  return `Basic ${btoa(`${serverKey}:`)}`;
}

export async function sha512Hex(input: string): Promise<string> {
  const data = new TextEncoder().encode(input);
  const hashBuffer = await crypto.subtle.digest('SHA-512', data);
  return Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export function mapMidtransStatus(
  transactionStatus?: string,
  fraudStatus?: string,
): 'paid' | 'pending' | 'expired' | 'failed' | 'refunded' {
  const tx = (transactionStatus || '').toLowerCase();
  const fraud = (fraudStatus || '').toLowerCase();

  if (tx === 'settlement') return 'paid';
  if (tx === 'capture') {
    if (!fraud || fraud === 'accept') return 'paid';
    return 'pending';
  }
  if (tx === 'pending') return 'pending';
  if (tx === 'expire') return 'expired';
  if (tx === 'refund' || tx === 'partial_refund') return 'refunded';
  return 'failed';
}

export function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' },
  });
}
