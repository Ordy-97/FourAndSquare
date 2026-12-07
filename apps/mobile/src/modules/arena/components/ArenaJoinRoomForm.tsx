import { useEffect, useState, type ReactNode } from 'react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import { isValidRoomCode, normalizeRoomCode } from '@fourandsquare/game-core';
import { useTranslation } from 'react-i18next';
import type { ArenaRoomPreview } from '../model/index.js';
import { JoinCodeLookupControls } from './ArenaJoinCodeInput.js';
import { ArenaRoomPreviewCard } from './ArenaRoomPreviewCard.js';

export interface ArenaJoinRoomFormProps {
  readonly initialCode?: string;
  readonly coins: number;
  readonly xp: number;
  readonly isArenaUnlocked?: boolean;
  readonly busy: boolean;
  readonly isOnline: boolean;
  readonly preview: ArenaRoomPreview | null;
  readonly errorCode: string | null;
  readonly onLookup: (code: string) => Promise<ArenaRoomPreview | null>;
  readonly onJoin: (code: string) => Promise<void>;
  readonly onClearPreview: () => void;
}

function JoinPreviewSlot(props: ArenaJoinRoomFormProps): ReactNode {
  const { t } = useTranslation();
  return (
    <>
      {props.errorCode && (
        <Alert severity="error" data-testid="arena-join-error">
          {t(`arena.errors.${props.errorCode}`, { defaultValue: t('arena.errors.GENERIC') })}
        </Alert>
      )}
      {props.preview && (
        <ArenaRoomPreviewCard
          preview={props.preview}
          coins={props.coins}
          xp={props.xp}
          isArenaUnlocked={props.isArenaUnlocked}
          busy={props.busy}
          isOnline={props.isOnline}
          onJoin={props.onJoin}
        />
      )}
    </>
  );
}

export function ArenaJoinRoomForm(props: ArenaJoinRoomFormProps): ReactNode {
  const { initialCode, onLookup, preview, onClearPreview } = props;
  const [codeInput, setCodeInput] = useState(() => normalizeRoomCode(initialCode ?? ''));
  useEffect(() => {
    const clean = normalizeRoomCode(initialCode ?? '');
    if (isValidRoomCode(clean)) {
      setCodeInput(clean);
      void onLookup(clean);
    }
  }, [initialCode, onLookup]);
  const handleCode = (raw: string) => {
    const c = normalizeRoomCode(raw);
    setCodeInput(c);
    if (preview && preview.code !== c) onClearPreview();
  };
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.75 }}>
      <JoinCodeLookupControls
        codeInput={codeInput}
        disabled={!isValidRoomCode(codeInput) || props.busy || !props.isOnline}
        onChange={handleCode}
        onLookup={() => void onLookup(codeInput)}
      />
      <JoinPreviewSlot {...props} />
    </Box>
  );
}
