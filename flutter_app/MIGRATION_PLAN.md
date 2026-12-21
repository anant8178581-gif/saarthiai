# Saarthi Native Flutter Transformation — Audit & Migration Plan

## Phase 1: Existing Codebase Audit Summary

- **Existing Web Frontend**: React 19 + TypeScript + Vite + Tailwind CSS (`App.tsx`, `components/*`, `constants.tsx`, `services/*`).
- **Existing Backend**: Node.js + Express 5 (`server.ts`, `server/authMiddleware.ts`, `server/bazaarRoutes.ts`, `server/paymentsRoutes.ts`, `server/store.ts`) running on port 3000 with JSON-persisted store (`.data/saarthi-store.json`) and Firebase Auth/Firestore integration.
- **Database**: Firebase Firestore (`ai-studio-remixhhhhsaarthi-9caccaf3-f368-404d-aa9e-ac57d595f4f5`) with rules in `firestore.rules` and schema in `firebase-blueprint.json`.
- **Authentication**: Supports `Authorization: Bearer <token>` accepting HMAC-signed `SAARTHI_SESSION.*` tokens (`/api/auth/email-session`, `/api/auth/phone/verify-otp`, `/api/auth/google-token`) AND Firebase ID tokens.
- **AI Integrations**: Server-side `@google/genai` endpoints (all API keys stay strictly on the server).
- **Payments**: Server-authoritative Razorpay integration in `server/paymentsRoutes.ts` (automatically enters labeled Sandbox Mode when `RAZORPAY_KEY_ID`/`RAZORPAY_KEY_SECRET` are absent).
- **Maps & Routing**: `@vis.gl/react-google-maps` on web, server-side Routes API (`/api/maps/route`) and Geocoding API (`/api/maps/reverse-geocode`) proxies.

## Phase 2: Complete Feature-to-Flutter Mapping

| Existing Website Feature | Native Flutter Screen | Connected Backend Endpoint(s) | Native Integration |
| :--- | :--- | :--- | :--- |
| Splash & Onboarding | `lib/features/auth/onboarding_screen.dart` | — | `flutter_secure_storage` |
| Login / Register (Email, Phone OTP, Gmail) | `lib/features/auth/login_screen.dart` | `POST /api/auth/email-session`, `/api/auth/phone/send-otp`, `/api/auth/phone/verify-otp`, `/api/auth/google-token` | `google_sign_in`, Android Keystore |
| 3-Column Workspace → Mobile Tabs | `lib/features/main_navigation_shell.dart` | — | `NavigationBar`, `PopScope` (Android back button) |
| Local Trade India (30 categories, GPS radar, bookings, wallet, certs) | `lib/features/marketplace/marketplace_hub_screen.dart` | `GET/POST /api/bookings`, `GET /api/coupons`, `GET /api/wallet`, `GET /api/pricing`, `POST /api/workers/skill-certificate` | `google_maps_flutter`, `geolocator`, `file_picker`, `flutter_local_notifications` |
| Civic Hygiene Reporting & Scanners | `lib/features/hygiene/civic_hygiene_screen.dart` | `GET/POST /api/civic/reports` | `image_picker`, `geolocator` |
| Civic & Health Hub (Dump Trucks, Hygiene Pros, Diet Studio) | `lib/features/health/civic_health_hub_screen.dart` | `GET /api/trucks/live` | `url_launcher` (`tel:`) |
| 1. AI Skill Detection & Verification | `lib/features/ai/skill_detection_screen.dart` | `POST /api/skills/verify-photo` | `image_picker`, `geolocator` |
| 2. AI Personal Skill Coach | `lib/features/ai/skill_coach_screen.dart` | `POST /api/gemini/skill-coach/assess`, `/api/gemini/skill-coach/quiz` | — |
| 3. Ustad Ji — AI Skill Mentor | `lib/features/ai/ustad_ji_screen.dart` | `POST /api/gemini/skill-coach/chat` | `image_picker`, `speech_to_text`, `flutter_tts` |
| 4. AI Waste Segregation Scanner | `lib/features/ai/waste_scanner_screen.dart` | `POST /api/gemini/waste-scanner/analyze` | `image_picker` |
| 5. AI Civic Hazard Scanner | `lib/features/ai/civic_hazard_scanner_screen.dart` | `POST /api/gemini/analyze-hazard` | `image_picker`, `geolocator` |
| 6. AI Mitra Multilingual Assistant | `lib/features/ai/ai_mitra_screen.dart` | `POST /api/gemini/multilingual-assistant` | `image_picker`, `speech_to_text`, `flutter_tts` |
| 7. AI Call Assistance | `lib/features/ai/ai_call_assistant_screen.dart` | `POST /api/gemini/live-call-turn` | `speech_to_text`, `flutter_tts` |
| 8. AI Thali Scanner | `lib/features/ai/thali_scanner_screen.dart` | `POST /api/gemini/analyze-meal` | `image_picker` |
| 9. AI Indian Diet Chart Maker | `lib/features/ai/diet_chart_screen.dart` | `POST /api/gemini/diet-chart` | — |
| 10. Kalaa Bazaar — Artisan Studio AI | `lib/features/ai/artisan_studio_screen.dart` | `POST /api/gemini/bazaar/analyze-product`, `/api/gemini/bazaar/pricing-assist`, `/api/gemini/bazaar/mentor` | `image_picker` |
| Kalaa Bazaar Marketplace | `lib/features/bazaar/kala_bazaar_screen.dart` | `GET /api/bazaar/products`, `POST /api/bazaar/orders` | `cached_network_image` |
| SOS Support System | `lib/features/sos/sos_screen.dart` | — | `url_launcher` (`tel:`), `geolocator`, `share_plus` |
| Profile, Role, Language, Theme, Data Deletion | `lib/features/profile/profile_screen.dart` | `POST /api/auth/delete-account-request` | `flutter_secure_storage` |

## Items Requiring External Credentials Before Live Production Use

- **SMS / WhatsApp OTP**: Configure `TWILIO_*` or `MSG91_AUTH_KEY` on the server for live SMS delivery (otherwise OTP runs in Sandbox mode).
- **Payments**: Configure `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, and `RAZORPAY_WEBHOOK_SECRET` on the server for real-money payments (otherwise `/api/payments/*` stays in clearly labeled Sandbox mode).
- **Google Sign-In & Firebase Android**: Place your project's `google-services.json` in `flutter_app/android/app/` and pass `--dart-define=GOOGLE_SERVER_CLIENT_ID=...` matching your OAuth Web client ID.
- **Google Maps Android SDK**: Add `GOOGLE_MAPS_API_KEY=...` to `flutter_app/android/local.properties` (never commit it).
- **Municipal Dump Truck GPS & Civic Handoff**: Currently labeled `simulated_demo` / `simulated_local` in the backend until official municipal API feeds are connected.
- **WebRTC Calling (Web-only in existing app)**: On mobile, direct native phone calling (`tel:`) and AI Call Assistance (`/api/gemini/live-call-turn`) are used natively.
