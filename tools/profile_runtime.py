"""Repeatable seeded browser sample; run after build.py (not a handset benchmark).
Example: python3 tools/profile_runtime.py --label before --html build/before.html --cpu-profile
"""
import argparse,asyncio,json,shutil,threading,time
from functools import partial
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from pathlib import Path
from playwright.async_api import async_playwright
R=Path(__file__).resolve().parents[1]
def summary(values):
 values=sorted(values);n=len(values)
 return{'n':n,'p50':values[n//2]if n else None,'p95':values[min(n-1,int(n*.95))]if n else None,'max':max(values)if n else None}
async def measure(args,url):
 out=R/'build/runtime-profile';out.mkdir(parents=True,exist_ok=True)
 async with async_playwright()as p:
  executable=shutil.which('chromium');b=await p.chromium.launch(**({'executable_path':executable}if executable else{}))
  try:
   q=await b.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True);q.set_default_timeout(120000);errors=[];q.on('pageerror',lambda e:errors.append(str(e)))
   await q.add_init_script('localStorage.clear();let seed=81723;Math.random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}')
   await q.goto(url);await q.wait_for_function('!!window.__game',polling=100);t=time.monotonic();await q.click('#btnFree');await q.wait_for_function('__game.STAGE.cityLife&&__game.S.t>.5',polling=100);entry=time.monotonic()-t
   await q.wait_for_timeout(3500);await q.evaluate('window.__pf={u:[],d:[]}');cd=await q.context.new_cdp_session(q)
   if args.cpu_profile:
    await cd.send('Profiler.enable');await cd.send('Profiler.setSamplingInterval',{'interval':1000});await cd.send('Profiler.start')
   await q.wait_for_timeout(args.seconds*1000)
   if args.cpu_profile:(out/(args.label+'-cpu.json')).write_text(json.dumps(await cd.send('Profiler.stop')))
   data=await q.evaluate('({update:__pf.u,draw:__pf.d,actors:__game.S.guards.length,cache:__game.renderCacheInfo?.(),dpr:__game.DPRinfo()})')
   data['update']=summary(data['update']);data['draw']=summary(data['draw']);data.update(entrySeconds=entry,seconds=args.seconds,errors=errors,html=args.html)
   (out/(args.label+'.json')).write_text(json.dumps(data,indent=2));print(json.dumps(data,indent=2));assert not errors,errors;assert data['draw']['n']>0,'no rendered sample'
  finally:await b.close()
def main():
 parser=argparse.ArgumentParser(description=__doc__);parser.add_argument('--label',default='current');parser.add_argument('--html',default='build/preview_city.html');parser.add_argument('--seconds',type=float,default=8);parser.add_argument('--cpu-profile',action='store_true');args=parser.parse_args()
 if Path(args.label).name!=args.label:parser.error('label must be a filename')
 if args.seconds<=0:parser.error('seconds must be positive')
 html=(R/args.html).resolve()
 if not html.is_file()or not html.is_relative_to(R):parser.error('html must be an existing file inside the repository')
 class Quiet(SimpleHTTPRequestHandler):
  def log_message(self,*a):pass
 server=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=str(R)));threading.Thread(target=server.serve_forever,daemon=True).start()
 try:asyncio.run(measure(args,'http://127.0.0.1:'+str(server.server_port)+'/'+html.relative_to(R).as_posix()))
 finally:server.shutdown();server.server_close()
if __name__=='__main__':main()
