# Clears neighbour bleed out of src/capart/capital-sprites.png (v1.40).
# The supplied frames overlap slivers of the next sprite and cut-off strips at their tops. Frame rectangles and
# bottom-centre origins stay exactly as capital-art.json gives them; only stray pixels are made transparent:
# buildings keep their largest connected piece, people and goods keep the pieces that lie mostly inside their frame
# except thin strips along the top. Run: python3 -I tools/capart-clean.py src/capart
import json,sys
from PIL import Image
import numpy as np
from scipy import ndimage
src=sys.argv[1];d=json.load(open(src+'/capital-art.json'))
im=np.array(Image.open(src+'/capital-sprites.png').convert('RGBA'));A=im[...,3]>0
lab,k=ndimage.label(A,structure=np.ones((3,3)));objs=ndimage.find_objects(lab);sizes=ndimage.sum(A,lab,range(1,k+1))
keep=set()
for n,v in d['sprites'].items():
    x,y,w,h=v['frame'];sub=lab[y:y+h,x:x+w];ids,cnt=np.unique(sub[sub>0],return_counts=True)
    if v['kind']=='building':keep.add(int(ids[np.argmax([sizes[i-1] for i in ids])]));continue
    for i,c in zip(ids,cnt):
        o=objs[i-1]
        if c/sizes[i-1]<.5:continue
        if o[0].start<=y+1 and o[0].stop-o[0].start<12:continue
        keep.add(int(i))
out=im.copy();out[~np.isin(lab,list(keep))]=0
Image.fromarray(out).save(src+'/capital-sprites-clean.png',optimize=True)
