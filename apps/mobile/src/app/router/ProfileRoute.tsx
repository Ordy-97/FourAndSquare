import { useEffect, useState, type ReactNode } from 'react';
import { Navigate } from 'react-router';
import { loadArenaSession } from '../../modules/arena/index.js';
import { ProfileScreen } from '../../modules/cosmetics/index.js';
import { isFeatureEnabled } from '../../shared/config/index.js';

export function ProfileRoute(): ReactNode {
  const [arenaIdentity, setArenaIdentity] = useState<{
    readonly pseudo: string | null;
    readonly seed: string | null;
  }>({ pseudo: null, seed: null });

  useEffect(() => {
    void loadArenaSession().then((arena) => {
      if (arena) setArenaIdentity({ pseudo: arena.pseudo, seed: arena.avatarSeed });
    });
  }, []);

  if (!isFeatureEnabled('cosmetics')) return <Navigate to="/" replace />;
  return <ProfileScreen arenaPseudo={arenaIdentity.pseudo} arenaAvatarSeed={arenaIdentity.seed} />;
}
