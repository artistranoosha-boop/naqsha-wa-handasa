from pathlib import Path
import base64,hashlib,json,mimetypes,re
root=Path(__file__).resolve().parents[1];d=(root/'dist') if (root/'dist').is_dir() else root;dest=d/'download-template.txt';old=dest.read_text();decoder=json.JSONDecoder()
def getvar(key):return decoder.raw_decode(old[old.index(key)+len(key):])[0]
parents=getvar('const parentTemplate=');children=getvar('const childTemplate=')
policy=re.search(r'<meta http-equiv="Content-Security-Policy"[^>]+>',parents).group(0)
boots={};guards={};ends={}
for n,t in [('index.html',parents),('activity.html',children)]:
 scripts=re.findall(r'<script[^>]*>(.*?)</script>',t,re.S)
 boots[n]=next(x for x in scripts if x.startswith('window.__MADAR_FILES=__MADAR_FILE_MAP__'))
 guards[n]=next(x for x in scripts if x.startswith('window.__MADAR_IMAGES_ONLY=true'))
 ends[n]=next(x for x in scripts if x.startswith('window.madarClickSound=()=>{}'))
def safe(s):return re.sub(r'</script',r'<\\/script',s,flags=re.I)
def prepare(name):
 t=(d/name).read_text();scripts=[]
 def inline(m):
  filename=m.group(1).split('?')[0];code=(d/filename).read_text()
  if filename=='scroll-shell.js':
   code=code.replace("frame.src='activity.html?scroll=1'+route","frame.src=window.__MADAR_ACTIVITY_URL(route)").replace("frame.src='activity.html?scroll=1&entry=1'+route","frame.src=window.__MADAR_ACTIVITY_URL(route)").replace("},location.origin)","},'*')").replace("frame.contentWindow?.location.reload()","window.__MADAR_RELOAD(frame)")
  if filename=='scroll-bridge.js':code=code.replace("},hostOrigin)","},'*')").replace('location.pathname+location.search+activityRoute','activityRoute')
  scripts.append('<script>'+safe(code)+'</script>');return ''
 t=re.sub(r'<script\b[^>]*\bsrc=["\']([^"\']+)["\'][^>]*>\s*</script>',inline,t,flags=re.I)
 def css(m):return '<style>'+(d/m.group(1).split('?')[0]).read_text().replace('</style','<\\/style')+'</style>'
 t=re.sub(r'<link\b(?=[^>]*rel=["\']stylesheet["\'])[^>]*href=["\']([^"\']+)["\'][^>]*>',css,t,flags=re.I)
 prefix='<script>'+safe(guards[name])+'</script><script>'+safe(boots[name])+'</script>'
 return t.replace('<head>','<head>'+policy,1).replace('<body>','<body>'+prefix,1).replace('</body>',''.join(scripts)+'<script>'+safe(ends[name])+'</script></body>')
for key,n in [('const parentTemplate=','index.html'),('const childTemplate=','activity.html')]:
 start=old.index(key)+len(key);_,size=decoder.raw_decode(old[start:]);old=old[:start]+re.sub(r'</(script|style)',r'<\\/\1',json.dumps(prepare(n),ensure_ascii=False),flags=re.I)+old[start+size:]
old=old.replace('مصدر النسخة: 401aa0d71ce6eef50e3f957e0eda0f7385b8bbe4.','تحديث رموز المحطات المعتمد، والترقيم في بطاقات الأسماء فقط؛ التصدير من المصدر الحالي.')
old=old.replace('مدار الهندسة التراثي — معاينة بالصور دون صوتيات','نَقْشة وهندسة — معاينة بالصور دون صوتيات').replace('جارٍ فتح معاينة مدار الهندسة التراثي بالصور','جارٍ فتح معاينة نَقْشة وهندسة بالصور').replace('/* مدار الهندسة — نسخة HTML','/* نَقْشة وهندسة — نسخة HTML')
dest.write_text(old)
prior=json.loads((d/'download-manifest.json').read_text());assets=[];inline={}
for p in sorted((d/'assets').rglob('*')):
 if p.is_file() and (p.suffix.lower() in {'.png','.webp','.jpg','.jpeg','.svg','.ttf','.woff','.woff2'} or p.name in {'FONT-LICENSE.txt','MEDIA-SOURCES.txt'}):
  raw=p.read_bytes();assets.append({'path':p.relative_to(d).as_posix(),'mime':mimetypes.guess_type(str(p))[0] or 'application/octet-stream','size':len(raw),'sha256':hashlib.sha256(raw).hexdigest()})
def silent(x):
 if isinstance(x,dict):
  if 'available' in x:x['available']=False
  for v in x.values():silent(v)
 elif isinstance(x,list):
  for v in x:silent(v)
for p in sorted(d.glob('*.json')):
 if p.name in {'download-manifest.json','madar-html-download.json'} or p.name.endswith('.tmp.json'):continue
 data=json.loads(p.read_text());silent(data);inline[p.name]='data:application/json;base64,'+base64.b64encode(json.dumps(data,ensure_ascii=False).encode()).decode()
import subprocess
ver=int(re.search(r'\?v=(\d+)',(d/'activity.html').read_text()).group(1));commit=subprocess.run(['git','-C',str(root),'rev-parse','HEAD'],capture_output=True,text=True).stdout.strip()
manifest={'version':ver,'source_base_commit':commit,'revision':'images-only-no-audio','template':'download-template.txt','placeholder':prior['placeholder'],'filename':'Naqsha-Wa-Handasa-Offline-No-Audio.html','assets':assets,'inline':inline,'totalBytes':sum(a['size'] for a in assets),'templateSha256':hashlib.sha256(old.encode()).hexdigest()}
(d/'download-manifest.json').write_text(json.dumps(manifest,ensure_ascii=False));assert old.count(prior['placeholder'])==1
print('Updated images-only browser export:',len(assets),'assets; latest source inlined; audio excluded.')
