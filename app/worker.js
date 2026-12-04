// Builds the 3D surface away from the page, so the app never freezes while a planet generates.
importScripts('gen.js','blocks.js');
onmessage=e=>{const q=e.data;try{
  const P=new Planet(seedBig(q.seed),q.arch,q.terrain,q.lush);P.noCaves=!q.caves;
  const W=new World(P,q.cx-(q.size>>1),q.cz-(q.size>>1),q.size);W.generate();
  const m=buildMesh(P,W);m.id=q.id;
  postMessage(m,[m.pos.buffer,m.day.buffer,m.night.buffer,m.wp.buffer,m.wday.buffer,m.wnight.buffer,m.pp.buffer,m.pday.buffer,m.pnight.buffer]);
 }catch(err){postMessage({id:q.id,error:String(err&&err.message||err)});}};
