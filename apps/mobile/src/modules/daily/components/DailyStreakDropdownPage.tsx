import { useEffect, type ReactNode } from 'react';
import Backdrop from '@mui/material/Backdrop';
import Box from '@mui/material/Box';
import Collapse from '@mui/material/Collapse';
import Container from '@mui/material/Container';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import type { DailyStreakViewModel } from '../services/dailyStreakViewModel.js';
import styles from './DailyStreakDropdown.module.scss';
import { StreakPanelFooter } from './DailyStreakFooter.js';
import { StreakFreezesCard } from './DailyStreakFreezesCard.js';
import { StreakHeroSection } from './DailyStreakHeroFooter.js';
import { StreakMilestonesRow } from './DailyStreakMilestonesCard.js';
import { StreakWeekStrip } from './DailyStreakWeekAndFreezes.js';

export interface DailyStreakDropdownPageProps {
  readonly open: boolean;
  readonly onClose: () => void;
  readonly pathname: string;
  readonly unlocked: boolean;
  readonly countdown: string;
  readonly vm: DailyStreakViewModel;
}

function useEscapeToClose(open: boolean, onClose: () => void): void {
  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);
}

const DROPDOWN_HOST_SX = {
  position: 'absolute' as const,
  top: '100%',
  left: 0,
  right: 0,
  zIndex: 2,
  pointerEvents: 'none' as const,
};

function DropdownBody(
  props: DailyStreakDropdownPageProps & { readonly onAction: () => void },
): ReactNode {
  const { t } = useTranslation();
  return (
    <Box
      id="daily-streak-dropdown-page"
      role="region"
      aria-label={t('daily.streakPage.ariaPanel')}
      data-testid="daily-streak-dropdown-page"
      className={styles.sheetPaper}
      sx={{ display: 'flex', flexDirection: 'column' }}
    >
      <StreakHeroSection vm={props.vm} unlocked={props.unlocked} />
      <Box sx={{ p: 2, display: 'flex', flexDirection: 'column', gap: 1.25 }}>
        <StreakWeekStrip weekDays={props.vm.weekDays} />
        <StreakFreezesCard vm={props.vm} />
        <StreakMilestonesRow vm={props.vm} />
        <StreakPanelFooter
          unlocked={props.unlocked}
          solvedToday={props.vm.solvedToday}
          countdown={props.countdown}
          onAction={props.onAction}
          onClose={props.onClose}
        />
      </Box>
    </Box>
  );
}

export function DailyStreakDropdownPage(props: DailyStreakDropdownPageProps): ReactNode {
  const navigate = useNavigate();
  const { open, onClose, pathname, unlocked } = props;
  useEscapeToClose(open, onClose);

  const handleAction = () => {
    onClose();
    const target = unlocked ? '/daily' : '/';
    if (pathname !== target) void navigate(target);
  };

  return (
    <>
      <Backdrop
        open={open}
        onClick={onClose}
        unmountOnExit
        sx={{ zIndex: 1 }}
        data-testid="streak-page-backdrop"
      />
      <Box sx={DROPDOWN_HOST_SX}>
        <Container
          maxWidth="xs"
          disableGutters
          sx={{ maxWidth: { xs: '100%', sm: 440 }, pointerEvents: 'auto' }}
        >
          <Collapse in={open} timeout={260} unmountOnExit>
            <DropdownBody {...props} onAction={handleAction} />
          </Collapse>
        </Container>
      </Box>
    </>
  );
}
