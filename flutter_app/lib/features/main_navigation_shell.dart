import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../core/state/app_state.dart';
import '../core/theme/saarthi_theme.dart';
import '../shared/widgets/common_widgets.dart';
import 'ai/ai_hub_screen.dart';
import 'bazaar/kala_bazaar_screen.dart';
import 'health/civic_health_hub_screen.dart';
import 'hygiene/civic_hygiene_screen.dart';
import 'marketplace/marketplace_hub_screen.dart';
import 'profile/profile_screen.dart';
import 'sos/sos_screen.dart';

/// Mobile-first native replacement for Saarthi's 3-column desktop workspace:
/// 1. Marketplace Hub (Local Trade India)
/// 2. Civic Hygiene (Reporting, Scanners, Volunteers)
/// 3. Civic & Health Hub (Dump Trucks, Hygiene Pros, Diet Studio)
/// 4. AI Hub (all 10 native AI tools)
/// 5. Kalaa Bazaar (Indian Artisan Marketplace)
class MainNavigationShell extends StatefulWidget {
  const MainNavigationShell({super.key});

  @override
  State<MainNavigationShell> createState() => _MainNavigationShellState();
}

class _MainNavigationShellState extends State<MainNavigationShell> {
  int _selectedIndex = 0;

  static const _screens = <Widget>[
    MarketplaceHubScreen(),
    CivicHygieneScreen(),
    CivicHealthHubScreen(),
    AiHubScreen(),
    KalaBazaarScreen(),
  ];

  static const _titles = <String>[
    'Marketplace Hub',
    'Civic Hygiene',
    'Civic & Health',
    'Saarthi AI Studio',
    'Kalaa Bazaar',
  ];

  @override
  Widget build(BuildContext context) {
    final app = context.watch<SaarthiAppState>();

    return PopScope(
      canPop: _selectedIndex == 0,
      onPopInvokedWithResult: (didPop, _) {
        if (!didPop && _selectedIndex != 0) {
          setState(() => _selectedIndex = 0);
        }
      },
      child: Scaffold(
        appBar: AppBar(
          title: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(_titles[_selectedIndex]),
              Text(
                app.isWorkerMode ? 'Pro / Artisan Mode · 0% Cut' : 'Customer Mode · Verified Pros',
                style: const TextStyle(fontSize: 11, fontWeight: FontWeight.w600, color: SaarthiColors.emeraldDark),
              ),
            ],
          ),
          actions: [
            IconButton(
              tooltip: 'SOS Emergency Support',
              onPressed: () => Navigator.push(context, MaterialPageRoute(builder: (_) => const SosScreen())),
              icon: Container(
                padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                decoration: BoxDecoration(color: SaarthiColors.rose, borderRadius: BorderRadius.circular(10)),
                child: const Text('SOS', style: TextStyle(color: Colors.white, fontSize: 11, fontWeight: FontWeight.w900)),
              ),
            ),
            IconButton(
              tooltip: 'Switch Customer / Worker Mode',
              onPressed: app.toggleRoleMode,
              icon: Icon(app.isWorkerMode ? Icons.engineering_rounded : Icons.person_outline_rounded),
            ),
            IconButton(
              tooltip: 'Profile & Settings',
              onPressed: () => Navigator.push(context, MaterialPageRoute(builder: (_) => const ProfileScreen())),
              icon: const Icon(Icons.account_circle_outlined),
            ),
          ],
        ),
        body: Column(
          children: [
            if (app.isOffline) const OfflineBanner(),
            Expanded(
              child: IndexedStack(index: _selectedIndex, children: _screens),
            ),
          ],
        ),
        bottomNavigationBar: NavigationBar(
          selectedIndex: _selectedIndex,
          onDestinationSelected: (i) => setState(() => _selectedIndex = i),
          destinations: [
            const NavigationDestination(
              icon: Icon(Icons.storefront_outlined),
              selectedIcon: Icon(Icons.storefront_rounded),
              label: 'Market',
            ),
            const NavigationDestination(
              icon: Icon(Icons.cleaning_services_outlined),
              selectedIcon: Icon(Icons.cleaning_services_rounded),
              label: 'Hygiene',
            ),
            const NavigationDestination(
              icon: Icon(Icons.local_hospital_outlined),
              selectedIcon: Icon(Icons.health_and_safety_rounded),
              label: 'Health',
            ),
            const NavigationDestination(
              icon: Icon(Icons.auto_awesome_outlined),
              selectedIcon: Icon(Icons.auto_awesome_rounded),
              label: 'AI Tools',
            ),
            NavigationDestination(
              icon: Badge(
                isLabelVisible: app.cartItemCount > 0,
                label: Text('${app.cartItemCount}'),
                child: const Icon(Icons.palette_outlined),
              ),
              selectedIcon: Badge(
                isLabelVisible: app.cartItemCount > 0,
                label: Text('${app.cartItemCount}'),
                child: const Icon(Icons.palette_rounded),
              ),
              label: 'Bazaar',
            ),
          ],
        ),
      ),
    );
  }
}
