// Broad-phase optimization must not change who talks, cooldowns or RNG order.
const fs=require('fs'),vm=require('vm'),assert=require('assert/strict'),path=require('path');
const R=path.resolve(__dirname,'../..'),old=fs.readFileSync(path.join(R,'tests/fixtures/ambient_chats_v269.js'),'utf8');
const source=fs.readFileSync(path.join(R,'src/js/ai/search_and_speech.js'),'utf8'),current=source.slice(source.indexOf('function updateChats(dt)'),source.indexOf('\nfunction followLeader'));
function fixture(seed,code){
 let random=seed;const next=()=>{random=(Math.imul(random,1664525)+1013904223)>>>0;return random/4294967296};
 const guards=Array.from({length:180},(_,id)=>({id,x:Math.floor(next()*1200),y:Math.floor(next()*1200),fl:id%3,civ:id%3!==0,state:id%19?'PATROL':'CHECK',doomed:id%71===0,target:id%67===0,dog:id%59===0,follow:id%43===0?2:null,relight:id%41===0,sleep:id%37===0,seen:id%47===0,elite:id%31===0,staff:id%29===0,shopper:id%23===0,security:id%7===0,chatCd:id%4?next()*2-1:null,chat:id%53===0?{with:99}:null}));
 const C=vm.createContext({S:{guards,player:{fl:0},alevel:seed%5===0},STAGE:{cityLife:seed%2===0,noAmbientChats:seed%11===0},rnd:(a,b)=>a+(b-a)*next(),securityLevel:()=>seed%4,securityCrew:g=>g.security,updateTalks:()=>{},flOf:g=>g.fl||0,dist:(x,y,a,b)=>Math.hypot(x-a,y-b),setLayer:()=>{},los:(x,y,a,b)=>x<600===a<600,Math});
 const pairs=[];C.startTalk=(a,b)=>{pairs.push([a.id,b.id,Math.floor(next()*999)]);a.chat={with:b.id};b.chat={with:a.id}};
 vm.runInContext(code,C);for(let i=0;i<12;i++)vm.runInContext('updateChats(.2)',C);
 return{pairs,guards:guards.map(g=>[g.id,g.chatCd,g.chat?.with])};
}
for(let seed=1;seed<=60;seed++)assert.deepEqual(fixture(seed,current),fixture(seed,old),'dialogue ordering changed for seed '+seed);
console.log('PASS ambient chat broad phase: 60 seeded multi-floor/cooldown/security scenarios preserve pair, cooldown and RNG ordering');
