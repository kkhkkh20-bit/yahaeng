const PR = window.__PR || null;
// 신분 옷 색 (피부 · 머리 · 윗옷 · 바지 · 신발): 옷마다 확실히 다른 색 (히트맨 GO식 — 2D에서 한눈에 구분)
const OUTFIT_PAL = { staff: ['#e6b690', '#2a2a2a', '#54846f', '#343b49', '#1c1c1c'], courier: ['#d9a47e', '#1e1e1e', '#d2862a', '#3a3a3a', '#222222'], waiter: ['#efc49e', '#151515', '#f2f0ea', '#141414', '#0e0e0e'], cater: ['#e8b892', '#1e1e1e', '#c8463c', '#18181c', '#101010'], runner: ['#e2ae86', '#1a1a1a', '#c6f04a', '#1d2430', '#f2f2f2'], cyclist: ['#d9a47e', '#141414', '#d6402e', '#141820', '#202020'], firefighter: ['#e2ae86', '#1a1a1a', '#d9a326', '#1f2b3d', '#1b1b1b'], student: ['#efc49e', '#141414', '#f2f2f2', '#1e2a44', '#111111'], chef: ['#e8b892', '#1e1e1e', '#f4f4f0', '#2a2a2a', '#151515'], gamer: ['#e2ae86', '#151515', '#2d2f38', '#22252c', '#e8e8e8'],
  clerk: ['#e8b890', '#1c1c1c', '#2a3346', '#2a3346', '#141414'], trainer: ['#e2ae86', '#151515', '#c8302e', '#1a1a20', '#f0f0f0'], pharm: ['#edc6a2', '#2a2a2a', '#f2f2ee', '#4a5a6a', '#2a2a2a'], hardware: ['#d9a47e', '#2a2a2a', '#3a5a8a', '#3a3a3a', '#2a2420'], teacher: ['#efc49e', '#3a2a1c', '#8a6a4a', '#3a3a44', '#2a2420'], karaoke: ['#e8b892', '#151515', '#6a2a8a', '#18181c', '#101010'] };  // 가게 일꾼 옷 (자유 모드 47zt)
