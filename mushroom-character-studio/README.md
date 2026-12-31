# Mushroom Character Studio — Portrait Lab
Extract the archive and run `python3 -m http.server 8000` in the directory containing index.html (Windows: `py -m http.server 8000`). Open http://localhost:8000. The included runtime requires no npm installation. Serve the directory on a static host such as GitHub Pages.
- character.js, faces.js, hairstyles.js, shaping.js and features.js generate the geometry.
- options.js, studio.js and style.css implement the editor.
- sources.html and vendor/ include references and third-party licensing.
- tiles.js contains model previews. Export PNG captures the current camera on a transparent background. Export GLB includes the full model. Reloading restores defaults.
- Run python3 package_source.py after edits to rebuild source.zip.

- v1.83: Face > Nose includes Nose depth (Original to Flush). Solid noses move along the head-local depth axis without changing their scale or height; contour noses keep the ink on the face while reducing sculpted relief. Existing projects default to Original.

- v1.83: Thai Town supports full spherical traversal. Walk, run and skate across continuous garden paths; the avatar and camera follow the local surface, including the far side. Buildings, market, rail, bridge and collectible positions retain their original chart coordinates.

- v1.84: fine hair strands use matched 2048 × 256 color and normal textures; smooth UV flow and adaptive local refinement reduce visible bends near the hairline. Original hair shapes, colors, strand controls and customization remain available.

- v1.85: clean cotton and denim paired color/normal maps, no added wrinkles. Pocket graphics and relief sit on the hip mesh where present; original proportions, clothing choices and rig remain unchanged.
