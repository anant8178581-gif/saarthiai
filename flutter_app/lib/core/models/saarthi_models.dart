class SaarthiUser {
  const SaarthiUser({
    required this.uid,
    required this.email,
    required this.displayName,
    required this.role,
    this.phone = '',
    this.preferredLanguage = 'English',
    this.photoUrl,
    this.isAdmin = false,
    this.emailVerified = false,
    this.subscriptionPlan = 'none',
    this.subscriptionActive = false,
  });

  final String uid;
  final String email;
  final String displayName;
  final String role; // customer | worker | artisan | admin
  final String phone;
  final String preferredLanguage;
  final String? photoUrl;
  final bool isAdmin;
  final bool emailVerified;
  final String subscriptionPlan;
  final bool subscriptionActive;

  bool get isWorkerMode => role == 'worker' || role == 'artisan';

  factory SaarthiUser.fromJson(Map<String, dynamic> json) {
    return SaarthiUser(
      uid: (json['uid'] ?? '').toString(),
      email: (json['email'] ?? '').toString(),
      displayName: (json['displayName'] ?? json['name'] ?? 'Saarthi User').toString(),
      role: (json['role'] ?? 'customer').toString(),
      phone: (json['phone'] ?? '').toString(),
      preferredLanguage: (json['preferredLanguage'] ?? 'English').toString(),
      photoUrl: json['photoURL']?.toString(),
      isAdmin: json['isAdmin'] == true,
      emailVerified: json['emailVerified'] == true,
      subscriptionPlan: (json['subscriptionPlan'] ?? 'none').toString(),
      subscriptionActive: json['subscriptionActive'] == true,
    );
  }

  Map<String, dynamic> toJson() => {
        'uid': uid,
        'email': email,
        'displayName': displayName,
        'role': role,
        'phone': phone,
        'preferredLanguage': preferredLanguage,
        'photoURL': photoUrl,
        'isAdmin': isAdmin,
        'emailVerified': emailVerified,
        'subscriptionPlan': subscriptionPlan,
        'subscriptionActive': subscriptionActive,
      };
}

class BookingRecord {
  const BookingRecord({
    required this.id,
    required this.workerId,
    required this.workerName,
    required this.customerName,
    required this.category,
    required this.serviceTitle,
    required this.originalPrice,
    required this.finalPrice,
    required this.status,
    required this.createdAt,
    this.bargainedPrice,
    this.couponCode,
    this.scheduledFor,
    this.locationLabel,
  });

  final String id;
  final String workerId;
  final String workerName;
  final String customerName;
  final String category;
  final String serviceTitle;
  final num originalPrice;
  final num finalPrice;
  final num? bargainedPrice;
  final String? couponCode;
  final String? scheduledFor;
  final String? locationLabel;
  final String status;
  final String createdAt;

  factory BookingRecord.fromJson(Map<String, dynamic> json) => BookingRecord(
        id: (json['id'] ?? '').toString(),
        workerId: (json['workerId'] ?? '').toString(),
        workerName: (json['workerName'] ?? 'Verified Pro').toString(),
        customerName: (json['customerName'] ?? 'Customer').toString(),
        category: (json['category'] ?? 'General').toString(),
        serviceTitle: (json['serviceTitle'] ?? 'Trade Service').toString(),
        originalPrice: (json['originalPrice'] ?? json['finalPrice'] ?? 0) as num,
        finalPrice: (json['finalPrice'] ?? 0) as num,
        bargainedPrice: json['bargainedPrice'] as num?,
        couponCode: json['couponCode']?.toString(),
        scheduledFor: json['scheduledFor']?.toString(),
        locationLabel: json['locationLabel']?.toString(),
        status: (json['status'] ?? 'confirmed').toString(),
        createdAt: (json['createdAt'] ?? DateTime.now().toIso8601String()).toString(),
      );
}

class CivicReport {
  const CivicReport({
    required this.id,
    required this.title,
    required this.category,
    required this.severity,
    required this.locality,
    required this.status,
    required this.createdAt,
    this.description = '',
    this.recommendedDepartment = 'Local Municipal Ward Desk',
    this.trackingMode = 'simulated_local',
  });

  final String id;
  final String title;
  final String category;
  final String severity;
  final String locality;
  final String description;
  final String recommendedDepartment;
  final String status;
  final String trackingMode;
  final String createdAt;

  factory CivicReport.fromJson(Map<String, dynamic> json) => CivicReport(
        id: (json['id'] ?? '').toString(),
        title: (json['title'] ?? 'Civic Issue').toString(),
        category: (json['category'] ?? 'Garbage').toString(),
        severity: (json['severity'] ?? 'Medium').toString(),
        locality: (json['locality'] ?? '').toString(),
        description: (json['description'] ?? '').toString(),
        recommendedDepartment: (json['recommendedDepartment'] ?? 'Local Municipal Ward Desk').toString(),
        status: (json['status'] ?? 'submitted_local').toString(),
        trackingMode: (json['trackingMode'] ?? 'simulated_local').toString(),
        createdAt: (json['createdAt'] ?? '').toString(),
      );
}

