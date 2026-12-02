export interface StoreReviewPort {
  request(): Promise<void>;
}

/**
 * TODO(spec): P10 — Brancher l'adaptateur natif Store Review
 * (`@capacitor-community/in-app-review` / SKStoreReviewController / Google Play In-App Review)
 * lors de l'intégration Capacitor Android/iOS (hors périmètre PWA).
 */
export const TODO_SPEC_P10_STORE_REVIEW = 'P10: native StoreReviewPort adapter pending Capacitor';

export function createNoopStoreReviewAdapter(): StoreReviewPort {
  return {
    async request(): Promise<void> {
      // No-op in PWA; native implementation scheduled for P10.
    },
  };
}

let activeStoreReviewPort: StoreReviewPort = createNoopStoreReviewAdapter();

export function getStoreReviewPort(): StoreReviewPort {
  return activeStoreReviewPort;
}

export function setStoreReviewPort(port: StoreReviewPort): void {
  activeStoreReviewPort = port;
}

export function resetStoreReviewPort(): void {
  activeStoreReviewPort = createNoopStoreReviewAdapter();
}
