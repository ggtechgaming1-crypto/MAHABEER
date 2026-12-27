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
