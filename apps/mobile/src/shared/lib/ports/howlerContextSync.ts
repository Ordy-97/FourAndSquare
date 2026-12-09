import { Howler } from 'howler';

const GESTURE_EVENTS = ['pointerdown', 'touchstart', 'mousedown', 'click', 'keydown'] as const;

interface HowlerInternal {
  state?: string;
  _muted?: boolean;
  _mobileUnloaded?: boolean;
  _howls?: Array<{
    _playLock?: boolean;
    _emit(event: string): void;
  }>;
}

export function preventHowlerUnload(): void {
  if (typeof Howler !== 'undefined') {
    (Howler as unknown as HowlerInternal)._mobileUnloaded = true;
  }
}

export function syncHowlerState(): void {
  if (typeof Howler === 'undefined' || !Howler.ctx) return;
  const internal = Howler as unknown as HowlerInternal;
  const isRunning = Howler.ctx.state === 'running';
  internal.state = Howler.ctx.state;
  if (isRunning && internal._howls) {
    for (const howl of internal._howls) {
      howl._playLock = false;
      howl._emit('resume');
    }
  }
}

export function unlockWebAudioHardware(): void {
  if (typeof Howler === 'undefined' || !Howler.ctx) return;
  try {
    if (Howler.ctx.state === 'suspended') {
      void Howler.ctx.resume().then(() => {
        syncHowlerState();
      });
    } else {
      syncHowlerState();
    }
    const scratch = Howler.ctx.createBuffer(1, 1, 22050);
    const source = Howler.ctx.createBufferSource();
    source.buffer = scratch;
    source.connect(Howler.ctx.destination);
    source.start(0);
  } catch {
    // Hardware audio unlock best effort
  }
}

export function setupGlobalGestureUnlock(onGesture: () => void): void {
  if (typeof document === 'undefined') return;
  const handle = () => {
    unlockWebAudioHardware();
    onGesture();
  };
  for (const ev of GESTURE_EVENTS) {
    document.addEventListener(ev, handle, { capture: true, passive: true });
  }
}

export function isHowlerMutedGlobally(): boolean {
  return typeof Howler !== 'undefined' && Boolean((Howler as unknown as HowlerInternal)._muted);
}

export function suspendHowlerAudioContext(): void {
  if (typeof Howler === 'undefined' || !Howler.ctx) return;
  if (Howler.ctx.state === 'running') {
    void Howler.ctx.suspend().catch(() => undefined);
  }
}

export function resumeHowlerAudioContext(): void {
  if (typeof Howler === 'undefined' || !Howler.ctx) return;
  if (Howler.ctx.state === 'suspended') {
    void Howler.ctx
      .resume()
      .then(() => syncHowlerState())
      .catch(() => undefined);
  }
}
