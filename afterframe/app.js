'use strict';
// AFTERFRAME — local-first release desk. No accounts, APIs or publishing claims.
const $=(q,root=document)=>root.querySelector(q), $$=(q,root=document)=>Array.from(root.querySelectorAll(q));
const app=$('#app'), overlay=$('#overlay'), toastNode=$('#toast');
const icon=(name,size=18)=>{const paths={mark:'<path d="M3 16 10 3h4L7 16H3Zm11 5 7-13h-4l-7 13h4Z" fill="currentColor" stroke="none"/>',grid:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',check:'<path d="m5 12 4 4L19 6"/>',checkcircle:'<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',alert:'<path d="M12 3 2.5 20h19L12 3Z"/><path d="M12 9v4m0 3h.01"/>',plus:'<path d="M12 5v14M5 12h14"/>',search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4 4"/>',arrow:'<path d="M5 12h14m-6-6 6 6-6 6"/>',chevron:'<path d="m9 6 6 6-6 6"/>',close:'<path d="m6 6 12 12M18 6 6 18"/>',film:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 4v16m10-16v16M3 9h4m-4 6h4m10-6h4m-4 6h4"/>',music:'<path d="M9 18V5l12-2v13M9 9l12-2"/><ellipse cx="6" cy="18" rx="3" ry="2"/><ellipse cx="18" cy="16" rx="3" ry="2"/>',help:'<circle cx="12" cy="12" r="9"/><path d="M9 9a3 3 0 1 1 4 3c-1 .5-1 1-1 2m0 3h.01"/>',upload:'<path d="M12 16V4m-5 5 5-5 5 5M4 16v4h16v-4"/>',trash:'<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13m-8 4v5m4-5v5"/>',edit:'<path d="m4 16-1 5 5-1L20 8l-4-4L4 16Zm9-9 4 4"/>',play:'<path d="m8 5 12 7-12 7V5Z" fill="currentColor" stroke="none"/>',pause:'<path d="M9 5v14m6-14v14"/>',download:'<path d="M12 4v12m-5-5 5 5 5-5M4 17v3h16v-3"/>',spark:'<path d="m12 2 2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5L12 2Z"/>',image:'<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8" cy="8" r="1.5"/><path d="m3 17 5-5 4 4 3-3 6 6"/>',folder:'<path d="M3 6h7l2 2h9v12H3V6Z"/>',archive:'<rect x="3" y="4" width="18" height="4" rx="1"/><path d="M5 8v12h14V8m-10 4h6"/>',refresh:'<path d="M20 11a8 8 0 1 0-2 6m2-12v6h-6"/>'};return `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">${paths[name]||paths.arrow}</svg>`};
const esc=(s='')=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const day=(offset=0)=>{const d=new Date();d.setDate(d.getDate()+offset);return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};
const fmt=(d,opts={day:'numeric',month:'short',year:'numeric'})=>d?new Intl.DateTimeFormat('en-GB',opts).format(new Date(d+'T12:00:00')):'Unscheduled';

const preciseSec=n=>{const ticks=Math.round(n*10);return `${Math.floor(ticks/600)}:${(ticks%600/10).toFixed(1).padStart(4,'0')}`};
const AS='assets/';const KEY='afterframe.v1';
const sampleCover={name:'residual-cover.webp',src:AS+'frequency-cover.webp',width:1200,height:1200,mime:'image/webp'};
const sampleAudio={name:'residual-demo.wav',src:AS+'residual-demo.wav',duration:36,mime:'audio/wav'};
const seed=()=>[
{id:'AF-001',title:'Residual Frequencies',type:'Song',date:day(3),artist:'Nacre Studio',credits:'Music & production — Nacre Studio',notes:'An ambient transmission from a place between signal and silence. Original sample composition.',art:AS+'frequency.webp',cover:{name:'residual-banner.webp',src:AS+'frequency.webp',width:1200,height:700,mime:'image/webp'},media:sampleAudio,released:false,sample:true},
{id:'AF-002',title:'Somewhere, Silence.',type:'Film',date:day(7),artist:'Nacre Studio',credits:'Direction & production — Nacre Studio',notes:'A quiet science-fiction short. Sample video is a four-second visual study.',art:AS+'silence.webp',cover:{name:'silence.webp',src:AS+'silence.webp',width:1200,height:700,mime:'image/webp'},media:{name:'silence-preview.mp4',src:AS+'silence-preview.mp4',duration:4,width:1280,height:720,mime:'video/mp4'},released:false,sample:true},
{id:'AF-003',title:'The Weight of Light',type:'Film',date:day(12),artist:'Nacre Studio',credits:'',notes:'An exploration of gravity and memory. Work in progress.',art:AS+'light.webp',cover:null,media:null,released:false,sample:true},
{id:'AF-004',title:'Signal / 01',type:'Song',date:day(-5),artist:'Nacre Studio',credits:'Music & production — Nacre Studio',notes:'Archived sample release.',art:AS+'frequency-cover.webp',cover:sampleCover,media:sampleAudio,released:true,sample:true},
{id:'AF-005',title:'A Quiet Arrival',type:'Film',date:day(-16),artist:'Nacre Studio',credits:'Direction & production — Nacre Studio',notes:'Archived sample release.',art:AS+'silence.webp',cover:{name:'silence.webp',src:AS+'silence.webp',width:1200,height:700,mime:'image/webp'},media:{name:'silence-preview.mp4',src:AS+'silence-preview.mp4',duration:4,width:1280,height:720,mime:'video/mp4'},released:true,sample:true}
];
function validDate(value){
  if(typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(value)||value.startsWith('0000'))return false;
  const date=new Date(value+'T00:00:00Z');
  return Number.isFinite(date.getTime())&&date.toISOString().slice(0,10)===value;
}
let data,readError=false;
try{
  const stored=localStorage.getItem(KEY);
  data=stored===null?seed():JSON.parse(stored);
  if(!Array.isArray(data)||!data.every(r=>r&&typeof r.id==='string'&&typeof r.title==='string'&&
    r.title.trim()&&['Song','Film'].includes(r.type)&&validDate(r.date)&&typeof r.credits==='string'))throw Error();
}catch{
  readError=true;
  data=seed();
}
let view='desk',period='upcoming',statusFilter='All statuses',typeFilter='All types',query='',selected=null,tab='overview',lastFocus=null,teaser=null,toastTimer,storageError=readError;
const urls=new Map();const memoryFiles=new Map();let dbPromise;
function db(){if(!dbPromise)dbPromise=new Promise((resolve,reject)=>{const r=indexedDB.open('afterframe-files',1);r.onupgradeneeded=()=>r.result.createObjectStore('files');r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);r.onblocked=()=>reject(Error('Storage blocked.'))});return dbPromise}
async function fileOp(mode,fn){const database=await db();return new Promise((resolve,reject)=>{const tx=database.transaction('files',mode);const req=fn(tx.objectStore('files'));tx.oncomplete=()=>resolve(req?.result);tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error)})}
async function putFile(key,file){try{await fileOp('readwrite',s=>s.put(file,key));return true}catch{memoryFiles.set(key,file);return false}}
async function getFile(key){if(memoryFiles.has(key))return memoryFiles.get(key);try{return await fileOp('readonly',s=>s.get(key))}catch{throw Error('Could not read local files. Check browser storage permissions and reload.')}}
async function delFile(key){memoryFiles.delete(key);if(urls.has(key)){URL.revokeObjectURL(urls.get(key));urls.delete(key)}try{await fileOp('readwrite',s=>s.delete(key))}catch{}}
function persist(){if(readError)return false;try{localStorage.setItem(KEY,JSON.stringify(data));storageError=false;return true}catch{storageError=true;return false}}
function notify(msg){if(storageError)msg+=" Changes are session only. Local records could not be read or saved.";clearTimeout(toastTimer);toastNode.innerHTML=`<div class="toast">${esc(msg)}</div>`;toastTimer=setTimeout(()=>toastNode.innerHTML='',4000)}
function coverSrc(r){return r.cover?.key&&urls.get(r.cover.key)||r.cover?.src||r.art||''}
function checks(r){const c=r.cover,m=r.media, song=r.type==='Song';return [
{title:'Cover artwork',ok:!!c&&(song?c.width===c.height&&c.width>=1000:c.width/c.height>=1.6&&c.width>=1000&&c.height>=560),detail:c?`${c.width} × ${c.height} px · ${song?'square, at least 1,000 px':'landscape, at least 1,000 × 560 px and 1.6∶1'}`:`Upload ${song?'square cover art (1,000 px minimum)':'landscape artwork (1,000 × 560 px minimum, ratio ≥ 1.6)'}.`},
{title:song?'Audio master':'Video master',ok:!!m&&Number.isFinite(m.duration)&&(song?m.mime?.startsWith('audio/')&&m.duration>=15:m.mime?.startsWith('video/')&&m.duration>0&&m.width>=640),detail:m?`${preciseSec(Math.floor((m.duration||0)*10)/10)} duration${m.width?` · ${m.width} × ${m.height} px`:''} · ${song?'minimum 15 seconds':'minimum 640 px width'}`:`Upload a readable ${song?'audio':'video'} file.`},
{title:'Production credits',ok:!!r.credits?.trim(),detail:r.credits?.trim()?'Credits entered by the producer.':'Add at least one production credit.'}
]}
function state(r){if(r.released)return 'Released';const c=checks(r);if(c.every(x=>x.ok))return 'Ready';return !r.cover&&!r.media&&!r.credits?.trim()?'Draft':'Needs checks'}
function past(r){return r.released||r.date<day()}
function tag(r){const s=state(r);return `<span class="tag ${s==='Needs checks'?'bad':s==='Draft'?'wait':s==='Released'?'neutral':''}">${icon(s==='Ready'?'checkcircle':s==='Needs checks'?'alert':s==='Released'?'archive':'clock',13)} ${s}</span>`}
const byId=id=>data.find(x=>x.id===id);
function filtered(){return data.filter(r=>(period==='all'||(period==='past'?past(r):!past(r)))&&(statusFilter==='All statuses'||state(r)===statusFilter)&&(typeFilter==='All types'||r.type===typeFilter)&&`${r.title} ${r.artist} ${r.id}`.toLowerCase().includes(query.trim().toLowerCase())).sort((a,b)=>period==='past'?b.date.localeCompare(a.date):a.date.localeCompare(b.date))}
function btn(label,action,i,cls='',extra=''){return `<button class="btn ${cls}" data-action="${action}" ${extra}>${i?icon(i,15):''}${label}</button>`}
function render(){const upcoming=data.filter(r=>!past(r)).sort((a,b)=>a.date.localeCompare(b.date)), ready=upcoming.filter(r=>state(r)==='Ready'), blocked=upcoming.filter(r=>state(r)!=='Ready');const feature=upcoming.find(r=>r.type==='Song'&&state(r)==='Needs checks')||upcoming[0]||data[0];
app.innerHTML=`<div class="shell"><aside class="side"><div class="brand"><span class="brand-mark">${icon('mark',21)}</span>afterframe<span style="color:#73854f">.</span></div><div class="workspace"><span class="wsicon">N</span><div><div class="wsname">Nacre Studio</div><div class="mono muted" style="font-size:9px">DEMO WORKSPACE</div></div></div><div class="side-label mono">Workspace</div><nav class="nav"><button class="${view==='desk'?'active':''}" data-action="desk">${icon('grid')} Release desk <span class="count">${data.length}</span></button><button class="${view==='guide'?'active':''}" data-action="guide">${icon('help')} How it works</button></nav><div class="sidefoot"><div class="local"><b><span class="dot"></span>Local workspace</b><br>Files stay on this device.<br>No account required.</div><div class="mono muted" style="padding:0 8px;font-size:9px">AFTERFRAME / V1.0</div></div></aside><main class="main"><header class="topbar"><div class="crumb"><span class="desktop">Workspace</span><span class="desktop">/</span><span class="mobile-brand">${icon('mark',17)}</span><b>${view==='desk'?'Release desk':'How it works'}</b></div><div class="top-actions">${btn('<span class="search-label">Find release</span>','focus-search','search','','aria-label="Find release"')}${btn('New release','new','plus','primary')}</div></header><div class="content">${view==='desk'?`<div class="intro"><div><div class="mono muted">Production / Distribution</div><h1>Release desk<span style="color:#73854f">.</span></h1><p>A clear path from final master to the world.</p></div><div class="datebox"><div class="mono muted">Studio local date</div><strong>${fmt(day(),{weekday:'short',day:'numeric',month:'short'})}</strong></div></div>${feature?`<article class="hero"><div class="hero-art art-fallback" ${coverSrc(feature)?`style="background-image:url('${esc(coverSrc(feature))}')"`:''}><span class="mono">${esc(feature.id)} / ${esc(feature.type)}</span></div><div class="hero-copy"><div class="mono">${past(feature)?'From the archive':'Next in focus'} · ${fmt(feature.date,{day:'numeric',month:'short'})}</div><h2>${esc(feature.title)}</h2><p>${esc(feature.notes||'Inspect the artwork, master and credits before release.')}</p><div class="hero-status">${tag(feature)}<span class="mono" style="color:#b8bdb1">${checks(feature).filter(x=>x.ok).length}/3 checks</span></div>${btn(state(feature)==='Ready'?'Open release':'Inspect release','open','arrow','','data-id="'+esc(feature.id)+'"')}</div></article>`:''}<div class="stats"><div class="stat"><div><small>Upcoming releases</small><strong>${String(upcoming.length).padStart(2,'0')}</strong></div><span class="stat-icon">${icon('clock')}</span></div><div class="stat"><div><small>Ready to release</small><strong>${String(ready.length).padStart(2,'0')}</strong></div><span class="stat-icon">${icon('checkcircle')}</span></div><div class="stat warn"><div><small>Need attention</small><strong>${String(blocked.length).padStart(2,'0')}</strong></div><span class="stat-icon">${icon('alert')}</span></div></div><section id="release-section"><div class="section-head"><div><h2>Release slate</h2><p>Every release, from working draft to published.</p></div><span class="mono muted" id="result-count" aria-live="polite"></span></div><div class="filters"><div class="seg" role="group" aria-label="Release period">${[['upcoming','Upcoming'],['past','Past'],['all','All releases']].map(([v,l])=>`<button data-action="period" data-value="${v}" aria-pressed="${period===v}" class="${period===v?'active':''}">${l}</button>`).join('')}</div><div class="filter-right"><label class="search">${icon('search',15)}<input id="query" aria-label="Search releases" placeholder="Search releases…" value="${esc(query)}"></label><select class="field" id="status-filter" aria-label="Filter by status">${['All statuses','Draft','Needs checks','Ready','Released'].map(s=>`<option ${s===statusFilter?'selected':''}>${s}</option>`).join('')}</select><select class="field" id="type-filter" aria-label="Filter by type">${['All types','Song','Film'].map(s=>`<option ${s===typeFilter?'selected':''}>${s}</option>`).join('')}</select></div></div><div class="release-table"><div class="table-head mono"><span>Release</span><span>Release date</span><span>Status</span><span>Preflight</span><span></span></div><div id="release-rows"></div></div><div class="foot"><span>Dates are local to your device. Sample catalog is fictional.</span><span>${storageError?'Session only':'Saved on this device'}</span></div></section>`:guideHTML()}</div></main><nav class="mobile-nav"><button class="${view==='desk'?'active':''}" data-action="desk">${icon('grid')} Release desk</button><button data-action="new">${icon('plus')} New release</button><button class="${view==='guide'?'active':''}" data-action="guide">${icon('help')} Guide</button></nav></div>`;
if(view==='desk')renderRows()}
function renderRows(){const root=$('#release-rows');if(!root)return;const rows=filtered();$('#result-count').textContent=`${rows.length} ${rows.length===1?'release':'releases'}`;root.innerHTML=rows.length?rows.map(r=>{const n=checks(r).filter(x=>x.ok).length;const src=coverSrc(r);return `<button class="release-row" data-action="open" data-id="${esc(r.id)}"><span class="release-name">${src?`<img class="thumb" src="${esc(src)}" alt="" loading="lazy">`:`<span class="thumb placeholder">${icon(r.type==='Song'?'music':'film')}</span>`}<span style="min-width:0"><b>${esc(r.title)}</b><small>${esc(r.type)} · ${esc(r.artist||'Independent')}<span class="mobile-date"> · ${fmt(r.date,{day:'numeric',month:'short'})}</span></small></span></span><span class="date-cell">${fmt(r.date,{day:'numeric',month:'short'})}<small class="cell-sub">${r.date<day()&&!r.released?'Overdue':esc(r.id)}</small></span><span>${tag(r)}</span><span class="readiness-cell"><span class="mono">${n}/3</span><span class="progress"><i style="width:${n/3*100}%"></i></span></span>${icon('chevron',16)}</button>`}).join(''):`<div class="empty">${icon('folder',30)}<h3 style="margin:10px 0 5px">No matching releases</h3><p>Try clearing your filters or add a new release.</p><button class="btn" style="margin-top:14px" data-action="clear">Clear filters</button></div>`}
function guideHTML(){return `<div class="intro"><div><div class="mono muted">Studio handbook</div><h1>From check to launch.</h1><p>Three steps. No account, no upload to a server.</p></div></div><div class="guide"><div class="panel"><h3>01 / Track your slate</h3><p>Upcoming shows unreleased projects dated today or later. Past includes released and overdue items. Filter by status, type or title, and edit your releases whenever needed.</p></div><div class="panel"><h3>02 / Run preflight</h3><p>AFTERFRAME reads the dimensions and duration of local media. Our intentionally simple studio rules require square artwork at least 1,000 px for songs, landscape artwork at least 1,000 × 560 px (ratio ≥ 1.6) for films, audio of at least 15 seconds or readable video at least 640 px wide, and producer-entered credits. Ready means these three checks passed, not platform approval or rights clearance.</p></div><div class="panel"><h3>03 / Cut a teaser</h3><p>For a ready song, choose any 15-second excerpt. The app combines cover art, live waveform, title and date into a vertical video. Preview before export. Recording happens in real time in a supported desktop browser; the file format is chosen by browser capabilities.</p></div><div class="panel"><h3>Storage & demo</h3><p>Release metadata is saved in localStorage and uploaded files in IndexedDB when available. Browser storage can be cleared or run out of space. Keep your original assets. Sample artwork and audio are included locally; demo records are fictional.</p><p>For the guided demo: open Residual Frequencies, use the supplied square artwork to fix its preflight blocker, then cut a teaser.</p><button class="btn danger" style="margin-top:13px" data-action="reset">Reset demo workspace</button></div></div>`}
function openRelease(id,which='overview'){const r=byId(id);if(!r)return;stopTeaser();selected=id;tab=which;if(!overlay.firstElementChild)lastFocus=document.activeElement;app.inert=true;renderDrawer();document.body.style.overflow='hidden';$('.drawer-top .icon-btn')?.focus()}
function renderDrawer(){
  stopTeaser();
  const restore=document.activeElement?.dataset.upload;
  const scroll=$('.drawer-scroll')?.scrollTop||0;
  const previousTab=$('[role=tab][aria-selected=true]')?.dataset.value;
  const r=byId(selected);if(!r)return;const n=checks(r).filter(x=>x.ok).length;const src=coverSrc(r);overlay.innerHTML=`<div class="overlay-bg" data-action="close"></div><aside class="drawer" role="dialog" aria-modal="true" aria-label="Release details"><div class="drawer-top"><div class="mono muted">Release inspector / ${esc(r.id)}</div><button class="icon-btn" data-action="close" aria-label="Close inspector">${icon('close')}</button></div><div class="drawer-scroll"><div class="detail-hero art-fallback" ${src?`style="background-image:url('${esc(src)}')"`:''}><span class="mono">${esc(r.type)} / ${fmt(r.date,{day:'numeric',month:'short'})}</span></div><div class="detail-title"><div><h2>${esc(r.title)}</h2><p>${esc(r.artist||'Independent')} · ${fmt(r.date)}</p></div>${tag(r)}</div><div class="tabs" role="tablist" aria-label="Release sections">${[['overview','Overview'],['preflight',`Preflight · ${n}/3`],...(r.type==='Song'?[['teaser','Cut teaser']]:[])].map(([v,l])=>`<button role="tab" aria-controls="detail-body" tabindex="${tab===v?0:-1}" aria-selected="${tab===v}" class="${tab===v?'active':''}" data-action="tab" data-value="${v}">${l}</button>`).join('')}</div><div id="detail-body" role="tabpanel" aria-label="${tab}">${tab==='overview'?overviewHTML(r):tab==='preflight'?preflightHTML(r):teaserHTML(r)}</div></div><div class="drawer-bottom"><button class="btn danger" data-action="delete">${icon('trash',14)} Delete</button><div style="display:flex;gap:7px;align-items:center">${btn('Edit details','edit','edit')}${r.released?btn('Unmark released','unrelease','refresh'):btn('Mark released','release','check','primary',state(r)!=='Ready'?'disabled title="Complete preflight first"':'')}</div></div></aside>`;const activeTab=$('[role=tab][aria-selected=true]');
  if(previousTab===tab)$('.drawer-scroll').scrollTop=scroll;
  const target=restore?$('#overlay [data-upload="'+restore+'"]'):null;
  (target||activeTab).focus({preventScroll:!!target});
  syncPending(r);
  if(tab==='teaser')initTeaser(r)
}
function overviewHTML(r){return `<div class="detail-grid block"><div class="panel"><div class="mono muted">Release date</div><p><strong>${fmt(r.date)}</strong></p></div><div class="panel"><div class="mono muted">Readiness</div><p><strong>${checks(r).filter(x=>x.ok).length} of 3 checks</strong></p></div></div><div class="panel block"><h3>Release notes</h3><p class="small" style="white-space:pre-wrap">${esc(r.notes||'No release notes yet.')}</p></div><div class="panel block"><h3>Production credits</h3><p class="small" style="white-space:pre-wrap">${esc(r.credits||'No credits entered yet.')}</p></div><div class="panel block"><div class="section-head"><div><h3>Before it goes live</h3><p>Three checks decide readiness.</p></div>${tag(r)}</div>${checkList(r)}<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px">${btn('Run preflight','tab','arrow','primary','data-value="preflight"')}${r.type==='Song'?btn('Cut teaser','tab','spark','','data-value="teaser"'):''}</div></div>`}
function checkList(r){return checks(r).map(c=>`<div class="check-row"><span class="${c.ok?'pass':'fail'}">${icon(c.ok?'checkcircle':'alert',19)}</span><div class="grow"><b>${esc(c.title)}</b><small>${esc(c.detail)}</small></div><span class="mono ${c.ok?'pass':'fail'}">${c.ok?'Pass':'Fix'}</span></div>`).join('')}
function assetRow(r,key){const a=r[key],isCover=key==='cover';return `<div class="asset-row"><span class="muted">${icon(isCover?'image':r.type==='Song'?'music':'film',21)}</span><div class="grow"><b>${isCover?'Cover artwork':r.type==='Song'?'Audio master':'Video master'}</b><small>${a?esc(a.name):'No file selected'}${a?.sessionOnly?' · session only':''}</small></div><div class="asset-actions"><label class="btn upload-label">${icon('upload',14)} ${a?'Replace':'Upload'}<input type="file" data-upload="${key}" accept="${isCover?'image/*':r.type==='Song'?'audio/*':'video/*'}" aria-label="${isCover?'Upload cover artwork':'Upload master media'}"></label>${a?`<button class="icon-btn" data-action="remove-asset" data-value="${key}" aria-label="Remove ${key}">${icon('trash',14)}</button>`:''}</div></div>`}
function preflightHTML(r){const n=checks(r).filter(x=>x.ok).length;return `<div class="preflight-summary ${n===3?'good':''}"><div><div class="mono">Release preflight</div><h3>${n===3?'Clear for release':`${3-n} ${3-n===1?'item needs':'items need'} attention`}</h3><p>${n===3?'All local studio checks passed.':'Resolve the checks below to unlock Ready status.'}</p></div><div class="check-ring" style="--p:${n/3*100}%"><span>${n}<small>/3</small></span></div></div><div class="panel block">${checkList(r)}</div><div class="panel block"><h3>Release assets</h3><p class="small">Local limits are 25 MiB for artwork, 150 MiB and 20 minutes for audio and 512 MiB for video.</p>${assetRow(r,'cover')}${assetRow(r,'media')}${r.id==='AF-001'&&r.sample&&r.type==='Song'?`<div class="demo-fix"><div><b>Try the demo fix</b><p class="small">Replace the landscape banner with the included 1,200 × 1,200 cover.</p></div>${btn('Use square cover','sample-cover','image')}</div>`:''}<div class="asset-row"><span class="muted">${icon('edit',19)}</span><div class="grow"><b>Credits</b><small>${esc(r.credits||'Missing production credits')}</small></div>${btn('Edit','edit','edit')}</div></div><p class="small">Checks use local studio rules, not a platform compliance guarantee. Rights and AI disclosures are not automatically verified.</p>${r.type==='Song'&&n===3?`<div class="teaser-call"><div>${icon('spark',24)}<h3>Your release has a launch asset waiting.</h3><p>Turn the approved cover and audio into a vertical teaser.</p></div>${btn('Cut teaser','tab','arrow','primary','data-value="teaser"')}</div>`:''}`}
function teaserHTML(r){if(!checks(r).every(x=>x.ok))return `<div class="panel empty">${icon('alert',28)}<h3 style="margin:10px 0">Finish preflight first</h3><p>Cut teaser is available when the cover, audio master and credits pass inspection.</p>${btn('Open preflight','tab','arrow','primary','data-value="preflight"')}</div>`;return `<div class="teaser-studio"><div class="teaser-canvas"><canvas id="teaser-canvas" width="720" height="1280" aria-label="Vertical teaser preview"></canvas><video id="teaser-video" controls playsinline hidden></video></div><div class="teaser-controls"><div class="mono muted">Launch asset / 01</div><h3>Make it heard.</h3><p class="small">One template. Your artwork, your sound. A 15-second vertical cut.</p><label class="excerpt-label" for="excerpt">Choose the start of your excerpt</label><div class="excerpt-range"><b id="excerpt-start">0:00</b><span id="excerpt-end">0:15</span></div><input id="excerpt" disabled type="range" min="0" max="${Math.max(0,Math.floor((r.media?.duration||15)-15))}" step="0.1" value="0" aria-label="Excerpt start time"><div class="wave-strip" id="wave-strip" aria-hidden="true"></div><div class="small" id="teaser-msg" role="status">Loading audio and artwork…</div><div class="teaser-buttons">${btn('Preview','preview','play','','id="preview-btn" disabled')}${btn('Cut teaser','record','spark','primary','id="record-btn" disabled')}${btn('Stop','stop','pause','','id="stop-btn" hidden')}${btn('Download video','download','download','primary','id="download-btn" hidden')}</div><div class="record-progress" id="record-progress" hidden><span></span></div><p class="small" style="margin-top:10px">Export records for 15 seconds. Keep this tab visible. Desktop Chrome or Edge recommended. Format depends on the browser.</p></div></div>`}
function closeOverlay(){stopTeaser();overlay.innerHTML='';selected=null;document.body.style.overflow='';app.inert=false;
  let target=lastFocus;
  if(!target?.isConnected){
    const id=target?.dataset.id;
    target=id?$$('.release-row').find(row=>row.dataset.id===id):null;
  }
  (target||$('.seg .active')||$('.top-actions [data-action=new]'))?.focus();
  lastFocus=null}
function showForm(r=null){stopTeaser();if(!r)lastFocus=document.activeElement;app.inert=true;overlay.innerHTML=`<div class="overlay-bg" data-action="cancel-form"></div><section class="modal" role="dialog" aria-modal="true" aria-label="${r?'Edit release':'New release'}"><button class="icon-btn close" data-action="cancel-form" aria-label="Close form">${icon('close')}</button><div class="mono muted" style="margin-bottom:7px">Release desk / ${r?'Edit':'Create'}</div><h2>${r?'Edit release':'New release'}</h2><form id="release-form"><div class="form-grid"><label class="full">Title<input name="title" required maxlength="80" value="${esc(r?.title||'')}" placeholder="e.g. A new transmission"></label><label>Release type<select name="type" ${r?.released?'disabled':''}><option ${r?.type==='Song'?'selected':''}>Song</option><option ${r?.type==='Film'?'selected':''}>Film</option></select></label><label>Release date<input name="date" type="date" min="0001-01-01" max="9999-12-31" required value="${esc(r?.date||day(1))}"></label><label class="full">Artist / studio<input name="artist" maxlength="80" value="${esc(r?.artist||'')}" placeholder="Independent artist"></label><label class="full">Production credits<textarea name="credits" maxlength="1000" placeholder="Music, direction, editing…">${esc(r?.credits||'')}</textarea></label><label class="full">Release notes<textarea name="notes" maxlength="1000" placeholder="A little context for your team…">${esc(r?.notes||'')}</textarea></label></div><p class="small" style="margin-top:10px">Status is calculated automatically from preflight. You can add assets after saving.</p><div class="form-actions">${btn('Cancel','cancel-form','','','type="button"')}<button class="btn primary" type="submit">${r?'Save changes':'Create release'} ${icon('arrow',15)}</button></div></form></section>`;document.body.style.overflow='hidden';$('#release-form').addEventListener('submit',e=>{e.preventDefault();const f=new FormData(e.currentTarget);const title=String(f.get('title')).trim();if(!title||!validDate(f.get('date'))){
  const field=e.currentTarget.elements.namedItem(!title?'title':'date');
  field.setCustomValidity(!title?'Enter a release title.':'Enter a valid date.');
  field.reportValidity();
  field.oninput=()=>field.setCustomValidity('');
  return
}const type=f.get('type')||r?.type||'Song';const values={title,type,date:f.get('date'),artist:String(f.get('artist')).trim(),credits:String(f.get('credits')).trim(),notes:String(f.get('notes')).trim()};if(r){
  const oldMedia=r.type!==type?r.media:null;
  if(r.type!==type){pending.get(r)?.clear();r.media=null;r.released=false}
  Object.assign(r,values);
  if(persist()&&oldMedia?.key)delFile(oldMedia.key);
  if(period!=='all')period=past(r)?'past':'upcoming';
  render();openRelease(r.id,'preflight');notify('Release updated.')}else{const id='AF-'+Math.random().toString(36).slice(2,8).toUpperCase();data.push({id,...values,cover:null,media:null,released:false,sample:false});persist();view='desk';period=past(byId(id))?'past':'upcoming';statusFilter='All statuses';typeFilter='All types';query='';render();openRelease(id,'preflight');notify('Release created. Add your assets to begin.')}});$('input[name=title]')?.focus()}
async function inspectFile(file,key,type){
  const kind=key==='cover'?'image':type==='Song'?'audio':'video';
  const limit={image:25,audio:150,video:512}[kind];
  if(!file.size)throw Error('This file is empty.');
  if(file.size>limit*1024*1024)throw Error(`The ${kind} limit is ${limit} MiB. Choose a smaller file.`);
  if(file.type&&file.type!=='application/octet-stream'&&!file.type.startsWith(kind+'/'))
    throw Error(`Choose a supported ${kind} file.`);
  const url=URL.createObjectURL(file);
  const element=kind==='image'?new Image():document.createElement('video');
  const mime=file.type.startsWith(kind+'/')?file.type:kind+'/unknown';
  try{
    await new Promise((resolve,reject)=>{
      const timer=setTimeout(()=>reject(Error('Inspection timed out. Try another file.')),15000);
      const done=()=>{clearTimeout(timer);resolve()};
      element.onerror=()=>{clearTimeout(timer);reject(Error(`Unsupported or damaged ${kind} file.`))};
      if(kind==='image')element.onload=done;
      else{
        element.preload='auto';
        element.muted=true;
        element.playsInline=true;
        element.onloadeddata=done;
      }
      element.src=url;
    });
    if(kind==='image'){
      const width=element.naturalWidth,height=element.naturalHeight;
      if(!width||!height||width*height>50000000)throw Error('Choose readable artwork up to 50 megapixels.');
      await element.decode();
      return {width,height,mime};
    }
    const {duration,videoWidth:width,videoHeight:height}=element;
    if(!Number.isFinite(duration)||duration<=0)throw Error('Could not determine media duration.');
    if(kind==='video'){
      if(!width||!height)throw Error('No readable video track found.');
      return {duration,width,height,mime};
    }
    if(width||height)throw Error('Choose an audio master without a video track.');
    // Verify the same decoded samples used by the studio, including the 15 s boundary.
    const Offline=window.OfflineAudioContext||window.webkitOfflineAudioContext;
    if(!Offline)throw Error('Audio decoding is unavailable. Try desktop Chrome or Edge.');
    // A small compressed file can otherwise allocate gigabytes of decoded PCM.
    if(duration>1200)throw Error('Choose an audio master up to 20 minutes long.');
    const decoder=new Offline(1,1,48000);
    const buffer=await decoder.decodeAudioData(await file.arrayBuffer()).catch(()=>{
      throw Error('Audio could not be decoded. Try a WAV or MP3 file.');
    });
    if(!buffer.length)throw Error('The audio master is empty.');
    return {duration:buffer.duration,mime};
  }finally{
    element.onerror=element.onloadeddata=element.onload=null;
    element.removeAttribute('src');
    if(kind!=='image')element.load();
    URL.revokeObjectURL(url);
  }
}

// An older read must never overwrite a newer selection or a deleted record.
const pending=new WeakMap();
function syncPending(r){
  if(selected!==r.id||!$('.drawer'))return;
  const busy=!!pending.get(r)?.size;
  $('.drawer').setAttribute('aria-busy',String(busy));
  const mark=$('[data-action=release]');
  if(mark)mark.disabled=busy||state(r)!=='Ready';
  for(const b of $$('[data-value=teaser]'))b.disabled=busy;
}
async function uploadFile(r,key,file,sample=false){
  if(!file&&!sample)return;
  const tasks=pending.get(r)||new Map(),token={},type=r.type;
  pending.set(r,tasks);
  tasks.set(key,token);
  const current=()=>tasks.get(key)===token&&byId(r.id)===r&&r.type===type;
  syncPending(r);
  notify(`Inspecting ${file?.name||sampleCover.name}…`);
  try{
    if(sample){
      const response=await fetch(sampleCover.src);
      if(!response.ok)throw Error('Sample artwork unavailable.');
      file=new File([await response.blob()],sampleCover.name,{type:'image/webp'});
    }
    const meta=await inspectFile(file,key,type);
    if(!current())return;
    const fileKey=`${r.id}-${key}-${Date.now()}-${Math.random().toString(36).slice(2)}`;
    const durable=sample||await putFile(fileKey,file);
    if(!current()){if(!sample)delFile(fileKey);return}
    const old=r[key];
    if(key==='cover'&&!sample)urls.set(fileKey,URL.createObjectURL(file));
    r[key]=sample?{...sampleCover,...meta}:{...meta,name:file.name,key:fileKey,size:file.size,sessionOnly:!durable};
    r.released=false;
    if(persist()&&old?.key)delFile(old.key);
    render();
    if(selected===r.id&&$('.drawer'))renderDrawer();
    notify(durable?'File inspected. Checks updated.':'File inspected. Available this session only.');
  }catch(e){
    if(current())notify((e.message||'Inspection failed.')+(r[key]?' Previous file retained.':''));
  }finally{
    if(tasks.get(key)===token)tasks.delete(key);
    syncPending(r);
  }
}
// Teaser engine: shared audio clock drives preview and recording; real FFT data drives the waveform.
async function assetBlob(a){if(a?.key)return getFile(a.key);if(a?.src){const res=await fetch(a.src);if(!res.ok)throw Error('Sample file could not be loaded.');return res.blob()}return null}
const ctx2=(canvas)=>canvas.getContext('2d',{alpha:false});
function coverFit(ctx,img,x,y,w,h,zoom=1){const scale=Math.max(w/img.width,h/img.height)*zoom;const dw=img.width*scale,dh=img.height*scale;ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();ctx.drawImage(img,x+(w-dw)/2,y+(h-dh)/2,dw,dh);ctx.restore()}
function fitText(ctx,text,maxW,maxSize,minSize=25){let size=maxSize;while(size>minSize){ctx.font=`700 ${size}px Arial, sans-serif`;if(ctx.measureText(text).width<=maxW)break;size-=2}return size}
function linesFor(ctx,text,maxW,size){ctx.font=`700 ${size}px Arial, sans-serif`;const out=[];let cur='';for(const word of text.split(/\s+/)){const next=cur?cur+' '+word:word;if(cur&&ctx.measureText(next).width>maxW){out.push(cur);cur=word}else cur=next}if(cur)out.push(cur);return out.slice(0,3)}
function drawTeaser(t,elapsed=0){if(!t.image||!t.canvas)return;const c=ctx2(t.canvas),W=720,H=1280,p=Math.max(0,Math.min(1,elapsed/15)),im=t.image;c.fillStyle='#171b18';c.fillRect(0,0,W,H);c.save();c.globalAlpha=.6;coverFit(c,im,0,0,W,H,1.1+(t.reduceMotion?0:p*.08));c.restore();const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'rgba(16,20,18,.91)');g.addColorStop(.4,'rgba(16,20,18,.35)');g.addColorStop(1,'rgba(12,17,14,.98)');c.fillStyle=g;c.fillRect(0,0,W,H);c.fillStyle='#d6e9a5';c.fillRect(50,55,18,18);c.font='600 23px monospace';c.fillText('NEW RELEASE',82,72);c.textAlign='right';c.fillStyle='#f0f2e8';c.font='500 21px monospace';c.fillText('15″ / 9:16',670,72);c.textAlign='left';c.strokeStyle='#ffffff55';c.strokeRect(49.5,114.5,621,621);coverFit(c,im,50,115,620,620,1+(t.reduceMotion?0:p*.09));c.fillStyle='#d6e9a5';c.fillRect(50,767,620,2);const animate=t.running&&!t.reduceMotion;const alpha=animate?Math.min(1,elapsed/.55):1;c.save();c.globalAlpha=alpha;c.translate(0,animate?Math.max(0,1-elapsed/.6)*14:0);const title=t.release.title.toUpperCase();let fontSize=title.length>30?45:60;let lines=linesFor(c,title,620,fontSize);if(lines.length>2){fontSize=42;lines=linesFor(c,title,620,fontSize)}c.fillStyle='#f4f3ea';c.font=`700 ${fontSize}px Arial,sans-serif`;let y=842;for(const line of lines){const fs=fitText(c,line,620,fontSize,24);c.font=`700 ${fs}px Arial,sans-serif`;c.fillText(line,50,y,620);y+=fontSize+8}c.font='400 28px Arial,sans-serif';c.fillStyle='#cdd0c3';c.fillText((t.release.artist||'Independent').slice(0,37),50,Math.min(1005,y+8),620);c.restore();let spectrum=new Uint8Array(t.analyser?.frequencyBinCount||128);if(t.analyser)t.analyser.getByteFrequencyData(spectrum);let count=52;const barW=6,gap=6,mid=1072;for(let i=0;i<count;i++){const index=Math.min(spectrum.length-1,Math.floor(i*spectrum.length/count*.65));const raw=spectrum[index]||0;const h=t.running?Math.max(4,raw/255*89):6+Math.pow(Math.sin(i*.52),2)*14;c.fillStyle=i%5===0?'#f4f3e7':'#d6e9a5';c.fillRect(50+i*(barW+gap),mid-h/2,barW,h)}c.save();c.globalAlpha=animate?Math.max(0,Math.min(1,(elapsed-.65)/.65)):1;c.translate(0,animate?Math.max(0,1-(elapsed-.65)/.65)*8:0);c.fillStyle='#d6e9a5';c.font='600 23px monospace';c.fillText('OUT '+fmt(t.release.date,{day:'numeric',month:'short'}).toUpperCase(),50,1189);c.textAlign='right';c.fillStyle='#c8cabf';c.font='400 18px monospace';c.fillText('SAVE THE DATE',670,1189);c.restore();c.textAlign='left';c.fillStyle='#f6f5e7';c.fillRect(50,1237,620*p,3);c.fillStyle='#ffffff35';c.fillRect(50+620*p,1237,620*(1-p),3)}
function setTeaserMessage(msg){const n=$('#teaser-msg');if(n)n.textContent=msg}
async function initTeaser(r){const canvas=$('#teaser-canvas');if(!canvas)return;const t={release:r,canvas,active:true,running:false,offset:0};teaser=t;try{const AC=window.AudioContext||window.webkitAudioContext;if(!AC)throw Error('Web Audio is unavailable in this browser.');const [cover,audio]=await Promise.all([assetBlob(r.cover),assetBlob(r.media)]);if(!cover||!audio)throw Error('Original files are missing. Replace them in Preflight.');if(!t.active)return;t.ctx=new AC();const coverURL=URL.createObjectURL(cover);try{t.image=await new Promise((res,rej)=>{const img=new Image();img.onload=()=>res(img);img.onerror=()=>rej(Error('Cover could not be decoded.'));img.src=coverURL})}finally{URL.revokeObjectURL(coverURL)}if(!t.active)return;t.buffer=await t.ctx.decodeAudioData(await audio.arrayBuffer());if(!t.active)return;if(t.buffer.duration<15)throw Error('The decoded song is shorter than 15 seconds.');const input=$('#excerpt');
  input.max=Math.floor((t.buffer.duration-15)*10)/10;
  t.mime=mimeChoice(t);
  controlsRunning(t,false);
  setTeaserMessage(t.mime?'Ready. Choose a song excerpt, then preview or cut.':unsupported);
  
const pcm=t.buffer.getChannelData(0),wave=$('#wave-strip');if(wave){let peaks=[];for(let i=0;i<48;i++){const a=Math.floor(i*pcm.length/48),b=Math.floor((i+1)*pcm.length/48);let sum=0,n=0;for(let j=a;j<b;j+=32){sum+=pcm[j]*pcm[j];n++}peaks.push(Math.sqrt(sum/Math.max(1,n)))}const max=Math.max(.001,...peaks);wave.innerHTML=peaks.map(p=>`<i style="height:${Math.max(8,Math.round(p/max*100))}%"></i>`).join('');updateExcerpt(t)}drawTeaser(t)}catch(e){if(t.active)setTeaserMessage((e.message||'Unable to prepare teaser.')+' Check your files or try desktop Chrome or Edge.')}}
function updateExcerpt(t){const input=$('#excerpt');if(!input)return;if(t?.downloadURL&&Number(input.value)!==t.offset){
    clearDownload(t);
    setTeaserMessage('Excerpt changed. Cut again to download this selection.');
  }
  const n=Number(input.value)||0;$('#excerpt-start').textContent=preciseSec(n);$('#excerpt-end').textContent=preciseSec(n+15);input.setAttribute('aria-valuetext',preciseSec(n)+' to '+preciseSec(n+15));const duration=t?.buffer?.duration||15;$$('#wave-strip i').forEach((b,i)=>b.classList.toggle('selected',(i+1)*duration/48>n&&i*duration/48<n+15))}
const unsupported='Preview only. This browser cannot record a supported video with sound. Try desktop Chrome or Edge.';
function mimeChoice(t){
  if(!window.MediaRecorder?.isTypeSupported||!t.canvas.captureStream||!t.ctx.createMediaStreamDestination)return '';
  const formats=['video/mp4;codecs=avc1.42001f,mp4a.40.2','video/webm;codecs=vp9,opus','video/webm;codecs=vp8,opus','video/webm','video/mp4'];
  return formats.find(m=>{try{return MediaRecorder.isTypeSupported(m)}catch{return false}})||'';
}
function controlsRunning(t,active){
  if(teaser!==t)return;
  $('#preview-btn').disabled=active;
  $('#record-btn').disabled=active||!t.mime;
  $('#excerpt').disabled=active||Number($('#excerpt').max)===0;
  $('#stop-btn').hidden=!active;
  $('#record-progress').hidden=!active;
  $('#download-btn').hidden=!t.downloadURL;
}
function clearDownload(t){
  const video=$('#teaser-video');
  video.onloadeddata=video.onerror=null;
  video.pause();
  video.hidden=true;
  if(video.hasAttribute('src')){video.removeAttribute('src');video.load()}
  t.canvas.hidden=false;
  if(t.downloadURL)URL.revokeObjectURL(t.downloadURL);
  t.downloadURL=null;
  $('#download-btn').hidden=true;
}
function stopTracks(run){
  for(const track of run.stream?.getTracks()||[])track.stop();
  for(const track of run.dest?.stream.getTracks()||[])track.stop();
}
function releaseAudio(t,run){
  cancelAnimationFrame(run.raf);
  clearTimeout(run.timer);
  if(run.source){
    run.source.onended=null;
    try{run.source.stop()}catch{}
    run.source.disconnect();
  }
  run.gain?.disconnect();
  t.analyser?.disconnect();
  t.analyser=null;
  t.running=false;
  run.cursor?.classList.remove('playhead');
}
function endRun(t,run,message,success=false){
  if(t.run!==run)return;
  t.run=null;
  releaseAudio(t,run);
  if(run.recorder&&run.recorder.state!=='inactive'){
    try{run.recorder.stop()}catch{}
  }
  stopTracks(run);
  if(!success)clearDownload(t);
  if(t.active){
    const restoreFocus=document.activeElement===$('#stop-btn');
    controlsRunning(t,false);
    drawTeaser(t);
    setTeaserMessage(message);
    if(restoreFocus)$(run.record?'#record-btn':'#preview-btn').focus({preventScroll:true});
  }
}
function finishPlayback(t){
  if(t.run)endRun(t,t.run,t.mime?'Stopped. Ready to try again.':unsupported);
}
function startRecording(t,run){
  const fail=msg=>endRun(t,run,msg);
  if(document.hidden)throw Error('Keep the tab visible to start recording.');
  run.dest=t.ctx.createMediaStreamDestination();
  run.gain.connect(run.dest);
  const stream=run.stream=t.canvas.captureStream(30);
  for(const track of run.dest.stream.getAudioTracks())stream.addTrack(track);
  if(!stream.getVideoTracks().length||!stream.getAudioTracks().length)throw Error(unsupported);
  for(const track of stream.getTracks()){
    track.onended=()=>{if(!run.finishing)fail('Recording interrupted. Please retry.')};
  }
  const recorder=run.recorder=new MediaRecorder(stream,{mimeType:t.mime,videoBitsPerSecond:3500000,audioBitsPerSecond:128000});
  const chunks=[];
  recorder.ondataavailable=e=>{if(t.run===run&&e.data.size)chunks.push(e.data)};
  recorder.onerror=()=>fail('Recording failed. Retry or use a desktop browser with video recording support.');
  recorder.onstop=()=>{
    if(t.run!==run)return;
    stopTracks(run);
    if(!run.finishing)return fail('Recording interrupted. No complete video was saved.');
    const type=recorder.mimeType||t.mime;
    const blob=new Blob(chunks,{type});
    if(!blob.size)return fail('No video was recorded. Please retry.');
    t.ext=type.includes('mp4')?'mp4':'webm';
    const video=$('#teaser-video');
    video.onerror=()=>fail('The recording could not be played. Try another browser.');
    video.onloadeddata=()=>{
      if(t.run!==run)return;
      if(video.videoWidth!==720||video.videoHeight!==1280||
          (Number.isFinite(video.duration)&&Math.abs(video.duration-15)>.5)||
          video.audioTracks?.length===0)
        return fail('Incomplete video. Keep this tab visible and try again.');
      video.onloadeddata=video.onerror=null;
      video.hidden=false;
      t.canvas.hidden=true;
      endRun(t,run,`Teaser ready · ${t.ext.toUpperCase()} · ${(blob.size/1048576).toFixed(1)} MB. Play or download your cut.`,true);
    };
    video.preload='auto';
    video.src=t.downloadURL=URL.createObjectURL(blob);
  };
  drawTeaser(t);
  recorder.start();
}
async function playTeaser(record){
  const t=teaser;
  if(!t?.buffer||t.run||!t.active)return;
  if(record&&!t.mime){setTeaserMessage(unsupported);return}
  const run=t.run={record};
  clearDownload(t);
  controlsRunning(t,true);
  $('#record-progress span').style.width='0%';
  $('#stop-btn').focus({preventScroll:true});
  try{
    run.timer=setTimeout(()=>endRun(t,run,'Audio could not start. Check browser playback permissions.'),5000);
    await t.ctx.resume();
    if(t.run!==run)return;
    clearTimeout(run.timer);
    if(t.ctx.state!=='running')throw Error('Audio playback is unavailable.');
    const source=run.source=t.ctx.createBufferSource();
    source.buffer=t.buffer;
    const gain=run.gain=t.ctx.createGain();
    t.analyser=t.ctx.createAnalyser();
    t.analyser.fftSize=512;
    t.analyser.smoothingTimeConstant=.72;
    source.connect(t.analyser);
    t.analyser.connect(gain);
    gain.connect(t.ctx.destination);
    t.running=true;
    t.reduceMotion=!record&&matchMedia('(prefers-reduced-motion: reduce)').matches;
    if(record)startRecording(t,run);
    const start=t.ctx.currentTime+.02;
    t.offset=Math.min(Number($('#excerpt').value)||0,t.buffer.duration-15);
    gain.gain.setValueAtTime(0,start);
    gain.gain.linearRampToValueAtTime(1,start+.18);
    gain.gain.setValueAtTime(1,start+14.6);
    gain.gain.linearRampToValueAtTime(0,start+15);
    source.onended=()=>{
      if(t.run!==run)return;
      if(!record)return endRun(t,run,t.mime?'Preview complete. Cut your teaser when ready.':unsupported);
      if(run.recorder.state!=='recording'||Math.abs(t.ctx.currentTime-start-15)>.45)
        return endRun(t,run,'Recording interrupted. Keep this tab visible and try again.');
      run.finishing=true;
      releaseAudio(t,run);
      setTeaserMessage('Checking video…');
      run.timer=setTimeout(()=>endRun(t,run,'Recording did not finish. Please retry.'),10000);
      try{run.recorder.stop()}catch{endRun(t,run,'Recording failed to finish. Please retry.')}
    };
    source.start(start,t.offset,15);
    run.timer=setTimeout(()=>endRun(t,run,'Playback interrupted. Please retry.'),18000);
    setTeaserMessage(record?'Cutting your teaser… keep this tab visible.':'Playing your 15-second excerpt.');
    const bars=$$('#wave-strip i');
    function tick(){
      if(t.run!==run||!t.running)return;
      const elapsed=Math.max(0,t.ctx.currentTime-start);
      drawTeaser(t,elapsed);
      const cursor=bars[Math.min(bars.length-1,Math.floor((t.offset+elapsed)*bars.length/t.buffer.duration))];
      if(cursor!==run.cursor){
        run.cursor?.classList.remove('playhead');
        run.cursor=cursor;
        cursor?.classList.add('playhead');
      }
      $('#record-progress span').style.width=`${Math.min(100,elapsed/15*100)}%`;
      run.raf=requestAnimationFrame(tick);
    }
    tick();
  }catch(e){
    endRun(t,run,record?'Could not start recording. Check audio permissions or try another desktop browser.':e.message||'Unable to play audio.');
  }
}
document.addEventListener('visibilitychange',()=>{
  if(document.hidden&&teaser?.run?.record)endRun(teaser,teaser.run,'Recording interrupted. Keep this tab visible and retry.');
});
function stopTeaser(){
  const t=teaser;
  if(!t)return;
  t.active=false;
  if(t.run)finishPlayback(t);
  else clearDownload(t);
  t.ctx?.close().catch(()=>{});
  teaser=null;
}
function downloadTeaser(){const t=teaser;if(!t?.downloadURL||t.run)return;const a=document.createElement('a');a.href=t.downloadURL;a.download=`${t.release.title.toLowerCase().replace(/[^a-z0-9]+/g,'-')}-afterframe-teaser.${t.ext}`;a.click();notify('Download started.')}
async function hydrate(){
  let missing=false;
  for(const r of data)for(const key of ['cover','media']){
    const a=r[key];
    if(!a?.key)continue;
    let file;
    try{file=await getFile(a.key)}
    catch(e){
      // Keep the saved references intact when the database itself is inaccessible.
      readError=storageError=true;
      notify(e.message);
    }
    if(!(file instanceof Blob)||!file.size||(a.size&&file.size!==a.size)){
      r[key]=null;
      missing=true;
    }else if(key==='cover')urls.set(a.key,URL.createObjectURL(file));
  }
  persist();
  render();
  if(missing)notify('Some local files are unavailable. Check storage or replace them in Preflight.');
}
// Interaction layer — event delegation keeps render cycles deterministic.
document.addEventListener('click',async e=>{const b=e.target.closest('[data-action]');if(!b||b.disabled)return;const action=b.dataset.action;const r=byId(selected);if(b.tagName==='BUTTON'&&b.closest('form')&&b.type==='submit'&&action!=='cancel-form')return;switch(action){case'desk':view='desk';render();break;case'guide':view='guide';render();window.scrollTo(0,0);break;case'focus-search':view='desk';render();$('#query').focus();$('#release-section').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'start'});break;case'new':selected=null;showForm();break;case'period':period=b.dataset.value;
  for(const item of $$('.seg button')){
    item.classList.toggle('active',item===b);
    item.setAttribute('aria-pressed',String(item===b))
  }
  renderRows();break;case'clear':query='';statusFilter='All statuses';typeFilter='All types';period='all';render();$('#query').focus();break;case'open':openRelease(b.dataset.id);break;case'close':closeOverlay();break;case'tab':if(b.dataset.value===tab)break;tab=b.dataset.value;renderDrawer();break;case'edit':if(r)showForm(r);break;case'cancel-form':e.preventDefault();if(r){renderDrawer()}else closeOverlay();break;case'delete':if(r&&confirm(`Delete “${r.title}”? This removes its local record and stored assets.`)){data=data.filter(x=>x.id!==r.id);if(persist())for(const k of ['cover','media'])if(r[k]?.key)delFile(r[k].key);render();closeOverlay();notify('Release deleted.')}break;case'release':if(r&&state(r)==='Ready'){stopTeaser();r.released=true;persist();render();renderDrawer();notify('Marked as released. No external publication was performed.')}break;case'unrelease':if(r){stopTeaser();r.released=false;persist();render();renderDrawer();notify('Release returned to active tracking.')}break;case'remove-asset':if(r){const k=b.dataset.value;pending.get(r)?.delete(k);const old=r[k];r[k]=null;r.released=false;if(persist()&&old?.key)delFile(old.key);render();renderDrawer();notify('Asset removed.')}break;case'sample-cover':if(r)await uploadFile(r,'cover',null,true);break;case'preview':await playTeaser(false);break;case'record':await playTeaser(true);break;case'stop':if(teaser)finishPlayback(teaser);break;case'download':downloadTeaser();break;case'reset':if(confirm('Reset all local release records and uploaded assets to the sample workspace?')){const old=data;data=seed();period='upcoming';query='';typeFilter='All types';statusFilter='All statuses';view='desk';if(persist())for(const x of old)for(const k of ['cover','media'])if(x[k]?.key)delFile(x[k].key);render();notify('Demo workspace reset.')}break;}});
