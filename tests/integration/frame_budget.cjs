// Frame work budget and off-frame decoded image cache (runtime/frame_work.js, runtime/decoded_images.js).
const fs=require('fs'),vm=require('vm'),assert=require('assert/strict'),path=require('path');
const read=p=>fs.readFileSync(path.resolve(__dirname,'../../src/js',p),'utf8');
(async()=>{
 let clock=0;const C=vm.createContext({console,Map,Set,Promise,performance:{now:()=>clock},window:{matchMedia:()=>({matches:false})},matchMedia:()=>({matches:false})});
 vm.runInContext(read('runtime/frame_work.js'),C);vm.runInContext(read('runtime/decoded_images.js'),C);
 // one budget for every kind of heavy one-off work in a frame
 C.tick=ms=>{clock+=ms;return 'done'};
 vm.runInContext('var W=createFrameWork(4,()=>performance.now());W.begin();',C);
 assert.equal(vm.runInContext('W.can()',C),true);
 assert.equal(vm.runInContext('W.run(()=>tick(3))',C),'done');assert.equal(vm.runInContext('W.can()',C),true,'3 ms of 4 used: one more job may start');
 vm.runInContext('W.run(()=>tick(3))',C);assert.equal(vm.runInContext('W.can()',C),false,'budget spent: a second kind of work must wait');
 assert.throws(()=>vm.runInContext('W.run(()=>{tick(2);throw new Error("x")})',C));assert.equal(vm.runInContext('W.spent',C),8,'time of a failed job is still charged');
 vm.runInContext('W.begin()',C);assert.equal(vm.runInContext('W.can()',C),true,'a new frame restores the budget');
 // decoded images: asynchronous, bounded by pixels, least recently used first, pinned entries stay
 const closed=[],jobs=[];C.closed=closed;
 C.decode=img=>new Promise((ok,no)=>jobs.push({img,ok:()=>ok({name:img.name,close(){closed.push(img.name)}}),no}));
 vm.runInContext('var ready=[];var D=createDecodedImages(100,{decode,now:()=>performance.now(),onReady:(k,pin)=>ready.push(k.name+(pin?"!":""))});',C);
 const img=(name,w,h)=>({name,width:w,height:h});C.a=img('a',10,5);C.b=img('b',10,5);C.c=img('c',10,5);C.car=img('car',10,6);
 const flush=()=>new Promise(r=>setImmediate(r));
 assert.equal(vm.runInContext('D.get(a,a)',C),null,'not decoded yet: caller must wait, never decode in the frame');
 assert.equal(vm.runInContext('D.pending(a)',C),true);assert.equal(vm.runInContext('D.get(a,a)',C),null);assert.equal(jobs.length,1,'one decode per image');
 jobs[0].ok();await flush();assert.equal(vm.runInContext('D.get(a,a).name',C),'a');assert.deepEqual([...C.ready],['a']);
 clock+=1;vm.runInContext('D.get(car,car,{pin:true})',C);jobs[1].ok();await flush();
 clock+=1;vm.runInContext('D.get(b,b)',C);jobs[2].ok();await flush();
 assert.deepEqual([...C.ready],['a','car!','b'],'only a pinned image is reported as pinned (it alone asks for a redraw)');
 assert.equal(vm.runInContext('D.snapshot().pixels',C),110,'over budget only by the pinned image');assert.deepEqual(closed,['a'],'oldest unpinned image closed first');
 clock+=1;vm.runInContext('D.get(c,c)',C);jobs[3].ok();await flush();
 assert.deepEqual(closed,['a','b']);assert.equal(vm.runInContext('D.get(car,car).name',C),'car','pinned atlas was evicted');
 assert.equal(vm.runInContext('D.get(a,a)',C),null,'evicted image is decoded again off the frame');jobs[4].no();await flush();
 assert.equal(vm.runInContext('D.get(a,a)===a',C),true,'failed decode falls back to the element');
 const P=vm.createContext({console,Map,Set,Promise,performance:{now:()=>0},window:{}});vm.runInContext(read('runtime/decoded_images.js'),P);P.x=img('x',1,1);
 assert.equal(vm.runInContext('decodedImages.get(x,x)===x',P),true,'without createImageBitmap the element is used as before');
 console.log('PASS frame budget and decoded images: shared budget, async decode, pixel LRU, pinned atlas, failure and no-support fallback');
})().catch(e=>{console.error(e);process.exit(1)});
