import { useEffect, type ReactNode } from 'react';
import { StatusBar, Style } from '@capacitor/status-bar';
import { ThemeProvider, useColorScheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { useSettingsStore } from '../../modules/settings/index.js';
import { analyticsService } from '../../services/analyticsService.js';
import { isNativePlatform } from '../../shared/platform/index.js';
import { runSanctuaryCatchupMigration } from '../../modules/adventure/index.js';
import { THEME_META_COLORS, theme } from '../theme/index.js';

interface AppProvidersProps {
  readonly children: ReactNode;
}

function ThemeModeSync(): null {
  const themeMode = useSettingsStore((s) => s.themeMode);
  const { mode, systemMode, setMode } = useColorScheme();

  useEffect(() => {
    setMode(themeMode);
  }, [themeMode, setMode]);

  useEffect(() => {
    const effective = mode ?? themeMode;
    const resolved =
      effective === 'dark' || (effective === 'system' && systemMode === 'dark') ? 'dark' : 'light';
    if (typeof document === 'undefined') return;
    document.documentElement.style.colorScheme = resolved;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute('content', THEME_META_COLORS[resolved]);
    }
    if (isNativePlatform()) {
      void StatusBar.setStyle({
        style: resolved === 'dark' ? Style.Dark : Style.Light,
      }).catch(() => undefined);
      void StatusBar.setBackgroundColor({ color: THEME_META_COLORS[resolved] }).catch(
        () => undefined,
      );
    }
  }, [mode, systemMode, themeMode]);

  return null;
}

function AnalyticsBootstrap(): null {
  useEffect(() => {
    analyticsService.bootstrapAnalytics();
    void runSanctuaryCatchupMigration();
  }, []);
  return null;
}

export function AppProviders({ children }: AppProvidersProps): ReactNode {
  const defaultMode = useSettingsStore.getState().themeMode;
  return (
    <ThemeProvider theme={theme} defaultMode={defaultMode} noSsr storageManager={null}>
      <ThemeModeSync />
      <AnalyticsBootstrap />
      <CssBaseline />
      {children}
    </ThemeProvider>
  );
}
