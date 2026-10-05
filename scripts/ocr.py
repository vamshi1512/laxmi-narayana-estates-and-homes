import fitz,pathlib,subprocess,concurrent.futures
files=list(pathlib.Path('public/brochures').glob('*.pdf'))
def run(p):
 d=fitz.open(p);text=[]
 for i,page in enumerate(d):
  if len(page.get_text().strip())>40:continue
  img=f'/private/tmp/{p.stem}-{i}.png';page.get_pixmap(matrix=fitz.Matrix(1.5,1.5)).save(img)
  r=subprocess.run(['tesseract',img,'stdout'],capture_output=True,text=True,errors="replace")
  text.append(f'PAGE {i+1}\n'+r.stdout)
 pathlib.Path('data/source/'+p.stem+'-ocr.txt').write_text('\n'.join(text))
 print(p.stem,'OCR finished',flush=True)
with concurrent.futures.ThreadPoolExecutor(max_workers=4) as e:list(e.map(run,files))
