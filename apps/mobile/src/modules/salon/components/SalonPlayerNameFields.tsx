import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import TextField from '@mui/material/TextField';
import { useTranslation } from 'react-i18next';
import { MAX_PLAYER_NAME_LENGTH, type SalonMatchType } from '../model/index.js';

export interface SalonPlayerNameFieldsProps {
  readonly matchType: SalonMatchType;
  readonly player1Name: string;
  readonly player2Name: string;
  readonly onChangePlayer1Name: (name: string) => void;
  readonly onChangePlayer2Name: (name: string) => void;
}

export function SalonPlayerNameFields({
  matchType,
  player1Name,
  player2Name,
  onChangePlayer1Name,
  onChangePlayer2Name,
}: SalonPlayerNameFieldsProps): ReactNode {
  const { t } = useTranslation();
  const isLocal = matchType === 'local';

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5, mb: 2 }}>
      <TextField
        fullWidth
        size="small"
        label={isLocal ? t('lounge.player1Name') : t('lounge.playerAiName')}
        placeholder="Joueur 1"
        value={player1Name}
        onChange={(e) => onChangePlayer1Name(e.target.value)}
        inputProps={{ maxLength: MAX_PLAYER_NAME_LENGTH, 'data-testid': 'salon-input-p1' }}
      />
      {isLocal && (
        <TextField
          fullWidth
          size="small"
          label={t('lounge.player2Name')}
          placeholder="Joueur 2"
          value={player2Name}
          onChange={(e) => onChangePlayer2Name(e.target.value)}
          inputProps={{ maxLength: MAX_PLAYER_NAME_LENGTH, 'data-testid': 'salon-input-p2' }}
        />
      )}
    </Box>
  );
}
