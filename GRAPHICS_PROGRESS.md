# MAHAVEER graphics review

Starting build eed7ef74. Work only on test/graphics-eed7ef74. Keep input, physics, combat, story, saves and scoring unchanged. No external runtime downloads. Use the existing Chapter 11 scenery and the newer work on Chapters 1–3.

1. Mobile antialiasing and High resolution with adaptive scaling.
2. Shared light, fog, grounded shadows, surface detail and High-only bloom.
3. Nature, architecture, water and lava.
4. Scenic passes by theme for Chapters 1–10 and the rank arena.
5. Health bar layout, minimap bounds, counter clearance and edge coverage.

For each phase check syntax, push the test commit, inspect offline landscape frames and verify a separate debug APK below 50 MB. Record failures after two attempts and continue. Device testing remains separate.

## Checkpoint
Plan created. Next phase 1. If interrupted, use the last commit and its GitHub Actions run to resume.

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
