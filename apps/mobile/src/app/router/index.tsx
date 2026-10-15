import type { ReactNode } from 'react';

interface RouterOutletProps {
  readonly children: ReactNode;
}

export function AppRouter({ children }: RouterOutletProps): ReactNode {
  return <>{children}</>;
}
