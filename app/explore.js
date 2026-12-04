// MOD - Minecraft MOD Creator · explorer (variant C)
{
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let room=null,user=null,db=null,uid=null,me=null,followPeer=null,lastCam='',lastCamT=0,peerList=[],names={},savedDocs=[];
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
const ARCHS={paradise:{name:'Paradise',desc:'Dýchatelná · bez nebezpečí',haz:'Žádné',th:'linear-gradient(135deg,#c8893f,#b58fd6)'},
 toxic:{name:'Toxic',desc:'Jedovatá atmosféra · štít nutný',haz:'Toxická',th:'linear-gradient(135deg,#b9c45a,#5d4a2a)'},
 frozen:{name:'Frozen',desc:'Mráz · štít nutný',haz:'Mráz',th:'linear-gradient(135deg,#9fd0ff,#f4fbff)'}};
const TER={auto:{n:'Podle seedu',d:'Planeta si vybere sama',g:'',th:'linear-gradient(180deg,#a9c8ff 0 40%,#8f6a3e 40%)'},
 rolling:{n:'Kopcovitý',d:'Mírné kopce a údolí',g:'hory',th:'linear-gradient(170deg,#a9c8ff 0 45%,#7ea35a 45% 60%,#8f6a3e 60%)'},
 mountainous:{n:'Hornatý',d:'Vysoké hřebeny a štíty',g:'hory',th:'linear-gradient(135deg,#a9c8ff 0 30%,#6b6b70 30% 60%,#8f6a3e 60%)'},
 canyons:{n:'Kaňony',d:'Hluboké rýhy v náhorní plošině',g:'hory',th:'linear-gradient(180deg,#a9c8ff 0 30%,#8f6a3e 30% 45%,#4c4c52 45%)'},
 craters:{n:'Krátery',d:'Dopady meteoritů s valy',g:'neobvykle',th:'radial-gradient(circle at 50% 70%,#4c4c52 0 30%,#8f6a3e 31%)'},
 pillars:{n:'Kamenné sloupy',d:'Vysoké sloupy s čepicemi',g:'neobvykle',th:'linear-gradient(90deg,#8f6a3e 0 30%,#6b6b70 30% 55%,#8f6a3e 55%)'},
 arches:{n:'Oblouky a převisy',d:'Skalní mosty nad zemí',g:'neobvykle',th:'radial-gradient(circle at 50% 100%,#a9c8ff 0 35%,#6b6b70 36% 60%,#a9c8ff 61%)'},
 floating_islands:{n:'Létající ostrovy',d:'Ostrovy ve výšce 150 bloků',g:'neobvykle',th:'linear-gradient(180deg,#a9c8ff 0 35%,#7ea35a 35% 50%,#a9c8ff 50% 70%,#8f6a3e 70%)'},
 wetlands:{n:'Mokřady',d:'Mělká voda a ostrůvky',g:'voda',th:'linear-gradient(180deg,#a9c8ff 0 50%,#2fa6c4 50% 75%,#7ea35a 75%)'}};
const TGROUPS=[['','Vše'],['hory','Hory a skály'],['voda','Voda'],['neobvykle','Neobvyklé']];
const PRESETS=[['paradise','Paradise',1001,'pillars',0.95],['paradise_b','Paradise B',1717,'floating_islands',0.3],['toxic','Toxic',2002,'wetlands',0.85],
 ['toxic_b','Toxic B',2828,'arches',0.12],['frozen','Frozen',3003,'canyons',0.04],['frozen_b','Frozen B',3939,'craters',0.22]];
const tierCz=l=>l<0.1?'Pustá':l<0.35?'Řídká':l<0.65?'Střední':l<0.85?'Hustá':'Zarostlá';
const faunaCz=l=>l<0.15?'Vzácná':l<0.5?'Střední':'Hojná';
const hex=c=>'#'+(c>>>0).toString(16).padStart(6,'0').slice(-6);
const nice=id=>{const b=id.replace('#top','');return b.startsWith('biomesoplenty:')?b.slice(14).replace(/_/g,' ')+' (BOP)':b.replace(/_/g,' ');};
function color(id,x,z){if(id==='grass_block')return P.pal.grassAt(x,z);if(FOLIAGE.has(id))return P.pal.foliageAt(x,z);
 if(GRASSY.has(id.replace('#top','')))return P.pal.grassAt(x,z);if(id==='water')return P.pal.water;return COL[id.replace('#top','')]??0xff00ff;}
function toast(t){const e=$('toast');e.textContent=t;e.hidden=false;clearTimeout(toast.t);toast.t=setTimeout(()=>e.hidden=true,2200);}
async function copy(t){try{await navigator.clipboard.writeText(t);toast('Zkopírováno');}catch(e){toast('Nejde zkopírovat');}}

// ---------- state ----------
const S={arch:'paradise',seed:'1001',terrain:'pillars',lush:0.95,lushAuto:false,size:128,night:false,cx:0,cz:0,preset:'paradise',caves:true,tab:'explore',zoom:4,layer:'biomy'};
try{Object.assign(S,JSON.parse(localStorage.getItem('mod.state')||'{}'));}catch(e){}
if(![96,128,192].includes(S.size))S.size=128;
S.v=0;S.tab='explore';
const save=()=>{try{const {v,...rest}=S;localStorage.setItem('mod.state',JSON.stringify(rest));}catch(e){}};
function seedBig(s){s=String(s).trim();if(/^-?\d+$/.test(s))return BigInt.asIntN(64,BigInt(s));let h=0n;for(const ch of s)h=BigInt.asIntN(64,h*31n+BigInt(ch.charCodeAt(0)));return h;}
const planetName=()=>{const p=PRESETS.find(p=>p[0]===S.preset);return p?p[1]+' '+p[2]:ARCHS[S.arch].name+' '+S.seed;};

let P=null,W=null,booting=true;
function over(t,p){$('over').classList.toggle('show',t!==null);if(t)$('overT').textContent=t;$('overBar').style.width=(p||0)+'%';}
function refresh(newPlanet,remote){if(!remote&&!booting)S.v=Date.now();save();over('Skenuji planetu…',25);
 setTimeout(()=>{P=new Planet(seedBig(S.seed),S.arch,S.terrain,S.lushAuto?-1:S.lush);P.noCaves=!S.caves;
  document.documentElement.style.setProperty('--glow',hex(P.pal.sky));
  renderHud();renderDrawer();mapDirty=true;build3d();if(S.tab==='map')drawMap();booting=false;pushPl();},30);}
function renderHud(){const pr=PRESETS.find(p=>p[0]===S.preset);
 $('hudKicker').textContent=ARCHS[S.arch].name+(pr?' · testovací planeta ve hře':' · nová planeta');
 $('hudName').textContent=planetName();$('stTer').textContent=TER[P.style].n;$('stFlo').textContent=Math.round(P.flora.lush*100)+' %';
 $('stHaz').textContent=ARCHS[S.arch].haz;$('stFau').textContent=faunaCz(P.flora.lush);
 $('dayNight').innerHTML=S.night?'<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/><path d="M19 3v4M21 5h-4"/></svg>Noc':'<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>Den';
 const y=P.surfaceY(S.cx,S.cz);$('tp').textContent=pr?`/nomad planet ${pr[0]} → /tp @s ${S.cx} ${Math.max(y,63)+2} ${S.cz}`:'Jen v náhledu – ve hře zatím není';}
function renderDrawer(){const a=ARCHS[S.arch],t=TER[S.terrain];
 $('pickArch').innerHTML=`<span class="th" style="background:${a.th}"></span><span class="tx"><b>${a.name}</b><small>${a.desc}</small></span><span aria-hidden="true" class="muted">▾</span>`;
 const shown=S.terrain==='auto'&&P?TER[P.style].n:'';
 $('pickTerr').innerHTML=`<span class="th" style="background:${t.th}"></span><span class="tx"><b>${t.n}</b><small>${shown?'Teď: '+shown:t.d}</small></span><span aria-hidden="true" class="muted">▾</span>`;
 $('seed').value=S.seed;$('lush').value=Math.round((P?P.flora.lush:S.lush)*100);$('lush').disabled=S.lushAuto;$('lushAuto').checked=S.lushAuto;
 $('lushVal').textContent=Math.round((P?P.flora.lush:S.lush)*100)+' % · '+tierCz(P?P.flora.lush:S.lush).toLowerCase();
 for(const b of $('sizeSeg').children)b.classList.toggle('on',+b.dataset.s===S.size);$('caves').checked=S.caves;}
function change(fn){fn();S.preset=PRESETS.some(p=>p[0]===S.preset&&p[1]&&matchesPreset(p))?S.preset:'';refresh(true);}
function matchesPreset(p){return S.arch===p[0].split('_')[0]&&String(S.seed)===String(p[2])&&S.terrain===p[3];}

// ---------- popover pickers ----------
let popKind=null,popGroup='',popIdx=0;
function openPop(kind,anchor){popKind=kind;popGroup='';$('popQ').value='';const r=anchor.getBoundingClientRect(),pop=$('pop');pop.hidden=false;
 pop.style.top=Math.min(r.top,innerHeight-pop.offsetHeight-20)+'px';pop.style.left=Math.max(12,r.left-396)+'px';
 anchor.classList.add('open');$('popQ').placeholder=kind==='arch'?'Hledat typ planety…':`Hledat mezi ${Object.keys(TER).length} terény…`;
 $('popChips').hidden=kind==='arch';renderPop();$('popQ').focus();}
function closePop(){$('pop').hidden=true;$('pickArch').classList.remove('open');$('pickTerr').classList.remove('open');popKind=null;}
function popItems(){const q=$('popQ').value.trim().toLowerCase();
 const all=popKind==='arch'?Object.entries(ARCHS).map(([k,a])=>({k,n:a.name,d:a.desc,th:a.th,g:''})):Object.entries(TER).map(([k,t])=>({k,n:t.n,d:t.d,th:t.th,g:t.g}));
 return all.filter(i=>(!popGroup||i.g===popGroup||i.k==='auto')&&(!q||(i.n+' '+i.d+' '+i.k).toLowerCase().includes(q)));}
function renderPop(){const cur=popKind==='arch'?S.arch:S.terrain,items=popItems();popIdx=Math.min(popIdx,Math.max(0,items.length-1));
 $('popChips').innerHTML=TGROUPS.map(([g,n])=>`<button data-g="${g}" class="${g===popGroup?'on':''}">${n}</button>`).join('');
 $('popList').innerHTML=items.map((i,ix)=>`<button class="opt ${i.k===cur?'sel':''} ${ix===popIdx?'kb':''}" role="option" aria-selected="${i.k===cur}" data-k="${i.k}"><span class="th" style="background:${i.th}"></span><span class="tx"><b>${esc(i.n)}</b><small>${esc(i.d)}</small></span>${i.k===cur?'<span class="ok">✓</span>':''}</button>`).join('')||'<span class="muted" style="padding:8px">Nic takového</span>';
 $('popNote').textContent=popKind==='arch'?'Další typy přibydou samy, jak je přidáme do modu':'Nové terény přibydou samy, jak je přidáme do modu';}
function pick(k){const kind=popKind;closePop();if(kind==='arch')change(()=>{S.arch=k;});else change(()=>{S.terrain=k;});}
$('pickArch').onclick=e=>{popKind==='arch'?closePop():openPop('arch',e.currentTarget);};
$('pickTerr').onclick=e=>{popKind==='terr'?closePop():openPop('terr',e.currentTarget);};
$('popQ').oninput=()=>{popIdx=0;renderPop();};
$('popQ').onkeydown=e=>{const n=popItems().length;if(e.key==='ArrowDown'){popIdx=Math.min(n-1,popIdx+1);renderPop();e.preventDefault();}
 else if(e.key==='ArrowUp'){popIdx=Math.max(0,popIdx-1);renderPop();e.preventDefault();}
 else if(e.key==='Enter'){const it=popItems()[popIdx];if(it)pick(it.k);}else if(e.key==='Escape')closePop();};
$('popChips').onclick=e=>{const b=e.target.closest('button');if(b){popGroup=b.dataset.g;popIdx=0;renderPop();}};
$('popList').onclick=e=>{const b=e.target.closest('.opt');if(b)pick(b.dataset.k);};
document.addEventListener('pointerdown',e=>{if(popKind&&!e.target.closest('#pop')&&!e.target.closest('.picker'))closePop();
 if(!$('menu').hidden&&!e.target.closest('#menu')&&!e.target.closest('#peopleBtn'))$('menu').hidden=true;});

// ---------- drawer & HUD controls ----------
function openDrawer(tab){$('drawer').hidden=false;setDTab(tab||'set');}
function setDTab(t){for(const b of document.querySelectorAll('.dtabs button'))b.classList.toggle('on',b.dataset.dt===t);$('dSet').hidden=t!=='set';$('dSaved').hidden=t!=='saved';}
document.querySelector('.dtabs').onclick=e=>{const b=e.target.closest('button');if(b)setDTab(b.dataset.dt);};
$('openDrawer').onclick=()=>$('drawer').hidden?openDrawer('set'):($('drawer').hidden=true);
$('closeDrawer').onclick=()=>{$('drawer').hidden=true;closePop();};
$('seed').onchange=e=>change(()=>{S.seed=e.target.value.trim()||'0';});
$('dice').onclick=()=>change(()=>{S.seed=String(Math.floor(Math.random()*2e9)-1e9);});
$('copySeed').onclick=()=>copy(S.seed);
$('lush').oninput=e=>{$('lushVal').textContent=e.target.value+' % · '+tierCz(e.target.value/100).toLowerCase();};
$('lush').onchange=e=>change(()=>{S.lush=e.target.value/100;});
$('lushAuto').onchange=e=>change(()=>{S.lushAuto=e.target.checked;});
$('sizeSeg').onclick=e=>{const b=e.target.closest('button');if(b){S.size=+b.dataset.s;S.v=Date.now();save();renderDrawer();build3d();pushPl();}};
$('caves').onchange=e=>{S.caves=e.target.checked;P.noCaves=!S.caves;save();build3d();};
$('copyTp').onclick=()=>copy($('tp').textContent.replace(/\s*→\s*/,'\n'));
$('nextPl').onclick=()=>change(()=>{S.seed=String(Math.floor(Math.random()*2e9)-1e9);S.terrain='auto';S.lushAuto=true;S.arch=['paradise','toxic','frozen'][Math.floor(Math.random()*3)];S.cx=0;S.cz=0;});
$('dayNight').onclick=()=>{S.night=!S.night;save();renderHud();rebuildMesh();};
$('toMap').onclick=()=>setTab('map');
for(const b of document.querySelectorAll('.tabs button[data-tab]'))b.onclick=()=>setTab(b.dataset.tab);

// ---------- command palette ----------
const CMD_WORDS={paradise:['arch','paradise'],raj:['arch','paradise'],toxic:['arch','toxic'],toxická:['arch','toxic'],frozen:['arch','frozen'],zmrzlá:['arch','frozen'],
 noc:['night',true],hlaseni:['tab','team'],den:['night',false],mapa:['tab','map'],'3d':['tab','explore'],náhodná:['random'],nahodna:['random'],dalsi:['random'],další:['random'],
 nastaveni:['drawer'],nastavení:['drawer'],hlaseni:['report'],hlášení:['report']};
for(const [k,t] of Object.entries(TER)){CMD_WORDS[t.n.toLowerCase()]=['terr',k];CMD_WORDS[k]=['terr',k];}
CMD_WORDS['sloupy']=['terr','pillars'];CMD_WORDS['oblouky']=['terr','arches'];CMD_WORDS['ostrovy']=['terr','floating_islands'];CMD_WORDS['hory']=['terr','mountainous'];
for(const p of PRESETS)CMD_WORDS[p[0]]=['preset',p[0]];
function runCmd(text){const q=text.trim().toLowerCase();if(!q)return;let did=false,plan={};
 const whole=CMD_WORDS[q];const tokens=whole?[q]:q.split(/[\s,]+/);
 for(const tk of tokens){const c=CMD_WORDS[tk];if(/^-?\d+$/.test(tk)){plan.seed=tk;continue;}if(!c)continue;
  if(c[0]==='preset'){const p=PRESETS.find(p=>p[0]===c[1]);plan={preset:p};}else plan[c[0]]=c[1]??true;}
 if(plan.preset){const p=plan.preset;Object.assign(S,{arch:p[0].split('_')[0],seed:String(p[2]),terrain:p[3],lush:p[4],lushAuto:false,preset:p[0],cx:0,cz:0});refresh(true);did=true;}
 if(plan.random){$('nextPl').click();did=true;}
 if(plan.arch||plan.terr||plan.seed){change(()=>{if(plan.arch)S.arch=plan.arch;if(plan.terr)S.terrain=plan.terr;if(plan.seed)S.seed=plan.seed;});did=true;}
 if(plan.night!==undefined){S.night=plan.night;save();renderHud();rebuildMesh();did=true;}
 if(plan.tab){setTab(plan.tab);did=true;}if(plan.drawer){openDrawer('set');did=true;}if(plan.report){openReport();did=true;}
 toast(did?'Hotovo':'Tomu nerozumím – zkus seed, typ, terén, noc, mapa…');}
$('cmd').onkeydown=e=>{if(e.key==='Enter'){runCmd(e.target.value);e.target.value='';e.target.blur();}if(e.key==='Escape')e.target.blur();};
function showCmd(){const b=$('cmdBox');if(S.tab==='explore'){b.hidden=false;b.classList.add('float');}$('cmd').focus();}
$('cmd').addEventListener('blur',()=>{if(S.tab==='explore'){$('cmdBox').hidden=true;$('cmdBox').classList.remove('float');}});
document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();showCmd();}
 if(e.key==='F8'){e.preventDefault();openReport();}
 if(e.key==='Escape'){if(!$('report').hidden)closeReport();else if(popKind)closePop();else if(!$('drawer').hidden)$('drawer').hidden=true;}});

