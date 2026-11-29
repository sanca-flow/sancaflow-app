module.exports = ({ config }) => {
  const androidGoogleMapsApiKey = process.env.GOOGLE_MAPS_ANDROID_API_KEY?.trim();

  return {
    ...config,
    extra: { ...config.extra, androidGoogleMapsEnabled: Boolean(androidGoogleMapsApiKey) },
    android: {
      ...config.android,
      package: process.env.SANCAFLOW_ANDROID_PACKAGE?.trim() || config.android?.package,
    },
    plugins: [
      ...(config.plugins ?? []),
      'expo-secure-store',
      ['expo-image-picker', {cameraPermission: false, microphonePermission: false}],
      ['expo-location', {
        locationWhenInUsePermission: 'Permita que o SancaFlow mostre sua posição e ordene os locais por proximidade.',
        locationAlwaysAndWhenInUsePermission: false,
        locationAlwaysPermission: false,
        motionUsagePermission: false,
        isIosBackgroundLocationEnabled: false,
        isAndroidBackgroundLocationEnabled: false,
        isAndroidForegroundServiceEnabled: false,
      }],
      ...(androidGoogleMapsApiKey ? [['react-native-maps', { androidGoogleMapsApiKey }]] : []),
    ],
  };
};
