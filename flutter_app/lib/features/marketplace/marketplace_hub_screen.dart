import 'package:flutter/material.dart';
import 'package:google_maps_flutter/google_maps_flutter.dart';
import 'package:provider/provider.dart';
import '../../core/config/app_config.dart';
import '../../core/constants/saarthi_constants.dart';
import '../../core/models/saarthi_models.dart';
import '../../core/state/app_state.dart';
import '../../core/theme/saarthi_theme.dart';
import '../../shared/widgets/common_widgets.dart';

class MarketplaceHubScreen extends StatefulWidget {
  const MarketplaceHubScreen({super.key});

  @override
  State<MarketplaceHubScreen> createState() => _MarketplaceHubScreenState();
}

class _MarketplaceHubScreenState extends State<MarketplaceHubScreen> {
  final _searchCtrl = TextEditingController();
  String _selectedCategory = 'all';
  bool _showMapRadar = false;
  bool _loadingBookings = false;
  List<BookingRecord> _bookings = const [];
  List<Map<String, dynamic>> _coupons = const [];
  num _walletBalance = 0;

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) => _loadData());
  }

  @override
  void dispose() {
    _searchCtrl.dispose();
    super.dispose();
  }

  Future<void> _loadData() async {
    final app = context.read<SaarthiAppState>();
    setState(() => _loadingBookings = true);
    try {
      final results = await Future.wait([
        app.api.getJson('/api/bookings'),
        app.api.getJson('/api/coupons', includeAuth: false),
        app.api.getJson('/api/wallet', query: {'uid': app.currentUser?.uid ?? 'guest-customer'}),
      ]);
      final rawBookings = results[0]['bookings'];
      final rawCoupons = results[1]['coupons'];
      final wallet = results[2]['wallet'];
      if (mounted) {
        setState(() {
          _bookings = rawBookings is List
              ? rawBookings.whereType<Map<String, dynamic>>().map(BookingRecord.fromJson).toList()
              : const [];
          _coupons = rawCoupons is List ? rawCoupons.whereType<Map<String, dynamic>>().toList() : const [];
          _walletBalance = (wallet is Map ? wallet['balanceInr'] : 0) as num? ?? 0;
        });
      }
    } catch (e) {
      if (mounted) showSaarthiSnack(context, e.toString(), isError: true);
    } finally {
      if (mounted) setState(() => _loadingBookings = false);
    }
  }

  Future<void> _createBookingDialog(ServiceCategory cat) async {
    final app = context.read<SaarthiAppState>();
    final titleCtrl = TextEditingController(text: '${cat.label} Service Visit');
    final priceCtrl = TextEditingController(text: '500');
    final couponCtrl = TextEditingController();
    final locationCtrl = TextEditingController(
      text: app.userLat != null ? '${app.userLat!.toStringAsFixed(4)}, ${app.userLng!.toStringAsFixed(4)}' : 'Delhi NCR',
    );

    final confirm = await showModalBottomSheet<bool>(
      context: context,
      isScrollControlled: true,
      showDragHandle: true,
      builder: (ctx) => Padding(
        padding: EdgeInsets.fromLTRB(20, 4, 20, MediaQuery.of(ctx).viewInsets.bottom + 20),
        child: SingleChildScrollView(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            mainAxisSize: MainAxisSize.min,
            children: [
              Text('Book ${cat.label}', style: const TextStyle(fontSize: 19, fontWeight: FontWeight.w800)),
              const SizedBox(height: 12),
              TextField(controller: titleCtrl, decoration: const InputDecoration(labelText: 'Service Description')),
              const SizedBox(height: 10),
              TextField(
                controller: priceCtrl,
                keyboardType: TextInputType.number,
                decoration: const InputDecoration(labelText: 'Proposed Rate (₹) — Negotiable'),
              ),
              const SizedBox(height: 10),
              TextField(controller: locationCtrl, decoration: const InputDecoration(labelText: 'Service Location / Landmark')),
              const SizedBox(height: 10),
              TextField(controller: couponCtrl, decoration: const InputDecoration(labelText: 'Coupon Code (Optional)')),
              const SizedBox(height: 14),
              ElevatedButton(
                onPressed: () => Navigator.pop(ctx, true),
                child: Text('Confirm Booking · Fee ₹${app.pricingConfig.customerConvenienceFee}'),
              ),
            ],
          ),
        ),
      ),
    );

    if (confirm != true) return;
    try {
      final proposed = num.tryParse(priceCtrl.text.trim()) ?? 500;
      await app.api.postJson('/api/bookings', body: {
        'workerId': 'auto-nearby',
        'workerName': 'Assigned Saarthi ${cat.label} Pro',
        'customerName': app.currentUser?.displayName ?? 'Customer',
        'category': cat.id,
        'serviceTitle': titleCtrl.text.trim(),
        'originalPrice': proposed,
        'bargainedPrice': proposed,
        'finalPrice': proposed,
        if (couponCtrl.text.trim().isNotEmpty) 'couponCode': couponCtrl.text.trim().toUpperCase(),
        'locationLabel': locationCtrl.text.trim(),
      });
      await app.device.showLocalNotification(
        id: DateTime.now().millisecondsSinceEpoch % 100000,
        title: 'Booking Confirmed: ${cat.label}',
        body: 'Your request "${titleCtrl.text.trim()}" is saved. Track status in Marketplace Hub.',
      );
      if (mounted) {
        showSaarthiSnack(context, 'Booking created and saved on Saarthi server.');
        await _loadData();
      }
    } catch (e) {
      if (mounted) showSaarthiSnack(context, e.toString(), isError: true);
    }
  }

  Future<void> _uploadSkillCertificate() async {
    final app = context.read<SaarthiAppState>();
    try {
      final picked = await app.device.pickDocument();
      if (picked == null) return;
      await app.api.postJson('/api/workers/skill-certificate', body: {
        'scheme': 'PMKVY / Skill India',
        'fileName': picked.name,
        'mimeType': picked.extension == 'pdf' ? 'application/pdf' : 'image/jpeg',
      });
      if (mounted) showSaarthiSnack(context, 'Certificate "${picked.name}" submitted for verification.');
    } catch (e) {
      if (mounted) showSaarthiSnack(context, e.toString(), isError: true);
    }
  }

  @override
  Widget build(BuildContext context) {
    final app = context.watch<SaarthiAppState>();
    final query = _searchCtrl.text.trim().toLowerCase();
    final filteredCategories = SaarthiConstants.serviceCategories.where((c) {
      final matchesCat = _selectedCategory == 'all' || c.id == _selectedCategory;
      final matchesQuery = query.isEmpty || c.label.toLowerCase().contains(query);
      return matchesCat && matchesQuery;
    }).toList();

    return RefreshIndicator(
      onRefresh: _loadData,
      child: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          // Search & GPS Radar Toggle
          Row(
            children: [
              Expanded(
                child: TextField(
                  controller: _searchCtrl,
                  onChanged: (_) => setState(() {}),
                  decoration: const InputDecoration(
                    hintText: 'Search plumber, AC, solar, cook...',
                    prefixIcon: Icon(Icons.search_rounded),
                  ),
                ),
              ),
              const SizedBox(width: 8),
              IconButton.filledTonal(
                tooltip: 'Toggle GPS Map Radar',
                onPressed: () async {
                  try {
                    await app.captureUserLocation();
                    setState(() => _showMapRadar = !_showMapRadar);
                  } catch (e) {
                    if (mounted) showSaarthiSnack(context, e.toString(), isError: true);
                  }
                },
                icon: Icon(_showMapRadar ? Icons.list_alt_rounded : Icons.radar_rounded),
              ),
            ],
          ),
          const SizedBox(height: 14),

          // Wallet & Zero-Commission Hero Strip
          Card(
            color: SaarthiColors.navy,
            child: Padding(
              padding: const EdgeInsets.all(16),
              child: Row(
                children: [
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          app.isWorkerMode ? 'Worker Zero-Commission Hub' : 'Saarthi Wallet Balance',
                          style: const TextStyle(color: Colors.white70, fontSize: 12, fontWeight: FontWeight.w600),
                        ),
                        const SizedBox(height: 4),
                        Text(
                          app.isWorkerMode
                              ? '₹${app.pricingConfig.workerMonthlyPass}/mo · ₹${app.pricingConfig.workerDailyPass}/day'
                              : '₹${_walletBalance.toStringAsFixed(0)}',
                          style: const TextStyle(color: Colors.white, fontSize: 22, fontWeight: FontWeight.w900),
                        ),
                        Text(
                          app.isWorkerMode
                              ? 'Keep 100% of every job earning (0% platform cut).'
                              : 'Fixed customer fee: ₹${app.pricingConfig.customerConvenienceFee} · ${_coupons.length} offers available',
                          style: const TextStyle(color: SaarthiColors.emerald, fontSize: 11.5, fontWeight: FontWeight.w600),
                        ),
                      ],
                    ),
                  ),
                  if (app.isWorkerMode)
                    ElevatedButton.icon(
                      onPressed: _uploadSkillCertificate,
                      icon: const Icon(Icons.upload_file_rounded, size: 16),
                      label: const Text('Cert'),
                    ),
                ],
              ),
            ),
          ),
          const SizedBox(height: 16),

          if (_showMapRadar && AppConfig.enableNativeMaps) ...[
            ClipRRect(
              borderRadius: BorderRadius.circular(18),
              child: SizedBox(
                height: 230,
                child: GoogleMap(
                  initialCameraPosition: CameraPosition(
                    target: LatLng(app.userLat ?? 28.6139, app.userLng ?? 77.2090),
                    zoom: 13.5,
                  ),
                  myLocationEnabled: app.userLat != null,
                  myLocationButtonEnabled: true,
                  markers: {
                    Marker(
                      markerId: const MarkerId('user'),
                      position: LatLng(app.userLat ?? 28.6139, app.userLng ?? 77.2090),
                      infoWindow: const InfoWindow(title: 'Your Location'),
                    ),
                  },
                ),
              ),
            ),
            const SizedBox(height: 16),
          ],

          // Service Categories Grid (all 30 trades preserved)
          SaarthiSectionHeader(
            title: 'Local Trade Services (${filteredCategories.length})',
            subtitle: 'Tap any category to book or negotiate a fair rate',
            trailing: _selectedCategory != 'all'
                ? TextButton(onPressed: () => setState(() => _selectedCategory = 'all'), child: const Text('Clear'))
                : null,
          ),
          const SizedBox(height: 10),
          GridView.builder(
            shrinkWrap: true,
            physics: const NeverScrollableScrollPhysics(),
            gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
              crossAxisCount: 3,
              childAspectRatio: 0.96,
              crossAxisSpacing: 10,
              mainAxisSpacing: 10,
            ),
            itemCount: filteredCategories.length,
            itemBuilder: (_, i) {
              final cat = filteredCategories[i];
              return InkWell(
                borderRadius: BorderRadius.circular(16),
                onTap: () => _createBookingDialog(cat),
                child: Card(
                  child: Padding(
                    padding: const EdgeInsets.all(8),
                    child: Column(
                      mainAxisAlignment: MainAxisAlignment.center,
                      children: [
                        CircleAvatar(
                          backgroundColor: cat.color.withOpacity(0.14),
                          child: Icon(cat.icon, color: cat.color, size: 22),
                        ),
                        const SizedBox(height: 6),
                        Text(
                          cat.label,
                          textAlign: TextAlign.center,
                          maxLines: 2,
                          overflow: TextOverflow.ellipsis,
                          style: const TextStyle(fontSize: 11.5, fontWeight: FontWeight.w700),
                        ),
                      ],
                    ),
                  ),
                ),
              );
            },
          ),
          const SizedBox(height: 20),

          // Active Bookings & Reminders
          SaarthiSectionHeader(
            title: 'Recent Bookings (${_bookings.length})',
            subtitle: 'Live synced with Saarthi backend',
          ),
          const SizedBox(height: 10),
          if (_loadingBookings)
            const Center(child: Padding(padding: EdgeInsets.all(16), child: CircularProgressIndicator()))
          else if (_bookings.isEmpty)
            const Card(
              child: Padding(
                padding: EdgeInsets.all(16),
                child: Text('No bookings yet. Tap a service above to book your first verified Pro.'),
              ),
            )
          else
            ..._bookings.take(10).map((b) => Padding(
                  padding: const EdgeInsets.only(bottom: 10),
                  child: Card(
                    child: ListTile(
                      leading: const CircleAvatar(
                        backgroundColor: Color(0xFFDCFCE7),
                        child: Icon(Icons.assignment_turned_in_rounded, color: SaarthiColors.emeraldDark),
                      ),
                      title: Text(b.serviceTitle, style: const TextStyle(fontWeight: FontWeight.w700)),
                      subtitle: Text('${b.workerName} · ${b.status.toUpperCase()}'),
                      trailing: Text('₹${b.finalPrice}', style: const TextStyle(fontWeight: FontWeight.w900, fontSize: 15)),
                    ),
                  ),
                )),
        ],
      ),
    );
  }
}
