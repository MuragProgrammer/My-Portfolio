# MARTIN.EXE — Reference notes

Reviewed 2026-11-09.

## Visual references

- [Guillaume Colombel portfolio review](https://dokle.design/awards/guillaume-colombel-webgl-portfolio-shatters-one-stone) — one memorable object, restrained color, large typography, and small interface copy. Applied as one signal instrument rather than several unrelated 3D effects.
- [Jesper Landberg portfolio review](https://dokle.design/awards/jesper-landberg-curved-panels-webgl-portfolio) — minimal chrome and work-led presentation. Applied as hairline structure, compact metadata, and an archive that stays empty until real project visuals exist.
- [Orage case study](https://www.awwwards.com/case-study-orage.html) — modular system language, terminal rhythm, and controlled motion. Applied as the project archive grid, coordinate labels, section rails, and scanning lines.
- [Saifullah.Dev](https://www.awwwards.com/sites/saifullah-dev) — interactive typography and technical settings. Used only as a reference for responsiveness and interaction density; spatial audio and continuous background WebGL were rejected as unnecessary weight.

## Performance references

- [React Three Fiber scaling performance](https://r3f.docs.pmnd.rs/advanced/scaling-performance) — use on-demand rendering and temporarily lower work during movement.
- [React Three Fiber performance pitfalls](https://r3f.docs.pmnd.rs/advanced/pitfalls) — mutate inside `useFrame`, avoid state updates in render loops, and share expensive resources.
- [Codrops: efficient Three.js scenes](https://tympanus.net/codrops/2025/02/11/building-efficient-three-js-scenes-optimize-performance-while-maintaining-quality/) — cap DPR and remove quality before adding post-processing.

## Decisions

- Three.js loads after the initial interface settles, only on fine-pointer devices without reduced motion or data-saving enabled.
- The scene renders on demand and is invalidated at no more than 30 FPS while visible.
- Mobile and reduced-motion visitors receive the CSS instrument, which carries the same composition without the Three.js bundle.
- Framer Motion was removed. CSS handles menu, ticker, tab, and reveal motion; GSAP remains only for the hero sequence.
- No bloom, video textures, shader distortion, or audio. They would add download, GPU, and accessibility cost without adding professional evidence.
