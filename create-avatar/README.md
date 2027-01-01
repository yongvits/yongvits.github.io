# Mushroom Studio · Create Avatar v2.0

MakeHuman Clay Studio Lab 11, published at the existing Create Avatar URL. Previous GNM v1.0 is retained in Git commit `2bf630e180076b3dabe9467a5c11e3d6074218e3`.

- MakeHuman/MPFB original CC0 base, editable adult male/female anatomy, identity, hair cards and skin/PBR.
- 15 pose presets, anatomically recentered finger joints and 8 independent hand settings per side, 5 action loops and FBX/GLB motion import (beta).
- 52-joint rig, 36 facial morph targets, GLB A-pose, current pose and animation exports.
- Nomad Link beta: manually pair with a local Nomad Host using its WebSocket endpoint; send geometry and facial sculpt layers, optional Studio-to-Nomad updates, and sculpt-ready posed GLB file fallback. A real iOS pairing is not yet verified. No Mixamo assets are bundled.
- Models and projects are processed in the browser. Imported animations are session-local.

## Build

The JavaScript and CSS are already built in `assets/`. Rebuild from `_source/` with Node and npm:

```
cd _source
npm ci
mkdir -p studio-public
cp -R ../human ../portraits ../pbr ../icon.png ../manifest.webmanifest ../LICENSE* studio-public/
npx vite build --config vite.studio.config.ts
```

Then publish the generated `_source/dist` output at this folder. HumanForge is MIT; see `LICENSE` and `LICENSE.ASSETS.md` / `LICENSE.HAIR-ASSETS.md` for CC0 asset attribution. See the public [Nomad Link protocol](https://github.com/stephomi/nomad-link) for its wire specification.
