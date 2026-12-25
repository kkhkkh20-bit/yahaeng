// ---------------------------------------------------------------- 입력
installCaseBoard();
// Touch-capable PCs still use the keyboard HUD when their primary pointer is a mouse.
const isTouch = matchMedia('(pointer: coarse)').matches;
document.body.classList.toggle('touch', isTouch);
const WASD = { KeyW: 'ArrowUp', KeyA: 'ArrowLeft', KeyS: 'ArrowDown', KeyD: 'ArrowRight' };
const keyCode = e => WASD[e.code] || e.code;
window.addEventListener('keydown', e => {
  if($('newCampaignDialog').open){
    if(e.code==='Tab'){e.preventDefault();const buttons=[...$('newCampaignDialog').querySelectorAll('button')],i=buttons.indexOf(document.activeElement);buttons[(i+(e.shiftKey?-1:1)+buttons.length)%buttons.length].focus();}
    return;
  }
  if($('briefInfo').open)return;
  if(loadoutOpen){handleLoadoutKey(e);return;}
  if(STAGE?.artSlice&&window.__clubView&&!window.__clubView.ready){e.preventDefault();return;}
  const menu = ['intro', 'ledger', 'help'].find(id => !$(id).hidden);
  if (menu) {
    if (e.code === 'Escape' && menu !== 'intro') { e.preventDefault(); $(menu === 'ledger' ? 'btnLedgerBack' : 'btnHelpBack').click(); }
    if (menu === 'intro' && ['ArrowDown', 'ArrowUp'].includes(e.code)) {
      e.preventDefault();
      const buttons = [...document.querySelectorAll('.title-acts button')].filter(b=>!b.hidden&&!b.disabled), i = buttons.indexOf(document.activeElement);
      buttons[i < 0 ? (e.code === 'ArrowDown' ? 0 : buttons.length - 1) : (i + (e.code === 'ArrowDown' ? 1 : -1) + buttons.length) % buttons.length].focus();
    }
    return;
  }
  const overlay = document.querySelector('.screen:not([hidden])');
  if(e.code==='F9'&&!e.repeat&&S&&running&&cpReady()&&(!overlay||['pause','end'].includes(overlay.id))&&!S.keypad){e.preventDefault();loadCheckpoint();return;}
  if (overlay) {
    if(overlay.id==='brief'&&e.code==='Space'){
      e.preventDefault();
      const go=$('btnBrGo');if(!e.repeat&&!go.disabled&&!go.hidden)go.click();
      return;
    }
    if(overlay.id==='skillScreen'&&handleSkillDetailKey(e))return;
    if (e.code === 'Escape') {
      const back = { pause: 'btnResume', brief: STAGE?.episode ? null : 'btnBrBack', end: 'btnMenu', skillScreen:'btnSkillsBack' }[overlay.id];
      if (back) { e.preventDefault(); $(back).click(); }
    }
    return;
  }
  if (!S) return;
  if (S.entrySel && running) { const m = /^Digit([1-9])$/.exec(e.code); if (m) { e.preventDefault(); chooseEntry(+m[1] - 1); } return; }
  if (S.keypad && running) {
    if(e.code==='Tab'){e.preventDefault();const buttons=[...$('keypad').querySelectorAll('button:not(:disabled)')],i=buttons.indexOf(document.activeElement);buttons[i<0?(e.shiftKey?buttons.length-1:0):(i+(e.shiftKey?-1:1)+buttons.length)%buttons.length]?.focus();return;}
    e.preventDefault();const m=/^(?:Digit|Numpad)([0-9])$/.exec(e.code);
    if(m&&!e.repeat)kpPress(m[1]);else if(e.code==='Backspace')kpPress('<');else if(['Enter','NumpadEnter','Space'].includes(e.code)&&!e.repeat){const b=document.activeElement;if(b?.closest('#keypad')&&b.dataset.k)kpPress(b.dataset.k);else kpPress('ok');}else if(e.code==='Escape')kpPress('x');return;
  }
  if (e.code === 'KeyH' && !e.repeat) { const k = document.querySelector('.keys'); if (k) k.classList.toggle('mini'); return; }
  if (envPicker && e.code==='Tab') return;
  if (DLG.modal && running && !paused) {
    e.preventDefault();if(!e.repeat){if(e.code==='KeyN')toggleMute();else if(['KeyQ','KeyE','KeyZ','KeyX','Space','Enter'].includes(e.code))advanceDialog();else if(e.code==='Escape')skipDialog();}return;
  }
  if (e.code === 'AltLeft' || e.code === 'AltRight') e.preventDefault();  // 브라우저 메뉴로 넘어가지 않게
  if (STAGE?.cityLife && running && !S?.player?.car && /^Digit[1-7]$/.test(e.code)) { const have = WPN_ORDER.filter(k => (S.guns?.[k] || 0) > 0), i = +e.code.slice(5) - 1; if (i === 0) selectWeapon(null); else if (have[i - 1]) selectWeapon(have[i - 1]); return; }  // 자유 모드: 숫자로 무기 고르기  // 자유 모드: 무기 바꾸기
  if(e.code==='Digit4'||e.code==='AltLeft'||e.code==='AltRight'){e.preventDefault();return;}
  if(e.code==='Tab')e.preventDefault();
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(keyCode(e)) && running) e.preventDefault();
  if (e.repeat) return;
  if (e.code !== 'Tab') closeHudInspection();
  S.keys[keyCode(e)] = true; combatPress(e.code);
  { const c = e.code, ks = /^Arrow|^Key[ZXCV]$/.test(c) ? 'arrow' : /^Key[WASDEQF]$|^Space$/.test(c) ? 'wasd' : null; if (ks && input.kset !== ks) { input.kset = ks; if (typeof hudCache !== 'undefined') hudCache.kset = null; } }
  if (!running || S.over || S.player?.cuffed) return;
  // 키는 두 벌을 함께 쓴다 — 방향키 손: Z 공격 · X 행동 · C 붙잡기 · V 다트 / WASD 손: Space 공격 · E 행동 · Q 붙잡기 · F 다트 (히트맨 PC: E 상호작용 · Q 제압)
  // 다트·도구: 톡 = 자동 조준, 누르고 있으면 겨누기. 나머지: Tab 겹친 대상 바꾸기 · G 휘파람 · 1 2 3 도구 · R 항상 걷기 · Ctrl 살금
  // 큰 도시: F · Enter = 차 타기/내리기 (GTA처럼). 차 근처가 아니면 F는 원래대로 다트
  if (STAGE.city && (e.code === 'KeyF' || e.code === 'Enter') && (S.player.car || nearVehicle())) { actEnv(); return; }
  if (e.code === 'Space' || e.code === 'KeyZ') actAttack();
  if (e.code === 'KeyE' || e.code === 'KeyX') actEnv();
  if (e.code === 'KeyQ' || e.code === 'KeyC') actGrab();
  if (e.code === 'KeyY') actDress();
  if (e.code === 'KeyF' || e.code === 'KeyV') { if(input.padWhistle&&!S.player.captive)whistle();else startAim('key'); }
  if(e.code==='KeyB')beginAssassinSkill();
  if(e.code==='KeyK')openAssassinMenu();
  if (e.code === 'KeyR') cycleMoveLock();
  if (e.code === 'Digit1') selectTool('kunai');
  if (e.code === 'Digit2') selectTool('stone');
  if (e.code === 'Digit3') selectTool('coin');
  if (e.code === 'ControlLeft' || e.code === 'ControlRight') toggleSneak();
  if (e.code === 'KeyN') toggleMute();
  if (e.code === 'KeyL' && STAGE?.cityLife && running) { cycleWeapon(); return; }
  if (e.code === 'KeyM') { if (STAGE?.cityLife && running) cityMapOpen(); else toggleTactical(); }  // 자유 모드: 큰 지도
  if (e.code === 'KeyG') whistle();
  if (e.code === 'Tab') { if(e.shiftKey)toggleEnvPicker();else cycleEnv(); }  // 겹친 대상 중 다른 것 고르기
  if (e.code === 'KeyI') { e.preventDefault(); toggleLoadout(); }
  if (e.code === 'KeyT') trackNextStory();
  if (e.code === 'Minus' || e.code === 'NumpadSubtract') setZoom(userZoom - 0.1);
  if (e.code === 'Equal' || e.code === 'NumpadAdd') setZoom(userZoom + 0.1);
  if ((e.code === 'Escape' || e.code === 'KeyP') && input.aiming) { if(activeToolPress)finishToolPress(true);else cancelAim(); toast('조준 취소', 1.2); return; }
  if (e.code === 'Escape' || e.code === 'KeyP') togglePause();
});
window.addEventListener('keyup', e => { if (S) { S.keys[keyCode(e)] = false; combatRelease(e.code); } if (e.code === 'AltLeft' || e.code === 'AltRight') e.preventDefault(); if ((e.code === 'KeyF' || e.code === 'KeyV') && input.aiming && input.aiming.src === 'key') releaseAim(); });
// 창이 잠깐 가려지면(스크린샷·알림·다른 앱) 메뉴를 띄우지 않고 조용히 멈췄다가, 돌아오면 저절로 이어 간다 (스크린샷에 게임 화면이 그대로 찍힌다)
function softPause(v) {
  if (!running || !S || S.over) return;
  if (v) { if (paused) return; clearPlayerInput(); paused = true; S.autoPaused = true;  input.joy = null; return; }
  if (S.autoPaused) { S.autoPaused = false; paused = false; }
}
// 화면을 연 입력을 재개 후로 넘기지 않는다. 이미 시작한 동작의 애니메이션은 이어 간다.
function clearPlayerInput() {
  finishToolPress(true);
  closeLoadout();
  for(const id of ['btnAct','btnCarry','btnGrab','btnDress','btnTool','btnSkill']){const b=document.getElementById(id);if(b){b.classList.remove('down');delete b.dataset.pressPointer;}}
  input.pressIds={};input.joy=null;cancelAim();joyId=null;viewPinch=null;for(const id in touchT)delete touchT[id];
  document.getElementById('joy').hidden=true;document.getElementById('joyKnob').style.transform='translate(0,0)';
  if(S){S.keys={};S.koHold=null;S.qBuf=0;S.qKill=false;S.player.lethalHold=null;S.player.attackQueue=null;S.player.approachAttack=null;S.player.recoveryQueue=null;S.player.followupAttack=null;S.player.skillHold=null;S.player.quickStash=null;S.player.techWork=null;}
}
window.addEventListener('blur',()=>{clearPlayerInput();softPause(true);});
window.addEventListener('focus', () => softPause(false));
canvas.addEventListener('contextmenu', e => e.preventDefault());
window.addEventListener('pointerdown',e=>{if(!e.target.closest('#loadout,#loadoutShade,#btnToolNext,#envPicker,#btnCycle,#hud .obj,#btnRadio'))closeHudInspection();});
$('envPicker').addEventListener('keydown',e=>{
  if(['Enter','Space','Escape'].includes(e.code))e.stopPropagation();
  if(['ArrowUp','ArrowDown','Home','End','Tab'].includes(e.code)){e.preventDefault();e.stopPropagation();const a=[...$('envPicker').querySelectorAll('button:not(:disabled)')],i=a.indexOf(document.activeElement),j=e.code==='Home'?0:e.code==='End'?a.length-1:(i+(e.code==='ArrowUp'||e.code==='Tab'&&e.shiftKey?-1:1)+a.length)%a.length;a[j]?.focus();}
  if(e.code==='Escape'){e.preventDefault();closeEnvPicker();(isTouch?$('btnCycle'):canvas).focus({preventScroll:true});}
});
canvas.addEventListener('wheel', e => { if (!running) return; e.preventDefault(); setZoom(userZoom * (e.deltaY > 0 ? 0.92 : 1.08)); }, { passive: false });

