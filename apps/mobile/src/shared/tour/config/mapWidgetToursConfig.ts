import type { TourDefinition } from '../model/types.js';

export const MAP_DAILY_TOUR_ID = 'map-daily-v1';
export const MAP_LEAGUE_TOUR_ID = 'map-league-v1';
export const MAP_SANCTUARY_TOUR_ID = 'map-sanctuary-v1';
export const MAP_CARNET_TOUR_ID = 'map-carnet-v1';
export const MAP_SHOP_TOUR_ID = 'map-shop-v1';

export const MAP_WIDGET_TOUR_IDS = [
  MAP_SANCTUARY_TOUR_ID,
  MAP_DAILY_TOUR_ID,
  MAP_LEAGUE_TOUR_ID,
  MAP_CARNET_TOUR_ID,
  MAP_SHOP_TOUR_ID,
] as const;

function makeSingleStepTour(params: {
  readonly id: string;
  readonly stepId: string;
  readonly selector: string;
  readonly titleKey: string;
  readonly descriptionKey: string;
  readonly side: 'left' | 'right';
}): TourDefinition {
  return {
    id: params.id,
    showProgress: false,
    allowClose: true,
    steps: [
      {
        id: params.stepId,
        targetSelector: params.selector,
        titleKey: params.titleKey,
        descriptionKey: params.descriptionKey,
        side: params.side,
        align: 'center',
        stagePadding: 6,
        stageRadius: 14,
      },
    ],
  };
}

export const MAP_WIDGET_TOURS_REGISTRY: Record<string, TourDefinition> = {
  [MAP_SANCTUARY_TOUR_ID]: makeSingleStepTour({
    id: MAP_SANCTUARY_TOUR_ID,
    stepId: 'map-sanctuary-step',
    selector: '[data-tour="map-sanctuary-card"]',
    titleKey: 'tour.mapWidgets.sanctuary.title',
    descriptionKey: 'tour.mapWidgets.sanctuary.description',
    side: 'left',
  }),
  [MAP_DAILY_TOUR_ID]: makeSingleStepTour({
    id: MAP_DAILY_TOUR_ID,
    stepId: 'map-daily-step',
    selector: '[data-tour="map-daily-card"]',
    titleKey: 'tour.mapWidgets.daily.title',
    descriptionKey: 'tour.mapWidgets.daily.description',
    side: 'right',
  }),
  [MAP_LEAGUE_TOUR_ID]: makeSingleStepTour({
    id: MAP_LEAGUE_TOUR_ID,
    stepId: 'map-league-step',
    selector: '[data-tour="map-league-card"]',
    titleKey: 'tour.mapWidgets.league.title',
    descriptionKey: 'tour.mapWidgets.league.description',
    side: 'right',
  }),
  [MAP_CARNET_TOUR_ID]: makeSingleStepTour({
    id: MAP_CARNET_TOUR_ID,
    stepId: 'map-carnet-step',
    selector: '[data-tour="map-carnet-card"]',
    titleKey: 'tour.mapWidgets.carnet.title',
    descriptionKey: 'tour.mapWidgets.carnet.description',
    side: 'left',
  }),
  [MAP_SHOP_TOUR_ID]: makeSingleStepTour({
    id: MAP_SHOP_TOUR_ID,
    stepId: 'map-shop-step',
    selector: '[data-tour="map-shop-card"]',
    titleKey: 'tour.mapWidgets.shop.title',
    descriptionKey: 'tour.mapWidgets.shop.description',
    side: 'left',
  }),
};
