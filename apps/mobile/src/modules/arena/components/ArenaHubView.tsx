import { useState, type ReactNode } from 'react';
import Alert from '@mui/material/Alert';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Paper from '@mui/material/Paper';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';
import Typography from '@mui/material/Typography';
import EmojiEventsOutlinedIcon from '@mui/icons-material/EmojiEventsOutlined';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import ShieldOutlinedIcon from '@mui/icons-material/ShieldOutlined';
import TvOutlinedIcon from '@mui/icons-material/TvOutlined';
import { useTranslation } from 'react-i18next';
import type {
  ArenaCreateRoomInput,
  ArenaPlayerProfile,
  ArenaRoom,
  ArenaRoomPreview,
} from '../model/index.js';
import { getArenaAvatarDataUri } from '../services/avatarService.js';
import { ArenaCreateRoomForm } from './ArenaCreateRoomForm.js';
import { ArenaJoinRoomForm } from './ArenaJoinRoomForm.js';

export interface ArenaHubViewProps {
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
}

function HubProfileHeader({ profile }: { readonly profile: ArenaPlayerProfile }): ReactNode {
  const { t } = useTranslation();
  return (
    <Paper
      variant="outlined"
      sx={{
        p: 1.5,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 1,
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, minWidth: 0 }}>
        <Avatar src={getArenaAvatarDataUri(profile.avatarSeed)} alt={profile.pseudo} />
        <Box sx={{ minWidth: 0 }}>
          <Typography
            variant="subtitle1"
            component="h1"
            sx={{ fontWeight: 800, lineHeight: 1.2 }}
            noWrap
          >
            {t('arena.title')}
          </Typography>
          <Typography variant="caption" color="text.secondary" noWrap>
            {profile.pseudo}
          </Typography>
        </Box>
      </Box>
      <Chip
        icon={<ShieldOutlinedIcon />}
        label={t('arena.tierStakeValue', { stake: profile.coins })}
        color="primary"
        variant="outlined"
        data-testid="arena-profile-coins"
      />
    </Paper>
  );
}

function ComingSoonSection(): ReactNode {
  const { t } = useTranslation();
  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1, opacity: 0.72 }}>
      <Paper variant="outlined" sx={{ p: 1.5, display: 'flex', alignItems: 'center', gap: 1 }}>
        <EmojiEventsOutlinedIcon color="action" fontSize="small" />
        <Box>
          <Typography variant="caption" sx={{ fontWeight: 700, display: 'block' }}>
            {t('arena.rankedSoon')}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {t('arena.comingSoonTitle')}
          </Typography>
        </Box>
      </Paper>
      <Paper variant="outlined" sx={{ p: 1.5, display: 'flex', alignItems: 'center', gap: 1 }}>
        <TvOutlinedIcon color="action" fontSize="small" />
        <Box>
          <Typography variant="caption" sx={{ fontWeight: 700, display: 'block' }}>
            {t('arena.fasTvSoon')}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {t('arena.comingSoonTitle')}
          </Typography>
        </Box>
      </Paper>
    </Box>
  );
}

function ResumeBanner({
  activeRoom,
  onResume,
}: {
  readonly activeRoom: ArenaRoom | null;
  readonly onResume: (code: string) => void;
}): ReactNode {
  const { t } = useTranslation();
  if (!activeRoom || activeRoom.status !== 'playing') return null;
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
        >
          {t('arena.resumeMatchButton')}
        </Button>
      }
    >
      {t('arena.resumeMatchTitle', { code: activeRoom.code })}
    </Alert>
  );
}

export function ArenaHubView(props: ArenaHubViewProps): ReactNode {
  const { t } = useTranslation();
  const [tab, setTab] = useState<'create' | 'join'>(props.initialJoinCode ? 'join' : 'create');

  return (
    <Box data-testid="arena-hub" sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
      <HubProfileHeader profile={props.profile} />
      {!props.isOnline && <Alert severity="warning">{t('arena.offlineBanner')}</Alert>}
      <ResumeBanner activeRoom={props.activeRoom} onResume={props.onResumeMatch} />
      <Paper variant="outlined" sx={{ overflow: 'hidden' }}>
        <Tabs value={tab} onChange={(_, val: 'create' | 'join') => setTab(val)} variant="fullWidth">
          <Tab
            value="create"
            label={t('arena.tabsCreate')}
            data-testid="arena-tab-create"
            sx={{ minHeight: 48 }}
          />
          <Tab
            value="join"
            label={t('arena.tabsJoin')}
            data-testid="arena-tab-join"
            sx={{ minHeight: 48 }}
          />
        </Tabs>
        <Box sx={{ p: 2 }}>
          {tab === 'create' ? (
            <ArenaCreateRoomForm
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
      </Paper>
      <ComingSoonSection />
    </Box>
  );
}
