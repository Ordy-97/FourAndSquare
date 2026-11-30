import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import type { SxProps, Theme } from '@mui/material/styles';

interface PlaceholderScreenProps {
  readonly icon: ReactNode;
  readonly title: string;
  readonly subtitle?: string;
  readonly description?: string;
  readonly badge?: ReactNode;
  readonly extra?: ReactNode;
}

const iconBoxSx: SxProps<Theme> = {
  width: 72,
  height: 72,
  borderRadius: 4,
  bgcolor: 'background.paper',
  border: '1px solid var(--mui-palette-divider)',
  boxShadow: '0 4px 14px rgb(var(--mui-palette-primary-mainChannel) / 0.12)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  color: 'primary.main',
};

function PlaceholderDescCard({ text }: { readonly text: string }): ReactNode {
  return (
    <Card sx={{ width: '100%', maxWidth: 360, bgcolor: 'background.paper' }}>
      <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
          {text}
        </Typography>
      </CardContent>
    </Card>
  );
}

export function PlaceholderScreen({
  icon,
  title,
  subtitle,
  description,
  badge,
  extra,
}: PlaceholderScreenProps): ReactNode {
  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 2,
        my: 'auto',
        py: 4,
        px: 1,
      }}
    >
      <Box sx={iconBoxSx}>{icon}</Box>
      {badge}
      <Box sx={{ maxWidth: 320, textAlign: 'center' }}>
        <Typography variant="h2" component="h1" gutterBottom sx={{ color: 'text.primary' }}>
          {title}
        </Typography>
        {subtitle ? (
          <Typography variant="subtitle1" sx={{ color: 'text.secondary' }}>
            {subtitle}
          </Typography>
        ) : null}
      </Box>
      {description ? <PlaceholderDescCard text={description} /> : null}
      {extra}
    </Box>
  );
}
