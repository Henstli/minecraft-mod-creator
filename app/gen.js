// ===== Port of the Nomad planet generator (Minecraft/Java maths) =====
const MASK48=(1n<<48n)-1n, MULT=0x5DEECE66Dn;
const L=x=>BigInt.asIntN(64,BigInt(x)), U=x=>BigInt.asUintN(64,x);
class JRandom{
  constructor(seed){this.s=(L(seed)^MULT)&MASK48;}
  next(bits){this.s=(this.s*MULT+0xBn)&MASK48;return Number(BigInt.asIntN(32,this.s>>BigInt(48-bits)));}
  nextInt(b){ if((b&(b-1))===0) return Number((BigInt(b)*BigInt(this.next(31)))>>31n);
    let i,j; do{i=this.next(31);j=i%b;}while(i-j+(b-1)>2147483647); return j;}
  nextDouble(){return (this.next(26)*134217728+this.next(27))*1.1102230246251565e-16;}
  nextFloat(){return this.next(24)/16777216;}
  nextBoolean(){return this.next(1)!==0;}
}
const GRAD=[[1,1,0],[-1,1,0],[1,-1,0],[-1,-1,0],[1,0,1],[-1,0,1],[1,0,-1],[-1,0,-1],[0,1,1],[0,-1,1],[0,1,-1],[0,-1,-1],[1,1,0],[0,-1,1],[-1,1,0],[0,-1,-1]];
const S3=Math.sqrt(3),F2=0.5*(S3-1),G2=(3-S3)/6;
class Simplex{
  constructor(r){r.nextDouble();r.nextDouble();r.nextDouble();const p=new Int32Array(512);
    for(let i=0;i<256;i++)p[i]=i;
    for(let i=0;i<256;i++){const j=r.nextInt(256-i),k=p[i];p[i]=p[j+i];p[j+i]=k;}
    this.p=p;}
  P(i){return this.p[i&255];}
  c(g,x,y,z,o){let d=o-x*x-y*y-z*z;if(d<0)return 0;d*=d;const G=GRAD[g];return d*d*(G[0]*x+G[1]*y+G[2]*z);}
  v2(x,y){const d=(x+y)*F2,i=Math.floor(x+d),j=Math.floor(y+d),e=(i+j)*G2,h=x-(i-e),k=y-(j-e);
    let l,m;if(h>k){l=1;m=0}else{l=0;m=1}
    const n=h-l+G2,o=k-m+G2,q=h-1+2*G2,r=k-1+2*G2,s=i&255,t=j&255;
    const u=this.P(s+this.P(t))%12,v=this.P(s+l+this.P(t+m))%12,w=this.P(s+1+this.P(t+1))%12;
    return 70*(this.c(u,h,k,0,0.5)+this.c(v,n,o,0,0.5)+this.c(w,q,r,0,0.5));}
  v3(x,y,z){const e=(x+y+z)/3,i=Math.floor(x+e),j=Math.floor(y+e),k=Math.floor(z+e),g=(i+j+k)/6;
    const o=x-(i-g),p=y-(j-g),q=z-(k-g);let r,s,t,u,v,w;
    if(o>=p){if(p>=q){r=1;s=0;t=0;u=1;v=1;w=0}else if(o>=q){r=1;s=0;t=0;u=1;v=0;w=1}else{r=0;s=0;t=1;u=1;v=0;w=1}}
    else{if(p<q){r=0;s=0;t=1;u=0;v=1;w=1}else if(o<q){r=0;s=1;t=0;u=0;v=1;w=1}else{r=0;s=1;t=0;u=1;v=1;w=0}}
    const G3=1/6,x1=o-r+G3,y1=p-s+G3,z1=q-t+G3,x2=o-u+2*G3,y2=p-v+2*G3,z2=q-w+2*G3,x3=o-1+0.5,y3=p-1+0.5,z3=q-1+0.5;
    const ii=i&255,jj=j&255,kk=k&255;
    const g0=this.P(ii+this.P(jj+this.P(kk)))%12,g1=this.P(ii+r+this.P(jj+s+this.P(kk+t)))%12,
      g2=this.P(ii+u+this.P(jj+v+this.P(kk+w)))%12,g3=this.P(ii+1+this.P(jj+1+this.P(kk+1)))%12;
    return 32*(this.c(g0,o,p,q,0.6)+this.c(g1,x1,y1,z1,0.6)+this.c(g2,x2,y2,z2,0.6)+this.c(g3,x3,y3,z3,0.6));}
}
const C1=L(0x9E3779B97F4A7C15n),C2=L(0xC2B2AE3D27D4EB4Fn),C3=L(0xBF58476D1CE4E5B9n),C4=L(0x94D049BB133111EBn);
function mixHash(seed,x,z){let h=L(seed)^L(BigInt(x)*C1)^L(BigInt(z)*C2);
  h=L((h^(U(h)>>30n))*C3);h=L((h^(U(h)>>27n))*C4);return h^(U(h)>>31n);}