const joyEl = $('joy'), joyKnob = $('joyKnob'), JOY_R = 60;
let joyId = null, joyO = null;
// Two fingers operate the tactical camera; ending a pinch never resumes walking.
let viewPinch=null;
const pinchDistance=e=>Math.hypot(e.touches[0].clientX-e.touches[1].clientX,e.touches[0].clientY-e.touches[1].clientY);
canvas.addEventListener('touchstart',e=>{if(!STAGE?.artSlice||!running||paused||S.over||DLG.modal||S.keypad||e.touches.length<2)return;const next={distance:Math.max(1,pinchDistance(e)),zoom:userZoom};clearPlayerInput();viewPinch=next;e.preventDefault();e.stopImmediatePropagation();},{capture:true,passive:false});
canvas.addEventListener('touchmove',e=>{if(!viewPinch)return;if(e.touches.length>=2)setZoom(viewPinch.zoom*pinchDistance(e)/viewPinch.distance);e.preventDefault();e.stopImmediatePropagation();},{capture:true,passive:false});
for(const type of ['touchend','touchcancel'])canvas.addEventListener(type,e=>{if(!viewPinch)return;if(e.touches.length<2)viewPinch=null;joyId=null;input.joy=null;joyEl.hidden=true;for(const t of e.changedTouches)delete touchT[t.identifier];e.preventDefault();e.stopImmediatePropagation();},{capture:true,passive:false});
canvas.addEventListener('touchstart', e => {
  closeEnvPicker();
  for (const t of e.changedTouches) {
    if (joyId === null && t.clientX < W * 0.6 && running && !paused && !S.over && !DLG.modal && !S.keypad) {
      document.body.classList.add('joyused');
      joyId = t.identifier; joyO = { x: t.clientX, y: t.clientY };
      joyEl.style.left = (t.clientX - JOY_R) + 'px'; joyEl.style.top = (t.clientY - JOY_R) + 'px'; joyEl.hidden = false;
      joyKnob.style.transform = 'translate(0,0)'; input.joy = { x: 0, y: 0, mag: 0 }; joyEl.dataset.mode = input.sneakToggle ? 'sneak' : 'walk';
    }
  }
  e.preventDefault();
}, { passive: false });
canvas.addEventListener('touchmove', e => {
  for (const t of e.changedTouches) if (t.identifier === joyId) {
    let dx = t.clientX - joyO.x, dy = t.clientY - joyO.y; const d = Math.hypot(dx, dy);
    const m = Math.min(1, d / JOY_R);
    if (d > JOY_R) { dx = dx / d * JOY_R; dy = dy / d * JOY_R; }
    input.joy = { x: dx / JOY_R, y: dy / JOY_R, mag: m };  // 방향×세기 (이동 쪽에서 한 번만 정규화)
    joyKnob.style.transform = `translate(${dx}px,${dy}px)`;
    joyEl.dataset.mode = input.sneakToggle ? 'sneak' : input.walkLock || m < JOY_RUN ? 'walk' : 'run';
  }
  e.preventDefault();
}, { passive: false });
// 자경대원 주시(Desperados III): 자경대원을 누르면 그 자경대원의 순찰로·시야를 굵게 고정 표시한다. 다시 누르면 해제
function markAt(cx, cy) {
  if (!S || !running || paused || S.over || DLG.modal || S.keypad) return false;
  const r = canvas.getBoundingClientRect(), wx = cam.x + (cx - r.left - W / 2) / SCALE, wy = cam.y + (cy - r.top - H / 2) / SCALE;
  let best = null, bd = 34; for (const g of S.guards) { if (g.state === 'DEAD' || flOf(g) !== flOf(S.player)) continue; const ip=STAGE.artSlice&&!tactical&&window.__clubView?.ready?window.__clubView.actorPick(g):null,d=ip?Math.hypot(ip.x-cx,ip.y-cy):dist(g.x,g.y-14,wx,wy); if (d < bd) { bd = d; best = g; } }
  const camera=(S.cams||[]).filter(c=>c.fl===flOf(S.player)&&!S.player.z&&camOn(c)&&dist(c.x,c.y,wx,wy)<Math.min(28,bd)).sort((a,b)=>dist(a.x,a.y,wx,wy)-dist(b.x,b.y,wx,wy))[0];
  if (camera) {
    S.visionCamera=S.visionCamera===camera?null:camera;S.marked=null;play('click',.25);
    if(S.visionCamera)toast('CCTV 주시 — 시야 표시 · 다시 눌러 해제',1.8);
    return true;
  }
  if(!best)return false;
  S.visionCamera=null;S.marked = S.marked === best ? null : best; play('click', 0.25);
  if (S.marked) toast((best.target ? targetName(best) : best.civ ? '주민' : best.elite ? '정예' : best.dog ? '개' : '자경대원') + ' 주시 — 순찰·시야 표시'+(abilityOn('dart')&&!best.dog&&!best.child?' · 다트 대상 지정':''), 1.8);
  return true;
}
canvas.addEventListener('mousedown', e => { if (e.button === 0 && !isTouch) markAt(e.clientX, e.clientY); });
const touchT = {};
canvas.addEventListener('touchstart', e => { for (const t of e.changedTouches) touchT[t.identifier] = { x: t.clientX, y: t.clientY, t: performance.now() }; }, { passive: true });
const endJoy = e => {
  for (const t of e.changedTouches) {
    const o = touchT[t.identifier]; delete touchT[t.identifier];
    if (e.type === 'touchend' && o && Math.hypot(t.clientX - o.x, t.clientY - o.y) < 10 && performance.now() - o.t < 320) markAt(t.clientX, t.clientY);
    if (t.identifier === joyId) { joyId = null; input.joy = null; joyEl.hidden = true; }
  }
};
canvas.addEventListener('touchend', endJoy); canvas.addEventListener('touchcancel', endJoy);

