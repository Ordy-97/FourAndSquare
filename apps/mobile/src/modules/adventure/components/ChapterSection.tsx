import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { useTranslation } from 'react-i18next';
import { isFeatureEnabled } from '../../../shared/config/index.js';
import type { LevelRecord } from '../../economy/index.js';
import { ChapterSanctuary } from '../../sanctuary/index.js';
import { MAP_NODE_STEP_Y } from '../config/index.js';
import type { AdventureLevel, Chapter } from '../model/types.js';
import { computeNodePositions } from '../services/nodePositions.js';
import { ChapterPortal } from './ChapterPortal.js';
import { LevelNode } from './LevelNode.js';
import { ChapterDecor } from './ChapterDecor.js';

export interface ChapterSectionProps {
  readonly chapter: Chapter;
  readonly activeLevel: AdventureLevel | null;
  readonly completedLevels: Record<string, LevelRecord>;
  readonly isChapterUnlocked: boolean;
  readonly isLevelUnlocked: (level: AdventureLevel) => boolean;
  readonly totalStars: number;
  readonly coins: number;
  readonly onSelectLevel: (level: AdventureLevel) => void;
  readonly onBuyChapter: (chapter: Chapter) => void;
  readonly improvableLevels?: readonly AdventureLevel[];
  readonly sanctuaryBuiltTiers?: number;
  readonly sanctuaryStones?: number;
  readonly sanctuaryIsRising?: boolean;
  readonly sanctuaryShowBursts?: boolean;
  readonly sanctuaryHasGaugeProgress?: boolean;
  readonly sanctuaryDiscoveryHighlight?: 'sanctuaryGhost' | 'firstStone' | null;
  readonly onOpenSanctuary?: (chapterId: string) => void;
}

function ChapterHeader({ chapter }: { readonly chapter: Chapter }): ReactNode {
  const { t } = useTranslation();
  return (
    <Box sx={{ textAlign: 'center', mb: 2 }}>
      <Typography variant="overline" sx={{ color: 'text.secondary', fontWeight: 700 }}>
        {t('adventure.chapterBadge', { number: chapter.number })}
      </Typography>
      <Typography variant="h3" sx={{ color: 'text.primary', fontWeight: 800 }}>
        {t(chapter.titleKey)}
      </Typography>
    </Box>
  );
}

function ChapterNodesTrack(props: ChapterSectionProps): ReactNode {
  const { chapter, activeLevel, completedLevels, isLevelUnlocked, onSelectLevel } = props;
  const positions = computeNodePositions(chapter.levels.length);
  const containerHeight = chapter.levels.length * MAP_NODE_STEP_Y + 40;

  return (
    <Box
      sx={{
        position: 'relative',
        height: containerHeight,
        ml: { xs: '64px', sm: 'auto' },
        mr: { xs: '42px', sm: 'auto' },
        maxWidth: { xs: 'none', sm: 240 },
      }}
    >
      <ChapterDecor chapter={chapter} positions={positions} isLevelUnlocked={isLevelUnlocked} />
      {chapter.levels.map((lvl, index) => (
        <LevelNode
          key={lvl.id}
          level={lvl}
          position={
            positions[index] ?? {
              levelIndex: index,
              xPercent: 50,
              yOffsetPx: index * MAP_NODE_STEP_Y,
            }
          }
          isUnlocked={isLevelUnlocked(lvl)}
          isActive={activeLevel?.id === lvl.id}
          stars={completedLevels[String(lvl.number)]?.stars ?? 0}
          isLastLevel={index === chapter.levels.length - 1}
          onSelect={onSelectLevel}
        />
      ))}
    </Box>
  );
}

function SanctuarySlot({
  props,
  lastX,
}: {
  readonly props: ChapterSectionProps;
  readonly lastX: number;
}): ReactNode {
  if (!isFeatureEnabled('sanctuaries')) return null;
  const { chapter, isChapterUnlocked } = props;
  return (
    <ChapterSanctuary
      chapterId={chapter.id}
      chapterNumber={chapter.number}
      colorKey={chapter.colorKey}
      sanctuary={chapter.sanctuary}
      builtTiers={props.sanctuaryBuiltTiers ?? 0}
      stones={props.sanctuaryStones}
      isUnlocked={isChapterUnlocked}
      lastLevelXPercent={lastX}
      isRising={props.sanctuaryIsRising}
      showBursts={props.sanctuaryShowBursts}
      hasGaugeProgress={props.sanctuaryHasGaugeProgress}
      discoveryHighlight={props.sanctuaryDiscoveryHighlight}
      onOpen={props.onOpenSanctuary ?? (() => {})}
    />
  );
}

export function ChapterSection(props: ChapterSectionProps): ReactNode {
  const { chapter, isChapterUnlocked, totalStars, coins, onBuyChapter } = props;
  const positions = computeNodePositions(chapter.levels.length);
  const lastX = positions[positions.length - 1]?.xPercent ?? 50;

  return (
    <Box
      data-testid={`chapter-section-${chapter.number}`}
      sx={{ py: 3, px: 2, bgcolor: 'transparent', position: 'relative' }}
    >
      <ChapterHeader chapter={chapter} />
      <ChapterPortal
        chapter={chapter}
        isUnlocked={isChapterUnlocked}
        totalStars={totalStars}
        coins={coins}
        completedLevels={props.completedLevels}
        onBuy={onBuyChapter}
        onSelectLevel={props.onSelectLevel}
        improvableLevels={props.improvableLevels}
      />
      <ChapterNodesTrack {...props} />
      <SanctuarySlot props={props} lastX={lastX} />
    </Box>
  );
}
