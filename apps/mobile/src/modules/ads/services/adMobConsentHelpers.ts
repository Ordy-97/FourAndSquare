import type { AdmobConsentInfo, AdMobPlugin } from '@capacitor-community/admob';
import type { ConsentState, ConsentStatus } from '../model/index.js';

export const UNKNOWN_CONSENT: ConsentState = Object.freeze({
  status: 'unknown',
  canRequestAds: false,
  privacyOptionsRequired: false,
  formShown: false,
});

function mapConsentStatus(status: string): ConsentStatus {
  if (status === 'NOT_REQUIRED') return 'not_required';
  if (status === 'OBTAINED') return 'obtained';
  if (status === 'REQUIRED') return 'required';
  return 'unknown';
}

function toConsentState(info: AdmobConsentInfo, formShown: boolean): ConsentState {
  return {
    status: mapConsentStatus(info.status),
    canRequestAds: Boolean(info.canRequestAds),
    privacyOptionsRequired: info.privacyOptionsRequirementStatus === 'REQUIRED',
    formShown,
  };
}

function buildConsentOptions(testingDevices: readonly string[]) {
  if (testingDevices.length === 0) return undefined;
  return { testDeviceIdentifiers: [...testingDevices] };
}

export async function runUmpConsentFlow(
  admob: Pick<AdMobPlugin, 'requestConsentInfo' | 'showConsentForm'>,
  testingDevices: readonly string[],
): Promise<ConsentState> {
  try {
    const info = await admob.requestConsentInfo(buildConsentOptions(testingDevices));
    const shouldShowForm = Boolean(info.isConsentFormAvailable && info.status === 'REQUIRED');
    if (!shouldShowForm) return toConsentState(info, false);
    const updated = await admob.showConsentForm();
    return toConsentState(updated, true);
  } catch {
    return UNKNOWN_CONSENT;
  }
}

export async function runPrivacyOptionsFlow(
  admob: Pick<AdMobPlugin, 'showPrivacyOptionsForm' | 'requestConsentInfo'>,
  testingDevices: readonly string[],
): Promise<ConsentState | null> {
  try {
    await admob.showPrivacyOptionsForm();
    const info = await admob.requestConsentInfo(buildConsentOptions(testingDevices));
    return toConsentState(info, true);
  } catch {
    return null;
  }
}
