import 'dart:io';
import 'package:flutter/material.dart';
import '../../core/theme/saarthi_theme.dart';

class SaarthiSectionHeader extends StatelessWidget {
  const SaarthiSectionHeader({
    super.key,
    required this.title,
    this.subtitle,
    this.trailing,
  });

  final String title;
  final String? subtitle;
  final Widget? trailing;

  @override
  Widget build(BuildContext context) {
    return Row(
      crossAxisAlignment: CrossAxisAlignment.center,
      children: [
        Expanded(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                title,
                style: Theme.of(context).textTheme.titleMedium?.copyWith(fontWeight: FontWeight.w800),
              ),
              if (subtitle != null)
                Padding(
                  padding: const EdgeInsets.only(top: 2),
                  child: Text(
                    subtitle!,
                    style: Theme.of(context).textTheme.bodySmall?.copyWith(color: SaarthiColors.textSecondaryLight),
                  ),
                ),
            ],
          ),
        ),
        if (trailing != null) trailing!,
      ],
    );
  }
}

class OfflineBanner extends StatelessWidget {
  const OfflineBanner({super.key});

  @override
  Widget build(BuildContext context) {
    return Container(
      width: double.infinity,
      color: const Color(0xFFB45309),
      padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
      child: const Row(
        children: [
          Icon(Icons.wifi_off_rounded, color: Colors.white, size: 16),
          SizedBox(width: 8),
          Expanded(
            child: Text(
              'You are offline. Cached views remain usable; AI & booking actions require internet.',
              style: TextStyle(color: Colors.white, fontSize: 12, fontWeight: FontWeight.w600),
            ),
          ),
        ],
      ),
    );
  }
}

class MediaCaptureCard extends StatelessWidget {
  const MediaCaptureCard({
    super.key,
    required this.label,
    required this.onCameraTap,
    required this.onGalleryTap,
    this.selectedFile,
  });

  final String label;
  final File? selectedFile;
  final VoidCallback onCameraTap;
  final VoidCallback onGalleryTap;

  @override
  Widget build(BuildContext context) {
    return Card(
      child: Padding(
        padding: const EdgeInsets.all(14),
        child: Column(
          children: [
            if (selectedFile != null)
              ClipRRect(
                borderRadius: BorderRadius.circular(14),
                child: Image.file(selectedFile!, height: 190, width: double.infinity, fit: BoxFit.cover),
              )
            else
              Container(
                height: 150,
                width: double.infinity,
                decoration: BoxDecoration(
                  color: SaarthiColors.emerald.withOpacity(0.08),
                  borderRadius: BorderRadius.circular(14),
                  border: Border.all(color: SaarthiColors.emerald.withOpacity(0.25)),
                ),
                child: Column(
                  mainAxisAlignment: MainAxisAlignment.center,
                  children: [
                    const Icon(Icons.photo_camera_rounded, size: 38, color: SaarthiColors.emeraldDark),
                    const SizedBox(height: 8),
                    Text(label, style: const TextStyle(fontWeight: FontWeight.w700)),
                  ],
                ),
              ),
            const SizedBox(height: 12),
            Row(
              children: [
                Expanded(
                  child: ElevatedButton.icon(
                    onPressed: onCameraTap,
                    icon: const Icon(Icons.camera_alt_rounded, size: 18),
                    label: const Text('Camera'),
                  ),
                ),
                const SizedBox(width: 10),
                Expanded(
                  child: OutlinedButton.icon(
                    onPressed: onGalleryTap,
                    icon: const Icon(Icons.photo_library_rounded, size: 18),
                    label: const Text('Gallery'),
                  ),
                ),
              ],
            ),
          ],
        ),
      ),
    );
  }
}

class AiResultPanel extends StatelessWidget {
  const AiResultPanel({
    super.key,
    required this.title,
    required this.data,
  });

  final String title;
  final Map<String, dynamic> data;

  @override
  Widget build(BuildContext context) {
    final entries = data.entries.where((e) => e.key != 'success' && e.value != null).toList();
    return Card(
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              children: [
                const Icon(Icons.auto_awesome_rounded, color: SaarthiColors.emeraldDark, size: 20),
                const SizedBox(width: 8),
                Expanded(
                  child: Text(title, style: const TextStyle(fontWeight: FontWeight.w800, fontSize: 16)),
                ),
              ],
            ),
            const Divider(height: 22),
            ...entries.map((entry) => Padding(
                  padding: const EdgeInsets.only(bottom: 10),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        _formatKey(entry.key),
                        style: const TextStyle(fontSize: 11, fontWeight: FontWeight.w800, color: SaarthiColors.emeraldDark),
                      ),
                      const SizedBox(height: 2),
                      Text(
                        _formatValue(entry.value),
                        style: const TextStyle(fontSize: 13.5, height: 1.38),
                      ),
                    ],
                  ),
                )),
          ],
        ),
      ),
    );
  }

  String _formatKey(String k) {
    final spaced = k.replaceAllMapped(RegExp(r'([A-Z])'), (m) => ' ${m.group(1)}').replaceAll('_', ' ');
    return spaced.trim().toUpperCase();
  }

  String _formatValue(dynamic v) {
    if (v is List) {
      return v.map((item) => item is Map ? item.values.join(' · ') : '• $item').join('\n');
    }
    if (v is Map) {
      return v.entries.map((e) => '${e.key}: ${e.value}').join('\n');
    }
    return v.toString();
  }
}

void showSaarthiSnack(BuildContext context, String message, {bool isError = false}) {
  ScaffoldMessenger.of(context).showSnackBar(
    SnackBar(
      content: Text(message),
      backgroundColor: isError ? SaarthiColors.rose : SaarthiColors.navy,
      behavior: SnackBarBehavior.floating,
    ),
  );
}