const PR_PAL = {
  ninja: INK_STUDY?['#e6b38a','#141414','#363731','#31352e','#161a1e','#9b4754']:['#e6b38a','#252b39','#2e425f','#252c3b','#171c25','#a1495c'], sam: ['#ddaa80', '#3a2a1c', '#626c48', '#434337', '#2a241c'], samB: ['#c79470', '#1d1d1d', '#2a3654', '#1d1f26', '#141416'],
  samR: ['#e4b28a', '#0f0f0f', '#121317', '#121317', '#0c0c0c'], hunter: ['#d4a078', '#2b1d12', '#3d4a2e', '#5a4630', '#3a2a1a'], noble: ['#efc49e', '#2b2b2b', '#343b46', '#252b33', '#17191d'],
  old: ['#e6bd9a', '#c4c4c4', '#6a2a2a', '#2e2e36', '#3a2e24'], doc: ['#edc6a2', '#4a3a2a', '#f0f0ea', '#8a7f6a', '#4a3a2a'], civ0: ['#efbf98', '#342720', '#b84a3a', '#3a4a6a', '#d8d8d4'],
  civ1: ['#c48961', '#85543b', '#d6ae48', '#5a5040', '#3a2a1a'], civ2: ['#e6b68e', '#756c63', '#3a8a8a', '#6a6a72', '#c8c8c0'], civ3: ['#f2caa6', '#783e4e', '#d27a9e', '#20222a', '#202020'],
  civ4: ['#e8b890', '#222a31', '#2f5a8a', '#2a2a2e', '#e0e0dc'], civ5: ['#d9a47e', '#929593', '#ececec', '#3c4c6c', '#2a2a2a'], civ6: ['#f0c8a4', '#a66339', '#7a3a8a', '#2a2a30', '#1a1a1a'],
  civ7: ['#c99068', '#252426', '#2a2a2a', '#2a2a2a', '#d0d0c8'], strip: ['#ddaa80', '#2a2a2a', '#d8d4c8', '#4a4a52', '#2a2a2a'], civ8: ['#eabd96', '#9d9483', '#c8b48a', '#5a4a3a', '#3a2a1a'], civ9: ['#e2b088', '#423d38', '#4a7a4a', '#c8c0b0', '#2a2a2a'],
  // 자유 모드 거리 (을지로 밤): 베이지 트렌치 · 검정 롱패딩 · 회색 후드 · 남색 패딩 · 카키 야상 · 청자켓 · 흰 셔츠 슬랙스 · 겨자 니트 · 버건디 코트 · 하늘색 셔츠
  civ10: ['#eec29c', '#1c1a1a', '#c8ad84', '#2e2c2e', '#5a4632'], civ11: ['#e4b48c', '#121214', '#1c1d21', '#1a1a1e', '#e8e8e4'], civ12: ['#f0c6a0', '#3a2a22', '#8a8c90', '#30343c', '#f0f0ec'],
  civ13: ['#d8a882', '#1a1818', '#26324e', '#2a2c34', '#bcbcb8'], civ14: ['#e8ba92', '#4a3426', '#5a6040', '#3a3a34', '#2c2620'], civ15: ['#f2cba8', '#6a4430', '#4c6a92', '#262a36', '#e6e2da'],
  civ16: ['#e6b890', '#18181a', '#e8e6e0', '#3a3c44', '#1e1e20'], civ17: ['#eec4a0', '#5a3a2a', '#c8962e', '#4a4038', '#2a2420'], civ18: ['#dcae86', '#2a1e1c', '#6a2430', '#24242a', '#141416'],
  civ19: ['#f0c8a2', '#322620', '#8ab0d0', '#504a44', '#d8d4cc'],
  ...OUTFIT_PAL,
  ...Object.fromEntries(Object.values(TARGET_CAST).map(p=>[p.key.split('@')[0],p.palette])),
};
// Rank changes the model and behaviour, not the faction's uniform. Keep the
// legacy keys: corpses, old saves and the player's stolen clothes use them too.
for (const key of ['samB','samR','hunter']) PR_PAL[key] = [...PR_PAL[key].slice(0,2), ...PR_PAL.sam.slice(2)];
if (PR && PR.looks) for (let i = 10; i < 20; i++) if (!PR.looks['civ' + i] && PR.looks['civ' + (i - 10)]) PR.looks['civ' + i] = PR.looks['civ' + (i - 10)];   // 자유 모드 새 옷 색(civ10~19)도 같은 체형 실루엣을 쓴다
PR_PAL.agent=['#e6b38a','#252b39','#2e425f','#252c3b','#171c25','#a1495c'];
const prImg = PR ? createRenderImage() : null, prVar = {};
// 시트는 한 장이 가로 9536px(149칸)이라 옷마다 통째로 칠해 두면 한 장에 20MB, 판 하나에 수백 MB가 된다 (휴대폰이 버벅이고 해상도가 떨어지던 원인).
// 16칸(1024px)짜리 조각으로 나눠, 실제로 그리는 동작이 든 조각만 칠한다. 조각은 휴대폰 그래픽 칩이 다루기 쉬운 크기이기도 하다
const PR_CH = 16;
// Cloth uses a handful of flat value steps like the purchased city sprites.
// Alpha, silhouette, skin and every baked hand/foot contact remain untouched.
const prClothShade=(s,cls)=>cls<2?s:Math.max(.2,Math.min(1.2,Math.round(s*5)/5));
let prBase = null;  // { img, w, h, parts: [조각별 분류 캐시] }
if (PR) { prImg.onload = () => { prBase = { img: prImg, w: prImg.width, h: prImg.height, parts: [] }; }; prImg.src = PR.src; }
// 주민 체형 변형 시트 (치마·긴 머리·코트·가방·헬멧·덩치·노인): 'civ3@fLong' = 팔레트 civ3 + 체형 fLong
const spriteSources = createSpriteSources(PR?.bodies,createRenderImage);
const prBodies = spriteSources.loaded, prBodyLoads = spriteSources.pending;
const prLoadBody = bn => spriteSources.load(bn);
// The heroine is needed for the first lesson. NPC sources belong to the active
// mission; rare disguise and paired-motion sources load when actually requested.
if (PR) { const body=PR.looks?.ninja||'hero';prLoadBody(body);prLoadBody(body+'Motion'); }
// 조각 하나의 색 분류 (피부·머리·윗옷·바지·신발): 처음 쓸 때 한 번만. 원본 색은 붙잡아 두지 않고 칠할 때마다 그림에서 다시 읽는다 (메모리)
let prScr = null;
// One decoded chunk only: classification and recolouring consume the same
// immutable source pixels back-to-back. Avoid a second GPU readback without
// retaining every body's full atlas in mobile memory.
let prReadCache=null;
// 자유 모드: 사람마다 옷 색이 달라 같은 체형 조각을 옷마다 다시 읽는다. 체형 시트가 27장(풀면 260MB)이라 브라우저가 푼 그림을 계속 버리고,
// 읽을 때마다 시트를 통째로 다시 풀었다(조각 하나에 20~50ms — 새 사람이 화면에 들어올 때 멈칫). 최근에 읽은 조각 몇 개는 붙잡아 둔다
const PR_READ_KEEP=(window.matchMedia&&matchMedia('(pointer:coarse)').matches)?8:24,prReadKeep=new Map(),prReadOrder=[];
// 체형 시트를 화면 밖에서 풀어(createImageBitmap) 들고 있는다. 픽셀 예산을 넘으면 오래 안 쓴 것부터 닫고, 다시 필요하면 또 화면 밖에서 푼다.
// 풀리는 동안 prRead 는 null — 그 사람은 같은 체형의 다른 옷으로 대신 그리거나 몇 프레임 뒤에 나타난다. prSourceBusy: 방금 못 읽은 까닭이 '푸는 중'
const PR_SRC_PX=(window.matchMedia&&matchMedia('(pointer:coarse)').matches)?16e6:32e6,prSrc=new Map();let prSourceBusy=false;
function prSource(base){
 prSourceBusy=false;if(base.noBitmap||base.sync||base===prBase||typeof createImageBitmap!=='function')return base.img;   // 주인공 그림은 기다리지 않는다 (시작하자마자 보여야 한다)
 const e=prSrc.get(base);if(e&&e.bmp){e.lu=performance.now();return e.bmp;}
 prSourceBusy=true;if(e)return null;
 const rec={bmp:null,px:base.w*base.h,lu:performance.now()};prSrc.set(base,rec);
 // 그림 요소를 그대로 넘기면 크롬은 이 자리에서(메인 스레드) 푼다. 파일 내용(Blob)으로 넘겨야 화면 밖에서 풀린다
 fetch(base.img.src).then(r=>r.blob()).then(b=>createImageBitmap(b)).then(bmp=>{rec.bmp=bmp;rec.lu=performance.now();
  let tot=0;for(const o of prSrc.values())if(o.bmp)tot+=o.px;
  while(tot>PR_SRC_PX){let old=null,ob=null;for(const[b,o]of prSrc)if(o.bmp&&o!==rec&&(!old||o.lu<old.lu)){old=o;ob=b;}if(!old)break;old.bmp.close?.();prSrc.delete(ob);tot-=old.px;}
 },()=>{prSrc.delete(base);base.noBitmap=true;});
 return null;
}
function prReadTouch(base,ci,data){
 let m=prReadKeep.get(base);if(!m)prReadKeep.set(base,m=new Map());m.set(ci,data);
 const at=prReadOrder.findIndex(o=>o[0]===base&&o[1]===ci);if(at>=0)prReadOrder.splice(at,1);prReadOrder.push([base,ci]);
 while(prReadOrder.length>PR_READ_KEEP){const[b,c]=prReadOrder.shift();const mm=prReadKeep.get(b);if(mm){mm.delete(c);if(!mm.size)prReadKeep.delete(b);}}
}
function prRead(base, ci) {
  if(prReadCache?.base===base&&prReadCache.ci===ci)return prReadCache.data;
  const kept=prReadKeep.get(base)?.get(ci);if(kept){prReadTouch(base,ci,kept);return kept;}
  const fr = PR.fr, x0 = ci * PR_CH * fr, w = Math.min(PR_CH * fr, base.w - x0), h = base.h; if (w <= 0) return null;
  if (!prScr) { prScr = document.createElement('canvas'); prScr.width = PR_CH * fr; prScr.height = h; }
  if (prScr.height < h) prScr.height = h;
  const img = STAGE?.cityLife ? prSource(base) : base.img; if (!img) return null;   // 자유 모드: 화면 밖에서 풀어 둔 그림만 읽는다 (아직이면 다음에)
  const x = prScr.getContext('2d', { willReadFrequently: true }); x.clearRect(0, 0, prScr.width, prScr.height); x.drawImage(img, x0, 0, w, h, 0, 0, w, h);
  const data={w,h,d:x.getImageData(0,0,w,h).data};prReadCache={base,ci,data};if(STAGE?.cityLife)prReadTouch(base,ci,data);return data;
}
function prPrepPart(base, ci) {
  if (base.parts[ci]) return base.parts[ci];
  const rd = prRead(base, ci); if (!rd) return null; const { w, h, d } = rd;
  const n = w * h, cls = new Uint8Array(n), wgt = new Uint8Array(n), shd = new Uint8Array(n);
  const K = [[1, 0, 0], [0, 1, 0], [0, 0, 1], [1, 0, 1], [0, 1, 1]];  // 피부·머리·윗옷·바지·신발
  for (let i = 0; i < n; i++) {
    const r = d[i * 4], g = d[i * 4 + 1], b = d[i * 4 + 2]; if (!d[i * 4 + 3]) continue;
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b), ch = mx - mn; if (ch < 20 || !mx) continue;
    // Saturated bright yellow is the authored sixth channel. Its high R/G
    // threshold excludes antialiased red-skin/green-hair boundary mixtures.
    if(r>215&&g>215&&b<60&&Math.abs(r-g)<35){cls[i]=5;wgt[i]=255;shd[i]=180;continue;}
    const nr = r / mx, ng = g / mx, nb = b / mx; let best = 0, bd = 9;
    for (let k = 0; k < 5; k++) { const q = (nr - K[k][0]) ** 2 + (ng - K[k][1]) ** 2 + (nb - K[k][2]) ** 2; if (q < bd) { bd = q; best = k; } }
    cls[i] = best; wgt[i] = Math.max(1, Math.round(Math.min(1, (ch - 20) / 60) * 255)); shd[i] = Math.round(Math.min(1.35, mx / 255 * 1.25) * 180);
  }
  return (base.parts[ci] = { w, h, cls, wgt, shd });
}
// 한 장 통째 분류 (대화창 얼굴 시트처럼 작은 그림용)
function prPrep(img) {
  const w = img.width, h = img.height, c = document.createElement('canvas'); c.width = w; c.height = h;
  const x = c.getContext('2d'); x.drawImage(img, 0, 0); const d = x.getImageData(0, 0, w, h).data;
  // Sprite atlases are mostly transparent. Keep palette work only for occupied
  // pixels instead of three full-size lookup arrays per outfit/body sheet.
  const occupied = []; for (let i = 0; i < w * h; i++) if (d[i * 4 + 3]) occupied.push(i);
  const pixels = Uint32Array.from(occupied), n = pixels.length, src = new Uint8ClampedArray(n * 4);
  const cls = new Uint8Array(n), wgt = new Float32Array(n), shd = new Float32Array(n);
  const K = [[1, 0, 0], [0, 1, 0], [0, 0, 1], [1, 0, 1], [0, 1, 1]];
  for (let i = 0; i < n; i++) {
    const j = pixels[i] * 4, k = i * 4; src.set(d.subarray(j, j + 4), k);
    const r = d[j], g = d[j + 1], b = d[j + 2], mx = Math.max(r, g, b), mn = Math.min(r, g, b), ch = mx - mn;
    if (ch < 20 || !mx) continue;
    if(r>215&&g>215&&b<60&&Math.abs(r-g)<35){cls[i]=5;wgt[i]=1;shd[i]=1;continue;}
    const nr = r / mx, ng = g / mx, nb = b / mx; let best = 0, bd = 9;
    for (let k = 0; k < 5; k++) { const q = (nr - K[k][0]) ** 2 + (ng - K[k][1]) ** 2 + (nb - K[k][2]) ** 2; if (q < bd) { bd = q; best = k; } }
    cls[i] = best; wgt[i] = Math.min(1, (ch - 20) / 60); shd[i] = Math.min(1.35, mx / 255 * 1.25);
  }
  return { w, h, src, pixels, cls, wgt, shd };
}
function prPaint(base, pal) {
  const { w, h, src, pixels, cls, wgt, shd } = base, P4 = pal.map(h => hexRgb(h).split(',').map(Number));
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d');
  const id = x.createImageData(w, h), out = id.data;
  for (let i = 0; i < pixels.length; i++) {
    const j = pixels[i] * 4, k = i * 4, wt = wgt[i], p = P4[cls[i]], s = prClothShade(shd[i],cls[i]);
    for (let ch = 0; ch < 3; ch++) out[j + ch] = wt ? p[ch] * s * wt + src[k + ch] * (1 - wt) : src[k + ch];
    out[j + 3] = src[k + 3];
  }
  x.putImageData(id, 0, 0); return c;
}
const prSplit = key => { const i = key.indexOf('@'); return i < 0 ? [key, (PR && PR.looks && PR.looks[key]) || null] : [key.slice(0, i), key.slice(i + 1)]; };
// Keep the heroine's head and body when wearing a guard's or worker's clothes.
// NPC palette keys remain unchanged, so old saves and disguise permissions work.
function playerKey(P) {
  const pal = P.disguise && PR_PAL[P.disguise] ? P.disguise : STAGE?.agentStudy ? 'agent' : 'ninja';
  if (!(PR && PR.style === 'modular')) return pal;
  const studyBody=STAGE?.agentStudy?({crew:'heroAgentCrew',staff:'heroAgentWorker',courier:'heroAgentWorker',waiter:'heroAgentFormal',cater:'heroAgentWorker'}[P.outfit]||'heroAgent'):null;
  const body = pal==='agent' ? 'heroAgent' : studyBody || pal !== 'ninja' && PR.playerLooks[P.outfit] || PR.looks.ninja || 'hero';
  if(!prBodies[body])prLoadBody(body);
  if(PR.bodies?.[body+'Lid']&&!prBodies[body+'Lid'])prLoadBody(body+'Lid');
  if(!prBodies[body+'Motion']&&PR.bodies?.[body+'Motion'])prLoadBody(body+'Motion');
  const gait=PR.fluidBodies?.[body]?.gait;if(gait&&!prBodies[gait])prLoadBody(gait);
  if(pal==='agent'||studyBody)return pal+'@'+body;
  return pal === 'ninja' ? pal : pal + '@' + (prBodies[body]?body:PR.looks.ninja||'hero');
}
function prPalette(pk, body) {
  const pal = PR_PAL[pk];
  if(!pal)return null;
  const colors=PR?.style==='modular'&&body?.startsWith('hero')?
    [PR_PAL.ninja[0],body.startsWith('heroAgent')?PR_PAL.agent[1]:PR_PAL.ninja[1],...pal.slice(2,5)]:pal.slice(0,5);
  return [...colors,pal[5]||'#9c8c78'];
}

