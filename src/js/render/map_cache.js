// Static map rendering and bounded, disposable scene canvases.
let mapC=null,ugC=null,ventC=null,S_ugC=null;
// 큰 지도 그림(가로 4000px 넘는 것도 있다)은 휴대폰 그래픽 칩이 한 장으로 못 다뤄 매 프레임 느린 길로 그려졌다.
// 1024px 조각으로 나눠 두고, 화면에 걸친 조각만 그린다
const BIG_T = 1024, COARSE_RENDER_CACHE=!!(window.matchMedia&&matchMedia('(pointer:coarse)').matches);
// 큰 지도: 전체를 한 장(수억 바이트)에 그린 뒤 자르지 않고, BIG_T 조각마다 그 범위(+한 칸 여유)만 바로 그린다.
// 큰 도시(232×199칸)는 한 장이 11000×9500px라 휴대폰에서는 캔버스 한도를 넘고, 데스크톱도 처음 그릴 때 오래 멈춘다
// 그림 자산이 준비될 때마다 바닥 지도를 바로 다시 굽지 않고, 표시만 해 두었다가 다음 그리기 시작에 한 번만 굽는다
let mapRebuildWanted = false;
function requestMapRebuild() { if(!mapRebuildWanted)invalidateFloorCanvases();mapRebuildWanted = true;requestWorldRender(); }
function flushMapRebuild(){
 if(!mapRebuildWanted||!G)return;const L=CUR_F;
 try{setLayer(0);const next=renderMapBig();releaseBigCanvas(mapC);mapC=next;invalidateFloorCanvases();mapRebuildWanted=false;}finally{setLayer(L);}
}
function renderMapBig() {
  const Wp = MW * TILE, Hp = MH * TILE;
  if (Wp * Hp <= 4096 * 4096) return bigify(renderMap());
  return lazyBig(Wp, Hp, (px0, py0, w, h) => {
    const x0 = Math.max(0, Math.floor(px0 / TILE) - 1), y0 = Math.max(0, Math.floor(py0 / TILE) - 1), x1 = Math.min(MW - 1, Math.ceil((px0 + w) / TILE)), y1 = Math.min(MH - 1, Math.ceil((py0 + h) / TILE));
    const L = CUR_F; let c; try { setLayer(0); c = renderMap({ x0, y0, x1, y1, marks: true }); } finally { setLayer(L); }
    const t = document.createElement('canvas'); t.width = w; t.height = h;
    t.getContext('2d').drawImage(c, px0 - x0 * TILE, py0 - y0 * TILE, w, h, 0, 0, w, h); c.width = c.height = 0; return t;
  }, true);
}
// 큰 그림을 조각마다 처음 보일 때 굽고, 최근에 쓴 조각 LAZY_CAP장만 남긴다.
// 큰 도시를 한꺼번에 구우면 캔버스가 5억 픽셀을 넘어 휴대폰(특히 아이폰 사파리)이 탭을 강제로 닫는다
const LAZY_CAP=COARSE_RENDER_CACHE?14:40;
// strips: 미리 굽기를 조각 하나 통째가 아니라 BIG_STRIP 높이 띠로 나눠 프레임마다 한 띠씩 굽는다 (바닥 지도만).
// 달리다 새 조각에 닿을 때 한 장(1024px)을 한 프레임에 굽느라 60~70ms씩 세 번 연달아 멈칫하던 것. 화면에 바로 필요하면 남은 띠를 그 자리에서 마저 굽는다
const BIG_STRIP = 128; let bigStripT = -1;   // bigStripT: 이번 프레임에 띠를 구웠다 (사람 그림 칠하기가 같은 프레임에 겹치지 않게)
function lazyBig(Wp, Hp, bake, strips) {
  const T = BIG_T, nx = Math.ceil(Wp / T), ny = Math.ceil(Hp / T);
  return { big: true, lazy: true, width: Wp, height: Hp, nx, ny, tiles: new Array(nx * ny).fill(null), live: [], part: null,
    install(k, t) { const L = this.live; this.tiles[k] = t; L.push(k);
      const V=bigViewTiles(this),limit=Math.max(LAZY_CAP,V.size);
      while (L.length > limit) { const at=L.findIndex(o=>o!==k&&!V.has(o)); const o=L.splice(at<0?0:at,1)[0], c=this.tiles[o]; if(c)c.width=c.height=0;this.tiles[o]=null; }
      return t; },
    stripStep(k) {   // 띠 하나를 굽는다. 다 구웠으면 조각을 넣고 true
      const i = k % nx, j = (k / nx) | 0, w = Math.min(T, Wp - i * T), h = Math.min(T, Hp - j * T);
      let P = this.part; if (!P || P.k !== k) { if (P) P.c.width = P.c.height = 0; P = this.part = { k, y: 0, c: document.createElement('canvas') }; P.c.width = w; P.c.height = h; }
      if (typeof S !== 'undefined' && S) bigStripT = S.t;
      const sh = Math.min(BIG_STRIP, h - P.y), c = bake(i * T, j * T + P.y, w, sh); P.c.getContext('2d').drawImage(c, 0, P.y); c.width = c.height = 0; P.y += sh;
      if (P.y < h) return false; this.part = null; this.install(k, P.c); return true; },
    prefetch(k) { if (this.disposed || this.tiles[k]) return true; if (!strips) { this.get(k); return true; } return this.stripStep(k); },
    get(k) { if(this.disposed)return null;let t = this.tiles[k]; const L = this.live;
      if (t) { const i = L.indexOf(k); if (i >= 0 && i !== L.length - 1) { L.splice(i, 1); L.push(k); } return t; }
      if (strips && this.part && this.part.k === k) { while (!this.stripStep(k)); return this.tiles[k]; }   // 반쯤 구운 조각: 남은 띠만
      const i = k % nx, j = (k / nx) | 0; return this.install(k, bake(i * T, j * T, Math.min(T, Wp - i * T), Math.min(T, Hp - j * T))); } };
}
// Keep the displayed tiles resident. A wide driving view may need more than the
// walking budget; the allowance follows the visible working set, not the city.
function bigViewTiles(B,margin=60){
  const [vx,vy,vw,vh]=viewRect(margin),out=new Set();
  for(let y=Math.max(0,Math.floor(vy/BIG_T));y<=Math.min(B.ny-1,Math.floor((vy+vh)/BIG_T));y++)
    for(let x=Math.max(0,Math.floor(vx/BIG_T));x<=Math.min(B.nx-1,Math.floor((vx+vw)/BIG_T));x++)out.add(y*B.nx+x);
  return out;
}
// 화면 둘레(반 조각 여유)에서 아직 안 구운 조각을 한 프레임에 하나만 미리 굽는다: 달리다 새 조각에서 멈칫하지 않게
function prefetchBig(B) {
  if (!B || !B.lazy) return;
  const visible=bigViewTiles(B);
  // Prefetch is optional: never trade a visible tile for one outside the view.
  const near=bigViewTiles(B,BIG_T/2);
  if(B.live.length>=Math.max(LAZY_CAP,visible.size)&&B.live.every(k=>near.has(k)))return;
  if (B.part && near.has(B.part.k)) { B.prefetch(B.part.k); return; }   // 굽던 조각부터 마저
  const [vx, vy, vw, vh] = viewRect(BIG_T / 2), T = BIG_T;
  for (let j = Math.max(0, Math.floor(vy / T)); j <= Math.min(B.ny - 1, Math.floor((vy + vh) / T)); j++)
    for (let i = Math.max(0, Math.floor(vx / T)); i <= Math.min(B.nx - 1, Math.floor((vx + vw) / T)); i++) if (!B.tiles[j * B.nx + i]) { B.prefetch(j * B.nx + i); return; }
}
// 큰 도시 지붕 그림: 건물 수백 채를 시작할 때 다 굽지 않고(약 80MB), 처음 쓸 때 굽고 최근 ROOF_CAP채만 남긴다
const ROOF_CAP=COARSE_RENDER_CACHE?70:160,roofLive=[];
// Roof props cover the whole building canvas too. Bound their pixels as well
// as their count, and remove the building's reference when a canvas is evicted.
const roofPropCache=createCanvasCache(1024*1024*(COARSE_RENDER_CACHE?4:8),COARSE_RENDER_CACHE?24:48,(b,c)=>{if(b.cityPropsC===c)b.cityPropsC=null;});
function dropCityRoofProps(b){roofPropCache.delete(b);releaseCanvas(b.cityPropsC);b.cityPropsC=null;}
function lazyRoof(b, i) {
  let c = null;
  Object.defineProperty(b, 'roofC', { configurable: true, enumerable: true,
    get() { const at=roofLive.indexOf(b);if(at>=0)roofLive.splice(at,1);if(!c)c=buildRoofCanvas(b,i);roofLive.push(b);while(roofLive.length>ROOF_CAP){const o=roofLive.shift();if(o!==b)o.dropRoof();}return c; },
    set(v) { c = v; } });
  b.dropRoof = () => { releaseCanvas(c);c=null;dropCityRoofProps(b); };
}
// 하수도 · 환풍구 그림: 칸이 하나도 없으면 그리지 않고, 큰 지도면 조각마다 필요할 때 굽는다
function bigLayer(render, has) {
  let any = false; for (let ty = 0; ty < MH && !any; ty++) for (let tx = 0; tx < MW; tx++) if (has(tx, ty)) { any = true; break; }
  if (!any) return null;
  const Wp = MW * TILE, Hp = MH * TILE;
  if (Wp * Hp <= 4096 * 4096) return bigify(render());
  return lazyBig(Wp, Hp, (px0, py0, w, h) => render({ px0, py0, w, h }));
}
const bigSewers = () => bigLayer(renderSewers, (x, y) => ugAt(x, y)), bigVents = () => bigLayer(renderVents, (x, y) => ventAt(x, y));
function bigify(c) {
  if (!c) return c; const T = BIG_T, nx = Math.ceil(c.width / T), ny = Math.ceil(c.height / T), tiles = [];
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const w = Math.min(T, c.width - i * T), h = Math.min(T, c.height - j * T), t = document.createElement('canvas'); t.width = w; t.height = h;
    t.getContext('2d').drawImage(c, i * T, j * T, w, h, 0, 0, w, h); tiles.push(t);
  }
  const B = { big: true, width: c.width, height: c.height, nx, ny, tiles }; c.width = c.height = 1; return B;
}
// 큰 그림의 (sx,sy,sw,sh) 부분을 (dx,dy,dw,dh) 에 그린다. 생략하면 전체를 제자리에
function drawBig(x, B, sx = 0, sy = 0, sw = B.width, sh = B.height, dx = sx, dy = sy, dw = sw, dh = sh) {
  if (!B||B.disposed) return; if (!B.big) { x.drawImage(B, sx, sy, sw, sh, dx, dy, dw, dh); return; }
  const kx = dw / sw, ky = dh / sh, T = BIG_T;
  const x0 = Math.max(0, sx), y0 = Math.max(0, sy), x1 = Math.min(B.width, sx + sw), y1 = Math.min(B.height, sy + sh); if (x1 <= x0 || y1 <= y0) return;
  for (let j = Math.floor(y0 / T); j <= Math.floor((y1 - 1) / T); j++) for (let i = Math.floor(x0 / T); i <= Math.floor((x1 - 1) / T); i++) {
    const t = B.lazy ? B.get(j * B.nx + i) : B.tiles[j * B.nx + i];if(!t)continue;const tx0 = Math.max(x0, i * T), ty0 = Math.max(y0, j * T), tx1 = Math.min(x1, i * T + t.width), ty1 = Math.min(y1, j * T + t.height);
    if (tx1 <= tx0 || ty1 <= ty0) continue;
    x.drawImage(t, tx0 - i * T, ty0 - j * T, tx1 - tx0, ty1 - ty0, dx + (tx0 - sx) * kx, dy + (ty0 - sy) * ky, (tx1 - tx0) * kx, (ty1 - ty0) * ky);
  }
}
// Floor images use the same budget on every invalidation path. The public
// dictionary stays compatible with checkpoint serialization and inspection.
const floorCanvasPools=new WeakMap(),FLOOR_CACHE_PIXELS=1024*1024*(COARSE_RENDER_CACHE?8:16),FLOOR_CACHE_COUNT=COARSE_RENDER_CACHE?8:16;
function floorCanvasPool(){
 const values=S.floorC||(S.floorC={});let pool=floorCanvasPools.get(values);
 if(!pool){pool=createCanvasCache(FLOOR_CACHE_PIXELS,FLOOR_CACHE_COUNT,k=>{delete values[k];});floorCanvasPools.set(values,pool);for(const[k,c]of Object.entries(values))if(canvasPixels(c))pool.set(k,c);}
 return pool;
}
function invalidateFloorCanvases(state=S){
 if(!state)return;const values=state.floorC;if(values){const pool=floorCanvasPools.get(values);if(pool)pool.clear();else for(const c of Object.values(values))releaseCanvas(c);}
 state.floorC={};requestWorldRender();
}
function releaseBigCanvas(B){
 if(!B)return;
 if(!B.big){releaseCanvas(B);return;}
 for(const c of B.tiles)releaseCanvas(c);
 B.tiles.fill(null);if(B.live)B.live.length=0;B.disposed=true;
}
function resetSceneCanvasCaches(){
 invalidateFloorCanvases();
 for(const B of [mapC,ugC,ventC,S_ugC])releaseBigCanvas(B);
 mapC=ugC=ventC=S_ugC=null;mapRebuildWanted=false;
 for(const b of BLD){if(b.dropRoof)b.dropRoof();else releaseCanvas(b.roofC);dropCityRoofProps(b);releaseCanvas(b._facade?.c);b._facade=null;}
 roofPropCache.clear();
 for(const b of roofLive)b.dropRoof();roofLive.length=0;
 for(const b of facadeLive){releaseCanvas(b._facade?.c);b._facade=null;}facadeLive.length=0;
 invalidateStaticLightCache();lampFieldCache=new WeakMap();
}
function renderCacheInfo(){
 const buffers=[mapC,ugC,ventC,S_ugC].filter(Boolean),pixels=buffers.reduce((n,b)=>n+(b.big?b.tiles.reduce((p,c)=>p+canvasPixels(c),0):canvasPixels(b)),0);
 return{maps:{pixels,bytes:pixels*4},floors:S?floorCanvasPool().snapshot():null,roofs:roofLive.length,roofProps:roofPropCache.snapshot(),facades:facadeLive.length};
}