// ---------- 3D ----------
const canvas=$('gl'),renderer=new THREE.WebGLRenderer({canvas,antialias:true,preserveDrawingBuffer:true});
renderer.setPixelRatio(Math.min(2,window.devicePixelRatio||1));
const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(50,1,0.5,3000);
const controls=new THREE.OrbitControls(camera,canvas);controls.enableDamping=true;controls.maxDistance=900;controls.maxPolarAngle=Math.PI*0.49;
let meshes=[],stars=null;
function resize(){renderer.setSize(innerWidth,innerHeight,false);camera.aspect=innerWidth/Math.max(1,innerHeight);camera.updateProjectionMatrix();}
addEventListener('resize',resize);resize();
function build3d(){over('Generuji povrch…',60);setTimeout(()=>{try{const n=S.size;W=new World(P,S.cx-(n>>1),S.cz-(n>>1),n);W.generate();rebuildMesh(true);}
 catch(e){console.error(e);over('Generování selhalo: '+(e&&e.message||e),100);return;}over(null);},20);}
const FACES=[[[0,1,0],1.0,[[0,1,0],[0,1,1],[1,1,1],[1,1,0]]],[[0,-1,0],0.5,[[0,0,0],[1,0,0],[1,0,1],[0,0,1]]],[[1,0,0],0.8,[[1,0,0],[1,1,0],[1,1,1],[1,0,1]]],
 [[-1,0,0],0.8,[[0,0,0],[0,0,1],[0,1,1],[0,1,0]]],[[0,0,1],0.66,[[0,0,1],[1,0,1],[1,1,1],[0,1,1]]],[[0,0,-1],0.66,[[0,0,0],[0,1,0],[1,1,0],[1,0,0]]]];
