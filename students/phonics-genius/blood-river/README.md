# Forgotten River – isolated Blood/WASM experiment
The original river-world.js artwork, platform data and phonics audio are reused. Blood handles the graph, movement interpolation and answer/growth state. The web adapter does canvas rendering, input and audio. No account, storage, stars, network write or JS fallback. Simplifications: no story, tracing lesson, original mission overlays, sprite animation or full parity with production. 
Build from this directory with Blood 0.0.26 and clang/wasm-ld:
    blood check
    blood build river.step --target wasm32-unknown-unknown --emit cdylib -o river.wasm
    node smoke.mjs
Serve the parent phonics-genius directory over HTTP and open blood-river/index.html. CI artifact contains the phonics-genius directory. 
