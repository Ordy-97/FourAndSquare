import type { ReactNode } from 'react';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import Typography from '@mui/material/Typography';
import ChatBubbleIcon from '@mui/icons-material/ChatBubble';
import EmojiEventsIcon from '@mui/icons-material/EmojiEvents';
import HandshakeOutlinedIcon from '@mui/icons-material/HandshakeOutlined';
import SentimentDissatisfiedOutlinedIcon from '@mui/icons-material/SentimentDissatisfiedOutlined';
import WorkspacePremiumIcon from '@mui/icons-material/WorkspacePremium';
import type { PlayerId } from '@fourandsquare/game-core';
import { useTranslation } from 'react-i18next';
import type { ArenaChatMessage, ArenaRoom } from '../model/index.js';
import { getArenaAvatarDataUri } from '../services/avatarService.js';
import type { ArenaResultScoreSlot, computeArenaResultView } from './arenaResultModel.js';
import { ARENA_END_REASON_KEY } from './arenaResultModel.js';
import duelStyles from './ArenaDuelStyles.module.scss';

type ResultView = ReturnType<typeof computeArenaResultView>;

function HeroMedallion({ iWon, isDraw }: { readonly iWon: boolean; readonly isDraw: boolean }) {
  const icon = isDraw ? (
    <HandshakeOutlinedIcon color="primary" sx={{ fontSize: 32 }} />
  ) : iWon ? (
    <EmojiEventsIcon color="warning" sx={{ fontSize: 34 }} />
  ) : (
    <SentimentDissatisfiedOutlinedIcon color="error" sx={{ fontSize: 32 }} />
  );
  return <Box className={duelStyles.resultMedallion}>{icon}</Box>;
}

export function ResultHeroBanner({
  room,
  v,
}: {
  readonly room: ArenaRoom;
  readonly v: ResultView;
}) {
  const { t } = useTranslation();
  const heroCls = v.isDraw
    ? duelStyles.resultHeroDraw
    : v.iWon
      ? duelStyles.resultHeroVictory
      : duelStyles.resultHeroDefeat;
  return (
    <Box className={`${duelStyles.resultHero ?? ''} ${heroCls ?? ''}`.trim()}>
      <HeroMedallion iWon={v.iWon} isDraw={v.isDraw} />
      <Typography
        variant="h5"
        sx={{ fontWeight: 900, lineHeight: 1.1 }}
        data-testid="arena-result-title"
      >
        {t(v.titleKey)}
      </Typography>
      <Typography variant="caption" sx={{ fontWeight: 700, opacity: 0.9 }}>
        {t(v.subtitleKey)}
      </Typography>
      {room.endReason && (
        <Chip
          size="small"
          label={t(ARENA_END_REASON_KEY[room.endReason])}
          sx={{ fontWeight: 800, bgcolor: 'background.paper', color: 'text.primary', mt: 0.25 }}
        />
      )}
    </Box>
  );
}

function SlotTopBadge({
  slot,
  bubble,
}: {
  readonly slot: ArenaResultScoreSlot;
  readonly bubble: ArenaChatMessage | null;
}) {
  const { t } = useTranslation();
  const cls = slot.role === 'player1' ? duelStyles.resultChatP1 : duelStyles.resultChatP2;
  return (
    <Box sx={{ minHeight: 24, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      {bubble ? (
        <Box
          key={bubble.id}
          className={`${duelStyles.resultChatBubble ?? ''} ${cls ?? ''}`.trim()}
          data-testid={`arena-result-chat-bubble-${slot.role}`}
        >
          <ChatBubbleIcon sx={{ fontSize: 12, opacity: 0.9 }} />
          <Typography variant="caption" sx={{ fontWeight: 800, lineHeight: 1.15 }} noWrap>
            {t(`arena.chat.${bubble.messageId}`)}
          </Typography>
        </Box>
      ) : (
        slot.isWinner && <WorkspacePremiumIcon color="warning" sx={{ fontSize: 20 }} />
      )}
    </Box>
  );
}

function ScoreboardSlot({
  slot,
  bubble,
}: {
  readonly slot: ArenaResultScoreSlot;
  readonly bubble: ArenaChatMessage | null;
}) {
  return (
    <Box
      sx={{
        flex: 1,
        minWidth: 0,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 0.5,
      }}
    >
      <SlotTopBadge slot={slot} bubble={bubble} />
      <Avatar
        src={getArenaAvatarDataUri(slot.avatarSeed)}
        alt={slot.pseudo}
        sx={{ width: 44, height: 44, border: '2px solid', borderColor: `${slot.color}.main` }}
      />
      <Typography
        variant="caption"
        sx={{ fontWeight: 900, textAlign: 'center', overflowWrap: 'anywhere' }}
      >
        {slot.pseudo}
      </Typography>
      <Chip
        size="small"
        color={slot.color}
        label={slot.score}
        sx={{ fontWeight: 900, minWidth: 34 }}
      />
    </Box>
  );
}

export function ResultScoreboard({
  items,
  bubbles,
}: {
  readonly items: readonly ArenaResultScoreSlot[];
  readonly bubbles: Readonly<Record<PlayerId, ArenaChatMessage | null>>;
}): ReactNode {
  const { t } = useTranslation();
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
      {items[0] && <ScoreboardSlot slot={items[0]} bubble={bubbles[items[0].role]} />}
      <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 900, flexShrink: 0 }}>
        {t('arena.vsLabel')}
      </Typography>
      {items[1] && <ScoreboardSlot slot={items[1]} bubble={bubbles[items[1].role]} />}
    </Box>
  );
}
