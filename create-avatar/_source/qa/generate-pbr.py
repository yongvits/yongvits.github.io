# Original deterministic microstructure textures for avatar skin, not scan-derived PBR.
import numpy as np
from scipy.ndimage import gaussian_filter
from PIL import Image
from pathlib import Path
N=2048
rng=np.random.default_rng(20270101)
out=Path('studio-public/pbr');out.mkdir(parents=True,exist_ok=True)
# Micro pits at slightly varied spacings, plus subtle fine skin relief.
pits=np.zeros((N,N),np.float32)
i=rng.integers(0,N,155000)
j=rng.integers(0,N,155000)
np.add.at(pits,(i,j),-rng.uniform(.6,1.5,len(i)).astype(np.float32))
height=gaussian_filter(pits,.76,mode='wrap')*1.0
noise=rng.standard_normal((N,N),dtype=np.float32)
height+=gaussian_filter(noise,1.45,mode='wrap')*.09
dy=(np.roll(height,-1,axis=0)-np.roll(height,1,axis=0))*.5
dx=(np.roll(height,-1,axis=1)-np.roll(height,1,axis=1))*.5
x=-dx*1.75;y=dy*1.75;z=np.ones_like(x)
l=np.sqrt(x*x+y*y+z*z)
rgb=np.stack([x/l,y/l,z/l],axis=-1)
enc=np.uint8(np.clip((rgb*.5+.5)*255+.5,0,255));enc[:,:,:2]=(np.round(enc[:,:,:2].astype(np.float32)/3)*3).clip(0,255).astype(np.uint8);enc[:,:,2]=np.maximum(0,(np.round(enc[:,:,2].astype(np.float32)/3)*3).clip(0,255)).astype(np.uint8)
Image.fromarray(enc,'RGB').save(out/'skin-normal.webp',lossless=True,method=4)
rnoise=gaussian_filter(rng.standard_normal((N,N),dtype=np.float32),7.5,mode='wrap')
rnoise=(rnoise-rnoise.mean())/(rnoise.std()+1e-6)
rough=np.clip(.91+.025*rnoise, .82,.99)
g=np.uint8(np.round(rough*255/2)*2)
orm=np.zeros((N,N,3),np.uint8);orm[:,:,0]=255;orm[:,:,1]=g
Image.fromarray(orm,'RGB').save(out/'skin-roughness.webp',lossless=True,method=4)
print('Normal range',rgb[:,:,0].min(),rgb[:,:,0].max(),'roughness',int(g.min()),int(g.max()))
