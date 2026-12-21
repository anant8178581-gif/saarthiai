import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../core/config/app_config.dart';
import '../../core/state/app_state.dart';
import '../../shared/widgets/common_widgets.dart';

class SkillCoachScreen extends StatefulWidget {
  const SkillCoachScreen({super.key});

  @override
  State<SkillCoachScreen> createState() => _SkillCoachScreenState();
}

class _SkillCoachScreenState extends State<SkillCoachScreen> {
  final _goalsCtrl = TextEditingController(text: 'Learn modern fittings, earthing safety, and customer estimation');
  String _trade = 'plumbing';
  String _experience = '1-3 years';
  bool _loading = false;
  Map<String, dynamic>? _assessment;
  Map<String, dynamic>? _quiz;

  Future<void> _runAssess() async {
    final app = context.read<SaarthiAppState>();
    setState(() => _loading = true);
    try {
      final res = await app.api.postJson(
        '/api/gemini/skill-coach/assess',
        timeout: AppConfig.aiRequestTimeout,
        body: {
          'trade': _trade,
          'experience': _experience,
          'learningGoals': _goalsCtrl.text.trim(),
          'preferredLanguage': app.preferredLanguage,
          'availableTimePerWeek': '4 hours',
        },
      );
      if (mounted) setState(() => _assessment = res);
    } catch (e) {
      if (mounted) showSaarthiSnack(context, e.toString(), isError: true);
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  Future<void> _generateQuiz() async {
    final app = context.read<SaarthiAppState>();
    setState(() => _loading = true);
    try {
      final res = await app.api.postJson(
        '/api/gemini/skill-coach/quiz',
        timeout: AppConfig.aiRequestTimeout,
        body: {
          'trade': _trade,
          'difficulty': 'intermediate',
          'topic': 'practical_safety',
        },
      );
      if (mounted) setState(() => _quiz = res);
    } catch (e) {
      if (mounted) showSaarthiSnack(context, e.toString(), isError: true);
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  @override
  void dispose() {
    _goalsCtrl.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('AI Personal Skill Coach')),
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          Card(
            child: Padding(
              padding: const EdgeInsets.all(14),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  DropdownButtonFormField<String>(
                    value: _trade,
                    decoration: const InputDecoration(labelText: 'Your Trade'),
                    items: const ['plumbing', 'electrical', 'carpentry', 'ac_repair', 'solar', 'welder', 'masonry']
                        .map((t) => DropdownMenuItem(value: t, child: Text(t.toUpperCase())))
                        .toList(),
                    onChanged: (v) {
                      if (v != null) setState(() => _trade = v);
                    },
                  ),
                  const SizedBox(height: 10),
                  DropdownButtonFormField<String>(
                    value: _experience,
                    decoration: const InputDecoration(labelText: 'Experience Level'),
                    items: const ['0-1 years', '1-3 years', '3-5 years', '5+ years']
                        .map((e) => DropdownMenuItem(value: e, child: Text(e)))
                        .toList(),
                    onChanged: (v) {
                      if (v != null) setState(() => _experience = v);
                    },
                  ),
                  const SizedBox(height: 10),
                  TextField(controller: _goalsCtrl, maxLines: 2, decoration: const InputDecoration(labelText: 'Learning Goals')),
                  const SizedBox(height: 14),
                  Row(
                    children: [
                      Expanded(
                        child: ElevatedButton(
                          onPressed: _loading ? null : _runAssess,
                          child: const Text('Build Roadmap'),
                        ),
                      ),
                      const SizedBox(width: 10),
                      Expanded(
                        child: OutlinedButton(
                          onPressed: _loading ? null : _generateQuiz,
                          child: const Text('Safety Quiz'),
                        ),
                      ),
                    ],
                  ),
                ],
              ),
            ),
          ),
          if (_loading) const Padding(padding: EdgeInsets.all(20), child: Center(child: CircularProgressIndicator())),
          if (_assessment != null) ...[
            const SizedBox(height: 14),
            AiResultPanel(title: 'Personalized Skill Roadmap', data: _assessment!),
          ],
          if (_quiz != null) ...[
            const SizedBox(height: 14),
            AiResultPanel(title: 'Vocational Safety Quiz', data: _quiz!),
          ],
        ],
      ),
    );
  }
}
