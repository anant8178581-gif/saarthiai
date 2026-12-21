import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../core/config/app_config.dart';
import '../../core/state/app_state.dart';
import '../../core/theme/saarthi_theme.dart';
import '../../shared/widgets/common_widgets.dart';

class AiCallAssistantScreen extends StatefulWidget {
  const AiCallAssistantScreen({super.key});

  @override
  State<AiCallAssistantScreen> createState() => _AiCallAssistantScreenState();
}

class _AiCallAssistantScreenState extends State<AiCallAssistantScreen> {
  final _inputCtrl = TextEditingController();
  final List<Map<String, String>> _turns = [];
  bool _loading = false;
  bool _listening = false;

  Future<void> _sendTurn() async {
    final app = context.read<SaarthiAppState>();
    final msg = _inputCtrl.text.trim();
    if (msg.isEmpty) return;

    setState(() {
      _turns.add({'role': 'user', 'text': msg});
      _inputCtrl.clear();
      _loading = true;
    });

    try {
      final res = await app.api.postJson(
        '/api/gemini/live-call-turn',
        timeout: AppConfig.aiRequestTimeout,
        body: {
          'userMessage': msg,
          'history': _turns.take(6).toList(),
          'role': app.isWorkerMode ? 'worker' : 'customer',
          'workerName': app.currentUser?.displayName ?? 'Saarthi Pro',
          if (app.userLat != null) 'customerLat': app.userLat,
          if (app.userLng != null) 'customerLng': app.userLng,
        },
      );
      final reply = (res['reply'] ?? res['assistantReply'] ?? res['spokenReply'] ?? res.toString()).toString();
      if (mounted) {
        setState(() => _turns.add({'role': 'assistant', 'text': reply}));
      }
      await app.device.speak(reply);
    } catch (e) {
      if (mounted) showSaarthiSnack(context, e.toString(), isError: true);
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  Future<void> _listen() async {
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
          if (mounted) _inputCtrl.text = words;
        },
      );
    } catch (e) {
      setState(() => _listening = false);
      if (mounted) showSaarthiSnack(context, e.toString(), isError: true);
    }
  }

  @override
  void dispose() {
    _inputCtrl.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('AI Call Assistance')),
      body: Column(
        children: [
          Container(
            width: double.infinity,
            padding: const EdgeInsets.all(14),
            color: SaarthiColors.indigo.withOpacity(0.1),
            child: const Text(
              'Practice or guide live customer-worker calls with AI voice turns, rate negotiation prompts, and polite multilingual scripts.',
              style: TextStyle(fontSize: 12.5, fontWeight: FontWeight.w600),
            ),
          ),
          Expanded(
            child: ListView.builder(
              padding: const EdgeInsets.all(14),
              itemCount: _turns.length,
              itemBuilder: (_, i) {
                final t = _turns[i];
                final isUser = t['role'] == 'user';
                return Align(
                  alignment: isUser ? Alignment.centerRight : Alignment.centerLeft,
                  child: Card(
                    color: isUser ? SaarthiColors.indigo : null,
                    margin: const EdgeInsets.only(bottom: 10),
                    child: Padding(
                      padding: const EdgeInsets.all(12),
                      child: Text(t['text'] ?? '', style: TextStyle(color: isUser ? Colors.white : null)),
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
                  IconButton.filledTonal(
                    onPressed: _listen,
                    icon: Icon(_listening ? Icons.mic_rounded : Icons.mic_none_rounded, color: _listening ? SaarthiColors.rose : null),
                  ),
                  const SizedBox(width: 6),
                  Expanded(
                    child: TextField(
                      controller: _inputCtrl,
                      decoration: const InputDecoration(hintText: 'Speak or type call message...'),
                      onSubmitted: (_) => _sendTurn(),
                    ),
                  ),
                  const SizedBox(width: 6),
                  IconButton.filled(
                    onPressed: _loading ? null : _sendTurn,
                    icon: _loading ? const SizedBox(width: 18, height: 18, child: CircularProgressIndicator(strokeWidth: 2, color: Colors.white)) : const Icon(Icons.phone_in_talk_rounded),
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