// 시트 = 조각 묶음(칠하지 않은 채 만들어 둔다). 실제 칠하기는 prPart 가 조각 단위로
function prSheet(key) {
  const hit = prVar[key]; if (hit) { if (STAGE.cityLife) hit.lu = performance.now(); return hit; } const [pk, bn] = prSplit(key), base = bn ? prBodies[bn] : prBase;
  if (!base) { if (bn) prLoadBody(bn); return null; } if (bn && bn.startsWith('hero')) base.sync = true; const pal = prPalette(pk, bn); if (!pal) return null;
  const sh = prVar[key] = { key, lu: performance.now(), base, P4: pal.map(h => hexRgb(h).split(',').map(Number)), parts: [] };
  if (key === 'ninja' || (PR.style === 'modular' && bn && bn.startsWith('hero'))) prVar[key + '_ol'] = { key: key + '_ol', of: sh, parts: [] };  // 숨었을 때 쓰는 밝은 외곽선 실루엣 (주인공만)
  return sh;
}
function prPart(sh, ci) {
  if (sh.parts[ci]) return sh.parts[ci];
  if (sh.of) {  // 외곽선: 칠한 주인공 조각을 사방으로 겹쳐 찍고 안쪽을 지운다
    const src = prPart(sh.of, ci); if (!src) return null;
    const s = document.createElement('canvas'); s.width = src.width; s.height = src.height; const sx = s.getContext('2d');
    for (const [dx, dy] of [[-2, 0], [2, 0], [0, -2], [0, 2], [-1, -1], [1, -1], [-1, 1], [1, 1], [-1, 0], [1, 0], [0, -1], [0, 1]]) sx.drawImage(src, dx, dy);
    sx.globalCompositeOperation = 'source-in'; sx.fillStyle = '#f2fbff'; sx.fillRect(0, 0, s.width, s.height);
    sx.globalCompositeOperation = 'destination-out'; sx.drawImage(src, 0, 0);
    return (sh.parts[ci] = s);
  }
  const bp = prPrepPart(sh.base, ci); if (!bp) return null;
  const rd0 = prRead(sh.base, ci); if (!rd0) return null; const { w, h, cls, wgt, shd } = bp, P4 = sh.P4, src = rd0.d;
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d');
  const id = x.createImageData(w, h), o = id.data; o.set(src);
  for (let i = 0, n = w * h; i < n; i++) {
    const w8 = wgt[i]; if (!w8) continue; const wt = w8 / 255, p = P4[cls[i]], s = prClothShade(shd[i]/180,cls[i])*wt, j = i * 4, r = 1 - wt;
    o[j] = p[0] * s + src[j] * r; o[j + 1] = p[1] * s + src[j + 1] * r; o[j + 2] = p[2] * s + src[j + 2] * r;
  }
  x.putImageData(id, 0, 0);
  return (sh.parts[ci] = c);
}
// 시트의 한 칸(col, row)을 그린다
// 자유 모드: 한 프레임에 새로 칠하는 시간을 PR_FRAME_MS 로 묶는다. 넘으면 같은 체형으로 이미 칠해 둔 옷을 잠깐 대신 입히고
// 제 옷은 쉬는 틈(prWarm)에 칠한다. 사람이 많은 길을 달릴 때 새 얼굴마다 수 ms씩 쌓여 멈칫하던 것
const PR_FRAME_MS = 4; let prFrameT = -1, prFrameSpent = 0;
function prPartBudget(sh, ci) {
  if (sh.parts[ci] || !STAGE.cityLife || !S || sh.of) return prPart(sh, ci);
  if (S.t !== prFrameT) { prFrameT = S.t; prFrameSpent = 0; }
  if (prFrameSpent < PR_FRAME_MS && bigStripT !== S.t) { const t0 = performance.now(), c = prPart(sh, ci); prFrameSpent += performance.now() - t0; if (c || !prSourceBusy) return c; }
  if (!sh.warmQ) { sh.warmQ = true; prWarm([sh.key]); }
  for (const k in prVar) { const o = prVar[k]; if (o !== sh && o.base === sh.base && o.parts && o.parts[ci]) return o.parts[ci]; }
  const t0 = performance.now(), c = prPart(sh, ci); prFrameSpent += performance.now() - t0; return c;   // 대신할 것도 없으면 칠한다 (그림을 푸는 중이면 null: 몇 프레임 뒤에 나타난다)
}
function prBlit(sh, col, row, dx, dy, dw, dh) {
  const ci = Math.floor(col / PR_CH), c = prPartBudget(sh, ci); if (!c) return false;
  const fr = PR.fr; ctx.drawImage(c, (col - ci * PR_CH) * fr, row * fr, fr, fr, dx, dy, dw, dh); return true;
}
// 미리 칠하기: 칠하기는 조각 하나에 수 ms라 판 시작 직후 첫 프레임들이 끊겼다.
// 쉬는 틈에 서기·걷기·대화부터 준비한다. 달리기·쓰러짐·처치·운반은 가까운 인물부터 준비한다.
const PR_WARM1 = ['idle', 'walk', 'idleC', 'talk'], PR_WARM2 = ['run', 'death', 'crouch', 'carried', 'carriedI', 'held', 'heldI', 'stabbed', 'choked', 'lifted'];
function prWarmParts(key, names) {
  const bn = prSplit(key)[1], bm = bn && PR.bodies && PR.bodies[bn], out = new Set();
  if(bn?.endsWith('Motion')&&!bm.fluid){for(let ci=0;ci*PR_CH<bm.cols;ci++)out.add(ci);return [...out];}
  if (key === 'ninja'&&!PR.fluidBodies) { for (let ci = 0; ci * PR_CH < PR.cols; ci++) out.add(ci); return [...out]; }  // 주인공은 모든 동작을 쓴다
  for (const a of names) { const r = (bm && bm.anims[a]) || (!bm && PR.anims[a]); if (!r) continue; for (let c = r[0]; c < r[0] + r[1]; c++) out.add(Math.floor(c / PR_CH)); }
  return [...out];
}
const prWarmQ = [];
function prWarm(keys, first) {
  const add = (k, ci, front) => { const id = k + '#' + ci; const i = prWarmQ.indexOf(id); if (i >= 0) prWarmQ.splice(i, 1); if (front) prWarmQ.unshift(id); else prWarmQ.push(id); };
  const ks = keys.filter(k => k && PR_PAL[prSplit(k)[0]]);
  const l1 = [], l2 = [];
  const personaAnims=k=>prSplit(k)[1]?.endsWith('PersonaMotion')?Object.keys(PR.bodies[prSplit(k)[1]].anims):PR_WARM1;
  for (const k of ks) { for (const ci of prWarmParts(k, personaAnims(k))) l1.push([k, ci]); if (k !== 'ninja' && (first === 2)) for (const ci of prWarmParts(k, PR_WARM2)) l2.push([k, ci]); }
  if (first) { for (const [k, ci] of l2.reverse()) add(k, ci, true); for (const [k, ci] of l1.reverse()) add(k, ci, true); }
  else { for (const [k, ci] of l1) add(k, ci); for (const [k, ci] of l2) add(k, ci); }
  if (prWarm.on || !prWarmQ.length) return; prWarm.on = true;
  const ric = window.requestIdleCallback || (f => setTimeout(() => f({ timeRemaining: () => 8 }), 30));
  const step = deadline => {
    if(!prWarmQ.length){prWarm.on=false;return;}
    const active=running&&!paused&&!DLG.modal,cost=prWarm.cost||3;
    // timeout은 한가하다는 뜻이 아니다. 플레이 프레임이 밀리면 준비 작업을 양보한다.
    if(active&&(deadline?.didTimeout||(deadline?.timeRemaining?.()??8)<cost+1||(prWarm.frameGap||0)>1/FPS_CAP*1.25)){
      prWarm.deferred=(prWarm.deferred||0)+1;setTimeout(()=>ric(step,{timeout:1500}),120);return;
    }
    const started=performance.now(),id = prWarmQ.shift(); if (id) { const [k, cs] = id.split('#'), ci = +cs, [pk, bn] = prSplit(k);
      if (!PR || !PR_PAL[pk] || (bn && !(PR.bodies && PR.bodies[bn]))) {} else if (bn ? prBodies[bn] : prBase) { const sh = prSheet(k); if (sh && !prPart(sh, ci) && prSourceBusy) prWarmQ.push(id); } else prWarmQ.push(id); }  // 아직 그림이 안 읽혔으면 뒤로
    prWarm.cost=Math.max(3,(prWarm.cost||3)*.3+(performance.now()-started)*.7);
    if (prWarmQ.length) ric(step, { timeout:1500 }); else prWarm.on = false; };
  ric(step, { timeout:1500 });
}
// 처치·운반 동작 조각은 그 사람에게 다가갔을 때 미리 칠한다 (판 시작에 모두 칠하면 옷마다 14MB)
const prNear = new Set();
function prWarmNear(g) { if (!PR || !g || g.dog) return; const k = charOf(g); if (prNear.has(k)) return; prNear.add(k);warmFluidPose(k,'choked');prWarm([k], 2);const [pal,bn]=prSplit(k),name=(bn||'key')+'Motion';if(PR.bodies?.[name])prLoadBody(name).then(b=>{if(b)prWarm([pal+'@'+name],2);}); }
// 판이 바뀌면 이 판에 없는 옷의 칠한 조각은 버린다 (메모리)
function prKeep(keys){
  prNear.clear();const defaults=STAGE?.agentStudy?[]:['ninja'];const fluidKeys=[...keys,...defaults].flatMap(k=>{const[p,b]=prSplit(k);return Object.values(PR.fluidBodies?.[b||'key']||{}).map(n=>p+'@'+n);});
  const persona=keys.filter(k=>Object.values(TARGET_CAST).some(p=>p.key===k)).map(k=>{const[p,b]=prSplit(k);return p+'@'+b+'PersonaMotion';}).filter(k=>PR.bodies?.[prSplit(k)[1]]);
  const access=keys.map(k=>{const[p,b]=prSplit(k);return PR.bodies?.[b+'Lid']?p+'@'+b+'Lid':null;}).filter(Boolean);
  const motion=keys.map(k=>{const[p,b]=prSplit(k);return p+'@'+(b||'key')+'Motion';}),keep=new Set([...defaults.flatMap(k=>[k,k+'_ol',k+'@'+(PR.looks?.ninja||'hero')+'Motion']),...keys,...persona,...motion,...access,...fluidKeys,...fluidKeys.map(k=>k+'_ol'),...keys.map(k=>k+'_ol'),...motion.map(k=>k+'_ol')]);
  for(const k of Object.keys(prVar))if(!keep.has(k))delete prVar[k];for(let i=prWarmQ.length-1;i>=0;i--)if(!keep.has(prWarmQ[i].split('#')[0]))prWarmQ.splice(i,1);
  const bodies=new Set([...keep].map(k=>prSplit(k.replace(/_ol$/,''))[1]).filter(b=>PR.bodies?.[b]));
  spriteSources.retain(bodies);
  // Preload only the normal silhouettes used by people in this mission.
  for(const bn of bodies)if(!bn.endsWith('Motion')||bn===(PR.looks?.ninja||'hero')+'Motion'||bn.endsWith('PersonaMotion'))prLoadBody(bn);
}
const prDir = a => ((Math.round(a / (Math.PI / 4)) % 8) + 8) % 8;
// anim: idle walk run sneak crouch death punch / t: 경과 시간(초)
let playerInkKey=null;
function drawPR(key, x, y, a, anim, t, alpha = 1, scale = 1, lift = 0, frame = -1) {
  const original=key,plain=key.replace(/_ol$/,''),resolved=fluidSprite(key,anim,t,frame);
  let bm=PR.bodies?.[prSplit(plain)[1]];
  if(resolved){key=resolved.key;bm=resolved.meta;frame=resolved.frame;}
  else if(bm&&!bm.anims[anim]){key=prSplit(key)[0];bm=null;}
  const sh=prSheet(key);if(!sh)return false;
  const [c0,nf]=(bm&&bm.anims[anim])||PR.anims[anim]||PR.anims.idle;
  const fps=anim==='run'?12.7:anim==='sneak'?7:anim==='walk'?9:anim==='punch'?12:anim==='carry'||anim==='carried'?7:anim==='grab'||anim==='held'?6*DRAG_SPD/.55:anim==='climb'?7:anim==='hold'?9:anim==='talk'?2.6:anim==='idleC'?.7:1.6;
  const fi=frame>=0?clamp(Math.round(frame),0,nf-1):Math.floor(t*fps)%nf;
  scale*=((bm&&bm.anims[anim]?bm.scales?.[anim]:PR.scales?.[anim])||1);
  const dw=PR.fr*scale,anchor=bm?.anims[anim]&&bm.grounds?.[anim],gy=(anchor!=null?anchor:PR.grounds?.[anim]??PR.groundY)*scale;
  if(original===playerInkKey&&prVar[key+'_ol']){const paired=S.player.grabIn||S.player.captive||(S.player.killAnim&&S.player.strikeT>0);ctx.globalAlpha=(paired?.16:STAGE.agentStudy ? .17 : .28)*alpha;prBlit(prVar[key+'_ol'],c0+fi,prDir(a),x-dw/2,y+13-gy-lift,dw,dw);}
  ctx.globalAlpha=alpha;prBlit(sh,c0+fi,prDir(a),x-dw/2,y+13-gy-lift,dw,dw);ctx.globalAlpha=1;return true;
}
// 매달림도 복장·방향·프레임별 두 손의 중점을 실제 창틀/줄에 맞춘다.
function drawHangPR(key, x, y, a, frame, alpha = 1, anim = 'hang') {
  const resolved=fluidSprite(key,anim,0,frame);if(resolved)key=resolved.key;
  const m=resolved?.meta||PR.bodies?.[prSplit(key)[1]]||PR,[c,n]=m.anims[anim]||PR.anims[anim],fi=resolved?.frame??clamp(Math.round(frame),0,n-1),row=prDir(a);
  const hands=m[anim+'Hands']?.[row]?.[fi]||PR[anim+'Hands']?.[row]?.[fi],s=m.scales?.[anim]||m.scales?.hang||PR.scales?.hang||1;
  let hx=hands?(hands[0][0]+hands[1][0])/2:PR.hangHand[0],hy=hands?(hands[0][1]+hands[1][1])/2:PR.hangHand[1];
  if(anim==='ledgePull'&&hands){const base=m.hangHands?.[row]?.[0]||PR.hangHands[row][0];const ratio=(m.scales?.hang||s)/s;hx=hands[0][0]-(base[0][0]-base[1][0])*ratio/2;hy=hands[0][1]-(base[0][1]-base[1][1])*ratio/2;}
  const dx=x-hx*s,dy=y-hy*s,dw=PR.fr*s,sh=prSheet(key),ol=prVar[key+'_ol'];
  if(ol&&(isTouch||alpha<1)){ctx.globalAlpha=.65*alpha;prBlit(ol,c+fi,row,dx,dy,dw,dw);}
  ctx.globalAlpha=alpha;prBlit(sh,c+fi,row,dx,dy,dw,dw);ctx.globalAlpha=1;
}
// 배관은 발 기준 오프셋 대신 실제로 구운 두 손의 접점을 관 축에 맞춘다.
function climbContact(key, a, frame, at, size = 1) {
  const resolved=fluidSprite(key,'climb',0,frame),bm=resolved?.meta||PR?.bodies?.[prSplit(key)[1]],m=bm?.climbHands?bm:PR,row=prDir(a),fi=resolved?.frame??clamp(Math.round(frame),0,(m.anims.climb||PR.anims.climb)[1]-1),hands=m?.climbHands?.[row]?.[fi],feet=m?.climbFeet?.[row]?.[fi];
  if(!hands||!feet)return null;
  const scale=size*(m.scales?.climb||1),hx=(hands[0][0]+hands[1][0])/2,hy=(hands[0][1]+hands[1][1])/2;
  const fy=(feet[0][1]+feet[1][1])/2,fx=(feet[0][0]+feet[1][0])/2,gy=m.grounds?.climb??PR.groundY;
  return {x:at.x-(hx-PR.fr/2)*scale,y:at.y-13+(gy-hy)*scale+14,foot:{x:at.x+(fx-hx)*scale,y:at.y+(fy-hy)*scale-13},hands:hands.map(h=>({x:at.x+(h[0]-hx)*scale,y:at.y+(h[1]-hy)*scale}))};
}
const usePR = key => {
  if (!PR || !prBase) return false;
  if (key.endsWith('_ol')) return !!prVar[key];
  const [pk,bn] = prSplit(key);
  if (bn && !prBodies[bn]) { prLoadBody(bn); return false; }
  return bn ? !!PR_PAL[pk] : !!PR_PAL[key];
};
const PAIR = () => !!(PR && PR.anims.carry && PR.anims.held);
const strippedKey = c => {
  const body = prSplit(c.ch || 'strip')[1];
  return PR && PR.style === 'modular' ? 'strip@' + (PR.bodyGender[body] === 'female' ? 'fBob' : 'male') : 'strip';
};
const carryKey = c => c && !c.dog && (c.stripped ? strippedKey(c) : c.ch);
const pairCarry = P => P.carrying && PAIR() && usePR(carryKey(P.carrying)) && usePR('ninja');
// Pose and gameplay share these beats. The grip tightens once, weight drops,
// then hands release; repeatedly scrubbing the grip backwards looked like shaking.
const TAKEDOWN_BEATS={
 choke:{dur:1.08,contact:.10,commit:.42,knee:.61,land:.79,recover:.84},
 stab:{dur:.90,contact:.09,commit:.22,knee:.43,land:.66,recover:.72}
};
function takedownBeats(kind,from=0){
 const b=TAKEDOWN_BEATS[kind]||TAKEDOWN_BEATS.choke;
 return from?{dur:b.dur*.8,contact:.04,commit:kind==='choke'?.30:.15,knee:b.knee*.8,land:b.land*.8,recover:b.recover*.8}:b;
}
const easeIO = u => u < 0.5 ? 2 * u * u : 1 - 2 * (1 - u) * (1 - u);
function killKT(kind, f, from) {
  const b=takedownBeats(kind,from),t=clamp(f,0,1)*b.dur;
  if(!from&&t<b.contact)return easeIO(t/b.contact);
  if(t<b.commit)return 1+.22*easeIO(clamp((t-(from?0:b.contact))/(b.commit-(from?0:b.contact)),0,1));
  if(t<b.knee)return 1.22+.78*easeIO((t-b.commit)/(b.knee-b.commit));
  return 2+easeIO(clamp((t-b.knee)/(b.land-b.knee),0,1));
}
const ktFrame = (anim, kt) => { const nf = (PR.anims[anim] || [0, 4])[1]; return Math.max(0, Math.min(nf - 1, kt / 3 * (nf - 1))); };
const pairGrab = P => P.captive && PAIR() && usePR(charOf(P.captive)) && usePR('ninja');
const corpseFrame=c=>c.stripped?9:c.t0!=null&&S.t-c.t0<1?(c.f0||0)+Math.floor((S.t-c.t0)*10):9;
