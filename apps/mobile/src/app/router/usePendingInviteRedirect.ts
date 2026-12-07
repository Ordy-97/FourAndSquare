import { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { capturePendingInviteRoom, getPendingInviteRoom } from '../../shared/invite/index.js';

export function usePendingInviteRedirect(): void {
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    capturePendingInviteRoom();
    const pending = getPendingInviteRoom();
    if (!pending) return;
    if (location.pathname.startsWith('/online') || location.pathname.startsWith('/arena/play')) {
      return;
    }
    void navigate(`/online?join=${pending}&invite=1`, { replace: true });
  }, [location.pathname, navigate]);
}
