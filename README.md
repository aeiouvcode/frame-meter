# Frame Meter

A single page that measures real frame time on the phone in front of you. One tap, about twelve seconds, one number you can photograph.

Open `index.html` (or the GitHub Pages URL). Tap **Start measurement**. The page runs a game-like load, discards a 1.2s warm-up, then measures 10 seconds of frame intervals.

## What the load is

- 320 unbatched WebGL draw calls per frame: one additive sprite quad per draw, no instancing, no batching, so the driver pays per-call cost.
- A full-screen fragment shader behind them, so the GPU shades every pixel of the viewport every frame (overdraw).
- A 2D canvas composited over the WebGL layer: 1,400 particles as fill rects, 140 rotating sprites, 10 blurred glows.
- 1,400 particles integrated in JS every frame.

The heavy pass multiplies that: 760 draw calls, two full-screen shader passes, 320 sprites, 3,000 particles.

## What it reports

Median frame time, p05, p95, the count of frames over 50 ms, the delivered rate in fps, the device string, viewport and DPR. The strip under the numbers is every frame of the window, amber where it went over 50 ms.

## What the number means

Frame time is the gap between frames the browser presented (`requestAnimationFrame` deltas), not GPU microseconds. It is what the screen actually delivered while the page worked, which is the thing a player feels. On a phone holding its refresh rate the median sits at the display interval (16.7 ms at 60 Hz, 11.1 ms at 90 Hz) and the heavy pass is what exposes headroom.

No network, no storage, no accounts. Strict CSP, everything inline.
