// Extension hooks (runtime/hooks.js): same order as nested overrides, and every registered name is wired in 47zz0_city_extend.js.
const fs=require('fs'),vm=require('vm'),assert=require('assert/strict'),path=require('path');
const src=path.resolve(__dirname,'../../src/js'),code=fs.readFileSync(path.join(src,'runtime/hooks.js'),'utf8');
const C=vm.createContext({Map,Set,Object,Error,TypeError});vm.runInContext(code+';globalThis.make=createHooks',C);
// the registry against hand-nested overrides, registered in the same order
const run=useHooks=>{const log=[];let f=(a,b)=>{log.push('base '+a+b);return a+b};
 const layers=[['after',(a)=>log.push('A1 '+a)],['around',(next,a,b)=>{log.push('R<');const r=next(a+1,b);log.push('R>');return r*2}],['before',(a,b)=>log.push('B '+a+b)],['map',(r,a)=>{log.push('M '+r);return r+a}],['after',(a,b)=>log.push('A2 '+b)]];
 if(useHooks){const H=C.make();for(const[k,fn]of layers)H[k]('f',fn);f=H.extend('f',f);}
 else for(const[k,fn]of layers){const g=f;f=k==='after'?(...x)=>{const r=g(...x);fn(...x);return r}:k==='before'?(...x)=>{fn(...x);return g(...x)}:k==='map'?(...x)=>fn(g(...x),...x):(...x)=>fn(g,...x);}
 return{r:f(3,4),log};};
assert.deepEqual(run(true),run(false));
const H=C.make();const f=H.extend('late',()=>1);H.map('late',r=>r+1);assert.equal(f(),2,'registration after wiring is still used');
H.after('missing',()=>{});assert.deepEqual([...H.unconnected()],['missing']);assert.throws(()=>H.extend('late',()=>1),/두 번/);assert.throws(()=>H.after('x'),/함수/);
// source: nobody forgets the wiring, nobody goes back to overriding
const files=[];(function walk(d){for(const e of fs.readdirSync(d,{withFileTypes:true})){const p=path.join(d,e.name);if(e.isDirectory())walk(p);else if(p.endsWith('.js'))files.push(p);}})(src);
const used=new Set(),wired=new Set();for(const p of files){const s=fs.readFileSync(p,'utf8').replace(/^\s*\/\/.*$/gm,'');   // 주석 줄은 빼고
 for(const m of s.matchAll(/cityHooks\.(?:before|after|map|around)\('(\w+)'/g))used.add(m[1]);
 for(const m of s.matchAll(/^(\w+) = cityHooks\.extend\('(\w+)', (\w+)\)/gm)){assert(m[1]===m[2]&&m[2]===m[3],'mismatched wiring '+m[0]);wired.add(m[1]);}
 const o=s.match(/(?:const|let) (\w+) = (\w+); ?\2 = (?:async )?(?:function|\()/);assert(!o,`${path.relative(src,p)} overrides ${o&&o[2]}: register it with cityHooks instead`);}
assert.deepEqual([...used].filter(n=>!wired.has(n)),[],'registered but not wired');assert.deepEqual([...wired].filter(n=>!used.has(n)),[],'wired but unused');
console.log(`PASS hooks: nested-override order, late registration, ${wired.size} wired extension points, no overrides left`);
