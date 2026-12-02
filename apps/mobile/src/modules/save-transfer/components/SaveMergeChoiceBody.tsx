import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Typography from '@mui/material/Typography';
import { useTranslation } from 'react-i18next';
import type { SaveSummary } from '../model/index.js';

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
      sx={{ borderRadius: 2, borderColor: highlight ? 'primary.main' : 'divider', mb: 0.75 }}
    >
      <CardContent sx={{ p: 1.25, '&:last-child': { pb: 1.25 } }}>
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

function MergeHeader(): ReactNode {
  const { t } = useTranslation();
  return (
    <>
      <Box sx={{ width: 40, height: 4, bgcolor: 'divider', borderRadius: 2, mx: 'auto', mb: 1 }} />
      <Typography variant="h6" sx={{ fontWeight: 800 }}>
        {t('saveTransfer.mergeSheet.title')}
      </Typography>
      <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 1 }}>
        {t('saveTransfer.mergeSheet.subtitle')}
      </Typography>
    </>
  );
}

interface SaveMergeChoiceBodyProps {
  readonly localSummary: SaveSummary;
  readonly browserSummary: SaveSummary;
  readonly busy: boolean;
  readonly onUseBrowser: () => void;
  readonly onKeepLocal: () => void;
}

export function SaveMergeChoiceBody(props: SaveMergeChoiceBodyProps): ReactNode {
  const { t } = useTranslation();
  return (
    <>
      <MergeHeader />
      <SummaryOptionCard
        label={t('saveTransfer.mergeSheet.localLabel')}
        summary={props.localSummary}
        testId="save-merge-local-summary"
      />
      <SummaryOptionCard
        label={t('saveTransfer.mergeSheet.browserLabel')}
        summary={props.browserSummary}
        highlight
        testId="save-merge-browser-summary"
      />
      <MergeActions
        busy={props.busy}
        onUseBrowser={props.onUseBrowser}
        onKeepLocal={props.onKeepLocal}
      />
    </>
  );
}
