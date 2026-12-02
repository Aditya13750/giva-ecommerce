import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.giva.portfolio',
  appName: 'GIVA',
  webDir: 'giva-ecommerce/frontend/dist',
  server: {
    androidScheme: 'https',
    cleartext: false
  }
};

export default config;
