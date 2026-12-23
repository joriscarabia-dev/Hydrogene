import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'dev.joriscarabia.hydrogene',
  appName: 'Hydrogène',
  webDir: 'dist',
  android: {
    backgroundColor: '#0a0e1a',
  },
  server: {
    androidScheme: 'https',
  },
};

export default config;
