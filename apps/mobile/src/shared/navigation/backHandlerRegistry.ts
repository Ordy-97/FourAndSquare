export type BackHandler = () => boolean;

interface BackHandlerEntry {
  readonly id: string;
  readonly handler: BackHandler;
}

const stack: BackHandlerEntry[] = [];

export function registerBackHandler(id: string, handler: BackHandler): () => void {
  const existingIdx = stack.findIndex((entry) => entry.id === id);
  if (existingIdx >= 0) {
    stack.splice(existingIdx, 1);
  }
  stack.push({ id, handler });
  return () => {
    const idx = stack.findIndex((entry) => entry.id === id);
    if (idx >= 0) stack.splice(idx, 1);
  };
}

export function runTopBackHandler(): boolean {
  for (let i = stack.length - 1; i >= 0; i -= 1) {
    const entry = stack[i];
    if (entry && entry.handler()) return true;
  }
  return false;
}

export function clearBackHandlersForTest(): void {
  stack.length = 0;
}

export type BackButtonAction = 'handler' | 'close_dialog' | 'navigate_back' | 'exit_app';

export interface BackButtonContext {
  readonly hasActiveHandler: boolean;
  readonly hasOpenDomDialog: boolean;
  readonly pathname: string;
}

export function resolveBackButtonAction(ctx: BackButtonContext): BackButtonAction {
  if (ctx.hasActiveHandler) return 'handler';
  if (ctx.hasOpenDomDialog) return 'close_dialog';
  if (ctx.pathname !== '/' && ctx.pathname !== '') return 'navigate_back';
  return 'exit_app';
}
