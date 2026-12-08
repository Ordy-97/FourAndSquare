import { useState, type ReactNode } from 'react';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import { generateSaveTransferCode } from '../hooks/useSaveTransferActions.js';
import { resolveGenerateErrorKey } from '../model/index.js';
import {
  markPlayStoreBannerDismissed,
  shouldShowPlayStoreBanner,
} from '../services/playStoreMigrationBannerPolicy.js';
import { useSaveTransferStore } from '../store/saveTransferStore.js';
import {
  PlayStoreBannerButtons,
  PlayStoreBannerFeedback,
  PlayStoreBannerHeader,
} from './PlayStoreMigrationBannerParts.js';

function usePlayStoreBannerState() {
  const [visible, setVisible] = useState<boolean>(() => shouldShowPlayStoreBanner());
  const [code, setCode] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorKey, setErrorKey] = useState<string | null>(null);

  const dismiss = () => {
    markPlayStoreBannerDismissed();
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

export function PlayStoreMigrationBanner(): ReactNode {
  const b = usePlayStoreBannerState();
  if (!b.visible) return null;

  return (
    <Box sx={{ pl: 1.5, pr: { xs: 8.5, sm: 2 }, pt: 0.75, maxWidth: 460, mx: 'auto' }}>
      <Card variant="outlined" sx={{ borderRadius: 2.5 }} data-testid="play-store-migration-banner">
        <CardContent sx={{ p: 1.25, '&:last-child': { pb: 1.25 } }}>
          <PlayStoreBannerHeader onDismiss={b.dismiss} />
          <Box sx={{ mt: 0.75, display: 'flex', flexDirection: 'column', gap: 0.75 }}>
            <PlayStoreBannerButtons loading={b.loading} onGenerate={() => void b.generate()} />
            <PlayStoreBannerFeedback
              code={b.code}
              copied={b.copied}
              errorKey={b.errorKey}
              onCopy={b.copy}
            />
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
}
