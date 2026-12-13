import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import ReplayIcon from '@mui/icons-material/Replay';
import { useTranslation } from 'react-i18next';
import { SANCTUARY_PAGE_ART_WIDTH } from '../config/sanctuaryConfig.js';
import type { ChapterSanctuary } from '../model/schema.js';
import { SanctuaryArtwork } from './SanctuaryArtwork.js';

export interface SanctuaryPageChapter {
  readonly id: string;
  readonly number: number;
  readonly colorKey: string;
  readonly unlocked: boolean;
  readonly sanctuary: ChapterSanctuary;
}

function NavArrows({
  prevId,
  nextId,
  onNavigateChapter,
}: {
  readonly prevId: string | null;
  readonly nextId: string | null;
  readonly onNavigateChapter: (id: string) => void;
}): ReactNode {
  const { t } = useTranslation();
  return (
    <>
      <IconButton
        disabled={!prevId}
        onClick={() => prevId && onNavigateChapter(prevId)}
        aria-label={t('sanctuary.prevSanctuary')}
        sx={{ minWidth: 44, minHeight: 44 }}
      >
        <ChevronLeftIcon />
      </IconButton>
      <IconButton
        disabled={!nextId}
        onClick={() => nextId && onNavigateChapter(nextId)}
        aria-label={t('sanctuary.nextSanctuary')}
        sx={{ minWidth: 44, minHeight: 44 }}
      >
        <ChevronRightIcon />
      </IconButton>
    </>
  );
}

export function SanctuaryHeader({
  chapter,
  prevId,
  nextId,
  onBack,
  onNavigateChapter,
}: {
  readonly chapter: SanctuaryPageChapter;
  readonly prevId: string | null;
  readonly nextId: string | null;
  readonly onBack: () => void;
  readonly onNavigateChapter: (id: string) => void;
}): ReactNode {
  const { t } = useTranslation();
  const accent = `var(--mui-palette-chapters-${chapter.colorKey}-accent)`;
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
      <IconButton
        onClick={onBack}
        aria-label={t('sanctuary.backToMap')}
        sx={{ minWidth: 44, minHeight: 44 }}
      >
        <ArrowBackIcon />
      </IconButton>
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Typography
          variant="overline"
          sx={{ color: accent, fontWeight: 800, fontSize: '10.5px', lineHeight: 1.1 }}
        >
          {t('sanctuary.pageEyebrow', { number: chapter.number })}
        </Typography>
        <Typography variant="h5" noWrap sx={{ fontWeight: 800, lineHeight: 1.2 }}>
          {t(chapter.sanctuary.nameKey)}
        </Typography>
      </Box>
      <NavArrows prevId={prevId} nextId={nextId} onNavigateChapter={onNavigateChapter} />
    </Box>
  );
}

export function SanctuaryHeroCard({
  chapter,
  builtTiers,
  replayCount,
}: {
  readonly chapter: SanctuaryPageChapter;
  readonly builtTiers: number;
  readonly replayCount: number;
}): ReactNode {
  const { t } = useTranslation();
  return (
    <Box
      sx={{
        p: 2,
        mb: 2,
        borderRadius: '18px',
        bgcolor: 'background.paper',
        border: `1.5px solid var(--mui-palette-chapters-${chapter.colorKey}-border)`,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
      }}
    >
      <SanctuaryArtwork
        key={replayCount}
        sanctuary={chapter.sanctuary}
        builtTiers={builtTiers}
        width={SANCTUARY_PAGE_ART_WIDTH}
        isRising={replayCount > 0}
        showBursts={replayCount > 0}
      />
      <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', mt: 1 }}>
        {t(chapter.sanctuary.loreKey)}
      </Typography>
    </Box>
  );
}

export function SanctuaryPageFooter({
  canReplay,
  onReplay,
}: {
  readonly canReplay: boolean;
  readonly onReplay: () => void;
}): ReactNode {
  const { t } = useTranslation();
  return (
    <Box sx={{ textAlign: 'center', mt: 2.5 }}>
      <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 1.5 }}>
        {t('sanctuary.pageFooter')}
      </Typography>
      {canReplay ? (
        <Button
          data-testid="sanctuary-replay-button"
          startIcon={<ReplayIcon />}
          onClick={onReplay}
          sx={{ minHeight: 44, fontWeight: 700 }}
        >
          {t('sanctuary.replayLastBuild')}
        </Button>
      ) : null}
    </Box>
  );
}
