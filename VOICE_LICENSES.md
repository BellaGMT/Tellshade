# Voice dependencies and credits

This preview uses locally generated English speech. It makes no calls to a hosted speech provider. The model and model runtime are separate from the original illustrations, scripts, voice recordings and game code.

| Component | Origin and attribution | Included notice |
|---|---|---|
| Kokoro 82M v1.0 | [hexgrad](https://huggingface.co/hexgrad/Kokoro-82M) and [ONNX Community quantized weights](https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX/tree/1939ad2a8e416c0acfeecc08a694d14ef25f2231) | [Apache 2.0](licenses/Kokoro-Apache-2.0.txt) |
| Kokoro.js 1.2.1 and English voice files | [Kokoro.js](https://github.com/hexgrad/kokoro/tree/main/kokoro.js) by Xenova and contributors | Apache 2.0 |
| Transformers.js | [Hugging Face](https://github.com/huggingface/transformers.js) | Apache 2.0 |
| ONNX Runtime Web | [Microsoft and contributors](https://github.com/microsoft/onnxruntime) | [MIT](licenses/ONNX-Runtime.txt) |
| Phonemizer.js | [Xenova](https://github.com/xenova/phonemizer.js) | Apache 2.0 wrapper |
| eSpeak NG | [eSpeak NG contributors](https://github.com/espeak-ng/espeak-ng) used by the phonemizer | [GPL v3](licenses/eSpeak-GPL-3.txt) |

The preparation script shows local changes to the distributed Kokoro.js bundle. It exposes the embedded runtime environment, sets a local voice path and namespaces the voice cache. The worker assembles the unchanged model and runtime bytes from chunks and loads local embeddings. Source dependencies and integrity values are pinned in tools/package-lock.json. The application uses the [voice catalog](https://huggingface.co/hexgrad/Kokoro-82M/blob/main/VOICES.md) through the installed English API.

The new MP3s are synthetic readings of the audition materials. Existing archive takes remain separate. See the other notices under licenses for the game's original dependencies. Before a commercial release, review redistribution of the bundled phonemizer and corresponding eSpeak NG sources as well as all legacy audio rights. No game-wide open-source license is granted here.