const bits=(h,sh,m)=>Number((U(h)>>BigInt(sh))&BigInt(m));
const clamp=(v,a,b)=>v<a?a:v>b?b:v, lerp=(t,a,b)=>a+t*(b-a);

// ---- colours
function hsvToRgb(h,s,v){const i=Math.trunc(h*6)%6,f=h*6-i,p=v*(1-s),q=v*(1-f*s),t=v*(1-(1-f)*s);
  let r,g,b;switch(i){case 0:r=v;g=t;b=p;break;case 1:r=q;g=v;b=p;break;case 2:r=p;g=v;b=t;break;case 3:r=p;g=q;b=v;break;case 4:r=t;g=p;b=v;break;default:r=v;g=p;b=q}
  return (clamp(Math.trunc(r*255),0,255)<<16)|(clamp(Math.trunc(g*255),0,255)<<8)|clamp(Math.trunc(b*255),0,255);}
const wrap=h=>((h%1)+1)%1, hsv=(h,s,v)=>hsvToRgb(wrap(h),clamp(s,0,1),clamp(v,0,1));
function mixc(a,b,t){return (Math.trunc(lerp(t,(a>>16)&255,(b>>16)&255))<<16)|(Math.trunc(lerp(t,(a>>8)&255,(b>>8)&255))<<8)|Math.trunc(lerp(t,a&255,b&255));}
const darker=(c,f)=>mixc(0,c,f);
function palette(seed,arch){const r=new JRandom(L(L(seed)*31n+7n));let P;
  if(arch==='paradise'){const gh=r.nextFloat(),gs=0.45+r.nextFloat()*0.3,gv=0.6+r.nextFloat()*0.25;
    const fh=gh+(r.nextBoolean()?1:-1)*(0.05+r.nextFloat()*0.2);
    const water=hsv(r.nextFloat(),0.55+r.nextFloat()*0.25,0.7+r.nextFloat()*0.2);
    const skyH=r.nextBoolean()?r.nextFloat():gh+0.5;const sky=hsv(skyH,0.3+r.nextFloat()*0.25,0.92+r.nextFloat()*0.08);
    P=[wrap(gh),gs,gv,wrap(fh),Math.min(1,gs+0.1),gv-0.08,water,darker(water,0.25),sky,mixc(sky,0xFFFFFF,0.35)];}
  else if(arch==='toxic'){const gh=r.nextFloat()<0.65?0.13+r.nextFloat()*0.17:0.75+r.nextFloat()*0.13;
    const gs=0.45+r.nextFloat()*0.3,gv=0.45+r.nextFloat()*0.2,fh=gh+(r.nextFloat()-0.5)*0.1;
    const water=hsv(0.17+r.nextFloat()*0.13,0.7+r.nextFloat()*0.2,0.65+r.nextFloat()*0.15);
    const sky=hsv(gh+(r.nextFloat()-0.5)*0.1,0.35+r.nextFloat()*0.2,0.65+r.nextFloat()*0.15);
    P=[wrap(gh),gs,gv,wrap(fh),gs,gv-0.1,water,darker(water,0.3),sky,mixc(sky,hsv(gh,gs,gv),0.3)];}
  else{const gh=0.45+r.nextFloat()*0.23,gs=0.15+r.nextFloat()*0.3,gv=0.75+r.nextFloat()*0.17,fh=0.5+r.nextFloat()*0.2;
    const water=hsv(0.55+r.nextFloat()*0.13,0.6+r.nextFloat()*0.25,0.6+r.nextFloat()*0.2);
    const skyH=r.nextBoolean()?0.55+r.nextFloat()*0.15:0.75+r.nextFloat()*0.1;const sky=hsv(skyH,0.15+r.nextFloat()*0.2,0.95);
    P=[wrap(gh),gs,gv,wrap(fh),0.2+r.nextFloat()*0.3,0.8+r.nextFloat()*0.15,water,darker(water,0.3),sky,mixc(sky,0xFFFFFF,0.5)];}
  const [grassH,grassS,grassV,foliageH,foliageS,foliageV,water,waterFog,sky,fog]=P;
  const cr=new JRandom(L(seed)^0x51A7E77En),hn=new Simplex(cr),vn=new Simplex(cr);
  return {grassH,grassS,grassV,foliageH,foliageS,foliageV,water,waterFog,sky,fog,
    grassAt:(x,z)=>hsv(grassH+hn.v2(x/220,z/220)*0.03,grassS,clamp(grassV+vn.v2(x/60,z/60)*0.05,0,1)),
    foliageAt:(x,z)=>hsv(foliageH+hn.v2(x/220+100,z/220)*0.03,foliageS,clamp(foliageV+vn.v2(x/60,z/60+100)*0.05,0,1))};
}

