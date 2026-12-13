import { APP_BASE_URL } from '../../../shared/config/index.js';
import { getExistingDeviceId } from '../../../shared/device/index.js';
import { isNativePlatform } from '../../../shared/platform/index.js';
import { loadArenaSession } from '../../arena/index.js';

export interface DeleteDataIdentity {
  readonly deviceId: string | null;
  readonly playerId: string | null;
  readonly pseudo: string | null;
}

export interface DeleteDataMailtoParams {
  readonly email: string;
  readonly subject: string;
  readonly body: string;
}

export function resolvePrivacyPolicyHref(language?: string): string {
  const file = language?.toLowerCase().startsWith('en') ? 'privacy-en.html' : 'privacy.html';
  return isNativePlatform() ? `${APP_BASE_URL}/${file}` : `/${file}`;
}

export function buildDeleteDataMailto(params: DeleteDataMailtoParams): string {
  const subject = encodeURIComponent(params.subject);
  const body = encodeURIComponent(params.body);
  return `mailto:${params.email}?subject=${subject}&body=${body}`;
}

export function getSyncDeleteDataIdentity(): DeleteDataIdentity {
  return {
    deviceId: getExistingDeviceId(),
    playerId: null,
    pseudo: null,
  };
}

export async function loadDeleteDataIdentity(): Promise<DeleteDataIdentity> {
  const deviceId = getExistingDeviceId();
  try {
    const arena = await loadArenaSession();
    const trimmedPseudo = arena.pseudo.trim();
    return {
      deviceId,
      playerId: arena.playerId,
      pseudo: trimmedPseudo.length > 0 ? trimmedPseudo : null,
    };
  } catch {
    return { deviceId, playerId: null, pseudo: null };
  }
}
