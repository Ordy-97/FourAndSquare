import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import { useTranslation } from 'react-i18next';
import type { SalonConfig, SalonMatchType } from '../model/index.js';
import { SalonDrawerFieldsAi } from './SalonDrawerFieldsAi.js';
import { SalonDrawerFieldsLocal } from './SalonDrawerFieldsLocal.js';
import { SalonPlayerNameFields } from './SalonPlayerNameFields.js';

export interface SalonConfigFormProps {
  readonly config: SalonConfig;
  readonly onChange: (updater: (prev: SalonConfig) => SalonConfig) => void;
}

function SalonMatchTypeButtons({
  matchType,
  onSelect,
}: {
  readonly matchType: SalonMatchType;
  readonly onSelect: (val: SalonMatchType) => void;
}): ReactNode {
  const { t } = useTranslation();
  return (
    <Box sx={{ mb: 2 }}>
      <ToggleButtonGroup
        exclusive
        size="medium"
        fullWidth
        value={matchType}
        onChange={(_, val: SalonMatchType | null) => {
          if (val) onSelect(val);
        }}
      >
        <ToggleButton value="local" data-testid="salon-type-local" sx={{ py: 1, fontWeight: 700 }}>
          {t('lounge.localDuel')}
        </ToggleButton>
        <ToggleButton value="ai" data-testid="salon-type-ai" sx={{ py: 1, fontWeight: 700 }}>
          {t('lounge.soloAi')}
        </ToggleButton>
      </ToggleButtonGroup>
    </Box>
  );
}

export function SalonConfigForm({ config, onChange }: SalonConfigFormProps): ReactNode {
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column' }}>
      <SalonMatchTypeButtons
        matchType={config.matchType}
        onSelect={(val) => onChange((prev) => ({ ...prev, matchType: val }))}
      />
      <SalonPlayerNameFields
        matchType={config.matchType}
        player1Name={config.player1Name ?? ''}
        player2Name={config.player2Name ?? ''}
        onChangePlayer1Name={(name) => onChange((prev) => ({ ...prev, player1Name: name }))}
        onChangePlayer2Name={(name) => onChange((prev) => ({ ...prev, player2Name: name }))}
      />
      {config.matchType === 'local' ? (
        <SalonDrawerFieldsLocal draft={config} onChange={onChange} />
      ) : (
        <SalonDrawerFieldsAi draft={config} onChange={onChange} />
      )}
    </Box>
  );
}
