# Build & release guide / راهنمای ساخت و انتشار
## A) Offline build without Gradle (used for the delivered APK) / ساخت آفلاین بدون Gradle
```bash
sudo apt install nodejs npm openjdk-21-jdk-headless aapt apksigner zipalign dalvik-exchange android-sdk-platform-23 zip
npm ci
node scripts/make-keystore.mjs          # once; creates ../Keystore/ (keep it OUT of git)
npm run apk                             # -> build/release/FarmingWorld3D-<version>-release.apk (+ .sha256, CERTIFICATE.txt)
```
Pipeline: `build-crops/validate` → `build-web` (esbuild IIFE, target chrome61, `es-check es9`) → `aapt` (resources+assets/www) → `javac -source 8` against `android-23` stubs → `dalvik-exchange` → `zipalign` → `apksigner` (v1+v2+v3, `--min-sdk-version 21` so v1 is included) → automatic verification (v1/v2/v3, not *Android Debug*, no permissions, not debuggable, versionCode). `ANDROID_JAR` and `FW_KEYSTORE_PROPS` environment variables override the defaults.
> Stub-API note: the shell is compiled against API 23 stubs and uses reflection for the API-28 notch mode, so it still runs on API 24–34 (targetSdk 34).

## B) Android Studio / Gradle (not executed in the authoring sandbox) / اندروید استودیو
Open `android/` (AGP 8.7.3, Gradle 8.9, JDK 17). `./gradlew` is not included (it could not be generated offline) — use Android Studio's Gradle or `gradle -p android assembleRelease bundleRelease`. Release builds **fail** without a keystore (no debug fallback). Put `Keystore/keystore.properties` next to the repo or set `FW_KEYSTORE_PROPS`.

## C) GitHub Actions
`.github/workflows/android.yml` (`workflow_dispatch` or tag `v*`): Node 20 → validate DB + logic tests → Java 17 → setup-android → Gradle 8.9 → decode secrets → `assembleRelease bundleRelease` → verify signature → upload APK + AAB. It fails if a secret is missing or the debug certificate is detected. (Not executed here.)

## D) Version bump / افزایش نسخه
Edit `version` in `package.json` (also used by Gradle and `build-apk.mjs`): `versionCode = major*10000+minor*100+patch`. Always increase it before every new upload.

## E) Upload to Cafe Bazaar / Myket / آپلود در کافه‌بازار و مایکت
1. Sign in to the developer panel (Bazaar: `developers.cafebazaar.ir`; Myket: `myket.ir/developer`), create a new app with package `com.hamidyarali.farmingworld3d`.
2. Upload `APK/FarmingWorld3D-1.0.0-release.apk`.
3. Fill texts from `Store/CafeBazaar.md` or `Store/Myket.md`; upload `Store/icon-512.png` and the 1600×900 screenshots from `Store/screenshots/`.
4. Choose the age rating yourself. Add the reviewer note. Review can take up to ~3 working days per submission (Thursday & Friday are not working days); messages arrive at the developer's registered e-mail. The exact field limits of each store change over time — I could not verify them; check the panel.
