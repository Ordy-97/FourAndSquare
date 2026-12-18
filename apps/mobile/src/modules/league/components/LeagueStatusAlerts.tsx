import type { ReactNode } from 'react';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import { useTranslation } from 'react-i18next';

export function LeagueStatusAlerts(p: {
  readonly offline: boolean;
  readonly showLoadError: boolean;
  readonly onRetry: () => void;
}): ReactNode {
  const { t } = useTranslation();
  return (
    <>
      {p.offline && <Alert severity="info">{t('league.offlineHint')}</Alert>}
      {p.showLoadError && (
        <Alert
          severity="warning"
          action={
            <Button size="small" onClick={p.onRetry}>
              {t('league.retry')}
            </Button>
          }
        >
          {t('league.loadError')}
        </Alert>
      )}
    </>
  );
}
