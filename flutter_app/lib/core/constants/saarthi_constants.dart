import 'package:flutter/material.dart';
import '../models/saarthi_models.dart';

class ServiceCategory {
  const ServiceCategory({
    required this.id,
    required this.label,
    required this.icon,
    required this.color,
    this.emergency = false,
  });

  final String id;
  final String label;
  final IconData icon;
  final Color color;
  final bool emergency;
}

class LanguageItem {
  const LanguageItem(this.id, this.nativeLabel, this.bcp47);

  final String id;
  final String nativeLabel;
  final String bcp47;
}

/// Preserves all 30 service categories from existing `constants.tsx`.
class SaarthiConstants {
  SaarthiConstants._();

  static const List<ServiceCategory> serviceCategories = [
    ServiceCategory(id: 'plumbing', label: 'Plumbing', icon: Icons.water_drop_rounded, color: Color(0xFF2563EB), emergency: true),
    ServiceCategory(id: 'electrical', label: 'Electrical', icon: Icons.bolt_rounded, color: Color(0xFFD97706), emergency: true),
    ServiceCategory(id: 'locksmith', label: 'Lockout', icon: Icons.key_rounded, color: Color(0xFF4F46E5), emergency: true),
    ServiceCategory(id: 'medical', label: 'Medical Aid', icon: Icons.health_and_safety_rounded, color: Color(0xFFE11D48), emergency: true),
    ServiceCategory(id: 'ac_repair', label: 'AC Repair', icon: Icons.ac_unit_rounded, color: Color(0xFF0891B2), emergency: true),
    ServiceCategory(id: 'solar', label: 'Solar & Inverter', icon: Icons.solar_power_rounded, color: Color(0xFFF59E0B)),
    ServiceCategory(id: 'welder', label: 'Welding & Grill', icon: Icons.local_fire_department_rounded, color: Color(0xFFEA580C)),
    ServiceCategory(id: 'carpentry', label: 'Carpentry', icon: Icons.carpenter_rounded, color: Color(0xFFB45309)),
    ServiceCategory(id: 'painting', label: 'Painting', icon: Icons.format_paint_rounded, color: Color(0xFFDB2777)),
    ServiceCategory(id: 'waterproofing', label: 'Waterproofing', icon: Icons.shield_rounded, color: Color(0xFF0D9488)),
    ServiceCategory(id: 'ev_mechanic', label: 'EV & Bike Mech.', icon: Icons.two_wheeler_rounded, color: Color(0xFF059669), emergency: true),
    ServiceCategory(id: 'geyser', label: 'Geyser & Boiler', icon: Icons.build_rounded, color: Color(0xFFDC2626)),
    ServiceCategory(id: 'moving', label: 'Moving', icon: Icons.local_shipping_rounded, color: Color(0xFF7C3AED)),
    ServiceCategory(id: 'cleaning', label: 'Deep Cleaning', icon: Icons.cleaning_services_rounded, color: Color(0xFF0D9488)),
    ServiceCategory(id: 'pest_control', label: 'Pest Control', icon: Icons.bug_report_rounded, color: Color(0xFF16A34A)),
    ServiceCategory(id: 'gardening', label: 'Gardening', icon: Icons.yard_rounded, color: Color(0xFF10B981)),
    ServiceCategory(id: 'appliances', label: 'Appliances', icon: Icons.kitchen_rounded, color: Color(0xFFE11D48)),
    ServiceCategory(id: 'car_wash', label: 'Vehicle Wash', icon: Icons.directions_car_rounded, color: Color(0xFF0284C7)),
    ServiceCategory(id: 'beauty', label: 'Beauty/Salon', icon: Icons.content_cut_rounded, color: Color(0xFFC026D3)),
    ServiceCategory(id: 'tailoring', label: 'Tailoring', icon: Icons.checkroom_rounded, color: Color(0xFFD97706)),
    ServiceCategory(id: 'masonry', label: 'Masonry', icon: Icons.construction_rounded, color: Color(0xFF475569)),
    ServiceCategory(id: 'tiling', label: 'Flooring', icon: Icons.grid_view_rounded, color: Color(0xFF57534E)),
    ServiceCategory(id: 'it_support', label: 'IT Support', icon: Icons.laptop_mac_rounded, color: Color(0xFF1D4ED8)),
    ServiceCategory(id: 'cook', label: 'Chef/Cook', icon: Icons.restaurant_rounded, color: Color(0xFFB91C1C)),
    ServiceCategory(id: 'fitness', label: 'Fitness/Yoga', icon: Icons.fitness_center_rounded, color: Color(0xFF6D28D9)),
    ServiceCategory(id: 'security', label: 'CCTV/Sec.', icon: Icons.videocam_rounded, color: Color(0xFF3F3F46)),
    ServiceCategory(id: 'ro_service', label: 'RO Service', icon: Icons.water_rounded, color: Color(0xFF0EA5E9)),
    ServiceCategory(id: 'glass_glazing', label: 'Glass & Window', icon: Icons.window_rounded, color: Color(0xFF0E7490)),
    ServiceCategory(id: 'interior', label: 'Interior', icon: Icons.palette_rounded, color: Color(0xFF65A30D)),
    ServiceCategory(id: 'pet_care', label: 'Pet Care', icon: Icons.pets_rounded, color: Color(0xFFC2410C)),
  ];

