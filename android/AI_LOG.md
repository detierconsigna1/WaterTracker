# AI Prompt & Verification Log — WaterTrack (Android)

| Field | Value |
| --- | --- |
| Project | WaterTrack — native Android water-safety assistant |
| Course | ITMSD 1 — Final Project |
| Student | ______________________________ (fill before submission) |
| Build date | 2026-12-08 |
| APK | `Consigna_WaterTrack.apk` (final; working name in P2/P4 was `Consigna_WaterTrackAI.apk`) |
| Package / version | `ph.watertrack.ai` / 1.0 (versionCode 1) |
| Minimum Android | 8.0 (API 26), target API 36 |

## 1. AI tool and scope

| Tool | Model | Used for |
| --- | --- | --- |
| OpenCode | DeepSeek V4.1 Flash Free | Architecture, Kotlin/Compose scaffolding, Gemini REST client, SQLite persistence, UI screens, build/debug fixes, and documentation |

**Not used in this build:** Antigravity, Google AI Studio, ChatGPT, or GitHub Copilot. The guidelines recommend Antigravity or Google AI Studio; this project used OpenCode as its AI-assisted mobile engineering tool instead. Every file was compiled and verified locally with Gradle 8.13, AGP 8.13.2, Kotlin 2.3.21, and JDK 17.

## 2. Key prompts used

**P1 — Verbatim user request**

> can you help me to make a apk base on the docx req
>
> Attached: `ITMSD1-Final-Project-Guidelines-AI-Mobile-App.docx`

**P2 — Verbatim scope decisions**

> New native Kotlin/Compose app (Recommended)
>
> In-app key entry + labeled Demo Mode (Recommended)
>
> Consigna_WaterTrackAI.apk (Recommended)

**P3 — Consolidated implementation brief used to scaffold the app**

> Build “WaterTrack”, a native Android app in Kotlin + Jetpack Compose (Material 3, minSdk 26). Include onboarding, a home dashboard, a Gemini chatbot with quick prompts and topic guardrails, an embedded household safety-plan flow with JSON-schema output, history, and settings. Persist chat and plans in SQLite. Store the Gemini key in the Android Keystore through a Settings screen. Label Demo Mode clearly. Use the Gemini REST endpoint with `x-goog-api-key`, loading/error/retry states, and a custom launcher icon.

**P4 — Build and verification brief**

> Generate the Gradle wrapper, build debug and release APKs, fix Kotlin compile errors, run JVM unit tests, verify the APK with `aapt` and `apksigner`, and produce `Consigna_WaterTrackAI.apk`.

**P5 — Documentation brief**

> Write a 1–2 page AI prompt and verification log listing key prompts, at least two caught bugs or layout issues, and the device tests performed before submission.

## 3. Bugs, layout issues, and AI mistakes caught and fixed

1. **Kotlin compile error — `const val` with `trimIndent()`.** The compiler rejected `const val CHAT_SYSTEM` because a const initializer must be a compile-time constant. Fixed by changing `CHAT_SYSTEM` and `SAFETY_SYSTEM` to `val`. Evidence: `build-debug.log`, `Prompts.kt:22`.
2. **Unresolved Material 3 import.** The AI first imported `androidx.compose.material3.ExposedDropdownMenu` as a top-level symbol. In Material 3 it is a member of `ExposedDropdownMenuBoxScope`, not an importable top-level function. Removed the import; the call now resolves inside the box scope. Evidence: `build-debug.log`, `Components.kt:23`.
3. **Invalid JSON helper.** An extension was written on `SafetyPlan.Companion`, but the data class has no companion object. Replaced it with a top-level `safetyPlanFromJson()` parser during code review before the first compile.
4. **Edge-to-edge overlap.** The onboarding screen was full-screen without system-bar padding, so the title could sit under the status bar on Android 15/16. Added `systemBarsPadding()`.
5. **Keyboard overlap.** The chat input could be hidden by the soft keyboard under edge-to-edge. Added `imePadding()` to the input bar.
6. **Release signing.** Added a local release keystore and `keystore.properties`, both excluded from Git, so the final APK is signed and installable without committing secrets.

## 4. What was tested before submission

Completed locally:

- `gradlew testDebugUnitTest` — **3 tests, 0 failures, 0 errors**: demo chat label, demo safety-plan sections, and structured JSON parsing.
- `gradlew assembleDebug` — success.
- `gradlew assembleRelease` — success, signed with the release key.
- `aapt dump badging` — package `ph.watertrack.ai`, label **WaterTrack**, minSdk 26, targetSdk 36, launchable activity `ph.watertrack.ai.MainActivity`.
- `apksigner verify --print-certs` — signature valid; certificate DN `CN=WaterTrack AI, OU=ITMSD 1, O=DOrSU, L=Mati, ST=Davao Oriental, C=PH` (the signing certificate was generated before the label rebrand and is unchanged).
- APK size **13.11 MB** (13,744,715 bytes); SHA-256 `2F6A43BADB79338F537CC63C5BA49350E18E12204E7A7839727FBE18481E0A07`.
- Launcher/app label is **WaterTrack** (rebranded from the earlier working name; package id remains `ph.watertrack.ai`).
- No API key is hardcoded. `local.properties`, `keystore.properties`, and `keystore/` are gitignored.

**Not yet completed — requires a physical phone or emulator:**

- Install the APK and confirm it launches without crashing.
- Enter a real Gemini API key and verify a live chat response and a live safety plan.
- Test Wi-Fi, mobile data, airplane mode, and a denied/invalid key.
- Capture 4–6 screenshots from the running app for the UI/UX showcase.
- Rehearse the 5–7 minute live demo and prepare for oral defense questions.

> **Academic-integrity note:** Demo Mode is labelled everywhere it appears. The app never presents demo text as a live Gemini response. No API key is committed to the repository.

## 5. Component coverage

| Component | AI-assisted | Verification |
| --- | --- | --- |
| Onboarding, Home, Chat, Safety, History, Settings | Yes | Compiled, JVM tests, manual code review |
| Gemini REST client (chat + JSON schema) | Yes | Compile and error-handling review; live call pending a key |
| SQLite persistence | Yes | JVM JSON tests; on-device restart test pending |
| Android Keystore key storage | Yes | Code review; on-device save/load test pending |
| Launcher icon and Material 3 theme | Yes | `aapt` confirms adaptive icon; visual check pending |