class DumpTruckStatus {
  const DumpTruckStatus({
    required this.id,
    required this.regNumber,
    required this.locality,
    required this.lat,
    required this.lng,
    required this.status,
    required this.telemetryMode,
    this.driverName = '',
    this.etaMinutes = 15,
  });

  final String id;
  final String regNumber;
  final String locality;
  final double lat;
  final double lng;
  final String status;
  final String telemetryMode;
  final String driverName;
  final int etaMinutes;

  factory DumpTruckStatus.fromJson(Map<String, dynamic> json) {
    final loc = (json['currentLocation'] is Map) ? json['currentLocation'] as Map : const {};
    return DumpTruckStatus(
      id: (json['id'] ?? json['truckId'] ?? '').toString(),
      regNumber: (json['regNumber'] ?? 'DL-01-SW-0000').toString(),
      locality: (json['locality'] ?? json['zone'] ?? 'Ward Sector').toString(),
      lat: double.tryParse('${loc['lat'] ?? json['latitude'] ?? 28.6139}') ?? 28.6139,
      lng: double.tryParse('${loc['lng'] ?? json['longitude'] ?? 77.2090}') ?? 77.2090,
      status: (json['status'] ?? 'En Route').toString(),
      telemetryMode: (json['telemetryMode'] ?? 'simulated_demo').toString(),
      driverName: (json['driverName'] ?? '').toString(),
      etaMinutes: int.tryParse('${json['etaMinutes'] ?? 15}') ?? 15,
    );
  }
}

class BazaarProduct {
  const BazaarProduct({
    required this.id,
    required this.title,
    required this.titleHindi,
    required this.category,
    required this.description,
    required this.price,
    required this.stock,
    required this.artisanUid,
    required this.artisanName,
    required this.craftRegion,
    required this.images,
    this.customizable = false,
    this.rating = 4.8,
  });

  final String id;
  final String title;
  final String titleHindi;
  final String category;
  final String description;
  final num price;
  final int stock;
  final String artisanUid;
  final String artisanName;
  final String craftRegion;
  final List<String> images;
  final bool customizable;
  final double rating;

  factory BazaarProduct.fromJson(Map<String, dynamic> json) {
    final rawImgs = json['images'];
    return BazaarProduct(
      id: (json['id'] ?? '').toString(),
      title: (json['title'] ?? 'Handmade Craft').toString(),
      titleHindi: (json['titleHindi'] ?? '').toString(),
      category: (json['category'] ?? 'Handicraft').toString(),
      description: (json['description'] ?? '').toString(),
      price: (json['price'] ?? 0) as num,
      stock: int.tryParse('${json['stock'] ?? 0}') ?? 0,
      artisanUid: (json['artisanUid'] ?? '').toString(),
      artisanName: (json['artisanName'] ?? 'Saarthi Artisan').toString(),
      craftRegion: (json['craftRegion'] ?? 'India').toString(),
      images: rawImgs is List ? rawImgs.map((e) => e.toString()).toList() : const [],
      customizable: json['customizable'] == true,
      rating: double.tryParse('${json['rating'] ?? 4.8}') ?? 4.8,
    );
  }
}

class TradeWorkerSummary {
  const TradeWorkerSummary({
    required this.id,
    required this.name,
    required this.category,
    required this.city,
    required this.rating,
    required this.distanceKm,
    required this.baseRateInr,
    required this.verified,
    required this.phone,
    this.skills = const [],
    this.lat = 28.6139,
    this.lng = 77.2090,
  });

  final String id;
  final String name;
  final String category;
  final String city;
  final double rating;
  final double distanceKm;
  final int baseRateInr;
  final bool verified;
  final String phone;
  final List<String> skills;
  final double lat;
  final double lng;
}

class PricingConfig {
  const PricingConfig({
    this.customerConvenienceFee = 50,
    this.workerMonthlyPass = 99,
    this.workerDailyPass = 10,
    this.workerOnboardingFee = 150,
    this.priorityBoost3Days = 50,
    this.workerCommissionPercent = 0,
    this.bazaarCommissionPercent = 0,
    this.bazaarCommissionEnabled = false,
  });

  final num customerConvenienceFee;
  final num workerMonthlyPass;
  final num workerDailyPass;
  final num workerOnboardingFee;
  final num priorityBoost3Days;
  final num workerCommissionPercent;
  final num bazaarCommissionPercent;
  final bool bazaarCommissionEnabled;

  factory PricingConfig.fromJson(Map<String, dynamic> json) => PricingConfig(
        customerConvenienceFee: (json['customerConvenienceFee'] ?? 50) as num,
        workerMonthlyPass: (json['workerMonthlyPass'] ?? 99) as num,
        workerDailyPass: (json['workerDailyPass'] ?? 10) as num,
        workerOnboardingFee: (json['workerOnboardingFee'] ?? 150) as num,
        priorityBoost3Days: (json['priorityBoost3Days'] ?? 50) as num,
        workerCommissionPercent: (json['workerCommissionPercent'] ?? 0) as num,
        bazaarCommissionPercent: (json['bazaarCommissionPercent'] ?? 0) as num,
        bazaarCommissionEnabled: json['bazaarCommissionEnabled'] == true,
      );
}
