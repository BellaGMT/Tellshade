# Local speech in Tellshade

The supplied application archive includes the pack. Run Node.js 24 with `node serve.mjs`. Visit [the studio](http://127.0.0.1:8787/manor/play.html#casting) in a current browser. On a source checkout without the pack, run these commands first.

```sh
npm ci --ignore-scripts --prefix tools
node tools/prepare-voices.mjs
node make.mjs
node game/casting-test.mjs
```

The preparation tool pins the model revision and checks the model and tokenizer digests. It splits large files, gathers the 28 English voice vectors exposed by this build and emits game/voice-pack.json. The client build embeds the catalog, scripts and timing data. Rebuild after changes. The audition samples use game/studio-takes.json. The game uses game/voice-index.json and the hashed dialogue banks. They remain usable without the model.

## Signal path

- The authored conversation system determines the answer and its speaker. game/interview.js passes the line to houseSound.say. game/ambience.js uses that character’s saved profile for live speech. Existing multiplayer text delivery is unchanged. Enabling speech adds no dialogue upload.
- game/characterVoices.json holds provisional defaults. game/speech.js validates the full roster, keeps browser drafts separate and owns audio output. The same service powers game/casting.js and game/session-lines.json. Adding an actor requires a corresponding rig, role in the story registry, casting metadata, direction, scripts and a version bump.
- public/manor/speech-worker.js assembles same-origin assets and runs quantized Kokoro on one WebAssembly thread. WebGPU is opt-in and falls back to CPU on initialization or inference failure. The latest request wins. A canceled job can finish its current inference but its result is discarded. Long takes split at sentence boundaries, then combine with silence. The worker sleeps after three minutes of inactivity.
- An exact prepared take requires the same speaker, text, effective speed and default gap. Other sound processing happens during playback. The active audio clock drives an estimated mouth curve from 40 ms energy windows, high-frequency content and spelling. This is approximate lip sync. The existing rigs animate gaze, expression and gestures. Spatial filtering, gain, panning and delay are applied separately from synthesis.
- Speed is a model control. Pitch uses Web Audio resampling and affects duration. Warmth and clarity use EQ. Projection changes filtering and gain. Intensity changes animation and the pace of selected readings. The 18 situations are directed interpretations using scripts, pauses, acting and mixing. They do not supply trained emotional control, authentic screams or a new nonverbal library. Embedding blends are not enabled. The installed public generation API uses named voices and no stable blend preset was verified.
- The original voice room and archival recordings are available separately. Recorded cast mode offers subtitles and installation for uncached lines. The game never substitutes a browser speaker. The optional pack requires a served page. Use HTTPS or loopback for persistent offline support.

## Storage and privacy

The worker stores the pack in Cache Storage and checks file hashes on download. The service worker caches the public studio shell and audition files. It does not cache game API requests. Reopen the direct studio address after installation for offline use. A hosted landing page or multiplayer server still needs a connection. Browsers can evict storage.

Public scripted auditions can use a persistent cache capped at 8, 24 or 48 clips. Keys include model, role, full settings, emotion and text. Unscripted dialogue and custom auditions use the bounded 18-entry memory cache only. The studio keeps recent audition metadata without custom text. The original investigation log and multiplayer rules still apply. Voice setup offers clear, remove, retry and subtitle controls.

## Released speech

game/production.js resolves exact role, text, rate, spacing and pronunciation matches. It holds up to ten compressed banks and 36 decoded lines in memory, with two concurrent speculative reads. game/performance.js owns the current line, subtitle gate, transport and cancellation token. game/curve.js measures short speech windows. Speech is routed separately from the ducked environmental bus. The recorded cast can be saved in Voice setup. The server still handles shared sessions.

Recasting changes the lookup key. The client drops the affected memory entries and browser role cache. Installed speech prepares new lines on demand or through the Cast sheet. Public role caches hold scripted responses. Custom text uses memory only. Changing the release version starts a new cast draft.

## Fast interviews

Opening a conversation starts fetching that speaker's banks. While a solo player types, the game checks a disposable snapshot after 140 ms of inactivity. This step cannot publish a message, display an answer, advance the investigation or play a sound. Multiplayer drafts stay on the device. Only the final accepted reply is played. The approval and testimony rules in the simulation are unchanged.

The phrase planner prefers an exact whole take. It can also start a quoted statement with the recorded words introducing that actual quotation. A loaded Kokoro worker can prepare a previous question for recall and share up to eight recent sentence results in memory. No user recordings are added to the public banks. A changed assignment that does not match the original take uses its own prepared audio or requires local generation.

For new authored variants, run `node tools/interview-lines.mjs` then `python tools/dialogue.py --append --jobs 4` with the dependencies from VOICE_CASTING.md. Append mode requires unchanged voice profiles and preserves previous banks. Use a full role build for a changed script, directed replacement, or recast.
