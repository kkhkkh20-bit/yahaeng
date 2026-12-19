const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
class FakeImage{
 constructor(){this.events={};}
 addEventListener(type,fn){(this.events[type]||=[]).push(fn);}
 emit(type){for(const fn of this.events[type]||[])fn();this['on'+type]?.();}
}
const C=vm.createContext({Image:FakeImage});
vm.runInContext(fs.readFileSync('src/js/runtime/render_demand.js','utf8'),C);
vm.runInContext('var demand=createRenderDemand(),scene={},nextScene={};',C);
const run=code=>vm.runInContext(code,C);
assert(run('demand.needsDraw(true,scene)'));
run('demand.didDraw(true,scene)');
for(let i=0;i<180;i++)assert.equal(run('demand.needsDraw(true,scene)'),false);
run('demand.invalidate();demand.invalidate()');assert(run('demand.needsDraw(true,scene)'));
run('demand.didDraw(true,scene)');assert.equal(run('demand.needsDraw(true,scene)'),false);
assert(run('demand.needsDraw(true,nextScene)'),'new paused scene did not redraw');
assert(run('demand.needsDraw(false,scene)'),'resume did not redraw');
run('demand.didDraw(false,scene)');assert(run('demand.needsDraw(true,scene)'),'entering pause must settle one frame');
run('var image=createRenderImage(),loaded=0;image.onload=()=>loaded++;worldRenderDemand.didDraw(true,scene);image.emit("load")');
assert.equal(C.loaded,1,'render listener replaced the original atlas callback');assert(run('worldRenderDemand.needsDraw(true,scene)'));
run('worldRenderDemand.didDraw(true,scene);image.emit("error")');assert(run('worldRenderDemand.needsDraw(true,scene)'));
console.log('PASS render demand: paused frames settle, invalidations coalesce, scene/resume redraw, delayed image callbacks preserved');
