// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { I18nextProvider } from 'react-i18next';
import { createTheme } from '@mui/material/styles';
import { i18n } from '../../../shared/i18n/index.js';
import { createMemoryStorage } from '../../../shared/storage/index.js';
import { MascotAvatar } from '../../../shared/ui/index.js';
import { darkPalette } from '../../../app/theme/darkPalette.js';
import { buildBoardPalette } from '../../board/hooks/useBoardPalette.js';
import {
  getCosmeticsService,
  resolveFrameAccentColor,
  resolveGridThemeChapter,
  setCosmeticsStoragePort,
  useCosmeticsStore,
} from '../index.js';
import { findCatalogItem } from '../data/catalogLoader.js';

describe('Cosmetics real in-app visual integration', () => {
  beforeEach(() => {
    setCosmeticsStoragePort(createMemoryStorage());
    useCosmeticsStore.getState().reset();
  });

  afterEach(() => {
    useCosmeticsStore.getState().reset();
  });

  it('resolves grid themes to chapter board palette with custom backdrop', () => {
    expect(resolveGridThemeChapter('grid_ch2_bastion')).toBe('chapter-2');
    expect(resolveFrameAccentColor('frame_league_maitre')).toBe(
      'var(--fas-cosmetic-legendary-accent)',
    );

    const theme = createTheme({ palette: darkPalette });
    const base = buildBoardPalette(theme, 'dark', null);
    const themed = buildBoardPalette(theme, 'dark', 'grid_ch2_bastion');
    expect(base.boardBackdrop).toBeUndefined();
    expect(themed.boardBackdrop).toBeDefined();
    expect(themed.gridLine).not.toBe(base.gridLine);
  });

  it('propagates equipped mascotAccessory directly to MascotAvatar everywhere', async () => {
    const svc = getCosmeticsService();
    await svc.grantCosmetic('acc_ch1_spyglass', 'sanctuary');
    const item = findCatalogItem('acc_ch1_spyglass');
    expect(item).toBeDefined();
    if (!item) return;

    await useCosmeticsStore.getState().toggleEquip(item);
    render(
      <I18nextProvider i18n={i18n}>
        <MascotAvatar expression="happy" />
      </I18nextProvider>,
    );
    expect(screen.getByTestId('mascot-avatar').getAttribute('data-accessory')).toBe(
      'acc_ch1_spyglass',
    );
    expect(screen.getByTestId('mascot-equipped-accessory')).toBeDefined();
  });
});
