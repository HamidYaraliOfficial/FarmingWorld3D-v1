<div align="center">

<img src="web/assets/ui/logo.png" width="140" alt="FARMING WORLD 3D logo">

# FARMING WORLD 3D — دنیای کشاورزی

**Offline 3D farming simulator, agriculture academy & open-world farm management for Android**
**شبیه‌ساز سه‌بعدی کشاورزی، آکادمی کشاورزی و مدیریت مزرعه — کاملاً آفلاین برای اندروید**

**Created by / سازندگان: Hamid & Hamed Yarali — حمید یارعلی و حامد یارعلی**

`v1.0.0` · `Android 7.0+ (API 24)` · `100% offline` · `no permissions` · `no ads` · `1000+ crops` · `15 regions` · `fa / en`

[English](#english) · [فارسی](#فارسی)

</div>

---

<a id="english"></a>
## English

### What is it?
You start with a small farm in **ARMANIA**, a fictional country with **15 climate regions**. Till, sow, irrigate, fertilize, fight pests, harvest, sell, process, build greenhouses and orchards, buy land and found new farms across the country, and learn real agronomy in the built-in **Agriculture Academy**. Everything runs locally: no internet, no account, no ads, no in-app purchases, **no Android permissions**.

### Screenshots (real frames from the game, 1600×900)
| | | |
|---|---|---|
| ![](screenshots/en/02-farm-en.png) | ![](screenshots/en/04-sunset-orchard-en.png) | ![](screenshots/en/05-map-en.png) |
| ![](screenshots/en/06-catalog-en.png) | ![](screenshots/en/07-crop-detail-en.png) | ![](screenshots/en/09-soil-lab-en.png) |
| ![](screenshots/en/08-academy-quiz-en.png) | ![](screenshots/en/10-market-en.png) | ![](screenshots/en/12-desert-oasis-en.png) |

> The screenshots were rendered by the game itself in headless Chromium (software WebGL) with a phone-landscape UI scale — they are **simulated captures, not photos of a physical phone**. More in [`screenshots/`](screenshots).

### Features (all implemented and wired together)
- **1016 distinct crop records** in 15 JSON files (`data/crops/`): cereals, pulses, vegetables, greenhouse crops, fruit trees, small fruits, nuts, medicinal, aromatic, oil, industrial, root, tuber, forage and flower crops. Each record has identity (fa/en/scientific/family), regions (good / marginal / uneconomic per region), soil, climate, sowing, 17-style stage cycle (perennial trees get their own cycle), water, nutrition, pests/diseases, harvest and economy. A validator (`npm run crops`) checks counts, duplicate ids/names, numeric ranges and catalog references → `data/crops/crop_validation_report.json`.
- **The data are used in gameplay**: soil pH/EC, temperature windows, frost, chill hours, drought tolerance, water/N-P-K demand, pests, harvest tool, price and shelf life all drive the simulation, the shop, the academy advice and the catalog (search, group/region/season/soil/climate filters, sort, favourites, compare 3 crops).
- **3D world** (Three.js, WebGL): third-person / close / management / isometric cameras, virtual joystick, pinch-zoom, day–night cycle, four seasons, weather (sun, cloud, rain, storm + lightning, snow, fog, wind), staged plant growth meshes, trees that grow from sapling to bearing, greenhouses, drip pipes, region-specific scenery (mountains, palms, cactus, volcano, wind turbines, water).
- **Farming loop**: clear stones, level, till, sow (density), water (can / flood / strip / sprinkler / drip / subsurface / smart), fertilize (organic, urea, superphosphate, potash, NPK, micronutrients, lime, sulfur, gypsum), weeds, pests & diseases with symptoms and correct-treatment logic (bio / chemical / remove plants), prune, graft, harvest by hand or machine.
- **Machinery** really used: tractor + plow/disc/cultivator/leveler/seeder/transplanter/spreader/sprayer/combine/mower/fruit-, root-, tuber-harvester/tree shaker/trailer/pump. Wider passes, fuel cost, wear and repair.
- **Economy**: dynamic prices (supply & demand, season, quality, region, transport cost), contracts with shops, land buying / renting / selling, workers with wages, factories (flour, tomato paste, oil, cheese, yogurt, juice, dried fruit, packing, canning, compost), animals (cow, sheep, goat, chicken, duck, turkey, rabbit, bees, fish), 10 levels, 12 missions.
- **Agriculture Academy**: 49 bilingual lessons (text, worked example, quiz, practical task checked against real in-game actions) + soil & water laboratory with quick/lab tests and agronomist advice.
- **Five modes**: Story, Free, Academy, Challenge, Pro management. **3 save slots** + autosave + backup copy + corruption fallback.
- **Android-friendly**: 3 graphics profiles (Low/Medium/High), FPS cap, music/effects volumes, works from WebView Chrome ≥ 64 (ES2018 bundle + ES5 `boot.js` with polyfills and an on-screen diagnostics page).

### Honest status / limitations
See [`documentation/LIMITATIONS.md`](documentation/LIMITATIONS.md). Short version: crop values are **game-balanced approximations** (not agronomic advice); all 3D objects are code-built low-poly primitives; machines work as tools (no drivable vehicles); there are no walking NPC characters (services are buildings + advice text); audio is synthesized; **the APK was not run on a physical phone or emulator** (it was verified with aapt/apksigner and a Chromium-based end-to-end test).

### Build, test, run
```bash
npm ci                         # three.js, esbuild, es-check, playwright
npm run crops                  # regenerate + validate the 1000+ crop database
npm test                       # 41 logic tests (Node)
npm run web                    # bundle -> build/www  (ES2018, verified by es-check)
npm run e2e                    # 44 browser tests (needs Chromium via Playwright)
python3 scripts/gen-assets.py  # regenerate textures / audio / icons (numpy + Pillow)
```
**Android APK (offline, no Gradle):** `sudo apt install openjdk-21-jdk-headless aapt apksigner zipalign dalvik-exchange android-sdk-platform-23 zip`, then `node scripts/make-keystore.mjs` (once) and `npm run apk`. Details in [`documentation/BUILD_AND_RELEASE.md`](documentation/BUILD_AND_RELEASE.md). A Gradle project (`android/`) and a GitHub Actions workflow (`.github/workflows/android.yml`) are included but were **not executed** in the authoring sandbox.

### Signing (important for Cafe Bazaar / Myket)
Debug-signed APKs are rejected. The build refuses to run without a release key, never falls back to the debug key, and checks v1+v2+v3 signatures, no `Android Debug` certificate, no permissions, `debuggable=false`. **Never commit the keystore** (`*.jks`, `keystore.properties` are in `.gitignore`) and **never lose it** — updates must use the same key. See [`documentation/KEYSTORE.md`](documentation/KEYSTORE.md).

### Project structure
```
src/core      pure game logic (regions, climate, crop model, simulation, economy, academy) — Node-testable
src/render    Three.js world, plant meshes, camera, weather      src/ui   HUD + panels      src/main.js  glue, input, saves
web/          index.html, style.css, boot.js (ES5), font, textures, audio, logo
data/crops/   1016 crop records in 15 files + schema + validation report
scripts/      build-crops, validate-crops, build-web, build-apk, make-keystore, gen-assets.py, make-screenshots
android/      Android shell (Java WebView activity, resources) + Gradle project
tests/        logic tests, end-to-end tests      documentation/   guides and reports      store/   Bazaar & Myket texts
```

### License & credits
MIT — see [LICENSE](LICENSE) and [NOTICE.md](NOTICE.md). © 2026 **Hamid Yarali & Hamed Yarali**.

---

<a id="فارسی"></a>
<div dir="rtl" align="right">

## فارسی

### این بازی چیست؟
شما با یک مزرعهٔ کوچک در **آرمانیا** (کشوری خیالی با **۱۵ منطقهٔ اقلیمی**) شروع می‌کنید: شخم، کاشت، آبیاری، کوددهی، مبارزه با آفات، برداشت، فروش، فرآوری، ساخت گلخانه و باغ، خرید زمین و تأسیس مزارع تازه در سراسر کشور و یادگیری کشاورزی در **آکادمی کشاورزی**. همه‌چیز محلی است: بدون اینترنت، بدون حساب کاربری، بدون تبلیغ، بدون خرید درون‌برنامه‌ای و **بدون هیچ مجوز اندروید**.

### تصاویر (فریم‌های واقعی خود بازی، ۱۶۰۰×۹۰۰)
| | | |
|---|---|---|
| ![](screenshots/fa/02-farm-fa.png) | ![](screenshots/fa/04-sunset-orchard-fa.png) | ![](screenshots/fa/05-map-fa.png) |
| ![](screenshots/fa/06-catalog-fa.png) | ![](screenshots/fa/07-crop-detail-fa.png) | ![](screenshots/fa/09-soil-lab-fa.png) |
| ![](screenshots/fa/08-academy-quiz-fa.png) | ![](screenshots/fa/10-market-fa.png) | ![](screenshots/fa/12-desert-oasis-fa.png) |

> این تصاویر را خود بازی در Chromium (WebGL نرم‌افزاری) با مقیاس رابط گوشی افقی ساخته است؛ **شبیه‌سازی‌اند و عکس از گوشی واقعی نیستند**. تصاویر بیشتر: پوشهٔ [`screenshots/`](screenshots).

### امکانات (همگی پیاده‌سازی و به‌هم متصل‌اند)
- **۱۰۱۶ رکورد متمایز گیاهی** در ۱۵ فایل JSON (`data/crops/`): غلات، حبوبات، سبزیجات، محصولات گلخانه‌ای، درختان میوه، میوه‌های کوچک، خشکبار، دارویی، معطر، روغنی، صنعتی، ریشه‌ای، غده‌ای، علوفه‌ای و گل. هر رکورد: شناسنامه (فارسی/انگلیسی/علمی/تیره)، مناطق مناسب/حاشیه‌ای/غیراقتصادی، خاک، اقلیم، کاشت، چرخهٔ مراحل رشد (درختان چرخهٔ چندساله دارند)، آبیاری، تغذیه، آفات و بیماری‌ها، برداشت و اقتصاد. ابزار اعتبارسنجی (`npm run crops`) تعداد، شناسه و نام تکراری، بازه‌های عددی و ارجاع به کاتالوگ را بررسی و گزارش می‌دهد.
- **داده‌ها در گیم‌پلی استفاده می‌شوند**: pH و شوری خاک، پنجرهٔ دمایی، یخبندان، ساعت سرما، تحمل خشکی، نیاز آب و N-P-K، آفات، ابزار برداشت، قیمت و ماندگاری روی شبیه‌سازی، فروشگاه، توصیهٔ کارشناس و کاتالوگ اثر می‌گذارند (جست‌وجو، فیلتر گروه/منطقه/فصل/خاک/اقلیم، مرتب‌سازی، علاقه‌مندی، مقایسهٔ ۳ محصول).
- **دنیای سه‌بعدی** (Three.js): دوربین سوم‌شخص / نزدیک / مدیریتی / ایزومتریک، جوی‌استیک، زوم دو انگشتی، شب و روز، چهار فصل، آب‌وهوا (آفتاب، ابر، باران، طوفان و رعدوبرق، برف، مه، باد)، رشد مرحله‌ای گیاهان و درختان، گلخانه، لولهٔ آبیاری و صحنه‌های ویژهٔ هر منطقه.
- **چرخهٔ کشاورزی**: جمع‌کردن سنگ، تسطیح، شخم، کاشت (با تراکم)، آبیاری (آب‌پاش/غرقابی/نواری/بارانی/قطره‌ای/زیرسطحی/هوشمند)، کوددهی (آلی، اوره، سوپرفسفات، پتاس، NPK، ریزمغذی، آهک، گوگرد، گچ)، علف هرز، آفات و بیماری‌ها با علائم و درمان درست (زیستی/شیمیایی/حذف بوته)، هرس، پیوند و برداشت دستی یا ماشینی.
- **ماشین‌آلات واقعاً کاربردی‌اند**: تراکتور و ادوات (گاوآهن، دیسک، کولتیواتور، تسطیح‌کننده، بذرکار، نشاکار، کودپاش، سمپاش، کمباین، دروگر، برداشت میوه/ریشه/غده، تکان‌دهندهٔ درخت، تریلی، پمپ) با عرض کار، سوخت، استهلاک و تعمیر.
- **اقتصاد**: قیمت پویا (عرضه و تقاضا، فصل، کیفیت، منطقه، هزینهٔ حمل)، قرارداد با فروشگاه‌ها، خرید/اجارهٔ/فروش زمین، کارگر با حقوق، کارخانه‌ها (آرد، رب، روغن، پنیر، ماست، آب‌میوه، میوهٔ خشک، بسته‌بندی، کنسرو، کمپوست)، دامداری (گاو، گوسفند، بز، مرغ، اردک، بوقلمون، خرگوش، زنبور، ماهی)، ۱۰ سطح و ۱۲ مأموریت.
- **آکادمی کشاورزی**: ۴۹ درس دوزبانه (متن، مثال، آزمون، تمرین عملی که با کارهای واقعی بازی سنجیده می‌شود) + آزمایشگاه خاک و آب (آزمایش سریع و دقیق) و توصیهٔ کارشناس.
- **۵ حالت بازی**: داستانی، آزاد، آموزشی، چالشی، مدیریت حرفه‌ای. **۳ اسلات ذخیره** + ذخیرهٔ خودکار + نسخهٔ پشتیبان + بازیابی در صورت خرابی فایل.
- **مناسب اندروید**: سه پروفایل گرافیکی، محدودیت FPS، تنظیم بلندی موسیقی/افکت، سازگاری با WebView کروم ۶۴ به بالا (باندل ES2018 + `boot.js` به‌صورت ES5 با polyfill و صفحهٔ تشخیص خطا).

### وضعیت صادقانه و محدودیت‌ها
جزئیات در [`documentation/LIMITATIONS.md`](documentation/LIMITATIONS.md). خلاصه: مقادیر گیاهی **تقریبی و متعادل‌شده برای بازی** هستند (توصیهٔ کشاورزی واقعی نیستند)؛ همهٔ اشیای سه‌بعدی با کد و اشکال ساده ساخته شده‌اند؛ ماشین‌آلات قابل رانندگی نیستند؛ شخصیت پیاده‌رو (NPC) وجود ندارد (خدمات از طریق ساختمان‌ها و متن توصیه ارائه می‌شود)؛ صداها ساخته‌شده (سنتز) هستند؛ **APK روی گوشی یا شبیه‌ساز واقعی اجرا نشده** و با aapt/apksigner و تست انتها‌به‌انتهای مبتنی بر Chromium بررسی شده است.

### ساخت، تست و اجرا
```bash
npm ci                         # three.js, esbuild, es-check, playwright
npm run crops                  # ساخت و اعتبارسنجی دیتابیس ۱۰۰۰+ محصول
npm test                       # ۴۱ تست منطق (Node)
npm run web                    # باندل → build/www  (ES2018 با es-check)
npm run e2e                    # ۴۴ تست مرورگر (نیازمند Chromium از Playwright)
python3 scripts/gen-assets.py  # بازسازی بافت‌ها / صداها / آیکون‌ها
```
**ساخت APK (آفلاین و بدون Gradle):** نصب بسته‌ها با `sudo apt install openjdk-21-jdk-headless aapt apksigner zipalign dalvik-exchange android-sdk-platform-23 zip`، ساخت کلید با `node scripts/make-keystore.mjs` (یک‌بار) و سپس `npm run apk`. راهنمای کامل: [`documentation/BUILD_AND_RELEASE.md`](documentation/BUILD_AND_RELEASE.md). پروژهٔ Gradle (`android/`) و workflow گیت‌هاب هم هست ولی **در محیط ساخت اجرا نشد**.

### امضا (برای کافه‌بازار و مایکت مهم است)
APK با کلید دیباگ رد می‌شود. اسکریپت ساخت بدون کلید ریلیز اجرا نمی‌شود، هرگز به کلید دیباگ برنمی‌گردد و امضای v1+v2+v3، نبودن گواهی Android Debug، نبودن مجوز و `debuggable=false` را بررسی می‌کند. **کلید را هرگز commit نکنید** (`*.jks` و `keystore.properties` در `.gitignore` هستند) و **هرگز گمش نکنید**؛ آپدیت‌ها باید با همان کلید امضا شوند. جزئیات: [`documentation/KEYSTORE.md`](documentation/KEYSTORE.md).

### مجوز و سازندگان
MIT — [LICENSE](LICENSE) و [NOTICE.md](NOTICE.md). © ۲۰۲۶ **حمید یارعلی و حامد یارعلی (Hamid & Hamed Yarali)**.

</div>
