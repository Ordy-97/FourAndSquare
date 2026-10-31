import { useCallback, useEffect, useRef, useState } from 'react';
import type { Driver } from 'driver.js';
import { getTourConfig } from '../config/toursConfig.js';
import type {
  StartTourOptions,
  UseProductTourOptions,
  UseProductTourResult,
} from '../model/types.js';
import { createTourDriver } from '../services/driverAdapter.js';
import {
  isStepDone,
  isTourDone,
  loadTourData,
  markStepCompleted,
  markTourCompleted,
  markTourSkipped,
  resetTourStorage,
} from '../storage/tourStorage.js';

function resolveStartIndex(
  steps: readonly { id: string; targetSelector: string }[],
  options?: StartTourOptions,
): number {
  if (options?.stepIndex !== undefined) return options.stepIndex;
  if (options?.stepId) {
    const idx = steps.findIndex((s) => s.id === options.stepId);
    if (idx >= 0) return idx;
  }
  return 0;
}

function hasAnyTargetInDom(steps: readonly { targetSelector: string }[]): boolean {
  if (typeof document === 'undefined') return false;
  return steps.some((s) => Boolean(document.querySelector(s.targetSelector)));
}

interface DriverLauncherParams {
  readonly tourId: string;
  readonly options: UseProductTourOptions;
  readonly driverRef: React.MutableRefObject<Driver | null>;
  readonly onFinish: () => void;
}

function launchDriver(params: DriverLauncherParams, startOpts?: StartTourOptions): boolean {
  const tour = getTourConfig(params.tourId);
  if (!tour || (!startOpts?.force && isTourDone(params.tourId))) return false;
  if (!hasAnyTargetInDom(tour.steps)) return false;

  params.driverRef.current?.destroy();
  const driverInstance = createTourDriver(tour, {
    onStepComplete: (stepId) => void markStepCompleted(params.tourId, stepId),
    onTourComplete: () => {
      params.onFinish();
      void markTourCompleted(params.tourId);
      params.options.onComplete?.();
    },
    onTourSkipped: () => {
      params.onFinish();
      void markTourSkipped(params.tourId);
      params.options.onSkip?.();
    },
  });

  params.driverRef.current = driverInstance;
  driverInstance.drive(resolveStartIndex(tour.steps, startOpts));
  return true;
}

function useTourAutoStart(
  tourId: string,
  options: UseProductTourOptions,
  startTour: (opts?: StartTourOptions) => Promise<boolean>,
  setIsCompleted: (val: boolean) => void,
): void {
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    void loadTourData().then(() => {
      const done = isTourDone(tourId);
      setIsCompleted(done);
      if (options.autoStart && !done) {
        timer = setTimeout(() => {
          void startTour({ stepId: options.stepId });
        }, options.delayMs ?? 300);
      }
    });
    return () => {
      if (timer) clearTimeout(timer);
    };
  }, [tourId, options.autoStart, options.stepId, options.delayMs, startTour, setIsCompleted]);
}

export function useProductTour(
  tourId: string,
  options: UseProductTourOptions = {},
): UseProductTourResult {
  const [isActive, setIsActive] = useState(false);
  const [isCompleted, setIsCompleted] = useState(() => isTourDone(tourId));
  const driverRef = useRef<Driver | null>(null);
  const optionsRef = useRef(options);
  optionsRef.current = options;

  const onFinish = useCallback(() => {
    setIsActive(false);
    setIsCompleted(true);
  }, []);

  const startTour = useCallback(
    async (startOpts?: StartTourOptions): Promise<boolean> => {
      const started = launchDriver(
        { tourId, options: optionsRef.current, driverRef, onFinish },
        startOpts,
      );
      if (started) setIsActive(true);
      return started;
    },
    [tourId, onFinish],
  );

  useTourAutoStart(tourId, options, startTour, setIsCompleted);

  useEffect(() => () => driverRef.current?.destroy(), []);

  return {
    startTour,
    isCompleted,
    isTourDone: (id = tourId) => isTourDone(id),
    isStepDone: (stepId, id = tourId) => isStepDone(id, stepId),
    resetTour: async () => {
      await resetTourStorage();
      setIsCompleted(false);
    },
    isActive,
  };
}