function bindBtn(id, fn) {
  const b = $(id);
  b.addEventListener('pointerdown', e => { e.preventDefault(); if(e.button!==0||b.dataset.pressPointer!==undefined)return; b.dataset.pressPointer=String(e.pointerId); initAudio(); b.classList.add('down'); combatPress(id); fn(); });  // 한 버튼은 누르기 시작한 포인터만 소유한다. 이동 조이스틱의 다른 손가락은 허용한다.
  const up = e => { if(b.dataset.pressPointer!==String(e.pointerId))return; delete b.dataset.pressPointer; b.classList.remove('down'); combatRelease(id,e.type!=='pointerup'); };
  b.addEventListener('pointerup', up); b.addEventListener('pointerleave', up); b.addEventListener('pointercancel', up);
}
bindBtn('btnAct', actAttack);
bindBtn('btnCarry', actEnv);
bindBtn('btnGrab', actGrab);
bindBtn('btnDress', actDress);
$('btnDress').addEventListener('keydown',e=>{if(['Enter','Space'].includes(e.code)){e.preventDefault();e.stopPropagation();if(!e.repeat)actDress();}});
bindBtn('btnSkill',beginAssassinSkill);
$('btnSkillsIntro').addEventListener('click',openAssassinMenu);
$('btnSkillsLedger').addEventListener('click',openAssassinMenu);
$('btnSkillsPause').addEventListener('click',openAssassinMenu);
$('btnSkillsBack').addEventListener('click',closeAssassinMenu);
$('btnSkillReset').addEventListener('click',resetTreeSkills);
// A pointer owns one tool use. Quick slots borrow the tool without changing the loadout.
let activeToolPress=null;
function finishToolPress(cancel=false){
  const p=activeToolPress;if(!p)return;activeToolPress=null;
  p.button.classList.remove('down','cancel');
  try{if(p.button.hasPointerCapture(p.id))p.button.releasePointerCapture(p.id);}catch(e){}
  if(p.state===S){
    if(cancel||p.cancel||!input.aiming||input.aiming.src!==p.source)cancelAim();else releaseAim();
    if(p.quick){input.tool=p.previousTool;input.padWhistle=p.previousWhistle;}
    syncTools();
  }
}
function bindToolPointer(b,quick=false){
  b.addEventListener('pointerdown',e=>{
    e.preventDefault();e.stopPropagation();if(e.button!==0||activeToolPress||input.aiming)return;
    closeHudInspection();initAudio();
    if(!quick&&padToolWhistle()){whistle();b.classList.add('down');setTimeout(()=>b.classList.remove('down'),140);return;}
    const tool=quick?b.dataset.quickTool:input.tool;
    if(quick&&!quickItemReady(tool))return;
    const previousTool=input.tool,previousWhistle=input.padWhistle;
    if(quick){input.tool=tool;input.padWhistle=false;}
    const source=quick?'quick:'+tool:'btn';startAim(source);
    if(!input.aiming||input.aiming.src!==source){if(quick){input.tool=previousTool;input.padWhistle=previousWhistle;}return;}
    activeToolPress={button:b,id:e.pointerId,state:S,source,quick,previousTool,previousWhistle,x:e.clientX,y:e.clientY,dragged:false,cancel:false};
    b.classList.add('down');try{b.setPointerCapture(e.pointerId);}catch(er){}syncTools();
  });
  b.addEventListener('pointermove',e=>{
    const p=activeToolPress;if(!p||p.button!==b||p.id!==e.pointerId||!input.aiming)return;
    const dx=e.clientX-p.x,dy=e.clientY-p.y,d=Math.hypot(dx,dy);
    if(d>16)p.dragged=true;
    p.cancel=p.dragged&&d<12;b.classList.toggle('cancel',p.cancel);
    if(p.dragged){input.aiming.dragAngle=Math.atan2(dy,dx);input.aiming.dragCharge=clamp((d-16)/110,0,1);S.player.a=input.aiming.dragAngle;}
    input.aiming.off=p.cancel;
  });
  b.addEventListener('pointerup',e=>{if(activeToolPress?.button===b&&activeToolPress.id===e.pointerId)finishToolPress();b.classList.remove('cancel');});
  for(const event of ['pointercancel','lostpointercapture'])b.addEventListener(event,e=>{if(activeToolPress?.button===b&&activeToolPress.id===e.pointerId)finishToolPress(true);b.classList.remove('cancel');});
  // Native keyboard activation is useful for accessibility; pointer clicks already used on release.
  if(quick)b.addEventListener('click',e=>{if(e.detail!==0||activeToolPress||input.aiming||!quickItemReady(b.dataset.quickTool))return;const tool=input.tool,whistle=input.padWhistle;input.tool=b.dataset.quickTool;input.padWhistle=false;startAim('quick-key');releaseAim();input.tool=tool;input.padWhistle=whistle;syncTools();});
}
bindToolPointer($('btnTool'));
document.querySelectorAll('[data-quick-tool]').forEach(b=>bindToolPointer(b,true));
document.querySelectorAll('#tools .tool').forEach(b => b.addEventListener('click', e => { e.preventDefault(); selectTool(b.dataset.t);closeLoadout(true); }));
// 도구 순환 보조 함수. 실제 HUD는 장비 패널에서 명시적으로 고른다.
function cyclePadTool() {
  const L = [...availableTools(), 'whistle'], cur = input.padWhistle ? 'whistle' : input.tool; let i = L.indexOf(cur);
  for (let k = 1; k <= L.length; k++) { const t = L[(i + k) % L.length]; if (t === 'whistle') { input.padWhistle = true; syncTools(); play('click', 0.2); return; } if (toolCount(t) > 0) { selectTool(t); return; } }
}
function syncSneakBtn() {
  const el = document.getElementById('modeLbl'); if (el) el.classList.toggle('lock', !!(input.sneakToggle || input.walkLock));
  const constrained=!!(STAGE?.artSlice&&S&&(S.player.under||S.player.vent)),s = document.getElementById('btnSneak'), m = constrained?'walk':moveMode(); if (s) { s.disabled=constrained;s.dataset.m = m; const l = document.getElementById('moveLbl'); if (l) l.textContent = constrained&&S.player.vent?'낮게 이동':{ walk: '걷기', run: '달리기' }[m]; s.setAttribute('aria-label', '이동 속도: ' + l.textContent); }
  const c = document.getElementById('btnCrouch'); if (c) { c.classList.toggle('on', !!input.sneakToggle); c.innerHTML = hudArt('crouch')+'<b>웅크림</b>'; c.setAttribute('aria-pressed', input.sneakToggle ? 'true' : 'false'); }
  const je = document.getElementById('joy'); if (je) je.dataset.mode = input.sneakToggle ? 'sneak' : 'walk';
}
// 웅크리기(살금): 이동 빠르기와 따로 켜고 끈다. 켜 두면 판이 바뀌어도 유지 (Ctrl 키 또는 [웅크리기] 버튼)
function toggleSneak() {
  input.sneakToggle = !input.sneakToggle;
  try { localStorage.setItem('yh_sneak', input.sneakToggle ? '1' : '0'); } catch (e) {}
  syncSneakBtn(); toast(input.sneakToggle ? '웅크림 · 발소리와 노출 감소 · 다시 누르면 일어선다' : '일어섬', 1.6);
}
// 항상 걷기: 켜 두면 Shift·조이스틱 끝까지도 뛰지 않는다 (R 키)
function toggleWalkLock() {
  input.walkLock = !input.walkLock;
  try { localStorage.setItem('yh_walkLock2', input.walkLock ? '1' : '0'); } catch (e) {}
  syncSneakBtn(); toast(input.walkLock ? '항상 걷기 — 뛰지 않는다' : '항상 걷기 해제 — 다시 뛸 수 있다', 1.4);
}
function cycleMoveLock() { toggleWalkLock(); }
// [이동] 버튼: 걷기 ↔ 달리기 (조이스틱을 끝까지 밀었을 때의 빠르기). 웅크림은 [웅크리기] 버튼이 따로 맡는다 — 이동을 바꾸면 일어선다
const moveMode = () => input.walkLock ? 'walk' : 'run';
function cycleMoveMode() {
  const nx = moveMode() === 'walk' ? 'run' : 'walk';
  input.walkLock = nx === 'walk'; input.sneakToggle = false;
  try { localStorage.setItem('yh_sneak', '0'); localStorage.setItem('yh_walkLock2', input.walkLock ? '1' : '0'); } catch (e) {}
  syncSneakBtn(); toast({ walk: '걷기 — 끝까지 밀어도 뛰지 않는다', run: '달리기 — 끝까지 밀면 뛴다 (소리가 크다)' }[nx], 1.4);
}
{ const o=document.querySelector('#hud .obj');if(o){
  o.setAttribute('role','button');o.tabIndex=0;o.setAttribute('aria-expanded','false');o.setAttribute('aria-label','목표·무전 펼치기');
  const toggle=()=>setObjectiveOpen(!o.classList.contains('open'));
  o.addEventListener('click',e=>{e.stopPropagation();toggle();});
  o.addEventListener('keydown',e=>{if(['Enter','Space'].includes(e.code)){e.preventDefault();e.stopPropagation();if(!e.repeat)toggle();}});
} }  // 휴대폰: 목표 펼치기
{ const b = document.getElementById('btnWalk'); if (b) b.addEventListener('click', e => { e.stopPropagation(); if (running) toggleWalkLock(); b.blur(); }); }
{ const kp = document.getElementById('keypad'); if (kp) kp.addEventListener('pointerdown', e => { const b = e.target.closest('[data-k]'); if (!b) return; e.preventDefault(); e.stopPropagation(); initAudio(); kpPress(b.dataset.k); b.classList.add('down'); setTimeout(() => b.classList.remove('down'), 120); }); }
{ const b = document.getElementById('btnCycle'); if (b) b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); toggleEnvPicker(); }); }
initLoadout();
{ const b = document.getElementById('btnSneak'); if (b) b.addEventListener('click', e => { e.stopPropagation(); if (running) cycleMoveMode(); b.blur(); }); }
{ const b = document.getElementById('btnToolNext'); if (b) b.addEventListener('click', e => { e.stopPropagation();toggleLoadout(); }); }
{ const b = document.getElementById('btnCrouch'); if (b) b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); if (running) toggleSneak(); b.classList.add('down'); setTimeout(() => b.classList.remove('down'), 140); }); }
{ const ml = document.getElementById('modeLbl'); if (ml) { ml.style.pointerEvents = 'auto'; ml.style.cursor = 'pointer'; ml.title = '누르면 웅크리기 전환 (Ctrl)'; ml.addEventListener('click', () => { if (running) toggleSneak(); }); } }
// 설정: 소리 크기 · 밝기 · 전체 화면 (값은 이 브라우저에 기억)
const lsGet = (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : v; } catch (e) { return d; } };
const lsSet = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
let VOL = +lsGet('yahaeng.vol', 90) / 100, BRI = +lsGet('yahaeng.bri', 100) / 100;
function applyVol() { if (master) master.gain.setTargetAtTime(muted?0:VOL,AC.currentTime,.04); }
function syncSettingValues(){$('volLabel').textContent=muted?'음소거':'음량';$('btnMute').setAttribute('aria-pressed',String(muted));for(const [id,out]of [['volR','volValue'],['musicR','musicValue'],['briR','briValue']]){const el=$(id),v=el.value+'%';$(out).value=v;el.setAttribute('aria-valuetext',id==='volR'&&muted?'음소거 · '+v:v);el.style.setProperty('--setting-fill',((+el.value-+el.min)/(+el.max-+el.min)*100)+'%');}}
function applyBri() { canvas.style.filter = BRI === 1 ? '' : `brightness(${BRI})`; }
musicVolume=clamp(+lsGet('yahaeng.music',70)/100,0,1);$('musicR').value=Math.round(musicVolume*100);
$('musicR').addEventListener('input',e=>{musicVolume=+e.target.value/100;lsSet('yahaeng.music',e.target.value);updateMusicMix();syncSettingValues();});
$('volR').value = Math.round(VOL * 100); $('briR').value = Math.round(BRI * 100); applyBri(); syncSettingValues();
$('volR').addEventListener('input', e => { VOL = +e.target.value / 100;if(VOL>0&&muted)toggleMute(); lsSet('yahaeng.vol', e.target.value); applyVol(); syncSettingValues(); });
$('briR').addEventListener('input', e => { BRI = +e.target.value / 100; lsSet('yahaeng.bri', e.target.value); applyBri(); syncSettingValues(); });
$('btnFull').hidden=!document.fullscreenEnabled;
$('btnFull').addEventListener('click',async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen({navigationUI:'hide'});}catch(e){}});
document.addEventListener('fullscreenchange', () => { $('btnFull').textContent = document.fullscreenElement ? '전체 화면 끄기' : '전체 화면'; });
// The title continues the single campaign; there is no episode picker.
function quickTarget(){return recommendedStage();}
function setQuickLabel(label,detail='',b=$('btnQuick')){
 const copy=document.createElement('span'),name=document.createElement('b');copy.className='title-start-copy';name.textContent=label;copy.append(name);
 if(detail){const note=document.createElement('small');note.textContent=detail;copy.append(note);}
 b.replaceChildren(copy);b.insertAdjacentHTML('beforeend',uiSigil('arrow'));b.setAttribute('aria-label',[label,detail].filter(Boolean).join(' · '));
}
function syncQuick(){
  $('btnFree').hidden=!!(window.__AGENT_CITY_STUDY__||window.__CLUB_STUDY__||!window.__CITY_XL__);setQuickLabel('자유 모드','을지로 · 청계천 · 차·조직·경찰',$('btnFree'));$('btnFree').title='본편 진행과 따로 노는 열린 도시';
  if(window.__AGENT_CITY_STUDY__){$('btnQuick').disabled=false;setQuickLabel('도시 테스트','여성 요원 · 야간 인계');$('btnQuick').title='야간 인계 · 본편 진행과 별도로 저장';$('btnNewCampaign').hidden=true;return;}
  $('btnNewCampaign').hidden=!hasCampaignSave();
  const st=STAGES[quickTarget()];if(!$('btnQuick'))return;
  $('btnQuick').disabled=!st;if(!st){setQuickLabel('스토리 모드','이야기 완료');return;}
  const done=LEARNING_ROUTE.every(id=>{const i=learningStageIndex(id);return i<0||learningComplete(STAGES[i]);});
  setQuickLabel('스토리 모드',(st.firstSteps&&!campaignHasProgress()?'처음 시작':done&&!st.storyEpisode&&!st.tutorial?'다시 플레이':'이어서 하기')+' · '+st.name);
  $('btnQuick').title=st.mission||st.name;
}
document.querySelectorAll('.ledger-tabs button').forEach(button => button.addEventListener('click', () => {
  $('stageList').dataset.filter = button.dataset.filter;
  document.querySelectorAll('.ledger-tabs button').forEach(b => b.setAttribute('aria-pressed', String(b === button)));
  renderStageList();
}));
$('btnLedger').addEventListener('click', () => { syncQuick();showMenu('intro'); });
$('btnHelp').addEventListener('click', () => { showMenu('help'); $('help').querySelectorAll('details').forEach(d=>d.open=false); $('btnHelpBack').focus({ preventScroll: true }); });
$('btnLedgerBack').addEventListener('click', () => { syncQuick(); showMenu('intro'); $('btnQuick').focus({ preventScroll: true }); });
$('btnHelpBack').addEventListener('click', () => { const h = $('help'); if (h.classList.contains('over')) { h.hidden = true; h.classList.remove('over'); $('btnSet2').focus({ preventScroll: true }); } else { showMenu('intro'); $('btnHelp').focus({ preventScroll: true }); } });
$('btnSet2').addEventListener('click', () => { const h = $('help'); h.classList.add('over'); h.hidden = false; h.scrollTop = 0;h.querySelectorAll('details').forEach(d=>d.open=false); });
{ const bg = window.__TITLE_BG; if (bg) document.documentElement.style.setProperty('--title-bg', `url(${bg})`); }  // 첫 화면·브리핑·일시정지 공용 배경
$('btnPortrait').addEventListener('click', () => document.body.classList.add('portraitOk'));
$('btnQuick').addEventListener('click', () => { initAudio(); if(window.__AGENT_CITY_STUDY__)start(STAGES.findIndex(s=>s.agentStudy));else beginCampaign(); });
// 자유 모드: 큰 도시는 처음 누를 때 만든다(판 목록·본편 저장과 분리)
function freeModeIndex(){let i=STAGES.findIndex(s=>s.freeMode);if(i<0&&window.__CITY_XL__){STAGES.push(window.__CITY_XL__());i=STAGES.length-1;}return i;}
$('btnFree').addEventListener('click', () => { initAudio(); const i=freeModeIndex(); if(i>=0)start(i,true); });
// Only campaign data is reset. Display, sound and control preferences are retained.
const CAMPAIGN_SAVE_KEYS=['yahaeng.ch','yahaeng.best','yahaeng.cityDone',SKILL_STORE,FIELD_LEARNING_STORE,'yahaeng.assassinSkill',CP_KEY,'yahaeng.mod',CASE_STORE,'yahaeng.feedbackSeen'];
function hasCampaignSave(){
  if(loadCaseFile().sources.length)return true;
  if(campaignHasProgress()||Object.keys(loadBest()).length||Object.keys(cityDone()||{}).length)return true;
  const skills=loadSkillTree();if(skills.learned.length||skills.legacyPoints||loadFieldLearning().active||Object.keys(loadFieldLearning().used).length||CP)return true;
  try{return !!localStorage.getItem(CP_KEY);}catch(e){return false;}
}
function restartCampaign(){
  if(!$('newCampaignDialog').open||running||$('intro').hidden)return false;
  const previous=[];
  try{
    // Read everything before mutating; restore removed records if storage rejects a write.
    for(const key of CAMPAIGN_SAVE_KEYS)previous.push([key,localStorage.getItem(key)]);
    for(const key of CAMPAIGN_SAVE_KEYS)localStorage.removeItem(key);
  }catch(e){
    for(const[key,value]of previous)try{if(value!==null)localStorage.setItem(key,value);}catch(ignored){}
    $('newCampaignError').textContent='저장 기록을 초기화하지 못했습니다. 브라우저의 저장 공간 설정을 확인하고 다시 시도하세요.';
    $('newCampaignError').hidden=false;return false;
  }
  CP=null;volatileSkillTree=null;volatileFieldLearning=null;volatileCaseFile=null;MOD='';
  $('newCampaignDialog').close('start');syncQuick();initAudio();beginCampaign();return true;
}
$('btnNewCampaign').addEventListener('click',()=>{if(running||$('intro').hidden)return;$('newCampaignError').hidden=true;$('newCampaignDialog').showModal();});
$('btnNewCampaignCancel').addEventListener('click',()=>$('newCampaignDialog').close('cancel'));
$('btnNewCampaignConfirm').addEventListener('click',restartCampaign);
$('newCampaignDialog').addEventListener('close',()=>{if(!running&&!$('intro').hidden)$('btnNewCampaign').focus({preventScroll:true});});
function toggleMute() { muted = !muted; applyVol(); $('btnMute').textContent = muted ? '소리 켜기' : '소리 끄기';syncSettingValues(); }
function setPause(v) { if (!running || !$('brief').hidden || !$('end').hidden) return; if(v){clearPlayerInput();closeEnvPicker();} paused = v; $('pause').hidden = !paused; if (!paused) { const h = $('help'); if (h.classList.contains('over')) { h.hidden = true; h.classList.remove('over'); } }
  if (paused && S) { closeEnvPicker();const r=loadSkillTree(),points=skillBudget()-skillSpent(r);$('btnSkillsPause').textContent='기술 정보 보기'; $('pzSub').textContent = (episodeNumber()?episodeLabel():STAGE.sub||'') + (STAGE.tutorial ? '' : ' · ' + STAGE.name);const retry=$('btnCheckpointPause');retry.hidden=!cpReady();if(!retry.hidden)retry.textContent='체크포인트부터 · '+mmss(CP.S.t)+(isTouch?'':' · F9');renderMissionGoals(); $('btnResume').focus({preventScroll:true}); } }
