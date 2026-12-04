// Shared by the page and the 3D worker: block colours and building the surface mesh.
const COL={stone:0x7d7d7d,deepslate:0x4d4d52,bedrock:0x3a3a3a,dirt:0x8a623f,grass_block:0x8a623f,sand:0xdcd3a1,mud:0x3d393d,mycelium:0x6e6166,
 snow_block:0xeef6f8,packed_ice:0x8fb5f5,blue_ice:0x76a9fb,gravel:0x847f7d,water:0x3f76e4,mushroom_stem:0xcdc6ba,stripped_cherry_log:0xdc9ca4,cherry_log:0x3c2531,
 stripped_warped_stem:0x3a9891,stripped_birch_log:0xc6b27c,bamboo_block:0x80913a,calcite:0xdfe0dc,quartz_pillar:0xebe5de,mangrove_log:0x553f2a,
 'biomesoplenty:magic_log':0x3e4d9c,'biomesoplenty:jacaranda_log':0x8b7168,'biomesoplenty:willow_log':0x5b6445,cherry_leaves:0xe7a6d2,flowering_azalea_leaves:0x7f8b4e,
 azalea_leaves:0x5e7b2e,warped_wart_block:0x17a5a1,purpur_block:0xa97ea9,'biomesoplenty:jacaranda_leaves':0x9d74d6,'biomesoplenty:magic_leaves':0x3aa0e2,
 'biomesoplenty:rainbow_birch_leaves':0xd98dca,'biomesoplenty:snowblossom_leaves':0xf4e0ef,shroomlight:0xf29f50,pearlescent_froglight:0xf1e3e8,ochre_froglight:0xf8e6a2,
 verdant_froglight:0xd5ecca,sea_lantern:0xb0cdc3,amethyst_block:0x8763c2,glowstone:0xd5a45e,'biomesoplenty:glowshroom_block':0x2fa2e2,'biomesoplenty:rose_quartz_block':0xebb6c5,
 crimson_stem:0x5d1b1b,warped_stem:0x30605f,stripped_crimson_stem:0x8c3055,bone_block:0xe2decb,muddy_mangrove_roots:0x47413b,'biomesoplenty:umbran_log':0x3e3348,
 'biomesoplenty:dead_log':0x6c5f53,nether_wart_block:0x742b2b,red_mushroom_block:0xc9302e,brown_mushroom_block:0x967052,slime_block:0x74c363,moss_block:0x5a6f2e,
 sculk:0x0d2b34,'biomesoplenty:toadstool_block':0xd75b3b,'biomesoplenty:umbran_leaves':0x6f5b8b,magma_block:0x8f401f,sculk_catalyst:0x1a4a48,
 white_terracotta:0xd2b3a2,light_blue_terracotta:0x726e8b,polished_diorite:0xc1c1c2,allium:0xb979e1,blue_orchid:0x2ba7e1,cornflower:0x476ce1,azure_bluet:0xd7e1e9,
 oxeye_daisy:0xe9e9d1,torchflower:0xf1a121,lily_of_the_valley:0xf1f1f1,lilac:0xb590be,peony:0xe7b1d9,'biomesoplenty:glowflower':0x70d9f1,'biomesoplenty:wildflower':0xd991e9,
 'biomesoplenty:violet':0x8b53d9,'biomesoplenty:lavender':0xb89be1,'biomesoplenty:pink_daffodil':0xf1a9d9,crimson_roots:0x8b1d2d,warped_roots:0x17a191,nether_sprouts:0x16a18b,
 red_mushroom:0xd13131,brown_mushroom:0x9b7151,warped_fungus:0x2ba18b,crimson_fungus:0xa12121,dead_bush:0x8b6b35,'biomesoplenty:toadstool':0xd9513b,
 'biomesoplenty:glowshroom':0x3ba1e9,'biomesoplenty:wilted_lily':0x7b7b6b,'biomesoplenty:burning_blossom':0xf16121,'biomesoplenty:icy_iris':0x91c9f1};
const TOP={grass_block:'grass',mycelium:0x766a70,snow_block:0xf4fbfc};
const FOLIAGE=new Set(['oak_leaves','jungle_leaves','acacia_leaves','mangrove_leaves','biomesoplenty:flowering_oak_leaves']);
const GRASSY=new Set(['short_grass','fern','tall_grass','large_fern']);
const GLOW=new Set(['shroomlight','pearlescent_froglight','ochre_froglight','verdant_froglight','sea_lantern','glowstone','biomesoplenty:glowshroom_block','magma_block','sculk_catalyst','biomesoplenty:glowflower','biomesoplenty:glowshroom','biomesoplenty:burning_blossom']);
function seedBig(s){s=String(s).trim();if(/^-?\d+$/.test(s))return BigInt.asIntN(64,BigInt(s));let h=0n;for(const ch of s)h=BigInt.asIntN(64,h*31n+BigInt(ch.charCodeAt(0)));return h;}
function blockColor(P,id,x,z){if(id==='grass_block')return P.pal.grassAt(x,z);if(FOLIAGE.has(id))return P.pal.foliageAt(x,z);
 if(GRASSY.has(id.replace('#top','')))return P.pal.grassAt(x,z);if(id==='water')return P.pal.water;return COL[id.replace('#top','')]??0xff00ff;}
