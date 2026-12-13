"""Re-encode existing assets without resizing/reframing; originals stay in Git history."""
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
from io import BytesIO
import hashlib,json
import numpy as np
from PIL import Image
root=Path(__file__).resolve().parents[1];dist=(root/'dist') if (root/'dist').is_dir() else root;assets=dist/'assets'
prior_path=root/'heritage-designs/image-optimization-report.json'
prior=json.loads(prior_path.read_text()) if prior_path.exists() else {}
prior_rows={r['after_path']:r for r in prior.get('assets',[])}
files=sorted(p for p in assets.rglob('*') if p.suffix.lower() in {'.png','.webp','.jpg','.jpeg'})
def compress(p):
 raw=p.read_bytes();known=prior_rows.get(p.relative_to(dist).as_posix())
 if known and hashlib.sha256(raw).hexdigest()==known['output_sha256']:return known
 src=Image.open(BytesIO(raw));src.load()
 assert not getattr(src,'is_animated',False),str(p)
 im=src.convert('RGBA');rel=p.relative_to(dist).as_posix()
 # Screen captures and images containing native text retain their original pixels.
 text='approved' in p.parts or p.name.startswith('madar-')
 buf=BytesIO();im.save(buf,format='WEBP',lossless=text,quality=60 if text else 98,method=3 if text else 4,exact=True,alpha_quality=100)
 encoded=buf.getvalue();new=p.with_suffix('.webp')
 if len(encoded)>=len(raw)*.97: encoded=raw;new=p
 else:
  dec=Image.open(BytesIO(encoded)).convert('RGBA');assert dec.size==im.size
  assert np.array_equal(np.asarray(im)[:,:,3],np.asarray(dec)[:,:,3]),'alpha changed: '+rel
  if text:assert np.array_equal(np.asarray(im),np.asarray(dec)),'text pixels changed: '+rel
  if new!=p:assert not new.exists(),'path collision: '+str(new)
  new.write_bytes(encoded)
  if new!=p:p.unlink()
 return {'before_path':rel,'after_path':new.relative_to(dist).as_posix(),'before_bytes':len(raw),'after_bytes':len(encoded),'width':im.width,'height':im.height,'has_alpha':src.mode=='RGBA','encoding':'unchanged' if encoded==raw else 'lossless' if text else 'WebP quality 98; lossless alpha','source_sha256':hashlib.sha256(raw).hexdigest(),'output_sha256':hashlib.sha256(encoded).hexdigest()}
with ThreadPoolExecutor(max_workers=4) as pool: rows=list(pool.map(compress,files))
renames={Path(r['before_path']).name:Path(r['after_path']).name for r in rows if r['before_path']!=r['after_path']}
# Update all runtime/stylesheet/HTML/test references and the download builder inputs.
for p in dist.rglob('*'):
 if p.is_file() and p.suffix.lower() in {'.js','.css','.html','.cjs','.json','.txt'} and p.name not in {'download-template.txt','download-manifest.json','madar-html-download.json'}:
  try:s=p.read_text()
  except UnicodeDecodeError:continue
  old=s
  for a,b in renames.items():s=s.replace(a,b)
  if s!=old:p.write_text(s)
report={'version':98,'image_count':len(rows),'before_bytes':sum(r['before_bytes'] for r in rows),'after_bytes':sum(r['after_bytes'] for r in rows),'dimensions_unchanged':True,'alpha_unchanged':True,'text_images_lossless_or_unchanged':True,'assets':rows}
(root/'heritage-designs/image-optimization-report.json').write_text(json.dumps(report,ensure_ascii=False,indent=2))
print(json.dumps({k:v for k,v in report.items() if k!='assets'}));print('Renamed PNG assets:',len(renames),flush=True)
