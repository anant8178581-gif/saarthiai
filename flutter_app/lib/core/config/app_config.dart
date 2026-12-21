/// Compile-time configuration passed via `--dart-define`.
/// Never hardcode private API keys or server secrets in Flutter source files.
class AppConfig {
  AppConfig._();

  /// Base HTTPS URL of the existing Saarthi Node/Express backend (`server.ts`).
  /// Example:
  ///   flutter run --dart-define=SAARTHI_API_BASE_URL=https://your-saarthi-server.example.com
  static const String apiBaseUrl = String.fromEnvironment(
    'SAARTHI_API_BASE_URL',
    defaultValue: 'https://ais-pre-gpzeew33bc5apdehgdtahf-41800157921.asia-southeast1.run.app',
  );

  /// Optional Google Sign-In Web/Server OAuth Client ID for verifying ID tokens on backend.
  static const String googleServerClientId = String.fromEnvironment(
    'GOOGLE_SERVER_CLIENT_ID',
    defaultValue: '',
  );

  /// Whether Google Maps API key is configured at Android native build time.
  static const bool enableNativeMaps = bool.fromEnvironment(
    'ENABLE_NATIVE_MAPS',
    defaultValue: true,
  );

  /// Default HTTP timeout tuned for Indian mobile networks (3G/4G/flaky Wi-Fi).
  static const Duration requestTimeout = Duration(seconds: 25);

  /// Extended timeout for multimodal Gemini vision/audio analysis endpoints.
  static const Duration aiRequestTimeout = Duration(seconds: 60);

  static String get normalizedBaseUrl {
    final trimmed = apiBaseUrl.trim();
    return trimmed.endsWith('/') ? trimmed.substring(0, trimmed.length - 1) : trimmed;
  }

  static bool get isSecureEndpoint => normalizedBaseUrl.startsWith('https://');
}