// ---- archetypes, biomes, terrain styles
const ARCH={paradise:{top:'grass_block',under:'dirt',shore:'sand',seabed:'sand',base:70,amp:34},
  toxic:{top:'mycelium',under:'dirt',shore:'mud',seabed:'mud',base:67,amp:22},
  frozen:{top:'snow_block',under:'packed_ice',shore:'snow_block',seabed:'gravel',base:72,amp:52}};
const BIOMES={paradise:{'azure_meadow':0,'violet_canopy':0,'golden_savanna':0,'rainbow_grove':0,'emerald_jungle':0},
  toxic:{'spore_wastes':['mycelium','dirt'],'acid_bog':['mud','mud'],'fungal_thicket':0,'dead_marsh':['grass_block','dirt']},
  frozen:{'glacier_fields':['packed_ice','packed_ice'],'crystal_tundra':['grass_block','dirt'],'frost_pines':['grass_block','dirt'],'aurora_vale':['grass_block','dirt']}};
const STYLES=['auto','rolling','mountainous','canyons','craters','pillars','arches','floating_islands','wetlands'];
function pickStyle(seed,arch){let s,w;
  if(arch==='toxic'){s=['wetlands','rolling','craters','arches','pillars','floating_islands','canyons'];w=[3,2,2,2,1,1,1];}
  else if(arch==='frozen'){s=['mountainous','canyons','craters','pillars','floating_islands','rolling'];w=[3,2,2,1,1,1];}
  else{s=['rolling','mountainous','pillars','arches','floating_islands','canyons','wetlands'];w=[3,2,2,2,2,1,1];}
  let roll=new JRandom(L(seed)^0x7E44A1n).nextInt(w.reduce((a,b)=>a+b));
  for(let i=0;i<s.length;i++){roll-=w[i];if(roll<0)return s[i];}return 'rolling';}

