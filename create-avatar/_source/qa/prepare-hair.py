from pathlib import Path
from PIL import Image
for f in Path('studio-public/human/textures').glob('hair-*.webp'):
    im=Image.open(f).convert('RGBA')
    open('/tmp/'+f.stem+'.rgba','wb').write(im.tobytes())
