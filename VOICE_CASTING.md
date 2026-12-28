# The Casting Room

Open **Voice setup → Developer settings → The Casting Room** or use the studio link. Press Play to hear Inez. To hear all seven actors, choose **Scenes → Dinner at Blackwood → Play scene**. The comparison sentence and the seven dinner lines have prepared Kokoro takes. Other scripts, custom text and new speeds may request the optional voice pack. On phones, scroll down or use the Cast and Voices & mixer controls.

## Working cast

All roles start unlocked. The directions below describe the intended performances. The runtime supplies only US and UK English categories and cannot guarantee regional dialects or a specific age.

| Role | Voice | Rate | Direction |
|---|---|---:|---|
| Inez Rios | Heart · af_heart | 1.06 | Warm and curious. Leave very little space between a discovery and the next question. |
| Vera Blackwood | Emma · bf_emma | 0.98 | Give the other person time to hear the insult. |
| Ada Finch | Lily · bf_lily | 1.10 | Get the details out quickly, then stop to check them. |
| Bram Vale | George · bm_george | 0.96 | Keep the commands short and clearly separated. |
| Luc March | Fenrir · am_fenrir | 1.02 | Let a teasing phrase hang for an extra beat. |
| Nell Pike | Alice · bf_alice | 1.01 | Give practical advice in one breath. Let the dry humour land quietly. |
| Gideon Blackwood | Fable · bm_fable | 0.92 | Make the table wait for the last word. |

## Recast a role

1. Pick a portrait. Choose a script or replace its text. Play any candidate. A preview leaves your saved voice alone.
2. Star the promising voices. Use Notes for tags and listening impressions. Filter by assignment, region, vocal category, star or shortlist.
3. In **Compare**, choose A or B and select a candidate for that side. Blind A/B hides and shuffles them. Reveal before assigning. Use **Mixer** to adjust the selected take, hear the original and reset.
4. **Assign** changes only this browser's working cast. **Assign & lock** protects the saved choice from edits and import. Unlock to change it. Restore previous swaps back one assignment.
5. **Who Said That?** uses saved profiles. Guess after pressing Play. Review the scores and common mix-ups. Try the same pair in an ensemble scene.
6. Use **Cast sheet → Export cast** to save Tellshade-Cast.json. Import that file on another browser or device. Notes, stars, listening history and scores stay on this device. Clearing site data erases local changes.

A lock protects a local assignment. Under Cast sheet, **Prepare** rebuilds one role on this device and **Prepare full cast** covers all roles. Unchanged takes can be reused. Leave the studio open until the counter finishes. Space requirements for regenerated PCM can exceed the compressed release. Use Export cast to back up settings before clearing browser data.

## Promote a cast for everyone

Start on a clean branch with Node 24 and Python 3.11 or 3.12. Prepare the local model as described in README.md. Save the exported JSON in the project root, outside version control. Review the speaker IDs and pronunciations. For one role run

```sh
npm ci --ignore-scripts --prefix tools
python -m pip install numpy onnxruntime lameenc
python tools/dialogue.py --promote Tellshade-Cast.json --role vera_blackwood --jobs 4
node game/performance-test.mjs
```

Omit the role argument to promote every assignment. Without the promotion argument the renderer uses the existing defaults. A promotion increments the release version, keeps a previous copy in .voice-build and resets the browser draft namespace. Rebuilds reuse local synthesis results when possible. Check the config, index, compressed banks, compiled client and any changed library reading before committing and deploying. Restore the previous release together with its index and audio to roll back.

Maintain new lines in game/spoken-lines.json as pairs of character number and exact printed text. For a directed pickup, find the fifth value of that line's row in game/voice-index.json. Place a mono, 24 kHz, 16-bit PCM WAV at directed/KEY.wav using that value as KEY. Rebuild the role and audition it. A change in speaker, speed or text requires a new key. Use recordings you have permission to distribute.