function togglePause() { setPause(!paused); }
$('btnMute').addEventListener('click', toggleMute);
{ let drag = null; const cv = document.getElementById('game');  // 세로 전술 지도 끌어 옮기기
  cv.addEventListener('pointerdown', e => { if (tactical && S && S.tacCam) drag = { x: e.clientX, y: e.clientY }; });
  window.addEventListener('pointermove', e => { if (!drag || !tactical || !S || !S.tacCam) return; S.tacCam.x -= (e.clientX - drag.x) / SCALE; S.tacCam.y -= (e.clientY - drag.y) / SCALE; drag = { x: e.clientX, y: e.clientY }; });
  window.addEventListener('pointerup', () => { drag = null; }); }
try { if (localStorage.getItem('yahaeng.joyseen')) document.body.classList.add('joyseen'); } catch (e) {}
$('btnFps').addEventListener('click', () => setFpsCap(FPS_CAP === 30 ? 60 : 30)); setFpsCap(FPS_CAP);initHapticPreference();initGuidePreference();
$('btnPause').addEventListener('click', togglePause);
for(const id of ['btnPause','btnCrouch','btnSneak','btnToolNext','btnCycle'])$(id).addEventListener('keydown',e=>{if(['Enter','Space'].includes(e.code))e.stopPropagation();});
$('btnMap').addEventListener('click', toggleTactical);
{ const mi = $('mini'); if (mi) {
  $('btnMap').style.display = 'none'; mi.addEventListener('click', () => { if (STAGE?.cityLife && running) cityMapOpen(); else toggleTactical(); });
  mi.addEventListener('keydown', e => {
    if (e.code !== 'Enter' && e.code !== 'Space') return;
    e.preventDefault(); e.stopPropagation();
    if (!e.repeat && STAGE?.cityLife && running) { cityMapOpen(); return; }
    if (!e.repeat) { toggleTactical(); if (!$('tacBanner').hidden) $('tacBanner').focus({ preventScroll: true }); }
  });
} }  // 도시: 지도 버튼 대신 미니맵을 누른다
$('btnZoomOut').addEventListener('click', () => setZoom(userZoom - 0.12));
$('btnZoomIn').addEventListener('click', () => setZoom(userZoom + 0.12));
$('btnRoutes').addEventListener('click', () => { showRoutes = !showRoutes; $('btnRoutes').classList.toggle('on', showRoutes);$('btnRoutes').setAttribute('aria-pressed',String(showRoutes)); try { localStorage.setItem('yahaeng.routes2', showRoutes ? '1' : '0'); } catch (e) {} });
$('btnRoutes').classList.toggle('on', showRoutes);$('btnRoutes').setAttribute('aria-pressed',String(showRoutes));
{ const bo = $('btnOpps'), lab = () => { bo.textContent = '단서: ' + ['끔', '최소', '전체'][oppMode]; bo.classList.toggle('on', oppMode > 0); };
  if (bo) { lab(); bo.addEventListener('click', () => { oppMode = (oppMode + 2) % 3; showOpps = oppMode > 0; lab(); hudCache.objH = null; try { localStorage.setItem('yahaeng.opps', ['0', '1m', '2'][oppMode]); } catch (e) {} }); } }
