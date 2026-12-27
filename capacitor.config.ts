import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.raypath.laserpuzzle',
  appName: 'Raypath',
  webDir: 'dist',
  backgroundColor: '#080A0F',
  android: {
    backgroundColor: '#080A0F',
    allowMixedContent: false,
    captureInput: true,
    webContentsDebuggingEnabled: false,
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 900,
      launchAutoHide: false,
      launchFadeOutDuration: 280,
      backgroundColor: '#080A0F',
      androidSplashResourceName: 'splash',
      androidScaleType: 'CENTER_CROP',
      showSpinner: false,
      splashFullScreen: true,
      splashImmersive: true,
    },
    StatusBar: {
      overlaysWebView: true,
      style: 'DARK',
      backgroundColor: '#080A0F',
    },
  },
};

export default config;