function rebuildMesh(recenter){if(!W)return;for(const m of meshes){scene.remove(m);m.geometry.dispose();}meshes=[];
 const night=S.night,ox=W.x0+W.n/2,oz=W.z0+W.n/2,pos=[],col=[],wp=[],wc=[],pp=[],pc=[];
 const solid=(x,y,z)=>{if(!W.inside(x,z))return false;const v=W.get(x,y,z);return v!==null&&v!=='water'&&!isPlant(v);};
 const nightTint=(c,id)=>{let r=(c>>16&255)/255,g=(c>>8&255)/255,b=(c&255)/255;if(!night||GLOW.has(id))return[r,g,b];return[r*0.16+0.01,g*0.18+0.015,b*0.26+0.03];};
 let sumY=0,cnt=0;
 for(const [k,id] of W.m){if(!id)continue;const [x,y,z]=k.split(',').map(Number),lx=x-ox,lz=z-oz;
  if(isPlant(id)){const c=nightTint(color(id,x,z),id.replace('#top',''));const top=id.endsWith('#top'),h=top||!DOUBLE.has(id)?0.85:1;
   for(const q of [[[0.15,0,0.15],[0.85,0,0.85],[0.85,h,0.85],[0.15,h,0.15]],[[0.85,0,0.15],[0.15,0,0.85],[0.15,h,0.85],[0.85,h,0.15]]])
    for(const i of [0,1,2,0,2,3]){pp.push(lx+q[i][0],y+q[i][1],lz+q[i][2]);pc.push(...c);}continue;}
  if(id==='water'){const a=W.get(x,y+1,z);if(a===null||isPlant(a)){const c=nightTint(P.pal.water,'water');
    for(const v of [[0,0.9,0],[0,0.9,1],[1,0.9,1],[0,0.9,0],[1,0.9,1],[1,0.9,0]]){wp.push(lx+v[0],y+v[1],lz+v[2]);wc.push(...c);}}continue;}
  const jitter=0.94+((x*73856093^y*19349663^z*83492791)>>>0)%1000/8000;
  for(const [d,sh,cs] of FACES){if(d[1]===-1&&y<=W.floor)continue;if(solid(x+d[0],y+d[1],z+d[2]))continue;
   let c;if(d[1]===1){const t=TOP[id];c=t==='grass'?P.pal.grassAt(x,z):t??color(id,x,z);sumY+=y;cnt++;}else c=color(id,x,z);
   const base=nightTint(c,id),k2=(d[1]===1||GLOW.has(id)?1:sh)*jitter;
   const f=[base[0]*k2,base[1]*k2,base[2]*k2];
   for(const i of [0,1,2,0,2,3]){pos.push(lx+cs[i][0],y+cs[i][1],lz+cs[i][2]);col.push(...f);}}}
 const mk=(p,c,mat)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));const m=new THREE.Mesh(g,mat);scene.add(m);meshes.push(m);};
 mk(pos,col,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide}));
 mk(wp,wc,new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:0.72,side:THREE.DoubleSide,depthWrite:false}));
 mk(pp,pc,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide}));
 const sky=night?mixc(0x04050b,P.pal.sky,0.12):P.pal.sky,fog=night?mixc(0x04050b,P.pal.fog,0.1):P.pal.fog;
 scene.background=new THREE.Color(sky);scene.fog=new THREE.Fog(fog,W.n*0.9,W.n*2.6);
 if(stars){scene.remove(stars);stars=null;}
 if(night){const sp=[];for(let i=0;i<900;i++){const u=Math.random()*2*Math.PI,v=Math.random()*0.45*Math.PI,R=700;sp.push(R*Math.cos(v)*Math.cos(u),R*Math.sin(v)+40,R*Math.cos(v)*Math.sin(u));}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(sp,3));stars=new THREE.Points(g,new THREE.PointsMaterial({color:0xffffff,size:1.6,sizeAttenuation:false,fog:false}));scene.add(stars);}
 if(recenter){const cy=cnt?sumY/cnt:70;controls.target.set(0,cy,0);camera.position.set(W.n*0.75,cy+W.n*0.55,W.n*0.75);controls.update();}}
// ---------- tabs ----------
function setTab(t){S.tab=t;save();for(const b of document.querySelectorAll('.tabs button[data-tab]'))b.classList.toggle('on',b.dataset.tab===t);
 const m=t==='map',tm=t==='team';for(const id of ['mapView','mapModes','layers','zoomBox','mapBar','mapScale'])$(id).hidden=!m;
 $('teamView').hidden=!tm;$('cmdBox').hidden=t==='explore';$('cmdBox').classList.remove('float');$('hud').hidden=m||tm;if(m||tm){$('drawer').hidden=true;closePop();}
 if(m&&P){mc={x:S.cx,z:S.cz};drawMap();}if(tm)loadBoard();}

// ---------- map: full window, drag to pan, wheel to zoom ----------
let mapImg=null,mapToken=0,mapDirty=true,mc={x:0,z:0},rc={x:0,z:0},zr=4,mapSel=null,mapRW=0,mapRH=0,drawT=0;
const R=2;
const BIOME_COLS=['#e07b39','#4fb3e8','#a06cd5','#6cc56c','#e8c547','#e86f9a'];
const LNAME={povrch:'Povrch',biomy:'Biomy',vyska:'Výška terénu',porost:'Hustota porostu'};
if(!LNAME[S.layer])S.layer='povrch';
const viewW=()=>$('mapView').clientWidth,viewH=()=>$('mapView').clientHeight;
function legend(){$('legendT').textContent='Legenda · '+LNAME[S.layer];let h='';
 if(S.layer==='biomy')h=P.biomes.map((b,i)=>`<span><i style="background:${BIOME_COLS[i%BIOME_COLS.length]}"></i>${esc(b.replace(/_/g,' '))}</span>`).join('')+`<span><i style="background:#1d5f8c"></i>moře</span>`;
 else if(S.layer==='povrch')h=[['Tráva',P.pal.grassAt(0,0)],['Listí',P.pal.foliageAt(0,0)],['Voda',P.pal.water],['Pobřeží',COL[P.A.shore]]].map(([n,c])=>`<span><i style="background:${hex(c)}"></i>${n}</span>`).join('');
 else if(S.layer==='vyska')h=`<span style="flex-direction:column;align-items:stretch;gap:4px"><i style="width:100%;height:12px;border-radius:6px;background:linear-gradient(90deg,#0b2a4a,#2f6fb0,#5aa35a,#a98a52,#8d8d8d,#ffffff)"></i><span class="muted" style="justify-content:space-between;font-size:12px"><span>hluboké moře</span><span>hladina</span><span>hory</span></span></span>`;
 else h=`<span style="flex-direction:column;align-items:stretch;gap:4px"><i style="width:100%;height:12px;border-radius:6px;background:linear-gradient(90deg,#2a2620,#5bd65b)"></i><span class="muted" style="justify-content:space-between;font-size:12px"><span>holo</span><span>zarostlé</span></span></span>`;
 $('legend').innerHTML=h;
 for(const b of $('layerSeg').children)b.classList.toggle('on',b.dataset.layer===S.layer);}
