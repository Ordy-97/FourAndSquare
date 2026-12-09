import { useEffect } from 'react';
import type { PluginListenerHandle } from '@capacitor/core';
import { App } from '@capacitor/app';
import { useLocation, useNavigate } from 'react-router';
import { resolveBackButtonAction, runTopBackHandler } from '../../shared/navigation/index.js';
import { isNativePlatform } from '../../shared/platform/index.js';

function findTopOpenDialog(): Element | null {
  if (typeof document === 'undefined') return null;
  const dialogs = document.querySelectorAll('[role="dialog"]');
  return dialogs.length > 0 ? (dialogs.item(dialogs.length - 1) ?? null) : null;
}

function dispatchEscapeToDialog(dialog: Element): void {
  const ev = new KeyboardEvent('keydown', { key: 'Escape', code: 'Escape', bubbles: true });
  dialog.dispatchEvent(ev);
}

export function useAndroidBackButton(): void {
  const { pathname } = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isNativePlatform()) return;
    let active = true;
    let handle: PluginListenerHandle | null = null;

    void App.addListener('backButton', () => {
      if (!active) return;
      if (runTopBackHandler()) return;
      const openDialog = findTopOpenDialog();
      const action = resolveBackButtonAction({
        hasActiveHandler: false,
        hasOpenDomDialog: Boolean(openDialog),
        pathname,
      });
      if (action === 'close_dialog' && openDialog) {
        dispatchEscapeToDialog(openDialog);
        return;
      }
      if (action === 'navigate_back') {
        void navigate(-1);
        return;
      }
      void App.exitApp().catch(() => undefined);
    })
      .then((h) => {
        if (!active) void h.remove().catch(() => undefined);
        else handle = h;
      })
      .catch(() => undefined);

    return () => {
      active = false;
      if (handle) void handle.remove().catch(() => undefined);
    };
  }, [navigate, pathname]);
}
