import 'package:flutter/material.dart';
import '../../core/theme/saarthi_theme.dart';
import 'ai_call_assistant_screen.dart';
import 'ai_mitra_screen.dart';
import 'artisan_studio_screen.dart';
import 'civic_hazard_scanner_screen.dart';
import 'diet_chart_screen.dart';
import 'skill_coach_screen.dart';
import 'skill_detection_screen.dart';
import 'thali_scanner_screen.dart';
import 'ustad_ji_screen.dart';
import 'waste_scanner_screen.dart';

class AiHubScreen extends StatelessWidget {
  const AiHubScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final groups = [
      (
        header: 'Worker AI',
        items: [
          ('Skill Detection & Verification', 'Photo verification & safety scoring', Icons.verified_rounded, SaarthiColors.emeraldDark, const SkillDetectionScreen()),
          ('Personal Skill Coach', 'Trade roadmap & vocational quiz', Icons.school_rounded, SaarthiColors.indigo, const SkillCoachScreen()),
          ('Ustad Ji — Skill Mentor', 'Interactive voice & photo trade mentor', Icons.support_agent_rounded, SaarthiColors.saffron, const UstadJiScreen()),
        ],
      ),
      (
        header: 'Civic AI',
        items: [
          ('Waste Segregation Scanner', 'Optical bin sorting for Indian waste', Icons.recycling_rounded, SaarthiColors.emeraldDark, const WasteScannerScreen()),
          ('Civic Hazard Scanner', 'Severity analysis & dept routing', Icons.warning_amber_rounded, SaarthiColors.rose, const CivicHazardScannerScreen()),
        ],
      ),
      (
        header: 'Communication AI',
        items: [
          ('AI Mitra Multilingual', 'Voice & chat assistant in 14+ languages', Icons.translate_rounded, SaarthiColors.sky, const AiMitraScreen()),
          ('AI Call Assistance', 'Live turn-by-turn call negotiation guide', Icons.record_voice_over_rounded, SaarthiColors.indigo, const AiCallAssistantScreen()),
        ],
      ),
      (
        header: 'Nutrition AI',
        items: [
          ('AI Thali Scanner', 'Indian meal macros from camera photo', Icons.restaurant_rounded, SaarthiColors.amber, const ThaliScannerScreen()),
          ('Indian Diet Chart Maker', 'Budget daily nutrition plans', Icons.menu_book_rounded, SaarthiColors.emerald, const DietChartScreen()),
        ],
      ),
      (
        header: 'Artisan AI',
        items: [
          ('Kalaa Bazaar — Artisan Studio', 'AI listing draft, fair pricing & mentor', Icons.auto_fix_high_rounded, SaarthiColors.saffron, const ArtisanStudioScreen()),
        ],
      ),
    ];

    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        const Text('10 Native AI Tools', style: TextStyle(fontSize: 20, fontWeight: FontWeight.w900)),
        const SizedBox(height: 4),
        const Text(
          'All tools connect securely to Saarthi server-side Gemini endpoints. No API keys are stored on your phone.',
          style: TextStyle(fontSize: 12.5, color: SaarthiColors.textSecondaryLight),
        ),
        const SizedBox(height: 16),
        ...groups.map((g) => Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Padding(
                  padding: const EdgeInsets.only(top: 10, bottom: 8),
                  child: Text(
                    g.header.toUpperCase(),
                    style: const TextStyle(fontSize: 11.5, fontWeight: FontWeight.w900, letterSpacing: 0.7, color: SaarthiColors.emeraldDark),
                  ),
                ),
                ...g.items.map((item) => Padding(
                      padding: const EdgeInsets.only(bottom: 10),
                      child: Card(
                        child: ListTile(
                          leading: CircleAvatar(
                            backgroundColor: item.$4.withOpacity(0.14),
                            child: Icon(item.$3, color: item.$4),
                          ),
                          title: Text(item.$1, style: const TextStyle(fontWeight: FontWeight.w800)),
                          subtitle: Text(item.$2, style: const TextStyle(fontSize: 12.5)),
                          trailing: const Icon(Icons.chevron_right_rounded),
                          onTap: () => Navigator.push(context, MaterialPageRoute(builder: (_) => item.$5)),
                        ),
                      ),
                    )),
              ],
            )),
      ],
    );
  }
}
