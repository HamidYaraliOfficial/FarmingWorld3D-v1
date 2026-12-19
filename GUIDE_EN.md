# FARMING WORLD 3D — Quick guide (EN)
**Install on a phone:** copy `APK/FarmingWorld3D-1.0.0-release.apk`, tap it, allow installation from this source. Android 7.0+ is required. Check integrity: `sha256sum` must equal the value in `APK/*.sha256`.

**Play:** Menu → Start game → pick a mode. Left joystick moves, drag the screen to rotate the camera, pinch to zoom, 🎥 changes camera mode. Toolbar: pick a tool, then tap a plot (the farmer walks there). First steps: **Till → Sow (free wheat seed) → Water**, use ×10/×40 speed, **Harvest** when ✅ appears, sell in the Market (🎒), buy seeds in the catalog (Seed shop building or ☰ → Catalog). Learn in the Academy building; test soil in the Laboratory. Back button: closes panels → opens the pause menu → exits only from the main menu.

**GitHub:** create an empty repository, upload the **content of `Source/`** (never `Keystore/`). Add the four Secrets (`ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`, `ANDROID_KEY_PASSWORD`) only if you want the Actions workflow (not executed here). The bilingual README with screenshots is `Source/README.md`.

**Rebuild the APK:** see `Source/documentation/BUILD_AND_RELEASE.md`. Short: install Node 18+, JDK, `aapt apksigner zipalign dalvik-exchange android-sdk-platform-23` → `npm ci` → `npm run apk` (uses `../Keystore/keystore.properties`).

**Publish on Cafe Bazaar / Myket:** panel → new app → package `com.hamidyarali.farmingworld3d` → upload the APK → paste texts from `Store/CafeBazaar.md` or `Store/Myket.md` → icon `Store/icon-512.png` → screenshots from `Store/screenshots/` → choose age rating → submit (review ≤ ~3 working days; Thu/Fri are not working days; messages go to your registered e-mail).

**The key:** read `Source/documentation/KEYSTORE.md`. The key was created in a cloud sandbox; for a key that only ever existed on your PC, replace it *before the first publication* with `node scripts/make-keystore.mjs` and rebuild. Losing it = no more updates.

**Limits:** read `Source/documentation/LIMITATIONS.md` (not tested on a real device; crop values are game approximations; no walking NPCs; synthesized audio).
