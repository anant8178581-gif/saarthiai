import 'dart:async';
import 'dart:convert';
import 'dart:io';
import 'package:http/http.dart' as http;
import '../config/app_config.dart';
import 'secure_storage.dart';

class ApiException implements Exception {
  ApiException(this.message, {this.statusCode, this.payload});

  final String message;
  final int? statusCode;
  final Map<String, dynamic>? payload;

  bool get isUnauthorized => statusCode == 401;
  bool get isForbidden => statusCode == 403;
  bool get isRateLimited => statusCode == 429;
  bool get isOffline => statusCode == null;

  @override
  String toString() => message;
}

/// Unified HTTP client connected to the existing Saarthi Node/Express backend (`server.ts`).
/// Attaches `Authorization: Bearer <session_token>` automatically on every request.
class SaarthiApiClient {
  SaarthiApiClient({
    required SecureSessionStorage storage,
    http.Client? httpClient,
  })  : _storage = storage,
        _client = httpClient ?? http.Client();

  final SecureSessionStorage _storage;
  final http.Client _client;

  Future<Map<String, String>> _buildHeaders({bool includeAuth = true}) async {
    final headers = <String, String>{
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      'X-Client-Platform': 'flutter-android',
    };
    if (includeAuth) {
      final token = await _storage.readToken();
      if (token != null && token.isNotEmpty) {
        headers['Authorization'] = 'Bearer $token';
      }
    }
    return headers;
  }

  Uri _uri(String path, [Map<String, String>? query]) {
    final cleanPath = path.startsWith('/') ? path : '/$path';
    return Uri.parse('${AppConfig.normalizedBaseUrl}$cleanPath').replace(
      queryParameters: (query != null && query.isNotEmpty) ? query : null,
    );
  }

  Future<Map<String, dynamic>> getJson(
    String path, {
    Map<String, String>? query,
    bool includeAuth = true,
    Duration? timeout,
  }) async {
    try {
      final response = await _client
          .get(_uri(path, query), headers: await _buildHeaders(includeAuth: includeAuth))
          .timeout(timeout ?? AppConfig.requestTimeout);
      return _decodeResponse(response);
    } on SocketException {
      throw ApiException('No internet connection. Check your mobile data or Wi-Fi and try again.');
    } on TimeoutException {
      throw ApiException('The server took too long to respond. Please retry on a stronger signal.');
    } on http.ClientException {
      throw ApiException('Could not reach Saarthi server. Please verify network settings.');
    }
  }

  Future<Map<String, dynamic>> postJson(
    String path, {
    Map<String, dynamic>? body,
    bool includeAuth = true,
    Duration? timeout,
  }) async {
    try {
      final response = await _client
          .post(
            _uri(path),
            headers: await _buildHeaders(includeAuth: includeAuth),
            body: jsonEncode(body ?? <String, dynamic>{}),
          )
          .timeout(timeout ?? AppConfig.requestTimeout);
      return _decodeResponse(response);
    } on SocketException {
      throw ApiException('No internet connection. Please check your network and try again.');
    } on TimeoutException {
      throw ApiException('Request timed out. AI analysis may take longer on slow networks.');
    } on http.ClientException {
      throw ApiException('Could not connect to Saarthi backend.');
    }
  }

  Future<Map<String, dynamic>> patchJson(
    String path, {
    Map<String, dynamic>? body,
    bool includeAuth = true,
  }) async {
    try {
      final response = await _client
          .patch(
            _uri(path),
            headers: await _buildHeaders(includeAuth: includeAuth),
            body: jsonEncode(body ?? <String, dynamic>{}),
          )
          .timeout(AppConfig.requestTimeout);
      return _decodeResponse(response);
    } on SocketException {
      throw ApiException('No internet connection.');
    } on TimeoutException {
      throw ApiException('Request timed out.');
    }
  }

  Map<String, dynamic> _decodeResponse(http.Response response) {
    Map<String, dynamic> data;
    try {
      final decoded = jsonDecode(utf8.decode(response.bodyBytes));
      data = decoded is Map<String, dynamic> ? decoded : <String, dynamic>{'data': decoded};
    } catch (_) {
      throw ApiException(
        'Unexpected response from server (${response.statusCode}).',
        statusCode: response.statusCode,
      );
    }

    if (response.statusCode >= 200 && response.statusCode < 300) {
      return data;
    }

    final errorMessage = (data['error'] ?? data['message'] ?? 'Request failed (${response.statusCode})').toString();
    throw ApiException(errorMessage, statusCode: response.statusCode, payload: data);
  }
}
