// Canvas ownership is explicit: dropping JS references alone can leave large
// backing stores resident until a later browser/GPU collection.
function releaseCanvas(c){if(c&&typeof c.width==='number'&&typeof c.height==='number'){c.width=0;c.height=0;}}
function canvasPixels(c){return Math.max(0,c?.width||0)*Math.max(0,c?.height||0);}
function createCanvasCache(maxPixels,maxEntries=Infinity,onEvict=()=>{}){
 const entries=new Map();let pixels=0;
 const remove=key=>{const e=entries.get(key);if(!e)return;entries.delete(key);pixels-=e.pixels;releaseCanvas(e.canvas);onEvict(key,e.canvas);};
 return{
  get(key){const e=entries.get(key);if(!e)return null;if(!canvasPixels(e.canvas)){remove(key);return null;}entries.delete(key);entries.set(key,e);return e.canvas;},
  set(key,canvas){const old=entries.get(key);if(old?.canvas===canvas){this.get(key);return canvas;}remove(key);entries.set(key,{canvas,pixels:canvasPixels(canvas)});pixels+=canvasPixels(canvas);
   // A single necessary oversized image remains usable; the next image evicts it.
   while(entries.size>1&&(pixels>maxPixels||entries.size>maxEntries))remove(entries.keys().next().value);
   return canvas;
  },
  delete(key){remove(key);},
  clear(){for(const k of [...entries.keys()])remove(k);},
  snapshot(){return{entries:entries.size,pixels,bytes:pixels*4,maxPixels,maxEntries};}
 };
}
