# Mushroom Studio · Create Avatar v2.0.2

MakeHuman Clay Studio Lab 11 with network Link removed, published at the existing Create Avatar URL. Previous GNM v1.0 is retained in Git commit `2bf630e180076b3dabe9467a5c11e3d6074218e3`.

- MakeHuman/MPFB original CC0 base, editable adult male/female anatomy, identity, hair cards and skin/PBR. Female Body includes a dedicated bust size and firmness panel with independent reset; chest circumference remains separate.
- 15 pose presets, anatomically recentered finger joints and 8 independent hand settings per side, 5 action loops and FBX/GLB motion import (beta).
- 52-joint rig, 36 facial morph targets, GLB A-pose, current pose and animation exports.
- Sculpt-ready static rest and current-pose GLB exports remain available from Export GLB. No Mixamo assets are bundled.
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

Then publish the generated `_source/dist` output at this folder. HumanForge is MIT; see `LICENSE` and `LICENSE.ASSETS.md` / `LICENSE.HAIR-ASSETS.md` for CC0 asset attribution.
