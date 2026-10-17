import { useEffect, useState, type RefObject } from 'react';

export interface ContainerSize {
  readonly width: number;
  readonly height: number;
}

export function useContainerSize(ref: RefObject<HTMLElement | null>): ContainerSize {
  const [size, setSize] = useState<ContainerSize>({ width: 0, height: 0 });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (el.clientWidth > 0 && el.clientHeight > 0) {
      setSize({
        width: Math.round(el.clientWidth),
        height: Math.round(el.clientHeight),
      });
    }

    const observer = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const { width, height } = entry.contentRect;
      setSize({
        width: Math.round(width),
        height: Math.round(height),
      });
    });

    observer.observe(el);
    return () => {
      observer.disconnect();
    };
  }, [ref]);

  return size;
}
