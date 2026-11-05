import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.barbergo.client',
  appName: 'BarberGo',
  webDir: 'dist/client',
  server: {
    androidScheme: 'https',
    cleartext: true,
  },
};

export default config;
