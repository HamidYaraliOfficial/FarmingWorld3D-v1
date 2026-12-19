# Release key / کلید امضای انتشار
**EN** — Cafe Bazaar rejects APKs signed with the *Android Debug* certificate. This project signs only with a dedicated release key (JKS, RSA 4096, 35 years, random password, alias `fw3d_release`, Owner `CN=Hamid Yarali, OU=FARMING WORLD 3D, O=Hamid Yarali`).
- The key delivered with the package was **generated inside a cloud sandbox**. If you want a key that has only ever existed on your own computer, delete it **before the first publication**, run `node scripts/make-keystore.mjs` on your PC, rebuild (`npm run apk`) and publish that build.
- Password: only in `Keystore/KEYSTORE_INFO.txt` (never in chat, logs, docs or the repo). Back up the `.jks` + password in two private places. **Lost key = no more updates.** Every update must be signed with the same key and have a higher `versionCode` (`major*10000+minor*100+patch`, 1.2.3 → 10203).
- Never commit `*.jks` / `keystore.properties` (they are in `.gitignore`).
- GitHub Actions: `base64 -w0 farmingworld3d-release.jks` (PowerShell: `[Convert]::ToBase64String([IO.File]::ReadAllBytes("x.jks"))`) → Secrets `ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`, `ANDROID_KEY_PASSWORD`.

**FA** — کافه‌بازار APK امضاشده با گواهی *Android Debug* را رد می‌کند. این پروژه فقط با کلید ریلیز اختصاصی امضا می‌کند (JKS، RSA 4096، اعتبار ۳۵ سال، رمز تصادفی، alias برابر `fw3d_release`).
- کلید همراه بسته **در یک محیط ابری ساخته شده**. اگر می‌خواهید کلیدی داشته باشید که فقط روی کامپیوتر خودتان وجود داشته، **پیش از اولین انتشار** آن را حذف کنید، روی کامپیوتر خودتان `node scripts/make-keystore.mjs` را اجرا و دوباره `npm run apk` بزنید و همان نسخه را منتشر کنید.
- رمز فقط در `Keystore/KEYSTORE_INFO.txt` است. از فایل `.jks` و رمز در دو جای خصوصی نسخهٔ پشتیبان بگیرید. **گم‌شدن کلید یعنی دیگر نمی‌توانید آپدیت بدهید.** هر آپدیت باید با همان کلید و `versionCode` بالاتر ساخته شود.
- هرگز `*.jks` و `keystore.properties` را در گیت‌هاب نگذارید.
