import 'package:flutter/material.dart';
import 'package:image_picker/image_picker.dart';
import 'package:provider/provider.dart';
import '../../core/constants/saarthi_constants.dart';
import '../../core/models/saarthi_models.dart';
import '../../core/services/native_device_service.dart';
import '../../core/state/app_state.dart';
import '../../core/theme/saarthi_theme.dart';
import '../../shared/widgets/common_widgets.dart';
import '../ai/civic_hazard_scanner_screen.dart';
import '../ai/waste_scanner_screen.dart';

class CivicHygieneScreen extends StatefulWidget {
  const CivicHygieneScreen({super.key});

  @override
  State<CivicHygieneScreen> createState() => _CivicHygieneScreenState();
}

class _CivicHygieneScreenState extends State<CivicHygieneScreen> {
  final _titleCtrl = TextEditingController();
  final _descCtrl = TextEditingController();
  final _localityCtrl = TextEditingController();

  String _selectedType = SaarthiConstants.civicIssueTypes.first;
  String _severity = 'Medium';
  PickedMediaData? _photo;
  bool _submitting = false;
  bool _loadingReports = false;
  List<CivicReport> _reports = const [];

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) => _loadReports());
  }

  @override
  void dispose() {
    _titleCtrl.dispose();
    _descCtrl.dispose();
    _localityCtrl.dispose();
    super.dispose();
  }

  Future<void> _loadReports() async {
    final app = context.read<SaarthiAppState>();
    setState(() => _loadingReports = true);
    try {
      final res = await app.api.getJson('/api/civic/reports', includeAuth: false);
      final raw = res['reports'];
      if (mounted) {
        setState(() {
          _reports = raw is List
              ? raw.whereType<Map<String, dynamic>>().map(CivicReport.fromJson).toList()
              : const [];
        });
      }
    } catch (e) {
      if (mounted) showSaarthiSnack(context, e.toString(), isError: true);
    } finally {
      if (mounted) setState(() => _loadingReports = false);
    }
  }

  Future<void> _pickPhoto(ImageSource source) async {
    try {
      final picked = await context.read<SaarthiAppState>().device.pickImage(source: source);
      if (picked != null && mounted) setState(() => _photo = picked);
    } catch (e) {
      if (mounted) showSaarthiSnack(context, e.toString(), isError: true);
    }
  }

  Future<void> _tagGps() async {
    final app = context.read<SaarthiAppState>();
    try {
      await app.captureUserLocation();
      if (mounted) {
        _localityCtrl.text = 'GPS (${app.userLat!.toStringAsFixed(4)}, ${app.userLng!.toStringAsFixed(4)})';
        showSaarthiSnack(context, 'GPS coordinates attached to your civic report.');
      }
    } catch (e) {
      if (mounted) showSaarthiSnack(context, e.toString(), isError: true);
    }
  }

  Future<void> _submitReport() async {
    final app = context.read<SaarthiAppState>();
    if (_titleCtrl.text.trim().isEmpty) {
      showSaarthiSnack(context, 'Please enter a short headline for the issue.', isError: true);
      return;
    }
    setState(() => _submitting = true);
    try {
      await app.api.postJson('/api/civic/reports', body: {
        'title': _titleCtrl.text.trim(),
        'category': _selectedType,
        'severity': _severity,
        'locality': _localityCtrl.text.trim().isEmpty ? 'Local Ward' : _localityCtrl.text.trim(),
        'description': _descCtrl.text.trim(),
        if (app.userLat != null && app.userLng != null)
          'coordinates': {'lat': app.userLat, 'lng': app.userLng},
        if (_photo != null) 'beforePhotoUrl': _photo!.dataUrl,
      });
      _titleCtrl.clear();
      _descCtrl.clear();
      setState(() => _photo = null);
      if (mounted) {
        showSaarthiSnack(context, 'Civic report logged with Saarthi server.');
        await _loadReports();
      }
    } catch (e) {
      if (mounted) showSaarthiSnack(context, e.toString(), isError: true);
    } finally {
      if (mounted) setState(() => _submitting = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return RefreshIndicator(
      onRefresh: _loadReports,
      child: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          // Quick AI Scanner Shortcuts
          Row(
            children: [
              Expanded(
                child: Card(
                  color: SaarthiColors.emeraldDark,
                  child: InkWell(
                    borderRadius: BorderRadius.circular(18),
                    onTap: () => Navigator.push(context, MaterialPageRoute(builder: (_) => const WasteScannerScreen())),
                    child: const Padding(
                      padding: EdgeInsets.all(14),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Icon(Icons.recycling_rounded, color: Colors.white, size: 28),
                          SizedBox(height: 8),
                          Text('AI Waste Scanner', style: TextStyle(color: Colors.white, fontWeight: FontWeight.w800)),
                          Text('Dry / Wet / Hazard bins', style: TextStyle(color: Colors.white70, fontSize: 11.5)),
                        ],
                      ),
                    ),
                  ),
                ),
              ),
              const SizedBox(width: 10),
              Expanded(
                child: Card(
                  color: SaarthiColors.sky,
                  child: InkWell(
                    borderRadius: BorderRadius.circular(18),
                    onTap: () => Navigator.push(context, MaterialPageRoute(builder: (_) => const CivicHazardScannerScreen())),
                    child: const Padding(
                      padding: EdgeInsets.all(14),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Icon(Icons.report_problem_rounded, color: Colors.white, size: 28),
                          SizedBox(height: 8),
                          Text('AI Hazard Scanner', style: TextStyle(color: Colors.white, fontWeight: FontWeight.w800)),
                          Text('Severity & dept routing', style: TextStyle(color: Colors.white70, fontSize: 11.5)),
                        ],
                      ),
                    ),
                  ),
                ),
              ),
            ],
          ),
          const SizedBox(height: 18),

          const SaarthiSectionHeader(
            title: 'Report a Civic Hygiene Issue',
            subtitle: 'Attach camera evidence and GPS coordinates',
          ),
          const SizedBox(height: 10),
          MediaCaptureCard(
            label: 'Capture garbage, stagnant water, or drain issue',
            selectedFile: _photo?.file,
            onCameraTap: () => _pickPhoto(ImageSource.camera),
            onGalleryTap: () => _pickPhoto(ImageSource.gallery),
          ),
          const SizedBox(height: 12),
          Card(
            child: Padding(
              padding: const EdgeInsets.all(14),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  DropdownButtonFormField<String>(
                    value: _selectedType,
                    decoration: const InputDecoration(labelText: 'Issue Type'),
                    items: SaarthiConstants.civicIssueTypes
                        .map((t) => DropdownMenuItem(value: t, child: Text(t, overflow: TextOverflow.ellipsis)))
                        .toList(),
                    onChanged: (v) {
                      if (v != null) setState(() => _selectedType = v);
                    },
                  ),
                  const SizedBox(height: 10),
                  TextField(controller: _titleCtrl, decoration: const InputDecoration(labelText: 'Short Headline')),
                  const SizedBox(height: 10),
                  Row(
                    children: [
                      Expanded(
                        child: TextField(controller: _localityCtrl, decoration: const InputDecoration(labelText: 'Ward / Landmark')),
                      ),
                      const SizedBox(width: 8),
                      IconButton.filledTonal(
                        tooltip: 'Tag GPS Location',
                        onPressed: _tagGps,
                        icon: const Icon(Icons.my_location_rounded),
                      ),
                    ],
                  ),
                  const SizedBox(height: 10),
                  SegmentedButton<String>(
                    segments: const [
                      ButtonSegment(value: 'Low', label: Text('Low')),
                      ButtonSegment(value: 'Medium', label: Text('Medium')),
                      ButtonSegment(value: 'High', label: Text('High')),
                    ],
                    selected: {_severity},
                    onSelectionChanged: (s) => setState(() => _severity = s.first),
                  ),
                  const SizedBox(height: 10),
                  TextField(
                    controller: _descCtrl,
                    maxLines: 2,
                    decoration: const InputDecoration(labelText: 'Details (optional)'),
                  ),
                  const SizedBox(height: 12),
                  ElevatedButton.icon(
                    onPressed: _submitting ? null : _submitReport,
                    icon: const Icon(Icons.send_rounded, size: 18),
                    label: Text(_submitting ? 'Submitting...' : 'Submit Civic Report'),
                  ),
                ],
              ),
            ),
          ),
          const SizedBox(height: 18),

          SaarthiSectionHeader(
            title: 'Tracked Civic Reports (${_reports.length})',
            subtitle: 'Local tracking records (municipal handoff status labeled honestly)',
          ),
          const SizedBox(height: 10),
          if (_loadingReports)
            const Center(child: Padding(padding: EdgeInsets.all(16), child: CircularProgressIndicator()))
          else if (_reports.isEmpty)
            const Card(child: Padding(padding: EdgeInsets.all(16), child: Text('No civic reports logged yet.')))
          else
            ..._reports.take(15).map((r) => Padding(
                  padding: const EdgeInsets.only(bottom: 10),
                  child: Card(
                    child: ListTile(
                      leading: CircleAvatar(
                        backgroundColor: r.severity == 'High'
                            ? SaarthiColors.rose.withOpacity(0.14)
                            : SaarthiColors.sky.withOpacity(0.14),
                        child: Icon(
                          Icons.location_city_rounded,
                          color: r.severity == 'High' ? SaarthiColors.rose : SaarthiColors.sky,
                        ),
                      ),
                      title: Text(r.title, style: const TextStyle(fontWeight: FontWeight.w700)),
                      subtitle: Text('${r.locality} · ${r.status.replaceAll('_', ' ')}'),
                      trailing: Chip(label: Text(r.severity, style: const TextStyle(fontSize: 10))),
                    ),
                  ),
                )),
        ],
      ),
    );
  }
}
