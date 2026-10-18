import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import FormControlLabel from '@mui/material/FormControlLabel';
import Switch from '@mui/material/Switch';
import Typography from '@mui/material/Typography';
import { useTranslation } from 'react-i18next';

export interface PlaygroundSwitchesProps {
  readonly showAids: boolean;
  readonly isChrono: boolean;
  readonly isFat: boolean;
  readonly soundEnabled: boolean;
  readonly hapticsEnabled: boolean;
  readonly onToggleAids: (show: boolean) => void;
  readonly onToggleChrono: (chrono: boolean) => void;
  readonly onToggleFat: (fat: boolean) => void;
  readonly onToggleSound: () => void;
  readonly onToggleHaptics: () => void;
}

function SwitchItem({
  label,
  checked,
  onChange,
}: {
  readonly label: string;
  readonly checked: boolean;
  readonly onChange: () => void;
}): ReactNode {
  return (
    <FormControlLabel
      control={<Switch size="small" checked={checked} onChange={onChange} />}
      label={
        <Typography variant="caption" sx={{ fontSize: '0.7rem', fontWeight: 600 }}>
          {label}
        </Typography>
      }
      sx={{ m: 0 }}
    />
  );
}

export function PlaygroundSwitches(props: PlaygroundSwitchesProps): ReactNode {
  const { t } = useTranslation();
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap', mb: 1 }}>
      <SwitchItem
        label={t('board.showAids')}
        checked={props.showAids}
        onChange={() => props.onToggleAids(!props.showAids)}
      />
      <SwitchItem
        label={t('board.chrono')}
        checked={props.isChrono}
        onChange={() => props.onToggleChrono(!props.isChrono)}
      />
      <SwitchItem
        label={t('board.fatMode')}
        checked={props.isFat}
        onChange={() => props.onToggleFat(!props.isFat)}
      />
      <SwitchItem
        label={t('board.sound')}
        checked={props.soundEnabled}
        onChange={props.onToggleSound}
      />
      <SwitchItem
        label={t('board.vibration')}
        checked={props.hapticsEnabled}
        onChange={props.onToggleHaptics}
      />
    </Box>
  );
}
