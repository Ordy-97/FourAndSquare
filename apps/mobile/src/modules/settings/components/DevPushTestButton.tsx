import type { ReactNode } from 'react';
import { useState } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import Typography from '@mui/material/Typography';
import SendIcon from '@mui/icons-material/Send';
import { sendTestNotification } from '../services/testPushNotification.js';

const boxSx = {
  mt: 1,
  pt: 1,
  borderTop: '1px solid',
  borderColor: 'divider',
} as const;

function useTestPush() {
  const [testing, setTesting] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const handleTest = async () => {
    setTesting(true);
    setFeedback(null);
    try {
      const res = await sendTestNotification();
      setFeedback(res.message);
    } catch {
      setFeedback('Erreur lors du test de notification.');
    } finally {
      setTesting(false);
    }
  };

  return { testing, feedback, handleTest };
}

export function DevPushTestButton(): ReactNode {
  const { testing, feedback, handleTest } = useTestPush();

  if (!import.meta.env.DEV) {
    return null;
  }
  return (
    <Box sx={boxSx} data-testid="push-test-container">
      <Button
        variant="outlined"
        color="primary"
        size="small"
        startIcon={testing ? <CircularProgress size={16} color="inherit" /> : <SendIcon />}
        onClick={() => void handleTest()}
        disabled={testing}
        data-testid="dev-test-push-btn"
      >
        Tester la notification
      </Button>
      {feedback && (
        <Typography
          variant="caption"
          color="primary"
          sx={{ display: 'block', mt: 0.75, fontWeight: 600 }}
          data-testid="dev-push-feedback"
        >
          {feedback}
        </Typography>
      )}
    </Box>
  );
}

export { DevPushTestButton as PushTestButton };
