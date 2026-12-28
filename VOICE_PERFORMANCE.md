# Voice performance and verification

## Measured in the local build

Linux, headless Chromium, localhost, software rendering, CPU WebAssembly with one inference thread, 1440 × 910 viewport. These are individual runs in a shared test environment. An internet download adds network time.

| Check | Result |
|---|---|
| Model, tokenizer, engine, runtime and 28 embeddings | 130,718,721 bytes in 21 files, excluding the game, optional cached clips and storage overhead |
| First install through worker ready | 5.5–6.0 s on loopback including verification, caching and initialization |
| First custom playback after clicking install | 15.1 s for “Miss Rios, I believe we have a problem.” |
| Warm generation of that line | About 9 s for about 3 s of audio |
| Studio animation during cold first line | 53–55 requestAnimationFrame callbacks/s. This measures scheduling, not GPU presentation. |
| Resource envelope | Browser processes together reached roughly 1.6 GiB summed RSS. Shared pages can be counted more than once. An approximately 14 s installation and generation sample used about 43 CPU seconds across the whole browser, including software rendering. |
| Offline | Installed on localhost, disabled networking, reopened /manor/play.html#casting and synthesized a different sentence in 5.5–6.1 s after initialization. |
| Playback | Observed pause, resume, stop, A/B, blind test, seven dinner lines in order, custom speech, saved assignment, lock, reload, export and undo. Confirmed the assigned Vera voice and active mouth in the game’s typed reply path. No private audio cache was created. |
| Visual layouts | Desktop and 390 × 844 browser viewport checked. A narrow browser viewport is not a physical phone test. |

## Release checks still needed

Windows Chrome and Edge, macOS Safari and Chrome, Android Chrome, iPhone Safari and Chrome, and installed PWA mode have not been verified. WebGPU remains experimental. The test did not establish performance on low-memory devices, exact phoneme alignment, long-play thermal behavior, perceptual acting quality or cross-device recognition accuracy.

For device testing, check available storage, install, run a custom line twice, interrupt a long take, compare A/B, lock and reload, switch to airplane mode and synthesize fresh text. Check lip timing and sound against a second device. Remove the pack and verify that subtitles remain usable. Prepared takes avoid inference latency. Other scenes prepare their full cast in sequence and can take substantially longer. The app offers captions and an explicitly selected archive for devices that cannot run inference.

Run `node game/casting-test.mjs` for catalog, release configuration, take, cache, validation and local asset checks. Other regression commands are listed in README.md.