document.addEventListener('input',e=>{if(e.target.id==='query'){query=e.target.value;renderRows()}if(e.target.id==='excerpt')updateExcerpt(teaser)});
document.addEventListener('change',e=>{if(e.target.id==='status-filter'){statusFilter=e.target.value;renderRows()}if(e.target.id==='type-filter'){typeFilter=e.target.value;renderRows()}if(e.target.dataset.upload){const r=byId(selected);if(r){uploadFile(r,e.target.dataset.upload,e.target.files[0]);e.target.value=''}}});
document.addEventListener('keydown',e=>{if(e.target.matches('[role=tab]')&&['ArrowLeft','ArrowRight','Home','End'].includes(e.key)){
    e.preventDefault();
    const tabs=$$('[role=tab]'),i=tabs.indexOf(e.target);
    tabs[e.key==='Home'?0:e.key==='End'?tabs.length-1:(i+(e.key==='ArrowRight'?1:-1)+tabs.length)%tabs.length].click()
  }
  if(e.key==='Escape'&&overlay.innerHTML){if($('#release-form')&&selected){renderDrawer()}else closeOverlay()}if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'&&!overlay.innerHTML){e.preventDefault();view='desk';render();$('#query').focus()}if(e.key==='Tab'&&overlay.innerHTML){const dialog=$('[role=dialog]');const focusables=$$('button:not([disabled]):not([tabindex="-1"]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), video[controls]',dialog).filter(x=>x.offsetParent!==null);if(focusables.length){const first=focusables[0],last=focusables.at(-1);if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}}}});
let currentDay=day();
function refreshDate(){
  if(currentDay===day())return;
  currentDay=day();
  const searching=document.activeElement===$('#query');
  render();
  if(searching)$('#query')?.focus();
}
setInterval(refreshDate,30000);
document.addEventListener('visibilitychange',refreshDate);
if(readError)notify('Showing demo data.');
hydrate();
