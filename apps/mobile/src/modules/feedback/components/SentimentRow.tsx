import type { MouseEvent, ReactNode } from 'react';
import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import { useTranslation } from 'react-i18next';
import {
  FEEDBACK_SENTIMENT_OPTIONS,
  type FeedbackSentiment,
  type SentimentOptionConfig,
} from '../config/feedbackConfig.js';

export interface SentimentRowProps {
  readonly onSelect: (sentiment: FeedbackSentiment) => void;
  readonly submitted?: boolean;
  readonly selectedSentiment?: FeedbackSentiment | null;
  readonly compact?: boolean;
}

const ROW_CONTAINER_SX = {
  borderRadius: 2,
  border: '1px solid',
  borderColor: 'divider',
  bgcolor: 'action.hover',
  px: 1.5,
  py: 1,
  mb: 1.5,
  animation: 'feedbackFadeIn 220ms ease-out',
  '@keyframes feedbackFadeIn': {
    '0%': { opacity: 0, transform: 'translateY(6px)' },
    '100%': { opacity: 1, transform: 'translateY(0)' },
  },
  '@media (prefers-reduced-motion: reduce)': {
    animation: 'none',
  },
} as const;

function SentimentThanksBanner(): ReactNode {
  const { t } = useTranslation();
  return (
    <Box
      data-testid="feedback-sentiment-thanks"
      sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 0.75, py: 0.75 }}
    >
      <CheckCircleOutlineIcon color="success" fontSize="small" />
      <Typography variant="body2" sx={{ fontWeight: 700, color: 'success.main' }}>
        {t('feedback.sentiment.thanks')}
      </Typography>
    </Box>
  );
}

function SentimentOptionButton({
  option,
  selected,
  onSelect,
}: {
  readonly option: SentimentOptionConfig;
  readonly selected: boolean;
  readonly onSelect: (sentiment: FeedbackSentiment) => void;
}): ReactNode {
  const { t } = useTranslation();
  const Icon = option.Icon;
  return (
    <IconButton
      onClick={(e) => {
        e.stopPropagation();
        onSelect(option.id);
      }}
      aria-label={t(option.labelKey)}
      aria-pressed={selected}
      data-testid={`feedback-sentiment-${option.id}`}
      sx={{
        minWidth: 44,
        minHeight: 44,
        color: selected ? `${option.color}.main` : 'text.secondary',
        bgcolor: selected ? 'background.paper' : 'transparent',
        border: '1px solid',
        borderColor: selected ? `${option.color}.main` : 'transparent',
        '&:hover': { color: `${option.color}.main`, bgcolor: 'background.paper' },
      }}
    >
      <Icon fontSize="medium" />
    </IconButton>
  );
}

function SentimentButtonsList({
  selectedSentiment,
  onSelect,
}: {
  readonly selectedSentiment: FeedbackSentiment | null;
  readonly onSelect: (sentiment: FeedbackSentiment) => void;
}): ReactNode {
  return (
    <Box sx={{ display: 'flex', justifyContent: 'center', gap: 1.5 }}>
      {FEEDBACK_SENTIMENT_OPTIONS.map((opt) => (
        <SentimentOptionButton
          key={opt.id}
          option={opt}
          selected={selectedSentiment === opt.id}
          onSelect={onSelect}
        />
      ))}
    </Box>
  );
}

export function SentimentRow({
  onSelect,
  submitted = false,
  selectedSentiment = null,
  compact = true,
}: SentimentRowProps): ReactNode {
  const { t } = useTranslation();
  const stopClick = (event: MouseEvent) => event.stopPropagation();

  if (submitted) {
    return (
      <Box data-testid="feedback-sentiment-row" sx={ROW_CONTAINER_SX} onClick={stopClick}>
        <SentimentThanksBanner />
      </Box>
    );
  }

  return (
    <Box data-testid="feedback-sentiment-row" sx={ROW_CONTAINER_SX} onClick={stopClick}>
      <Typography
        variant={compact ? 'caption' : 'body2'}
        sx={{
          display: 'block',
          textAlign: 'center',
          fontWeight: 700,
          color: 'text.secondary',
          mb: 0.5,
        }}
      >
        {t('feedback.sentiment.prompt')}
      </Typography>
      <SentimentButtonsList selectedSentiment={selectedSentiment} onSelect={onSelect} />
    </Box>
  );
}
