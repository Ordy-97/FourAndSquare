import { isReducedMotionPreferred } from '../../board/index.js';
import { computeFlightPlan } from './flightPlan.js';

export interface FlyingTokensOptions {
  readonly sourceElement?: Element | null;
  readonly onLanded: () => void;
  readonly onComplete: () => void;
}

interface TokenBurst {
  readonly target: Element;
  readonly type: 'star' | 'coin';
  readonly delay: number;
}

function createTokenElement(type: 'star' | 'coin'): HTMLElement {
  const el = document.createElement('div');
  el.style.position = 'fixed';
  el.style.width = '26px';
  el.style.height = '26px';
  el.style.pointerEvents = 'none';
  el.style.zIndex = '99999';
  el.style.display = 'flex';
  el.style.alignItems = 'center';
  el.style.justifyContent = 'center';
  el.style.filter = 'drop-shadow(0 2px 6px rgba(245, 158, 11, 0.65))';

  if (type === 'star') {
    el.innerHTML =
      '<svg viewBox="0 0 24 24" width="24" height="24" fill="#ffb300"><path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"/></svg>';
  } else {
    el.innerHTML =
      '<svg viewBox="0 0 24 24" width="24" height="24" fill="#f59e0b"><circle cx="12" cy="12" r="10" stroke="#b45309" stroke-width="2"/><text x="12" y="16" font-size="12" font-weight="bold" text-anchor="middle" fill="#78350f">¢</text></svg>';
  }
  return el;
}

const REVEAL_HOLD_MS = 220;

interface SingleTokenParams {
  readonly sourceEl: Element;
  readonly burst: TokenBurst;
  readonly index: number;
  readonly total: number;
  readonly container: HTMLElement;
}

function revealTokenAtSource(p: SingleTokenParams) {
  const plan = computeFlightPlan(
    p.sourceEl.getBoundingClientRect(),
    p.burst.target.getBoundingClientRect(),
  );
  const spreadX = (p.index - (p.total - 1) / 2) * 14;
  const spreadY = p.index % 2 === 0 ? -10 : 8;
  const token = createTokenElement(p.burst.type);
  token.style.left = `${plan.startX - 13 + spreadX}px`;
  token.style.top = `${plan.startY - 13 + spreadY}px`;
  token.style.opacity = '1';
  token.animate([{ transform: 'scale(0.55)' }, { transform: 'scale(1)' }], {
    duration: 150,
    easing: 'ease-out',
    fill: 'forwards',
  });
  p.container.appendChild(token);
  return { token, plan };
}

function launchSingleToken(p: SingleTokenParams): Promise<void> {
  const { token, plan } = revealTokenAtSource(p);
  return new Promise((resolve) => {
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      token.remove();
      resolve();
    };
    setTimeout(() => {
      const anim = token.animate([...plan.keyframes], {
        duration: plan.durationMs,
        easing: plan.easing,
        fill: 'forwards',
      });
      anim.onfinish = finish;
      anim.oncancel = finish;
      setTimeout(finish, plan.durationMs + 50);
    }, REVEAL_HOLD_MS + p.burst.delay);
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

  const bursts: readonly TokenBurst[] = [
    { type: 'coin', target: coinTarget, delay: 0 },
    { type: 'star', target: starTarget, delay: 60 },
    { type: 'coin', target: coinTarget, delay: 120 },
    { type: 'star', target: starTarget, delay: 180 },
    { type: 'coin', target: coinTarget, delay: 240 },
  ];

  let cancelled = false;
  const promises = bursts.map((burst, index) =>
    launchSingleToken({ sourceEl: source, burst, index, total: bursts.length, container }),
  );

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
