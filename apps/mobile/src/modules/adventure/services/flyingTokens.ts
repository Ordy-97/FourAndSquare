import { computeFlightPlan } from './flightPlan.js';

export interface FlyingTokensOptions {
  readonly onLanded: () => void;
  readonly onComplete: () => void;
}

function createTokenElement(type: 'star' | 'coin'): HTMLElement {
  const el = document.createElement('div');
  el.style.position = 'fixed';
  el.style.width = '24px';
  el.style.height = '24px';
  el.style.pointerEvents = 'none';
  el.style.zIndex = '99999';
  el.style.display = 'flex';
  el.style.alignItems = 'center';
  el.style.justifyContent = 'center';

  if (type === 'star') {
    el.innerHTML =
      '<svg viewBox="0 0 24 24" width="22" height="22" fill="#ffb300"><path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"/></svg>';
  } else {
    el.innerHTML =
      '<svg viewBox="0 0 24 24" width="22" height="22" fill="#f59e0b"><circle cx="12" cy="12" r="10" stroke="#d97706" stroke-width="2"/><text x="12" y="16" font-size="12" font-weight="bold" text-anchor="middle" fill="#78350f">¢</text></svg>';
  }
  return el;
}

function launchSingleToken(
  sourceEl: Element,
  targetEl: Element,
  type: 'star' | 'coin',
  container: HTMLElement,
): Promise<void> {
  const plan = computeFlightPlan(
    sourceEl.getBoundingClientRect(),
    targetEl.getBoundingClientRect(),
  );
  const token = createTokenElement(type);
  token.style.left = `${plan.startX - 12}px`;
  token.style.top = `${plan.startY - 12}px`;
  container.appendChild(token);

  const anim = token.animate([...plan.keyframes], {
    duration: plan.durationMs,
    easing: plan.easing,
    fill: 'forwards',
  });

  return new Promise((resolve) => {
    anim.onfinish = () => {
      token.remove();
      resolve();
    };
    anim.oncancel = () => {
      token.remove();
      resolve();
    };
  });
}

export function launchFlyingTokens(options: FlyingTokensOptions): () => void {
  const starSrc = document.querySelector('[data-testid="result-stars-row"]');
  const coinSrc = document.querySelector('[data-testid="result-coins-pill"]');
  const starTarget = document.querySelector('[data-testid="economy-stars-indicator"]');
  const coinTarget = document.querySelector('[data-testid="economy-coins-indicator"]');

  if (!starTarget || !coinTarget || (!starSrc && !coinSrc)) {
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

  const promises: Promise<void>[] = [];
  if (starSrc) promises.push(launchSingleToken(starSrc, starTarget, 'star', container));
  if (coinSrc) promises.push(launchSingleToken(coinSrc, coinTarget, 'coin', container));

  let cancelled = false;
  void Promise.all(promises).then(() => {
    if (cancelled) return;
    options.onLanded();
    setTimeout(() => {
      container.remove();
      options.onComplete();
    }, 200);
  });

  return () => {
    cancelled = true;
    container.remove();
  };
}
