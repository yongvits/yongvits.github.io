from PIL import Image
for gender in ('female','male'):
    im=Image.open('studio-public/human/skins/young_asian_'+gender+'_2k.webp').convert('RGBA')
    open('/tmp/skin-'+gender+'.rgba','wb').write(im.tobytes())
