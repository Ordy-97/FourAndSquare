import type { ReactNode } from 'react';
import ButtonBase from '@mui/material/ButtonBase';
import Typography from '@mui/material/Typography';
import AcUnitIcon from '@mui/icons-material/AcUnit';
import LocalFireDepartmentIcon from '@mui/icons-material/LocalFireDepartment';
import LocalFireDepartmentOutlinedIcon from '@mui/icons-material/LocalFireDepartmentOutlined';
import { useTranslation } from 'react-i18next';
import type { DailyStreakViewModel } from '../services/dailyStreakViewModel.js';

export interface DailyHeaderStreakButtonProps {
  readonly vm: DailyStreakViewModel;
  readonly open: boolean;
  readonly onToggle: () => void;
}

const CAPSULE_BASE_SX = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: { xs: 0.25, sm: 0.4 },
  px: { xs: 0.5, sm: 0.8 },
  py: { xs: 0.2, sm: 0.35 },
  borderRadius: 999,
  border: 1,
  whiteSpace: 'nowrap',
  position: 'relative',
  cursor: 'pointer',
  font: 'inherit',
  flexShrink: 0,
  // Enlarge touch target to >= 44px without expanding the compact visual header capsule.
  '&::after': { content: '""', position: 'absolute', inset: '-10px -4px' },
} as const;

function resolveVisualTone(vm: DailyStreakViewModel, open: boolean) {
  if (vm.solvedToday) {
    return {
      borderColor: 'festive.mango.main',
      bgcolor: 'festive.mango.light',
      iconColor: 'festive.mango.main',
      textColor: 'text.primary',
      outlineColor: open ? 'festive.mango.main' : 'transparent',
    };
  }
  if (vm.savedByFreeze) {
    return {
      borderColor: 'festive.lagoon.main',
      bgcolor: 'festive.lagoon.light',
      iconColor: 'festive.lagoon.main',
      textColor: 'text.primary',
      outlineColor: open ? 'festive.lagoon.main' : 'transparent',
    };
  }
  return {
    borderColor: open ? 'festive.mango.main' : 'divider',
    bgcolor: 'background.paper',
    iconColor: 'text.secondary',
    textColor: 'text.secondary',
    outlineColor: open ? 'festive.mango.main' : 'transparent',
  };
}

function StreakButtonInner({
  vm,
  iconColor,
  textColor,
}: {
  readonly vm: DailyStreakViewModel;
  readonly iconColor: string;
  readonly textColor: string;
}): ReactNode {
  const iconSx = { fontSize: { xs: 14, sm: 16 }, color: iconColor, flexShrink: 0 };
  return (
    <>
      {vm.solvedToday || vm.savedByFreeze ? (
        <LocalFireDepartmentIcon sx={iconSx} />
      ) : (
        <LocalFireDepartmentOutlinedIcon sx={iconSx} />
      )}
      <Typography
        variant="caption"
        data-testid="header-streak-count"
        sx={{
          fontWeight: 800,
          fontSize: { xs: '0.7rem', sm: '0.75rem' },
          fontFamily: 'var(--fas-font-heading)',
          color: textColor,
          lineHeight: 1,
        }}
      >
        {vm.streak}
      </Typography>
      {vm.freezes > 0 && (
        <AcUnitIcon
          data-testid="header-streak-freeze-dot"
          sx={{ fontSize: { xs: 11, sm: 13 }, color: 'festive.lagoon.main', flexShrink: 0 }}
        />
      )}
    </>
  );
}

export function DailyHeaderStreakButton({
  vm,
  open,
  onToggle,
}: DailyHeaderStreakButtonProps): ReactNode {
  const { t } = useTranslation();
  const tone = resolveVisualTone(vm, open);
  return (
    <ButtonBase
      onClick={onToggle}
      aria-expanded={open}
      aria-controls="daily-streak-dropdown-page"
      aria-label={t('daily.streakPage.ariaButton', { count: vm.streak })}
      data-testid="header-streak-button"
      data-flame-state={vm.solvedToday ? 'lit' : 'outline'}
      data-streak={vm.streak}
      data-freezes={vm.freezes}
      sx={{
        ...CAPSULE_BASE_SX,
        borderColor: tone.borderColor,
        bgcolor: tone.bgcolor,
        boxShadow:
          vm.solvedToday || vm.savedByFreeze ? '0 2px 0 var(--mui-palette-divider)' : 'none',
        outline: open ? '2px solid' : 'none',
        outlineColor: tone.outlineColor,
        '&:active': { transform: 'translateY(1px)', boxShadow: 'none' },
      }}
    >
      <StreakButtonInner vm={vm} iconColor={tone.iconColor} textColor={tone.textColor} />
    </ButtonBase>
  );
}
