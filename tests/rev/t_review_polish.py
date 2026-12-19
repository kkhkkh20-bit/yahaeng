"""Visible warrant states, mobile space, episode labels and readable knowledge UI."""
import asyncio,json
from pathlib import Path
from playwright.async_api import async_playwright
R=Path(__file__).resolve().parents[2];O=R/'build/review-v269'
async def main():
 O.mkdir(exist_ok=True);reports=[]
 async with async_playwright()as p:
  b=await p.chromium.launch()
  q=await b.new_page(viewport={'width':390,'height':844},has_touch=True,is_mobile=True);errors=[];q.on('pageerror',lambda e:errors.append(str(e)));await q.add_init_script('localStorage.clear()');await q.goto((R/'build/preview_city.html').as_uri());await q.wait_for_function('!!window.__game',polling=100)
  await q.click('#btnQuick');await q.wait_for_function('__game.S?.t>.5',polling=100)
  layout=await q.evaluate('''()=>{const G=__game,P=G.S.player,r=document.getElementById('episodeRadio').getBoundingClientRect(),y=(P.y-G.cam.y)*G.SCALE+innerHeight/2;return{radioHeight:r.height,heroY:y,radioBottom:r.bottom,textWidth:document.getElementById('episodeRadioText').clientWidth,textScroll:document.getElementById('episodeRadioText').scrollWidth,font:getComputedStyle(document.getElementById('episodeRadioText')).fontSize}}''')
  assert layout['radioHeight']<=64 and layout['textScroll']<=layout['textWidth'],layout
  assert layout['radioBottom']+50<layout['heroY']<844*.5,layout
  await q.screenshot(path=str(O/'mobile-start.png'))
  cd=await q.context.new_cdp_session(q);await cd.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':65,'y':500}]});await cd.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':112,'y':500}]});await q.wait_for_timeout(800)
  ahead=await q.evaluate('({x:(__game.S.player.x-__game.cam.x)*__game.SCALE+innerWidth/2,worldX:__game.S.player.x})');await cd.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]});assert ahead['worldX']>150 and ahead['x']<195,ahead
  await q.locator('#hud .obj').click();assert await q.evaluate('__game.hudInspecting()');await q.wait_for_timeout(150);assert await q.locator('#episodeRadioFace').is_visible(),'full radio portrait unavailable in inspection';await q.locator('#hud .obj').click()
  await q.click('#btnPause');assert '에피소드 01' in await q.locator('#pzSub').inner_text();await q.click('#btnMenu2');await q.click('#btnSkillsIntro')
  assert await q.locator('[data-node="quietStep"] .skill-state-mark').count()==0,'preparation requirement shown as a locked prerequisite'
  overlap=await q.evaluate('''()=>[...document.querySelectorAll('.skill-node .skill-state-mark')].filter(e=>e.getClientRects().length).map(e=>{const a=e.getBoundingClientRect(),b=e.parentElement.querySelector('svg[data-skill-icon]').getBoundingClientRect();return Math.max(0,Math.min(a.right,b.right)-Math.max(a.left,b.left))*Math.max(0,Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top))})''');assert all(v==0 for v in overlap),overlap
  await q.screenshot(path=str(O/'mobile-skills.png'));await q.click('[data-select="quietStep"]');assert await q.locator('#skillDetail').is_visible();await q.locator('#skillDetail .skill-detail-close').click();await q.click('#btnSkillsBack')
  await q.locator('[data-case-open]').first.click();unknown=await q.locator('.case-node.unknown').all_inner_texts();assert unknown and all('신원 미상\n신원 미상'not in s and '단서 미확보'in s for s in unknown),unknown;await q.screenshot(path=str(O/'mobile-organization.png'));await q.click('#btnCaseClose')
  reports.append({'layout':layout,'forwardCamera':ahead,'unknownCards':len(unknown)})
  await q.close()
  q=await b.new_page(viewport={'width':1366,'height':900});q.on('pageerror',lambda e:errors.append(str(e)));await q.add_init_script('localStorage.clear();requestAnimationFrame=()=>0');await q.goto((R/'build/preview_city.html').as_uri());await q.wait_for_function('!!window.__game',polling=100)
  labels=await q.evaluate('''()=>{const G=__game,out=[];for(const id of ['tB','p0','e2','m2','m4','m6','m7','m5','n1']){G.start(G.STAGES.findIndex(s=>s.id===id),true);G.updateHUD(true);out.push({id,expected:'에피소드 '+G.episodeNumber(),brief:document.getElementById('brSub').textContent,briefShown:!document.getElementById('brief').hidden,hud:document.getElementById('objTitle').textContent})}return out}''')
  assert all((not r['briefShown']or r['brief']==r['expected'])and r['hud'].startswith(r['expected'])for r in labels),labels
  await q.evaluate("__game.start(__game.STAGES.findIndex(s=>s.id==='city'),false)")
  wanted=await q.evaluate('''()=>{const G=__game,out=[];for(const n of [0,1,3,5,0]){G.S.wanted=n;G.updateHUD(true);const e=document.getElementById('wantBox');out.push({n,hidden:e.hidden,text:e.textContent,label:e.getAttribute('aria-label')})}return out}''')
  for r in wanted:assert r['hidden']==(r['n']==0) and r['text'].count('★')==r['n'],r
  reports.append({'labels':labels,'wanted':wanted});assert not errors,errors;await b.close()
 (O/'checks.json').write_text(json.dumps(reports,ensure_ascii=False,indent=2));print('PASS review polish',json.dumps(reports,ensure_ascii=False),flush=True)
asyncio.run(main())
