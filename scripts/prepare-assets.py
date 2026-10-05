from PIL import Image
import pathlib,json
selected={'jaitra':['p3-189.jpg','p13-488.jpg','p2-71.jpg'],'aavaas':['p3-43.jpg'],'ixora':['p20-898.jpg','p9-449.jpg','p24-932.jpg'],'grove-park':['p2-67.jpg','p19-266.jpg','p19-265.jpg'],'knightwoods':['p16-325.jpg','p3-21.jpg','p16-326.jpg'],'solitaire':['p3-8.jpg','p6-29.jpg','p4-15.jpg']}
for slug,names in selected.items():
 for i,n in enumerate(names):
  p=pathlib.Path('public/images/projects')/slug/n
  im=Image.open(p).convert('RGB');im.thumbnail((1800,1200));im.save(p.parent/f'{i+1}.webp','WEBP',quality=85)
plans={'jaitra':['p17-645.jpg'],'aavaas':['p15-219.jpg'],'grove-park':['p6-124.jpg'],'solitaire':['p13-72.jpg'],'knightwoods':['p16-327.jpg']}
for slug,names in plans.items():
 for i,n in enumerate(names):
  p=pathlib.Path('public/images/projects')/slug/n;im=Image.open(p).convert('RGB');im.thumbnail((1600,1600));im.save(p.parent/f'plan-{i+1}.webp','WEBP',quality=88)
