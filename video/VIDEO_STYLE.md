# Video style rules (learned the hard way on our videos)

Put this file in your video project folder. Tell Claude: "read VIDEO_STYLE.md and STYLE_LOG.md before making any scene."

## Look
- No glow: no glowing text, glow cards, halos or additive light blobs. They look cheap.
- Text and props: flat solid colours, clean sans type, thin rules, subtle shadow at most.
- Text-heavy cards and screens stay sharp (no depth-of-field blur on them).
- Light scenes with the grade (exposure/warm), not glow effects.
- Current direction: flat 2D vector. Slim full-body characters ~6.5 heads tall with their own wardrobe, outlines on everything, lived-in sets with 15+ props, pointer name tags in the scene, bright grade (night is blue, not black).

## Characters
- The main character never gets restyled. Keep one cast file and reuse it across every age/scene.
- Prefer upper body, close to camera, set visible behind. Tiny full-body figures read "like an object".
- Small natural moves (breathing, head turns), not odd full-body motion.
- Narration is voice-over, so no talking mouths. Use readable expressions instead: happy smile, grin, smirk, scowl, glare, sneer, gape, gasp, jaw-drop, frown, pout, grimace, eye-roll, side-eye, raised brow, wink, deadpan.
- Code-drawn characters, not AI-generated images (AI art can't be animated and looks like slop). AI images only for static backgrounds, if at all.

## Maps (Vox-style, built into our own map module)
- Map fills the frame: no blank ocean or edge showing; labels never cut off; only the labels you need.
- 12 fps stutter on map graphics only, focus+context highlight, pin drop then label, fixed-size labels, great-circle routes.

## Workflow
- Get approval on a still prototype before animating.
- Don't rework finished chapters. Move forward and make each new chapter richer than the last (dates, numbers, names, layered props, screens).
- Before downloading a cloud render, scan frames for white/blank shots (WebGL context loss). Keep concurrency low.
- Low disk on C:? Set TEMP/TMP to another drive before rendering or Remotion fails with ENOSPC.
