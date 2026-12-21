import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../core/config/app_config.dart';
import '../../core/state/app_state.dart';
import '../../shared/widgets/common_widgets.dart';

class DietChartScreen extends StatefulWidget {
  const DietChartScreen({super.key});

  @override
  State<DietChartScreen> createState() => _DietChartScreenState();
}

class _DietChartScreenState extends State<DietChartScreen> {
  final _calCtrl = TextEditingController(text: '2400');
  final _protCtrl = TextEditingController(text: '65');
  final _budgetCtrl = TextEditingController(text: '100');
  String _pref = 'vegetarian';
  String _activity = 'Heavy Trade Labor (Masonry, Plumbing, Carpentry)';
  bool _loading = false;
  Map<String, dynamic>? _chart;

  Future<void> _generate() async {
    final app = context.read<SaarthiAppState>();
    setState(() {
      _loading = true;
      _chart = null;
    });
    try {
      final res = await app.api.postJson(
        '/api/gemini/diet-chart',
        timeout: AppConfig.aiRequestTimeout,
        body: {
          'targetCalories': int.tryParse(_calCtrl.text.trim()) ?? 2400,
          'targetProtein': int.tryParse(_protCtrl.text.trim()) ?? 65,
          'dietaryPreference': _pref,
          'laborOrActivity': _activity,
          'budgetRupees': int.tryParse(_budgetCtrl.text.trim()) ?? 100,
          'language': app.preferredLanguage,
        },
      );
      if (mounted) setState(() => _chart = res);
    } catch (e) {
      if (mounted) showSaarthiSnack(context, e.toString(), isError: true);
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  @override
  void dispose() {
    _calCtrl.dispose();
    _protCtrl.dispose();
    _budgetCtrl.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('AI Indian Diet Chart Maker')),
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          Card(
            child: Padding(
              padding: const EdgeInsets.all(14),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  Row(
                    children: [
                      Expanded(child: TextField(controller: _calCtrl, keyboardType: TextInputType.number, decoration: const InputDecoration(labelText: 'Calories (kcal)'))),
                      const SizedBox(width: 10),
                      Expanded(child: TextField(controller: _protCtrl, keyboardType: TextInputType.number, decoration: const InputDecoration(labelText: 'Protein (g)'))),
                    ],
                  ),
                  const SizedBox(height: 10),
                  TextField(controller: _budgetCtrl, keyboardType: TextInputType.number, decoration: const InputDecoration(labelText: 'Daily Food Budget (₹)')),
                  const SizedBox(height: 10),
                  DropdownButtonFormField<String>(
                    value: _pref,
                    decoration: const InputDecoration(labelText: 'Dietary Preference'),
                    items: const ['vegetarian', 'eggetarian', 'non-vegetarian', 'vegan', 'jain']
                        .map((p) => DropdownMenuItem(value: p, child: Text(p.toUpperCase())))
                        .toList(),
                    onChanged: (v) {
                      if (v != null) setState(() => _pref = v);
                    },
                  ),
                  const SizedBox(height: 10),
                  DropdownButtonFormField<String>(
                    value: _activity,
                    decoration: const InputDecoration(labelText: 'Activity Level'),
                    items: const [
                      'Heavy Trade Labor (Masonry, Plumbing, Carpentry)',
                      'Moderate Activity (Field Work / Delivery)',
                      'Light / Office Household Routine',
                    ].map((a) => DropdownMenuItem(value: a, child: Text(a, overflow: TextOverflow.ellipsis))).toList(),
                    onChanged: (v) {
                      if (v != null) setState(() => _activity = v);
                    },
                  ),
                  const SizedBox(height: 14),
                  ElevatedButton.icon(
                    onPressed: _loading ? null : _generate,
                    icon: _loading ? const SizedBox(width: 18, height: 18, child: CircularProgressIndicator(strokeWidth: 2, color: Colors.white)) : const Icon(Icons.menu_book_rounded),
                    label: Text(_loading ? 'Generating Chart...' : 'Create Budget Diet Chart'),
                  ),
                ],
              ),
            ),
          ),
          if (_chart != null) ...[
            const SizedBox(height: 14),
            AiResultPanel(title: 'Your 1-Day Indian Diet Chart', data: _chart!),
          ],
        ],
      ),
    );
  }
}
