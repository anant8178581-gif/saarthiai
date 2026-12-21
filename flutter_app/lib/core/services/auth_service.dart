import 'package:google_sign_in/google_sign_in.dart';
import '../config/app_config.dart';
import '../models/saarthi_models.dart';
import 'api_client.dart';
import 'secure_storage.dart';

class AuthService {
  AuthService({
    required SaarthiApiClient api,
    required SecureSessionStorage storage,
  })  : _api = api,
        _storage = storage;

  final SaarthiApiClient _api;
  final SecureSessionStorage _storage;

  Future<SaarthiUser> emailSignIn({
    required String email,
    required String password,
  }) async {
    final res = await _api.postJson(
      '/api/auth/email-session',
      includeAuth: false,
      body: {
        'action': 'signin',
        'email': email.trim().toLowerCase(),
        'password': password,
      },
    );
    return _persistAuthResponse(res);
  }

  Future<SaarthiUser> emailSignUp({
    required String name,
    required String email,
    required String password,
    required String confirmPassword,
    required String role,
    required String preferredLanguage,
  }) async {
    final res = await _api.postJson(
      '/api/auth/email-session',
      includeAuth: false,
      body: {
        'action': 'signup',
        'name': name.trim(),
        'email': email.trim().toLowerCase(),
        'password': password,
        'confirmPassword': confirmPassword,
        'role': role,
        'preferredLanguage': preferredLanguage,
      },
    );
    return _persistAuthResponse(res);
  }

  Future<Map<String, dynamic>> sendPhoneOtp({
    required String phone,
    String channel = 'sms',
  }) async {
    return _api.postJson(
      '/api/auth/phone/send-otp',
      includeAuth: false,
      body: {'phone': phone.trim(), 'channel': channel},
    );
  }

  Future<SaarthiUser> verifyPhoneOtp({
    required String phone,
    required String otp,
    required String displayName,
    required String role,
    required String preferredLanguage,
  }) async {
    final res = await _api.postJson(
      '/api/auth/phone/verify-otp',
      includeAuth: false,
      body: {
        'phone': phone.trim(),
        'otp': otp.trim(),
        'displayName': displayName.trim().isEmpty ? 'Saarthi Member' : displayName.trim(),
        'role': role,
        'preferredLanguage': preferredLanguage,
        'issueSession': true,
      },
    );
    if (res['token'] == null || res['user'] == null) {
      throw ApiException('Phone verified, but backend did not return a session token.');
    }
    return _persistAuthResponse(res);
  }

  Future<SaarthiUser> signInWithGoogle() async {
    final googleSignIn = GoogleSignIn(
      scopes: const ['email', 'profile'],
      serverClientId: AppConfig.googleServerClientId.isEmpty ? null : AppConfig.googleServerClientId,
    );
    final account = await googleSignIn.signIn();
    if (account == null) {
      throw ApiException('Google sign-in was cancelled.');
    }
    final auth = await account.authentication;
    final res = await _api.postJson(
      '/api/auth/google-token',
      includeAuth: false,
      body: {
        if (auth.idToken != null) 'idToken': auth.idToken,
        if (auth.accessToken != null) 'accessToken': auth.accessToken,
      },
    );
    return _persistAuthResponse(res);
  }

  Future<SaarthiUser?> restoreSession() async {
    final token = await _storage.readToken();
    final userJson = await _storage.readUserJson();
    if (token == null || token.isEmpty || userJson == null) return null;
    return SaarthiUser.fromJson(userJson);
  }

  Future<void> signOut() async {
    try {
      await GoogleSignIn().signOut();
    } catch (_) {}
    await _storage.clearSession();
  }

  Future<SaarthiUser> _persistAuthResponse(Map<String, dynamic> res) async {
    final token = res['token']?.toString();
    final userMap = res['user'];
    if (token == null || token.isEmpty || userMap is! Map<String, dynamic>) {
      throw ApiException('Invalid authentication response from Saarthi server.');
    }
    final user = SaarthiUser.fromJson(userMap);
    await _storage.saveToken(token);
    await _storage.saveUserJson(user.toJson());
    return user;
  }
}
