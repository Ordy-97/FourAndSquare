import type { BrowserContext, Route } from '@playwright/test';

interface StoredMockTransfer {
  readonly packet: Record<string, unknown>;
  consumed: boolean;
}

const CODES = ['K7M2QX', 'R4T9WP', 'H8N3BV', 'D5J6YC', 'P2W9ZM'];

async function fulfillJson(route: Route, status: number, body: unknown): Promise<void> {
  await route.fulfill({
    status,
    contentType: 'application/json',
    body: JSON.stringify(body),
  });
}

async function handleRouteRequest(
  route: Route,
  store: Map<string, StoredMockTransfer>,
  nextCode: () => string,
): Promise<void> {
  const body = route.request().postDataJSON() as Record<string, unknown>;
  if (body.action === 'create') {
    const code = nextCode();
    store.set(code, { packet: body.packet as Record<string, unknown>, consumed: false });
    await fulfillJson(route, 200, {
      code,
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
    });
    return;
  }

  const rawCode = typeof body.code === 'string' ? body.code.trim().toUpperCase() : '';
  const entry = store.get(rawCode);
  if (!entry || entry.consumed) {
    await fulfillJson(route, 404, { error: 'INVALID_OR_EXPIRED_CODE' });
    return;
  }
  entry.consumed = true;
  await fulfillJson(route, 200, { packet: entry.packet });
}

export function installMockSaveTransferBackend() {
  const store = new Map<string, StoredMockTransfer>();
  let seq = 0;
  const nextCode = () => {
    const code = CODES[seq % CODES.length] ?? `A${seq}B2C3`;
    seq += 1;
    return code;
  };

  async function attachToContext(context: BrowserContext): Promise<void> {
    await context.route('**/functions/v1/save-transfer', (route) =>
      handleRouteRequest(route, store, nextCode),
    );
  }

  return { attachToContext };
}

export function mockStandaloneDisplayMode(): void {
  const origMatchMedia = window.matchMedia.bind(window);
  window.matchMedia = (query: string) => {
    if (query === '(display-mode: standalone)') {
      return {
        matches: true,
        media: query,
        onchange: null,
        addListener: () => {},
        removeListener: () => {},
        addEventListener: () => {},
        removeEventListener: () => {},
        dispatchEvent: () => false,
      } as MediaQueryList;
    }
    return origMatchMedia(query);
  };
}