const FACES=[[[0,1,0],1.0,[[0,1,0],[0,1,1],[1,1,1],[1,1,0]]],[[0,-1,0],0.5,[[0,0,0],[1,0,0],[1,0,1],[0,0,1]]],[[1,0,0],0.8,[[1,0,0],[1,1,0],[1,1,1],[1,0,1]]],
 [[-1,0,0],0.8,[[0,0,0],[0,0,1],[0,1,1],[0,1,0]]],[[0,0,1],0.66,[[0,0,1],[1,0,1],[1,1,1],[0,1,1]]],[[0,0,-1],0.66,[[0,0,0],[0,1,0],[1,1,0],[1,0,0]]]];
/** Builds day and night vertex colours at once, so switching day/night needs no rebuild. */
function buildMesh(P,W){const ox=W.x0+W.n/2,oz=W.z0+W.n/2,A={pos:[],day:[],night:[],wp:[],wday:[],wnight:[],pp:[],pday:[],pnight:[]};
 const solid=(x,y,z)=>{if(!W.inside(x,z))return false;const v=W.get(x,y,z);return v!==null&&v!=='water'&&!isPlant(v);};
 const tints=(c,id,k)=>{const r=(c>>16&255)/255,g=(c>>8&255)/255,b=(c&255)/255;const d=[r*k,g*k,b*k];
  const n=GLOW.has(id)?d:[(r*0.24+0.012)*k,(g*0.26+0.018)*k,(b*0.34+0.04)*k];return [d,n];};
 let sumY=0,cnt=0;
 for(const [key,id] of W.m){if(!id)continue;const c1=key.indexOf(','),c2=key.indexOf(',',c1+1);const x=+key.slice(0,c1),y=+key.slice(c1+1,c2),z=+key.slice(c2+1),lx=x-ox,lz=z-oz;
  if(isPlant(id)){const [d,n]=tints(blockColor(P,id,x,z),id.replace('#top',''),1);const top=id.endsWith('#top'),h=top||!DOUBLE.has(id)?0.85:1;
   for(const q of [[[0.15,0,0.15],[0.85,0,0.85],[0.85,h,0.85],[0.15,h,0.15]],[[0.85,0,0.15],[0.15,0,0.85],[0.15,h,0.85],[0.85,h,0.15]]])
    for(const i of [0,1,2,0,2,3]){A.pp.push(lx+q[i][0],y+q[i][1],lz+q[i][2]);A.pday.push(d[0],d[1],d[2]);A.pnight.push(n[0],n[1],n[2]);}continue;}
  if(id==='water'){const a=W.get(x,y+1,z);if(a===null||isPlant(a)){const [d,n]=tints(P.pal.water,'water',1);
    for(const v of [[0,0.9,0],[0,0.9,1],[1,0.9,1],[0,0.9,0],[1,0.9,1],[1,0.9,0]]){A.wp.push(lx+v[0],y+v[1],lz+v[2]);A.wday.push(d[0],d[1],d[2]);A.wnight.push(n[0],n[1],n[2]);}}continue;}
  const jitter=0.94+((x*73856093^y*19349663^z*83492791)>>>0)%1000/8000;
  for(const [dv,sh,cs] of FACES){if(dv[1]===-1&&y<=W.floor)continue;if(solid(x+dv[0],y+dv[1],z+dv[2]))continue;
   let c;if(dv[1]===1){const t=TOP[id];c=t==='grass'?P.pal.grassAt(x,z):t??blockColor(P,id,x,z);sumY+=y;cnt++;}else c=blockColor(P,id,x,z);
   const [d,n]=tints(c,id,(dv[1]===1||GLOW.has(id)?1:sh)*jitter);
   for(const i of [0,1,2,0,2,3]){A.pos.push(lx+cs[i][0],y+cs[i][1],lz+cs[i][2]);A.day.push(d[0],d[1],d[2]);A.night.push(n[0],n[1],n[2]);}}}
 const out={sumY,cnt,n:W.n};for(const k of Object.keys(A))out[k]=new Float32Array(A[k]);return out;}