const SEA=63,MINY=-64,HEIGHT=384;
class Planet{
  constructor(seed,arch,terrain,lush){
    this.seed=L(seed);this.arch=arch;this.A=ARCH[arch];
    this.style=(!terrain||terrain==='auto')?pickStyle(this.seed,arch):terrain;
    const r=new JRandom(this.seed);const nn=()=>new Simplex(r);
    this.cont=[nn(),nn(),nn()];this.hills=[nn(),nn(),nn()];
    [this.ridges,this.detail,this.caveA,this.caveB,this.cheese,this.canyon,this.arch3,this.island,this.islandTop]=[nn(),nn(),nn(),nn(),nn(),nn(),nn(),nn(),nn()];
    this.contScale=450+r.nextInt(400);this.hillScale=90+r.nextInt(80);
    this.mountain=0.6+r.nextDouble()*1.2;this.seaOff=-0.25+r.nextDouble()*0.5;
    // biome source
    const br=new JRandom(this.seed^0x5DEECE66Dn);this.warpX=new Simplex(br);this.warpZ=new Simplex(br);
    const names=Object.keys(BIOMES[arch]).map(n=>'nomad:'+arch+'/'+n).sort();
    const jr=new JRandom(this.seed);for(let i=names.length;i>1;i--){const j=jr.nextInt(i);[names[i-1],names[j]]=[names[j],names[i-1]];}
    const fm=Number(((this.seed%2n)+2n)%2n);this.biomes=names.slice(0,Math.min(names.length,2+fm)).map(n=>n.split('/')[1]);
    this.pal=palette(this.seed,arch);
    this.flora=new Flora(this.seed,arch,lush);
    this.cellCache=new Map();
  }
  fbm(ns,x,z){let s=0,a=1,f=1,n=0;for(const q of ns){s+=q.v2(x*f,z*f)*a;n+=a;a*=0.5;f*=2;}return s/n;}
  biomeAt(x,z){const R=640;
    const wx=x+this.warpX.v2(x/220,z/220)*R*0.35+this.warpX.v2(x/60,z/60)*12;
    const wz=z+this.warpZ.v2(x/220,z/220)*R*0.35+this.warpZ.v2(x/60,z/60)*12;
    const cx=Math.floor(wx/R),cz=Math.floor(wz/R);let best=Infinity,bh=0n;
    for(let dx=-1;dx<=1;dx++)for(let dz=-1;dz<=1;dz++){const k='b'+(cx+dx)+','+(cz+dz);let h=this.cellCache.get(k);
      if(h===undefined){h=mixHash(this.seed,cx+dx,cz+dz);this.cellCache.set(k,h);}
      const px=(cx+dx+bits(h,0,0xFFFF)/65535)*R,pz=(cz+dz+bits(h,16,0xFFFF)/65535)*R,d=(px-wx)**2+(pz-wz)**2;
      if(d<best){best=d;bh=h;}}
    return this.biomes[Number(U(bh)>>32n)%this.biomes.length];}
  surfaceOf(biome){const s=BIOMES[this.arch][biome];if(s)return s;return [this.A.top,this.A.under];}
  baseHeight(x,z){const st=this.style;
    const c=this.fbm(this.cont,x/this.contScale,z/this.contScale)+this.seaOff,h=this.fbm(this.hills,x/this.hillScale,z/this.hillScale),d=this.detail.v2(x/24,z/24);
    if(st==='wetlands')return SEA+0.5+c*6+h*4+d*1.2;
    let am=1,mm=1;if(st==='rolling'||st==='pillars'||st==='arches'){am=0.55;mm=0.3;}if(st==='mountainous'){am=1.5;mm=2.2;}
    const r=1-Math.abs(this.ridges.v2(x/260,z/260)),amp=this.A.amp*am,land=Math.max(0,c);
    let y=this.A.base+c*amp*0.75+h*amp*0.3*(0.4+land)+r*r*amp*this.mountain*mm*land*land*2+d*1.8;
    if(st==='canyons'){y+=22;const n=this.canyon.v2(x/180,z/180),w=0.09;if(Math.abs(n)<w)y-=45*Math.sqrt(1-Math.abs(n)/w);}
    if(st==='craters')y+=this.crater(x,z);
    return y;}
  cell(tag,salt,cx,cz){const k=tag+cx+','+cz;let h=this.cellCache.get(k);if(h===undefined){h=mixHash(this.seed+BigInt(salt),cx,cz);this.cellCache.set(k,h);}return h;}
  crater(x,z){const S=260,cx=Math.floor(x/S),cz=Math.floor(z/S);let off=0;
    for(let dx=-1;dx<=1;dx++)for(let dz=-1;dz<=1;dz++){const h=this.cell('c',11,cx+dx,cz+dz);if(bits(h,0,0xFF)>150)continue;
      const px=(cx+dx)*S+bits(h,8,0xFF)/255*S,pz=(cz+dz)*S+bits(h,16,0xFF)/255*S,rad=18+bits(h,24,0x3F),dep=rad*0.45;
      const d=Math.sqrt((x-px)**2+(z-pz)**2)/rad;if(d<1)off-=dep*(1-d*d);else if(d<1.35)off+=dep*0.35*(1-(d-1)/0.35);}
    return off;}
  pillarCell(cx,cz){const k='P'+cx+','+cz;if(this.cellCache.has(k))return this.cellCache.get(k);
    const S=30,h=this.cell('p',23,cx,cz);let p=null;
    if(bits(h,0,0xFF)<=80){const px=cx*S+6+bits(h,8,0xFF)/255*(S-12),pz=cz*S+6+bits(h,16,0xFF)/255*(S-12);
      const radius=2+bits(h,24,3),height=18+Number((U(h)>>28n)%55n),capR=bits(h,40,1)===0?radius+2+bits(h,42,3):radius;
      const base=Math.trunc(this.baseHeight(Math.trunc(px),Math.trunc(pz)));
      p={x:px,z:pz,radius,top:Math.max(base,SEA)+height,capR,capT:3+bits(h,45,1)};}
    this.cellCache.set(k,p);return p;}
  pillarNear(x,z){if(this.style!=='pillars')return null;const S=30,cx=Math.floor(x/S),cz=Math.floor(z/S);let best=null,bd=Infinity;
    for(let dx=-1;dx<=1;dx++)for(let dz=-1;dz<=1;dz++){const p=this.pillarCell(cx+dx,cz+dz);if(!p)continue;
      const d=Math.sqrt((x-p.x)**2+(z-p.z)**2);if(d<bd){bd=d;best=p;}}return best;}
  surfaceY(x,z,pl){let y=this.baseHeight(x,z);const p=pl===undefined?this.pillarNear(x,z):pl;
    if(p&&Math.sqrt((x-p.x)**2+(z-p.z)**2)<=p.radius)y=Math.max(y,p.top);
    return clamp(Math.floor(y),MINY+8,MINY+HEIGHT-16);}
  blockAt(y,surf,st){if(y===MINY)return 'bedrock';if(y>surf)return y<=SEA?'water':null;
    const uw=surf<SEA-1,shore=!uw&&surf<=SEA+1;
    if(y===surf)return uw?this.A.seabed:shore?this.A.shore:st[0];
    if(y>surf-4)return uw?this.A.seabed:shore?this.A.shore:st[1];
    return y<0?'deepslate':'stone';}
  isCave(x,y,z,surf){if(this.noCaves||y<=MINY+4)return false;const roof=surf<SEA?surf-6:surf;if(y>roof)return false;
    const a=this.caveA.v3(x/70,y/42,z/70),b=this.caveB.v3(x/70,y/42,z/70),t=y>surf-10?0.045:0.07;
    if(Math.abs(a)<t&&Math.abs(b)<t)return true;
    if(y<surf-24){const c=this.cheese.v3(x/95,y/50,z/95),dp=Math.min(1,(surf-24-y)/80);return c>0.68-dp*0.12;}return false;}
  extraSolid(x,y,z,surf,p){switch(this.style){
    case 'pillars':{if(!p||p.capR<=p.radius)return false;const d=Math.sqrt((x-p.x)**2+(z-p.z)**2);return d<=p.capR&&y<=p.top&&y>p.top-p.capT;}
    case 'arches':{const rel=y-surf;if(rel<1||rel>56)return false;const n=1-Math.abs(this.arch3.v3(x/55,y/38,z/55));return n>0.94+0.035*rel/56;}
    case 'floating_islands':{const m=(this.island.v2(x/140,z/140)+1)/2;if(m<0.62)return false;const s=(m-0.62)/0.38;
      const top=150+Math.trunc(this.islandTop.v2(x/60,z/60)*10),th=4+s*60*(0.6+0.4*this.detail.v2(x/18,z/18));return y<=top&&y>=top-th;}
    default:return false;}}
  bandTop(surf){return this.style==='pillars'?surf+80:this.style==='arches'?surf+56:this.style==='floating_islands'?170:surf;}
  /** Top of a floating island at a column (for the map), or null. */
  islandAt(x,z){if(this.style!=='floating_islands')return null;const m=(this.island.v2(x/140,z/140)+1)/2;if(m<0.62)return null;
    const s=(m-0.62)/0.38,top=150+Math.trunc(this.islandTop.v2(x/60,z/60)*10),th=4+s*60*(0.6+0.4*this.detail.v2(x/18,z/18));return th>=0?top:null;}
}

