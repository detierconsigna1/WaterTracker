# WaterTrack AI — Native Android App

Native Android version of WaterTrack for the **ITMSD 1 Final Project**. It is a
separate deliverable from the React/Vite PWA at the repository root.

| | |
| --- | --- |
| **Language / UI** | Kotlin · Jetpack Compose · Material 3 |
| **AI** | Google Gemini API (`generateContent`) — chatbot + structured safety plan |
| **Persistence** | SQLite (chat + saved plans) · DataStore (settings) |
| **Security** | Gemini key encrypted with an AES-256 Android Keystore key |
| **Min / target SDK** | 26 (Android 8.0) / 36 |
| **Package** | `ph.watertrack.ai` |
| **APK** | `Consigna_WaterTrackAI.apk` (built locally, not committed) |

## Screens

1. **Onboarding** — purpose, privacy, and a clear Demo Mode notice.
2. **Home** — AI mode chip, quick actions, and a daily water tip.
3. **Ask AI (Track A)** — domain chatbot with quick-prompt chips, multi-turn
   history, topic guardrails, loading state, error card, and retry.
4. **Safety Check (Track C)** — household inputs generate a structured JSON plan
   (risk level, treatment, storage, warning signs, emergency plan).
5. **History** — saved safety plans and the persisted conversation.
6. **Settings** — encrypted Gemini key entry, Demo Mode switch, model choice,
   local-data controls, and security notes.

## Build the APK

Requirements: **JDK 17**, **Android SDK 36** (build-tools 36), and the bundled
Gradle wrapper.

```powershell
cd android
$env:JAVA_HOME = "C:\Program Files\Eclipse Adoptium\jdk-17.0.20.101-hotspot"

# Debug build
.\gradlew.bat assembleDebug

# Unit tests
.\gradlew.bat testDebugUnitTest

# Signed release build
.\gradlew.bat assembleRelease
```

Outputs:

- Debug: `android/app/build/outputs/apk/debug/app-debug.apk`
- Release: `android/app/build/outputs/apk/release/app-release.apk`

The final renamed copy used for submission is:

```
dist/Consigna_WaterTrackAI.apk
```

## Add a Gemini API key

1. Create a free key at <https://aistudio.google.com>.
2. Open the app → **Settings** → **Gemini API key**.
3. Paste the key and tap **Save key**.

The key is encrypted on-device and is **never** written to source code, logs, or
Git. Without a key, the app runs in **Demo Mode**; every demo answer is labelled
so it is never mistaken for a live Gemini response.

## Gemini integration

- Endpoint: `POST https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent`
- Auth header: `x-goog-api-key` (never in the URL)
- Chat: system instruction + last 12 turns, `maxOutputTokens = 1024`
- Safety plan: `responseMimeType = "application/json"` + a response schema with
  `riskLevel`, `summary`, `treatmentSteps`, `storageTips`, `warningSigns`, and
  `emergencyPlan`
- Errors: mapped HTTP codes, offline detection, retry buttons, and a labelled
  Demo Mode fallback

## Project structure

```
android/
  app/src/main/java/ph/watertrack/ai/
    MainActivity.kt              # Edge-to-edge Compose entry point
    WaterTrackApplication.kt
    ai/
      GeminiClient.kt            # OkHttp REST client + JSON schema
      Prompts.kt                 # System instructions and quick prompts
      DemoResponses.kt           # Labelled offline samples
    data/
      DbHelper.kt                # SQLite schema
      ChatRepository.kt          # Chat + safety-plan persistence
      SecureKeyStore.kt          # Android Keystore AES-256 encryption
      SettingsStore.kt           # DataStore preferences
      Models.kt
    ui/
      WaterTrackApp.kt           # Bottom navigation + NavHost
      components/Components.kt
      screens/                   # Onboarding, Home, Chat, Safety, History, Settings
      theme/                     # Material 3 water palette
    vm/AppViewModel.kt           # State, Gemini calls, persistence
  app/src/test/.../LogicTest.kt  # 3 JVM tests
```

## Security notes

- `android/local.properties`, `android/keystore.properties`, `android/keystore/`,
  and all `*.apk` files are gitignored.
- The release keystore is local only. Back it up privately if you plan to publish
  updates; losing it means you cannot sign an update with the same identity.
- The app does not request camera, location, or storage permissions. It only
  needs `INTERNET` and `ACCESS_NETWORK_STATE`.

## Verification status

| Check | Status |
| --- | --- |
| Debug + release builds | ✅ Passed |
| JVM unit tests | ✅ 3/3 passed |
| APK signature (`apksigner`) | ✅ Valid |
| Package/label/SDK (`aapt`) | ✅ Verified |
| Install and launch on a phone | ⏳ Pending — no device/emulator was available in the build environment |
| Live Gemini call with a real key | ⏳ Pending — enter your key in Settings |
| 4–6 running-app screenshots | ⏳ Pending |

See [`AI_LOG.md`](AI_LOG.md) for prompts, bugs fixed, and the full verification
log.