function heightCol(h){const st=[[SEA-60,0x0b2a4a],[SEA,0x2f6fb0],[SEA+1,0x5aa35a],[SEA+50,0xa98a52],[SEA+120,0x8d8d8d],[SEA+200,0xffffff]];
 for(let i=1;i<st.length;i++)if(h<=st[i][0])return mixc(st[i-1][1],st[i][1],clamp((h-st[i-1][0])/(st[i][0]-st[i-1][0]),0,1));return 0xffffff;}
function sample(x,zz){const s=P.surfaceY(x,zz),isl=P.islandAt(x,zz),top=Math.max(s,isl??-999);let c,h=Math.max(s,SEA);
 if(S.layer==='vyska'){c=isl!==null?heightCol(isl):s<SEA?heightCol(s-0.0001):heightCol(s);h=top;}
 else if(S.layer==='porost'){const pt=(P.flora.patches.v2(Math.floor(x/16)/18,Math.floor(zz/16)/18)+1)/2,l=clamp(P.flora.lush*(0.3+pt),0,1);c=s<SEA&&isl===null?0x10243a:mixc(0x2a2620,0x5bd65b,l);}
 else if(S.layer==='biomy'){if(s<SEA&&isl===null)c=0x1d5f8c;else{const i=P.biomes.indexOf(P.biomeAt(x,zz));c=parseInt(BIOME_COLS[(i<0?0:i)%BIOME_COLS.length].slice(1),16);if(isl!==null)c=mixc(c,0xffffff,0.3);}h=Math.max(top,SEA);}
 else if(isl!==null){c=mixc(P.pal.grassAt(x,zz),0xffffff,0.15);h=isl;}
 else if(s<SEA){c=mixc(P.pal.water,0x000000,clamp((SEA-s)/40,0,0.7));}
 else{const st=P.surfaceOf(P.biomeAt(x,zz)),t0=s<=SEA+1?P.A.shore:st[0];const t=TOP[t0];c=t==='grass'?P.pal.grassAt(x,zz):t??COL[t0];h=s;}
 return [c,h];}
function drawMap(){if(!P||S.tab!=='map')return;clearTimeout(drawT);const cv=$('map'),v=$('mapView');mapRW=Math.ceil(v.clientWidth/R);mapRH=Math.ceil(v.clientHeight/R);
 const z=S.zoom,cx=mc.x,cz=mc.z,img=new ImageData(mapRW,mapRH),tok=++mapToken,H=new Float32Array(mapRW*mapRH),x0=cx-mapRW/2*z,z0=cz-mapRH/2*z;
 legend();let row=0;
 const step=()=>{if(tok!==mapToken)return;const t0=performance.now();
  while(row<mapRH&&performance.now()-t0<14){for(let i=0;i<mapRW;i++){const [c,h]=sample(Math.floor(x0+i*z),Math.floor(z0+row*z));H[row*mapRW+i]=h;
    const l=row>0&&i>0?clamp(1+(h-H[(row-1)*mapRW+i-1])*0.22/Math.max(z,0.5),0.6,1.35):1,o=(row*mapRW+i)*4;
    img.data[o]=clamp((c>>16&255)*l,0,255);img.data[o+1]=clamp((c>>8&255)*l,0,255);img.data[o+2]=clamp((c&255)*l,0,255);img.data[o+3]=255;}row++;}
  if(row<mapRH){$('mapScale').textContent='Mapuji… '+Math.round(row/mapRH*100)+' %';requestAnimationFrame(step);return;}
  // swap in the finished image only, so the old map stays visible while panning or zooming
  if(cv.width!==mapRW||cv.height!==mapRH){cv.width=mapRW;cv.height=mapRH;}cv.getContext('2d').putImageData(img,0,0);rc={x:cx,z:cz};zr=z;mapTransform();
  $('mapScale').textContent=`1 bod = ${z} ${z===1?'blok':'bloky'} · záběr ${Math.round(mapRW*z)} × ${Math.round(mapRH*z)} bloků`;mapImg=img;mapDirty=false;drawOverlay();};
 requestAnimationFrame(step);}
function mapTransform(){const k=zr/S.zoom,W=viewW(),Hh=viewH(),tx=W/2*(1-k)+(rc.x-mc.x)/S.zoom*R,ty=Hh/2*(1-k)+(rc.z-mc.z)/S.zoom*R;
 $('map').style.transform=`translate(${tx}px,${ty}px) scale(${k})`;}
const toS=(x,z)=>[viewW()/2+(x-mc.x)/S.zoom*R,viewH()/2+(z-mc.z)/S.zoom*R];
const toW=(sx,sy)=>({x:Math.round(mc.x+(sx-viewW()/2)/R*S.zoom),z:Math.round(mc.z+(sy-viewH()/2)/R*S.zoom)});
const onPlanet=v=>v.arch===S.arch&&String(v.seed)===String(S.seed)&&v.terrain===S.terrain;
function placeName(v){return String(v.note||'').trim()||`Místo X ${v.cx}, Z ${v.cz}`;}
function drawOverlay(){if(S.tab!=='map'||!P)return;const ov=$('mapOv'),dpr=devicePixelRatio||1,W=viewW(),Hh=viewH();
 if(ov.width!==Math.round(W*dpr)||ov.height!==Math.round(Hh*dpr)){ov.width=Math.round(W*dpr);ov.height=Math.round(Hh*dpr);}
 const ctx=ov.getContext('2d');ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,W,Hh);ctx.font='600 13px Inter,sans-serif';
 const label=(x,y,t,col)=>{const tw=ctx.measureText(t).width;ctx.fillStyle='rgba(10,12,18,.85)';ctx.fillRect(x+10,y-22,tw+12,20);ctx.fillStyle=col||'#fff';ctx.fillText(t,x+16,y-8);};
 if($('lySaved').getAttribute('aria-pressed')==='true')for(const d of savedDocs){const v=d.data();if(!onPlanet(v))continue;const [px,py]=toS(v.cx,v.cz);
  ctx.fillStyle='#ffb454';ctx.beginPath();ctx.moveTo(px,py-8);ctx.lineTo(px+8,py);ctx.lineTo(px,py+8);ctx.lineTo(px-8,py);ctx.closePath();ctx.fill();ctx.strokeStyle='#000';ctx.lineWidth=1.5;ctx.stroke();label(px,py,placeName(v),'#ffd9a8');}
 if($('lyReports').getAttribute('aria-pressed')==='true')for(const r of reports){const c=r.context||{};if(r.status==='hotovo'||c.arch!==S.arch||String(c.seed)!==String(S.seed)||c.terrain!==S.terrain||!Number.isFinite(c.cx))continue;
  const [px,py]=toS(c.cx,c.cz);ctx.fillStyle=KIND[r.kind]?.[1]||'#ff6b5f';ctx.beginPath();ctx.arc(px,py-14,10,0,7);ctx.fill();ctx.beginPath();ctx.moveTo(px-6,py-8);ctx.lineTo(px,py);ctx.lineTo(px+6,py-8);ctx.fill();
  ctx.fillStyle='#0B0E14';ctx.font='700 13px Inter,sans-serif';ctx.fillText('!',px-2,py-9);ctx.font='600 13px Inter,sans-serif';label(px+4,py-10,r.body.slice(0,34)||'Hlášení','#ffd0cb');}
 const eyes=[];
 if($('lyPeople').getAttribute('aria-pressed')==='true'){for(const p of peerList){const q=cleanPl(p.presence.pl);if(!q||!samePlanet(q))continue;const pw=q.size/S.zoom*R,[ax,ay]=toS(q.cx,q.cz);
   ctx.strokeStyle=p.color;ctx.lineWidth=2;ctx.setLineDash([6,4]);ctx.strokeRect(ax-pw/2,ay-pw/2,pw,pw);ctx.setLineDash([]);
   const c=p.presence.cam;if(Array.isArray(c)&&c.length===6&&c.every(Number.isFinite))eyes.push([q.cx+c[0],q.cz+c[2],q.cx+c[3],q.cz+c[5],p.color,names[p.by]||'Kamarád']);}
  eyes.push([S.cx+camera.position.x,S.cz+camera.position.z,S.cx+controls.target.x,S.cz+controls.target.z,me?.color||'#ffffff',(me?.name||'Ty')+' (ty)']);}
 const w=S.size/S.zoom*R,[sx,sy]=toS(S.cx,S.cz);ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.strokeRect(sx-w/2,sy-w/2,w,w);
 for(const [ex,ez,tx,tz,col,lab] of eyes){const [x,y]=toS(ex,ez),a=Math.atan2(tz-ez,tx-ex);
  ctx.fillStyle=col;ctx.globalAlpha=0.3;ctx.beginPath();ctx.moveTo(x,y);ctx.arc(x,y,40,a-0.45,a+0.45);ctx.closePath();ctx.fill();ctx.globalAlpha=1;
  ctx.beginPath();ctx.arc(x,y,7,0,7);ctx.fill();ctx.lineWidth=2;ctx.strokeStyle='#000';ctx.stroke();label(x,y,lab);}
 if(mapSel){const [x,y]=toS(mapSel.x,mapSel.z);ctx.strokeStyle='#ffb454';ctx.lineWidth=3;ctx.beginPath();ctx.arc(x,y,10,0,7);ctx.stroke();ctx.beginPath();ctx.arc(x,y,2,0,7);ctx.fillStyle='#ffb454';ctx.fill();}}
