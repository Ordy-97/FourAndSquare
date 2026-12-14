import { isReducedMotionPreferred } from '../../board/index.js';
import { computeFlightPlan } from './flightPlan.js';

export interface FlyingTokensOptions {
  readonly sourceElement?: Element | null;
  readonly stonesGained?: number;
  readonly chapterId?: string;
  readonly onLanded: () => void;
  readonly onComplete: () => void;
}

interface TokenBurst {
  readonly target: Element | null;
  readonly fallbackRect?:
    | DOMRect
    | {
        readonly left: number;
        readonly top: number;
        readonly width: number;
        readonly height: number;
      };
  readonly type: 'star' | 'coin' | 'stone';
  readonly delay: number;
}

const STONE_SVG =
  '<svg viewBox="0 0 24 24" width="24" height="24"><rect x="4.5" y="4.5" width="15" height="15" rx="2.5" fill="#ffffff" stroke="#475569" stroke-width="1.6"/><circle cx="5" cy="5" r="2.3" fill="#FFA41B"/><circle cx="19" cy="5" r="2.3" fill="#FFA41B"/><circle cx="5" cy="19" r="2.3" fill="#FFA41B"/><circle cx="19" cy="19" r="2.3" fill="#FFA41B"/></svg>';

function createTokenElement(type: 'star' | 'coin' | 'stone'): HTMLElement {
  const el = document.createElement('div');
  el.style.position = 'fixed';
  el.style.width = type === 'stone' ? '34px' : '26px';
  el.style.height = type === 'stone' ? '34px' : '26px';
  el.style.pointerEvents = 'none';
  el.style.zIndex = '99999';
  el.style.display = 'flex';
  el.style.alignItems = 'center';
  el.style.justifyContent = 'center';
  el.style.borderRadius = '50%';
  el.style.filter = 'drop-shadow(0 2px 6px rgba(245, 158, 11, 0.65))';

  if (type === 'stone') {
    el.style.background = 'radial-gradient(circle, rgba(255, 164, 27, 0.36) 0%, transparent 72%)';
    el.innerHTML = STONE_SVG;
  } else if (type === 'star') {
    el.innerHTML =
      '<svg viewBox="0 0 24 24" width="24" height="24" fill="#ffb300"><path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"/></svg>';
  } else {
    el.innerHTML =
      '<svg viewBox="0 0 24 24" width="24" height="24" fill="#f59e0b"><circle cx="12" cy="12" r="10" stroke="#b45309" stroke-width="2"/><text x="12" y="16" font-size="12" font-weight="bold" text-anchor="middle" fill="#78350f">¢</text></svg>';
  }
  return el;
}

function resolveTargetRect(burst: TokenBurst) {
  if (burst.target) return burst.target.getBoundingClientRect();
  return (
    burst.fallbackRect ?? {
      left: window.innerWidth / 2,
      top: window.innerHeight - 80,
      width: 1,
      height: 1,
    }
  );
}

function launchSingleToken(
  sourceEl: Element,
  burst: TokenBurst,
  container: HTMLElement,
): Promise<void> {
  const plan = computeFlightPlan(sourceEl.getBoundingClientRect(), resolveTargetRect(burst));
  const half = burst.type === 'stone' ? 17 : 13;
  const token = createTokenElement(burst.type);
  token.style.left = `${plan.startX - half}px`;
  token.style.top = `${plan.startY - half}px`;
  token.style.opacity = '0';
  container.appendChild(token);

  return new Promise((resolve) => {
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      token.remove();
      resolve();
    };

    setTimeout(() => {
      token.style.opacity = '1';
      const anim = token.animate([...plan.keyframes], {
        duration: plan.durationMs,
        easing: plan.easing,
        fill: 'forwards',
      });
      anim.onfinish = finish;
      anim.oncancel = finish;
      setTimeout(finish, plan.durationMs + 50);
    }, burst.delay);
  });
}

function resolveFlightSource(sourceElement?: Element | null): Element | null {
  return (
    sourceElement ??
    document.querySelector('[data-testid="player-pawn"]') ??
    document.querySelector('[data-testid="result-stars-row"]') ??
    document.querySelector('[data-testid="adventure-map"]')
  );
}

function buildTokenBursts(
  starTarget: Element,
  coinTarget: Element,
  stonesGained?: number,
  chapterId?: string,
): TokenBurst[] {
  const bursts: TokenBurst[] = [
    { type: 'coin', target: coinTarget, delay: 0 },
    { type: 'star', target: starTarget, delay: 60 },
    { type: 'coin', target: coinTarget, delay: 120 },
    { type: 'star', target: starTarget, delay: 180 },
    { type: 'coin', target: coinTarget, delay: 240 },
  ];
  const stoneCount = Math.min(3, Math.max(0, stonesGained ?? 0));
  if (stoneCount <= 0) return bursts;
  const sanctuaryEl = chapterId ? document.querySelector(`[data-chapter-id="${chapterId}"]`) : null;
  const rawRect = sanctuaryEl?.getBoundingClientRect();
  const clampedTop = rawRect
    ? Math.min(rawRect.top + rawRect.height * 0.42, window.innerHeight - 64)
    : window.innerHeight - 64;
  for (let i = 0; i < stoneCount; i += 1) {
    const offsetX = (i - (stoneCount - 1) / 2) * 28;
    const x = (rawRect ? rawRect.left + rawRect.width / 2 : window.innerWidth / 2) + offsetX;
    bursts.push({
      type: 'stone',
      target: null,
      fallbackRect: { left: x, top: clampedTop, width: 1, height: 1 },
      delay: 70 + i * 90,
    });
  }
  return bursts;
}

export function launchFlyingTokens(options: FlyingTokensOptions): () => void {
  const source = resolveFlightSource(options.sourceElement);
  const starTarget = document.querySelector('[data-testid="economy-stars-indicator"]');
  const coinTarget = document.querySelector('[data-testid="economy-coins-indicator"]');

  if (isReducedMotionPreferred() || !source || !starTarget || !coinTarget) {
    options.onLanded();
    options.onComplete();
    return () => {};
  }

  const container = document.createElement('div');
  container.style.position = 'fixed';
  container.style.inset = '0';
  container.style.pointerEvents = 'none';
  container.style.zIndex = '99990';
  document.body.appendChild(container);

  const bursts = buildTokenBursts(starTarget, coinTarget, options.stonesGained, options.chapterId);

  let cancelled = false;
  const promises = bursts.map((b) => launchSingleToken(source, b, container));

  void Promise.all(promises).then(() => {
    if (cancelled) return;
    options.onLanded();
    setTimeout(() => {
      container.remove();
      options.onComplete();
    }, 150);
  });

  return () => {
    cancelled = true;
    container.remove();
  };
}
