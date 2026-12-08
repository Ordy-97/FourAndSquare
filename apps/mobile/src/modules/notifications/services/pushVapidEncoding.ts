export function sanitizeVapidKey(raw: string): string {
  return raw
    .trim()
    .replace(/^['"]|['"]$/g, '')
    .replace(/\s+/g, '');
}

export function hasMatchingApplicationServerKey(
  sub: PushSubscription,
  expectedKey: Uint8Array,
): boolean {
  const rawKey = sub.options?.applicationServerKey;
  if (!rawKey) return true;
  const actual = new Uint8Array(rawKey);
  if (actual.byteLength !== expectedKey.byteLength) return false;
  for (let i = 0; i < actual.byteLength; i += 1) {
    if (actual[i] !== expectedKey[i]) return false;
  }
  return true;
}

export function arrayBufferToBase64(buffer: ArrayBuffer | null): string {
  if (!buffer) return '';
  const bytes = new Uint8Array(buffer);
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i++) {
    const byte = bytes[i];
    if (byte !== undefined) binary += String.fromCharCode(byte);
  }
  return typeof window !== 'undefined' ? window.btoa(binary) : '';
}

export function urlBase64ToUint8Array(base64String: string): Uint8Array {
  const cleaned = sanitizeVapidKey(base64String);
  const padding = '='.repeat((4 - (cleaned.length % 4)) % 4);
  const base64 = (cleaned + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawData = typeof window !== 'undefined' ? window.atob(base64) : '';
  const output = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; ++i) output[i] = rawData.charCodeAt(i);
  return output;
}
