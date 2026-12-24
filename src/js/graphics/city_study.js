// Paid, original pixel details. This module only dresses the optional playable study.
const studyArt=A.cityStudy,studyAtlas=createRenderImage();
studyAtlas.onload=()=>{freeCityDirty=true;studyWindowTiles.clear();};
if(studyArt)studyAtlas.src=studyArt.src;
function studyReady(){return !!studyArt&&studyAtlas.complete&&studyAtlas.naturalWidth>0;}
// 구매 팩 건물 정면(층마다 3칸 창 묶음)·옥상·출입구로 그리는 판: 요원 도시 연구판과 큰 도시 시험판
function studyStage(){return !!(STAGE.agentStudy||STAGE.studyFacades);}
function studyDraw(c,name,x,y,w,h){
 const f=studyArt?.frames[name]?.rect;if(!f||!studyReady())return false;
 c.drawImage(studyAtlas,...f,Math.round(x),Math.round(y),w??f[2]*2,h??f[3]*2);return true;
}
function studyRepeat(c,name,x,y,w,h,scale=2){
 const f=studyArt?.frames[name]?.rect;if(!f||!studyReady())return;
 c.save();c.beginPath();c.rect(x,y,w,h);c.clip();
 for(let yy=y;yy<y+h;yy+=f[3]*scale)for(let xx=x;xx<x+w;xx+=f[2]*scale)studyDraw(c,name,xx,yy,f[2]*scale,f[3]*scale);
 c.restore();
}
function drawStudyBridge(p,x,y,w,h){
 if(!studyReady()||!p.ew)return false;
 ctx.save();ctx.imageSmoothingEnabled=false;
 // Same physical PLANKS bounds and roof level. Cars continue underneath.
 ctx.fillStyle='rgba(3,8,18,.38)';ctx.fillRect(x+10,y+22,w,h);
 studyRepeat(ctx,'bridgeDeck',x,y,w,h,1.5);
 studyRepeat(ctx,'rail',x,y-12,w,24,1.5);
 studyRepeat(ctx,'rail',x,y+h-16,w,24,1.5);
 ctx.restore();return true;
}
function drawStudyRoof(b){
 if(!studyReady())return;
 drawStudyBoards(b,'roof');
 for(const p of b.kitProps||[])if(p.t==='tank'){
  studyDraw(ctx,'serviceFan',p.x*TILE,p.y*TILE-48,48,96);
  studyDraw(ctx,'antenna',p.x*TILE+8,p.y*TILE-76,24,48);
 }
}

