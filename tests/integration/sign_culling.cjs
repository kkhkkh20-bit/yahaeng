const fs=require('fs'),vm=require('vm'),assert=require('assert/strict'),path=require('path');
const s=fs.readFileSync(path.resolve(__dirname,'../../src/js/47c_city_life.js'),'utf8'),start=s.indexOf('function drawStoreSigns('),end=s.indexOf('\n}',start)+2;
let rect=[0,0,100,100],paints=0,saves=0;
const ctx={save(){saves++},restore(){},fillRect(){paints++},fillText(){paints++},strokeRect(){paints++}},C=vm.createContext({ctx,viewRect:()=>rect,TILE:48,signHash:()=>0,signStyle:()=>({bg:'#000000',fg:'#ffffff',ac:'#ffffff'}),SIGN_SUB:['24시'],signSub:()=>'24시',STAGE:{},UI_FONT_FAMILY:'sans-serif',hexRgb:()=> '255,255,255',uiFont:n=>n+'px sans-serif',Math});
vm.runInContext(s.slice(start,end),C);C.shop={kind:'shop',fh:1,x0:0,x1:24,y1:50,signs:['상점']};
rect=[0,1500,100,100];vm.runInContext('drawStoreSigns(shop,true)',C);assert.equal(saves,0,'far sign incurs canvas work because the building is wide');
rect=[0,50*48-72,100,4];vm.runInContext('drawStoreSigns(shop,true)',C);assert(paints>0,'upper glow of a one-floor sign was culled');
paints=0;C.shop.fh=6;C.shop.signs.push('노래방');rect=[1100,(50-6+1)*48-8,150,18];vm.runInContext('drawStoreSigns(shop,true)',C);assert(paints>0,'upper projecting sign disappeared');
console.log('PASS store sign culling: offscreen wide shops skip canvas work; one-floor glow and upper projecting signs remain visible');
