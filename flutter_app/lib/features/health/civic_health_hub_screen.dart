import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../core/constants/saarthi_constants.dart';
import '../../core/models/saarthi_models.dart';
import '../../core/state/app_state.dart';
import '../../core/theme/saarthi_theme.dart';
import '../../shared/widgets/common_widgets.dart';
import '../ai/diet_chart_screen.dart';
import '../ai/thali_scanner_screen.dart';

/// Preserves the Civic & Health Hub column:
/// - Dump Truck Live Radar (`/api/trucks/live`)
/// - Hygiene Professionals directory & calling
/// - Diet Studio (AI Thali Scanner + AI Indian Diet Chart Maker)
class CivicHealthHubScreen extends StatefulWidget {
  const CivicHealthHubScreen({super.key});

  @override
  State<CivicHealthHubScreen> createState() => _CivicHealthHubScreenState();
}

class _CivicHealthHubScreenState extends State<CivicHealthHubScreen> {
  bool _loading = false;
  List<DumpTruckStatus> _trucks = const [];

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) => _loadTrucks());
  }

  Future<void> _loadTrucks() async {
    final app = context.read<SaarthiAppState>();
    setState(() => _loading = true);
    try {
      final res = await app.api.getJson('/api/trucks/live', includeAuth: false);
      final raw = res['trucks'] ?? res['data'];
      if (mounted) {
        setState(() {
          _trucks = raw is List
              ? raw.whereType<Map<String, dynamic>>().map(DumpTruckStatus.fromJson).toList()
              : const [];
        });
      }
    } catch (e) {
      if (mounted) showSaarthiSnack(context, e.toString(), isError: true);
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final app = context.read<SaarthiAppState>();
    return RefreshIndicator(
      onRefresh: _loadTrucks,
      child: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          // Diet Studio Section
          const SaarthiSectionHeader(
            title: 'Diet & Nutrition Studio',
            subtitle: 'Built for Indian households and trade workers',
          ),
          const SizedBox(height: 10),
          Row(
            children: [
              Expanded(
                child: Card(
                  color: SaarthiColors.amber,
                  child: InkWell(
                    borderRadius: BorderRadius.circular(18),
                    onTap: () => Navigator.push(context, MaterialPageRoute(builder: (_) => const ThaliScannerScreen())),
                    child: const Padding(
                      padding: EdgeInsets.all(16),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Icon(Icons.restaurant_rounded, color: SaarthiColors.navy, size: 28),
                          SizedBox(height: 8),
                          Text('AI Thali Scanner', style: TextStyle(color: SaarthiColors.navy, fontWeight: FontWeight.w900)),
                          Text('Macros & calories from photo', style: TextStyle(color: SaarthiColors.navy, fontSize: 11.5)),
                        ],
                      ),
                    ),
                  ),
                ),
              ),
              const SizedBox(width: 10),
              Expanded(
                child: Card(
                  color: SaarthiColors.navy,
                  child: InkWell(
                    borderRadius: BorderRadius.circular(18),
                    onTap: () => Navigator.push(context, MaterialPageRoute(builder: (_) => const DietChartScreen())),
                    child: const Padding(
                      padding: EdgeInsets.all(16),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Icon(Icons.menu_book_rounded, color: SaarthiColors.emerald, size: 28),
                          SizedBox(height: 8),
                          Text('AI Diet Chart', style: TextStyle(color: Colors.white, fontWeight: FontWeight.w900)),
                          Text('Budget Indian meal plans', style: TextStyle(color: Colors.white70, fontSize: 11.5)),
                        ],
                      ),
                    ),
                  ),
                ),
              ),
            ],
          ),
          const SizedBox(height: 20),

          // Dump Truck Tracker Section
          SaarthiSectionHeader(
            title: 'Swachhata Dump Trucks (${_trucks.length})',
            subtitle: 'Simulated demo telemetry when municipal GPS feed is offline',
            trailing: IconButton(onPressed: _loadTrucks, icon: const Icon(Icons.refresh_rounded)),
          ),
          const SizedBox(height: 10),
          if (_loading)
            const Center(child: Padding(padding: EdgeInsets.all(16), child: CircularProgressIndicator()))
          else if (_trucks.isEmpty)
            const Card(
              child: Padding(
                padding: EdgeInsets.all(16),
                child: Text('No dump truck telemetry available right now. Pull down to refresh.'),
              ),
            )
          else
            ..._trucks.map((t) => Padding(
                  padding: const EdgeInsets.only(bottom: 10),
                  child: Card(
                    child: ListTile(
                      leading: const CircleAvatar(
                        backgroundColor: Color(0xFFE0F2FE),
                        child: Icon(Icons.local_shipping_rounded, color: SaarthiColors.sky),
                      ),
                      title: Text('${t.regNumber} · ${t.locality}', style: const TextStyle(fontWeight: FontWeight.w700)),
                      subtitle: Text('${t.status} · ETA ~${t.etaMinutes} min · (${t.telemetryMode})'),
                    ),
                  ),
                )),
          const SizedBox(height: 18),

          // Hygiene Professionals Directory
          const SaarthiSectionHeader(
            title: 'Hygiene Professionals',
            subtitle: 'Drain unclogging, sanitization, and pest control teams',
          ),
          const SizedBox(height: 10),
          ...SaarthiConstants.hygieneProfessionalsFallback.map((p) => Padding(
                padding: const EdgeInsets.only(bottom: 10),
                child: Card(
                  child: ListTile(
                    leading: const CircleAvatar(
                      backgroundColor: Color(0xFFDCFCE7),
                      child: Icon(Icons.verified_user_rounded, color: SaarthiColors.emeraldDark),
                    ),
                    title: Text(p.name, style: const TextStyle(fontWeight: FontWeight.w700)),
                    subtitle: Text('${p.city} · ${p.skills.join(", ")} · ₹${p.baseRateInr}'),
                    trailing: IconButton(
                      tooltip: 'Call Professional',
                      onPressed: () => app.device.launchPhoneDialer(p.phone),
                      icon: const Icon(Icons.call_rounded, color: SaarthiColors.emeraldDark),
                    ),
                  ),
                ),
              )),
        ],
      ),
    );
  }
}
