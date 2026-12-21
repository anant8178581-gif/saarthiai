import 'dart:async';
import 'package:connectivity_plus/connectivity_plus.dart';
import 'package:flutter/material.dart';
import '../models/saarthi_models.dart';
import '../services/api_client.dart';
import '../services/auth_service.dart';
import '../services/native_device_service.dart';
import '../services/secure_storage.dart';

class SaarthiAppState extends ChangeNotifier {
  SaarthiAppState({
    required this.storage,
    required this.api,
    required this.authService,
    required this.device,
  });

  final SecureSessionStorage storage;
  final SaarthiApiClient api;
  final AuthService authService;
  final NativeDeviceService device;

  bool isInitialized = false;
  bool onboardingCompleted = false;
  bool isOffline = false;
  SaarthiUser? currentUser;
  String activeRole = 'customer'; // customer | worker
  String preferredLanguage = 'English';
  ThemeMode themeMode = ThemeMode.system;
  PricingConfig pricingConfig = const PricingConfig();
  double? userLat;
  double? userLng;
  final Map<String, int> bazaarCart = <String, int>{};

  StreamSubscription<List<ConnectivityResult>>? _connSub;

  bool get isAuthenticated => currentUser != null;
  bool get isWorkerMode => activeRole == 'worker';
  int get cartItemCount => bazaarCart.values.fold(0, (a, b) => a + b);

  Future<void> bootstrap() async {
    onboardingCompleted = await storage.isOnboardingDone();
    preferredLanguage = (await storage.readLanguage()) ?? 'English';
    final savedTheme = await storage.readThemeMode();
    if (savedTheme == 'dark') themeMode = ThemeMode.dark;
    if (savedTheme == 'light') themeMode = ThemeMode.light;

    currentUser = await authService.restoreSession();
    if (currentUser != null) {
      activeRole = currentUser!.isWorkerMode ? 'worker' : 'customer';
    }

    _connSub = Connectivity().onConnectivityChanged.listen((results) {
      final nowOffline = results.every((r) => r == ConnectivityResult.none);
      if (nowOffline != isOffline) {
        isOffline = nowOffline;
        notifyListeners();
      }
    });

    await refreshPricing();
    isInitialized = true;
    notifyListeners();
  }

  Future<void> completeOnboarding() async {
    onboardingCompleted = true;
    await storage.setOnboardingDone(true);
    notifyListeners();
  }

  void setAuthenticatedUser(SaarthiUser user) {
    currentUser = user;
    activeRole = user.isWorkerMode ? 'worker' : 'customer';
    preferredLanguage = user.preferredLanguage;
    notifyListeners();
  }

  Future<void> logout() async {
    await authService.signOut();
    currentUser = null;
    bazaarCart.clear();
    notifyListeners();
  }

  void toggleRoleMode() {
    activeRole = isWorkerMode ? 'customer' : 'worker';
    notifyListeners();
  }

  Future<void> setLanguage(String language) async {
    preferredLanguage = language;
    await storage.saveLanguage(language);
    notifyListeners();
  }

  Future<void> setThemeMode(ThemeMode mode) async {
    themeMode = mode;
    await storage.saveThemeMode(mode == ThemeMode.dark ? 'dark' : (mode == ThemeMode.light ? 'light' : 'system'));
    notifyListeners();
  }

  Future<void> refreshPricing() async {
    try {
      final res = await api.getJson('/api/pricing', includeAuth: false);
      final cfg = res['pricing'] ?? res['pricingConfig'];
      if (cfg is Map<String, dynamic>) {
        pricingConfig = PricingConfig.fromJson(cfg);
        notifyListeners();
      }
    } catch (_) {
      // Retain authoritative defaults if offline at boot
    }
  }

  Future<void> captureUserLocation() async {
    final pos = await device.getCurrentLocation();
    userLat = pos.latitude;
    userLng = pos.longitude;
    notifyListeners();
  }

  void addToCart(String productId) {
    bazaarCart[productId] = (bazaarCart[productId] ?? 0) + 1;
    notifyListeners();
  }

  void removeFromCart(String productId) {
    final next = (bazaarCart[productId] ?? 0) - 1;
    if (next <= 0) {
      bazaarCart.remove(productId);
    } else {
      bazaarCart[productId] = next;
    }
    notifyListeners();
  }

  void clearCart() {
    bazaarCart.clear();
    notifyListeners();
  }

  @override
  void dispose() {
    _connSub?.cancel();
    super.dispose();
  }
}