$('tacBanner').addEventListener('click', e => { toggleTactical(); if (!e.detail) $('mini').focus({ preventScroll: true }); });
$('btnResume').addEventListener('click', () => setPause(false));
$('btnCheckpointPause').addEventListener('click',()=>{if(cpReady())loadCheckpoint();});
$('btnRestart2').addEventListener('click', () => { setPause(false); start(STAGE_I, true); });
$('btnMenu2').addEventListener('click', () => { setPause(false); toMenu(); });
$('btnFreeStats').addEventListener('click', () => { setPause(false); if (STAGE.cityLife) freeStatsPanel(); });
$('btnMenu').addEventListener('click', toMenu);
$('btnRetry').addEventListener('click', retryContract);
$('btnCity').addEventListener('click', () => { const ci = STAGES.findIndex(s => s.city); if (ci >= 0) start(ci, true); });  // 다시 하기는 브리핑 없이 바로
$('btnCP').addEventListener('click', () => loadCheckpoint());
// 다음 의뢰: 배열의 바로 다음이 아니라 '다음으로 할 수 있는 의뢰' (데모에서 잠긴 의뢰는 건너뛴다)
function nextPlayable() { for (let i = STAGE_I + 1; i < STAGES.length; i++) if (mainContract(STAGES[i]) && demoOk(STAGES[i])) return i; return -1; }
$('btnNext').addEventListener('click',()=>{if(S?.over)continueResultTraining();});
document.addEventListener('visibilitychange', () => { if (document.hidden) softPause(true); else softPause(false);updateMusicMix(); });

