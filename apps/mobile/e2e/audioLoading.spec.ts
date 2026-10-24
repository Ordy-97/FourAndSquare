import { expect, test } from '@playwright/test';

interface FasDebugWindow {
  readonly audioContextState: string;
  readonly soundStates: Record<string, string>;
  readonly soundUrls: Record<string, string>;
  pointToClient(col: number, row: number): { x: number; y: number } | null;
}

test.describe('Audio Pipeline E2E - Loading', () => {
  test('(a) no console warning or error on page load', async ({ page }) => {
    const consoleIssues: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'warning' || msg.type() === 'error') {
        const text = msg.text();
        // AudioContext warning triggered by early audio preloading at app launch.
        // Explicitly ignored: immediate sound reactivity vs browser autoplay warning.
        // See docs/adr/0005-audio-preload.md.
        const isAudioContextAutoplayWarning =
          text.includes('The AudioContext was not allowed to start') &&
          text.includes('user gesture');
        if (!isAudioContextAutoplayWarning) {
          consoleIssues.push(`[${msg.type()}] ${text}`);
        }
      }
    });

    await page.goto('/#/dev/board');
    await page.waitForSelector('canvas');
    expect(consoleIssues).toEqual([]);
  });

  test('(b) each manifest audio file fetches audio MIME type and decodes successfully', async ({
    page,
  }) => {
    await page.goto('/#/dev/board');
    await page.waitForSelector('canvas');

    const results = await page.evaluate(async () => {
      const debug = (window as unknown as { __FAS_DEBUG__: FasDebugWindow }).__FAS_DEBUG__;
      const urls = debug.soundUrls;
      const Ctx =
        window.OfflineAudioContext ||
        (window as unknown as { webkitOfflineAudioContext: typeof OfflineAudioContext })
          .webkitOfflineAudioContext;
      const offlineCtx = new Ctx(1, 44100, 44100);
      const out: Array<{
        key: string;
        ok: boolean;
        contentType: string;
        size: number;
        decoded: boolean;
      }> = [];

      for (const [key, url] of Object.entries(urls)) {
        const res = await fetch(url);
        const contentType = res.headers.get('content-type') ?? '';
        const buffer = await res.arrayBuffer();
        let decoded = false;
        try {
          const audioBuffer = await offlineCtx.decodeAudioData(buffer.slice(0));
          decoded = audioBuffer.duration > 0;
        } catch {
          decoded = false;
        }
        out.push({ key, ok: res.ok, contentType, size: buffer.byteLength, decoded });
      }
      return out;
    });

    expect(results).toHaveLength(10);
    for (const r of results) {
      expect(r.ok, `Fetch failed for ${r.key}`).toBe(true);
      expect(r.contentType.startsWith('audio/'), `${r.key} MIME: ${r.contentType}`).toBe(true);
      expect(r.size, `${r.key} size > 0`).toBeGreaterThan(0);
      expect(r.decoded, `${r.key} decodeAudioData failed`).toBe(true);
    }
  });

  test('(d) all manifest sounds transition to loaded state in less than 3 seconds', async ({
    page,
  }) => {
    await page.goto('/#/dev/board');
    await page.waitForSelector('canvas');

    const pt = await page.evaluate(() =>
      (window as unknown as { __FAS_DEBUG__: FasDebugWindow }).__FAS_DEBUG__.pointToClient(0, 0),
    );
    if (pt) await page.mouse.click(pt.x, pt.y);

    await page.waitForFunction(
      () => {
        const debug = (window as unknown as { __FAS_DEBUG__: FasDebugWindow }).__FAS_DEBUG__;
        const values = Object.values(debug?.soundStates ?? {});
        return values.length === 10 && values.every((s) => s === 'loaded');
      },
      { timeout: 3000 },
    );

    const howlerStates = await page.evaluate(() => {
      const howler = (window as unknown as { Howler: { _howls: Array<{ state: () => string }> } })
        .Howler;
      return howler?._howls?.map((h) => h.state()) ?? [];
    });
    expect(howlerStates).toHaveLength(10);
    expect(howlerStates.every((s) => s === 'loaded')).toBe(true);
  });
});
