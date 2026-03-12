import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.fieldreporter.app',
  appName: 'FieldReport',
  webDir: 'www',
  server: {
    androidScheme: 'https',
  },
  plugins: {
    Camera: {
      // iOS: add these to Info.plist as well
    },
    Geolocation: {
      // iOS: NSLocationWhenInUseUsageDescription in Info.plist
    },
  },
};

export default config;
