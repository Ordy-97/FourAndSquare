import { useState, type ReactNode } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import SwipeableDrawer from '@mui/material/SwipeableDrawer';
import Typography from '@mui/material/Typography';
import { useTranslation } from 'react-i18next';
import { confirmKeepLocalSave, confirmUseBrowserSave } from '../hooks/useSaveTransferActions.js';
import type { SaveSummary } from '../model/index.js';
import { useSaveTransferStore } from '../store/saveTransferStore.js';

const DRAWER_PAPER_SX = {
  maxWidth: { xs: '100%', sm: 440 },
  mx: 'auto',
  borderTopLeftRadius: 20,
  borderTopRightRadius: 20,
  p: 2.5,
} as const;

function SummaryOptionCard({
  label,
  summary,
  highlight,
  testId,
}: {
  readonly label: string;
  readonly summary: SaveSummary;
  readonly highlight?: boolean;
  readonly testId: string;
}): ReactNode {
  const { t } = useTranslation();
  return (
    <Card
      variant="outlined"
      data-testid={testId}
      sx={{ borderRadius: 2, borderColor: highlight ? 'primary.main' : 'divider', mb: 1.25 }}
    >
      <CardContent sx={{ p: 1.5, '&:last-child': { pb: 1.5 } }}>
        <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700 }}>
          {label}
        </Typography>
        <Typography variant="body2" sx={{ fontWeight: 700, mt: 0.25 }}>
          {t('saveTransfer.mergeSheet.summary', {
            level: summary.levelReached,
            stars: summary.totalStars,
            coins: summary.coins,
          })}
        </Typography>
      </CardContent>
    </Card>
  );
}

function MergeActions({
  busy,
  onUseBrowser,
  onKeepLocal,
}: {
  readonly busy: boolean;
  readonly onUseBrowser: () => void;
  readonly onKeepLocal: () => void;
}): ReactNode {
  const { t } = useTranslation();
  return (
    <>
      <Button
        variant="contained"
        color="primary"
        fullWidth
        disabled={busy}
        onClick={onUseBrowser}
        data-testid="save-merge-use-browser-btn"
        sx={{ borderRadius: '50px', minHeight: 48, fontWeight: 700, mt: 0.5 }}
      >
        {t('saveTransfer.mergeSheet.useBrowser')}
      </Button>
      <Button
        variant="outlined"
        color="primary"
        fullWidth
        disabled={busy}
        onClick={onKeepLocal}
        data-testid="save-merge-keep-local-btn"
        sx={{ borderRadius: '50px', minHeight: 44, fontWeight: 700, mt: 1 }}
      >
        {t('saveTransfer.mergeSheet.keepLocal')}
      </Button>
    </>
  );
}

export function SaveMergeChoiceSheet(): ReactNode {
  const { t } = useTranslation();
  const pendingMerge = useSaveTransferStore((s) => s.pendingMerge);
  const [busy, setBusy] = useState(false);
  if (!pendingMerge) return null;

  const runAction = async (fn: () => Promise<void>) => {
    setBusy(true);
    await fn();
    setBusy(false);
  };

  return (
    <SwipeableDrawer
      anchor="bottom"
      open={Boolean(pendingMerge)}
      onOpen={() => {}}
      onClose={() => void runAction(confirmKeepLocalSave)}
      disableSwipeToOpen
      PaperProps={{ sx: DRAWER_PAPER_SX }}
      data-testid="save-merge-choice-sheet"
    >
      <Box
        sx={{ width: 40, height: 4, bgcolor: 'divider', borderRadius: 2, mx: 'auto', mb: 1.5 }}
      />
      <Typography variant="h6" sx={{ fontWeight: 800 }}>
        {t('saveTransfer.mergeSheet.title')}
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
        {t('saveTransfer.mergeSheet.subtitle')}
      </Typography>
      <SummaryOptionCard
        label={t('saveTransfer.mergeSheet.localLabel')}
        summary={pendingMerge.localSummary}
        testId="save-merge-local-summary"
      />
      <SummaryOptionCard
        label={t('saveTransfer.mergeSheet.browserLabel')}
        summary={pendingMerge.browserSummary}
        highlight
        testId="save-merge-browser-summary"
      />
      <MergeActions
        busy={busy}
        onUseBrowser={() => void runAction(confirmUseBrowserSave)}
        onKeepLocal={() => void runAction(confirmKeepLocalSave)}
      />
    </SwipeableDrawer>
  );
}
