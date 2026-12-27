# MAHAVEER graphics review

Starting build eed7ef74. Work only on test/graphics-eed7ef74. Keep input, physics, combat, story, saves and scoring unchanged. No external runtime downloads. Use the existing Chapter 11 scenery and the newer work on Chapters 1–3.

1. Mobile antialiasing and High resolution with adaptive scaling.
2. Shared light, fog, grounded shadows, surface detail and High-only bloom.
3. Nature, architecture, water and lava.
4. Scenic passes by theme for Chapters 1–10 and the rank arena.
5. Health bar layout, minimap bounds, counter clearance and edge coverage.

For each phase check syntax, push the test commit, inspect offline landscape frames and verify a separate debug APK below 50 MB. Record failures after two attempts and continue. Device testing remains separate.

## Checkpoint
Phases 1–5 pushed on the test branch. Resume with physical device review. Keep main unchanged.

## Asset sources
Original repository assets plus locally generated procedural detail. No third-party files added.

### Phase 1
Enable mobile MSAA and raise the High cap to 2.25 DPR and 2.24 MP on mobile. Use the saved preset at first apply. Preserve adaptive scaling.
V8 syntax check passed. See Graphics test at this revision for node checks, captures and APK.
Chrome confirmed antialiasing and the adaptive width drop from 1900 to 1662. Saw chapter 1 with missing Hindi font glyphs on the Linux runner. Local workspace unavailable twice, use Actions and its zipped APK artifacts. Run 52163468644.

### Phase 2
Add shared stone normals, light and fog balance, radial contact masks and High bloom. Generated from seeded wrapped noise, original gradients and shaders in 03. Skip glow below 86% render scale.
V8 syntax check passed. See Graphics test at this revision for node checks, captures and APK.

Phase 1 APK and checks passed, https://github.com/ggtechgaming1-crypto/MAHABEER/actions/runs/52163468644/artifacts/17996704062. Phase 2 Chrome captured Chapter 1 on High, normalMap active, medium/high widths 921/960, no GL errors. Run 52163722278.

### Phase 3
Refine foliage, seed heads, stratified ridges, chipped rocks, shrine woodwork, curved waterfall sheets and scrolling molten crust. Seeded procedural art in 03 and 14. Geometry batches do not enter collision lists.
V8 syntax check passed. See Graphics test at this revision for node checks, captures and APK.

Phase 2 APK passed https://github.com/ggtechgaming1-crypto/MAHABEER/actions/runs/52163722278/artifacts/17997133632. Phase 3 checked views 1, 3 and rank in offline Chrome. Waterfall and lava motion not established by stills. APK https://github.com/ggtechgaming1-crypto/MAHABEER/actions/runs/52163915274/artifacts/17996963280.

### Phase 4
Theme the early shrine gates, ravine and volcanic banks, celestial rings, eclipse parapet, ruined passes, Raktabeej citadel and summit. Reuse procedural meadow cards, microdetail and instanced geometry. Keep Chapter 11 as the reference.
V8 syntax check passed. See Graphics test at this revision for node checks, captures and APK.

Phase 4 passed offline Chrome, syntax and APK checks. Inspected 11 chapter starts and rank arena, including the hard bands on story shots. No device-level parity or frame-rate claim. Chapter 10 had the largest draw count (890 on this view). APK https://github.com/ggtechgaming1-crypto/MAHABEER/actions/runs/52164215066/artifacts/17998166423

### Phase 5
Fit minimap marks and HUD insets, stack projected HP bars, separate hit count from grab and remove hard story bands. Cover the Android WebView including display cutouts. Leave controls untouched. Test coincident bars and the rank HUD at mobile sizes.
V8 syntax check passed. See Graphics test at this revision for node checks, captures and APK.

First phase 5 run 52164766798 passed APK and layout assertions. Visually reviewed the rank scene, map, health bars and counter. Small landscape screenshots revealed the arrow hint under the target-switch button. Portrait shows the game’s existing rotate prompt.

#### Phase 5 follow-up
Keep arrow hint clear of target switch on small landscape displays. Add a target overlap assertion and a separate boss HP layout fixture.
V8 syntax check passed. See Graphics test at this revision for node checks, captures and APK.

Final phase 5 checks passed. Reviewed Hindi text and counter clearance at 640×360 and 780×360 with four bars projected to a shared coordinate. The 780×360 scene also used synthetic boss HP to check separation. Inspected the rank intro without hard bands and the rank HUD at 568×320 and 915×412. Portrait 390×780 showed the expected rotate message. Physical Android edge coverage is unverified.

[Chapter and arena frames](https://github.com/ggtechgaming1-crypto/MAHABEER/actions/runs/52164215066/artifacts/17998171211) · [Final HUD frames](https://github.com/ggtechgaming1-crypto/MAHABEER/actions/runs/52165069967/artifacts/17997238639)

The phase 4 runner lacked Hindi fonts. Phase 5 used system Noto fonts on the runner only. No new font is bundled. The comparison with Chapter 11 is a visual review target, not a measured quality guarantee.

## Cumulative review builds

| Phase | Revision | GitHub artifact | APK SHA-256 |
|---|---|---|---|
| 1 | ea4f2e43 | [Test APK](https://github.com/ggtechgaming1-crypto/MAHABEER/actions/runs/52163468644/artifacts/17996704062) | 9bf8eb81878edc24bd3d4c04f78bcbe34d5f856f3aa2541d2c733c444872b87e |
| 2 | 75cc3ea8 | [Test APK](https://github.com/ggtechgaming1-crypto/MAHABEER/actions/runs/52163722278/artifacts/17997133632) | 54fe126167548e88f3d26d14429d5a2e9d042e94577422d992085d44ed27e74a |
| 3 | a28d8216 | [Test APK](https://github.com/ggtechgaming1-crypto/MAHABEER/actions/runs/52163915274/artifacts/17996963280) | 4aa84639e311bb4c11889d341da6ba13ae63b63b175d451ebec015a351d28dc6 |
| 4 | 20c8cf1b | [Test APK](https://github.com/ggtechgaming1-crypto/MAHABEER/actions/runs/52164215066/artifacts/17998166423) | 1c8667d7b4a7d543d7cf927aeeb3e5f71159176b617bfd77dbbf579690100636 |
| 5 | a6742eb8 | [Test APK](https://github.com/ggtechgaming1-crypto/MAHABEER/actions/runs/52165069967/artifacts/17998116792) | 22ba82181c64c64b5da09eae5e2bf9618578d45f4205a7f2df3d55ad61886877 |

Each artifact contains one isolated debug build. Requires GitHub access. APK artifact retention is 30 days. Node syntax, integrity, Android application ID, package content comparison and the 50,000,000 byte cap passed on each version. These builds have distinct local storage.

## Verification scope

Offline Chromium with local request interception, touch emulation, SwiftShader, fixed scene time and direct scene selection. Test setup lives in review/graphics.cjs outside the shipped game. Frames capture selected views. They do not measure sustained frame time, campaign progression, phone cutouts or Android GPU cost. Check High under load in Chapter 10 and the rank fight on device before release.
