# Test report / گزارش تست
Generated 2026-12-13T19:34:50.975Z in a cloud sandbox. **Not run on a physical Android device or emulator.**

## Crop database validation
Records: **1016** (minimum 1000: OK), unique ids 1016, unique scientific/cultivar names 1016, errors **0**, warnings 17 (see `data/crops/crop_validation_report.json`).
Groups: arom 73, flower 40, forage 28, fruit 58, gh 68, grain 96, ind 28, legume 81, med 64, nut 42, oil 24, root 12, tree 205, tuber 36, veg 161

## Logic tests (Node) — 41 passed / 0 failed
| Result | Test |
|---|---|
| PASS | db: at least 1000 records |
| PASS | db: unique ids and scientific names |
| PASS | db: all 15 group files present |
| PASS | db: bilingual names & descriptions |
| PASS | db: required agronomy blocks on every record |
| PASS | db: temperature/pH/duration sanity |
| PASS | db: every crop has at least one good/marginal region or greenhouse flag |
| PASS | db: 15 regions defined |
| PASS | sim: new game state is valid & has starter plots |
| PASS | sim: weather deterministic per region/day |
| PASS | sim: sowing requires tilled soil and seeds |
| PASS | sim: cannot sow without owning seed |
| PASS | sim: watering raises soil moisture |
| PASS | sim: fertilizer changes soil nutrients and consumes stock |
| PASS | sim: lime raises pH, sulfur lowers pH |
| PASS | sim: money never goes negative from purchases |
| PASS | sim: inventory cannot go negative / oversell rejected |
| PASS | sim: market price falls after selling and recovers |
| PASS | sim: full wheat cycle sow→irrigate→fertilize→grow→harvest→inventory |
| PASS | sim: tomato cycle yields profit above seed cost |
| PASS | sim: potato, carrot, lettuce, pea cycles complete |
| PASS | sim: tropical rice completes in tropical region |
| PASS | sim: orchard tree (apple) bears fruit after juvenile years |
| PASS | sim: frost kills frost-tender crop sown too early |
| PASS | sim: greenhouse protects against cold and requires money |
| PASS | sim: irrigation system needs pump (drip) and then waters automatically |
| PASS | sim: tractor + plow tills 3 plots in one pass |
| PASS | sim: machine wear reduces condition and repair restores |
| PASS | sim: land purchase, rent and sale rules |
| PASS | sim: new region farm purchase |
| PASS | sim: lab test gives advice for the chosen crop |
| PASS | sim: animals need housing, produce, and need feed |
| PASS | sim: factory converts inventory with ratio |
| PASS | sim: workers perform watering and cost wages |
| PASS | sim: missions pay rewards once |
| PASS | sim: speed clock advances days |
| PASS | save: serialize/load round trip preserves state |
| PASS | save: repair fixes NaN, negative, unknown crops |
| PASS | save: corrupted JSON is rejected (caller falls back to backup) |
| PASS | perf: 400 game days with 5 regions under 5s |
| PASS | long run: 8 game years without NaN or exceptions |

## Browser end-to-end tests (Chromium, Android UA + touch emulation) — 44 passed / 0 failed
Engine: Chromium (Playwright) with Android UA/touch emulation, SwiftShader WebGL. Served from the same virtual origin as the Android shell. External requests are blocked and counted.
| Result | Test |
|---|---|
| PASS | boots to main menu (no loading hang) |
| PASS | crop DB loaded in browser (>=1000) |
| PASS | persian UI is RTL |
| PASS | HUD visible after starting game |
| PASS | tapping plot with Till tool tills it |
| PASS | sowing plants the starter wheat on the plot |
| PASS | watering raises soil moisture |
| PASS | time passes at speed x40 (days advance) |
| PASS | 3D plant mesh exists for planted plot |
| PASS | panel opens: catalog |
| PASS | panel opens: inv |
| PASS | panel opens: map |
| PASS | panel opens: academy |
| PASS | panel opens: machine |
| PASS | panel opens: ranch |
| PASS | panel opens: factory |
| PASS | panel opens: lab |
| PASS | panel opens: missions |
| PASS | panel opens: workers |
| PASS | panel opens: settings |
| PASS | panel opens: saves |
| PASS | panel opens: about |
| PASS | panel opens: plot |
| PASS | catalog Persian search finds apple |
| PASS | catalog group filter works |
| PASS | crop detail shows soil/climate/pests sections |
| PASS | buying seed costs money |
| PASS | region travel changes world |
| PASS | Back button: game→menu→(menu closes)→game pause |
| PASS | manual save works |
| PASS | pagehide autosaves |
| PASS | load slot restores state |
| PASS | corrupted save is rejected with message |
| PASS | English switches to LTR |
| PASS | no external network requests |
| PASS | no JS errors during session |
| PASS | 640x360: HUD and toolbar do not overlap |
| PASS | 640x360: joystick does not cover toolbar |
| PASS | RTL 640x360: HUD and toolbar do not overlap |
| PASS | no JS errors (small viewport) |
| PASS | old-engine simulation: app boots without modern JS APIs |
| PASS | old-engine simulation: game starts |
| PASS | broken game.js: boot screen shows diagnostics (step, error, Chrome, WebGL, size) |
| PASS | corrupt data file: boot screen reports the failing step |

## Not tested
Real device/emulator, real old WebView, GPU performance, audible audio quality, Gradle/GitHub Actions builds. See LIMITATIONS.md.
