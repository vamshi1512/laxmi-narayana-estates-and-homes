import fitz,pathlib,json,sys
if len(sys.argv)!=2: raise SystemExit('Usage: python scripts/extract.py /path/to/source-brochure-folders')
root=pathlib.Path(sys.argv[1])
names={'Jaitra Brochure.pdf':'jaitra','Aavaas Brochure HYD_C2C.pdf':'aavaas','Aranya_Retreat_Brochure.pdf':'aranya-retreat','orchides phase 2.pdf':'sterling-orchids','Riverside E_Brochure.pdf':'riverside','PPI Brochure.pdf':'ixora','PPGP Album.pdf':'grove-park','Solitaire Broucher.pdf':'solitaire','Praneeth Knightwoods Brochure 13X9 Print 23-08-2022-1.pdf':'knightwoods'}
for name,slug in names.items():
 paths=list(root.glob('*/'+name))
 if not paths: print('MISSING',name);continue
 p=paths[0];d=fitz.open(p); out=pathlib.Path('public/images/projects')/slug;out.mkdir(parents=True,exist_ok=True)
 pathlib.Path('public/brochures/'+slug+'.pdf').write_bytes(p.read_bytes())
 pathlib.Path('data/source/'+slug+'.txt').write_text('\n'.join(f'\nPAGE {i+1}\n'+page.get_text() for i,page in enumerate(d)))
 imgs=[]
 for i,page in enumerate(d):
  for im in page.get_images(full=True):
   x,w,h=im[0],im[2],im[3]
   if w>600 and h>350 and x not in [a['xref'] for a in imgs]:
    try:
     pix=fitz.Pixmap(d,x)
     if pix.n>3:pix=fitz.Pixmap(fitz.csRGB,pix)
     file=out/f'p{i+1}-{x}.jpg';pix.pil_save(str(file),format='JPEG',quality=83)
     imgs.append({'page':i+1,'xref':x,'width':w,'height':h,'file':str(file)})
    except Exception as e: print(e)
 pathlib.Path('data/source/'+slug+'-images.json').write_text(json.dumps(imgs,indent=2))
 print(slug,len(d),'pages',len(imgs),'images')
