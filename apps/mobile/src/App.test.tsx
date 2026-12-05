import { describe, expect, it } from 'vitest';
import { theme } from './app/theme/index.js';
import { resources } from './shared/i18n/resources.js';
import { ONLINE_UNLOCK_XP, useEconomyStore } from './modules/economy/index.js';

describe('FourAndSquare Mobile Theme and Configuration', () => {
  it('configures brand colors: primary #2E3192, secondary #F2594B, background #FDFDF8', () => {
    expect(theme.palette.primary.main).toBe('#2E3192');
    expect(theme.palette.secondary.main).toBe('#F2594B');
    expect(theme.palette.background.default).toBe('#FDFDF8');
    expect(theme.palette.primary.main).not.toBe('#1976d2');
  });

  it('configures dark color scheme with custom brand palette, chapters, and bonuses', () => {
    const dark = theme.colorSchemes?.dark?.palette;
    expect(dark).toBeDefined();
    if (!dark) throw new Error('Expected dark palette to be defined');
    expect(dark.mode).toBe('dark');
    expect(dark.primary.main).toBe('#6E78FF');
    expect(dark.secondary.main).toBe('#FF7265');
    expect(dark.background.default).toBe('#0E111B');
    expect(dark.background.paper).toBe('#171C2B');
    expect(Object.keys(dark.chapters)).toHaveLength(8);
    expect(Object.keys(dark.bonuses)).toEqual(['hint', 'undo', 'hourglass', 'lock', 'replay']);
    expect(JSON.stringify(dark)).not.toContain('#1976d2');
  });

  it('configures Outfit for headings and Inter for body typography', () => {
    expect(theme.typography.fontFamily).toContain('Inter');
    expect(theme.typography.h1.fontFamily).toContain('Outfit');
    expect(theme.typography.h2.fontFamily).toContain('Outfit');
    expect(theme.typography.button.fontFamily).toContain('Outfit');
  });

  it('configures custom shape and components', () => {
    expect(theme.shape.borderRadius).toBe(14);
    expect(theme.components?.MuiButton).toBeDefined();
    expect(theme.components?.MuiAppBar).toBeDefined();
    expect(theme.components?.MuiBottomNavigation).toBeDefined();
    expect(theme.components?.MuiBottomNavigationAction).toBeDefined();
  });

  it('contains modular translations for all 5 tabs in fr and en', () => {
    expect(resources.fr.translation.nav.map).toBe('Carte');
    expect(resources.fr.translation.nav.online).toBe('En ligne');
    expect(resources.fr.translation.nav.arena).toBe('Arène');
    expect(resources.fr.translation.nav.lounge).toBe('Partie libre');
    expect(resources.fr.translation.nav.season).toBe('Saison');
    expect(resources.fr.translation.nav.shop).toBe('Boutique');

    expect(resources.en.translation.nav.map).toBe('Map');
    expect(resources.en.translation.nav.online).toBe('Online');
    expect(resources.en.translation.nav.arena).toBe('Arena');
    expect(resources.en.translation.nav.lounge).toBe('Free Play');
    expect(resources.en.translation.nav.season).toBe('Season');
    expect(resources.en.translation.nav.shop).toBe('Shop');
  });

  it('validates French locale contains accented characters and ligatures (é, è, à, ç, œ)', () => {
    const frStrings = JSON.stringify(resources.fr);
    expect(frStrings).toContain('é');
    expect(frStrings).toContain('è');
    expect(frStrings).toContain('à');
    expect(frStrings).toContain('ç');
    expect(frStrings).toContain('œ');
  });

  it('locks arena until Chapter 3 is finished or ONLINE_UNLOCK_XP (2530) is reached', async () => {
    const store = useEconomyStore.getState();
    await store.reset();
    expect(store.requiredArenaXp).toBe(ONLINE_UNLOCK_XP);
    expect(store.requiredArenaXp).toBe(2530);

    await store.setXp(0);
    expect(useEconomyStore.getState().isArenaUnlocked).toBe(false);

    await store.setXp(1500);
    expect(useEconomyStore.getState().isArenaUnlocked).toBe(false);

    await store.setXp(2530);
    expect(useEconomyStore.getState().isArenaUnlocked).toBe(true);

    await store.toggleDevXp();
    expect(useEconomyStore.getState().isArenaUnlocked).toBe(false);

    await store.toggleDevXp();
    expect(useEconomyStore.getState().isArenaUnlocked).toBe(true);
  });
});
