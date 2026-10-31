import { z } from 'zod';

export const tourStorageDataSchema = z.object({
  completedTourIds: z.array(z.string()),
  skippedTourIds: z.array(z.string()),
  completedStepIds: z.array(z.string()),
});

export type TourStorageData = z.infer<typeof tourStorageDataSchema>;

export type PopoverSide = 'top' | 'right' | 'bottom' | 'left' | 'auto';
export type PopoverAlign = 'start' | 'center' | 'end';

export interface TourStepConfig {
  readonly id: string;
  readonly targetSelector: string;
  readonly titleKey: string;
  readonly descriptionKey: string;
  readonly side?: PopoverSide;
  readonly align?: PopoverAlign;
  readonly stagePadding?: number;
  readonly stageRadius?: number;
  readonly progressText?: string;
}

export interface TourDefinition {
  readonly id: string;
  readonly steps: readonly TourStepConfig[];
  readonly showProgress?: boolean;
  readonly allowClose?: boolean;
  readonly overlayOpacity?: number;
}

export interface StartTourOptions {
  readonly stepId?: string;
  readonly stepIndex?: number;
  readonly force?: boolean;
}

export interface UseProductTourOptions {
  readonly autoStart?: boolean;
  readonly stepId?: string;
  readonly delayMs?: number;
  readonly onComplete?: () => void;
  readonly onSkip?: () => void;
}

export interface UseProductTourResult {
  readonly startTour: (options?: StartTourOptions) => Promise<boolean>;
  readonly isCompleted: boolean;
  readonly isTourDone: (tourId?: string) => boolean;
  readonly isStepDone: (stepId: string, tourId?: string) => boolean;
  readonly resetTour: () => Promise<void>;
  readonly isActive: boolean;
}
