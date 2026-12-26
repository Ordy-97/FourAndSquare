import { META_REQUIRED_TCF_PURPOSES } from '../config/adsConfig.js';
import type { MetaConsentDecision, TcfConsentSnapshot } from '../model/index.js';

export function hasTcfPurposeConsent(purposeConsents: string, purposeId: number): boolean {
  if (!Number.isInteger(purposeId) || purposeId <= 0) return false;
  return purposeConsents.charAt(purposeId - 1) === '1';
}

export function evaluateMetaConsent(
  tcf: TcfConsentSnapshot,
  optedOut = false,
): MetaConsentDecision {
  if (optedOut) return { allowed: false, reason: 'opted_out' };
  if (tcf.gdprApplies === 0) return { allowed: true, reason: 'gdpr_not_applicable' };
  if (tcf.gdprApplies === 1) {
    const allGranted = META_REQUIRED_TCF_PURPOSES.every((id) =>
      hasTcfPurposeConsent(tcf.purposeConsents, id),
    );
    return allGranted
      ? { allowed: true, reason: 'tcf_purposes_granted' }
      : { allowed: false, reason: 'tcf_purposes_missing' };
  }
  return { allowed: false, reason: 'tcf_unknown' };
}
