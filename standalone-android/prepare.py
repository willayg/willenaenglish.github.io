# Prepare a standalone build from the canonical students sources without changing them.
from pathlib import Path
import sys, shutil,re,json
root=Path(sys.argv[1]).resolve(); out=Path(sys.argv[2]).resolve(); media=Path(sys.argv[3]).resolve()
here=Path(__file__).parent
out.mkdir(parents=True,exist_ok=True)
pg=out/'students/phonics-genius'
if pg.exists():shutil.rmtree(pg)
shutil.copytree(root/'students/phonics-genius',pg,ignore=shutil.ignore_patterns('tools','*.test.mjs','*.md','*commit-temp*','qa.html','inventor-playground*','tower-workshop*','contraption-workshop*','iso-*'))
def copy(rel):
 src=root/rel; dst=out/rel
 if src.is_dir():shutil.copytree(src,dst,dirs_exist_ok=True)
 elif src.exists():dst.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(src,dst)
 else:raise FileNotFoundError(src)
for rel in ['students/bunny-fox/audio.js','students/bunny-fox/audio','students/bunny-fox/opening-green-valley.webp','students/bunny-fox/reward-screen.js','students/bunny-fox/reward-screen.css','students/bunny-fox/tunnel-hud.css','students/free-talking-genius/character-art.js','students/shared/student-sfx.js','students/shared/assets/audio/sfx','students/study-v3/headphones.svg','students/study-v3/v2-round-ux.css','students/sprite-studio/runtime.js','students/game-app-shell.css','shared/willena-game-opening-credit.css','shared/willena-original-game-copyright.js']:
 copy(rel)
for p in (root/'students/bunny-fox').glob('*score.js'):copy(p.relative_to(root))
# One build-time adapter and selective patches. Keep identical route paths for shared modules.
shutil.copy2(here/'standalone-account.js',pg/'phonics-account.js')
def patch(name,transform):
 p=pg/name;s=p.read_text();p.write_text(transform(s))
