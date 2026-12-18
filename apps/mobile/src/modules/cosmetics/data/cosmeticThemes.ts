const GRID_THEME_TO_CHAPTER: Readonly<Record<string, string>> = {
  grid_ch1_night: 'chapter-1',
  grid_ch2_bastion: 'chapter-2',
  grid_ch3_ripple: 'chapter-3',
  grid_ch4_merchant: 'chapter-4',
  grid_ch5_frost: 'chapter-5',
  grid_ch6_tide: 'chapter-6',
  grid_ch7_alliance: 'chapter-7',
  grid_ch8_zenith: 'chapter-8',
};

const FRAME_TO_ACCENT_VAR: Readonly<Record<string, string>> = {
  frame_ch1_ink: 'var(--mui-palette-chapters-chapter-1-accent)',
  frame_ch2_brick: 'var(--mui-palette-chapters-chapter-2-accent)',
  frame_ch3_verdant: 'var(--mui-palette-chapters-chapter-3-accent)',
  frame_ch4_amber: 'var(--mui-palette-chapters-chapter-4-accent)',
  frame_ch5_crystal: 'var(--mui-palette-chapters-chapter-5-accent)',
  frame_ch6_lagoon: 'var(--mui-palette-chapters-chapter-6-accent)',
  frame_ch7_copper: 'var(--mui-palette-chapters-chapter-7-accent)',
  frame_ch8_aether: 'var(--mui-palette-chapters-chapter-8-accent)',
  frame_league_point: 'var(--mui-palette-text-secondary)',
  frame_league_segment: 'var(--mui-palette-info-main)',
  frame_league_coin: 'var(--mui-palette-success-main)',
  frame_league_carre: 'var(--mui-palette-primary-main)',
  frame_league_grille: 'var(--mui-palette-secondary-main)',
  frame_league_maitre: 'var(--fas-cosmetic-legendary-accent)',
};

export function resolveGridThemeChapter(gridThemeId: string | null | undefined): string | null {
  if (!gridThemeId) return null;
  return GRID_THEME_TO_CHAPTER[gridThemeId] ?? null;
}

export function resolveFrameAccentColor(frameId: string | null | undefined): string {
  if (!frameId) return 'var(--mui-palette-divider)';
  return FRAME_TO_ACCENT_VAR[frameId] ?? 'var(--mui-palette-primary-main)';
}
