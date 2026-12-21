import 'dart:convert';
import 'dart:io';
import 'package:file_picker/file_picker.dart';
import 'package:flutter_local_notifications/flutter_local_notifications.dart';
import 'package:flutter_tts/flutter_tts.dart';
import 'package:geolocator/geolocator.dart';
import 'package:image_picker/image_picker.dart';
import 'package:permission_handler/permission_handler.dart';
import 'package:speech_to_text/speech_to_text.dart';
import 'package:url_launcher/url_launcher.dart';

class PickedMediaData {
  PickedMediaData({
    required this.file,
    required this.base64Data,
    required this.mimeType,
    required this.fileName,
  });

  final File file;
  final String base64Data;
  final String mimeType;
  final String fileName;

  String get dataUrl => 'data:$mimeType;base64,$base64Data';
}

/// Centralized native hardware & OS service wrappers with just-in-time permission requests.
class NativeDeviceService {
  final ImagePicker _imagePicker = ImagePicker();
  final SpeechToText _speech = SpeechToText();
  final FlutterTts _tts = FlutterTts();
  final FlutterLocalNotificationsPlugin _notifications = FlutterLocalNotificationsPlugin();
  bool _notificationsReady = false;

  Future<void> initNotifications() async {
    if (_notificationsReady) return;
    const androidSettings = AndroidInitializationSettings('@mipmap/ic_launcher');
    const settings = InitializationSettings(android: androidSettings);
    await _notifications.initialize(settings);
    _notificationsReady = true;
  }

  Future<void> showLocalNotification({
    required int id,
    required String title,
    required String body,
  }) async {
    await initNotifications();
    await Permission.notification.request();
    const androidDetails = AndroidNotificationDetails(
      'saarthi_updates',
      'Saarthi Booking & Civic Updates',
      channelDescription: 'Real-time updates for bookings, worker arrival, reminders, and civic reports.',
      importance: Importance.high,
      priority: Priority.high,
    );
    await _notifications.show(id, title, body, const NotificationDetails(android: androidDetails));
  }

  Future<PickedMediaData?> pickImage({
    required ImageSource source,
    int imageQuality = 80,
    double maxWidth = 1400,
  }) async {
    if (source == ImageSource.camera) {
      final status = await Permission.camera.request();
      if (!status.isGranted) {
        throw Exception('Camera permission is required to capture photos. Please enable it in Android Settings.');
      }
    }

    final xFile = await _imagePicker.pickImage(
      source: source,
      imageQuality: imageQuality,
      maxWidth: maxWidth,
    );
    if (xFile == null) return null;

    final file = File(xFile.path);
    final bytes = await file.readAsBytes();
    final ext = xFile.path.split('.').last.toLowerCase();
    final mimeType = ext == 'png' ? 'image/png' : (ext == 'webp' ? 'image/webp' : 'image/jpeg');
    return PickedMediaData(
      file: file,
      base64Data: base64Encode(bytes),
      mimeType: mimeType,
      fileName: xFile.name,
    );
  }

  Future<PlatformFile?> pickDocument({List<String> extensions = const ['pdf', 'jpg', 'jpeg', 'png']}) async {
    final result = await FilePicker.platform.pickFiles(
      type: FileType.custom,
      allowedExtensions: extensions,
      withData: false,
    );
    if (result == null || result.files.isEmpty) return null;
    return result.files.first;
  }

  Future<Position> getCurrentLocation() async {
    final serviceEnabled = await Geolocator.isLocationServiceEnabled();
    if (!serviceEnabled) {
      throw Exception('GPS / Location services are turned off. Please turn them on to find nearby Pros.');
    }

    LocationPermission permission = await Geolocator.checkPermission();
    if (permission == LocationPermission.denied) {
      permission = await Geolocator.requestPermission();
    }
    if (permission == LocationPermission.denied) {
      throw Exception('Location permission denied. Enable it to tag civic reports or find nearby Pros.');
    }
    if (permission == LocationPermission.deniedForever) {
      throw Exception('Location permission permanently denied. Please enable it in App Settings.');
    }

    return Geolocator.getCurrentPosition(
      locationSettings: const LocationSettings(
        accuracy: LocationAccuracy.high,
        timeLimit: Duration(seconds: 12),
      ),
    );
  }

  Future<bool> initSpeech() async {
    final mic = await Permission.microphone.request();
    if (!mic.isGranted) return false;
    return _speech.initialize();
  }

  Future<void> startListening({
    required void Function(String recognizedText) onResult,
    String localeId = 'en_IN',
  }) async {
    final ready = await initSpeech();
    if (!ready) {
      throw Exception('Microphone permission or speech recognition is unavailable.');
    }
    await _speech.listen(
      localeId: localeId,
      onResult: (result) => onResult(result.recognizedWords),
      listenOptions: SpeechListenOptions(partialResults: true),
    );
  }

  Future<void> stopListening() async {
    if (_speech.isListening) {
      await _speech.stop();
    }
  }

  Future<void> speak(String text, {String languageCode = 'en-IN'}) async {
    await _tts.setLanguage(languageCode);
    await _tts.setSpeechRate(0.48);
    await _tts.speak(text);
  }

  Future<void> stopSpeaking() => _tts.stop();

  Future<bool> launchPhoneDialer(String phoneNumber) async {
    final sanitized = phoneNumber.replaceAll(RegExp(r'[^0-9+]'), '');
    final uri = Uri(scheme: 'tel', path: sanitized);
    if (!await canLaunchUrl(uri)) return false;
    return launchUrl(uri);
  }

  Future<bool> launchExternalUrl(String url) async {
    final uri = Uri.tryParse(url);
    if (uri == null || (uri.scheme != 'https' && uri.scheme != 'http')) return false;
    return launchUrl(uri, mode: LaunchMode.externalApplication);
  }
}
