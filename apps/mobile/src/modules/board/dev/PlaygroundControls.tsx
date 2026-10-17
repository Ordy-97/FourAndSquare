import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import FormControlLabel from '@mui/material/FormControlLabel';
import IconButton from '@mui/material/IconButton';
import Switch from '@mui/material/Switch';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import Typography from '@mui/material/Typography';
import RestartAltIcon from '@mui/icons-material/RestartAlt';
import { useTranslation } from 'react-i18next';

export interface PlaygroundControlsProps {
  readonly size: number;
  readonly showAids: boolean;
  readonly onSizeChange: (newSize: number) => void;
  readonly onToggleAids: (show: boolean) => void;
  readonly onReset: () => void;
}

const SIZES = [4, 5, 6, 7, 8, 9] as const;

function SizeSelector({
  size,
  onSizeChange,
}: {
  readonly size: number;
  readonly onSizeChange: (s: number) => void;
}): ReactNode {
  return (
    <ToggleButtonGroup
      size="small"
      exclusive
      value={size}
      onChange={(_, next: number | null) => {
        if (next) onSizeChange(next);
      }}
      sx={{
        '& .MuiToggleButton-root': {
          px: 0.8,
          py: 0.25,
          fontSize: '0.75rem',
          minWidth: 32,
          fontWeight: 600,
        },
      }}
    >
      {SIZES.map((s) => (
        <ToggleButton key={s} value={s} aria-label={`${s}x${s}`}>
          {s}x{s}
        </ToggleButton>
      ))}
    </ToggleButtonGroup>
  );
}

export function PlaygroundControls(props: PlaygroundControlsProps): ReactNode {
  const { size, showAids, onSizeChange, onToggleAids, onReset } = props;
  const { t } = useTranslation();

  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 0.5,
        mb: 1,
      }}
    >
      <SizeSelector size={size} onSizeChange={onSizeChange} />
      <FormControlLabel
        control={
          <Switch
            size="small"
            checked={showAids}
            onChange={(e) => onToggleAids(e.target.checked)}
          />
        }
        label={
          <Typography variant="caption" sx={{ fontWeight: 600 }}>
            {t('board.showAids')}
          </Typography>
        }
        sx={{ m: 0 }}
      />
      <IconButton size="small" color="inherit" onClick={onReset} aria-label={t('board.reset')}>
        <RestartAltIcon fontSize="small" />
      </IconButton>
    </Box>
  );
}
