import { useState, type ReactNode } from 'react';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import { generateSaveTransferCode } from '../hooks/useSaveTransferActions.js';
import { resolveGenerateErrorKey } from '../model/index.js';
import {
  markDomainMigrationBannerDismissed,
  shouldShowDomainMigrationBanner,
} from '../services/domainMigrationBannerPolicy.js';
import { useSaveTransferStore } from '../store/saveTransferStore.js';
import {
  DomainMigrationActions,
  DomainMigrationFeedback,
  DomainMigrationHeader,
} from './DomainMigrationBannerParts.js';

function useDomainMigrationState() {
  const [visible, setVisible] = useState<boolean>(() => shouldShowDomainMigrationBanner());
  const [code, setCode] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorKey, setErrorKey] = useState<string | null>(null);

  const dismiss = () => {
    markDomainMigrationBannerDismissed();
    setVisible(false);
  };
  const generate = async () => {
    setLoading(true);
    setErrorKey(null);
    const generated = await generateSaveTransferCode('settings', false);
    setLoading(false);
    if (generated) {
      setCode(generated);
      return;
    }
    const reason = useSaveTransferStore.getState().generateError ?? 'network_error';
    const isOnline = typeof navigator === 'undefined' || navigator.onLine !== false;
    setErrorKey(resolveGenerateErrorKey(reason, isOnline));
  };
  const copy = () => {
    if (!code || typeof navigator === 'undefined' || !navigator.clipboard) return;
    void navigator.clipboard.writeText(code).then(() => setCopied(true));
  };

  return { visible, code, copied, loading, errorKey, dismiss, generate, copy };
}

export function DomainMigrationBanner(): ReactNode {
  const state = useDomainMigrationState();
  if (!state.visible) return null;

  return (
    <Box sx={{ pl: 1.5, pr: { xs: 8.5, sm: 2 }, pt: 0.75, maxWidth: 460, mx: 'auto' }}>
      <Card variant="outlined" sx={{ borderRadius: 2.5 }} data-testid="domain-migration-banner">
        <CardContent sx={{ p: 1.25, '&:last-child': { pb: 1.25 } }}>
          <DomainMigrationHeader onDismiss={state.dismiss} />
          <Box sx={{ mt: 0.75, display: 'flex', flexDirection: 'column', gap: 0.75 }}>
            <DomainMigrationActions
              loading={state.loading}
              code={state.code}
              onGenerate={() => void state.generate()}
            />
            <DomainMigrationFeedback
              code={state.code}
              copied={state.copied}
              errorKey={state.errorKey}
              onCopy={state.copy}
            />
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
}
