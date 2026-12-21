import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../core/state/app_state.dart';
import '../../core/theme/saarthi_theme.dart';

class OnboardingScreen extends StatefulWidget {
  const OnboardingScreen({super.key});

  @override
  State<OnboardingScreen> createState() => _OnboardingScreenState();
}

class _OnboardingScreenState extends State<OnboardingScreen> {
  final PageController _controller = PageController();
  int _index = 0;

  static const _pages = [
    (
      icon: Icons.handyman_rounded,
      color: SaarthiColors.emeraldDark,
      title: 'Local Trade India — 0% Commission',
      body: 'Discover verified electricians, plumbers, carpenters, and AC technicians near you with live GPS Map Radar and fair rate negotiation.',
    ),
    (
      icon: Icons.cleaning_services_rounded,
      color: SaarthiColors.sky,
      title: 'Civic Hygiene & Swachhata Network',
      body: 'Report garbage, stagnant water, and blocked drains with camera & GPS tags. Track municipal trucks and segregate waste with AI vision.',
    ),
    (
      icon: Icons.auto_awesome_rounded,
      color: SaarthiColors.amber,
      title: 'Digital Literacy & 10 Native AI Tools',
      body: 'Talk to AI Mitra in your language, learn trades with Ustad Ji, scan Indian thalis, build budget diet charts, and sell crafts on Kalaa Bazaar.',
    ),
  ];

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final isLast = _index == _pages.length - 1;
    return Scaffold(
      backgroundColor: SaarthiColors.navy,
      body: SafeArea(
        child: Column(
          children: [
            Align(
              alignment: Alignment.centerRight,
              child: TextButton(
                onPressed: () => context.read<SaarthiAppState>().completeOnboarding(),
                child: const Text('Skip', style: TextStyle(color: Colors.white70, fontWeight: FontWeight.w700)),
              ),
            ),
            Expanded(
              child: PageView.builder(
                controller: _controller,
                itemCount: _pages.length,
                onPageChanged: (i) => setState(() => _index = i),
                itemBuilder: (_, i) {
                  final p = _pages[i];
                  return Padding(
                    padding: const EdgeInsets.symmetric(horizontal: 30),
                    child: Column(
                      mainAxisAlignment: MainAxisAlignment.center,
                      children: [
                        Container(
                          width: 112,
                          height: 112,
                          decoration: BoxDecoration(
                            color: p.color.withOpacity(0.18),
                            shape: BoxShape.circle,
                            border: Border.all(color: p.color.withOpacity(0.45), width: 2),
                          ),
                          child: Icon(p.icon, size: 54, color: p.color),
                        ),
                        const SizedBox(height: 36),
                        Text(
                          p.title,
                          textAlign: TextAlign.center,
                          style: const TextStyle(color: Colors.white, fontSize: 25, fontWeight: FontWeight.w800, height: 1.2),
                        ),
                        const SizedBox(height: 16),
                        Text(
                          p.body,
                          textAlign: TextAlign.center,
                          style: const TextStyle(color: Color(0xFFCBD5E1), fontSize: 15, height: 1.5),
                        ),
                      ],
                    ),
                  );
                },
              ),
            ),
            Row(
              mainAxisAlignment: MainAxisAlignment.center,
              children: List.generate(
                _pages.length,
                (i) => AnimatedContainer(
                  duration: const Duration(milliseconds: 220),
                  margin: const EdgeInsets.symmetric(horizontal: 4),
                  width: i == _index ? 26 : 8,
                  height: 8,
                  decoration: BoxDecoration(
                    color: i == _index ? SaarthiColors.emerald : Colors.white24,
                    borderRadius: BorderRadius.circular(99),
                  ),
                ),
              ),
            ),
            Padding(
              padding: const EdgeInsets.all(24),
              child: SizedBox(
                width: double.infinity,
                child: ElevatedButton(
                  style: ElevatedButton.styleFrom(
                    backgroundColor: SaarthiColors.emerald,
                    foregroundColor: SaarthiColors.navy,
                    padding: const EdgeInsets.symmetric(vertical: 16),
                  ),
                  onPressed: () {
                    if (isLast) {
                      context.read<SaarthiAppState>().completeOnboarding();
                    } else {
                      _controller.nextPage(duration: const Duration(milliseconds: 280), curve: Curves.easeOut);
                    }
                  },
                  child: Text(isLast ? 'Get Started with Saarthi' : 'Continue'),
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }
}
