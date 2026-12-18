import { useEffect, useState, type ReactNode } from 'react';
import { useNavigate } from 'react-router';
import { useTranslation } from 'react-i18next';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { trackAccountEvent } from '../services/accountBootstrap.js';
import { useAccountStore } from '../store/accountStore.js';

function useAuthCallbackRedirect(): boolean {
  const navigate = useNavigate();
  const bootstrap = useAccountStore((s) => s.bootstrap);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    void bootstrap().then(() => {
      if (!active) return;
      if (useAccountStore.getState().status === 'linked') {
        trackAccountEvent('account_linked', { trigger: 'oauth_callback' });
        void navigate('/', { replace: true });
      } else {
        trackAccountEvent('account_link_failed', { reason: 'callback_unlinked' });
        setFailed(true);
      }
    });
    return () => {
      active = false;
    };
  }, [bootstrap, navigate]);

  return failed;
}

export function AuthCallbackScreen(): ReactNode {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const failed = useAuthCallbackRedirect();

  return (
    <Box
      sx={{
        display: 'flex',
        minHeight: '100dvh',
        alignItems: 'center',
        justifyContent: 'center',
        p: 3,
      }}
      data-testid="auth-callback-screen"
    >
      <Stack spacing={2} alignItems="center" textAlign="center">
        {!failed ? (
          <>
            <CircularProgress />
            <Typography variant="body1">{t('account.feedback.callbackLoading')}</Typography>
          </>
        ) : (
          <>
            <Typography variant="body1" color="error">
              {t('account.feedback.callbackError')}
            </Typography>
            <Button variant="contained" onClick={() => void navigate('/', { replace: true })}>
              {t('account.feedback.backHome')}
            </Button>
          </>
        )}
      </Stack>
    </Box>
  );
}
