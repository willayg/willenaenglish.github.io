# Build-time packaging of Willena's own pronunciation/illustration assets.
import pathlib,re,subprocess,concurrent.futures,json,sys,base64,urllib.parse
root=pathlib.Path(sys.argv[1]); out=pathlib.Path(sys.argv[2]); out.mkdir(parents=True,exist_ok=True)
txt='\n'.join(p.read_text(errors='ignore') for p in (root/'students/phonics-genius').glob('*.js'))
audio='https://get-audio-urls.willena.workers.dev/audio/'
images='https://willena-learning-audio.willena.workers.dev/published/images/'
entries={('audio/'+x,audio+x) for x in re.findall(r'[A-Za-z0-9_%.\-]+\.mp3',txt)}
# The shared catalogue constructs letter/phoneme URLs at runtime.
for c in 'abcdefghijklmnopqrstuvwxyz':
 name='bunny_fox_v4_letter_'+c+'.mp3';entries.add(('audio/'+name,audio+name))
phonics=(root/'students/phonics-genius/phonics.js').read_text()
for id in re.findall(r'\["([a-z][a-z0-9_]+)","(?:short_vowel|long_vowel|vowel_extra|r_controlled|consonant|digraph|[^"]+)"',phonics):
 name='bunny_fox_v4_phonics_'+id+'.mp3';entries.add(('audio/'+name,audio+name))
entries.update((u.replace(images,'images/'),u) for u in re.findall(re.escape(images)+r'[A-Za-z0-9_%.\-/]+\.(?:webp|png|jpg|jpeg)',txt))
def get(job):
 name,url=job; dest=out/name; dest.parent.mkdir(parents=True,exist_ok=True)
 if dest.exists() and dest.stat().st_size>100:return name,True
 tmp=dest.with_suffix(dest.suffix+'.part')
 r=subprocess.run(['curl','-fsSL','--max-time','25','--retry','1','-o',str(tmp),url],capture_output=True)
 if r.returncode==0 and tmp.exists() and tmp.stat().st_size>100:tmp.replace(dest);return name,True
 tmp.unlink(missing_ok=True);return name,False
results=[]
with concurrent.futures.ThreadPoolExecutor(max_workers=12) as pool:
 for i,res in enumerate(pool.map(get,sorted(entries)),1):
  results.append(res)
  if i%100==0:print(i,len(entries),sum(x[1] for x in results),flush=True)
(out/'manifest.json').write_text(json.dumps(dict(results),indent=2))
print('downloaded',sum(x[1] for x in results),'of',len(results),flush=True)

# Freeze the exact published Bunny Fox animation revisions used by the runner.
api='https://students.willenaenglish.com/api/sprite-studio'
def jget(url):
 return json.loads(subprocess.check_output(['curl','-fsSL','--max-time','30',url]))
rows=jget(api+'?character_id=bunny-fox&variant=side-view')['rows']
sprites=out/'sprites';sprites.mkdir(exist_ok=True)
result=[]
for animation in ['idle','run','jump']:
 row=max((x for x in rows if x['animation']==animation and x['status']=='published'),key=lambda x:x['id'])
 revision=jget(api+'?id='+str(row['id']))['row']
 sheet=revision['sheet']; dest=sprites/(str(row['id'])+'.png')
 if not dest.exists():
  if sheet.startswith('data:'):
   header,data=sheet.split(',',1);dest.write_bytes(base64.b64decode(data) if ';base64' in header else urllib.parse.unquote_to_bytes(data))
  else:subprocess.run(['curl','-fsSL','--max-time','40','-o',str(dest),sheet],check=True)
 revision['sheet']='/media/sprites/'+dest.name;result.append(revision)
(sprites/'bunny-fox.json').write_text(json.dumps({'rows':result}))

# Package the open-licensed fonts referred to by the current game CSS.
fonts=out/'fonts';fonts.mkdir(exist_ok=True)
css=subprocess.check_output(['curl','-fsSL','--max-time','30','-A','Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36','https://fonts.googleapis.com/css2?family=Fredoka:wght@500;600;700&family=Poppins:wght@400;500;600;700&display=swap']).decode()
for url in set(re.findall(r'https://fonts\.gstatic\.com/[^)\s]+',css)):
 name=url.rsplit('/',1)[-1];dest=fonts/name
 if not dest.exists():subprocess.run(['curl','-fsSL','--max-time','30','-o',str(dest),url],check=True)
 css=css.replace(url,'/media/fonts/'+name)
(fonts/'fonts.css').write_text(css)
for font in ('fredoka','poppins'):
 subprocess.run(['curl','-fsSL','--max-time','30','-o',str(fonts/(font+'-OFL.txt')),'https://raw.githubusercontent.com/google/fonts/main/ofl/'+font+'/OFL.txt'],check=True)
