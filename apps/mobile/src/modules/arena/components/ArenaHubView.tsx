import { useState, type ReactNode } from 'react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import { useTranslation } from 'react-i18next';
import type {
  ArenaCreateRoomInput,
  ArenaPlayerProfile,
  ArenaRoom,
  ArenaRoomPreview,
} from '../model/index.js';
import { tactileCtaSx } from './arenaButtonSx.js';
import { ArenaCreateRoomForm } from './ArenaCreateRoomForm.js';
import { ArenaEditProfileOverlays } from './ArenaEditProfileOverlays.js';
import { ComingSoonSection, HubHeroPassport, ModeSegmentedSwitch } from './ArenaHubHeader.js';
import { ArenaJoinRoomForm } from './ArenaJoinRoomForm.js';
import type { OnlineMode } from './OnlineModeTabs.js';
import styles from './ArenaStyles.module.scss';

export interface ArenaHubViewProps {
  readonly mode?: OnlineMode;
  readonly isArenaUnlocked?: boolean;
  readonly profile: ArenaPlayerProfile;
  readonly activeRoom: ArenaRoom | null;
  readonly initialJoinCode?: string;
  readonly busy: boolean;
  readonly isOnline: boolean;
  readonly preview: ArenaRoomPreview | null;
  readonly errorCode: string | null;
  readonly onCreateRoom: (input: ArenaCreateRoomInput) => Promise<void>;
  readonly onLookupRoom: (code: string) => Promise<ArenaRoomPreview | null>;
  readonly onJoinRoom: (code: string) => Promise<void>;
  readonly onClearPreview: () => void;
  readonly onResumeMatch: (code: string) => void;
  readonly onUpdateProfile?: (pseudo: string, avatarSeed: string) => Promise<void>;
}

function ResumeBanner({
  activeRoom,
  onResume,
}: {
  readonly activeRoom: ArenaRoom | null;
  readonly onResume: (code: string) => void;
}): ReactNode {
  const { t } = useTranslation();
  if (!activeRoom || (activeRoom.status !== 'playing' && activeRoom.status !== 'ready')) {
    return null;
  }
  return (
    <Alert
      severity="info"
      action={
        <Button
          size="small"
          variant="contained"
          startIcon={<PlayArrowIcon />}
          data-testid="arena-resume-match-btn"
          onClick={() => onResume(activeRoom.code)}
          sx={tactileCtaSx('primary', 36)}
        >
          {t('arena.resumeMatchButton')}
        </Button>
      }
    >
      {t('arena.resumeMatchTitle', { code: activeRoom.code })}
    </Alert>
  );
}

function HubTabCard({
  props,
  mode,
  tab,
}: {
  readonly props: ArenaHubViewProps;
  readonly mode: OnlineMode;
  readonly tab: 'create' | 'join';
}): ReactNode {
  return (
    <Box className={styles.gameCard} sx={{ p: 2 }}>
      {tab === 'create' ? (
        <ArenaCreateRoomForm
          mode={mode}
          coins={props.profile.coins}
          xp={props.profile.xp}
          busy={props.busy}
          isOnline={props.isOnline}
          errorCode={props.errorCode}
          onCreate={props.onCreateRoom}
        />
      ) : (
        <ArenaJoinRoomForm
          initialCode={props.initialJoinCode}
          coins={props.profile.coins}
          xp={props.profile.xp}
          isArenaUnlocked={props.isArenaUnlocked}
          busy={props.busy}
          isOnline={props.isOnline}
          preview={props.preview}
          errorCode={props.errorCode}
          onLookup={props.onLookupRoom}
          onJoin={props.onJoinRoom}
          onClearPreview={props.onClearPreview}
        />
      )}
    </Box>
  );
}

export function ArenaHubView(props: ArenaHubViewProps): ReactNode {
  const { t } = useTranslation();
  const mode = props.mode ?? 'arena';
  const [tab, setTab] = useState<'create' | 'join'>(props.initialJoinCode ? 'join' : 'create');
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [showSavedToast, setShowSavedToast] = useState(false);

  return (
    <Box data-testid="arena-hub" sx={{ display: 'flex', flexDirection: 'column', gap: 1.75 }}>
      <HubHeroPassport
        profile={props.profile}
        mode={mode}
        onEditProfile={props.onUpdateProfile ? () => setIsEditOpen(true) : undefined}
      />
      {!props.isOnline && <Alert severity="warning">{t('arena.offlineBanner')}</Alert>}
      <ResumeBanner activeRoom={props.activeRoom} onResume={props.onResumeMatch} />
      <ModeSegmentedSwitch tab={tab} onChange={setTab} />
      <HubTabCard props={props} mode={mode} tab={tab} />
      {mode === 'arena' && <ComingSoonSection />}
      <ArenaEditProfileOverlays
        profile={props.profile}
        isOnline={props.isOnline}
        isEditOpen={isEditOpen}
        showToast={showSavedToast}
        onCloseEdit={() => setIsEditOpen(false)}
        onCloseToast={() => setShowSavedToast(false)}
        onSaved={() => setShowSavedToast(true)}
        onUpdateProfile={props.onUpdateProfile}
      />
    </Box>
  );
}