function selectAt(x,z){const h=P.surfaceY(x,z),b=P.biomeAt(x,z);mapSel={x,z};$('mapInfo').innerHTML=`X <b>${x}</b> · Z <b>${z}</b> · výška ${Math.max(h,SEA)} · ${esc(b.replace(/_/g,' '))}`;
 $('mapActs').hidden=false;$('mSaveForm').hidden=true;drawOverlay();renderPlaces();}
function scheduleDraw(){clearTimeout(drawT);mapTransform();drawOverlay();drawT=setTimeout(drawMap,260);}
function zoomAt(f,sx,sy){const nz=clamp(S.zoom*f,0.25,16);if(nz===S.zoom)return;const p=toW(sx,sy);S.zoom=nz;
 mc={x:p.x-(sx-viewW()/2)/R*nz,z:p.z-(sy-viewH()/2)/R*nz};save();scheduleDraw();}
let mdrag=null,lastWheel=0;
$('mapView').addEventListener('pointerdown',e=>{if(e.button!==0)return;mdrag={x:e.clientX,y:e.clientY,mc:{...mc},moved:false,id:e.pointerId};$('mapView').setPointerCapture(e.pointerId);});
$('mapView').addEventListener('pointermove',e=>{if(room&&P){const p=toW(e.clientX,e.clientY);room.presence({map:[p.x,p.z]}).catch(()=>{});}
 if(!mdrag)return;const dx=e.clientX-mdrag.x,dy=e.clientY-mdrag.y;if(!mdrag.moved&&Math.hypot(dx,dy)<5)return;mdrag.moved=true;$('mapView').classList.add('drag');
 mc={x:mdrag.mc.x-dx/R*S.zoom,z:mdrag.mc.z-dy/R*S.zoom};mapTransform();drawOverlay();});
$('mapView').addEventListener('pointerup',e=>{if(!mdrag)return;const d=mdrag;mdrag=null;$('mapView').classList.remove('drag');
 if(d.moved){mc={x:Math.round(mc.x),z:Math.round(mc.z)};scheduleDraw();}else{const p=toW(e.clientX,e.clientY);selectAt(p.x,p.z);}});
$('mapView').addEventListener('pointerleave',()=>{if(room)room.presence({map:null}).catch(()=>{});});
$('mapView').addEventListener('wheel',e=>{e.preventDefault();const now=performance.now();if(now-lastWheel<90)return;lastWheel=now;zoomAt(e.deltaY>0?2:0.5,e.clientX,e.clientY);},{passive:false});
$('zIn').onclick=()=>zoomAt(0.5,viewW()/2,viewH()/2);$('zOut').onclick=()=>zoomAt(2,viewW()/2,viewH()/2);
$('zMe').onclick=()=>{mc={x:S.cx,z:S.cz};scheduleDraw();};
$('layerSeg').onclick=e=>{const b=e.target.closest('button');if(!b)return;S.layer=b.dataset.layer;save();drawMap();};
for(const id of ['lyPeople','lySaved','lyReports'])$(id).onclick=e=>{const b=e.currentTarget;b.setAttribute('aria-pressed',b.getAttribute('aria-pressed')==='true'?'false':'true');drawOverlay();};
addEventListener('resize',()=>{if(S.tab==='map')scheduleDraw();});
$('mGo').onclick=()=>{if(!mapSel)return;S.cx=mapSel.x;S.cz=mapSel.z;S.v=Date.now();save();pushPl();renderHud();build3d();setTab('explore');};
$('mSave').onclick=()=>{if(!mapSel)return;$('mapActs').hidden=true;$('mSaveForm').hidden=false;$('mName').value='';$('mName').focus();};
$('mCancel').onclick=()=>{$('mSaveForm').hidden=true;$('mapActs').hidden=!mapSel;};
$('mSaveForm').onsubmit=async e=>{e.preventDefault();await savePlanet(mapSel.x,mapSel.z,$('mName').value.trim().slice(0,60));$('mSaveForm').hidden=true;$('mapActs').hidden=false;};
$('mTp').onclick=()=>{const pr=PRESETS.find(p=>p[0]===S.preset);if(!pr)return toast('Tahle planeta ve hře zatím není');const p=mapSel||{x:S.cx,z:S.cz};copy(`/nomad planet ${pr[0]}\n/tp @s ${p.x} ${Math.max(P.surfaceY(p.x,p.z),63)+2} ${p.z}`);};
function renderPlaces(){const box=$('places');if(!box)return;const list=savedDocs.filter(d=>onPlanet(d.data()));$('placesCount').textContent=list.length?list.length:'';
 if(!db){box.innerHTML='<p class="muted" style="margin:0;font-size:13px">Uložená místa potřebují připojení k týmu.</p>';return;}
 if(!list.length){box.innerHTML='<p class="muted" style="margin:0;font-size:13px;line-height:1.45">Na této planetě zatím nic. Klikni do mapy na zajímavé místo a dej „Uložit místo“. Uložená místa vidí celý tým.</p>';return;}
 box.textContent='';for(const d of list){const v=d.data(),el=document.createElement('div');el.className='place'+(mapSel&&mapSel.x===v.cx&&mapSel.z===v.cz?' sel':'');
  el.innerHTML=`<button class="pt"><i></i><b></b><span class="muted" style="font-size:12px"></span></button><div class="pa"><button data-a="go">Ve 3D</button><button data-a="ren">Přejmenovat</button><button data-a="del">Smazat</button></div>`;
  el.querySelector('b').textContent=placeName(v);el.querySelector('.pt span').textContent=`${v.cx}, ${v.cz}`;
  el.querySelector('.pt').onclick=()=>{mc={x:v.cx,z:v.cz};selectAt(v.cx,v.cz);scheduleDraw();};
  el.querySelector('[data-a=go]').onclick=()=>{S.cx=v.cx;S.cz=v.cz;S.v=Date.now();save();pushPl();renderHud();build3d();setTab('explore');};
  el.querySelector('[data-a=ren]').onclick=()=>{const b=el.querySelector('b'),i=document.createElement('input');i.className='inp';i.value=String(v.note||'');i.maxLength=60;i.style.height='32px';i.style.fontSize='14px';
   b.replaceWith(i);i.focus();const done=()=>{db.doc('planets/'+d.id).update({note:i.value.trim().slice(0,60)}).catch(()=>toast('Nejde přejmenovat'));};i.onkeydown=k=>{if(k.key==='Enter')i.blur();};i.onblur=done;};
  const del=el.querySelector('[data-a=del]');del.onclick=()=>{if(del.dataset.sure)db.doc('planets/'+d.id).delete().catch(()=>{});else{del.dataset.sure=1;del.textContent='Opravdu?';}};
  box.append(el);}}

let lastMapDraw=0;
(function loop(){requestAnimationFrame(loop);
 if(S.tab==='map'&&performance.now()-lastMapDraw>250){lastMapDraw=performance.now();drawOverlay();}
 if(S.tab!=='map'){followCam();controls.update();if(scene.fog&&W){const d=camera.position.distanceTo(controls.target);scene.fog.near=Math.max(W.n*0.9,d*0.85);scene.fog.far=scene.fog.near+W.n*2.6;}renderer.render(scene,camera);sendCam();}})();


// ---------- live collaboration ----------
function cleanPl(q){if(!q||typeof q!=='object')return null;if(!['paradise','toxic','frozen'].includes(q.arch)||!STYLES.includes(q.terrain))return null;
 const seed=String(q.seed??'').slice(0,40);if(!seed)return null;const num=(v,d)=>Number.isFinite(+v)?clamp(Math.round(+v),-29999984,29999984):d;
 return {arch:q.arch,terrain:q.terrain,seed,lush:clamp(Number(q.lush)||0,0,1),lushAuto:!!q.lushAuto,cx:num(q.cx,0),cz:num(q.cz,0),
  size:[96,128,192].includes(+q.size)?+q.size:128,preset:PRESETS.some(p=>p[0]===q.preset)?q.preset:'',v:Number(q.v)||0};}
