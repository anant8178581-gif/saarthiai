import 'package:flutter/material.dart';
import 'package:image_picker/image_picker.dart';
import 'package:provider/provider.dart';
import '../../core/config/app_config.dart';
import '../../core/services/native_device_service.dart';
import '../../core/state/app_state.dart';
import '../../shared/widgets/common_widgets.dart';

class ArtisanStudioScreen extends StatefulWidget {
  const ArtisanStudioScreen({super.key});

  @override
  State<ArtisanStudioScreen> createState() => _ArtisanStudioScreenState();
}

class _ArtisanStudioScreenState extends State<ArtisanStudioScreen> {
  final _notesCtrl = TextEditingController();
  final _cityCtrl = TextEditingController(text: 'Jaipur, Rajasthan');
  final _rawCostCtrl = TextEditingController(text: '250');
  final _hoursCtrl = TextEditingController(text: '4');
  final _mentorQCtrl = TextEditingController(text: 'How should I package terracotta safely for pan-India shipping?');
  PickedMediaData? _photo;
  bool _loading = false;
  Map<String, dynamic>? _result;
  String _resultTitle = 'Artisan AI Result';

  Future<void> _pick(ImageSource source) async {
    try {
      final p = await context.read<SaarthiAppState>().device.pickImage(source: source);
      if (p != null && mounted) setState(() => _photo = p);
    } catch (e) {
      if (mounted) showSaarthiSnack(context, e.toString(), isError: true);
    }
  }

  Future<void> _draftListing() async {
    final app = context.read<SaarthiAppState>();
    setState(() {
      _loading = true;
      _result = null;
    });
    try {
      final res = await app.api.postJson(
        '/api/gemini/bazaar/analyze-product',
        timeout: AppConfig.aiRequestTimeout,
        body: {
          if (_photo != null) 'imageBase64': _photo!.base64Data,
          if (_photo != null) 'mimeType': _photo!.mimeType,
          'spokenNotes': _notesCtrl.text.trim(),
          'artisanCity': _cityCtrl.text.trim(),
        },
      );
      if (mounted) {
        setState(() {
          _resultTitle = 'AI Product Listing Draft';
          _result = res;
        });
      }
    } catch (e) {
      if (mounted) showSaarthiSnack(context, e.toString(), isError: true);
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  Future<void> _pricingAssist() async {
    final app = context.read<SaarthiAppState>();
    setState(() {
      _loading = true;
      _result = null;
    });
    try {
      final res = await app.api.postJson('/api/gemini/bazaar/pricing-assist', body: {
        'rawMaterialCost': num.tryParse(_rawCostCtrl.text.trim()) ?? 250,
        'hoursSpent': num.tryParse(_hoursCtrl.text.trim()) ?? 4,
        'hourlyWage': 120,
        'packagingCost': 40,
        'shippingCost': 60,
        'desiredMarginPercent': 20,
      });
      if (mounted) {
        setState(() {
          _resultTitle = 'Fair Pricing Recommendation';
          _result = res;
        });
      }
    } catch (e) {
      if (mounted) showSaarthiSnack(context, e.toString(), isError: true);
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  Future<void> _askMentor() async {
    final app = context.read<SaarthiAppState>();
    setState(() {
      _loading = true;
      _result = null;
    });
    try {
      final res = await app.api.postJson('/api/gemini/bazaar/mentor', body: {
        'workshopName': app.currentUser?.displayName ?? 'Artisan Workshop',
        'craftCategories': const ['Handicraft'],
        'question': _mentorQCtrl.text.trim(),
      });
      if (mounted) {
        setState(() {
          _resultTitle = 'Artisan Business Mentor';
          _result = res;
        });
      }
    } catch (e) {
      if (mounted) showSaarthiSnack(context, e.toString(), isError: true);
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  @override
  void dispose() {
    _notesCtrl.dispose();
    _cityCtrl.dispose();
    _rawCostCtrl.dispose();
    _hoursCtrl.dispose();
    _mentorQCtrl.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Kalaa Bazaar — Artisan Studio AI')),
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          MediaCaptureCard(
            label: 'Photograph your handmade craft for instant bilingual listing',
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
                  TextField(controller: _notesCtrl, maxLines: 2, decoration: const InputDecoration(labelText: 'Craft Notes (material, size, time)')),
                  const SizedBox(height: 10),
                  TextField(controller: _cityCtrl, decoration: const InputDecoration(labelText: 'City / State')),
                  const SizedBox(height: 10),
                  Row(
                    children: [
                      Expanded(child: TextField(controller: _rawCostCtrl, keyboardType: TextInputType.number, decoration: const InputDecoration(labelText: 'Material Cost (₹)'))),
                      const SizedBox(width: 10),
                      Expanded(child: TextField(controller: _hoursCtrl, keyboardType: TextInputType.number, decoration: const InputDecoration(labelText: 'Hours Spent'))),
                    ],
                  ),
                  const SizedBox(height: 10),
                  TextField(controller: _mentorQCtrl, decoration: const InputDecoration(labelText: 'Ask Business Mentor')),
                  const SizedBox(height: 12),
                  Wrap(
                    spacing: 8,
                    runSpacing: 8,
                    children: [
                      ElevatedButton.icon(onPressed: _loading ? null : _draftListing, icon: const Icon(Icons.auto_fix_high_rounded, size: 16), label: const Text('Draft Listing')),
                      OutlinedButton.icon(onPressed: _loading ? null : _pricingAssist, icon: const Icon(Icons.currency_rupee_rounded, size: 16), label: const Text('Fair Price')),
                      OutlinedButton.icon(onPressed: _loading ? null : _askMentor, icon: const Icon(Icons.lightbulb_outline_rounded, size: 16), label: const Text('Ask Mentor')),
                    ],
                  ),
                ],
              ),
            ),
          ),
          if (_loading) const Padding(padding: EdgeInsets.all(20), child: Center(child: CircularProgressIndicator())),
          if (_result != null) ...[
            const SizedBox(height: 14),
            AiResultPanel(title: _resultTitle, data: _result!),
          ],
        ],
      ),
    );
  }
}