// ---- flora (port of PlanetFlora / FloraSpecies)
const PAL={
 paradise:{shapes:['BULB_TREE','BULB_TREE','MUSHROOM','BRANCHING','WEEPING','STALKS','SPIRE'],
  stems:['mushroom_stem','stripped_cherry_log','cherry_log','stripped_warped_stem','stripped_birch_log','bamboo_block','calcite','quartz_pillar','mangrove_log','biomesoplenty:magic_log','biomesoplenty:jacaranda_log','biomesoplenty:willow_log'],
  crowns:['oak_leaves','jungle_leaves','acacia_leaves','mangrove_leaves','cherry_leaves','flowering_azalea_leaves','azalea_leaves','warped_wart_block','purpur_block','biomesoplenty:jacaranda_leaves','biomesoplenty:magic_leaves','biomesoplenty:rainbow_birch_leaves','biomesoplenty:snowblossom_leaves','biomesoplenty:flowering_oak_leaves'],
  accents:['shroomlight','pearlescent_froglight','ochre_froglight','verdant_froglight','sea_lantern','amethyst_block','glowstone','biomesoplenty:glowshroom_block','biomesoplenty:rose_quartz_block'],
  cover:['short_grass','fern','tall_grass','large_fern','allium','blue_orchid','cornflower','azure_bluet','oxeye_daisy','torchflower','lily_of_the_valley','lilac','peony','biomesoplenty:glowflower','biomesoplenty:wildflower','biomesoplenty:violet','biomesoplenty:lavender','biomesoplenty:pink_daffodil']},
 toxic:{shapes:['MUSHROOM','MUSHROOM','BRANCHING','STALKS','WEEPING','BULB_TREE'],
  stems:['mushroom_stem','crimson_stem','warped_stem','stripped_crimson_stem','bone_block','mangrove_log','muddy_mangrove_roots','biomesoplenty:umbran_log','biomesoplenty:dead_log'],
  crowns:['nether_wart_block','warped_wart_block','red_mushroom_block','brown_mushroom_block','slime_block','moss_block','sculk','mangrove_leaves','jungle_leaves','biomesoplenty:toadstool_block','biomesoplenty:umbran_leaves'],
  accents:['shroomlight','verdant_froglight','ochre_froglight','slime_block','magma_block','sculk_catalyst','biomesoplenty:glowshroom_block'],
  cover:['crimson_roots','warped_roots','nether_sprouts','red_mushroom','brown_mushroom','warped_fungus','crimson_fungus','dead_bush','fern','large_fern','biomesoplenty:toadstool','biomesoplenty:glowshroom','biomesoplenty:wilted_lily','biomesoplenty:burning_blossom']},
 frozen:{shapes:['SPIRE','SPIRE','BRANCHING','MUSHROOM','STALKS'],
  stems:['packed_ice','blue_ice','calcite','quartz_pillar','stripped_birch_log','polished_diorite'],
  crowns:['packed_ice','snow_block','white_terracotta','light_blue_terracotta','biomesoplenty:snowblossom_leaves'],
  accents:['amethyst_block','blue_ice','pearlescent_froglight','sea_lantern'],
  cover:['short_grass','fern','dead_bush','biomesoplenty:icy_iris']}};
const SIZES={BULB_TREE:r=>[5,9+r.nextInt(10),2+r.nextInt(3)],MUSHROOM:r=>[4,7+r.nextInt(10),3+r.nextInt(3)],BRANCHING:r=>[6,9+r.nextInt(8),1],
  SPIRE:r=>[6,10+r.nextInt(16),2+r.nextInt(3)],WEEPING:r=>[6,9+r.nextInt(7),3+r.nextInt(3)],STALKS:r=>[3,5+r.nextInt(6),1],POD_CLUSTER:r=>[1,1+r.nextInt(3),1]};
