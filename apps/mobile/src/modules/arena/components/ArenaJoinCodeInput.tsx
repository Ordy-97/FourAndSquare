import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import SearchIcon from '@mui/icons-material/Search';
import { ARENA_CODE_LENGTH } from '@fourandsquare/game-core';
import { useTranslation } from 'react-i18next';
import { tactileCtaSx } from './arenaButtonSx.js';
import styles from './ArenaStyles.module.scss';

const INPUT_STYLE = {
  letterSpacing: '0.3em',
  fontWeight: 900,
  textTransform: 'uppercase',
  textAlign: 'center',
} as const;
const CODE_INPUT_PROPS = {
  maxLength: ARENA_CODE_LENGTH,
  style: INPUT_STYLE,
  'data-testid': 'arena-join-code-input',
} as const;

export function CodeTilesPreview({ code }: { readonly code: string }): ReactNode {
  return (
    <Box sx={{ display: 'flex', justifyContent: 'center', gap: 1 }} aria-hidden="true">
      {Array.from({ length: ARENA_CODE_LENGTH }, (_, idx) => (
        <Box key={idx} className={styles.codeTile} sx={{ opacity: code[idx] ? 1 : 0.42 }}>
          {code[idx] ?? '·'}
        </Box>
      ))}
    </Box>
  );
}

function LookupActionRow(p: {
  readonly disabled: boolean;
  readonly onLookup: () => void;
}): ReactNode {
  const { t } = useTranslation();
  const sx = tactileCtaSx('primary', 46);
  return (
    <Button
      variant="contained"
      disabled={p.disabled}
      startIcon={<SearchIcon />}
      data-testid="arena-lookup-btn"
      onClick={p.onLookup}
      sx={sx}
      fullWidth
    >
      {t('arena.joinLookupButton')}
    </Button>
  );
}

export function JoinCodeLookupControls(p: {
  readonly codeInput: string;
  readonly disabled: boolean;
  readonly onChange: (raw: string) => void;
  readonly onLookup: () => void;
}): ReactNode {
  const { t } = useTranslation();
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
      <Typography
        variant="body2"
        color="text.secondary"
        sx={{ textAlign: 'center', fontWeight: 600 }}
      >
        {t('arena.joinCodePrompt')}
      </Typography>
      <CodeTilesPreview code={p.codeInput} />
      <TextField
        label={t('arena.joinCodeLabel')}
        value={p.codeInput}
        onChange={(e) => p.onChange(e.target.value)}
        placeholder="ABCD"
        inputProps={CODE_INPUT_PROPS}
        size="small"
        fullWidth
      />
      <LookupActionRow disabled={p.disabled} onLookup={p.onLookup} />
    </Box>
  );
}
