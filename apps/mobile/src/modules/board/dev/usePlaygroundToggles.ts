import { useState } from 'react';
import type { AiProfileKey } from '@fourandsquare/game-core';

export function usePlaygroundToggles() {
  const isChronoDefault =
    typeof window !== 'undefined' &&
    (window.location.search.includes('chrono') || window.location.hash.includes('chrono'));
  const vsAiDefault =
    typeof window === 'undefined' ||
    !(window.location.search.includes('vsAi=false') || window.location.hash.includes('vsAi=false'));
  const [size, setSize] = useState<number>(4);
  const [showAids, setShowAids] = useState<boolean>(false);
  const [vsAi, setVsAi] = useState<boolean>(vsAiDefault);
  const [aiLevel, setAiLevel] = useState<AiProfileKey>('beginner');
  const [isChrono, setIsChrono] = useState<boolean>(isChronoDefault);
  const [isFat, setIsFat] = useState<boolean>(false);

  return {
    size,
    setSize,
    showAids,
    setShowAids,
    vsAi,
    setVsAi,
    aiLevel,
    setAiLevel,
    isChrono,
    setIsChrono,
    isFat,
    setIsFat,
  };
}