const myPl=()=>({arch:S.arch,seed:S.seed,terrain:S.terrain,lush:S.lush,lushAuto:S.lushAuto,cx:S.cx,cz:S.cz,size:S.size,preset:S.preset,v:S.v||0});
const samePlanet=q=>q.arch===S.arch&&String(q.seed)===String(S.seed)&&q.terrain===S.terrain;
const sameArea=q=>samePlanet(q)&&q.cx===S.cx&&q.cz===S.cz&&q.size===S.size;
function pushPl(){if(room)room.presence({pl:myPl()}).catch(()=>{});}
function applyPl(q){const c=cleanPl(q);if(!c)return;const same=sameArea(c)&&c.lush===S.lush&&c.lushAuto===S.lushAuto;
 Object.assign(S,{arch:c.arch,seed:c.seed,terrain:c.terrain,lush:c.lush,lushAuto:c.lushAuto,cx:c.cx,cz:c.cz,size:c.size,preset:c.preset,v:c.v});
 if(!same)refresh(true,true);else save();}
function sendCam(){if(!room||followPeer)return;const t=performance.now();if(t-lastCamT<120)return;lastCamT=t;
 const c=[camera.position.x,camera.position.y,camera.position.z,controls.target.x,controls.target.y,controls.target.z].map(v=>Math.round(v*10)/10),k=c.join();
 if(k!==lastCam){lastCam=k;room.presence({cam:c}).catch(()=>{});}}
function followCam(){if(!followPeer)return;const p=peerList.find(p=>p.peer===followPeer);if(!p){setFollow(null);return;}
 const c=p.presence.cam;if(!Array.isArray(c)||c.length!==6||!c.every(Number.isFinite))return;
 camera.position.lerp(new THREE.Vector3(c[0],c[1],c[2]),0.2);controls.target.lerp(new THREE.Vector3(c[3],c[4],c[5]),0.2);}
function setFollow(peer){followPeer=peer;controls.enabled=!peer;if(room)room.presence({follow:peer?{of:peer}:null}).catch(()=>{});
 const p=peerList.find(p=>p.peer===peer);$('followPill').hidden=!peer;if(p)$('followTxt').textContent='Sleduješ: '+(names[p.by]||'kamaráda');
 if(p?.presence.pl)applyPl(p.presence.pl);if(peer)setTab('explore');renderPeople();}
$('stopFollow').onclick=()=>setFollow(null);
const marks=new Map();
function labelSprite(text,color){const cv=document.createElement('canvas'),x=cv.getContext('2d');cv.width=256;cv.height=64;x.font='600 30px Inter,sans-serif';
 const w=Math.min(250,x.measureText(text).width+24);x.fillStyle='#000a';x.fillRect((256-w)/2,8,w,46);x.fillStyle=color;x.fillRect((256-w)/2,8,6,46);
 x.fillStyle='#fff';x.textAlign='center';x.textBaseline='middle';x.fillText(text,128,32);
 const s=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(cv),depthTest:false,fog:false}));s.scale.set(16,4,1);s.position.y=5;return s;}
function updateMarks(){const seen=new Set();
 for(const p of peerList){const c=p.presence.cam,q=cleanPl(p.presence.pl);if(!Array.isArray(c)||c.length!==6||!c.every(Number.isFinite)||!q||!sameArea(q)||p.peer===followPeer)continue;
  seen.add(p.peer);let m=marks.get(p.peer);const label=names[p.by]||'Kamarád';
  if(!m||m.userData.label!==label||m.userData.color!==p.color){if(m)scene.remove(m);m=new THREE.Group();
   const body=new THREE.Mesh(new THREE.ConeGeometry(1.6,4,12),new THREE.MeshBasicMaterial({color:p.color,fog:false}));body.rotation.x=Math.PI/2;
   const eye=new THREE.Mesh(new THREE.SphereGeometry(1.1,12,8),new THREE.MeshBasicMaterial({color:0xffffff,fog:false}));eye.position.z=-2;
   m.add(body,eye,labelSprite(label,p.color));m.userData={label,color:p.color};scene.add(m);marks.set(p.peer,m);}
  m.position.set(c[0],c[1],c[2]);m.lookAt(c[3],c[4],c[5]);}
 for(const [k,m] of marks)if(!seen.has(k)){scene.remove(m);marks.delete(k);}}
const hexCache={};function toHex(c){if(typeof c!=='string'||c.length>60)return '#ffb454';if(hexCache[c])return hexCache[c];const cv=document.createElement('canvas');cv.width=cv.height=1;
 const x=cv.getContext('2d');x.fillStyle='#ffb454';x.fillStyle=c;x.fillRect(0,0,1,1);const d=x.getImageData(0,0,1,1).data;return hexCache[c]='#'+[d[0],d[1],d[2]].map(v=>v.toString(16).padStart(2,'0')).join('');}
let pplTimer=0;function schedulePeople(){if(!pplTimer)pplTimer=setTimeout(()=>{pplTimer=0;renderPeople();},300);}
function initials(n){return (n||'?').trim().charAt(0).toUpperCase();}
function renderPeople(){const all=[{me:true,color:me?.color||'#56b6ff',name:me?.name||'Ty'},...peerList.map(p=>({peer:p.peer,color:p.color,name:names[p.by]||'Kamarád',pl:cleanPl(p.presence.pl)}))];
 $('avs').innerHTML=all.slice(0,5).map(p=>`<span class="av ${p.peer&&p.peer===followPeer?'follow':''}" style="background:${p.color}" title="${esc(p.name)}">${esc(initials(p.name))}</span>`).join('');
 $('liveCount').textContent=room?(all.length>1?all.length+' online':'jen ty'):'offline';
 $('menuPeople').innerHTML=`<div class="mh">Na planetě</div>`+all.map(p=>`<button data-peer="${p.peer||''}" ${p.me?'disabled':''}><b style="font-weight:600">${esc(p.name)}${p.me?' (ty)':''}</b><br><span class="muted" style="font-size:12px">${p.me?planetName():p.pl?esc(ARCHS[p.pl.arch].name+' '+p.pl.seed+(sameArea(p.pl)?' · stejné místo':'')):'načítá…'}${!p.me?(p.peer===followPeer?' · klikni pro konec sledování':' · klikni a sleduj jeho pohled'):''}</span></button>`).join('');}
$('peopleBtn').onclick=e=>{const m=$('menu'),r=e.currentTarget.getBoundingClientRect();m.hidden=!m.hidden;m.style.top=(r.bottom+8)+'px';m.style.left=Math.min(innerWidth-300,r.left)+'px';renderPeople();};
$('menuPeople').onclick=e=>{const b=e.target.closest('button[data-peer]');if(!b||!b.dataset.peer)return;setFollow(followPeer===b.dataset.peer?null:b.dataset.peer);$('menu').hidden=true;};
$('account').addEventListener('click',()=>{$('menu').hidden=true;});
$('updBtn').addEventListener('click',e=>{if(e.currentTarget.textContent.startsWith('Nainst'))$('menu').hidden=true;});
function onPeers(ch){peerList=ch.peers.filter(p=>!p.sameTab&&p.kind==='viewer').map(p=>({...p,color:toHex(p.presence.who?.c)}));
 let best=null;for(const p of peerList){const q=cleanPl(p.presence.pl);if(!q)continue;if(followPeer===p.peer){best=q;break;}if($('syncOn').checked&&q.v>(S.v||0)&&(!best||q.v>best.v))best=q;}
 if(best&&(best.v!==S.v||followPeer)&&!(sameArea(best)&&best.lush===S.lush))applyPl(best);
 updateMarks();schedulePeople();}
$('syncOn').onchange=()=>{if(room)onPeers({peers:room.peers()});};

// ---------- saved planets ----------
function plTitle(q){return `${ARCHS[q.arch].name} ${q.seed} · ${TER[q.terrain]?.n||q.terrain}`;}
async function savePlanet(cx,cz,note){if(!db)return toast('Ukládání potřebuje připojení k týmu');const q=myPl();delete q.v;q.cx=cx??S.cx;q.cz=cz??S.cz;
 try{await db.collection('planets').add({...q,note:note||'',by:uid,at:Date.now()});toast(note!==undefined?'Místo uloženo – vidí ho celý tým':'Uloženo – najdeš v Nastavení › Uložené');}catch(e){toast('Nejde uložit');}}
