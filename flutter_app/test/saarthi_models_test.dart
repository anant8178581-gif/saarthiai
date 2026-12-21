import 'package:flutter_test/flutter_test.dart';
import 'package:saarthi_mobile/core/config/app_config.dart';
import 'package:saarthi_mobile/core/constants/saarthi_constants.dart';
import 'package:saarthi_mobile/core/models/saarthi_models.dart';

void main() {
  group('Saarthi models & constants', () {
    test('preserves all 30 Local Trade India service categories', () {
      expect(SaarthiConstants.serviceCategories.length, 30);
      expect(
        SaarthiConstants.serviceCategories.any((c) => c.id == 'plumbing' && c.emergency),
        isTrue,
      );
    });

    test('official emergency helplines include 112, 100, 108, and 101', () {
      final numbers = SaarthiConstants.officialHelplines.map((h) => h['number']).toSet();
      expect(numbers, containsAll(<String>['112', '100', '108', '101']));
    });

    test('SaarthiUser parses backend JSON accurately', () {
      final user = SaarthiUser.fromJson({
        'uid': 'u123',
        'email': 'test@example.com',
        'displayName': 'Aarav',
        'role': 'worker',
        'preferredLanguage': 'Hindi',
        'isAdmin': false,
      });
      expect(user.isWorkerMode, isTrue);
      expect(user.preferredLanguage, 'Hindi');
    });

    test('BookingRecord parses backend payload with numeric prices', () {
      final booking = BookingRecord.fromJson({
        'id': 'BK-1',
        'workerId': 'w1',
        'workerName': 'Arjun',
        'customerName': 'Rohan',
        'category': 'plumbing',
        'serviceTitle': 'Leak Repair',
        'originalPrice': 600,
        'finalPrice': 550,
        'status': 'confirmed',
        'createdAt': '2026-12-20T00:00:00Z',
      });
      expect(booking.finalPrice, 550);
      expect(booking.originalPrice, 600);
    });

    test('AppConfig uses HTTPS default endpoint with no trailing slash', () {
      expect(AppConfig.normalizedBaseUrl.endsWith('/'), isFalse);
      expect(AppConfig.isSecureEndpoint, isTrue);
    });
  });
}
