import fitz,pathlib
from PIL import Image,ImageDraw
for p in pathlib.Path('public/brochures').glob('*.pdf'):
 d=fitz.open(p); canvas=Image.new('RGB',(1000,220*((len(d)+4)//5)),'white');dr=ImageDraw.Draw(canvas)
 for i,page in enumerate(d):
  pix=page.get_pixmap(matrix=fitz.Matrix(.25,.25));im=Image.frombytes('RGB',[pix.width,pix.height],pix.samples);im.thumbnail((195,190));x=(i%5)*200;y=(i//5)*220;canvas.paste(im,(x,y));dr.text((x,y+192),str(i+1),fill='black')
 canvas.save('/tmp/'+p.stem+'-pages.jpg')
