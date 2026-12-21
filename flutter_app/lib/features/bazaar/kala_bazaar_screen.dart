import 'package:cached_network_image/cached_network_image.dart';
import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../core/models/saarthi_models.dart';
import '../../core/state/app_state.dart';
import '../../core/theme/saarthi_theme.dart';
import '../../shared/widgets/common_widgets.dart';
import '../ai/artisan_studio_screen.dart';

class KalaBazaarScreen extends StatefulWidget {
  const KalaBazaarScreen({super.key});

  @override
  State<KalaBazaarScreen> createState() => _KalaBazaarScreenState();
}

class _KalaBazaarScreenState extends State<KalaBazaarScreen> {
  final _searchCtrl = TextEditingController();
  bool _loading = false;
  String _category = 'all';
  List<BazaarProduct> _products = const [];

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) => _loadProducts());
  }

  @override
  void dispose() {
    _searchCtrl.dispose();
    super.dispose();
  }

  Future<void> _loadProducts() async {
    final app = context.read<SaarthiAppState>();
    setState(() => _loading = true);
    try {
      final res = await app.api.getJson(
        '/api/bazaar/products',
        includeAuth: false,
        query: {
          if (_category != 'all') 'category': _category,
          if (_searchCtrl.text.trim().isNotEmpty) 'search': _searchCtrl.text.trim(),
          'limit': '30',
        },
      );
      final raw = res['products'] ?? res['items'];
      if (mounted) {
        setState(() {
          _products = raw is List
              ? raw.whereType<Map<String, dynamic>>().map(BazaarProduct.fromJson).toList()
              : const [];
        });
      }
    } catch (e) {
      if (mounted) showSaarthiSnack(context, e.toString(), isError: true);
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  Future<void> _placeCartOrder() async {
    final app = context.read<SaarthiAppState>();
    if (app.bazaarCart.isEmpty) return;
    try {
      final items = app.bazaarCart.entries
          .map((e) => {'productId': e.key, 'quantity': e.value})
          .toList();
      final res = await app.api.postJson('/api/bazaar/orders', body: {
        'items': items,
        'shippingCity': 'New Delhi',
        'shippingPincode': '110091',
        'shippingAddress': 'Saved Address',
      });
      app.clearCart();
      if (mounted) {
        showSaarthiSnack(context, 'Order placed! ID: ${res['order']?['id'] ?? 'confirmed'}');
        await _loadProducts();
      }
    } catch (e) {
      if (mounted) showSaarthiSnack(context, e.toString(), isError: true);
    }
  }

  void _openProductDetail(BazaarProduct p) {
    final app = context.read<SaarthiAppState>();
    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      showDragHandle: true,
      builder: (_) => Padding(
        padding: const EdgeInsets.fromLTRB(20, 4, 20, 24),
        child: SingleChildScrollView(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            mainAxisSize: MainAxisSize.min,
            children: [
              if (p.images.isNotEmpty)
                ClipRRect(
                  borderRadius: BorderRadius.circular(16),
                  child: _buildProductImage(p.images.first, height: 220),
                ),
              const SizedBox(height: 12),
              Text(p.title, style: const TextStyle(fontSize: 20, fontWeight: FontWeight.w900)),
              if (p.titleHindi.isNotEmpty)
                Text(p.titleHindi, style: const TextStyle(fontSize: 15, color: SaarthiColors.saffron, fontWeight: FontWeight.w600)),
              const SizedBox(height: 6),
              Text('${p.artisanName} · ${p.craftRegion} · ★ ${p.rating.toStringAsFixed(1)}',
                  style: const TextStyle(fontSize: 12.5, color: SaarthiColors.textSecondaryLight)),
              const SizedBox(height: 12),
              Text(p.description, style: const TextStyle(fontSize: 14, height: 1.45)),
              const SizedBox(height: 16),
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Text('₹${p.price}', style: const TextStyle(fontSize: 24, fontWeight: FontWeight.w900)),
                  Text('${p.stock} in stock', style: const TextStyle(fontWeight: FontWeight.w600)),
                ],
              ),
              const SizedBox(height: 14),
              ElevatedButton.icon(
                onPressed: p.stock > 0
                    ? () {
                        app.addToCart(p.id);
                        Navigator.pop(context);
                        showSaarthiSnack(context, '${p.title} added to cart.');
                      }
                    : null,
                icon: const Icon(Icons.add_shopping_cart_rounded),
                label: const Text('Add to Cart'),
              ),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildProductImage(String url, {double height = 135}) {
    if (url.startsWith('http')) {
      return CachedNetworkImage(
        imageUrl: url,
        height: height,
        width: double.infinity,
        fit: BoxFit.cover,
        errorWidget: (_, __, ___) => _imageFallback(height),
      );
    }
    return _imageFallback(height);
  }

  Widget _imageFallback(double height) => Container(
        height: height,
        width: double.infinity,
        color: SaarthiColors.amber.withOpacity(0.14),
        child: const Icon(Icons.palette_rounded, size: 42, color: SaarthiColors.saffron),
      );

  @override
  Widget build(BuildContext context) {
    final app = context.watch<SaarthiAppState>();
    return RefreshIndicator(
      onRefresh: _loadProducts,
      child: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          Card(
            color: const Color(0xFF451A03),
            child: Padding(
              padding: const EdgeInsets.all(16),
              child: Row(
                children: [
                  const Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text('कला बाजार · Kalaa Bazaar', style: TextStyle(color: Colors.amber, fontSize: 12, fontWeight: FontWeight.w800)),
                        SizedBox(height: 4),
                        Text('Direct from Indian Artisans', style: TextStyle(color: Colors.white, fontSize: 18, fontWeight: FontWeight.w900)),
                        Text('0% artisan commission default · Hindi & English listings', style: TextStyle(color: Colors.white70, fontSize: 11.5)),
                      ],
                    ),
                  ),
                  ElevatedButton.icon(
                    style: ElevatedButton.styleFrom(backgroundColor: SaarthiColors.amber, foregroundColor: SaarthiColors.navy),
                    onPressed: () => Navigator.push(context, MaterialPageRoute(builder: (_) => const ArtisanStudioScreen())),
                    icon: const Icon(Icons.auto_fix_high_rounded, size: 16),
                    label: const Text('AI Studio'),
                  ),
                ],
              ),
            ),
          ),
          const SizedBox(height: 12),
          Row(
            children: [
              Expanded(
                child: TextField(
                  controller: _searchCtrl,
                  onSubmitted: (_) => _loadProducts(),
                  decoration: const InputDecoration(
                    hintText: 'Search terracotta, brass, shawl...',
                    prefixIcon: Icon(Icons.search_rounded),
                  ),
                ),
              ),
              const SizedBox(width: 8),
              IconButton.filledTonal(onPressed: _loadProducts, icon: const Icon(Icons.search_rounded)),
            ],
          ),
          const SizedBox(height: 10),
          SingleChildScrollView(
            scrollDirection: Axis.horizontal,
            child: Row(
              children: ['all', 'pottery', 'brass', 'handloom', 'bamboo', 'painting'].map((cat) {
                final selected = _category == cat;
                return Padding(
                  padding: const EdgeInsets.only(right: 8),
                  child: ChoiceChip(
                    label: Text(cat.toUpperCase(), style: const TextStyle(fontSize: 11, fontWeight: FontWeight.w700)),
                    selected: selected,
                    onSelected: (_) {
                      setState(() => _category = cat);
                      _loadProducts();
                    },
                  ),
                );
              }).toList(),
            ),
          ),
          if (app.cartItemCount > 0) ...[
            const SizedBox(height: 12),
            ElevatedButton.icon(
              onPressed: _placeCartOrder,
              icon: const Icon(Icons.shopping_bag_rounded),
              label: Text('Place Order (${app.cartItemCount} item${app.cartItemCount > 1 ? "s" : ""})'),
            ),
          ],
          const SizedBox(height: 14),
          if (_loading)
            const Center(child: Padding(padding: EdgeInsets.all(24), child: CircularProgressIndicator()))
          else if (_products.isEmpty)
            const Card(
              child: Padding(
                padding: EdgeInsets.all(18),
                child: Text('No crafts matched your search. Pull down to refresh from Kalaa Bazaar server.'),
              ),
            )
          else
            GridView.builder(
              shrinkWrap: true,
              physics: const NeverScrollableScrollPhysics(),
              gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
                crossAxisCount: 2,
                crossAxisSpacing: 12,
                mainAxisSpacing: 12,
                childAspectRatio: 0.72,
              ),
              itemCount: _products.length,
              itemBuilder: (_, i) {
                final p = _products[i];
                return InkWell(
                  borderRadius: BorderRadius.circular(18),
                  onTap: () => _openProductDetail(p),
                  child: Card(
                    clipBehavior: Clip.antiAlias,
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        if (p.images.isNotEmpty) _buildProductImage(p.images.first, height: 128) else _imageFallback(128),
                        Padding(
                          padding: const EdgeInsets.all(10),
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Text(p.title, maxLines: 2, overflow: TextOverflow.ellipsis, style: const TextStyle(fontWeight: FontWeight.w800, fontSize: 13)),
                              const SizedBox(height: 2),
                              Text(p.craftRegion, maxLines: 1, overflow: TextOverflow.ellipsis, style: const TextStyle(fontSize: 11, color: SaarthiColors.textSecondaryLight)),
                              const SizedBox(height: 6),
                              Text('₹${p.price}', style: const TextStyle(fontWeight: FontWeight.w900, fontSize: 16, color: SaarthiColors.saffron)),
                            ],
                          ),
                        ),
                      ],
                    ),
                  ),
                );
              },
            ),
        ],
      ),
    );
  }
}
