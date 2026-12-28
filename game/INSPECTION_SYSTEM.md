# Inspection and screenplay · developer guide

## Run

Use Node.js 24 from the project root. Run node serve.mjs for a private network session. Run node make.mjs Tellshade.html after editing to regenerate public/manor/play.html and a standalone solo build. Three.js is bundled in game/three.js under licenses/Three.txt. No CDN is required. The browser needs WebAssembly and Canvas 2D.

The WebAssembly binary ships ready to use. To rebuild after editing the shader use Zig 0.13 and then regenerate the client.

```sh
zig cc -O3 -ffast-math -target wasm32-freestanding -nostdlib -rdynamic -Wl,--no-entry game/raster.c -o game/raster.wasm
node make.mjs Tellshade.html
node test.mjs
node audit.mjs
```

The audit script ships in the multiplayer download. Its output can spoil the puzzle.

## Runtime

1. things.mjs and engine.mjs produce the authorized state for each seat. props.js handles approach, reach, sound, transfers and room-scale representations.
2. examine.js constructs the inspection panel, transcription, sketch or two-object comparison. The second object has its own input controller. A drawing is read-only.
3. manipulate.js accumulates drag, roll and pinch rotations as unit quaternions. Drag to turn, Alt-drag or twist to roll, Shift-drag or choose Pan to translate. Double tap to focus. Tap after Hide to restore the controls. Reset restores orientation and framing without altering the case.
4. studio.js assembles the Three.js meshes. It solves volume against a plane normal using weighted cross sections and interpolated tilt samples. A damped spring adds transient slosh. At large inclinations the viewer moves around an open glass to avoid accidental spillage. The stopper permits full bottle inversion.
5. raster.c draws triangles into a reusable memory arena. Geometry buffers are cached by identity. Fine textures and the rasterizer initialize on demand. Render at 404 or 500 pixels while moving, then refine up to 1060. Profile memory on phones before adding more layers.
6. transcript.js binds the log to journal.js. Press L. Filters, replay, bookmarks, personal notes, comparison and direct jumps use the same entries. Text messages remain silent. Recorded lines fall back to installed speech voices. The log captures authored observations, not continuous motion tracking.

## Extension checks

Register stable IDs, room coordinates, material, ownership rules and state changes before adding a model. Add an isolated sample for reversible inspection. Check the resting view, quarter turns, full return, top, base, roll, relighting, pinch, double tap and reset. Test a stale revision and verify another seat cannot open a pocketed item. Confirm each transient animation can settle. Verify the reverse, sketch and replay independently.
