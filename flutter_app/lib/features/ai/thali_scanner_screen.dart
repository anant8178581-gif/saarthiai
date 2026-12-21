import 'package:flutter/material.dart';
import 'package:image_picker/image_picker.dart';
import 'package:provider/provider.dart';
import '../../core/config/app_config.dart';
import '../../core/services/native_device_service.dart';
import '../../core/state/app_state.dart';
import '../../shared/widgets/common_widgets.dart';

class ThaliScannerScreen extends StatefulWidget {
  const ThaliScannerScreen({super.key});

  @override
  State<ThaliScannerScreen> createState() => _ThaliScannerScreenState();
}

class _ThaliScannerScreenState extends State<ThaliScannerScreen> {
  final _hintCtrl = TextEditingController();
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

  Future<void> _scan() async {
    final app = context.read<SaarthiAppState>();
    if (_photo == null) {
      showSaarthiSnack(context, 'Capture a photo of your thali or meal first.', isError: true);
      return;
    }
    setState(() {
      _loading = true;
      _result = null;
    });
    try {
      final res = await app.api.postJson(
        '/api/gemini/analyze-meal',
        timeout: AppConfig.aiRequestTimeout,
        body: {
          'imageBase64': _photo!.base64Data,
          'mimeType': _photo!.mimeType,
          'userMealHint': _hintCtrl.text.trim(),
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
    _hintCtrl.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('AI Thali Scanner')),
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          MediaCaptureCard(
            label: 'Photograph your Indian thali, tiffin, or snack',
            selectedFile: _photo?.file,
            onCameraTap: () => _pick(ImageSource.camera),
            onGalleryTap: () => _pick(ImageSource.gallery),
          ),
          const SizedBox(height: 12),
          TextField(
            controller: _hintCtrl,
            decoration: const InputDecoration(labelText: 'Optional Hint (e.g., 2 dal rotis, sabzi, curd)'),
          ),
          const SizedBox(height: 12),
          ElevatedButton.icon(
            onPressed: _loading ? null : _scan,
            icon: _loading ? const SizedBox(width: 18, height: 18, child: CircularProgressIndicator(strokeWidth: 2, color: Colors.white)) : const Icon(Icons.restaurant_rounded),
            label: Text(_loading ? 'Scanning Thali...' : 'Analyze Calories & Protein'),
          ),
          if (_result != null) ...[
            const SizedBox(height: 14),
            AiResultPanel(title: 'Nutrition Breakdown', data: _result!),
          ],
        ],
      ),
    );
  }
}
