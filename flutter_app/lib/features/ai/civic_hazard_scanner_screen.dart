import 'package:flutter/material.dart';
import 'package:image_picker/image_picker.dart';
import 'package:provider/provider.dart';
import '../../core/config/app_config.dart';
import '../../core/services/native_device_service.dart';
import '../../core/state/app_state.dart';
import '../../shared/widgets/common_widgets.dart';

class CivicHazardScannerScreen extends StatefulWidget {
  const CivicHazardScannerScreen({super.key});

  @override
  State<CivicHazardScannerScreen> createState() => _CivicHazardScannerScreenState();
}

class _CivicHazardScannerScreenState extends State<CivicHazardScannerScreen> {
  final _locationCtrl = TextEditingController(text: 'Delhi NCR');
  PickedMediaData? _photo;
  bool _loading = false;
  Map<String, dynamic>? _result;

  Future<void> _pick(ImageSource source) async {
    try {
      final p = await context.read<SaarthiAppState>().device.pickImage(source: source);
      if (p != null && mounted) setState(() => _photo = p);
    } catch (e) {
      if (mounted) showSaarthiSnack(context, e.toString(), isError: true);
    }
  }

  Future<void> _analyze() async {
    final app = context.read<SaarthiAppState>();
    if (_photo == null) {
      showSaarthiSnack(context, 'Capture or select a civic hazard photo first.', isError: true);
      return;
    }
    setState(() {
      _loading = true;
      _result = null;
    });
    try {
      final res = await app.api.postJson(
        '/api/gemini/analyze-hazard',
        timeout: AppConfig.aiRequestTimeout,
        body: {
          'imageBase64': _photo!.base64Data,
          'mimeType': _photo!.mimeType,
          'location': _locationCtrl.text.trim(),
          'language': app.preferredLanguage,
        },
      );
      if (mounted) setState(() => _result = res);
    } catch (e) {
      if (mounted) showSaarthiSnack(context, e.toString(), isError: true);
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  @override
  void dispose() {
    _locationCtrl.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('AI Civic Hazard Scanner')),
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          MediaCaptureCard(
            label: 'Photograph blocked drain, pothole, open wire, or garbage dump',
            selectedFile: _photo?.file,
            onCameraTap: () => _pick(ImageSource.camera),
            onGalleryTap: () => _pick(ImageSource.gallery),
          ),
          const SizedBox(height: 12),
          Row(
            children: [
              Expanded(
                child: TextField(controller: _locationCtrl, decoration: const InputDecoration(labelText: 'Area / Landmark')),
              ),
              const SizedBox(width: 8),
              IconButton.filledTonal(
                onPressed: () async {
                  final app = context.read<SaarthiAppState>();
                  try {
                    await app.captureUserLocation();
                    _locationCtrl.text = 'GPS ${app.userLat!.toStringAsFixed(4)}, ${app.userLng!.toStringAsFixed(4)}';
                  } catch (e) {
                    if (mounted) showSaarthiSnack(context, e.toString(), isError: true);
                  }
                },
                icon: const Icon(Icons.my_location_rounded),
              ),
            ],
          ),
          const SizedBox(height: 12),
          ElevatedButton.icon(
            onPressed: _loading ? null : _analyze,
            icon: _loading ? const SizedBox(width: 18, height: 18, child: CircularProgressIndicator(strokeWidth: 2, color: Colors.white)) : const Icon(Icons.security_rounded),
            label: Text(_loading ? 'Assessing Hazard...' : 'Analyze Hazard & Route Dept'),
          ),
          if (_result != null) ...[
            const SizedBox(height: 14),
            AiResultPanel(title: 'Civic Hazard Assessment', data: _result!),
          ],
        ],
      ),
    );
  }
}
