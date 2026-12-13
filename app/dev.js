// MOD · Vývoj (build, run, log) and Obsah (biome editor)
{
const $=id=>document.getElementById(id),app=window.nomadApp,M=()=>window.MOD,esc=s=>M().esc(s);
const when=t=>{if(!t)return '–';const d=(Date.now()-t)/60000;return d<1?'teď':d<60?'před '+Math.round(d)+' min':d<1440?'před '+Math.round(d/60)+' h':new Date(t).toLocaleDateString('cs-CZ');};
// ---------------------------------------------------------------- Vývoj
let javaRun=false;const LOG=[],MAXLOG=6000;let filter='all',q='',nErr=0,nWarn=0,crash=null,buildState=null,mcState='idle',renderT=0;
function cls(l){if(/\b(ERROR|FATAL|SEVERE)\b|Exception|^\s+at |Caused by|FAILURE|error:/.test(l))return 'e';if(/\bWARN(ING)?\b/.test(l))return 'w';if(/nomad/i.test(l))return 'n';return 'i';}
const CRASH=[[/Feature order cycle/i,'Smyčka v pořadí featur biomu','Některý biom má featury v jiném pořadí než ostatní – musím srovnat pořadí.'],
 [/OutOfMemoryError/i,'Hře došla paměť','Je potřeba zvýšit paměť pro Minecraft.'],
 [/Mixin|InvalidInjectionException/i,'Chyba mixinu','Některá úprava herního kódu se nepovedla napojit.'],
 [/Missing (mod|dependenc)|requires .* mod|Mod .* requires/i,'Chybí mod nebo závislost','Některý mod potřebuje jiný mod, který chybí.'],
 [/compileJava FAILED|error: .*\.java|Compilation failed/i,'Kód modu nejde sestavit','V Javě je chyba – pošli mi to a opravím ji.'],
 [/FAILURE: Build failed/i,'Sestavení selhalo','Gradle skončil chybou.'],
 [/Crash report saved|---- Minecraft Crash Report ----|Exception in thread/i,'Hra spadla','Minecraft spadl – detail je v logu.']];
// only real errors count (a warning about a missing optional mod is not a crash); a more specific cause replaces a generic one
function detect(l){if(cls(l)!=='e'&&!/Crash report saved|---- Minecraft Crash Report ----/i.test(l))return false;
 for(let i=0;i<CRASH.length;i++){const [re,t,d]=CRASH[i];if(re.test(l)){if(!crash||i<crash.i)crash={i,t,d,line:l.trim().slice(0,200)};showCrash();return true;}}return false;}
function showCrash(){$('crash').hidden=!crash;if(crash){$('crashT').textContent=crash.t;$('crashD').textContent=crash.d+' · '+crash.line;}$('devBadge').hidden=!crash;}
function addLine(task,l){const c=cls(l);if(c==='e')nErr++;if(c==='w')nWarn++;LOG.push({task,l,c});if(LOG.length>MAXLOG)LOG.splice(0,LOG.length-MAXLOG);detect(l);
 if(/Server thread\/INFO.*joined the game|Preparing spawn area|Loading Minecraft/i.test(l)&&task==='client'){mcState=/joined/i.test(l)?'ingame':'starting';devUi();}
 if(!renderT)renderT=setTimeout(renderLog,150);}
function renderLog(){renderT=0;$('nErr').textContent=nErr;$('nWarn').textContent=nWarn;const box=$('logBody'),stick=box.scrollTop+box.clientHeight>=box.scrollHeight-30;
 const ql=q.toLowerCase(),rows=LOG.filter(x=>(filter==='all'||(filter==='err'&&x.c==='e')||(filter==='warn'&&x.c==='w')||(filter==='nomad'&&/nomad/i.test(x.l)))&&(!ql||x.l.toLowerCase().includes(ql))).slice(-1500);
 box.innerHTML=rows.length?rows.map(x=>`<div class="${x.c}">${esc(x.l)}</div>`).join(''):'<p class="muted">Nic tu není.</p>';if(stick)box.scrollTop=box.scrollHeight;}
$('logF').onclick=e=>{const b=e.target.closest('button');if(!b)return;filter=b.dataset.f;for(const x of $('logF').children)x.classList.toggle('on',x===b);renderLog();};
$('logQ').oninput=e=>{q=e.target.value;renderLog();};
$('logClear').onclick=()=>{LOG.length=0;nErr=nWarn=0;crash=null;showCrash();renderLog();};
window.devLogTail=()=>LOG.slice(-200).map(x=>x.l).join('\n');
async function refreshStatus(){if(!app?.devStatus){$('dvDir').textContent='Vývoj funguje jen v nainstalované aplikaci.';return;}
 const s=await app.devStatus();$('dvDir').textContent=s.ok?'Projekt: '+s.dir:'Projekt modu nenalezen ('+s.dir+'). Vyber složku, kde je build.gradle.';
 $('dvBuild').textContent=buildState==='run'?'Sestavuji…':buildState==='bad'?'Selhalo':s.lastBuild?'Úspěšné · '+when(s.lastBuild):'Zatím ne';
 $('dvEdit').textContent=when(s.lastEdit);$('dvJava').textContent=s.java?'Java 21 ✓':'Nenalezena';$('dvJavaBtn').hidden=!!s.java||javaRun;
 $('dvMods').textContent=s.mods??'–';$('dvModList').textContent=s.modList??'–';$('dvModProb').textContent=s.modProblems?.length?s.modProblems.length:'Žádné';
 $('modDot').className='stdot '+(s.modProblems?.length?'bad':s.mods?'ok':'');
 $('buildDot').className='stdot '+(buildState==='run'?'run':buildState==='bad'?'bad':s.lastBuild?'ok':'');
 for(const id of ['dvBuildBtn','dvRun','dvModsBtn'])$(id).disabled=!s.ok;if(s.running){if(s.running.includes('client')&&mcState==='idle')mcState='starting';}devUi();}
function devUi(){const run=mcState==='starting'||mcState==='ingame';$('mcState').textContent={idle:'Neběží',starting:'Spouští se…',ingame:'Běží – jsi ve hře',crashed:'Spadl',stopped:'Ukončen'}[mcState];
 $('mcDot').className='stdot '+(mcState==='ingame'?'ok':mcState==='starting'?'run':mcState==='crashed'?'bad':'');$('dvRun').disabled=run;$('dvStop').disabled=!run;
 $('dvBuildBtn').textContent=buildState==='run'?'Sestavuji…':'Sestavit';$('dvBuildBtn').disabled=buildState==='run';
 const pr=M().PRESETS.find(p=>p[0]===M().state.preset);$('dvTp').textContent=pr?`/nomad planet ${pr[0]}`:'/nomad planet paradise';}
async function start(task){const r=await app.devRun(task);if(!r.ok){M().toast(r.error);return false;}
 if(task!=='mods'){crash=null;showCrash();}addLine(task,'▶ '+({build:'Sestavuji mod…',client:'Spouštím Minecraft…',mods:'Stahuji a kontroluji mody…'})[task]);return true;}
$('dvBuildBtn').onclick=async()=>{if(await start('build')){buildState='run';refreshStatus();}};
// before every start: make sure the project matches the newest version on GitHub
async function ensureLatest(){if(!app?.syncStatus)return;$('dvRun').disabled=true;$('mcState').textContent='Ověřuji verzi na GitHubu…';addLine('sync','▶ Ověřuji, že máš nejnovější verzi projektu…');
 const s=await app.syncStatus();
 if(s.error||!s.ok){addLine('sync','! Verzi nejde ověřit ('+(s.error||'projekt nenalezen')+') – spouštím, co máš.');M().toast('Verzi nejde ověřit – spouštím tvoji verzi');return;}
 if(s.behind){addLine('sync','▶ Na GitHubu je novější verze – stahuji '+s.behind+' souborů…');const r=await app.syncPull(false);
  if(!r.ok){addLine('sync','✗ '+r.error);M().toast('Novinky se nepodařilo stáhnout: '+r.error);}else addLine('sync','✓ Staženo '+(r.downloaded+r.removed)+' souborů');}
 else addLine('sync','✓ Máš nejnovější verzi ('+s.remote.message+')');
 await applyShared();
 const left=(s.conflict||[]).length;if(left){addLine('sync','! '+left+' souborů máš jinak než na GitHubu – nechávám tvoje.');M().toast(left+' souborů máš jinak než na GitHubu – víc ve Společném projektu');}
 refreshSync(true);}
$('dvRun').onclick=async()=>{await ensureLatest();if(await start('client')){mcState='starting';devUi();}else devUi();};
$('dvStop').onclick=()=>app.devStop('client');
$('dvModsBtn').onclick=()=>start('mods');
$('dvJavaBtn').onclick=async()=>{const r=await app.javaInstall();if(!r.ok)return M().toast(r.error);javaRun=true;$('dvJavaBtn').hidden=true;addLine('java','▶ Instaluji Javu 21… Když se Windows zeptá, jestli povolit změny, klikni Ano.');};
$('dvOpen').onclick=()=>app.devOpen('project');
$('dvPick').onclick=async()=>{const r=await app.devPick();if(r?.error)M().toast(r.error);else if(r)refreshStatus();};
$('dvTpCopy').onclick=()=>M().copy($('dvTp').textContent);
$('crashSend').onclick=()=>M().openReport({kind:'pad',body:(crash?crash.t+': '+crash.line:'Pád hry')+'\n\n',log:window.devLogTail()});
if(app?.onDevLine){app.onDevLine(d=>addLine(d.task,d.line));
 app.onDevDone(d=>{addLine(d.task,(d.code===0?'✓ Hotovo':'✗ Skončilo s kódem '+d.code));
  if(d.task==='build'){buildState=d.code===0?null:'bad';if(d.code===0)M().toast('Mod je sestavený');}
  if(d.task==='client')mcState=crash?'crashed':'stopped';
  if(d.task==='java'){javaRun=false;M().toast(d.code===0?'Java 21 je nainstalovaná':'Instalace Javy se nepovedla – podívej se do logu');}
  refreshStatus();});}
// ---------------------------------------------------------------- Společný projekt (github.com/Henstli/nomad-mod)
let syncBusy=false,seenCommit=null,forceSure=false;
async function refreshSync(quiet){if(!app?.syncStatus){$('syncState').textContent='Funguje jen v nainstalované aplikaci.';$('syncPull').disabled=true;return;}
 if(syncBusy)return;const s=await app.syncStatus();
 $('syncNews').hidden=true;$('syncMine').hidden=true;$('syncConf').hidden=true;$('syncClone').hidden=true;$('syncPull').hidden=false;$('syncPull').disabled=false;
 if(s.error&&!s.remote){$('syncDot').className='stdot bad';$('syncState').textContent='Nejde se spojit s GitHubem: '+s.error;return;}
 if(!s.ok){$('syncDot').className='stdot';$('syncState').textContent='Projekt modu na tomhle počítači ještě není. Stáhni si ho – vytvoří se složka „nomad“.';$('syncPull').hidden=true;$('syncClone').hidden=false;return;}
 if(s.behind){$('syncDot').className='stdot run';$('syncState').textContent=(s.behind===1?'Je tu 1 změněný soubor':'Jsou tu novinky ('+s.behind+' souborů)')+' – stáhni si je.';
  if(s.news?.length){$('syncNews').hidden=false;$('syncNews').innerHTML=s.news.map(n=>`<li><span>${esc(n.msg)}</span><small>${when(Date.parse(n.date))}</small></li>`).join('');}
  if(seenCommit!==s.remote.commit&&!quiet&&M()?.state.tab!=='dev')M().toast('Do modu přibyly novinky – Vývoj → Stáhnout novinky');}
 else{$('syncDot').className='stdot ok';$('syncState').textContent='Máš nejnovější verzi · '+s.remote.message+' · '+when(Date.parse(s.remote.date));$('syncPull').disabled=true;}
 seenCommit=s.remote.commit;
 if(s.mine?.length){$('syncMine').hidden=false;$('syncMine').textContent=(s.mine.length===1?'1 tvoje úprava čeká':s.mine.length+' tvých úprav čeká')+' na zapsání na GitHub (u vás obou už platí, stahování ji nepřepíše).';}
 if(s.conflict?.length){$('syncConf').hidden=false;forceSure=false;$('syncForce').textContent='Přepsat je verzí ze společného projektu';
  $('syncConfT').textContent=`${s.conflict.length===1?'1 soubor máš':s.conflict.length+' souborů máš'} změněných jinak než ve společném projektu, proto je nepřepisuji: ${s.conflict.slice(0,4).map(f=>f.split('/').pop()).join(', ')}${s.conflict.length>4?'…':''}`;}}
async function pull(force){await applyShared();syncBusy=true;$('syncPull').disabled=true;$('syncPull').textContent='Stahuji…';addLine('sync','▶ Stahuji novinky ze společného projektu…');
 const r=await app.syncPull(force);syncBusy=false;$('syncPull').textContent='Stáhnout novinky';
 if(!r.ok){M().toast(r.error);addLine('sync','✗ '+r.error);}
 else{const n=r.downloaded+r.removed;addLine('sync','✓ Hotovo – '+(n?n+' souborů':'nic nového'));M().toast(n?'Staženo – projeví se při dalším spuštění Minecraftu':'Nic nového');}
 refreshSync(true);refreshStatus();}
// edits saved in the app by anyone in the team: written into this project immediately (Supabase), long before Claude puts them on GitHub
let applying=false;
async function applyShared(){const c=window.nomadCloud;if(!c?.sb||!app?.sharedApply||applying)return 0;applying=true;
 try{const {data,error}=await c.sb.from('nomad_changes').select('id,path,content,author,by_id,created_at').eq('team',c.team).eq('status','ceka').order('created_at',{ascending:true}).limit(300);
  if(error||!data?.length)return 0;
  const latest={};for(const r of data)latest[r.path]=r;let n=0;const del=data.filter(x=>latest[x.path].id!==x.id).map(x=>x.id);
  for(const r of Object.values(latest)){const res=await app.sharedApply(r.path,r.content);if(res?.error)continue;
   if(res.written){n++;addLine('sync','↓ '+(r.by_id===c.uid?'Tvoje úprava':(r.author||'Kamarád'))+': '+r.path.split('/').slice(-2).join('/'));}
   if(res.committed)del.push(r.id);}
  if(del.length)await c.sb.from('nomad_changes').delete().in('id',del);
  if(n){M().toast(n===1?'Přišla úprava od kamaráda – už ji máš':'Přišlo '+n+' úprav od kamaráda – už je máš');biomes=[];if(M()?.state.tab==='content')loadBiomes();}
  return n;}catch(e){return 0;}finally{applying=false;}}
window.modApplyShared=applyShared;
function hookChanges(){const ch=window.__nomadChannel;if(ch&&!ch.__chg){ch.__chg=1;ch.on('broadcast',{event:'changes'},()=>applyShared());}}
setInterval(hookChanges,3000);
$('syncPull').onclick=()=>pull(false);
$('syncForce').onclick=()=>{if(!forceSure){forceSure=true;$('syncForce').textContent='Opravdu? Tvoje změny v nich zmizí';return;}pull(true);};
$('syncClone').onclick=async()=>{syncBusy=true;$('syncClone').disabled=true;$('syncClone').textContent='Stahuji…';addLine('sync','▶ Stahuji celý projekt…');
 const r=await app.syncClone();syncBusy=false;$('syncClone').disabled=false;$('syncClone').textContent='Stáhnout projekt';
 if(r===null){addLine('sync','Zrušeno');return;}
 if(!r.ok){M().toast(r.error);addLine('sync','✗ '+r.error);return;}
 addLine('sync','✓ Projekt je v '+r.dir);M().toast('Projekt stažený. Teď Java (pokud chybí), pak „Stáhnout a zkontrolovat mody“ a „Spustit“.');refreshSync(true);refreshStatus();biomes=[];};
if(app?.onSyncProgress)app.onSyncProgress(d=>{$('syncPull').textContent=$('syncClone').textContent='Stahuji '+d.done+'/'+d.total+'…';});
// ---------------------------------------------------------------- Obsah: biomes
let biomes=[],cur=null,draft=null;
const ARCH_N={paradise:'Paradise',toxic:'Toxic',frozen:'Frozen'};
const hexOf=n=>'#'+(Number(n)>>>0).toString(16).padStart(6,'0').slice(-6);
async function loadBiomes(){if(!app?.biomes){$('bioList').innerHTML='<p class="muted">Obsah funguje jen v nainstalované aplikaci.</p>';return;}
 const r=await app.biomes();if(r.error){$('bioList').innerHTML=`<p class="muted">${esc(r.error)}</p><button class="btn" onclick="document.getElementById('dvPick').click()">Vybrat složku projektu</button>`;return;}
 biomes=r.biomes;renderList();if(!cur&&biomes[0])pick(biomes[0]);}
function renderList(){const by={};for(const b of biomes)(by[b.arch]=by[b.arch]||[]).push(b);
 $('bioList').innerHTML=Object.keys(by).sort().map(a=>`<div class="grp">${esc(ARCH_N[a]||a)}</div>`+by[a].map(b=>`<button class="bio ${cur===b?'sel':''}" data-k="${esc(b.arch+'/'+b.name)}"><b style="font-weight:500">${esc(b.name.replace(/_/g,' '))}</b><small>${(b.json.spawners?.creature||[]).length} druhů zvířat</small></button>`).join('')).join('');}
$('bioList').onclick=e=>{const b=e.target.closest('.bio');if(!b)return;const [a,n]=b.dataset.k.split('/');pick(biomes.find(x=>x.arch===a&&x.name===n));};
function pick(b){if(draft&&cur&&JSON.stringify(draft)!==JSON.stringify(cur.json)&&!confirmLeave())return;cur=b;draft=JSON.parse(JSON.stringify(b.json));renderList();renderBiome();}
function confirmLeave(){M().toast('Máš neuložené změny – nejdřív ulož nebo zahoď');return false;}
const STEPS=['Suroviny','Jezera','Útvary pod zemí','Povrchové struktury','Zvláštní','Podzemní struktury','Rudy','Podzemní dekorace','Prameny','Rostliny','Úpravy povrchu'];
function renderBiome(){const j=draft,e=j.effects||{},feats=(j.features||[]).flat();
 $('bioMain').innerHTML=`<div style="display:flex;align-items:baseline;gap:10px;flex-wrap:wrap"><h1 style="font-size:24px">${esc(cur.name.replace(/_/g,' '))}</h1><span class="muted" style="font-size:13px">nomad:${esc(cur.arch)}/${esc(cur.name)}</span><span id="dirty" class="dirty" hidden>Neuložené změny</span></div>
  <div><span class="lbl">Barvy biomu (planeta je ve hře přebarví podle seedu)</span><div class="swatches" style="margin-top:8px">${[['Nebe',e.sky_color],['Mlha',e.fog_color],['Voda',e.water_color],['Voda – mlha',e.water_fog_color]].filter(x=>x[1]!==undefined).map(([n,c])=>`<span><i style="background:${hexOf(c)}"></i>${n}</span>`).join('')}</div></div>
  <div><span class="lbl">Rudy a featury (${feats.length})</span>${(j.features||[]).map((st,i)=>st.length?`<div style="margin-top:8px"><span class="muted" style="font-size:12px">${STEPS[i]||'Krok '+i}</span><div class="flist" style="margin-top:4px">${st.map(f=>`<span>${esc(String(f).replace(/^minecraft:/,'').replace(/_/g,' '))}</span>`).join('')}</div></div>`:'').join('')}</div>`;
 renderSide();}
function renderSide(){const j=draft,cr=(j.spawners?.creature)||[];
 $('bioSide').innerHTML=`<h2 style="font-size:17px">Vlastnosti</h2>
  <label class="field"><span class="lbl">Teplota (0 = mráz, 2 = poušť)</span><input class="inp" type="number" step="0.1" min="-1" max="2" id="bTemp" value="${esc(j.temperature??0.5)}"></label>
  <label class="field"><span class="lbl">Srážky (0–1)</span><input class="inp" type="number" step="0.1" min="0" max="1" id="bDown" value="${esc(j.downfall??0.5)}"></label>
  <div class="field"><span class="lbl">Zvířata (druh · váha)</span>${cr.map((s,i)=>`<div class="spawn"><span title="${esc(s.type)}" style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(s.type)}</span><input type="number" min="1" max="200" value="${esc(s.weight)}" data-i="${i}" aria-label="Váha"><button data-del="${i}" aria-label="Odebrat">×</button></div>`).join('')||'<span class="muted" style="font-size:13px">Žádná zvířata</span>'}
   <div class="spawn"><input id="newType" placeholder="např. alexsmobs:fly" aria-label="Nové zvíře"><input id="newW" type="number" value="5" min="1" aria-label="Váha"><button id="addSp" aria-label="Přidat">+</button></div></div>
  <div class="inrow"><button class="btn pri" id="bSave" style="flex:1">Uložit do modu</button><button class="btn" id="bReset">Zahodit</button></div>
  <p class="muted small">Uložení zapíše soubor biomu v projektu. Ve hře se projeví po „Sestavit“ ve Vývoji.</p>
  <div style="height:1px;background:var(--line)"></div>
  <label class="field"><span class="lbl">Přání pro Clauda</span><textarea id="wish" class="inp" style="height:90px;padding:10px;resize:none" placeholder="Např. ať tu rostou svítící houby a v noci létají světlušky"></textarea></label>
  <button class="btn cy" id="wishSend">Poslat přání Claudovi</button>`;
 const mark=()=>{$('dirty').hidden=JSON.stringify(draft)===JSON.stringify(cur.json);};mark();
 $('bTemp').onchange=e=>{draft.temperature=Math.max(-1,Math.min(2,+e.target.value||0));mark();};
 $('bDown').onchange=e=>{draft.downfall=Math.max(0,Math.min(1,+e.target.value||0));mark();};
 $('bioSide').querySelectorAll('.spawn input[data-i]').forEach(i=>i.onchange=()=>{draft.spawners.creature[+i.dataset.i].weight=Math.max(1,Math.round(+i.value||1));mark();});
 $('bioSide').querySelectorAll('[data-del]').forEach(b=>b.onclick=()=>{draft.spawners.creature.splice(+b.dataset.del,1);renderSide();});
 $('addSp').onclick=()=>{const t=$('newType').value.trim().toLowerCase();if(!/^[a-z0-9_.-]+:[a-z0-9_./-]+$/.test(t))return M().toast('Napiš id ve tvaru mod:zvire');draft.spawners=draft.spawners||{};draft.spawners.creature=draft.spawners.creature||[];
  draft.spawners.creature.push({type:t,weight:Math.max(1,+$('newW').value||5),minCount:1,maxCount:3});renderSide();};
 $('bReset').onclick=()=>{draft=JSON.parse(JSON.stringify(cur.json));renderBiome();};
 $('bSave').onclick=async()=>{const r=await app.saveBiome(cur.arch,cur.name,draft);if(r.error)return M().toast('Nejde uložit: '+r.error);cur.json=JSON.parse(JSON.stringify(draft));renderList();renderSide();
  const c=window.nomadCloud;let shared=false;
  if(c?.sb&&r.path){const {error}=await c.sb.from('nomad_changes').insert({team:c.team,path:r.path,content:r.content,base:r.base||'',author:c.name||'',by_id:c.uid||''});shared=!error;if(shared)window.__nomadChannel?.send({type:'broadcast',event:'changes',payload:{}}).catch(()=>{});}
  M().toast(shared?'Uloženo – u tebe i u kamaráda':'Uloženo jen u tebe (sdílení se nepovedlo)');refreshSync(true);};
 $('wishSend').onclick=()=>{const t=$('wish').value.trim();if(!t)return M().toast('Napiš, co by sis přál');M().openReport({kind:'napad',body:`[Biom ${cur.arch}/${cur.name}] ${t}`});};}
window.onModTab=t=>{if(t==='dev'){refreshStatus();refreshSync(true);renderLog();}if(t==='content'&&!biomes.length)loadBiomes();};
setInterval(()=>{if(M()?.state.tab==='dev')refreshStatus();},15000);
setTimeout(async()=>{await refreshSync(false);applyShared();},4000);setInterval(async()=>{await refreshSync(false);applyShared();},10*60*1000);setInterval(()=>applyShared(),60*1000);
}
