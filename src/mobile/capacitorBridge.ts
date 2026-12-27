import { App as CapApp } from '@capacitor/app';
import { Capacitor } from '@capacitor/core';
import { Haptics, ImpactStyle, NotificationType } from '@capacitor/haptics';
import { SplashScreen } from '@capacitor/splash-screen';
import { StatusBar, Style } from '@capacitor/status-bar';

let initialized = false;

export function isNativeAndroid(): boolean {
  return Capacitor.isNativePlatform() && Capacitor.getPlatform() === 'android';
}

export async function initCapacitorImmersive(): Promise<void> {
  if (initialized || !Capacitor.isNativePlatform()) {
    return;
  }
  initialized = true;

  try {
    await StatusBar.setOverlaysWebView({ overlay: true });
    await StatusBar.setStyle({ style: Style.Dark });
    if (isNativeAndroid()) {
      await StatusBar.setBackgroundColor({ color: '#080A0F' });
    }
    await StatusBar.hide();
  } catch {
    // Ignore on platforms where StatusBar APIs are partially supported
  }

  try {
    await SplashScreen.hide({ fadeOutDuration: 280 });
  } catch {
    // Ignore if already hidden
  }
}

export function registerAndroidBackHandler(onBack: () => boolean): () => void {
  if (!Capacitor.isNativePlatform()) {
    return () => {};
  }

  let removed = false;
  let listenerHandle: { remove: () => Promise<void> } | null = null;

  CapApp.addListener('backButton', ({ canGoBack }) => {
    const handled = onBack();
    if (!handled && !canGoBack) {
      void CapApp.exitApp();
    }
  }).then((handle) => {
    if (removed) {
      void handle.remove();
    } else {
      listenerHandle = handle;
    }
  });

  return () => {
    removed = true;
    if (listenerHandle) {
      void listenerHandle.remove();
    }
  };
}

export function triggerNativeHaptic(ms: number | number[]): void {
  if (Capacitor.isNativePlatform()) {
    const total = Array.isArray(ms) ? ms.reduce((a, b) => a + b, 0) : ms;
    const isPattern = Array.isArray(ms) && ms.length > 2;
    if (isPattern) {
      void Haptics.notification({ type: NotificationType.Success }).catch(() => {});
    } else if (total >= 20) {
      void Haptics.impact({ style: ImpactStyle.Medium }).catch(() => {});
    } else {
      void Haptics.impact({ style: ImpactStyle.Light }).catch(() => {});
    }
    return;
  }

  if (typeof navigator !== 'undefined' && navigator.vibrate) {
    try {
      navigator.vibrate(ms);
    } catch {
      // Ignore unsupported environments
    }
  }
}