$('savePl').onclick=()=>savePlanet();
async function renderSaved(docs){savedDocs=docs;const ul=$('saved');ul.textContent='';$('savedCount').textContent=docs.length?docs.length:'';
 if(!docs.length){ul.innerHTML='<p class="muted" style="margin:0">Zatím nic. Najdi hezkou planetu a dej „Uložit“.</p>';return;}
 for(const d of docs){const v=d.data(),q=cleanPl({...v,size:[96,128,192].includes(+v.size)?v.size:128});if(!q)continue;const el=document.createElement('div');el.className='sv';
  el.innerHTML=`<div class="t"><span class="av" style="width:24px;height:24px;font-size:11px;background:${esc(toHex(v.by&&v.by===uid?me?.color:'#ffd84d'))}">${esc(initials(names[v.by]||'?'))}</span><b></b></div><input class="inp" placeholder="Poznámka – co je tu zajímavé nebo rozbité" aria-label="Poznámka"><div class="inrow"><button class="btn pri" style="flex:1">Otevřít</button><button class="btn" style="flex:1">Smazat</button></div>`;
  el.querySelector('b').textContent=plTitle(q)+` · X ${q.cx}, Z ${q.cz}`;const inp=el.querySelector('input');inp.value=String(v.note||'').slice(0,300);
  inp.onchange=()=>db.doc('planets/'+d.id).update({note:inp.value.slice(0,300)}).catch(()=>toast('Nejde uložit poznámku'));
  const [open,del]=el.querySelectorAll('.inrow button');open.onclick=()=>{q.v=Date.now();applyPl(q);S.v=q.v;pushPl();};
  del.onclick=()=>{if(del.dataset.sure)db.doc('planets/'+d.id).delete().catch(()=>{});else{del.dataset.sure=1;del.textContent='Opravdu?';}};
  ul.append(el);}
 renderPlaces();if(S.tab==='map')drawOverlay();}

const KIND={chyba:['Chyba','#ff8a7a'],vzhled:['Vzhled','#ffb454'],napad:['Nápad','#7FD3FF'],pad:['Pád hry','#ff6b5f']};
// ---------- team board (reports) ----------
const STATUS=[['nahlaseno','Nové','Čeká, až se na to Claude podívá'],['pracuje','Opravuje se','Claude na tom pracuje'],['otestovat','Vyzkoušej','Opraveno – ověř ve hře nebo v náhledu'],['hotovo','Vyřešeno','Ověřeno, že funguje']];
let reports=[],boardTimer=0;
async function loadBoard(){if(!window.nomadCloud){$('board').innerHTML='<p class="muted">Hlášení potřebují připojení k týmu (menu s lidmi › Účet a kód týmu).</p>';return;}await pollReports();renderBoard();}
function when(t){const d=(Date.now()-Date.parse(t))/60000;return d<1?'teď':d<60?Math.round(d)+' min':d<1440?Math.round(d/60)+' h':Math.round(d/1440)+' d';}
function renderBoard(){const mine=$('onlyMine').checked,uidv=window.nomadCloud?.uid;
 $('board').innerHTML=STATUS.map(([k,n,why],si)=>{const list=reports.filter(r=>r.status===k&&(!mine||r.by_id===uidv));
  return `<section class="colm"><h3>${n} <span class="muted" style="font-size:12px">${list.length}</span></h3><div class="why">${why}</div>${list.map(r=>`<button class="tc" data-id="${esc(r.id)}">${r.preview&&/^data:image\/jpeg;base64,/.test(r.preview)?`<img alt="" src="${r.preview}">`:''}<b style="font-weight:500;font-size:14px;line-height:1.35">${esc(r.body.slice(0,90)||'(bez popisu)')}</b><span style="display:flex;gap:6px;align-items:center"><span class="tag" style="background:${KIND[r.kind][1]}22;color:${KIND[r.kind][1]}">${KIND[r.kind][0]}</span><span class="muted" style="margin-left:auto;font-size:12px">${esc(r.author)} · ${when(r.created_at)}</span></span><span class="steps">${STATUS.map((x,i)=>`<i class="${i<=si?'on':''}"></i>`).join('')}</span>${k==='otestovat'?`<span class="tcacts"><span role="button" tabindex="0" class="btn pri" data-quick="hotovo" style="flex:1;height:34px">Funguje ✓</span><span role="button" tabindex="0" class="btn" data-quick="nahlaseno" style="flex:1;height:34px">Pořád ne</span></span>`:''}</button>`).join('')}</section>`;}).join('');}
$('onlyMine').onchange=renderBoard;
$('board').onclick=async e=>{const q=e.target.closest('[data-quick]'),b=e.target.closest('.tc');if(!b)return;if(q){e.stopPropagation();await setStatus(b.dataset.id,q.dataset.quick);return;}const r=reports.find(r=>r.id===b.dataset.id);if(!r)return;const c=window.nomadCloud;
 const ctx=r.context||{};const d=$('detail');
 d.innerHTML=`<h2 style="font-size:18px"></h2><div id="dImg" class="muted" style="font-size:13px">Načítám screenshot…</div><p style="margin:0;white-space:pre-wrap"></p>
  <div class="ctx">${['planeta','misto','verze','autor'].map(k=>`<span title="">${esc(ctx[k]||'')}</span>`).join('')}</div>
  ${r.claude_note?`<div class="info"><b>Claude:</b> <span></span></div>`:''}
  <span class="lbl">Přesunout do</span><div class="inrow" style="flex-wrap:wrap">${STATUS.map(([k,n])=>`<button class="btn ${k===r.status?'pri':''}" data-st="${k}">${n}</button>`).join('')}</div>
  <button class="btn" id="dDel">Smazat hlášení</button>`;
 d.querySelector('h2').textContent=KIND[r.kind][0]+' · '+r.author+' · '+when(r.created_at);d.querySelector('p').textContent=r.body;
 if(r.claude_note)d.querySelector('.info span').textContent=r.claude_note;
 d.querySelectorAll('[data-st]').forEach(x=>x.onclick=async()=>{await setStatus(r.id,x.dataset.st);d.querySelectorAll('[data-st]').forEach(y=>y.classList.toggle('pri',y===x));});
 $('dDel').onclick=async()=>{if(!$('dDel').dataset.sure){$('dDel').dataset.sure=1;$('dDel').textContent='Opravdu smazat?';return;}await c.sb.from('nomad_reports').delete().eq('id',r.id);d.innerHTML='<p class="muted">Smazáno.</p>';loadBoard();announce();};
 const {data}=await c.sb.from('nomad_reports').select('image').eq('id',r.id).single();const box=$('dImg');
 if(box){if(data&&/^data:image\/jpeg;base64,/.test(data.image)){box.innerHTML='';const im=new Image();im.src=data.image;im.alt='Screenshot hlášení';im.style.cssText='width:100%;border-radius:10px';box.append(im);}else box.textContent='Bez screenshotu';}};
async function setStatus(id,st){const c=window.nomadCloud,r=reports.find(r=>r.id===id);if(!c||!r)return;
 const {error}=await c.sb.from('nomad_reports').update({status:st,updated_at:new Date().toISOString()}).eq('id',id);if(error)return toast('Nejde změnit stav');
 r.status=st;seen[id]=st;renderBoard();announce();toast(st==='hotovo'?'Super, označeno jako vyřešené':st==='nahlaseno'?'Vráceno – Claude se na to podívá znovu':'Stav změněn');}
// status changes made by others (or Claude) show up as notifications and a badge
let seen={};try{seen=JSON.parse(localStorage.getItem('mod.seen')||'{}');}catch(e){}
async function pollReports(){const c=window.nomadCloud;if(!c)return;
 const {data}=await c.sb.from('nomad_reports').select('id,kind,body,context,author,by_id,status,created_at,preview,claude_note').eq('team',c.team).order('created_at',{ascending:false}).limit(150);
 if(!data)return;const first=!Object.keys(seen).length;
 for(const r of data){const was=seen[r.id];if(!first&&was&&was!==r.status){const n=STATUS.find(s=>s[0]===r.status)?.[1]||r.status;toast(`Hlášení „${r.body.slice(0,40)}“: ${n}`);}seen[r.id]=r.status;}
 try{localStorage.setItem('mod.seen',JSON.stringify(seen));}catch(e){}
 reports=data;const todo=data.filter(r=>r.status==='otestovat').length;$('repBadge').hidden=!todo;$('repBadge').textContent=todo;
 if(S.tab==='team')renderBoard();if(S.tab==='map')drawOverlay();}
function announce(){window.__nomadChannel?.send({type:'broadcast',event:'reports',payload:{}}).catch(()=>{});}
function hookReportsChannel(){const ch=window.__nomadChannel;if(ch&&!ch.__rep){ch.__rep=1;ch.on('broadcast',{event:'reports'},()=>pollReports());}}
$('newReport2').onclick=()=>openReport();
setInterval(pollReports,45000);