const TWO_PI=6.2831855;
class Flora{
  constructor(seed,arch,forced){this.seed=seed;this.arch=arch;const r=new JRandom(seed^0xF10A5EEDn);
    this.lush=forced>=0?clamp(forced,0,1):arch==='frozen'?(r.nextFloat()<0.35?0.02:0.05+r.nextFloat()*0.22):arch==='toxic'?0.04+r.nextFloat()*0.92:0.1+r.nextFloat()*0.9;
    this.patches=new Simplex(new JRandom(seed^0x9A7C4n));this.build();}
  tier(){const l=this.lush;return l<0.1?'Barren':l<0.35?'Sparse':l<0.65?'Moderate':l<0.85?'Lush':'Overgrown';}
  build(){const r=new JRandom(this.seed^0x5BEC1E5n),p=PAL[this.arch];
    const sp=(shape,i)=>{const stem=p.stems[r.nextInt(p.stems.length)],crown=p.crowns[r.nextInt(p.crowns.length)],
      accent=r.nextFloat()<0.75?p.accents[r.nextInt(p.accents.length)]:null,[minH,maxH,radius]=SIZES[shape](r);
      return {shape,stem,crown,accent,minH,maxH,radius,weight:1+r.nextInt(4),grove:i*37.13};};
    const nb=1+r.nextInt(2)+(this.lush>0.5?1+r.nextInt(2):0),ns=1+r.nextInt(2);let big=[],tiny=[];
    for(let i=0;i<nb;i++)big.push(sp(p.shapes[r.nextInt(p.shapes.length)],i));
    for(let i=0;i<ns;i++)tiny.push(sp('POD_CLUSTER',10+i));
    if(this.lush<0.1&&big.length>1)big=big.slice(0,1);
    const pool=[...p.cover],n=Math.min(pool.length,2+r.nextInt(3)),cov=[];for(let i=0;i<n;i++)cov.push(pool.splice(r.nextInt(pool.length),1)[0]);
    this.large=big;this.small=tiny;this.cover=cov;}
  pick(list,x,z,r){let tot=0;const w=list.map(s=>{const g=(this.patches.v2(x/160+s.grove,z/160)+1)/2,v=s.weight*(0.15+g*g*2);tot+=v;return v;});
    let roll=r.nextDouble()*tot;for(let i=0;i<w.length;i++){roll-=w[i];if(roll<0)return list[i];}return list[list.length-1];}
  /** Decorates one chunk of a World (see below). */
  decorate(W,cx,cz){const r=new JRandom(this.seed^L(BigInt(cx)*341873128712n)^L(BigInt(cz)*132897987541n));
    const patch=(this.patches.v2(cx/18,cz/18)+1)/2,local=clamp(this.lush*(0.3+patch),0,1.2);
    const cnt=e=>{const n=Math.trunc(e);return n+(r.nextDouble()<e-n?1:0);};
    const big=cnt(local*local*10),small=cnt(local*6),cover=cnt(local*120),x0=cx*16,z0=cz*16;
    for(let i=0;i<big&&this.large.length;i++){const x=x0+r.nextInt(16),z=z0+r.nextInt(16),p=W.ground(x,z);if(p)place(W,this.pick(this.large,x,z,r),p,r);}
    for(let i=0;i<small&&this.small.length;i++){const x=x0+r.nextInt(16),z=z0+r.nextInt(16),p=W.ground(x,z);if(p)place(W,this.pick(this.small,x,z,r),p,r);}
    for(let i=0;i<cover&&this.cover.length;i++){const x=x0+r.nextInt(16),z=z0+r.nextInt(16),p=W.ground(x,z);if(!p)continue;
      const s=this.cover[r.nextInt(this.cover.length)];if(!survives(s,W.get(p[0],p[1]-1,p[2])))continue;
      if(DOUBLE.has(s)){if(W.get(p[0],p[1]+1,p[2])===null){W.set(p[0],p[1],p[2],s);W.set(p[0],p[1]+1,p[2],s+'#top');}}else W.set(p[0],p[1],p[2],s);}}
}
const DOUBLE=new Set(['tall_grass','large_fern','lilac','peony']);
const DIRT=new Set(['grass_block','dirt','mycelium','podzol','mud','moss_block','coarse_dirt','rooted_dirt','muddy_mangrove_roots']);
function survives(plant,ground){if(!ground)return false;const id=plant.replace('biomesoplenty:','');
  if(id==='red_mushroom'||id==='brown_mushroom'||id==='toadstool'||id==='glowshroom')return ground==='mycelium'||ground==='podzol';
  if(id==='dead_bush')return DIRT.has(ground)||ground==='sand'||ground.includes('terracotta');
  if(id==='icy_iris')return DIRT.has(ground)||ground==='snow_block';
  return DIRT.has(ground);}