function studyWall(c,b,x,y,w,h){
 const style=cityBuildingStyle(b),tile={green:'wallGreen',brick:'wallTan',office:'wallBlue',stone:'wallSlate'}[style]||'wallSlate';
 studyRepeat(c,tile,x,y,w,h,2);
 const pier=freeCityArt?.frames.masonryPier?.rect;
 if(pier)for(const px of [x,x+w-8])c.drawImage(freeCityAtlas,...pier,px,y,8,h);
 return true;
}
const cityVehicleArt=A.cityVehicles,cityVehicleAtlas=createRenderImage();
if(cityVehicleArt)cityVehicleAtlas.src=cityVehicleArt.src;
function drawAssetCar(v){
 if(!cityVehicleArt||!cityVehicleAtlas.complete||!cityVehicleAtlas.naturalWidth)return false;
 const T=vType(v),f=cityVehicleArt.frames[T.model||v.type]||cityVehicleArt.frames[v.police?'police':'sedan'];
 const i=Math.round(((v.a%TAU+TAU)%TAU)/TAU*48)%48,scale=f.scale,r=f.rects[i];
 ctx.save();ctx.rotate(-v.a-Math.PI/2);ctx.imageSmoothingEnabled=false;
 // 부서진 차·도색한 차: 화면 캔버스에 필터를 걸면 차 한 대에 수십 ms(느린 길). 그 각도 그림을 한 번만 걸러 두고 그대로 찍는다
 const fl=v.dead?'brightness(.28) saturate(.2)':v.hue?`hue-rotate(${v.hue|0}deg)`:null,src=fl?carFiltered(T.model||v.type,i,r,fl):null;
 if(src)ctx.drawImage(src,-f.anchor[0]*scale,-f.anchor[1]*scale,r[2]*scale,r[3]*scale);
 else ctx.drawImage(carAtlasSource(),...r,-f.anchor[0]*scale,-f.anchor[1]*scale,r[2]*scale,r[3]*scale);
 ctx.restore();return true;
}
// 차 그림 한 장(2398×3617, 풀면 33MB)은 매 프레임 쓰는데도 브라우저가 가끔 풀어 둔 것을 버려 다시 푸느라 한 프레임이 130~190ms 걸렸다.
// 자유 모드에서 처음 차를 그릴 때 화면 밖에서 풀어(Blob → createImageBitmap) 계속 들고 쓴다. 준비될 때까지는 원래 그림
let cityVehicleBmp=null,cityVehicleBmpAsked=false;
function carAtlasSource(){
 if(cityVehicleBmp)return cityVehicleBmp;
 if(!cityVehicleBmpAsked&&STAGE?.cityLife&&typeof createImageBitmap==='function'){cityVehicleBmpAsked=true;
  fetch(cityVehicleAtlas.src).then(r=>r.blob()).then(b=>createImageBitmap(b)).then(bmp=>{cityVehicleBmp=bmp;if(typeof requestWorldRender==='function')requestWorldRender();},()=>{});}
 return cityVehicleAtlas;
}
const carFilterCache=new Map();
function carFiltered(model,i,r,fl){
 const k=model+'|'+i+'|'+fl;let c=carFilterCache.get(k);if(c){carFilterCache.delete(k);carFilterCache.set(k,c);return c;}
 // 캔버스 필터는 쓰지 않는다 (차 그림 한 장에도 100ms 넘게 걸릴 때가 있다). 작은 그림이라 픽셀을 직접 바꾼다: CSS hue-rotate / brightness·saturate 와 같은 식
 c=document.createElement('canvas');c.width=r[2];c.height=r[3];const x=c.getContext('2d',{willReadFrequently:true});x.imageSmoothingEnabled=false;x.drawImage(carAtlasSource(),...r,0,0,r[2],r[3]);
 const id=x.getImageData(0,0,r[2],r[3]),d=id.data,hm=/hue-rotate\((-?\d+)deg\)/.exec(fl);let M;
 if(hm){const a=+hm[1]*Math.PI/180,co=Math.cos(a),si=Math.sin(a);M=[.213+co*.787-si*.213,.715-co*.715-si*.715,.072-co*.072+si*.928,.213-co*.213+si*.143,.715+co*.285+si*.140,.072-co*.072-si*.283,.213-co*.213-si*.787,.715-co*.715+si*.715,.072+co*.928+si*.072];}
 else{const b=.28,q=.2;M=[(.213+.787*q)*b,(.715-.715*q)*b,(.072-.072*q)*b,(.213-.213*q)*b,(.715+.285*q)*b,(.072-.072*q)*b,(.213-.213*q)*b,(.715-.715*q)*b,(.072+.928*q)*b];}
 for(let i=0;i<d.length;i+=4){if(!d[i+3])continue;const R=d[i],G2=d[i+1],B=d[i+2];d[i]=M[0]*R+M[1]*G2+M[2]*B;d[i+1]=M[3]*R+M[4]*G2+M[5]*B;d[i+2]=M[6]*R+M[7]*G2+M[8]*B;}
 x.putImageData(id,0,0);
 carFilterCache.set(k,c);if(carFilterCache.size>160){const o=carFilterCache.keys().next().value,oc=carFilterCache.get(o);carFilterCache.delete(o);oc.width=oc.height=0;}
 return c;
}
const citySignArt=A.citySigns,citySignAtlas=createRenderImage();
if(citySignArt)citySignAtlas.src=citySignArt.src;
const citySignArt2=A.citySigns2,citySignAtlas2=createRenderImage();  // 큰 도시 가게 간판 (Galmuri 글씨)
if(citySignArt2)citySignAtlas2.src=citySignArt2.src;
// 대형 광고판 (tools/import_city_billboards.py): 건물 정면에 거는 판(face)과 옥상에 세우는 판(roof).
// spec.boards = [{image, mode:'face'|'roof', x, fl}] · x = 건물 왼쪽에서 칸 · fl = 정면 판의 아래 끝이 걸리는 층
const cityBoardArt=A.cityBoards,cityBoardAtlas=createRenderImage();
if(cityBoardArt)cityBoardAtlas.src=cityBoardArt.src;
function boardRect(b,d){
 const f=cityBoardArt?.frames[d.image]?.rect;if(!f)return null;
 const k=TILE/cityBoardArt.tile,x0=(b.x0+d.x)*TILE;
 if(d.mode==='roof'){const room=Math.max(TILE,(b.y1-b.fh+1-b.y0)*TILE+TILE*.5),s=Math.min(k,room/f[3],((b.x1+1-b.x0-d.x)*TILE)/f[2]),w=f[2]*s,h=f[3]*s,bottom=(b.y1-b.fh+1)*TILE+6;return{f,x:x0,y:bottom-h,w,h,legs:bottom};}
 const top=(b.y1-b.fh+1)*TILE+4,bottom=(b.y1-(d.fl||0)+1)*TILE-4;if(bottom-top<TILE*1.4&&cityBoardArt.frames[d.image].rect[3]>40)return null;  // 너무 좁으면 걸지 않는다
 const s=Math.min(k,(bottom-top)/f[3],((b.x1+1-b.x0-d.x)*TILE-6)/f[2]),w=f[2]*s,h=f[3]*s;
 return{f,x:x0+3,y:bottom-h,w,h};
}
function drawStudyBoards(b,mode,lit,c=ctx,all=false){
 const spec=STAGE.referenceBuildings?.[BLD.indexOf(b)];if(!spec?.boards||!cityBoardAtlas.complete||!cityBoardAtlas.naturalWidth)return;
 for(const d of spec.boards){if(d.mode!==mode)continue;const r=boardRect(b,d);if(!r||!all&&!inView(r.x+r.w/2,r.y+r.h/2,r.w+r.h))continue;
  c.save();c.imageSmoothingEnabled=false;
  if(lit){c.globalCompositeOperation='lighter';for(const [pad,a] of [[18,.05],[8,.09]]){c.fillStyle=`rgba(255,214,150,${a})`;c.fillRect(r.x-pad,r.y-pad,r.w+pad*2,r.h+pad*2);}c.globalCompositeOperation='source-over';c.globalAlpha=.82;}
  else if(r.legs){c.fillStyle='#2a3038';for(const lx of [r.x+r.w*.2,r.x+r.w*.8-6])c.fillRect(lx,r.y+r.h-4,6,r.legs-(r.y+r.h)+4);c.fillStyle='rgba(0,0,0,.35)';c.fillRect(r.x+8,r.legs-2,r.w-16,6);}
  c.drawImage(cityBoardAtlas,...r.f,Math.round(r.x),Math.round(r.y),Math.round(r.w),Math.round(r.h));
  c.restore();}
}
// 어둠 위에 한 번 더: 광고판은 밤에 스스로 빛난다 (들어간 건물은 정면·옥상이 걷히므로 뺀다)
function drawBillboardsLit(){
 if(!STAGE.referenceBuildings)return;
 BLD.forEach((b,i)=>{if(b.vacant||i===S.openB||!STAGE.referenceBuildings[i]?.boards)return;drawStudyBoards(b,'face',true);drawStudyBoards(b,'roof',true);});
}

