"""Bounded visited-floor memory, warm reuse and disposal on a real stage change."""
import asyncio,json,sys
from pathlib import Path
from playwright.async_api import async_playwright
R=Path(__file__).resolve().parents[2];O=R/'build/render-cache-v270';O.mkdir(exist_ok=True);tag,html='after','preview_city.html'
async def main():
 async with async_playwright()as p:
  b=await p.chromium.launch();q=await b.new_page(viewport={'width':390,'height':844},has_touch=True,is_mobile=True);errs=[];q.on('pageerror',lambda e:errs.append(str(e)));await q.add_init_script('requestAnimationFrame=()=>0;localStorage.clear()');await q.goto((R/'build'/html).as_uri());await q.wait_for_function('window.__game?.officeReady()&&__game.purchasedPropsReady()',polling=100);await q.click('#btnFree');await q.wait_for_function('__game.STAGE.cityLife',polling=100)
  result=await q.evaluate('''()=>{const G=__game;G.benchDraw(1);const ids=G.BLD.map((b,i)=>({b,i})).filter(o=>o.b.fh>1&&!o.b.vacant).slice(0,12).map(o=>o.i),floors=ids.map(i=>G.floorCanvas(i,1)),roofs=ids.slice(0,3).map(i=>G.BLD[i].roofC),last=G.floorCanvas(ids.at(-1),1),warm=G.floorCanvas(ids.at(-1),1)===last;
   const before={floorImages:floors.filter(c=>c.width&&c.height).length,floorBytes:floors.reduce((n,c)=>n+c.width*c.height*4,0),roofImages:roofs.filter(c=>c?.width).length,cache:G.renderCacheInfo?.()};
   G.start(G.STAGES.findIndex(s=>s.id==='tB'),false);const after={oldFloorsAlive:floors.filter(c=>c.width&&c.height).length,oldRoofsAlive:roofs.filter(c=>c?.width).length};
   return{warm,before,after};}''');result['errors']=errs;(O/(tag+'-cache.json')).write_text(json.dumps(result,indent=2));print(json.dumps(result),flush=True)
  if tag=='after':assert result['warm']and result['before']['floorImages']<=8 and result['before']['floorBytes']<=32*1024**2 and result['after']=={'oldFloorsAlive':0,'oldRoofsAlive':0}and not errs,result
  await b.close()
asyncio.run(main())