// placement helpers on a World W: get(x,y,z)->id|null, set, canPlace
function ws(W,x,y,z,id){if(y<=MINY||y>=MINY+HEIGHT-1)return false;const o=W.get(x,y,z);if(!(o===null||isReplaceable(o)))return false;W.set(x,y,z,id);return true;}
function canGrow(W,x,y,z){const here=W.get(x,y,z),b=W.get(x,y-1,z);return (here===null||isReplaceable(here))&&b!==null&&b!=='water'&&isSturdy(b);}
function place(W,s,p,r){const [bx,by,bz]=p;const h=s.minH+r.nextInt(Math.max(1,s.maxH-s.minH+1));
  const line=(x,y,z,dx,dy,dz,len)=>{let n=Math.sqrt(dx*dx+dy*dy+dz*dz)||1;dx/=n;dy/=n;dz/=n;let last=[x,y,z];
    for(let i=0;i<len;i++){const q=[x+Math.round(dx*i),y+Math.round(dy*i),z+Math.round(dz*i)];ws(W,...q,s.stem);last=q;}return last;};
  const blob=(cx,cy,cz,rad,vrad,id,ach)=>{const vr=Math.max(1,Math.ceil(vrad));
    for(let x=-rad;x<=rad;x++)for(let y=-vr;y<=vr;y++)for(let z=-rad;z<=rad;z++){const d=(x*x+z*z)/(rad*rad+0.5)+(y*y)/(vrad*vrad+0.5);
      if(d>1+r.nextDouble()*0.15)continue;const edge=d>0.6;ws(W,cx+x,cy+y,cz+z,edge&&s.accent!==null&&r.nextDouble()<ach?s.accent:id);}};
  const disc=(cx,cy,cz,rad,id)=>{for(let x=-rad;x<=rad;x++)for(let z=-rad;z<=rad;z++)if(x*x+z*z<=rad*rad+rad)ws(W,cx+x,cy,cz+z,id);};
  const branch=(f,dx,dy,dz,len,depth)=>{const e=line(...f,dx,dy,dz,len);
    if(depth<=0){if(s.accent!==null&&r.nextInt(3)===0)ws(W,e[0],e[1]+1,e[2],s.accent);else blob(e[0],e[1]+1,e[2],1+r.nextInt(2),1.2,s.crown,0.1);return;}
    const kids=2+r.nextInt(2);for(let i=0;i<kids;i++){const a=r.nextDouble()*TWO_PI,out=0.5+r.nextDouble()*0.7;
      branch(e,Math.cos(a)*out,0.6+r.nextDouble()*0.6,Math.sin(a)*out,Math.max(2,Math.trunc(len*0.7)),depth-1);}};
  switch(s.shape){
   case 'BULB_TREE':{const lx=(r.nextDouble()-0.5)*0.5,lz=(r.nextDouble()-0.5)*0.5,t=line(bx,by,bz,lx,1,lz,h),rad=Math.max(2,s.radius-r.nextInt(2));
     blob(t[0],t[1]+rad-1,t[2],rad,rad*0.85,s.crown,0.08);
     if(r.nextInt(3)===0){const sx=r.nextBoolean()?1:-1,sz=r.nextBoolean()?0.6:-0.6,sd=line(bx,by+Math.trunc(h/2),bz,sx,1,sz,Math.max(2,Math.trunc(h/3)));
       blob(sd[0],sd[1]+1,sd[2],Math.max(1,rad-1),rad*0.7,s.crown,0.08);}break;}
   case 'MUSHROOM':{const a=(r.nextDouble()-0.5)*0.3,b=(r.nextDouble()-0.5)*0.3,t=line(bx,by,bz,a,1,b,h),rad=s.radius;
     for(let dy=0;dy<=2;dy++){const rr=rad-Math.trunc(dy*2/2)-(dy===2?1:0);disc(t[0],t[1]+dy,t[2],rr,s.crown);}
     if(s.accent!==null){const rd=rad-1;for(let x=-rd;x<=rd;x++)for(let z=-rd;z<=rd;z++){const d=x*x+z*z;if(d<=rd*rd+rd&&d>=(rd-1)*(rd-1)&&r.nextDouble()<0.5)ws(W,t[0]+x,t[1]-1,t[2]+z,s.accent);}}break;}
   case 'BRANCHING':{line(bx,by,bz,0,1,0,Math.trunc(h/2));branch([bx,by+Math.trunc(h/2),bz],0,1,0,Math.max(3,Math.trunc(h/2)),2);break;}
   case 'SPIRE':{const lx=(r.nextDouble()-0.5)*0.35,lz=(r.nextDouble()-0.5)*0.35,every=4+r.nextInt(3);
     for(let y=0;y<h;y++){const t=y/h,rr=Math.round(s.radius*(1-t)*0.6),ring=s.accent!==null&&y>1&&y%every===0;disc(bx+Math.round(lx*y),by+y,bz+Math.round(lz*y),rr,ring?s.accent:s.stem);}
     ws(W,bx+Math.round(lx*h),by+h,bz+Math.round(lz*h),s.accent!==null?s.accent:s.crown);break;}
   case 'WEEPING':{const t=line(bx,by,bz,0,1,0,h),rad=s.radius;blob(t[0],t[1],t[2],rad,rad*0.45,s.crown,0);
     for(let i=0;i<rad*5;i++){const a=r.nextDouble()*TWO_PI,d=rad*(0.6+r.nextDouble()*0.4),px=t[0]+Math.round(Math.cos(a)*d),pz=t[2]+Math.round(Math.sin(a)*d),py=t[1]-1;
       const len=2+r.nextInt(Math.max(1,h-2));for(let k=0;k<len;k++){const id=(k===len-1&&s.accent!==null)?s.accent:s.crown;if(!ws(W,px,py-k,pz,id))break;}}break;}
   case 'STALKS':{const c=3+r.nextInt(5);for(let i=0;i<c;i++){const px=bx+r.nextInt(5)-2,pz=bz+r.nextInt(5)-2;if(!canGrow(W,px,by,pz))continue;
     const sh=Math.max(2,h+r.nextInt(5)-2),t=line(px,by,pz,0,1,0,sh);if(r.nextBoolean()||s.accent===null)blob(t[0],t[1]+1,t[2],1,1,s.crown,0);else ws(W,t[0],t[1]+1,t[2],s.accent);}break;}
   default:{const c=1+r.nextInt(4);for(let i=0;i<c;i++){const px=bx+r.nextInt(3)-1,pz=bz+r.nextInt(3)-1;if(!canGrow(W,px,by,pz))continue;
     const ph=1+r.nextInt(Math.max(1,h));for(let y=0;y<ph;y++)ws(W,px,by+y,pz,y===ph-1&&s.accent!==null&&r.nextBoolean()?s.accent:s.crown);}}}
}
const PLANTS=new Set([...PAL.paradise.cover,...PAL.toxic.cover,...PAL.frozen.cover]);
const isPlant=id=>PLANTS.has(id)||id.endsWith('#top');
const isReplaceable=id=>isPlant(id);
const isSturdy=id=>!isPlant(id)&&!id.includes('leaves');

