# Death Star — Mobile 3D Explorer

A touch-first, procedural Death Star-inspired spherical station, tuned for Safari on iPhone 16 and modern mobile browsers.

## Open on iPhone
After GitHub Pages is enabled, visit:
https://Pinakbakshi.github.io/death-star-mobile/

The app runs as a mobile web page. From ChatGPT on iPhone, open the link in the in-app browser or Safari. It does not execute inside the chat message itself.

## Controls
- One finger: orbit
- Pinch: zoom
- Two fingers: pan
- Superlaser: focus the dish
- Equator: inspect the trench
- Auto orbit: toggle slow station rotation
- Quality: adjust renderer pixel ratio
- Inspect: enable tap inspection

## Deployment
1. Open repository Settings → Pages.
2. Under Build and deployment, choose **Deploy from a branch**.
3. Select branch **main** and folder **/(root)**, then Save.
4. Wait for the Pages deployment, then open the URL above.

## Performance
- Procedural Three.js geometry; no dedicated graphics card is required.
- Instanced surface panels and towers reduce draw calls.
- Conservative mobile pixel ratio and geometry counts.
- WebGL uses the iPhone's integrated GPU.
- This is an interactive mobile model, not a 4K path-traced render.
- Three.js is loaded from jsDelivr, so an internet connection is required.

## Accuracy note
This is an original procedural visual study inspired by the Death Star. It is not a frame-accurate reconstruction of the linked video or a dimensionally verified production asset. Unofficial fan project; not affiliated with Lucasfilm or Disney.
