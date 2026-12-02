"""Bound same-city roof props; settle paused worlds without losing asset/resize refresh."""
import asyncio,json
from pathlib import Path
from playwright.async_api import async_playwright
R=Path(__file__).resolve().parents[2];O=R/'build/stability-v271'
async def main():
 O.mkdir(exist_ok=True);result={};errors=[]
 async with async_playwright()as p:
  b=await p.chromium.launch()
  q=await b.new_page(viewport={'width':390,'height':844},has_touch=True,is_mobile=True)
  q.on('pageerror',lambda e:errors.append(str(e)));await q.add_init_script('requestAnimationFrame=()=>0;localStorage.clear()')
  await q.goto((R/'build/preview_city.html').as_uri());await q.wait_for_function('window.__game?.freeCityReady()&&__game.purchasedReady()',polling=100);await q.click('#btnFree')
  result['roofTraversalFixture']=await q.evaluate('''()=>{const G=__game;G.benchDraw(1);const bs=G.BLD.filter(b=>G.freeCityBuilding(b)&&b.kitProps?.length).slice(0,90),rows=[],old=[];
   for(let i=0;i<bs.length;i++){G.drawCityRoofProps(bs[i]);old.push(bs[i].cityPropsC);if([29,59,89].includes(i)){const cs=G.BLD.filter(b=>b.cityPropsC?.width);rows.push({visited:i+1,roofPropImages:cs.length,roofPropRGBABytes:cs.reduce((n,b)=>n+b.cityPropsC.width*b.cityPropsC.height*4,0),reported:G.renderCacheInfo()})}}
   const firstDiscarded=old[0].width===0;G.drawCityRoofProps(bs[0]);const revisited=bs[0].cityPropsC,rebuilt=revisited!==old[0]&&revisited.width>0;G.drawCityRoofProps(bs[0]);const warm=bs[0].cityPropsC===revisited;old.push(revisited);
   G.start(G.STAGES.findIndex(s=>s.id==='tB'),false);return{rows,firstDiscarded,rebuilt,warm,propsAliveAfterSceneChange:old.filter(c=>c?.width).length};}''')
  roof=result['roofTraversalFixture'];assert roof['firstDiscarded']and roof['rebuilt']and roof['warm']and roof['propsAliveAfterSceneChange']==0,roof
  for row in roof['rows']:
   cache=row['reported']['roofProps'];assert cache['bytes']==row['roofPropRGBABytes']and cache['entries']==row['roofPropImages']and cache['bytes']<=16*1024**2,row
  print('PASS roof traversal',json.dumps(roof),flush=True);await q.close()
  q=await b.new_page(viewport={'width':390,'height':844},has_touch=True,is_mobile=True);q.on('pageerror',lambda e:errors.append(str(e)))
  await q.add_init_script('localStorage.clear();window.reviewImages=[];const NativeImage=window.Image;window.Image=class extends NativeImage{constructor(...args){super(...args);reviewImages.push(this);}}');await q.goto((R/'build/preview_city.html').as_uri());await q.wait_for_function('!!window.__game',polling=100);await q.click('#btnFree');await q.wait_for_function('__game.S?.t>.5',polling=100);await q.wait_for_timeout(3000)
  await q.click('#btnPause');await q.wait_for_timeout(500)
  async def sample(label,ms=3000):
   await q.evaluate('window.__pf={u:[],d:[]};window.reviewPauseTime=__game.S.t;window.reviewCam=JSON.stringify(__game.cam)')
   await q.wait_for_timeout(ms)
   row=await q.evaluate('''()=>({frames:__pf.d.length,drawMs:__pf.d.reduce((a,b)=>a+b,0),gameTimeAdvanced:__game.S.t-reviewPauseTime,cameraUnchanged:JSON.stringify(__game.cam)===reviewCam})''');result[label]=row;return row
  row=await sample('paused');assert row['frames']==0 and row['gameTimeAdvanced']==0 and row['cameraUnchanged'],row
  await q.click('#btnSkillsPause');await q.wait_for_timeout(300);row=await sample('skillsOverlay');assert row['frames']==0 and row['gameTimeAdvanced']==0,row
  await q.screenshot(path=str(O/'skills-paused.png'));await q.click('#btnSkillsBack');await q.wait_for_timeout(150)
  await q.evaluate('window.__pf={u:[],d:[]}');await q.set_viewport_size({'width':844,'height':390});await q.wait_for_timeout(500)
  result['resize']=await q.evaluate('({frames:__pf.d.length,width:document.getElementById("game").width,height:document.getElementById("game").height})');assert 1<=result['resize']['frames']<=3,result['resize']
  row=await sample('afterResize',700);assert row['frames']==0 and row['gameTimeAdvanced']==0,row
  # Production onload callback, as if the office atlas arrived after pausing.
  await q.evaluate('window.__pf={u:[],d:[]};window.reviewPauseTime=__game.S.t;reviewImages.find(im=>im.src===__ASSETS__.office.src).dispatchEvent(new Event("load"))');await q.wait_for_timeout(500)
  result['lateArt']=await q.evaluate('({frames:__pf.d.length,gameTimeAdvanced:__game.S.t-reviewPauseTime})');assert 1<=result['lateArt']['frames']<=3 and result['lateArt']['gameTimeAdvanced']==0,result['lateArt']
  row=await sample('afterLateArt',700);assert row['frames']==0,row
  await q.screenshot(path=str(O/'pause-landscape.png'));await q.click('#btnResume');row=await sample('resumed',900);assert row['frames']>10 and .3<row['gameTimeAdvanced']<1.4,row
  result['errors']=errors;assert not errors,errors;await b.close()
 (O/'after.json').write_text(json.dumps(result,indent=2));print('PASS render stability',json.dumps(result),flush=True)
asyncio.run(main())
