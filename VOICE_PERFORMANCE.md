# Listening and timing report

## Fast interviews · public build

There are now 2,119 role-specific recordings in 33 banks, including 750 new lines for locations, witnesses and follow-ups. Chromium successfully decoded all 2,119 with zero missing or silent entries. Together they contain 81 minutes 39 seconds of audio and take 50,352,240 bytes. A full sweep on localhost measured 12.6 ms p95 retrieval and decode and 156.6 ms at worst.

With the local server running, use `node tools/check-interviews.mjs` and `node tools/check-interviews.mjs --recall` after the setup below. In Chromium on Linux, 30 questions typed as Inez across five computer guests returned the expected voice. The median time between Enter and the first audio sample over the detector threshold was 15 ms, p95 was 18 ms and the slowest was 26 ms. The test left a 330 ms typing pause before Enter for prediction, checked that the draft did not change game state and measured the actual reply through the dialogue output. These are local, warmed measurements. They exclude network transfer, physical speaker latency and Bluetooth buffering.

In two separate recall tests, Vera began the recorded words introducing the player's question within 15 ms. The actual custom quotation began 3.5–4.5 seconds after Enter, leaving an audible pause on this CPU. Fully novel speech can still take several seconds, especially without time to prepare. Recasting a character may require new synthesis until that role is prepared. The offline single-file edition supports the released recordings and captions for unrecorded lines. The live and server versions support the optional speech engine.

## Earlier baseline · episode one

The build includes 1,369 distinct role and line combinations in 20 compressed banks (30,636,480 bytes). Headless desktop Chromium on Linux decoded all of them through the game, totaling 49 minutes 35 seconds of speech. All produced non-silent audio and mouth curves. No lines were missing from the release manifest. The latest measured first sample above 0.008 amplitude arrived at 38.7 ms. The studio archive and nonverbal sounds are separate from spoken lines.

| Speaker | ID | Lines | Warm onset, ms | Caption minus onset, ms |
|---|---|---:|---:|---:|
| Inez | af_heart | 229 | 6 | −6 |
| Vera | bf_emma | 226 | 3 | +6 |
| Ada | bf_lily | 224 | 5 | −5 |
| Bram | bm_george | 225 | 6 | −6 |
| Luc | am_fenrir | 217 | 12 | 0 |
| Nell | bf_alice | 221 | 4 | −4 |
| Gideon | bm_fable | 27 | 5 | −5 |

Each timing row measures one predecoded introduction using the mansion interview interface. A test-only AudioWorklet on the dialogue panner reports the first sample above 0.003 amplitude. The test compares that time with the audio clock on the first animation frame containing the caption. Negative numbers mean an early caption. The seven probes met the 100 ms start and 50 ms drift targets. They measure browser timing, excluding hardware output latency and display scanout. They do not guarantee every device meets those targets.

Retrieval and decode across all banks over localhost took 4.7 ms at median, 11.8 ms at p95, 38.2 ms at p99 and 170.5 ms at worst. The slowest cold request exceeded 100 ms. Network delays can add to these times. Saving recordings offline reduces transfer cost.

## Live synthesis

With the model loaded, a fresh two-sentence Vera reading took 6.4–6.6 seconds to first speech on CPU. A run competing with other batch jobs took 10.3 seconds. Animation continued during generation. The caption stayed at an ellipsis and her lips stayed closed before speech. Playback and caption release were scheduled within a millisecond of one another. Long answers can have gaps between generated sentences. Custom questions that yield known answers use prepared audio. There is no paid speech service.

## Coverage

The local browser run used the playable journey, two typed questions to Vera, Gideon's toast, pause, resume, 20 rapid start and skip pairs, all eight phases and a voiced ending. Tests accelerated phase changes and skipped cinematics. Different runs reached different endings. Leaving during generation discarded the outdated reply while other speakers resumed. The studio test covered comparison, blind recognition, ensemble playback, export, reload, undo and an offline custom reading. A disposable release changed only Gideon's profile and spacing. His 27 lines rebuilt in one bank and the six other index entries remained identical.

Run the Node checks in README.md. For optional instrumented browser checks, start the Node server and install playwright-core under tools. Set CHROMIUM to a local Chromium executable. Run the following from the project root in a second terminal.

```sh
node tools/check-flow.mjs
node tools/check-decode.mjs
node tools/check-dynamic.mjs
```

The last test needs the local model pack. Tests inject instrumentation in an isolated browser session. They do not write test hooks into shipped pages. Run against a disposable local database because the flow check creates a session.

## Remaining review

A line inventory is finite. Player quotations, assembled responses and future script changes can require local synthesis. Mouth shapes use energy and estimated vowels, without forced phoneme alignment. A successful decode cannot establish acting quality, correct pronunciation or intelligibility over every mix. There has been no complete human listening pass, physical mobile or Bluetooth test, exhaustive branch playthrough or multi-device network timing trial.