/** Voxel world for a square area; generates terrain then flora chunk by chunk. */
class World{
  constructor(P,x0,z0,size){this.P=P;this.x0=x0;this.z0=z0;this.n=size;this.m=new Map();this.surf=new Int32Array(size*size);this.lo=1e9;this.hi=-1e9;}
  key(x,y,z){return x+','+y+','+z;}
  inside(x,z){return x>=this.x0&&z>=this.z0&&x<this.x0+this.n&&z<this.z0+this.n;}
  get(x,y,z){if(!this.inside(x,z))return this.outside(x,y,z);const v=this.m.get(this.key(x,y,z));if(v!==undefined)return v;
    return y<this.floor?'stone':null;}
  outside(x,y,z){const P=this.P,s=P.surfaceY(x,z);return y<=s?'stone':y<=SEA?'water':null;}
  set(x,y,z,id){if(!this.inside(x,z))return;this.m.set(this.key(x,y,z),id);if(y>this.hi)this.hi=y;}
  ground(x,z){let y=this.hi+1;while(y>this.floor&&this.get(x,y-1,z)===null)y--;return canGrow(this,x,y,z)?[x,y,z]:null;}
  generate(){const P=this.P,n=this.n;let mn=1e9;
    for(let i=0;i<n;i++)for(let j=0;j<n;j++){const s=P.surfaceY(this.x0+i,this.z0+j);this.surf[i*n+j]=s;mn=Math.min(mn,s);}
    this.floor=Math.max(MINY+1,Math.min(mn,SEA)-10);
    for(let i=0;i<n;i++)for(let j=0;j<n;j++){const x=this.x0+i,z=this.z0+j,s=this.surf[i*n+j],st=P.surfaceOf(P.biomeAt(x,z)),top=Math.max(s,SEA);
      for(let y=this.floor;y<=top;y++){let b=P.blockAt(y,s,st);if(y<=s&&y>=s-14&&P.isCave(x,y,z,s))b=null;if(b)this.set(x,y,z,b);else if(y<=s)this.m.set(this.key(x,y,z),null);}
      const bt=Math.min(P.bandTop(s),MINY+HEIGHT-1);
      if(bt>s){const pl=P.pillarNear(x,z);let d=0;for(let y=bt;y>s;y--){if(P.extraSolid(x,y,z,s,pl)){this.set(x,y,z,d===0?st[0]:d<4?st[1]:'stone');d++;}else d=0;}}}
    const c0=Math.floor(this.x0/16),c1=Math.floor((this.x0+n-1)/16),d0=Math.floor(this.z0/16),d1=Math.floor((this.z0+n-1)/16);
    for(let cx=c0;cx<=c1;cx++)for(let cz=d0;cz<=d1;cz++)P.flora.decorate(this,cx,cz);}
}
