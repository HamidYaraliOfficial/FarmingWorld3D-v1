# Rebuild verification / بررسی ساخت دوباره
Performed on the delivered `Source/` copied to a clean directory (`npm ci`, new shell):
- `node scripts/build-crops.mjs` + `validate-crops.mjs` → 1016 records, 0 errors; all 15 crop JSON files byte-identical to the delivered ones (the validation report differs only by its timestamp).
- `npm test` → 41/41 logic tests passed.
- `node scripts/build-apk.mjs` → signed v1+v2+v3 with the delivered release key; `assets/www`, `classes.dex` and `resources.arsc` are **byte-identical** to the delivered APK (the final APK hash differs because signing embeds fresh timestamps/signature blocks).
- Browser end-to-end tests (44) were run against the same `build/www` that was packed into the APK.
Not verified: a physical device / emulator run (see LIMITATIONS.md).