document.querySelectorAll('#modSel button').forEach(b => b.addEventListener('click', () => { MOD = b.dataset.m; try { localStorage.setItem('yahaeng.mod', MOD); } catch (e) {} renderStageList(); }));
function start(i, noBrief) {
  seedRandom(gameSeed());  // 무작위 고정 (00_core)
  if($('briefInfo').open)$('briefInfo').close();
  clearResultTransition();
  resetCaseBoard();
  if(assassinMenu){assassinMenu=null;$('skillScreen').hidden=true;$('end').inert=false;}
  closeKeypad();clearPlayerInput();closeEnvPicker();
  initAudio(); play('knife', 0.5); setTimeout(() => setMusic('n_calm'), 300);
  tactical = false; $('tacBanner').hidden = true; $('btnMap').classList.remove('on');
  input.sneakToggle=false;try{localStorage.setItem('yh_sneak','0');}catch(e){}syncSneakBtn(); input.scan = false; input.aiming = null; input.tool = 'kunai'; input.padWhistle = false;  // 새 의뢰는 서서 시작한다. 항상 걷기 설정은 유지한다.
  running = true; paused = false;
  newGame(i); document.body.classList.toggle('no-prompts', !!STAGE.noPrompts); document.body.classList.toggle('free-city', !!STAGE.cityLife); { const m = $('btnMenu2'); if (m) m.textContent = STAGE.freeMode ? '처음 화면' : '의뢰 선택'; } if(STAGE.firstSteps||introductoryContract(STAGE)){input.sneakToggle=false;input.walkLock=false;input.padWhistle=!!(STAGE.firstSteps||STAGE.openingContract)&&!availableTools().some(t=>toolCount(t)>0);syncSneakBtn();} resetDialog(); resetHelpTip(); const objectiveBox=document.querySelector('#hud .obj');objectiveBox.classList.remove('open');objectiveBox.setAttribute('aria-expanded','false');objectiveBox.setAttribute('aria-label','목표·무전 펼치기'); miniBase = null; renderToasts();
  if (!(S.player.kunai > 0)) input.tool = S.player.stones > 0 ? 'stone' : 'coin';  // 기본 도구는 다트 (없는 판이면 빈 캔)
  statsBegin('new');  // 플레이 기록: 판 시작
  if (PR&&!STAGE.artSlice) { const ks = [playerKey(S.player), ...new Set(S.guards.filter(g => !g.dog).map(charOf))]; prKeep(ks); prWarm(STAGE.cityLife ? [ks[0], ...new Set(S.guards.filter(g => !g.dog && Math.hypot(g.x - S.player.x, g.y - S.player.y) < 1400).map(charOf))] : ks, true); }  // 자유 모드: 옷이 사람마다 달라 다 칠하면 수백 MB — 시작 자리 둘레만 미리 칠한다  // 이 판 사람들 옷 색부터 미리 칠하고, 다른 판 옷은 버린다
  const keysEl = document.querySelector('.keys'); if (keysEl) keysEl.classList.add('mini');
  const hc = document.getElementById('hintCard'); if (hc) hc.classList.add('off');
  showMenu(null); $('end').hidden = true; $('pause').hidden = true; $('hud').hidden = false;
  (noBrief ? f => f() : showBrief)(() => say(DIALOGUE[STAGE.id], true, () => { if (ENTRY_PICK && STAGE.entries && STAGE.entries.filter(e => (e.need || 0) <= starsOf(STAGE)).length > 1) beginEntry(); else { play('bell', 0.6); startAmb();  } }));
}
const ENTRY_PICK = false;  // 진입로 선택 창은 쓰지 않는다 — 길은 플레이어가 스스로 찾는다
// 시작 전 정찰: 전술 지도에서 진입로를 고른다 (골목 · 옥상 · 전깃줄)
function beginEntry() {
  S.entrySel = true; tactical = true;
  let box = $('entryBox');
  if (!box) {
    box = document.createElement('div'); box.id = 'entryBox';
    box.style.cssText = 'position:fixed;left:50%;bottom:18px;transform:translateX(-50%);z-index:60;background:rgba(10,12,20,.92);border:1px solid #3a4250;padding:12px 14px;max-width:min(680px,94vw);font-family:var(--f-body);font-weight:400;color:#e8e3d6;box-shadow:0 6px 24px rgba(0,0,0,.5)';
    document.body.appendChild(box);
  }
  box.innerHTML = '<div style="font-size:13px;letter-spacing:.12em;color:#f2c46b;margin-bottom:8px">정찰 — 진입로를 고른다' + (isTouch ? '' : ' (숫자 키)') + '</div>' +
    STAGE.entries.map((e, i) => (e.need || 0) > starsOf(STAGE) ? `<div style="margin:4px 0;padding:8px 10px;border:1px dashed #3a4250;color:#7a8294">${i + 1}. 잠김 — 별 ${e.need}개 필요</div>` : `<button type="button" data-i="${i}" style="display:block;width:100%;text-align:left;margin:4px 0;padding:8px 10px;background:#161b26;border:1px solid #3a4250;color:#e8e3d6;font:inherit;cursor:pointer"><b style="color:#f2c46b">${i + 1}. ${e.name}</b> <span style="font-size:12px;color:#b8b2a4">— ${e.desc}</span></button>`).join('');
  box.querySelectorAll('button').forEach(b => b.addEventListener('click', () => chooseEntry(+b.dataset.i)));
  box.hidden = false;
  toast('전술 지도: 자경대원 순찰로와 목표를 보고 들어갈 길을 고른다', 4);
}
function chooseEntry(i) {
  const e = STAGE.entries[i]; if (!e || !S.entrySel || (e.need || 0) > starsOf(STAGE)) return;
  const P = S.player; P.wire = null; P.z = 0; P.fl = 0; setLayer(0); P.jump = null;
  if (e.pole) { const o = S.poles.find(o => o.tx === e.pole[0] && o.ty === e.pole[1]); const w = o.wires.find(w => !e.toward || (w.a.pole === o ? w.b : w.a).tx === e.toward) || o.wires[0]; P.wire = { w, s: w.a.pole === o ? 0 : 1 }; P.z = o.z; P.x = o.x; P.y = o.y; }
  else { P.x = tc(e.at[0]); P.y = tc(e.at[1]); P.z = e.z || 0; }
  if (e.outfit) { P.outfit = e.outfit; P.disguise = PR_PAL[e.outfit] ? e.outfit : P.disguise; P.disguiseBlown = false; }  // 숙련 해금: 변장한 채 시작
  S.entrySel = false; tactical = false; $('entryBox').hidden = true; $('tacBanner').hidden = true; $('btnMap').classList.remove('on'); S.toasts.length = 0; P.vx = 0; P.vy = 0;
  cam.x = P.x; cam.y = P.y; play('bell', 0.6); startAmb(); toast('진입: ' + e.name, 2.2);
}
function entryPos(e) { if (e.pole) { const o = S.poles.find(o => o.tx === e.pole[0] && o.ty === e.pole[1]); return { x: o.x, y: o.y - o.top }; } return { x: tc(e.at[0]), y: tc(e.at[1]) }; }
function toMenu() {
  if($('briefInfo').open)$('briefInfo').close();
  if(window.__EPISODE_ONE__){start(STAGES.findIndex(s=>s.episode));return;}
  closeKeypad();clearPlayerInput();closeEnvPicker();
  if (club && AC) club.g.gain.setTargetAtTime(0, AC.currentTime, 0.2);
  setMusic('n_calm');
  running = false; paused = false;  resetDialog(); if ($('entryBox')) $('entryBox').hidden = true;
  $('end').hidden = true; $('pause').hidden = true; $('hud').hidden = true; syncQuick();showMenu('intro');
  renderStageList();
  newGame(STAGE_I);
  cityTeardown();  // 자유 모드가 남긴 창·알림·소리·화면 표시 정리 (newGame 뒤에)
}

