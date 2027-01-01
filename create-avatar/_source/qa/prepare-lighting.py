from PIL import Image
from pathlib import Path
for name,source in [('skin','studio-public/human/skins/young_asian_female_2k.webp'),('normal','studio-public/pbr/skin-normal.webp'),('rough','studio-public/pbr/skin-roughness.webp')]:
 im=Image.open(source).convert('RGBA').resize((512,512),Image.Resampling.LANCZOS);Path('qa/'+name+'-lighting.rgba').write_bytes(im.tobytes())
