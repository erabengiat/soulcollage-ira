# Local Hebrew narration

The optional reader uses the eSpeak NG Emscripten port licensed under GPL-3.0 by its respective contributors. The web worker has a small message interface and operates independently of the app. It does not contact a speech service. It runs only when the device lacks a usable Hebrew speech voice.

- [Upstream WebAssembly distribution and build instructions](https://github.com/echogarden-project/espeak-ng-emscripten/tree/7ab07eba2d966ce45040c88d9be953e1d68640e7)
- [eSpeak NG fork and source/build script](https://github.com/echogarden-project/espeak-ng/tree/9a550bef455f03b459f51796e3482833aab7fbc0)
- [GPL license](COPYING)

To reproduce the two assets, download `espeak-ng.js` and `espeak-ng.data` from the pinned distribution linked above. Name the JS input `espeak-ng.mjs`, then in the same directory run `python3 build-assets.py`. The script retains shared phoneme assets and the Hebrew and English voice data and re-packs the generated module with gzip and Base64. The WASM code itself is unchanged.
