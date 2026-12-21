import 'dart:convert';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';

/// Encrypted key-value storage backed by Android Keystore / EncryptedSharedPreferences
/// and iOS Keychain. Used exclusively for session tokens and sensitive user prefs.
class SecureSessionStorage {
  SecureSessionStorage({FlutterSecureStorage? storage})
      : _storage = storage ??
            const FlutterSecureStorage(
              aOptions: AndroidOptions(encryptedSharedPreferences: true),
            );

  final FlutterSecureStorage _storage;

  static const String _keyToken = 'saarthi_session_token';
  static const String _keyUser = 'saarthi_session_user';
  static const String _keyOnboardingDone = 'saarthi_onboarding_done';
  static const String _keyLanguage = 'saarthi_language';
  static const String _keyThemeMode = 'saarthi_theme_mode';

  Future<void> saveToken(String token) => _storage.write(key: _keyToken, value: token);

  Future<String?> readToken() => _storage.read(key: _keyToken);

  Future<void> deleteToken() => _storage.delete(key: _keyToken);

  Future<void> saveUserJson(Map<String, dynamic> user) =>
      _storage.write(key: _keyUser, value: jsonEncode(user));

  Future<Map<String, dynamic>?> readUserJson() async {
    final raw = await _storage.read(key: _keyUser);
    if (raw == null || raw.isEmpty) return null;
    try {
      final decoded = jsonDecode(raw);
      return decoded is Map<String, dynamic> ? decoded : null;
    } catch (_) {
      return null;
    }
  }

  Future<void> setOnboardingDone(bool done) =>
      _storage.write(key: _keyOnboardingDone, value: done ? 'true' : 'false');

  Future<bool> isOnboardingDone() async =>
      (await _storage.read(key: _keyOnboardingDone)) == 'true';

  Future<void> saveLanguage(String lang) => _storage.write(key: _keyLanguage, value: lang);

  Future<String?> readLanguage() => _storage.read(key: _keyLanguage);

  Future<void> saveThemeMode(String mode) => _storage.write(key: _keyThemeMode, value: mode);

  Future<String?> readThemeMode() => _storage.read(key: _keyThemeMode);

  Future<void> clearSession() async {
    await _storage.delete(key: _keyToken);
    await _storage.delete(key: _keyUser);
  }
}