  static const List<LanguageItem> languages = [
    LanguageItem('English', 'English', 'en_IN'),
    LanguageItem('Hindi', 'हिंदी (Hindi)', 'hi_IN'),
    LanguageItem('Hinglish', 'Hinglish (Mix)', 'hi_IN'),
    LanguageItem('Marathi', 'मराठी (Marathi)', 'mr_IN'),
    LanguageItem('Gujarati', 'ગુજરાતી (Gujarati)', 'gu_IN'),
    LanguageItem('Tamil', 'தமிழ் (Tamil)', 'ta_IN'),
    LanguageItem('Telugu', 'తెలుగు (Telugu)', 'te_IN'),
    LanguageItem('Bengali', 'বাংলা (Bengali)', 'bn_IN'),
    LanguageItem('Kannada', 'ಕನ್ನಡ (Kannada)', 'kn_IN'),
    LanguageItem('Malayalam', 'മലയാളം (Malayalam)', 'ml_IN'),
    LanguageItem('Punjabi', 'ਪੰਜਾਬੀ (Punjabi)', 'pa_IN'),
    LanguageItem('Urdu', 'اردو (Urdu)', 'ur_IN'),
    LanguageItem('Odia', 'ଓଡ଼ିଆ (Odia)', 'or_IN'),
    LanguageItem('Assamese', 'অসমীয়া (Assamese)', 'as_IN'),
  ];

  /// Reference sample of official Indian emergency helplines (clearly separated from trade Pros).
  static const List<Map<String, String>> officialHelplines = [
    {'label': 'All-in-One Emergency', 'number': '112', 'desc': 'Police, Fire & Ambulance (National)'},
    {'label': 'Police', 'number': '100', 'desc': 'Immediate law enforcement'},
    {'label': 'Ambulance', 'number': '108', 'desc': 'Medical emergency transport'},
    {'label': 'Fire Brigade', 'number': '101', 'desc': 'Fire & rescue services'},
    {'label': 'Women Helpline', 'number': '1091', 'desc': '24×7 support & safety'},
    {'label': 'Swachhata Civic', 'number': '1969', 'desc': 'Municipal sanitation helpline'},
  ];

  /// Used ONLY when offline or before backend directory search completes.
  static const List<TradeWorkerSummary> hygieneProfessionalsFallback = [
    TradeWorkerSummary(
      id: 'hyg-1',
      name: 'Ramesh Sanitation Squad',
      category: 'Deep Cleaning',
      city: 'Delhi NCR',
      rating: 4.8,
      distanceKm: 1.4,
      baseRateInr: 499,
      verified: true,
      phone: '+91 98110 22334',
      skills: ['Drain Unclogging', 'Tank Sanitization', 'Fogging'],
      lat: 28.6155,
      lng: 77.2110,
    ),
    TradeWorkerSummary(
      id: 'hyg-2',
      name: 'SwachhCare Pest & Hygiene',
      category: 'Pest Control',
      city: 'Mumbai',
      rating: 4.9,
      distanceKm: 2.1,
      baseRateInr: 650,
      verified: true,
      phone: '+91 98200 44556',
      skills: ['Anti-Larvae Spray', 'Disinfection', 'Waste Pickup'],
      lat: 19.0195,
      lng: 72.8510,
    ),
  ];

  static const List<String> civicIssueTypes = [
    'Garbage Pile / Illegal Dumping',
    'Stagnant Water / Mosquito Risk',
    'Blocked Drain / Sewer Overflow',
    'Open Manhole / Road Hazard',
    'Broken Streetlight / Dark Spot',
    'Construction Debris',
  ];
}
