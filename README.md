# Tellshade

**The Last Supper at Blackwood Manor** is an illustrated murder mystery set in 1936. Explore the mansion as journalist Inez Rios, question the guests, and reconstruct what happened during the blackout. Play alone or host up to six players on a trusted local network.

## Play

Install Node.js 24. The game, 2,119 dialogue recordings, 28 voice samples and dinner rehearsal need no npm installation. From the project root, run

```sh
node serve.mjs
```

Open [Blackwood Manor](http://127.0.0.1:8787/) on the host computer. Friends on the same network can use the host's local address printed in the terminal. Keep the server running during play. The server listens on all network interfaces and stores sessions in a local SQLite database. Use it on a trusted network only.

On Windows, you can also launch the server by double-clicking `Start-Tellshade.cmd`. See [the playtest guide](START-HERE.txt) for controls and current limitations.

## The Casting Room

[Open the studio locally](http://127.0.0.1:8787/manor/play.html#casting) and select **Scenes → Play scene**. Seven provisional voices are ready to audition. Nothing is locked. Use **Cast sheet** to export or import a working cast.

The full downloadable bundle includes the runtime. To generate new dialogue from a GitHub checkout, prepare the optional 130.7 MB pack once from the project root, then launch the server.

```sh
npm ci --ignore-scripts --prefix tools
node tools/prepare-voices.mjs
node make.mjs
node serve.mjs
```

Select **Voice setup → Install / retry** for new speech, or type an audition and press **Play**. The model runs locally. Read the [casting guide](VOICE_CASTING.md), [technical notes](VOICE_SYSTEM.md), [performance results](VOICE_PERFORMANCE.md) and [voice credits](VOICE_LICENSES.md).

## Develop

Edit the source in [game](game/), then run the following command to rebuild the multiplayer client and create a standalone single-player file.

```sh
node make.mjs standalone.html
```

The multiplayer client lives in `public/manor/play.html`. Open the generated `standalone.html` directly in a browser for offline play with prepared samples. Custom synthesis requires the served version.

## Test

```sh
node test.mjs
node audit.mjs
node game/validate.mjs
node game/social-test.mjs
node game/voice-test.mjs
node game/casting-test.mjs
node game/performance-test.mjs
node game/seating-test.mjs
```

**Spoiler warning** — The game source, tests and design documents contain case solutions. Play first if you want to solve the mystery yourself.

## Credits

See [licenses](licenses/) for the font, Three.js and footstep recording credits and terms.
