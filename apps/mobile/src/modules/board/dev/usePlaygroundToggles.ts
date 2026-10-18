import { useState } from 'react';
import type { AiProfileKey } from '@fourandsquare/game-core';

export function usePlaygroundToggles() {
  const [size, setSize] = useState<number>(4);
  const [showAids, setShowAids] = useState<boolean>(false);
  const [vsAi, setVsAi] = useState<boolean>(true);
  const [aiLevel, setAiLevel] = useState<AiProfileKey>('beginner');
  const [isChrono, setIsChrono] = useState<boolean>(false);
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
