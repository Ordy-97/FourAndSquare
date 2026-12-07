import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';
import type { ArenaPlayerProfile } from '../model/index.js';
import type { useArenaLobby } from '../hooks/useArenaLobby.js';
import type { useArenaProfile } from '../hooks/useArenaProfile.js';
import { ArenaHubView } from './ArenaHubView.js';
import { ArenaProfileGate } from './ArenaProfileGate.js';
import { ArenaWaitingLobby } from './ArenaWaitingLobby.js';
import { InviteRoomUnavailableCard } from './InviteRoomUnavailableCard.js';
import type { OnlineMode } from './OnlineModeTabs.js';

export interface ArenaScreenContentProps {
  readonly mode: OnlineMode;
  readonly isArenaUnlocked: boolean;
  readonly isOnline: boolean;
  readonly isInviteFlow?: boolean;
  readonly inviteError?: string | null;
  readonly invitePending?: boolean;
  readonly initialJoinCode?: string;
  readonly profileState: ReturnType<typeof useArenaProfile>;
  readonly lobby: ReturnType<typeof useArenaLobby>;
  readonly onResume: (code: string) => void;
  readonly onPlayAdventure: () => void;
}

function HubBody(p: ArenaScreenContentProps & { readonly profile: ArenaPlayerProfile }): ReactNode {
  const { lobby, profileState, isOnline, initialJoinCode, onResume, profile } = p;
  return (
    <ArenaHubView
      mode={p.mode}
      isArenaUnlocked={p.isArenaUnlocked}
      profile={profile}
      activeRoom={profileState.activeRoom}
      initialJoinCode={initialJoinCode}
      busy={lobby.busy}
      isOnline={isOnline}
      preview={lobby.preview}
      errorCode={lobby.errorCode}
      onCreateRoom={async (input) => {
        await lobby.createRoom(input);
      }}
      onLookupRoom={lobby.lookupRoom}
      onJoinRoom={async (code) => {
        await lobby.joinRoom(code);
      }}
      onClearPreview={lobby.clearPreview}
      onResumeMatch={onResume}
      onUpdateProfile={async (pseudo, avatarSeed) => {
        await profileState.updateProfile(pseudo, avatarSeed);
      }}
    />
  );
}

function isInviteTransitioning(p: ArenaScreenContentProps): boolean {
  if (p.profileState.isLoading || p.invitePending) return true;
  return Boolean(
    p.isInviteFlow && p.profileState.activeRoom && p.profileState.activeRoom.status !== 'waiting',
  );
}

export function ArenaScreenContent(p: ArenaScreenContentProps): ReactNode {
  const { profileState, lobby, isOnline } = p;
  if (isInviteTransitioning(p)) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
        <CircularProgress />
      </Box>
    );
  }
  if (p.inviteError) {
    return (
      <InviteRoomUnavailableCard errorCode={p.inviteError} onPlayAdventure={p.onPlayAdventure} />
    );
  }
  if (!profileState.profile) {
    return (
      <ArenaProfileGate
        busy={profileState.isRegistering}
        isOnline={isOnline}
        errorCode={profileState.errorCode}
        minimal={p.isInviteFlow}
        onSubmit={async (pseudo, avatarSeed) => {
          await profileState.registerProfile(pseudo, avatarSeed);
        }}
      />
    );
  }
  if (profileState.activeRoom?.status === 'waiting') {
    return (
      <ArenaWaitingLobby
        room={profileState.activeRoom}
        busy={lobby.busy}
        onCancel={lobby.cancelRoom}
      />
    );
  }
  return <HubBody {...p} profile={profileState.profile} />;
}
