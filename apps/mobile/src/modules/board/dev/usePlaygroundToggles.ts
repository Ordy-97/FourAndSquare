import { useEffect, useState } from 'react';
import type { AiProfileKey } from '@fourandsquare/game-core';

function resolveDefaultSize(): number {
  if (typeof window === 'undefined') return 4;
  const isStacked =
    window.location.search.includes('scenario=stacked') ||
    window.location.hash.includes('scenario=stacked');
  const searchPart = window.location.search || window.location.hash.split('?')[1] || '';
  const params = new URLSearchParams(searchPart);
  const sizeParam = params.get('size');
  if (sizeParam) {
    const parsed = parseInt(sizeParam, 10);
    if (!Number.isNaN(parsed) && parsed >= 3 && parsed <= 9) return parsed;
  }
  return isStacked ? 9 : 4;
}

export function usePlaygroundToggles() {
  const isChronoDefault =
    typeof window !== 'undefined' &&
    (window.location.search.includes('chrono') || window.location.hash.includes('chrono'));
  const vsAiDefault =
    typeof window === 'undefined' ||
    !(window.location.search.includes('vsAi=false') || window.location.hash.includes('vsAi=false'));
  const [size, setSize] = useState<number>(resolveDefaultSize);

  useEffect(() => {
    const onHashChange = () => {
      setSize(resolveDefaultSize());
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);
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
