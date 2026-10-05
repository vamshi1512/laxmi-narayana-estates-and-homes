from PIL import Image,ImageOps,ImageDraw
import pathlib,json
for slug in ['jaitra','aavaas','aranya-retreat','sterling-orchids','riverside','ixora','grove-park','solitaire','knightwoods']:
 files=list((pathlib.Path('public/images/projects')/slug).glob('*.jpg'))[:24]
 canvas=Image.new('RGB',(960,180*((len(files)+3)//4)), 'white');dr=ImageDraw.Draw(canvas)
 for i,f in enumerate(files):
  im=Image.open(f);im.thumbnail((230,150));x=(i%4)*240;y=(i//4)*180;canvas.paste(im,(x,y));dr.text((x,y+151),f.name,fill='black')
 if files:canvas.save('/tmp/'+slug+'-sheet.jpg')