const studyWindowTiles=new Map();
function studySourceRow(b,fl){const i=BLD.indexOf(b),s=STAGE.referenceBuildings[i];return{s,row:STAGE.referenceRow(i,fl)};}
function studyCellImage(b,tx,fl,w){
 const{ s,row }=studySourceRow(b,fl),col=((tx-b.x0-1)%3+3)%3,f=studyArt.frames[s.front].rect;
 const state=w?winSt(w):'closed',lit=w&&windowRoomLit(w),key=s.front+':'+row+':'+col+':'+state+':'+!!lit;
 if(studyWindowTiles.has(key))return studyWindowTiles.get(key);
 const c=document.createElement('canvas');c.width=c.height=32;const q=c.getContext('2d');q.imageSmoothingEnabled=false;
 // Ground-storey wooden doors in the source are scenery, not extra entrances.
 const shutter=s.front==='frontWood'&&!fl?studyArt.frames.shopShutter.rect:null;
 q.drawImage(studyAtlas,shutter?shutter[0]+col*32:f[0]+col*32,shutter?shutter[1]:f[1]+row*32,32,32,0,0,32,32);
 if(w){
  const im=q.getImageData(0,0,32,32),d=im.data;
  // Tint only source glass. Original mullions, transoms, posters and sills stay.
  for(let y=3;y<30;y++)for(let x=2;x<30;x++){const p=(y*32+x)*4,r=d[p],g=d[p+1],bl=d[p+2];if(bl>r*1.18&&bl>g*1.07){if(state==='open'&&x>16){d[p]=14;d[p+1]=23;d[p+2]=35;}else if(lit){const v=(r+g+bl)/3;d[p]=Math.min(205,v*1.08);d[p+1]=Math.min(202,v*1.06);d[p+2]=Math.min(184,v*.98);}else{d[p]*=.66;d[p+1]*=.76;d[p+2]*=.88;}}}
  q.putImageData(im,0,0);
  if(state==='bar'){q.strokeStyle='#15202b';q.lineWidth=2;for(let x=6;x<29;x+=7){q.beginPath();q.moveTo(x,4);q.lineTo(x,30);q.stroke();}}
  if(state==='lock'){q.fillStyle='#d1ae6b';q.fillRect(26,23,3,4);}
 }
 studyWindowTiles.set(key,c);return c;
}
function drawStudySign(b,a,c=ctx){
 const two=!citySignArt?.frames[a.image]&&!!citySignArt2?.frames[a.image],art=two?citySignArt2:citySignArt,img=two?citySignAtlas2:citySignAtlas;
 const f=art?.frames[a.image]?.rect;
 if(!f||!img.complete||!img.naturalWidth)return;
 const x=(b.x0+a.x)*TILE,y=(b.y1-a.fl)*TILE,w=a.w*TILE,h=a.h*TILE;
 const scale=Math.min(w/f[2],h/f[3]),dw=Math.round(f[2]*scale),dh=Math.round(f[3]*scale);
 c.save();c.imageSmoothingEnabled=false;
 c.drawImage(img,...f,Math.round(x+(w-dw)/2),Math.round(y+(h-dh)/2),dw,dh);
 c.restore();
}