atlas.onload = async () => {
  // Load the shared face before text measurements; failure keeps the common fallback.
  if(document.fonts)try{await document.fonts.load('400 14px "Yahaeng UI"');}catch(e){}
  // Optional furniture images load independently; they must not hold up the menu.
  resize();
  renderStageList();
  newGame(0);
  requestAnimationFrame(frame);
  installGameApi();
  window.__boot?.ready();
};
atlas.onerror=()=>window.__boot?.fail('필수 이미지 다운로드 실패');
atlas.src = A.atlas;
// 시작 화면에서 쉬는 동안 주인공 시트를 미리 칠해 둔다 (첫 판 시작 때 끊김 줄이기)
if (PR&&!window.__CLUB_STUDY__) setTimeout(() => prWarm([window.__AGENT_CITY_STUDY__?'agent@heroAgent':'ninja']), 1500);  // 옷 색은 판마다 필요한 것만 (전부 칠해 두면 수백 MB)

$('btnRadio').addEventListener('click',e=>{e.stopPropagation();replayEpisodeRadio();});

$('btnBriefInfo').onclick=()=>$('briefInfo').showModal();
$('btnBriefInfoClose').onclick=()=>$('briefInfo').close();
$('briefInfo').addEventListener('keydown',e=>{if(e.code==='Tab'){e.preventDefault();$('btnBriefInfoClose').focus();}});
$('briefInfo').addEventListener('close',()=>{if(!$('brief').hidden)$('btnBriefInfo').focus({preventScroll:true});});
