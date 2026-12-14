import { useEffect, useState, type ReactNode } from 'react';
import { useNavigate } from 'react-router';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { useTranslation } from 'react-i18next';
import { analyticsService } from '../../../services/analyticsService.js';
import { capacitorHapticsPort } from '../../../shared/lib/ports/index.js';
import { getBoardAudio } from '../../board/index.js';
import { useSettingsStore } from '../../settings/index.js';
import { useSanctuary } from '../hooks/useSanctuary.js';
import { SanctuaryTierList } from './SanctuaryTierList.js';
import {
  SanctuaryHeader,
  SanctuaryHeroCard,
  SanctuaryPageFooter,
  type SanctuaryPageChapter,
} from './SanctuaryScreenParts.js';

export type { SanctuaryPageChapter };

export interface SanctuaryScreenProps {
  readonly chapterId: string;
  readonly chapters: readonly SanctuaryPageChapter[];
}

function resolveNavNeighbors(unlocked: readonly SanctuaryPageChapter[], currentId: string) {
  const idx = unlocked.findIndex((c) => c.id === currentId);
  const prevId = idx > 0 ? (unlocked[idx - 1]?.id ?? null) : null;
  const nextId = idx >= 0 && idx < unlocked.length - 1 ? (unlocked[idx + 1]?.id ?? null) : null;
  return { prevId, nextId };
}

function ReserveNotice({ reserve }: { readonly reserve: number }): ReactNode {
  const { t } = useTranslation();
  if (reserve <= 0) return null;
  return (
    <Typography
      variant="caption"
      sx={{
        display: 'block',
        textAlign: 'center',
        fontWeight: 800,
        color: 'primary.main',
        mb: 1.5,
      }}
    >
      {t('sanctuary.reserveLabel', { count: reserve })}
    </Typography>
  );
}

const SCREEN_ROOT_SX = { minHeight: '100dvh', px: 2, pt: 2, pb: 10 } as const;

function SanctuaryContent(props: {
  readonly current: SanctuaryPageChapter;
  readonly prevId: string | null;
  readonly nextId: string | null;
  readonly builtTiers: number;
  readonly stones: number;
  readonly reserve: number;
  readonly replayCount: number;
  readonly canReplay: boolean;
  readonly onReplay: () => void;
}): ReactNode {
  const navigate = useNavigate();
  const { current, prevId, nextId, builtTiers, stones, reserve, replayCount, canReplay, onReplay } =
    props;
  return (
    <Box
      data-testid="sanctuary-screen"
      sx={{ ...SCREEN_ROOT_SX, bgcolor: `var(--mui-palette-chapters-${current.colorKey}-bg)` }}
    >
      <Box sx={{ maxWidth: 480, mx: 'auto' }}>
        <SanctuaryHeader
          chapter={current}
          prevId={prevId}
          nextId={nextId}
          onBack={() => void navigate('/')}
          onNavigateChapter={(id) => void navigate(`/sanctuary/${id}`)}
        />
        <SanctuaryHeroCard chapter={current} builtTiers={builtTiers} replayCount={replayCount} />
        <ReserveNotice reserve={reserve} />
        <SanctuaryTierList
          sanctuary={current.sanctuary}
          builtTiers={builtTiers}
          stones={stones}
          colorKey={current.colorKey}
        />
        <SanctuaryPageFooter canReplay={canReplay} onReplay={onReplay} />
      </Box>
    </Box>
  );
}

export function SanctuaryScreen({ chapterId, chapters }: SanctuaryScreenProps): ReactNode {
  const { progress, reserve, lastBuild } = useSanctuary();
  const [replayCount, setReplayCount] = useState(0);
  const unlocked = chapters.filter((c) => c.unlocked);
  const current = unlocked.find((c) => c.id === chapterId) ?? unlocked[0] ?? chapters[0];

  useEffect(() => {
    if (current) {
      analyticsService.track({
        eventName: 'sanctuary_opened',
        properties: { chapter_id: current.id, from: 'map' },
      });
    }
    return () => {
      getBoardAudio().stop?.('tierRise');
    };
  }, [current]);

  if (!current) return null;
  const { prevId, nextId } = resolveNavNeighbors(unlocked, current.id);
  const chapProgress = progress[current.id] ?? { builtTiers: 0, stones: 0 };
  const handleReplay = () => {
    setReplayCount((c) => c + 1);
    const audio = getBoardAudio();
    audio.stop?.('tierRise');
    if (useSettingsStore.getState().soundEnabled) audio.play('tierRise');
    if (useSettingsStore.getState().hapticsEnabled) void capacitorHapticsPort.impact('success');
  };
  return (
    <SanctuaryContent
      current={current}
      prevId={prevId}
      nextId={nextId}
      builtTiers={chapProgress.builtTiers}
      stones={chapProgress.stones}
      reserve={reserve}
      replayCount={replayCount}
      canReplay={chapProgress.builtTiers > 0 || lastBuild?.chapterId === current.id}
      onReplay={handleReplay}
    />
  );
}
