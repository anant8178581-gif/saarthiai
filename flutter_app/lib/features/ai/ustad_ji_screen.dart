import 'package:flutter/material.dart';
import 'package:image_picker/image_picker.dart';
import 'package:provider/provider.dart';
import '../../core/config/app_config.dart';
import '../../core/services/native_device_service.dart';
import '../../core/state/app_state.dart';
import '../../core/theme/saarthi_theme.dart';
import '../../shared/widgets/common_widgets.dart';

class UstadJiScreen extends StatefulWidget {
  const UstadJiScreen({super.key});

  @override
  State<UstadJiScreen> createState() => _UstadJiScreenState();
}

class _UstadJiScreenState extends State<UstadJiScreen> {
  final _msgCtrl = TextEditingController();
  final List<Map<String, String>> _messages = [];
  String _trade = 'electrical';
  PickedMediaData? _pendingPhoto;
  bool _sending = false;
  bool _listening = false;

  Future<void> _send() async {
    final app = context.read<SaarthiAppState>();
    final text = _msgCtrl.text.trim();
    if (text.isEmpty && _pendingPhoto == null) return;

    setState(() {
      _messages.add({'role': 'user', 'text': text.isEmpty ? '[Photo attached]' : text});
      _msgCtrl.clear();
      _sending = true;
    });

    try {
      final res = await app.api.postJson(
        '/api/gemini/skill-coach/chat',
        timeout: AppConfig.aiRequestTimeout,
        body: {
          'trade': _trade,
          'message': text.isEmpty ? 'Please explain what is shown in this photo and safety tips.' : text,
          'conversationHistory': _messages.take(10).toList(),
          'language': app.preferredLanguage,
          if (_pendingPhoto != null) 'imageBase64': _pendingPhoto!.base64Data,
          if (_pendingPhoto != null) 'mimeType': _pendingPhoto!.mimeType,
        },
      );
      final reply = (res['reply'] ?? res['response'] ?? res['answer'] ?? res.toString()).toString();
      if (mounted) {
        setState(() {
          _messages.add({'role': 'assistant', 'text': reply});
          _pendingPhoto = null;
        });
      }
    } catch (e) {
      if (mounted) showSaarthiSnack(context, e.toString(), isError: true);
    } finally {
      if (mounted) setState(() => _sending = false);
    }
  }

  Future<void> _toggleVoice() async {
    final app = context.read<SaarthiAppState>();
    if (_listening) {
      await app.device.stopListening();
      setState(() => _listening = false);
      return;
    }
    try {
      setState(() => _listening = true);
      await app.device.startListening(
        onResult: (words) {
          if (mounted) _msgCtrl.text = words;
        },
      );
    } catch (e) {
      setState(() => _listening = false);
      if (mounted) showSaarthiSnack(context, e.toString(), isError: true);
    }
  }

  Future<void> _attachPhoto() async {
    try {
      final p = await context.read<SaarthiAppState>().device.pickImage(source: ImageSource.camera);
      if (p != null && mounted) setState(() => _pendingPhoto = p);
    } catch (e) {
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
    final app = context.read<SaarthiAppState>();
    return Scaffold(
      appBar: AppBar(
        title: const Text('Ustad Ji — AI Skill Mentor'),
        actions: [
          DropdownButtonHideUnderline(
            child: DropdownButton<String>(
              value: _trade,
              items: const ['electrical', 'plumbing', 'carpentry', 'ac_repair', 'solar', 'welder']
                  .map((t) => DropdownMenuItem(value: t, child: Text(t.toUpperCase(), style: const TextStyle(fontSize: 11, fontWeight: FontWeight.w800))))
                  .toList(),
              onChanged: (v) {
                if (v != null) setState(() => _trade = v);
              },
            ),
          ),
          const SizedBox(width: 8),
        ],
      ),
      body: Column(
        children: [
          Expanded(
            child: _messages.isEmpty
                ? const Center(
                    child: Padding(
                      padding: EdgeInsets.all(24),
                      child: Text(
                        'Namaste! Ask Ustad Ji any wiring, plumbing, AC, welding, or site-safety question — by text, voice, or camera photo.',
                        textAlign: TextAlign.center,
                      ),
                    ),
                  )
                : ListView.builder(
                    padding: const EdgeInsets.all(14),
                    itemCount: _messages.length,
                    itemBuilder: (_, i) {
                      final m = _messages[i];
                      final isUser = m['role'] == 'user';
                      return Align(
                        alignment: isUser ? Alignment.centerRight : Alignment.centerLeft,
                        child: Container(
                          margin: const EdgeInsets.only(bottom: 10),
                          padding: const EdgeInsets.all(12),
                          constraints: BoxConstraints(maxWidth: MediaQuery.of(context).size.width * 0.82),
                          decoration: BoxDecoration(
                            color: isUser ? SaarthiColors.emeraldDark : Theme.of(context).cardColor,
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
          if (_pendingPhoto != null)
            Padding(
              padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 4),
              child: Row(
                children: [
                  const Icon(Icons.image_rounded, size: 18, color: SaarthiColors.emeraldDark),
                  const SizedBox(width: 6),
                  Expanded(child: Text('Photo attached: ${_pendingPhoto!.fileName}', overflow: TextOverflow.ellipsis)),
                  IconButton(icon: const Icon(Icons.close, size: 18), onPressed: () => setState(() => _pendingPhoto = null)),
                ],
              ),
            ),
          SafeArea(
            top: false,
            child: Padding(
              padding: const EdgeInsets.all(12),
              child: Row(
                children: [
                  IconButton(icon: const Icon(Icons.camera_alt_outlined), onPressed: _attachPhoto),
                  IconButton(
                    icon: Icon(_listening ? Icons.mic_rounded : Icons.mic_none_rounded, color: _listening ? SaarthiColors.rose : null),
                    onPressed: _toggleVoice,
                  ),
                  Expanded(
                    child: TextField(
                      controller: _msgCtrl,
                      decoration: const InputDecoration(hintText: 'Ask Ustad Ji...'),
                      onSubmitted: (_) => _send(),
                    ),
                  ),
                  const SizedBox(width: 6),
                  IconButton.filled(
                    onPressed: _sending ? null : _send,
                    icon: _sending ? const SizedBox(width: 18, height: 18, child: CircularProgressIndicator(strokeWidth: 2, color: Colors.white)) : const Icon(Icons.send_rounded),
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
