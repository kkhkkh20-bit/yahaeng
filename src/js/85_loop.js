// ---------------------------------------------------------------- 루프
let lastT = 0;
// 프레임 제한: 기본 60fps. 메뉴에서 30으로 낮출 수 있다
let FPS_CAP = (() => { try { const v = +localStorage.getItem('yahaeng.fps2'); if (v === 30 || v === 60) return v; } catch (e) {} return 60; })();  // 기본 60fps (휴대폰도). 메뉴의 '절전 30fps'로 낮출 수 있다
function setFpsCap(v) { FPS_CAP = v; try { localStorage.setItem('yahaeng.fps2', String(v)); } catch (e) {} const b = document.getElementById('btnFps'); if (b) b.textContent = v+' fps'; perfDts = []; perfSum = 0; }
// Rendering can dip below 20 fps. Keep elapsed movement and timers, bounded into
// small collision steps; a long interruption still cannot fast-forward the map.
function advanceGameFrame(elapsed) {
  // 자유 모드: 프레임이 늦으면 60Hz 걸음을 여러 번 도는 대신 걸음을 길게(최대 1/30초) 딛는다. 도시 한 걸음이 4~6ms라
  // 멈칫 한 번(100ms) 뒤에 7걸음(40ms)을 몰아 돌면 다음 프레임도 늦어져 멈칫이 여러 프레임으로 번졌다. 이제 많아야 세 걸음
  const city=!!STAGE.cityLife,total=Math.max(0,Math.min(STAGE.artSlice?.25:city?.1:.12,elapsed));
  if(!total)return;
  const count=STAGE.artSlice?Math.ceil(total*60):city?Math.min(3,Math.max(1,Math.ceil(total*30-.05))):Math.max(1,Math.round(total*60)),step=total/count;
  let advanced=false;
  for(let i=0;i<count;i++){
    if(!running||paused||S.over||tactical||DLG.modal||hudInspecting())break;
    let dt=step;if(S.hitStop>0){S.hitStop-=step;dt=step*.06;}else if(S.slowMo>0){S.slowMo-=step;dt=step*.35;}  // 자유 모드 큰 폭발·붕괴: 짧은 느린 화면
    advanced=true;
    if(input.aiming)focusUpdate(dt,false);else update(dt,false);
  }
  if(advanced&&running&&!S.over)updateHUD();
}
function frame(t) {
  requestAnimationFrame(frame);
  if (FPS_CAP < 60 && lastT && t - lastT < 1000 / FPS_CAP - 4) return;  // 이번 화면 갱신은 건너뛴다
  const rawDt = (t - lastT) / 1000 || 0, dt = Math.min(0.05, rawDt); lastT = t; prWarm.frameGap=rawDt;perfWatch(rawDt);
  if (!S || !mapC) return;
  if(!$('brief').hidden)refreshMissionIdentityArt();
  // Title and mission selection are static overlays. Do not simulate or render
  // a hidden world (or request its NPC sheets) while waiting in the menu.
  if (!running) {
    if (ENG) engineSound();
    input.scan=false;document.body.classList.remove('playing','scanning','scanleg');
    return;
  }
  updateHelpTip();
  if (ENG && (paused || !running || S.over)) engineSound();  // 멈추면 엔진 소리도
  if (running && !paused) updateDialog(dt);
  input.scan=false;document.body.classList.remove('scanning','scanleg');document.body.classList.toggle('playing',!!(running&&S&&!S.over));
  { const wb = document.getElementById('btnWhistle'); if (wb && S) wb.classList.toggle('cool', S.whistleT > 0); }
  const pf = window.__pf, t0 = pf ? performance.now() : 0;  // 성능 측정 (__pf 를 켰을 때만)
  if (running && !paused && !S.over && !tactical && !DLG.modal && !hudInspecting()) advanceGameFrame(rawDt);
  else if(!paused&&hudInspecting()){moveCamera(dt);updateHUD();}
  else if (!paused && running && DLG.modal && !S.over) { moveCamera(dt); updateHUD(); }
  else if (!paused && tactical) { moveCamera(dt); updateHUD(); }
  else if (!paused && S.over) { for (const n of S.noises) n.t += dt;if(running)moveCamera(dt);S.flash=Math.max(0,S.flash-dt);S.shakeT=Math.max(0,(S.shakeT||0)-dt); }

  const t1 = pf ? performance.now() : 0;
  syncEpisodeRadio();
  const render=worldRenderDemand.needsDraw(paused,S);
  if(render){draw();worldRenderDemand.didDraw(paused,S);}
  if (pf) { pf.u.push(t1 - t0); if(render)pf.d.push(performance.now() - t1); }
}
// 2초 구간의 중앙값이 두 번 연속 목표의 80% 아래면 해상도를 한 단계 낮춘다.
// 시트 색칠·초상 같은 한 번짜리 멈칫(스파이크)으로는 낮추지 않는다. 목표 프레임에 가까워진 상태가 세 구간 유지되면 한 번 되돌린다
let dprCap = 2, perfDts = [], perfSum = 0, perfBad = 0, perfGood = 0, perfUp = 1;
function perfWatch(rawDt) {
  if (!running || paused || !S || S.over || hudInspecting() || rawDt <= 0 || rawDt > 0.25 || document.hidden) return;
  perfDts.push(rawDt); perfSum += rawDt; if (perfSum < 2) return;
  const med = perfDts.sort((a, b) => a - b)[perfDts.length >> 1], fps = 1 / med; perfDts = []; perfSum = 0;
  const native = Math.min(2, window.devicePixelRatio || 1);
  // 한 번의 멈칫은 제외하고, 지속적인 프레임 저하에만 대응한다.
  if (fps < FPS_CAP * 0.8 && DPR > 1) { perfGood = 0; if (++perfBad >= 2) { perfBad = 0; dprCap = Math.max(1, DPR - 0.5); resize(); miniBase = null; toast(`화면이 느려 해상도를 낮췄다 (${Math.round(fps)}fps)`, 2.2); } }
  else if (fps >= FPS_CAP * 0.95 && DPR < native && perfUp > 0) { perfBad = 0; if (++perfGood >= 3) { perfGood = 0; perfUp--; dprCap = Math.min(native, DPR + 0.5); resize(); miniBase = null; } }
  else { perfBad = 0; perfGood = 0; }
}
function resize() {
  requestWorldRender();
  DPR = Math.min(dprCap, 2, window.devicePixelRatio || 1);
  W = canvas.clientWidth; H = canvas.clientHeight;
  canvas.width = Math.round(W * DPR); canvas.height = Math.round(H * DPR);
  BASE_SCALE = clamp(Math.min(W, H * 1.45) / ((isTouch ? (H > W * 1.3 ? 8 : 14) : W < 640 ? (H > W * 1.3 ? 12 : 14) : 18) * TILE), 0.5, 1.25);  // 모바일: 세로 8칸·가로 14칸, 인물 동작이 먼저 읽히는 거리
  if (!SCALE || SCALE === 1) SCALE = BASE_SCALE * userZoom;
}
function targetScale() {
  if (tactical) { const fit = Math.min(W / (MW * TILE), (H - 90) / (MH * TILE)) * 0.96; return H > W * 1.3 ? Math.max(fit, Math.min(W / (MW * TILE) * 2.3, 0.62)) : fit; }  // 세로: 지도를 크게 보여 주고 끌어서 옮긴다
  const P = S && S.player;
  const cityPhone = STAGE.cityLife && isTouch ? 0.78 * (H > W * 1.3 ? 0.8 : 1) : 1;  // 휴대폰 세로는 가로가 좁다: 한 번 더 넓게 (걷기 약 12칸)  // 큰 도시 휴대폰: 세로 화면 가로 8칸은 너무 가깝다 — 걸을 때 약 10칸, 운전할 때는 그만큼 더 넓게
  if (P && P.car) return BASE_SCALE * userZoom * cityPhone * (STAGE.cityLife ? 0.62 - Math.min(0.2, Math.abs(P.car.v) / 2000) : 0.72 - Math.min(0.14, Math.abs(P.car.v) / 2600));  // 운전: 멀리 본다 (빠를수록 더, 큰 도시는 더 넓게)
  if (STAGE.cityLife && S.scope) return BASE_SCALE * userZoom * cityPhone * 0.6;  // 저격 조준경: 멀리 본다 (47w)
  if (STAGE.cityLife && P && !P.z) return BASE_SCALE * userZoom * skillViewMul() * (isTouch ? cityPhone : 1.12);  // 큰 도시를 걸을 때는 가깝게: 차에 오르면 도시가 확 넓어진다
  const districtView=STAGE.agentStudy&&isTouch&&H>W*1.3?.80:1;
  return BASE_SCALE * districtView * userZoom * skillViewMul() * (quarterNear(P)?1.08:1) * (P && P.z >= 3 ? 0.8 : P && (P.z || P.jump) ? 0.9 : 1);
}
function setZoom(z) { userZoom = clamp(z, 0.75, 1.6);requestWorldRender(); try { localStorage.setItem(STAGE?.agentStudy?'yahaeng.study.zoom':STAGE?.artSlice?'yahaeng.tacticalZoom':'yahaeng.zoom3', String(userZoom)); } catch (e) {} }  // 확대는 표시만 바꾼다. 전체는 전술 지도로
function toggleTactical() {
  if (!running || !S || S.over || S.entrySel || paused || DLG.modal || S.keypad) return;
  clearPlayerInput();closeEnvPicker();
  tactical = !tactical; $('tacBanner').hidden = !tactical; $('btnMap').classList.toggle('on', tactical); if (tactical) S.usedMap = true;
  if (tactical) hint('tac', '전술 지도: 게임이 멈춘 상태에서 자경대원 위치와 순찰로를 볼 수 있다');
}
window.addEventListener('resize', resize);

