# Saarthi — Native Flutter Mobile Application

This folder (`flutter_app/`) contains the **real, exportable Flutter/Dart native mobile application** for **SAARTHI – On-Demand Pros & Civic Health Network**.

It is **not** a WebView wrapper, PWA shortcut, or Chrome Home Screen link. Every screen is written natively in Dart/Material 3 and communicates directly with the existing Saarthi Node.js/Express backend (`../server.ts`).

> **Build Environment Transparency:** The cloud workspace hosting this repository does **not** have Flutter, Dart, Java, or the Android SDK installed, so no compiled `.apk` or `.aab` binary was generated inside this container. Open `flutter_app/` in **Android Studio** (or any machine with Flutter 3.22+ and Android SDK 35) to run, test, and build the signed APK/AAB.

## Quick Start in Android Studio

1. Install **Flutter SDK 3.22+**, **Android Studio**, and **Android SDK Platform 35**.
2. Open the `flutter_app/` directory in Android Studio.
3. Copy `android/key.properties.example` → `android/key.properties` when preparing release builds.
4. Add your Android Google Maps API key to `android/local.properties`:
   ```properties
   GOOGLE_MAPS_API_KEY=your_restricted_android_maps_key
   ```
5. (Optional for Firebase/Google Sign-In) Download `google-services.json` from Firebase Console and place it in `android/app/google-services.json`.
6. Fetch packages and launch on a connected Android phone or emulator:
   ```bash
   cd flutter_app
   flutter pub get
   flutter run --dart-define=SAARTHI_API_BASE_URL=https://ais-pre-gpzeew33bc5apdehgdtahf-41800157921.asia-southeast1.run.app
   ```

## Build Installable APK & Play Store AAB

```bash
# Installable release APK
flutter build apk --release \
  --dart-define=SAARTHI_API_BASE_URL=https://YOUR_BACKEND_DOMAIN

# Play Store Android App Bundle (AAB)
flutter build appbundle --release \
  --dart-define=SAARTHI_API_BASE_URL=https://YOUR_BACKEND_DOMAIN
```

## Documentation Inside `flutter_app/`

- [MIGRATION_PLAN.md](./MIGRATION_PLAN.md) — Phase 1 audit & complete website-to-Flutter screen/API map
- [ENV_AND_SECRETS.md](./ENV_AND_SECRETS.md) — Client vs. server environment variable & security guide
- [TESTING_AND_RELEASE.md](./TESTING_AND_RELEASE.md) — Automated tests, manual QA matrix, signing & release steps

## Project Structure

```text
flutter_app/
├── android/                  # Native Android Gradle, Manifest, MainActivity.kt, icons, splash
├── assets/images/            # Bundled Saarthi logo and craft imagery
├── lib/
│   ├── main.dart             # App entrypoint, Provider setup, splash & auth gate
│   ├── core/
│   │   ├── config/           # AppConfig (--dart-define, zero hardcoded secrets)
│   │   ├── constants/        # All 30 trade categories, 14+ languages, SOS helplines
│   │   ├── models/           # Strongly typed Dart models matching server.ts JSON
│   │   ├── services/         # API client, SecureStorage, AuthService, NativeDeviceService
│   │   ├── state/            # SaarthiAppState (ChangeNotifier)
│   │   └── theme/            # Material 3 Light & Dark Saarthi themes
│   ├── shared/widgets/       # Reusable headers, offline banner, media capture, AI result cards
│   └── features/
│       ├── auth/             # Onboarding & Login (Phone OTP, Email, Gmail/Google)
│       ├── marketplace/      # Local Trade India (30 categories, GPS Radar, bookings, wallet, certs)
│       ├── hygiene/          # Civic Hygiene reporting (Camera + GPS + status tracker)
│       ├── health/           # Civic & Health Hub (Dump Trucks, Hygiene Pros, Diet Studio)
│       ├── ai/               # All 10 dedicated native AI screens + AI Hub launcher
│       ├── bazaar/           # Kalaa Bazaar marketplace & checkout
│       ├── sos/              # SOS emergency helplines (112/100/108/101) & GPS share
│       └── profile/          # Role toggle, language, theme, deletion request, logout
└── test/                     # Unit tests for models, constants, and config
```