// 건물 정면: 벽·창문 칸·기둥·그림자·실외기·담쟁이·그림 간판·광고판은 바뀔 때만 한 장으로 다시 굽는다.
// 창문 칸 그림(열림·깨짐·불 켜짐), 칸별 밝기, 그림 자산 준비가 같으면 이전 장을 그대로 쓴다. 상가 간판(빛 번짐·깜빡임)만 매번 그린다.
// 최근 FACADE_CAP장만 남긴다 (휴대폰 메모리)
const FACADE_CAP=(window.matchMedia&&matchMedia('(pointer:coarse)').matches)?48:120,facadeLive=[];let facadeCellId=0;
function studyFacadeWindows(b){
 if(b._winIdx&&b._winIdx.n===S.windows.length+S.fwindows.length)return b._winIdx;
 const m=new Map();for(const a of S.windows.concat(S.fwindows))if(a.ty===b.y1&&a.tx>b.x0&&a.tx<b.x1)m.set(flOf(a)*4096+a.tx,a);
 return b._winIdx={n:S.windows.length+S.fwindows.length,m};
}
function drawStudyFacade(b){
 const x=b.x0*TILE,y=(b.y1-b.fh+1)*TILE,w=(b.x1-b.x0+1)*TILE,h=b.fh*TILE,bi=BLD.indexOf(b),spec=STAGE.referenceBuildings[bi];
 if(!spec)return;
 const W=studyFacadeWindows(b).m,cells=[];
 for(let fl=0;fl<b.fh;fl++)for(let tx=b.x0+1;tx<b.x1;tx++){const im=studyCellImage(b,tx,fl,W.get(fl*4096+tx));if(im._fid==null)im._fid=++facadeCellId;cells.push(im._fid);}
 const ready=(cityBoardAtlas.complete?1:0)+(citySignAtlas.complete?2:0)+(citySignAtlas2.complete?4:0)+(freeCityAtlas.complete?8:0);
 const key=cells.join(',')+'|'+(b.fl||[]).map(v=>Math.round(clamp(v,0,1)*40)).join(',')+'|'+ready+'|'+STAGE.cityLife;
 let F=b._facade;
 if(!F||F.key!==key){
  if(!F){F=b._facade={c:document.createElement('canvas')};facadeLive.push(b);while(facadeLive.length>FACADE_CAP){const o=facadeLive.shift();if(o._facade){o._facade.c.width=0;o._facade=null;}}}
  const c=F.c;c.width=w;c.height=h+TILE;F.key=key;const q=c.getContext('2d');q.imageSmoothingEnabled=false;q.translate(-x,-y);  // 위로 한 칸 여유 (간판·광고판이 지붕선 위로 조금 나온다)
  q.translate(0,TILE);studyFacadeParts(q,b,x,y,w,h,bi,spec,W);
 }
 ctx.save();ctx.imageSmoothingEnabled=false;
 ctx.drawImage(F.c,x,y-TILE);
 if(STAGE.cityLife){const shut=typeof floorOpen==='function'&&b.kind==='shop'&&!floorOpen(b,0);if(shut){drawClosedShutters(b);ctx.save();ctx.globalAlpha*=0.55;drawStoreSigns(b,false);ctx.restore();/* 어두운 벽 위에 반투명으로: ctx.filter(밝기)는 간판마다 화면 전체를 다시 칠해 새벽엔 프레임이 10배 느려졌다(16→185ms) */}else drawStoreSigns(b,!DBG.neon);}  // 밤 시계(47zy): 문 닫은 가게는 셔터를 내리고 간판 불을 끈다  // 간판은 여기서 한 번만: 정면은 어둠·네온 단계 뒤(지붕 단계)에 그려지므로 빛 번짐도 여기서 같이 그린다
 b.signRects=[];ctx.restore();
}
function studyFacadeParts(q,b,x,y,w,h,bi,spec,W){
 studyWall(q,b,x,y,w,h);
 // The original 96px storeys repeat as complete three-bay units, at one
 // shared pixel scale. They are never stretched to a whole warehouse width.
 for(let fl=0;fl<b.fh;fl++)for(let tx=b.x0+1;tx<b.x1;tx++)q.drawImage(studyCellImage(b,tx,fl,W.get(fl*4096+tx)),tx*TILE,(b.y1-fl)*TILE,TILE,TILE);
 const pier=freeCityArt.frames.masonryPier.rect;
 for(let tx=b.x0;tx<=b.x1;tx+=3)q.drawImage(freeCityAtlas,...pier,tx*TILE,y,8,h);
 for(let tx=b.x0;tx<=b.x1;tx++){const l=b.fl?.[tx-b.x0]??.2;q.fillStyle=`rgba(4,8,22,${.22*(1-clamp(l,0,1))})`;q.fillRect(tx*TILE,y,TILE,h);}
 for(let fl=1;fl<b.fh;fl+=3)studyDraw(q,'aircon',x+8,(b.y1-fl)*TILE+10,32,32);
 if(bi%3===0)studyDraw(q,'ivy',x+w-30,y,24,48);
 if(spec.ad&&!(STAGE.cityLife&&b.kind==='shop'&&(b.signs?.[0]||'').trim()&&spec.ad.fl<=1))drawStudySign(b,spec.ad,q);  // 가로 상호 간판 자리(2층 아랫단)와 겹치는 그림 간판은 뺀다
 drawStudyBoards(b,'face',false,q,true);
}
function studyGround(c,ch,tx,ty){
 if(!studyReady())return false;
 if(ch==='B'||ch==='T'){const adjacent=[[1,0],[-1,0],[0,1],[0,-1]].map(([x,y])=>G[ty+y]?.[tx+x]);ch=adjacent.includes('=')?'=':',';}
 if('.Rpxrm'.includes(ch)){studyDraw(c,'pavement',tx*TILE,ty*TILE,TILE,TILE);return true;}
 if(!'=,F'.includes(ch))return false;
 studyDraw(c,ch==='='?'pavement':'alleyBrick',tx*TILE,ty*TILE,TILE,TILE);
 if(ch==='='){
  // A complete curb module includes paving and a broad curved border. Using
  // it as a 48px ground cell made walkable pavement look like a second wall.
  // Keep the purchased two-pixel edge at native scale on the road side only.
  const r=studyArt.frames.curbS.rect,road=(x,y)=>G0[y]?.[x]==='.';
  for(const [dx,dy,a]of [[0,-1,0],[1,0,Math.PI/2],[0,1,Math.PI],[-1,0,-Math.PI/2]])if(road(tx+dx,ty+dy)){
   c.save();c.translate(tc(tx),tc(ty));c.rotate(a);c.drawImage(studyAtlas,r[0],r[1],r[2],2,-TILE/2,-TILE/2,TILE,3);c.restore();
  }
 }
 return true;
}
function paintStudyRoof(c,b,w,h){
 const spec=STAGE.referenceBuildings[BLD.indexOf(b)];if(!spec)return false;
 studyRepeat(c,spec.roof,0,0,w,h,1.5);
 // Keep the purchased coping pixels, not a second procedural outline.
 const f=freeCityArt.frames.roofTerrace.rect;
 for(let x=0;x<w;x+=48){c.drawImage(freeCityAtlas,f[0]+32,f[1],32,5,x,0,48,7.5);c.drawImage(freeCityAtlas,f[0]+32,f[1]+91,32,5,x,h-7.5,48,7.5);}
 for(let y=0;y<h;y+=48){c.drawImage(freeCityAtlas,f[0],f[1]+32,5,32,0,y,7.5,48);c.drawImage(freeCityAtlas,f[0]+91,f[1]+32,5,32,w-7.5,y,7.5,48);}
 return true;
}
function drawStudyEntrance(b,e){
 if(!studyReady()||e.ny!==1)return false;
 ctx.save();ctx.imageSmoothingEnabled=false;
 for(const d of e.doors){const open=doorVisualOpen(d),x=d.tx*TILE,y=e.wallY-TILE,f=studyArt.frames.doorPanel.rect;
  studyDraw(ctx,'doorPanel',x,y,TILE,TILE);
  if(open>.02){ctx.fillStyle='#0b1420';ctx.fillRect(x+6,y+9,36,36);const leaf=Math.max(0,36*(1-open));if(leaf>0)ctx.drawImage(studyAtlas,f[0]+4,f[1]+6,24,24,x+6,y+9,leaf,36);}
  const awning=freeCityArt.frames.awningGreen?.rect;
  if(awning)ctx.drawImage(freeCityAtlas,...awning,x-6,y-15,60,20);
 }
 ctx.restore();return true;
}

function drawStudyStreetLamp(l,m,on){
 if(!studyReady()||m.kind!=='street')return false;
 // One source post per real lamp, at the physical mount, never scenery poles
 // with no switch or light. The bulb swaps with the existing circuit state.
 const x=m.ax-24,y=m.ay-91;
 studyDraw(ctx,'streetPost',x,y,48,96);
 if(on&&!l.broken)studyDraw(ctx,'streetBulb',x,y,48,24);
 return true;
}
