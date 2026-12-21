import 'package:flutter/material.dart';
import 'package:image_picker/image_picker.dart';
import 'package:provider/provider.dart';
import '../../core/config/app_config.dart';
import '../../core/constants/saarthi_constants.dart';
import '../../core/services/native_device_service.dart';
import '../../core/state/app_state.dart';
import '../../core/theme/saarthi_theme.dart';
import '../../shared/widgets/common_widgets.dart';

class AiMitraScreen extends StatefulWidget {
  const AiMitraScreen({super.key});

  @override
  State<AiMitraScreen> createState() => _AiMitraScreenState();
}

class _AiMitraScreenState extends State<AiMitraScreen> {
  final _msgCtrl = TextEditingController();
  final List<Map<String, String>> _history = [];
  PickedMediaData? _photo;
  bool _loading = false;
  bool _listening = false;

  Future<void> _send() async {
    final app = context.read<SaarthiAppState>();
    final msg = _msgCtrl.text.trim();
    if (msg.isEmpty && _photo == null) return;

    setState(() {
      _history.add({'role': 'user', 'text': msg.isEmpty ? '[Photo shared]' : msg});
      _msgCtrl.clear();
      _loading = true;
    });

    try {
      final res = await app.api.postJson(
        '/api/gemini/multilingual-assistant',
        timeout: AppConfig.aiRequestTimeout,
        body: {
          'userMessage': msg,
          'history': _history.take(10).toList(),
          'language': app.preferredLanguage,
          'role': app.isWorkerMode ? 'worker' : 'customer',
          if (_photo != null) 'imageBase64': _photo!.dataUrl,
        },
      );
      final reply = (res['reply'] ?? res['response'] ?? res['message'] ?? res.toString()).toString();
      if (mounted) {
        setState(() {
          _history.add({'role': 'assistant', 'text': reply});
          _photo = null;
        });
      }
    } catch (e) {
      if (mounted) showSaarthiSnack(context, e.toString(), isError: true);
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  Future<void> _toggleMic() async {
    final app = context.read<SaarthiAppState>();
    if (_listening) {
      await app.device.stopListening();
      setState(() => _listening = false);
      return;
    }
    final lang = SaarthiConstants.languages.firstWhere(
      (l) => l.id == app.preferredLanguage,
      orElse: () => SaarthiConstants.languages.first,
    );
    try {
      setState(() => _listening = true);
      await app.device.startListening(
        localeId: lang.bcp47,
        onResult: (text) {
          if (mounted) _msgCtrl.text = text;
        },
      );
    } catch (e) {
      setState(() => _listening = false);
      if (mounted) showSaarthiSnack(context, e.toString(), isError: true);
    }
  }

  @override
  void dispose() {
    _msgCtrl.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final app = context.watch<SaarthiAppState>();
    return Scaffold(
      appBar: AppBar(
        title: const Text('AI Mitra — Multilingual'),
        actions: [
          DropdownButtonHideUnderline(
            child: DropdownButton<String>(
              value: SaarthiConstants.languages.any((l) => l.id == app.preferredLanguage) ? app.preferredLanguage : 'English',
              items: SaarthiConstants.languages
                  .map((l) => DropdownMenuItem(value: l.id, child: Text(l.id, style: const TextStyle(fontSize: 12, fontWeight: FontWeight.w700))))
                  .toList(),
              onChanged: (v) {
                if (v != null) app.setLanguage(v);
              },
            ),
          ),
          const SizedBox(width: 8),
        ],
      ),
      body: Column(
        children: [
          Expanded(
            child: _history.isEmpty
                ? Center(
                    child: Padding(
                      padding: const EdgeInsets.all(24),
                      child: Column(
                        mainAxisSize: MainAxisSize.min,
                        children: [
                          const Icon(Icons.translate_rounded, size: 48, color: SaarthiColors.sky),
                          const SizedBox(height: 12),
                          Text(
                            'Ask AI Mitra in ${app.preferredLanguage} for digital services, govt schemes, bookings, or everyday help.',
                            textAlign: TextAlign.center,
                          ),
                        ],
                      ),
                    ),
                  )
                : ListView.builder(
                    padding: const EdgeInsets.all(14),
                    itemCount: _history.length,
                    itemBuilder: (_, i) {
                      final m = _history[i];
                      final isUser = m['role'] == 'user';
                      return Align(
                        alignment: isUser ? Alignment.centerRight : Alignment.centerLeft,
                        child: Container(
                          margin: const EdgeInsets.only(bottom: 10),
                          padding: const EdgeInsets.all(12),
                          constraints: BoxConstraints(maxWidth: MediaQuery.of(context).size.width * 0.84),
                          decoration: BoxDecoration(
                            color: isUser ? SaarthiColors.sky : Theme.of(context).cardColor,
                            borderRadius: BorderRadius.circular(16),
                            border: isUser ? null : Border.all(color: SaarthiColors.borderLight),
                          ),
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Text(m['text'] ?? '', style: TextStyle(color: isUser ? Colors.white : null)),
                              if (!isUser)
                                Align(
                                  alignment: Alignment.centerRight,
                                  child: IconButton(
                                    visualDensity: VisualDensity.compact,
                                    icon: const Icon(Icons.volume_up_rounded, size: 18),
                                    onPressed: () => app.device.speak(m['text'] ?? ''),
                                  ),
                                ),
                            ],
                          ),
                        ),
                      );
                    },
                  ),
          ),
          SafeArea(
            top: false,
            child: Padding(
              padding: const EdgeInsets.all(12),
              child: Row(
                children: [
                  IconButton(
                    icon: const Icon(Icons.camera_alt_outlined),
                    onPressed: () async {
                      try {
                        final p = await app.device.pickImage(source: ImageSource.camera);
                        if (p != null && mounted) setState(() => _photo = p);
                      } catch (e) {
                        if (mounted) showSaarthiSnack(context, e.toString(), isError: true);
                      }
                    },
                  ),
                  IconButton(
                    icon: Icon(_listening ? Icons.mic_rounded : Icons.mic_none_rounded, color: _listening ? SaarthiColors.rose : null),
                    onPressed: _toggleMic,
                  ),
                  Expanded(
                    child: TextField(
                      controller: _msgCtrl,
                      decoration: InputDecoration(hintText: 'Speak or type in ${app.preferredLanguage}...'),
                      onSubmitted: (_) => _send(),
                    ),
                  ),
                  const SizedBox(width: 6),
                  IconButton.filled(
                    onPressed: _loading ? null : _send,
                    icon: _loading ? const SizedBox(width: 18, height: 18, child: CircularProgressIndicator(strokeWidth: 2, color: Colors.white)) : const Icon(Icons.send_rounded),
                  ),
                ],
              ),
            ),
          ),
        ],
      ),
    );
  }
}
