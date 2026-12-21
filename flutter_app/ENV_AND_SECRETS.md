# Environment Variables & Secrets Guide

## Strict Rule: Zero Secrets Inside Flutter Code

Private API keys (Gemini, Razorpay secret, Twilio/MSG91 tokens, OTP HMAC secret, session secret) **MUST remain exclusively on the Node/Express backend (`server.ts`)**. The Flutter app calls authenticated HTTPS endpoints on your backend and never embeds private keys.

## 1. Flutter Client Compile-Time Defines (`--dart-define`)

| Flag | Required | Purpose |
| :--- | :--- | :--- |
| `SAARTHI_API_BASE_URL` | Yes (prod) | HTTPS origin of your deployed Saarthi Express backend |
| `GOOGLE_SERVER_CLIENT_ID` | Optional | OAuth Web Client ID for Google Sign-In ID token verification |
| `ENABLE_NATIVE_MAPS` | Optional | `true` / `false` toggle for embedded `google_maps_flutter` radar |

## 2. Android Native Local Configuration (`flutter_app/android/local.properties`)

Never commit `local.properties` or `key.properties` to Git:

```properties
sdk.dir=/path/to/Android/Sdk
flutter.sdk=/path/to/flutter
GOOGLE_MAPS_API_KEY=your_restricted_android_maps_key
```

Restrict your Android Maps key in Google Cloud Console to:
- Android app package name: `com.saarthi.proapp`
- Your release & debug SHA-1 fingerprints
- APIs: Maps SDK for Android only

## 3. Firebase Android Configuration

Download `google-services.json` from Firebase Console (for Android app package `com.saarthi.proapp`) and place it at:
`flutter_app/android/app/google-services.json`

The Gradle file applies the `com.google.gms.google-services` plugin automatically when that file is present.

## 4. Backend Server Environment Variables (see root `.env.example`)

- `GEMINI_API_KEY` — Gemini server-side key for all 10 AI tools
- `ADMIN_EMAILS` — Verified admin email allowlist
- `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET` — Live payments (optional; Sandbox mode if unset)
- `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_PHONE_NUMBER` or `MSG91_AUTH_KEY` — Live SMS OTP (optional)
- `OTP_HMAC_SECRET` / `SESSION_SECRET` — Server-side signing secrets
