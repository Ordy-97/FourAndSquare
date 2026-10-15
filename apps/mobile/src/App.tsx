import type { ReactNode } from 'react';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import { useTranslation } from 'react-i18next';
import { BoardView } from './modules/game/index.js';

export function App(): ReactNode {
  const { t } = useTranslation();

  return (
    <Container maxWidth="sm">
      <Box sx={{ py: 4, display: 'flex', flexDirection: 'column', gap: 3 }}>
        <Typography variant="h1" component="h1" align="center" color="primary">
          {t('app.title')}
        </Typography>
        <Typography variant="body1" align="center" color="textSecondary">
          {t('app.tagline')}
        </Typography>
        <BoardView />
      </Box>
    </Container>
  );
}
