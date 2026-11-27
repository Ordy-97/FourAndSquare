import { useEffect, useState, type ReactNode } from 'react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import SearchIcon from '@mui/icons-material/Search';
import { ARENA_CODE_LENGTH, isValidRoomCode, normalizeRoomCode } from '@fourandsquare/game-core';
import { useTranslation } from 'react-i18next';
import type { ArenaRoomPreview } from '../model/index.js';
import { ArenaRoomPreviewCard } from './ArenaRoomPreviewCard.js';

export interface ArenaJoinRoomFormProps {
  readonly initialCode?: string;
  readonly coins: number;
  readonly xp: number;
  readonly busy: boolean;
  readonly isOnline: boolean;
  readonly preview: ArenaRoomPreview | null;
  readonly errorCode: string | null;
  readonly onLookup: (code: string) => Promise<ArenaRoomPreview | null>;
  readonly onJoin: (code: string) => Promise<void>;
  readonly onClearPreview: () => void;
}

export function ArenaJoinRoomForm(props: ArenaJoinRoomFormProps): ReactNode {
  const { t } = useTranslation();
  const { initialCode, onLookup, preview, onClearPreview } = props;
  const [codeInput, setCodeInput] = useState(() => normalizeRoomCode(initialCode ?? ''));

  useEffect(() => {
    const normalized = normalizeRoomCode(initialCode ?? '');
    if (isValidRoomCode(normalized)) {
      setCodeInput(normalized);
      void onLookup(normalized);
    }
  }, [initialCode, onLookup]);

  const handleCodeChange = (raw: string) => {
    const clean = normalizeRoomCode(raw);
    setCodeInput(clean);
    if (preview && preview.code !== clean) onClearPreview();
  };

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
      <Box sx={{ display: 'flex', gap: 1, alignItems: 'flex-start' }}>
        <TextField
          label={t('arena.joinCodeLabel')}
          value={codeInput}
          onChange={(e) => handleCodeChange(e.target.value)}
          placeholder="ABCD"
          inputProps={{
            maxLength: ARENA_CODE_LENGTH,
            style: { letterSpacing: '0.25em', fontWeight: 800, textTransform: 'uppercase' },
            'data-testid': 'arena-join-code-input',
          }}
          size="small"
          fullWidth
        />
        <Button
          variant="outlined"
          disabled={!isValidRoomCode(codeInput) || props.busy || !props.isOnline}
          startIcon={<SearchIcon />}
          data-testid="arena-lookup-btn"
          onClick={() => void onLookup(codeInput)}
          sx={{ minHeight: 40, flexShrink: 0 }}
        >
          {t('arena.joinLookupButton')}
        </Button>
      </Box>
      {props.errorCode && (
        <Alert severity="error" data-testid="arena-join-error">
          {t(`arena.errors.${props.errorCode}`, { defaultValue: t('arena.errors.GENERIC') })}
        </Alert>
      )}
      {preview && (
        <ArenaRoomPreviewCard
          preview={preview}
          coins={props.coins}
          xp={props.xp}
          busy={props.busy}
          isOnline={props.isOnline}
          onJoin={props.onJoin}
        />
      )}
    </Box>
  );
}
