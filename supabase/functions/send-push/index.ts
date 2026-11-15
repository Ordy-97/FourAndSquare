import webpush from 'npm:web-push@3.6.7';
import { createClient } from 'jsr:@supabase/supabase-js@2';

interface PushMessage {
  readonly title: string;
  readonly body: string;
  readonly url: string;
}

interface SubscriptionRow {
  readonly id: string;
  readonly endpoint: string;
  readonly p256dh: string;
  readonly auth: string;
  readonly user_id?: string | null;
}

const MESSAGES: readonly PushMessage[] = [
  { title: 'FourAndSquare', body: "Ton aventure t'attend 🎮", url: '/#/' },
  { title: 'FourAndSquare', body: 'Et si tu défiais un ami ? ⚡', url: '/#/lounge' },
  { title: 'Vies rechargées !', body: 'Tu peux rejouer maintenant 🔥', url: '/#/' },
  { title: 'FourAndSquare', body: 'Montre-leur qui est le patron 👑', url: '/#/arena' },
  { title: 'Nouveau défi', body: "Un niveau t'échappe encore ? 💪", url: '/#/' },
];

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

function pickMessage(custom?: Partial<PushMessage>): PushMessage {
  if (custom?.title && custom?.body) {
    return {
      title: custom.title,
      body: custom.body,
      url: custom.url ?? '/#/',
    };
  }
  const index = Math.floor(Math.random() * MESSAGES.length);
  const fallback = MESSAGES[0] ?? {
    title: 'FourAndSquare',
    body: 'Reviens jouer !',
    url: '/#/',
  };
  return MESSAGES[index] ?? fallback;
}

function initVapid(): void {
  const subject = Deno.env.get('VAPID_SUBJECT') ?? 'mailto:contact@fourandsquare.app';
  const publicKey = Deno.env.get('VAPID_PUBLIC_KEY') ?? '';
  const privateKey = Deno.env.get('VAPID_PRIVATE_KEY') ?? '';

  if (!publicKey || !privateKey) {
    throw new Error('VAPID_PUBLIC_KEY and VAPID_PRIVATE_KEY must be set in environment variables');
  }

  webpush.setVapidDetails(subject, publicKey, privateKey);
}

async function sendToSubscription(
  sub: SubscriptionRow,
  payload: PushMessage,
  supabase: ReturnType<typeof createClient>,
): Promise<boolean> {
  const target = {
    endpoint: sub.endpoint,
    keys: { p256dh: sub.p256dh, auth: sub.auth },
  };

  try {
    await webpush.sendNotification(target, JSON.stringify(payload));
    return true;
  } catch (err: unknown) {
    const status = (err as { statusCode?: number })?.statusCode;
    if (status === 404 || status === 410) {
      await supabase.from('push_subscriptions').delete().eq('id', sub.id);
    }
    return false;
  }
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  initVapid();

  const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? '';
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';
  const supabase = createClient(supabaseUrl, serviceKey);

  let customMessage: Partial<PushMessage> | undefined;
  if (req.method === 'POST') {
    try {
      customMessage = await req.json();
    } catch {
      customMessage = undefined;
    }
  }

  const { data, error } = await supabase
    .from('push_subscriptions')
    .select('id, endpoint, p256dh, auth, user_id');

  if (error || !data) {
    return new Response(JSON.stringify({ error: error?.message ?? 'No data' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  const results = await Promise.allSettled(
    data.map((sub: SubscriptionRow) =>
      sendToSubscription(sub, pickMessage(customMessage), supabase),
    ),
  );

  const sent = results.filter((r) => r.status === 'fulfilled' && r.value).length;
  const failed = data.length - sent;

  return new Response(JSON.stringify({ total: data.length, sent, failed }), {
    status: 200,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
});
