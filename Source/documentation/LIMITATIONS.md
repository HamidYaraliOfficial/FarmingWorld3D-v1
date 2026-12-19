# Limitations & honest status / محدودیت‌ها و وضعیت صادقانه

## English
**Verified in the authoring sandbox**
- 1016-crop database passes the validator (0 errors; 17 "negative modelled profit" warnings are kept visible on purpose).
- 41 logic tests (Node) and 44 browser tests (Chromium + Android UA/touch emulation, served from the same virtual origin `https://appassets.androidplatform.net/`) pass: boot, new game, real taps on plots (till/sow/water), growth, panels, catalog search/filters, save/load/corrupt-save fallback, Back-button protocol, RTL/LTR, small-viewport layout overlap, old-engine simulation (modern APIs removed), broken-script and corrupt-data diagnostics, no external requests, no JS errors.
- APK: built with aapt/javac/dx/zipalign/apksigner, signed v1+v2+v3 with a fresh release key (RSA 4096), no permissions, `debuggable=false`, payload identical to the tested web build.

**NOT verified**
- The APK was **never run on a real phone or an Android emulator**. Please install it on a real device and, if anything fails, send a screenshot of the diagnostics screen shown by `boot.js`.
- Old-WebView support (Chrome 64+) is by design (ES2018 target, ES5 boot, polyfills) and by API-removal simulation in modern Chromium — not by running a real old WebView. WebGL performance on weak phones is unmeasured (software WebGL only).
- The Gradle project and GitHub workflow were written but **not executed** (Google Maven / Gradle distribution unreachable from the sandbox).
- Audio loops were generated and validated as WAV files but nobody listened to them; byte-range serving for audio in the Java shell is untested on a device.

**Design limits (not implemented or simplified)**
- Crop numbers are **game-balanced approximations** derived from agronomic archetypes plus curated overrides and deterministic per-species/per-cultivar offsets; they are *not* agronomic recommendations and cultivar differences are modelled, not independently documented. Records say so (`reference.confidence`).
- All models are low-poly primitives built in code. Machines are tools with width/fuel/wear (no drivable 3D vehicles). Animals are managed in a panel; only buildings appear in 3D. **No walking NPC characters** (seed seller, agronomist, vet… are services/advice texts). No erosion model, hail, or pipe-network editing (irrigation is per plot plus a farm pump/tank).
- Modes (Story/Free/Academy/Challenge/Pro) differ mainly by starting resources; Challenge has no timer. Graphics settings are three profiles + FPS cap (texture/shadow/density are bundled into the profile).
- Audio is procedurally synthesized (not field recordings). Persian digits are not used (Latin digits in both languages).
- Store screenshots are simulated renders of the running game, not photos of a phone.

## فارسی
**آنچه در محیط ساخت بررسی شد:** دیتابیس ۱۰۱۶ محصول بدون خطا اعتبارسنجی شد (۱۷ هشدار «سود مدل‌شدهٔ منفی» عمداً نمایان مانده)؛ ۴۱ تست منطق و ۴۴ تست مرورگر (Chromium با UA و لمس اندروید، از همان آدرس مجازی `appassets`) گذشتند؛ APK با aapt/javac/dx/zipalign/apksigner ساخته و با کلید ریلیز تازه (RSA 4096) به‌صورت v1+v2+v3 امضا شد، بدون مجوز و با `debuggable=false`؛ محتوای APK با نسخهٔ تست‌شده یکسان است.

**آنچه بررسی نشد:** APK **روی گوشی یا شبیه‌ساز واقعی اجرا نشده** است؛ لطفاً روی گوشی واقعی نصب کنید و اگر مشکل بود اسکرین‌شات صفحهٔ وضعیت `boot.js` را بفرستید. سازگاری با WebView قدیمی با شبیه‌سازی حذف APIهای جدید سنجیده شده نه با WebView قدیمی واقعی؛ کارایی روی گوشی‌های ضعیف اندازه‌گیری نشده. پروژهٔ Gradle و workflow گیت‌هاب نوشته شده ولی اجرا نشده. صداها تولید و به‌عنوان فایل WAV اعتبارسنجی شدند اما کسی به آن‌ها گوش نداده است و سرو بازه‌ای (Range) صدا در پوستهٔ جاوا روی دستگاه تست نشده.

**محدودیت‌های طراحی:** اعداد گیاهی تقریبی و متعادل‌شده برای بازی‌اند (توصیهٔ کشاورزی نیستند) و تفاوت ارقام «مدل‌شده» است نه مستند مستقل؛ همهٔ مدل‌ها اشکال ساده با کد هستند؛ ماشین‌آلات قابل رانندگی نیستند؛ دام‌ها در پنل مدیریت می‌شوند؛ شخصیت پیاده‌رو (NPC) ندارد؛ فرسایش، تگرگ و ویرایش شبکهٔ لوله نیست؛ حالت‌های بازی عمدتاً در منابع اولیه فرق دارند و حالت چالشی زمان‌سنج ندارد؛ تنظیمات گرافیک سه پروفایل + FPS است؛ صداها سنتزی‌اند؛ تصاویر استوری شبیه‌سازی‌اند.
