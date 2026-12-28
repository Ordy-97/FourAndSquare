import { useRef, useState } from 'react';
import type { DailyPuzzleEntry, Point } from '@fourandsquare/game-core';
import type { DailyStorageData } from '../model/schema.js';
import type { DailyLeaderboardResult } from '../services/dailyCommunityService.js';
import { recordDailyAttempt } from '../services/dailyStreakService.js';
import type { DailyOutcomeSummary } from '../services/dailyVictoryProcessor.js';

export interface DailySessionInput {
  readonly dateKey: string;
  readonly puzzle: DailyPuzzleEntry;
  readonly isDiscoveryDay: boolean;
  readonly initialStorage: DailyStorageData;
}

function hasUnseenFamily(puzzle: DailyPuzzleEntry, seen: readonly string[]): boolean {
  return puzzle.families.some((fam) => !seen.includes(fam));
}

function useDailyUiState(input: DailySessionInput) {
  const [showRuleCard, setShowRuleCard] = useState(() =>
    hasUnseenFamily(input.puzzle, input.initialStorage.seenFamilies),
  );
  const [showFamilyCoach, setShowFamilyCoach] = useState(false);
  const [showCoachIntro, setShowCoachIntro] = useState(!input.initialStorage.hasSeenCoachIntro);
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [hintUsed, setHintUsed] = useState(false);
  const [hintPoint, setHintPoint] = useState<Point | null>(null);
  return {
    showRuleCard,
    setShowRuleCard,
    showFamilyCoach,
    setShowFamilyCoach,
    showCoachIntro,
    setShowCoachIntro,
    failedAttempts,
    setFailedAttempts,
    hintUsed,
    setHintUsed,
    hintPoint,
    setHintPoint,
  };
}

export function useDailyCoreState(input: DailySessionInput) {
  const [storage, setStorage] = useState(() =>
    recordDailyAttempt(input.initialStorage, input.dateKey),
  );
  const [attemptKey, setAttemptKey] = useState(1);
  const [outcome, setOutcome] = useState<DailyOutcomeSummary | null>(null);
  const [solveRatePct, setSolveRatePct] = useState<number | null>(null);
  const [leaderboard, setLeaderboard] = useState<DailyLeaderboardResult | null>(null);
  const handledEndRef = useRef(false);
  const ui = useDailyUiState(input);
  return {
    storage,
    setStorage,
    attemptKey,
    setAttemptKey,
    outcome,
    setOutcome,
    solveRatePct,
    setSolveRatePct,
    leaderboard,
    setLeaderboard,
    handledEndRef,
    ...ui,
  };
}
