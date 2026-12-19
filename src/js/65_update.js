const ESCAPE_T = 20;  // 발각 뒤 시야를 끊고 이만큼(초) 버티면 수색으로 내려간다
// ---------------------------------------------------------------- 갱신
function update(dt, present=true) {
  syncCaseProgress();
  if(STAGE.artSlice&&window.__clubView&&!window.__clubView.ready)return;
  updateTraps(dt);
  S.t += dt;
  updateSkillDevices();
  updateNpcDoors(dt);
  updatePlayer(dt); updateBeginnerEntry(); updateFieldLearning(dt); updateActionFlow(); updateOpeningContract();updateCompoundProgress();
  { const P = S.player; S.trail = S.trail || []; S.trailT = (S.trailT || 0) - dt;  // 임무 경로 기록
    if (S.trailT <= 0) { S.trailT = 0.35; const l = S.trail[S.trail.length - 1]; if (!l || dist(l.x, l.y, P.x, P.y) > 20) S.trail.push({ x: P.x, y: P.y, z: P.z || 0, fl: flOf(P) }); } }
  if (S.qRun && S.qRun.length && (S.qRunT -= dt) <= 0) { runQueued(S.qRun.shift()); S.qRunT = 0.1; syncTools(); }
  if (S.whistleT > 0) S.whistleT -= dt;
  if (S.pull) updatePull(dt);
  updateLedgePull(dt);
  updateKoHold(); statsTick(); if (STAGE.zones || STAGE.stories) updateStories(dt);
  if (S.qBuf > 0) { S.qBuf -= dt; const qa = primaryAction(); if (!S.qKill && qa.k !== 'none'&&!isAtk(qa)) { S.qBuf = 0; actPrimary(); } } // Generic object taps cannot turn into an attack on a new person.
  updateChats(dt);
  updateSecurityResponse(dt);
  S.lodTick = (S.lodTick || 0) + 1;
  for (const g of S.guards) {
    let gdt = dt;
    if (STAGE.cityLife && g.off) continue;  // 사라진(퇴장·연행) 사람은 갱신하지 않는다
    if (STAGE.city) { gdt = cityLodStep(g, dt, cityLodGuardCalm(g)); if (!gdt) continue; }  // 도시: 멀고 평온한 사람은 덜 자주
    setLayer(flOf(g)); updateGuard(g, gdt); setLayer(flOf(S.player)); if (S.over) return;
  }
  if(STAGE.firstSteps&&!STAGE.storyEpisode&&S.guards.some(g=>g.state==='ALERT')&&cpReady()){endGame(false,'적의 시야에 드러났다 — 시야 밖이나 풀숲으로 이동하자');return;}
  updateTargetPersonalities();
  updateVipPlan(dt);updateVipContract();
  updateDining(dt);
  updateRendezvous(dt);
  updateDispatchFault(dt);
  if ((S.targetIntelT = (S.targetIntelT || 0) - dt) <= 0) { S.targetIntelT = .15; updateTargetIntel(); }
  if (STAGE.city) cityUpdate(dt); else if (S.vehicles) updateVehicles(dt);
  engineSound(); screechSound();  // 운전 중 엔진 (판이 바뀌면 꺼진다)
  separateBodies(dt); updateClubMusic(); updateCams(dt);
  if(STAGE.securityLesson&&cpReady()&&(disguiseKnowledge().witnesses.length||(S.stats.camRec||0)>0)){endGame(false,disguiseKnowledge().witnesses.length?'신원 확인 게이지가 찼다 — 거리나 시야를 끊자':'CCTV 게이지가 찼다 — 통행과 작업은 별도 판정이다');return;}
  updateStarterContract();if(S.over)return;
  if (S.shakeT > 0) S.shakeT = Math.max(0, S.shakeT - dt);
  updateRadioCall(dt); updateAmbush(dt); runTimers(); updateRadioCheck(dt); updateAlert(dt); updateCheckpoint(dt);  updateCorpseRisk(dt); if ((S.expoT = (S.expoT || 0) - dt) <= 0) { S.expoT = 0.1; const e = exposure(); if (!isTouch && e === 1 && S.expo === 0) hint('expo', '발밑 고리: 파랑 숨음 · 노랑 누가 보면 보임 · 빨강 발각 · 추격'); S.expo = e; } updateOpps(dt); if (!S.winInit) winInit(); updateChanges(dt); if (STAGE.steps) updateTutorial(dt);
  if (S.timeLeft) {
    const active = !S.exitOpen && (!STAGE.timeTarget || S.guards.some(g => g.target && !targetEliminated(g)));
    if (active) { S.timeLeft -= dt; if (S.timeLeft <= 0) { S.timeLeft = 0; endGame(false, STAGE.timeFail || '시간이 다 됐다.'); return; } }
  }
  { let mood = S.alevel >= 3 || S.radioCall ? 2 : S.alevel === 2 ? 1 : 0;
    for (const g of S.guards) { if (g.civ || g.state === 'DEAD' || g.state === 'CAPTIVE') continue; if (g.state === 'ALERT') { mood = 2; break; } if (['NOTICE', 'SUSPICIOUS', 'SEARCH', 'BODY'].includes(g.state) || g.meter > 0.15) mood = Math.max(mood, 1); }
      if (mood >= (S.moodHi || 0)) { S.moodHi = mood; S.moodT = 4; } else if ((S.moodT -= dt) <= 0) S.moodHi = mood;
      const radio = radioWanted(); setMusic(radio ? carStation(S.player.car) : ['n_calm', 'n_tense', 'n_fight'][S.moodHi]); musicRadio(radio); }  // 차 안: 라디오
  if (STAGE.fuse) {
    if (S.fuseGuard && S.fuseGuard.state !== 'FUSE') { S.fuseGuard.atFuse = false; S.fuseGuard = null; }
    if (!S.lightsOn && !S.fuseGuard && S.fuseT <= 0) S.fuseT = 3;
    if (S.fuseT > 0) {
      S.fuseT -= dt;
      if (S.fuseT <= 0 && !S.lightsOn) {
        let best = null, bd = 1e9;
        for (const g of S.guards) { if ((g.state !== 'PATROL' && g.state !== 'RETURN') || flOf(g) || g.civ || g.target || g.dog || g.post != null || g.follow != null) continue; const d = dist(g.x, g.y, tc(STAGE.fuse[2]), tc(STAGE.fuse[3])); if (d < bd) { bd = d; best = g; } }
        if (best) { best.state = 'FUSE'; best.path = null; best.atFuse = false; setIcon(best, '?'); S.fuseGuard = best; }
      }
    }
  }
  // 건물 두꺼비집: 내린 지 몇 초 뒤 근처 자경대원 하나가 올리러 온다
  for (const fb of S.bfuses || []) {
    if (!fb.cut) continue;
    if (fb.guard && (fb.guard.state !== 'FUSE' || fb.guard.fuseAt !== fb)) fb.guard = null;
    if (fb.guard) continue;
    fb.t -= dt; if (fb.t > 0) continue; fb.t = 4;
    let best = null, bd = 900;
    for (const g of S.guards) { if ((g.state !== 'PATROL' && g.state !== 'RETURN') || flOf(g) || g.civ || g.target || g.dog || g.post != null || g.follow != null) continue; const d = dist(g.x, g.y, fb.x, fb.y); if (d < bd) { bd = d; best = g; } }
    if (best) { best.state = 'FUSE'; best.fuseAt = fb; best.path = null; best.atFuse = false; setIcon(best, '?'); fb.guard = best; }
  }
  if (S._lightsWas !== S.lightsOn) { S._lightsWas = S.lightsOn; refreshBodyLighting(); }
  for (const c of S.corpses) if (c.fly) { const f = c.fly; f.t += dt; const k = Math.min(1, f.t / f.dur); c.x = f.x0 + (f.x1 - f.x0) * k; c.y = f.y0 + (f.y1 - f.y0) * k; if (k >= 1) { c.fly = null; c.light = lightAt(c.x, c.y); play('thud', 0.7); if (c.accident) noise(c.x, c.y, 140, 'crash', c.fl || 0); else { S.decals.push({ x: c.x, y: c.y, r: 16, rot: rnd(0, TAU) }); terrorAt(c.x, c.y); } } }  // 추락사(사고)는 피·공포 없이 쿵 소리만 — 와서 보면 '사고가 났네'
  for (const s of S.stones) { s.t += dt; if (s.t >= s.dur && !s.done) { s.done = true; play('stone', 0.5 * clamp(1 - dist(s.x1, s.y1, S.player.x, S.player.y) / 600, 0.2, 1)); noise(s.x1, s.y1, 240, 'stone', flOf(s));recordFieldSkill('kit','빈 캔을 던져 확인할 소리를 냈다'); } }
  S.stones = S.stones.filter(s => s.t < s.dur + 0.6);
  updateAssassinPractice(); updateEffects();
  for (const f of S.fx) f.t += dt; S.fx = S.fx.filter(f => f.t < 0.45);
  for (const l of S.lures) if (!l.landed) { l.t += dt; if (l.t > 0.35) { l.landed = true;l.landedAt=S.t; play('click', 0.12); } }
  for (const k of S.kunais) { k.t += dt; if (k.t >= k.dur && !k.done) { k.done = true; kunaiHit(k); } }
  S.kunais = S.kunais.filter(k => !k.done);
  for (const n of S.noises) n.t += dt;
  S.noises = S.noises.filter(n => n.t < 0.7);
  let changed = false;
  for (const m of S.toasts) { m.t -= dt; if (m.t <= 0) changed = true; }
  if (changed) { S.toasts = S.toasts.filter(m => m.t > 0); renderToasts(); }
  if (S.flash > 0) S.flash -= dt;
  if (S.fade > 0) S.fade -= dt;
  moveCamera(dt);
  if(present)updateHUD();
}
// 집중(조준) 중: 주인공 방향만 돌고 세상은 멈춘다
function focusUpdate(dt, present=true) {
  updatePlayer(dt);
  for (const m of S.toasts) m.t -= dt * 0.5;
  moveCamera(dt); if(present)updateHUD();
}
function updateAlert(dt) {
  if (S.alevel === 3) {
    const seenNow = S.guards.some(g => g.seen && g.state === 'ALERT');
    S.unseenT = seenNow ? 0 : S.unseenT + dt;
    if (S.unseenT >= ESCAPE_T) {
      S.alevel = 2; S.alevelT = 30; S.unseenT = 0;
      for (const g of S.guards) if (g.state === 'ALERT' && !g.target) { g.state = 'SEARCH'; g.poi = g.lastSeen; g.reached = false; g.path = null; g.waitBase = 2; g.icon = '?'; g.iconT = 2; g.meter = 0.3; }
      toast('추적을 놓쳤다 — 자경대원들이 숨을 만한 곳을 뒤진다', 3, 'warn'); bark(anyGuard(g => g.state === 'SEARCH') || anyGuard(), 'lost');
    }
  } else if (S.alevel > 0) {
    S.alevelT -= dt;
    if(S.alevel===2&&S.guards.some(g=>g.state==='SEARCH'&&g.searchJob&&(S.searchIncidents||[]).some(i=>i.id===g.searchJob.incident&&i.until>S.t)))S.alevelT=Math.max(2,S.alevelT);
    if (S.alevelT <= 0) {
      const was = S.alevel; S.alevel--; S.alevelT = S.alevel === 1 ? 45 : 0;
      if (was === 2) for (const g of S.guards) if (['SEARCH', 'CHECK', 'SUSPICIOUS', 'ALERT'].includes(g.state) && !g.target) { g.state = 'RETURN'; g.path = null; g.checks = []; g.inspect = null; g.icon = null; }
      toast(was === 2 ? '수색이 끝났다 — 자경대원들이 제자리로 돌아간다 (경계는 유지)' : '경계가 풀렸다', 2.6); if (was === 2) { S.searchCause=null;bark(anyGuard(), S.chaseSeen && BARKS.calmLost ? 'calmLost' : S.stats.bodies && BARKS.calmBody ? 'calmBody' : 'calm'); S.chaseSeen = false; S.knownLooks = {}; S.lookReports={}; syncDisguiseKnowledge(); S.guards.forEach(g => { g.chased = false; }); }
    }
  }
}
let touchFrameCache=null;
function touchPlayFrame(){
  const now=performance.now(), viewport=W+'|'+H+'|'+STAGE_I;
  // Camera framing can follow a contextual HUD change within 100ms; avoid layout
  // reads on every AI substep, especially during a slow mobile frame.
  if(touchFrameCache?.viewport===viewport&&now-touchFrameCache.at<100)return touchFrameCache;
  const controls=[...document.querySelectorAll('#hud .pad > button,#hud .sysbtns button,#btnSkill')].filter(e=>!e.hidden);
  // Context controls can appear while approaching a guard. Reframe their contact area too.
  const key=W+'|'+H+'|'+STAGE_I+'|'+controls.map(e=>e.id).join(',')+'|'+($('stealth')?.offsetHeight||0);
  if(touchFrameCache?.key===key){touchFrameCache.at=now;touchFrameCache.viewport=viewport;return touchFrameCache;}
  const tops=controls.map(e=>e.getBoundingClientRect()).filter(r=>r.width&&r.height&&r.top>H*.25&&r.left<W/2+26&&r.right>W/2-26).map(r=>r.top);
  const lower=Math.min(H-24,...tops)-64;
  const upper=Math.min(H*.44,Math.max(110,($('stealth')?.getBoundingClientRect().bottom||120)+44));
  // Put the actor inside the readable area between status and thumb controls.
  const preferred=H>W*1.3?upper+(Math.max(upper,lower-8)-upper)*.52:H*.56;
  return touchFrameCache={key,at:now,viewport,y:clamp(preferred,Math.min(upper,lower-8),Math.max(80,lower-8)),bottom:Math.min(...tops,H-24)};
}
function moveCamera(dt) {
  { const P = S.player, low = !!(P.cover || (P.mode === 'sneak' && !P.trav) || (input.sneakToggle && !P.moving)); S.coneK = (S.coneK || 0) + ((low ? 1 : 0) - (S.coneK || 0)) * Math.min(1, dt * 12); }  // 시야 원뿔: 내 자세(서 있음 ↔ 웅크림)
  const k = 1 - Math.pow(0.0015, dt);
  SCALE += (targetScale() - SCALE) * Math.min(1, dt * (STAGE.cityLife ? 2.5 : 6));  // 큰 도시: 차에 오르내릴 때 화면이 서서히 넓어지고 좁아진다
  const vw = W / SCALE, vh = H / SCALE;
  if (tactical) {
    if (H > W * 1.3) {  // 세로 전술 지도: 나를 가운데로 시작, 손가락으로 끌어 옮긴다
      if (!S.tacCam) S.tacCam = { x: S.player.x, y: S.player.y };
      const hx = vw / 2, hy = vh / 2; S.tacCam.x = clamp(S.tacCam.x, Math.min(hx, MW * TILE / 2), Math.max(MW * TILE - hx, MW * TILE / 2)); S.tacCam.y = clamp(S.tacCam.y, Math.min(hy - 60 / SCALE, MH * TILE / 2), Math.max(MH * TILE - hy + 120 / SCALE, MH * TILE / 2));
      cam.x += (S.tacCam.x - cam.x) * Math.min(1, k * 2); cam.y += (S.tacCam.y - cam.y) * Math.min(1, k * 2); return; }
    cam.x += (MW * TILE / 2 - cam.x) * k; cam.y += (MH * TILE / 2 + 40 / SCALE - cam.y) * k; return; }
  if (S.tacCam) S.tacCam = null;
  if (isTouch) {
    const P=S.player,cv=P.car,sc=S.scope&&STAGE.cityLife?scopeLead():null;
    const lead=S.touchLead||(S.touchLead={x:0,y:0}),ahead=P.moving&&!S.over&&!P.trav&&!P.hide?1:0,lk=1-Math.exp(-dt*3);
    lead.x+=(Math.cos(P.a)*54*ahead-lead.x)*lk;lead.y+=(Math.sin(P.a)*42*ahead-lead.y)*lk;
    const lx=cv?Math.cos(cv.a)*cv.v*.5:sc?sc.x:lead.x,ly=cv?Math.sin(cv.a)*cv.v*.5:sc?sc.y:lead.y;  // 운전: 달리는 앞쪽 · 저격 조준경: 겨누는 쪽
    const ex = STAGE.cityLife ? 0 : 1;  // 큰 도시: 지도 밖(채움 그림)이 화면에 안 들어오게 끝에서 멈춘다
    const tx = clamp(S.player.x + lx, Math.min(vw / 2 - 40 * ex / SCALE, MW * TILE / 2), Math.max(MW * TILE - vw / 2 + 140 * ex / SCALE, MW * TILE / 2));
    // 기본 앞보기를 유지하되 실제 조작부 위에 캐릭터와 근접 안내가 들어오게 한다.
    const anchor=touchPlayFrame().y/H,bounds=cameraYBounds(vh),ty=clamp(S.player.y+ly+vh*(.5-anchor),bounds[0],bounds[1]);
    cam.x += (tx - cam.x) * k; cam.y += (ty - cam.y) * k;
  } else {
    // 앞보기: 보는 방향(조준 중이면 겨누는 곳)으로 화면을 조금 앞세운다
    const P = S.player, ap = input.aiming && aimPoint();
    const sc = S.scope && STAGE.cityLife ? scopeLead() : null, cv = P.car, lx = cv ? Math.cos(cv.a) * cv.v * 0.5 : sc ? sc.x : ap ? (ap.x - P.x) * 0.35 : Math.cos(P.a) * (S.over?0:P.moving ? 70 : 30), ly = cv ? Math.sin(cv.a) * cv.v * 0.5 : sc ? sc.y : ap ? (ap.y - P.y) * 0.35 : Math.sin(P.a) * (S.over?0:P.moving ? 55 : 24);
    S.lead = S.lead || { x: 0, y: 0 }; const lk = 1 - Math.exp(-dt * 2.5); S.lead.x += (lx - S.lead.x) * lk; S.lead.y += (ly - S.lead.y) * lk;
    // 가장자리: 캐릭터가 화면 구석의 HUD(도움말·조작 안내) 밑에 깔리지 않도록 맵 밖으로 조금 더 따라간다
    const ox = STAGE.cityLife ? 0 : vw * .16, bounds = cameraYBounds(vh);  // 큰 도시: 지도 끝에서 카메라를 멈춘다 (밖은 보이지 않게)
    const tx = vw >= MW * TILE ? MW * TILE / 2 : clamp(P.x + S.lead.x, vw / 2 - ox, MW * TILE - vw / 2 + ox);
    const ty = clamp(P.y + S.lead.y, bounds[0], bounds[1]);
    cam.x += (tx - cam.x) * k; cam.y += (ty - cam.y) * k;
  }
}
function cameraYBounds(vh = H / SCALE) {
  const middle=MH*TILE/2,frame=isTouch?touchPlayFrame():null,top=STAGE.cityLife?0:(frame?frame.y:24)/SCALE;
  // 맵 끝에서도 같은 플레이 영역을 확보한다. 하단 조작부가 캐릭터를 밀어내지 않는다.
  const bottom=STAGE.cityLife?0:(frame?H-frame.y:24)/SCALE;
  return [Math.min(vh / 2 - top, middle), Math.max(MH * TILE - vh / 2 + bottom, middle)];
}

