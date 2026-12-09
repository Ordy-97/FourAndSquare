import { useEffect, useRef } from 'react';
import { registerBackHandler, type BackHandler } from './backHandlerRegistry.js';

export function useRegisterBackHandler(id: string, handler: BackHandler, enabled = true): void {
  const handlerRef = useRef(handler);
  handlerRef.current = handler;

  useEffect(() => {
    if (!enabled) return;
    return registerBackHandler(id, () => handlerRef.current());
  }, [enabled, id]);
}
