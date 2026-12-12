# Mushroom Character Studio — Portrait Lab
Extract the archive and run `python3 -m http.server 8000` in the directory containing index.html (Windows: `py -m http.server 8000`). Open http://localhost:8000. The included runtime requires no npm installation. Serve the directory on a static host such as GitHub Pages.
- character.js, faces.js, hairstyles.js, shaping.js and features.js generate the geometry.
- options.js, studio.js and style.css implement the editor.
- sources.html and vendor/ include references and third-party licensing.
- tiles.js contains model previews. Export PNG captures the current camera on a transparent background. Export GLB includes the full model. Reloading restores defaults.
- Run python3 package_source.py after edits to rebuild source.zip.