patch('journey-progress.js',lambda s:s.replace("import {readPractice}","import {readPractice,readStars}").replace("if(!a?.reward_eligible||a.preview)return done", "if(a?.standalone){const ratings=readStars(a.id);return [...done].filter(r=>(ratings[r]||0)>=MIN_PASS_STARS)}\n if(!a?.reward_eligible||a.preview)return done"))
# Share the local preview rating path, without test privileges or any reward queue.
patch('phonics-stage-rewards.js',lambda s:s.replace("(!a.reward_eligible&&!a.preview)","(!a.reward_eligible&&!a.preview&&!a.standalone)").replace("if(!a.preview)trackFinaleRun","if(!a.preview&&!a.standalone)trackFinaleRun").replace("if(!a.preview)s.events.push","if(!a.preview&&!a.standalone)s.events.push").replace("if(!a.preview)queue()","if(!a.preview&&!a.standalone)queue()").replace("a.preview&&read(PREVIEW","(a.preview||a.standalone)&&read(PREVIEW").replace("if(a.preview){const k=PREVIEW","if(a.preview||a.standalone){const k=PREVIEW").replace("preview:true,new_points:0","preview:a.preview===true,new_points:0").replace("else s.wrong++;","else if(!demo)s.wrong++;"))
patch('phonics-finale.js',lambda s:s.replace("school=a?.reward_eligible===true&&!preview","local=a?.standalone===true,school=a?.reward_eligible===true&&!preview").replace("preview?(Number(receipt.stars)||legacyStars)","(preview||local)?(Number(receipt.stars)||legacyStars)").replace("!!next&&!preview&&(!school||","!!next&&!preview&&(local?!isRealmOpen(next):(!school||").replace("||!isRealmOpen(next));","||!isRealmOpen(next)));").replace("const needsStars=!!next&&school&&","const needsStars=!!next&&(local||school&&").replace("&&n<MIN_PASS_STARS&&!isRealmOpen(next);",")&&n<MIN_PASS_STARS&&!isRealmOpen(next);"))
patch('app.js',lambda s:s.replace("phonicsAccount,loginUrl","phonicsAccount,loginUrl,chooseLocalProfile").replace("if(switchingStudent)return false;","if(switchingStudent)return false;\n if(signedAccount.standalone){save();return chooseLocalProfile()}"))
patch('region-map.js',lambda s:s.replace("open('학생 계정'","open('모험가'").replace("'학생 변경'","'모험가 변경'").replace("accountButton.title='학생 변경","accountButton.title='모험가 변경"))
# Local Hall of Fame, no public data and no remote auth dependency.
patch('phonics-hall-of-fame.js',lambda s:s.replace("import {staffAccessToken} from '../sentence-genius/content.js?v=sg-no-approval-v4.1';","import {readPractice,readStars} from './achievement-ledger.js?v=account1';").replace("if(preview){leaders=example;loaded=true;render();return}","if(preview){leaders=example;loaded=true;render();return}\n const profiles=JSON.parse(localStorage.getItem('willena-phonics-genius:v1')||'{}').profiles||[];leaders=profiles.map(p=>({name:p.name,adventures:readPractice(p.id).worlds.length,stages:readPractice(p.id).stages.length,stars:Object.values(readStars(p.id)).reduce((a,b)=>a+b,0),isMe:p.id===profile.id})).sort((a,b)=>b.stars-a.stars||b.adventures-a.adventures).map((p,i)=>({...p,rank:i+1}));me=leaders.find(x=>x.isMe);loaded=true;render();return;"))
patch('phonics-display.js',lambda s:s.replace("if(registerOnce||","if(globalThis.__phonicsAccount?.standalone||true||registerOnce||"))
patch('runner.js',lambda s:s.replace('/api/sprite-studio?character_id=bunny-fox&variant=side-view','/media/sprites/bunny-fox.json'))
# Remove academy scripts and browser installation UI from every packaged route.
for p in pg.glob('*.html'):
 s=p.read_text()
 s=re.sub(r'<script\b[^>]*src="(?:/students/api-gateway\.js|/js/api-config\.js|/students/game-app-shell\.js)[^"]*"[^>]*>\s*</script>','',s)
 s=s.replace('href="/students/dashboard"','href="/students/phonics-genius/?temple=1"').replace('aria-label="Willena dashboard"','aria-label="Home"').replace('title="학생 대시보드"','title="홈"')
 # Bundle-only CSP: no external network access, including accidental school API calls.
 s=s.replace('<head>','<head><meta http-equiv="Content-Security-Policy" content="default-src \'self\' data: blob:; script-src \'self\' \'unsafe-inline\' \'unsafe-eval\'; style-src \'self\' \'unsafe-inline\'; img-src \'self\' data: blob:; media-src \'self\' data: blob:; connect-src \'self\'; font-src \'self\' data:;">',1)
 p.write_text(s)
# Localize URL base strings (including dynamically constructed voice URLs).
for p in out.rglob('*'):
 if p.suffix not in {'.js','.html','.css'}:continue
 s=p.read_text();s=re.sub(r'https://fonts\.googleapis\.com/css2\?family=[^\x22\x27\s)<>]+','/media/fonts/fonts.css',s);s=s.replace('https://get-audio-urls.willena.workers.dev/audio/','/media/audio/').replace('https://willena-learning-audio.willena.workers.dev/published/images/','/media/images/')
 # unify module keys in packaged build, keeping a single shared account instance
 s=re.sub(r'(\.js)\?v=[A-Za-z0-9_.-]+',r'\1',s)
 p.write_text(s)
if media.exists():shutil.copytree(media,out/'media',dirs_exist_ok=True)
(out/'index.html').write_text('<!doctype html><meta charset="utf-8"><title>Phonics Genius</title><script>location.replace("/students/phonics-genius/index.html"+(location.search||"?temple=1")+location.hash)</script>')
print('Prepared standalone assets:',pg)
