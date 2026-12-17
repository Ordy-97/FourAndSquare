import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Divider from '@mui/material/Divider';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import {
  SETTINGS_CARD_CONTENT_SX,
  SETTINGS_CARD_STACK_SX,
  SETTINGS_CARD_SX,
} from './settingsLayoutSx.js';

export function SettingsSectionFrame({
  plain = false,
  stack = false,
  testId,
  children,
}: {
  readonly plain?: boolean;
  readonly stack?: boolean;
  readonly testId?: string;
  readonly children: ReactNode;
}): ReactNode {
  if (plain) {
    return (
      <Box
        data-testid={testId}
        sx={stack ? { display: 'flex', flexDirection: 'column', gap: 0.75 } : undefined}
      >
        {children}
      </Box>
    );
  }
  return (
    <Card variant="outlined" sx={SETTINGS_CARD_SX} data-testid={testId}>
      <CardContent sx={stack ? SETTINGS_CARD_STACK_SX : SETTINGS_CARD_CONTENT_SX}>
        {children}
      </CardContent>
    </Card>
  );
}

export function SettingsGroupHeader({ label }: { readonly label: string }): ReactNode {
  return (
    <Typography
      variant="overline"
      color="text.secondary"
      sx={{ fontWeight: 800, fontSize: '0.72rem', letterSpacing: 0.8, px: 0.5, mt: 0.5 }}
    >
      {label}
    </Typography>
  );
}

export function SettingsGroupedCard({
  sections,
}: {
  readonly sections: readonly ReactNode[];
}): ReactNode {
  return (
    <Card variant="outlined" sx={SETTINGS_CARD_SX}>
      <CardContent sx={SETTINGS_CARD_STACK_SX}>
        <Stack divider={<Divider flexItem />} spacing={1.5}>
          {sections}
        </Stack>
      </CardContent>
    </Card>
  );
}
