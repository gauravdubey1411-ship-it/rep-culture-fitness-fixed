# REP 3D visual acceptance — body viewer and exercise library

Owner-approved concept: photoreal muscular male with natural face, hair, hands, feet, distinct muscle contours, fitted black training shorts and realistic shoes. Exercise-library reference: incline dumbbell press with full body visible, grounded feet, realistic adjustable bench, accurate dumbbell grip, natural joint motion, cinematic neutral studio lighting and subtle contact shadows. Preserve existing REP PRISM UI and features. Quality is more important than APK size; do not reduce texture or geometry detail merely to meet the previous storage target. Continue using free tooling, no paid API.

## Current verified baseline
Build 282 source is the baseline. The TripoSR reconstruction artifact from run 51868370645 was visually inspected. It has 19,035 vertices and 38,008 faces, vertex colors, blurred facial/muscle detail and no verified animation rig. The nominal front and back renders are reversed; it is not suitable as a release replacement. Do not use concept screenshots as evidence of actual 3D rendering.

## This prototype
Improves the existing exercise studio and equipment geometry, stage lighting/contact shadows, bench leg positioning, camera framing and provisional material palette. It does not create a high-detail character or validate exercise technique. Existing provisional avatar is retained on this experimental branch. Do not merge or publish until the owner-approved visual quality is met.

## Mandatory release criteria
- One actual high-detail textured and rigged human asset shared by body viewer and exercises; validate front/side/back and animated views.
- Natural anatomy and visible muscle separation, nonplastic skin, realistic hair and face, hands and shoes. No detached or intersecting limbs.
- Verified skin weights, grip/foot contacts and movement range for each supported exercise. Do not label unreviewed motion as correct form.
- Accurate selectable surface muscle masks; distinguish illustrative surface mapping from measured recovery.
- Realistic equipment, clean camera framing, rotation/zoom, pause and playback speed, offline resources.
- Preserve current workout records, navigation, custom exercises and signed update compatibility.
- Capture actual runtime renders against approved references. APK size is not the governing constraint; device memory, thermal behavior and runtime responsiveness still matter.
- Final avatar, anatomical mapping, motion review and on-device verification remain pending.
