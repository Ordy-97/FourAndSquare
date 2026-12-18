import { useEffect, useState, type ReactNode } from 'react';
import { useNavigate } from 'react-router';
import Alert from '@mui/material/Alert';
import Snackbar from '@mui/material/Snackbar';
import Stack from '@mui/material/Stack';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';
import Typography from '@mui/material/Typography';
import { useTranslation } from 'react-i18next';
import { AppScreen } from '../../../shared/ui/index.js';
import { useAccountStore } from '../../account/index.js';
import { useEconomy } from '../../economy/index.js';
import { getCosmeticCatalog } from '../data/catalogLoader.js';
import type { CosmeticCatalogItem, CosmeticType } from '../model/schema.js';
import { useCosmeticsStore } from '../store/cosmeticsStore.js';
import { CosmeticCollectionGrid } from './CosmeticCollectionGrid.js';
import { ProfileHeaderCard } from './ProfileHeaderCard.js';

const CATEGORY_TABS: readonly { readonly type: CosmeticType; readonly labelKey: string }[] = [
  { type: 'frame', labelKey: 'cosmetics.slots.frame' },
  { type: 'title', labelKey: 'cosmetics.slots.title' },
  { type: 'badge', labelKey: 'cosmetics.slots.badges' },
  { type: 'gridTheme', labelKey: 'cosmetics.slots.gridTheme' },
  { type: 'mascotAccessory', labelKey: 'cosmetics.slots.mascot' },
];

function ProfileCategoryTabs({
  value,
  onChange,
}: {
  readonly value: CosmeticType;
  readonly onChange: (next: CosmeticType) => void;
}): ReactNode {
  const { t } = useTranslation();
  return (
    <Tabs
      value={value}
      onChange={(_, v: CosmeticType) => onChange(v)}
      variant="scrollable"
      scrollButtons="auto"
    >
      {CATEGORY_TABS.map((c) => (
        <Tab
          key={c.type}
          value={c.type}
          label={t(c.labelKey)}
          data-testid={`profile-tab-${c.type}`}
        />
      ))}
    </Tabs>
  );
}

function useProfileController() {
  const { data, load, toggleEquip } = useCosmeticsStore();
  const sessionUserId = useAccountStore((s) => s.session?.userId ?? null);
  const [slotFullOpen, setSlotFullOpen] = useState(false);
  useEffect(() => {
    void load();
  }, [load]);

  const handleToggle = (item: CosmeticCatalogItem) => {
    void toggleEquip(item, sessionUserId).then((res) => {
      if (!res.ok && res.reason === 'slot_full') setSlotFullOpen(true);
    });
  };
  return {
    data,
    sessionUserId,
    slotFullOpen,
    closeSlotFull: () => setSlotFullOpen(false),
    handleToggle,
  };
}

function SlotFullSnackbar({
  open,
  onClose,
}: {
  readonly open: boolean;
  readonly onClose: () => void;
}): ReactNode {
  const { t } = useTranslation();
  return (
    <Snackbar open={open} autoHideDuration={3000} onClose={onClose}>
      <Alert severity="info" onClose={onClose}>
        {t('cosmetics.badgesFullHint')}
      </Alert>
    </Snackbar>
  );
}

export function ProfileScreen({
  arenaPseudo = null,
  arenaAvatarSeed = null,
}: {
  readonly arenaPseudo?: string | null;
  readonly arenaAvatarSeed?: string | null;
} = {}): ReactNode {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { data, sessionUserId, slotFullOpen, closeSlotFull, handleToggle } = useProfileController();
  const { xp, totalStars } = useEconomy();
  const [tab, setTab] = useState<CosmeticType>('frame');
  const catalog = getCosmeticCatalog();

  return (
    <AppScreen>
      <Stack spacing={2} pb={3} data-testid="profile-screen">
        <ProfileHeaderCard
          data={data}
          displayName={arenaPseudo?.trim() || t('cosmetics.defaultPlayerName')}
          avatarSeed={sessionUserId ?? arenaAvatarSeed ?? 'local-player'}
          xp={xp}
          totalStars={totalStars}
          ownedCount={Object.keys(data.owned).length}
          totalCount={catalog.length}
          onBack={() => void navigate(-1)}
        />
        <Typography variant="caption" color="text.secondary">
          {t('cosmetics.tapToEquip')}
        </Typography>
        <ProfileCategoryTabs value={tab} onChange={setTab} />
        <CosmeticCollectionGrid
          items={catalog.filter((i) => i.type === tab)}
          data={data}
          onToggle={handleToggle}
        />
      </Stack>
      <SlotFullSnackbar open={slotFullOpen} onClose={closeSlotFull} />
    </AppScreen>
  );
}
