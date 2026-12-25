# REP PRISM Human 3D — asset handoff
Status: renderer preview only. Do not merge or publish until the final asset is supplied and visually approved.

Place a self-contained GLB at `public/rep-human/body.glb`. The approved reference is the realistic graphite bodybuilder in black gym shorts, not a mannequin, anatomical cutaway or static picture.

Requirements:
- Continuous skin surface, detailed human face, hands and feet, natural bodybuilder definition, neutral standing pose; Y-up, +Z front, feet at bottom.
- Black fitted gym shorts. Model glutes as clothing surface regions if selectable; no exposed genitalia.
- Author 40+ distinct, visually contiguous regions (split geometry with welded-looking seams; no detached primitives). Use named mesh nodes in the form `Chest__upper_left`, `Shoulders__lateral_right`, or glTF extras `repMuscleGroup` and `repRegion`. All 10 current groups must be represented: Chest, Back, Shoulders, Biceps, Triceps, Quads, Hamstrings, Glutes, Calves, Abs. Visible superficial regions only; do not mislabel hidden deep muscles.
- Preserve authored normals across boundaries; include embedded normal textures, matte shorts and hair materials. Unmapped meshes retain authored materials.
- Obtain redistribution rights and record the source/license. Prefer under 15 MB, avoid external textures/decoders. The model ships with the APK, never fetched from a remote service at runtime.
- Visually inspect front/side/back, all muscle selections, loading and fallback, scrolling and pinch zoom on real Android hardware. Verify existing BodyLab load/recovery/measurements remain unchanged; existing logs only provide broad muscle group data, not subregion-specific training measurements.
- No APK may claim the new body model until a valid local mesh is bundled and tested. The preview currently falls back to the existing 2D diagram when the GLB is absent.
