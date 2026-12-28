# Tellshade

**The Last Supper at Blackwood Manor** is an illustrated murder mystery set in 1936. Explore the mansion as journalist Inez Rios, question the guests, and reconstruct what happened during the blackout. Play alone or host up to six players on a trusted local network.

## Play

Install Node.js 24. No npm packages are required. From the project root, run

```sh
node serve.mjs
```

Open [Blackwood Manor](http://127.0.0.1:8787/) on the host computer. Friends on the same network can use the host's local address printed in the terminal. Keep the server running during play. The server listens on all network interfaces and stores sessions in a local SQLite database. Use it on a trusted network only.

On Windows, you can also launch the server by double-clicking `Start-Tellshade.cmd`. See [the playtest guide](START-HERE.txt) for controls and current limitations.

## Develop

Edit the source in [game](game/), then run the following command to rebuild the multiplayer client and create a standalone single-player file.

```sh
node make.mjs standalone.html
```

The multiplayer client lives in `public/manor/play.html`. Open the generated `standalone.html` directly in a browser for offline play.

## Test

```sh
node test.mjs
node audit.mjs
node game/validate.mjs
node game/social-test.mjs
node game/voice-test.mjs
node game/seating-test.mjs
```

**Spoiler warning** — The game source, tests and design documents contain case solutions. Play first if you want to solve the mystery yourself.

## Credits

See [licenses](licenses/) for the font, Three.js and footstep recording credits and terms.
