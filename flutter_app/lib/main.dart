import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'core/services/api_client.dart';
import 'core/services/auth_service.dart';
import 'core/services/native_device_service.dart';
import 'core/services/secure_storage.dart';
import 'core/state/app_state.dart';
import 'core/theme/saarthi_theme.dart';
import 'features/auth/login_screen.dart';
import 'features/auth/onboarding_screen.dart';
import 'features/main_navigation_shell.dart';

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();

  final storage = SecureSessionStorage();
  final api = SaarthiApiClient(storage: storage);
  final authService = AuthService(api: api, storage: storage);
  final device = NativeDeviceService();
  final appState = SaarthiAppState(
    storage: storage,
    api: api,
    authService: authService,
    device: device,
  );
  await appState.bootstrap();

  runApp(
    ChangeNotifierProvider<SaarthiAppState>.value(
      value: appState,
      child: const SaarthiApp(),
    ),
  );
}

class SaarthiApp extends StatelessWidget {
  const SaarthiApp({super.key});

  @override
  Widget build(BuildContext context) {
    final app = context.watch<SaarthiAppState>();

    Widget home;
    if (!app.isInitialized) {
      home = const _NativeSplashView();
    } else if (!app.onboardingCompleted) {
      home = const OnboardingScreen();
    } else if (!app.isAuthenticated) {
      home = const LoginScreen();
    } else {
      home = const MainNavigationShell();
    }

    return MaterialApp(
      title: 'Saarthi',
      debugShowCheckedModeBanner: false,
      theme: SaarthiTheme.light(),
      darkTheme: SaarthiTheme.dark(),
      themeMode: app.themeMode,
      home: home,
    );
  }
}

class _NativeSplashView extends StatelessWidget {
  const _NativeSplashView();

  @override
  Widget build(BuildContext context) {
    return const Scaffold(
      backgroundColor: SaarthiColors.navy,
      body: Center(
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            Icon(Icons.shield_rounded, color: SaarthiColors.emerald, size: 64),
            SizedBox(height: 16),
            Text('SAARTHI', style: TextStyle(color: Colors.white, fontSize: 28, fontWeight: FontWeight.w900, letterSpacing: 2)),
            SizedBox(height: 20),
            CircularProgressIndicator(color: SaarthiColors.emerald),
          ],
        ),
      ),
    );
  }
}
