# Motion-graphics kit (`remotion/mg`)

This kit builds motion graphics in code (SVG and React), for graphics that sit behind or around a speaker. Every piece is a pure function of time `t` in seconds, so a video can be rendered in chunks and still come out frame-identical.

Import it from a client's composition. The path below is from a `clients/<client>/<reel>/` folder; it is one level shorter (`../../remotion/mg`) from `clients/<client>/`.

```tsx
import {MGDefs,Draw,Glass,LineChart,Particles,Sparkle,Rays,GlowBlob,EASE,prog,env,mixColor,
        circlePath,arcPath,smoothPath,heartPath,ecgPath,pointOn} from '../../../remotion/mg';

<svg viewBox="0 0 1080 1920" style={{position:'absolute',inset:0}}>
  <MGDefs/>                      {/* once per svg: glows, glass gradients, bottom-fade mask */}
  <g mask="url(#mg-fade)">       {/* optional: fade out above the shoulder line */}
    <Draw d={circlePath(330,470,300,270)} p={prog(t,start,1.5)} color="#E4B430" width={18} glow={22}/>
  </g>
</svg>
```

## Timing helpers

| Helper | What it does |
|---|---|
| `prog(t, a, d, ease?)` | Goes from 0 to 1, starting at time `a` and taking `d` seconds. The default ease is in-out. |
| `env(t, a, b, fin, fout)` | Fades in from time `a` and fades out ending at time `b`. Use it as a scene's opacity. |
| `EASE.out / inOut / soft / in` | Bézier easing curves. |
| `mix`, `mixColor(c1, c2, k)` | Blend two numbers or two `#rrggbb` colours by `k`. |

## Primitives

| Component | Use |
|---|---|
| `Draw` | A stroke that draws on as `p` goes from 0 to 1, and un-draws as `p` falls. Options: `glow`, `head` (a bright dot that rides the tip), `dash`. Three layers: glow, colour and a white core. |
| `Glass` | A frosted glass panel with an edge highlight and a light sweep that moves across it. |
| `LineChart` | An animated chart: gridlines, y labels, a smooth line drawn to `p`, a gradient area fill and a glowing tip. |
| `Particles` | Dust or sparks that drift with noise (deterministic). `rise` sets the speed in px/s; a negative value makes them fall. |
| `Sparkle`, `Rays`, `GlowBlob` | Four-point twinkle, soft light rays, and a cheap radial glow with no filter. |

## Shapes

| Helper | Shape |
|---|---|
| `circlePath(cx, cy, r, startDeg)` | A full circle that starts at `startDeg`. Lowering `p` opens a gap there. |
| `arcPath` | An arc between two angles. |
| `smoothPath(points)` | A smooth curve through the given points. |
| `heartPath(cx, y0, y1, hw)` | A heart outline. |
| `ecgPath(x0, x1, y, amp, beats)` | A heartbeat (ECG) line. |
| `pointOn(d, q)` | The point at fraction `q` along a path. |

The `@remotion/paths` functions (`evolvePath`, `cutPath`, `interpolatePath`, …) and `@remotion/noise` can also be used directly.

## Current authoring rules

- Use the client's latest brief and the [editorial standard](../../docs/editing-system/EDITORIAL-STANDARD.md). Existing glow/glass primitives are optional historical capabilities, not defaults.
- For the approved coaching style, keep the speaker full-frame and explain the narration with crisp line diagrams above the head. Use a true person matte only for layers that actually go behind the subject.
- Realistic transparent PNG objects are allowed when relevant; inspect edges and animate their meaning. No chess, generic black text boxes, forced photo scenes or AI-looking decoration for Coach TAF.
- Animate from frame time with deliberate reveals, smooth settles and readable holds. Keep text away from faces. No vignette, decorative face glow or automatic flashes/shakes.
- Preview with `tools/videoctl stills clients/CLIENT/REEL 2,12,24` before a full render. One media-heavy process at a time.

## Narration-led overlays

`story.tsx` provides `CauseMap`; `relationships.tsx` provides `Relationships`. They are registered as `overlays` in `remotion/reel/explain.tsx`. Relationships uses `at`, `separateAt`, `rebuildAt` and `until`; the reel resolver accepts word expressions for these keys. `Pathway` is retained for old reels but is not part of the approved Coach TAF direction.

## Typography and reference-led direction

`typography.ts` exports `textWidth()` and `fitTextSize()`. Call these after the actual fonts load; fit inside the available safe width rather than estimating from the number of characters. The shared reel engine handles this for headlines, wall words and chalkboard text.

Coach TAF uses crisp text, purposeful explanatory animation and reference-informed timing. Do not add decorative effects simply because a primitive exists. See `remotion/reel/README.md` for the local reference inspection command and frame-driven GSAP rules.
