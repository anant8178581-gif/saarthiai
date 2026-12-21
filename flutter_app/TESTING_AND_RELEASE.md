# Testing & Android Release Checklist

## 1. Automated Verification (Run locally with Flutter SDK)

```bash
cd flutter_app
flutter pub get
flutter analyze
flutter test
```

## 2. Manual Real-Device Verification Matrix

- [ ] **Splash & Onboarding**: App starts cleanly with `#0F172A` splash screen, skips/completes 3-slide onboarding, persists state across restarts.
- [ ] **Auth Flows**: Email Sign-Up/Sign-In, Phone OTP (verify SMS/Sandbox message), Gmail/Google Sign-In, Logout clears Android Keystore session.
- [ ] **Android Back Button**: Pressing Back inside secondary tab returns to Market tab before exiting app.
- [ ] **Offline Handling**: Turning on Airplane Mode shows amber Offline Banner cleanly without crashing.
- [ ] **Permissions (Just-in-Time)**: Camera requested only when opening a scanner/camera; GPS only when tapping Radar/Tag GPS/SOS Share; Microphone only on voice tap.
- [ ] **Marketplace Hub**: All 30 trade categories load, search works, booking saves to `POST /api/bookings`, notification fires, wallet/coupons load.
- [ ] **Civic Hygiene**: Photo + GPS civic report submits to `POST /api/civic/reports` and appears in list.
- [ ] **Civic & Health**: Dump truck radar loads `/api/trucks/live` (labeled `simulated_demo`), Hygiene Pros dialer opens `tel:`.
- [ ] **All 10 AI Screens**: Every screen calls its real `/api/gemini/*` or `/api/skills/*` endpoint with loading spinner, error handling, and real server output.
- [ ] **Kalaa Bazaar**: Product search, category filter, bilingual detail sheet, cart & order submission work against `/api/bazaar/*`.
- [ ] **SOS Support**: Disclaimers clearly separate official helplines (`112/100/108/101`) from trade Pros; GPS share generates Google Maps link; dialer opens natively.

## 3. Release Signing & Google Play Store Deployment

1. Create a release upload keystore (keep backups safe; NEVER commit it):
   ```bash
   keytool -genkey -v -keystore android/saarthi-release.jks -keyalg RSA -keysize 2048 -validity 10000 -alias saarthi
   ```
2. Copy `android/key.properties.example` to `android/key.properties` and fill in your passwords.
3. Build signed **Android App Bundle (AAB)** for Google Play:
   ```bash
   flutter build appbundle --release \
     --dart-define=SAARTHI_API_BASE_URL=https://YOUR_PRODUCTION_DOMAIN \
     --dart-define=GOOGLE_SERVER_CLIENT_ID=YOUR_WEB_OAUTH_CLIENT_ID
   ```
   Output: `build/app/outputs/bundle/release/app-release.aab`
4. Build installable **Android APK** for direct testing:
   ```bash
   flutter build apk --release \
     --dart-define=SAARTHI_API_BASE_URL=https://YOUR_PRODUCTION_DOMAIN \
     --dart-define=GOOGLE_SERVER_CLIENT_ID=YOUR_WEB_OAUTH_CLIENT_ID
   ```
   Output: `build/app/outputs/flutter-apk/app-release.apk`
