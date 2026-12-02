// Paused worlds keep their last frame until an asset, viewport or scene changes.
// Gameplay, tactical inspection and dialogue retain their normal frame cadence.
function createRenderDemand(){
 let revision=0,drawnRevision=-1,drawnScene=null,drawnPaused=false;
 return{
  invalidate(){revision++;drawnScene=null;},
  needsDraw(paused,scene){return !paused||!drawnPaused||scene!==drawnScene||revision!==drawnRevision;},
  didDraw(paused,scene){drawnPaused=paused;drawnScene=scene;drawnRevision=revision;}
 };
}
const worldRenderDemand=createRenderDemand();
function requestWorldRender(){worldRenderDemand.invalidate();}
function createRenderImage(){
 const image=new Image();
 // addEventListener preserves each atlas's existing onload/invalidation handler.
 image.addEventListener('load',requestWorldRender);
 image.addEventListener('error',requestWorldRender);
 return image;
}
