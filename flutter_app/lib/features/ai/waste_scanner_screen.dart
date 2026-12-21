import 'package:flutter/material.dart';
import 'package:image_picker/image_picker.dart';
import 'package:provider/provider.dart';
import '../../core/config/app_config.dart';
import '../../core/services/native_device_service.dart';
import '../../core/state/app_state.dart';
import '../../shared/widgets/common_widgets.dart';

class WasteScannerScreen extends StatefulWidget {
  const WasteScannerScreen({super.key});

  @override
  State<WasteScannerScreen> createState() => _WasteScannerScreenState();
}

class _WasteScannerScreenState extends State<WasteScannerScreen> {
  final _localityCtrl = TextEditingController(text: 'Delhi NCR (MCD Swachhata)');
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
      showSaarthiSnack(context, 'Please take or choose a photo of the waste item.', isError: true);
      return;
    }
    setState(() {
      _loading = true;
      _result = null;
    });
    try {
      final res = await app.api.postJson(
        '/api/gemini/waste-scanner/analyze',
        timeout: AppConfig.aiRequestTimeout,
        body: {
          'imageBase64': _photo!.base64Data,
          'mimeType': _photo!.mimeType,
          'userLocality': _localityCtrl.text.trim(),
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
    _localityCtrl.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('AI Waste Segregation Scanner')),
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          MediaCaptureCard(
            label: 'Point camera at bottle, food waste, cardboard, or battery',
            selectedFile: _photo?.file,
            onCameraTap: () => _pick(ImageSource.camera),
            onGalleryTap: () => _pick(ImageSource.gallery),
          ),
          const SizedBox(height: 12),
          TextField(controller: _localityCtrl, decoration: const InputDecoration(labelText: 'City / Municipal Body')),
          const SizedBox(height: 12),
          ElevatedButton.icon(
            onPressed: _loading ? null : _analyze,
            icon: _loading ? const SizedBox(width: 18, height: 18, child: CircularProgressIndicator(strokeWidth: 2, color: Colors.white)) : const Icon(Icons.recycling_rounded),
            label: Text(_loading ? 'Scanning Waste...' : 'Identify Dustbin & Disposal Guide'),
          ),
          if (_result != null) ...[
            const SizedBox(height: 14),
            AiResultPanel(title: 'Waste Segregation Result', data: _result!),
          ],
        ],
      ),
    );
  }
}
