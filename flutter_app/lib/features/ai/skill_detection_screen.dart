import 'package:flutter/material.dart';
import 'package:image_picker/image_picker.dart';
import 'package:provider/provider.dart';
import '../../core/config/app_config.dart';
import '../../core/services/native_device_service.dart';
import '../../core/state/app_state.dart';
import '../../shared/widgets/common_widgets.dart';

class SkillDetectionScreen extends StatefulWidget {
  const SkillDetectionScreen({super.key});

  @override
  State<SkillDetectionScreen> createState() => _SkillDetectionScreenState();
}

class _SkillDetectionScreenState extends State<SkillDetectionScreen> {
  final _specCtrl = TextEditingController();
  final _descCtrl = TextEditingController();
  String _category = 'Electrician';
  PickedMediaData? _photo;
  bool _loading = false;
  Map<String, dynamic>? _result;

  static const _categories = ['Electrician', 'Plumber', 'Carpenter', 'AC Technician', 'Mason', 'Painter', 'Solar Installer', 'Welder'];

  Future<void> _pick(ImageSource source) async {
    try {
      final p = await context.read<SaarthiAppState>().device.pickImage(source: source);
      if (p != null && mounted) setState(() => _photo = p);
    } catch (e) {
      if (mounted) showSaarthiSnack(context, e.toString(), isError: true);
    }
  }

  Future<void> _verifyPhoto() async {
    final app = context.read<SaarthiAppState>();
    if (_photo == null) {
      showSaarthiSnack(context, 'Capture or select a photo of your trade work first.', isError: true);
      return;
    }
    setState(() {
      _loading = true;
      _result = null;
    });
    try {
      final res = await app.api.postJson(
        '/api/skills/verify-photo',
        timeout: AppConfig.aiRequestTimeout,
        body: {
          'imageBase64': _photo!.base64Data,
          'mimeType': _photo!.mimeType,
          'claimedCategory': _category,
          'claimedSpecialisation': _specCtrl.text.trim(),
          'description': _descCtrl.text.trim(),
          'workerName': app.currentUser?.displayName ?? 'Artisan',
          'captureSource': 'native_mobile_camera',
          if (app.userLat != null && app.userLng != null) 'geotag': {'lat': app.userLat, 'lng': app.userLng},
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
    _specCtrl.dispose();
    _descCtrl.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('AI Skill Detection & Verification')),
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          MediaCaptureCard(
            label: 'Capture your work, tools, or finished installation',
            selectedFile: _photo?.file,
            onCameraTap: () => _pick(ImageSource.camera),
            onGalleryTap: () => _pick(ImageSource.gallery),
          ),
          const SizedBox(height: 12),
          Card(
            child: Padding(
              padding: const EdgeInsets.all(14),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  DropdownButtonFormField<String>(
                    value: _category,
                    decoration: const InputDecoration(labelText: 'Trade Category'),
                    items: _categories.map((c) => DropdownMenuItem(value: c, child: Text(c))).toList(),
                    onChanged: (v) {
                      if (v != null) setState(() => _category = v);
                    },
                  ),
                  const SizedBox(height: 10),
                  TextField(controller: _specCtrl, decoration: const InputDecoration(labelText: 'Specialisation (e.g., Inverter Wiring)')),
                  const SizedBox(height: 10),
                  TextField(controller: _descCtrl, maxLines: 2, decoration: const InputDecoration(labelText: 'Brief Work Notes')),
                  const SizedBox(height: 14),
                  ElevatedButton.icon(
                    onPressed: _loading ? null : _verifyPhoto,
                    icon: _loading ? const SizedBox(width: 18, height: 18, child: CircularProgressIndicator(strokeWidth: 2, color: Colors.white)) : const Icon(Icons.verified_rounded),
                    label: Text(_loading ? 'Analysing Evidence...' : 'Run AI Skill Verification'),
                  ),
                ],
              ),
            ),
          ),
          if (_result != null) ...[
            const SizedBox(height: 14),
            AiResultPanel(title: 'Skill Verification Result', data: _result!),
          ],
        ],
      ),
    );
  }
}
