import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:share_plus/share_plus.dart';
import '../../core/constants/saarthi_constants.dart';
import '../../core/state/app_state.dart';
import '../../core/theme/saarthi_theme.dart';
import '../../shared/widgets/common_widgets.dart';

class SosScreen extends StatelessWidget {
  const SosScreen({super.key});

  Future<void> _shareLocation(BuildContext context) async {
    final app = context.read<SaarthiAppState>();
    try {
      await app.captureUserLocation();
      final lat = app.userLat!.toStringAsFixed(6);
      final lng = app.userLng!.toStringAsFixed(6);
      await Share.share(
        'SOS Location Share (Saarthi): My current GPS location is https://maps.google.com/?q=$lat,$lng',
      );
    } catch (e) {
      if (context.mounted) showSaarthiSnack(context, e.toString(), isError: true);
    }
  }

  @override
  Widget build(BuildContext context) {
    final app = context.read<SaarthiAppState>();
    return Scaffold(
      appBar: AppBar(
        backgroundColor: SaarthiColors.rose,
        foregroundColor: Colors.white,
        title: const Text('SOS Emergency Support', style: TextStyle(color: Colors.white)),
      ),
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          Container(
            padding: const EdgeInsets.all(14),
            decoration: BoxDecoration(
              color: SaarthiColors.rose.withOpacity(0.1),
              borderRadius: BorderRadius.circular(14),
              border: Border.all(color: SaarthiColors.rose.withOpacity(0.35)),
            ),
            child: const Text(
              'IMPORTANT: In life-threatening emergencies, always call official government services (112 / 100 / 108 / 101) directly using the buttons below. Saarthi local Pros provide non-emergency repair/trade assistance only and do not guarantee emergency response times.',
              style: TextStyle(fontSize: 12.5, fontWeight: FontWeight.w600, height: 1.4),
            ),
          ),
          const SizedBox(height: 16),
          ElevatedButton.icon(
            style: ElevatedButton.styleFrom(backgroundColor: SaarthiColors.navy, foregroundColor: Colors.white),
            onPressed: () => _shareLocation(context),
            icon: const Icon(Icons.share_location_rounded),
            label: const Text('Capture & Share My GPS Location'),
          ),
          const SizedBox(height: 20),
          const SaarthiSectionHeader(
            title: 'Official Emergency Helplines (India)',
            subtitle: 'Opens your phone’s native dialer immediately',
          ),
          const SizedBox(height: 10),
          ...SaarthiConstants.officialHelplines.map((h) => Padding(
                padding: const EdgeInsets.only(bottom: 10),
                child: Card(
                  child: ListTile(
                    leading: CircleAvatar(
                      backgroundColor: SaarthiColors.rose,
                      child: Text(h['number']!, style: const TextStyle(color: Colors.white, fontWeight: FontWeight.w900, fontSize: 12)),
                    ),
                    title: Text(h['label']!, style: const TextStyle(fontWeight: FontWeight.w800)),
                    subtitle: Text(h['desc']!),
                    trailing: FilledButton.icon(
                      style: FilledButton.styleFrom(backgroundColor: SaarthiColors.rose),
                      onPressed: () => app.device.launchPhoneDialer(h['number']!),
                      icon: const Icon(Icons.call_rounded, size: 16),
                      label: const Text('Call'),
                    ),
                  ),
                ),
              )),
          const SizedBox(height: 16),
          const SaarthiSectionHeader(
            title: 'Local Emergency-Ready Trade Assistance',
            subtitle: 'Separate from official emergency services (plumbing, electrical, lockout, EV)',
          ),
          const SizedBox(height: 10),
          Wrap(
            spacing: 8,
            runSpacing: 8,
            children: SaarthiConstants.serviceCategories
                .where((c) => c.emergency)
                .map((c) => Chip(avatar: Icon(c.icon, size: 16, color: c.color), label: Text(c.label)))
                .toList(),
          ),
        ],
      ),
    );
  }
}