// ---------- report for Claude ----------
let shotImg=null,shapes=[],tool='arrow',drag=null,kind='chyba';
const shot=$('shot'),sctx=shot.getContext('2d');
async function capture(){if(window.nomadApp?.capture){try{return await window.nomadApp.capture();}catch(e){}}renderer.render(scene,camera);return canvas.toDataURL('image/png');}
function ctxInfo(){const pr=PRESETS.find(p=>p[0]===S.preset);return {planeta:`${ARCHS[S.arch].name} · seed ${S.seed} · ${TER[P.style].n} · porost ${Math.round(P.flora.lush*100)} %`,
 misto:`X ${S.cx}, Z ${S.cz} · výřez ${S.size}`+(S.tab==='map'?' · mapa':''),verze:'aplikace '+($('ver').textContent.replace('verze ','')||'?'),autor:window.nomadCloud?.name||'(offline)',
 seed:S.seed,arch:S.arch,terrain:S.terrain,style:P.style,lush:P.flora.lush,cx:S.cx,cz:S.cz,size:S.size,preset:pr?pr[0]:'',tab:S.tab,
 cam:[camera.position.x,camera.position.y,camera.position.z,controls.target.x,controls.target.y,controls.target.z].map(v=>Math.round(v*10)/10),night:S.night};}
async function openReport(){if(!$('report').hidden)return;closePop();$('menu').hidden=true;const url=await capture();shotImg=new Image();
 shotImg.onload=()=>{shapes=[];$('report').hidden=false;fitShot();drawShot();$('rBody').focus();};shotImg.src=url;
 const c=ctxInfo();$('ctx').innerHTML=[ 'Screenshot s kresbou',c.planeta,c.misto,c.verze,'Log Minecraftu, je-li',c.autor].map(t=>`<span title="${esc(t)}">${esc(t)}</span>`).join('');}
function closeReport(){$('report').hidden=true;$('txtIn')?.remove();}
function fitShot(){const wrap=$('shotWrap').getBoundingClientRect(),mw=wrap.width-40,mh=wrap.height-110,s=Math.min(mw/shotImg.width,mh/shotImg.height,1);
 shot.width=shotImg.width;shot.height=shotImg.height;shot.style.width=Math.round(shotImg.width*s)+'px';shot.style.height=Math.round(shotImg.height*s)+'px';}
function drawShapes(c,list){c.lineCap='round';c.lineJoin='round';c.strokeStyle='#ff4d4d';c.fillStyle='#ff4d4d';const lw=Math.max(4,shotImg.width/300);c.lineWidth=lw;
 for(const s of list){c.beginPath();if(s.t==='arrow'){const [x1,y1]=s.a,[x2,y2]=s.b,a=Math.atan2(y2-y1,x2-x1),h=lw*5;c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke();
   c.beginPath();c.moveTo(x2,y2);c.lineTo(x2-h*Math.cos(a-0.45),y2-h*Math.sin(a-0.45));c.lineTo(x2-h*Math.cos(a+0.45),y2-h*Math.sin(a+0.45));c.closePath();c.fill();}
  else if(s.t==='circle'){c.ellipse((s.a[0]+s.b[0])/2,(s.a[1]+s.b[1])/2,Math.abs(s.b[0]-s.a[0])/2+1,Math.abs(s.b[1]-s.a[1])/2+1,0,0,7);c.stroke();}
  else if(s.t==='pen'){s.p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke();}
  else if(s.t==='text'){const fs=Math.max(22,shotImg.width/45);c.font=`700 ${fs}px Inter,sans-serif`;const w=c.measureText(s.s).width;c.fillStyle='#ff4d4d';c.fillRect(s.a[0]-8,s.a[1]-fs,w+16,fs*1.35);c.fillStyle='#fff';c.fillText(s.s,s.a[0],s.a[1]+fs*0.08);c.fillStyle='#ff4d4d';}}}
function drawShot(){sctx.drawImage(shotImg,0,0);drawShapes(sctx,drag&&drag.t!=='text'?[...shapes,drag]:shapes);}
const pt=e=>{const r=shot.getBoundingClientRect();return [(e.clientX-r.left)/r.width*shot.width,(e.clientY-r.top)/r.height*shot.height];};
shot.onpointerdown=e=>{const p=pt(e);if(tool==='text'){textAt(e,p);return;}shot.setPointerCapture(e.pointerId);drag=tool==='pen'?{t:'pen',p:[p]}:{t:tool,a:p,b:p};drawShot();};
shot.onpointermove=e=>{if(!drag)return;const p=pt(e);if(drag.t==='pen')drag.p.push(p);else drag.b=p;drawShot();};
shot.onpointerup=()=>{if(drag){shapes.push(drag);drag=null;drawShot();}};
function textAt(e,p){$('txtIn')?.remove();const i=document.createElement('input');i.id='txtIn';i.placeholder='Napiš a Enter';const wr=$('shotWrap').getBoundingClientRect();
 i.style.left=(e.clientX-wr.left)+'px';i.style.top=(e.clientY-wr.top-18)+'px';$('shotWrap').append(i);i.focus();
 i.onkeydown=k=>{if(k.key==='Enter'){if(i.value.trim())shapes.push({t:'text',a:p,s:i.value.trim().slice(0,80)});i.remove();drawShot();}if(k.key==='Escape'){i.remove();k.stopPropagation();}};}
$('tools').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.id==='undo'){shapes.pop();drawShot();return;}tool=b.dataset.tool;
 for(const x of $('tools').querySelectorAll('[data-tool]'))x.classList.toggle('on',x===b);};
$('kinds').onclick=e=>{const b=e.target.closest('button');if(!b)return;kind=b.dataset.k;for(const x of $('kinds').children)x.classList.toggle('on',x===b);};
function exportShot(maxW,q){const s=Math.min(1,maxW/shotImg.width),c=document.createElement('canvas');c.width=Math.round(shotImg.width*s);c.height=Math.round(shotImg.height*s);
 const x=c.getContext('2d');x.drawImage(shot,0,0,c.width,c.height);return c.toDataURL('image/jpeg',q);}
$('rClose').onclick=closeReport;
$('rCopy').onclick=async()=>{drawShot();const text=reportText();if(window.nomadApp?.copyImage){await window.nomadApp.copyImage(exportShot(1600,0.85),text);toast('Obrázek i text jsou ve schránce – vlož je do chatu');}else copy(text);};
function reportText(){const c=ctxInfo();return `[${KIND[kind][0]}] ${$('rBody').value.trim()}\n\nPlaneta: ${c.planeta}\nMísto: ${c.misto}\n${c.verze}\nKamera: ${c.cam.join(', ')}`;}
$('rSend').onclick=async()=>{const c=window.nomadCloud;if(!c){toast('Odeslat jde jen s připojením k týmu – použij „Jen zkopírovat“');return;}
 if(!$('rBody').value.trim()){toast('Napiš pár slov, co se děje');$('rBody').focus();return;}
 const btn=$('rSend');btn.disabled=true;btn.textContent='Odesílám…';drawShot();
 let log='';try{log=(await window.nomadApp?.logTail?.())||'';}catch(e){}
 const row={team:c.team,kind,body:$('rBody').value.trim().slice(0,4000),context:ctxInfo(),image:exportShot(1600,0.8),preview:exportShot(640,0.6),log:log.slice(-58000),author:c.name,by_id:c.uid};
 const {error}=await c.sb.from('nomad_reports').insert(row);btn.disabled=false;btn.textContent='Odeslat hlášení';
 if(error){toast('Nepodařilo se odeslat: '+error.message);return;}announce();$('rBody').value='';closeReport();toast('Odesláno – napiš Claudovi „podívej se na nová hlášení“');pollReports();pollReports();};
$('reportBtn').onclick=()=>openReport();
addEventListener('resize',()=>{if(!$('report').hidden&&shotImg){fitShot();drawShot();}});

// ---------- start ----------
(async()=>{
 const [r,u,d]=await Promise.all(['room','user','db'].map(n=>(window.claude&&window.claude.use?window.claude.use(n):Promise.resolve(null)).catch(()=>null)));
 room=r;user=u;db=d;if(user){me=await user.me();uid=me.id;}
 if(room){const t=Date.now();if(me)room.presence({who:{c:me.color,t}}).catch(()=>{});pushPl();
  room.onPeers(onPeers,()=>{room=null;$('liveDot').classList.remove('on');renderPeople();});room.onConnection(c=>{$('liveDot').classList.toggle('on',c);});hookReportsChannel();}
 if(db){let tm=setTimeout(()=>{},10000);db.collection('planets').orderBy('at','desc').limit(100).onSnapshot(s=>{clearTimeout(tm);renderSaved(s.docs);},()=>clearTimeout(tm));}
 else renderSaved([]);
 renderPeople();pollReports();
})();
setTab('explore');refresh(true);
}
