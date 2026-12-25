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
{id:'AF-004',title:'Signal / 01',type:'Song',date:day(-5),artist:'Nacre Studio',credits:'Music & production — Nacre Studio',notes:'Archived sample release.',art:AS+'signal.svg',cover:{...sampleCover,name:'signal.svg',src:AS+'signal.svg',mime:'image/svg+xml'},media:sampleAudio,released:true,sample:true},
{id:'AF-005',title:'A Quiet Arrival',type:'Film',date:day(-16),artist:'Nacre Studio',credits:'Direction & production — Nacre Studio',notes:'Archived sample release.',art:AS+'arrival.svg',cover:{name:'arrival.svg',src:AS+'arrival.svg',width:1200,height:700,mime:'image/svg+xml'},media:{name:'silence-preview.mp4',src:AS+'silence-preview.mp4',duration:4,width:1280,height:720,mime:'video/mp4'},released:true,sample:true}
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
function notify(msg){
  toastNode.dataset.transient=String(msg==='File inspected. Checks updated.'||msg==='Release updated.'||msg==='Release created. Add your assets to begin.');if(storageError)msg+=" Changes are session only. Local records could not be read or saved.";clearTimeout(toastTimer);toastNode.innerHTML=`<div class="toast">${esc(msg)}</div>`;toastTimer=setTimeout(()=>toastNode.innerHTML='',4000)}
function coverSrc(r){return r.cover?.key&&urls.get(r.cover.key)||r.cover?.src||r.art||''}
function checks(r){const c=r.cover,m=r.media, song=r.type==='Song';return [
{title:'Cover artwork',ok:!!c&&(song?c.width===c.height&&c.width>=1000:c.width/c.height>=1.6&&c.width>=1000&&c.height>=560),detail:c?`${c.width} × ${c.height} px · ${song?'square, at least 1,000 px':'landscape, at least 1,000 × 560 px and 1.6∶1'}`:`Upload ${song?'square cover art (1,000 px minimum)':'landscape artwork (1,000 × 560 px minimum, ratio ≥ 1.6)'}.`},
{title:song?'Audio master':'Video master',ok:!!m&&Number.isFinite(m.duration)&&(song?m.mime?.startsWith('audio/')&&m.duration>=15:m.mime?.startsWith('video/')&&m.duration>0&&m.width>=640),detail:m?`${preciseSec(Math.floor((m.duration||0)*10)/10)} duration${m.width?` · ${m.width} × ${m.height} px`:''} · ${song?'minimum 15 seconds':'minimum 640 px width'}`:`Upload a readable ${song?'audio':'video'} file.`},
{title:'Production credits',ok:!!r.credits?.trim(),detail:r.credits?.trim()?'Credits entered by the producer.':'Add at least one production credit.'}
]}
function state(r){if(r.released)return 'Released';const c=checks(r);if(c.every(x=>x.ok))return 'Ready';return !r.cover&&!r.media&&!r.credits?.trim()?'Draft':'Needs checks'}
function past(r){return r.released||r.date<day()}
function tag(r){
  const s=state(r);
  const tone={'Needs checks':'bad',Ready:'good',Draft:'wait',Released:'neutral'}[s];
  return `<span class="tag ${tone}">${s}</span>`;
}
function timeToRelease(r){
  const days=(Date.parse(r.date)-Date.parse(day()))/86400000;
  if(r.released)return 'Released';
  if(days<0)return 'Overdue';
  return days===0?'Today':days===1?'Tomorrow':`In ${days} days`;
}
function instruction(r,index){
  if(index===0)return r.type==='Song'?'Use square artwork at least 1,000 px wide.':'Use landscape artwork at least 1,000 × 560 px with a ratio of 1.6 or wider.';
  if(index===1)return r.type==='Song'?'Upload at least 15 seconds of audio.':'Upload a readable video at least 640 px wide.';
  return 'Add a production credit.';
}

const byId=id=>data.find(x=>x.id===id);
function filtered(){return data.filter(r=>(period==='all'||(period==='past'?past(r):!past(r)))&&(statusFilter==='All statuses'||state(r)===statusFilter)&&(typeFilter==='All types'||r.type===typeFilter)&&`${r.title} ${r.artist} ${r.id}`.toLowerCase().includes(query.trim().toLowerCase())).sort((a,b)=>period==='past'?b.date.localeCompare(a.date):a.date.localeCompare(b.date))}
function btn(label,action,i,cls='',extra=''){return `<button class="btn ${cls}" data-action="${action}" ${extra}>${i?icon(i,15):''}${label}</button>`}
function byDate(a,b){return a.date.localeCompare(b.date)}
function spotlight(r){
  const results=checks(r),n=results.filter(c=>c.ok).length;
  const issue=results.findIndex(c=>!c.ok),src=coverSrc(r);
  const days=Math.round((Date.parse(r.date)-Date.parse(day()))/86400000);
  const problem=issue===0&&r.cover?`${r.type==='Song'?'Square':'Landscape'} artwork required. Detected ${r.cover.width} × ${r.cover.height} px.`:
    issue>=0?instruction(r,issue):'Artwork, master and credits verified.';
  const label=['Resolve artwork','Check master','Add credits'][issue]||'Review release';
  return `<article class="hero">
    <div class="hero-visual">${src?`<img class="hero-art" data-art="${esc(r.id)}" alt="" src="${esc(src)}">`:`<div class="hero-art placeholder">${icon(r.type==='Song'?'music':'film',36)}</div>`}
    </div><div class="hero-copy">
      <div class="mono kicker">Next release / ${esc(r.id)}</div>
      <h2>${esc(r.title)}</h2>
      ${tag(r)}
      <p>${problem}</p>
      ${btn(label,'inspect','arrow','inverse',`data-id="${esc(r.id)}"`)}
    </div>
    <div class="countdown">
      <span class="mono">${days===1?'Day':'Days'} to release</span>
      <strong>${String(days).padStart(2,'0')}</strong>
      <time class="mono" datetime="${r.date}">${fmt(r.date)}</time>
      <span class="mono">0${n} / 03 checks</span>
    </div>
  </article>`;
}
function wordmark(action){
  return `<button class="brand" data-action="${action}" aria-label="Afterframe release desk"><img src="assets/favicon.svg" alt="">AFTERFRAME<span>.</span></button>
    <span class="strap mono">Track / Validate / Launch</span>`;
}
function deskNav(upcoming){
  const release=upcoming[0]||data[0];
  const songs=upcoming.filter(x=>x.type==='Song');
  const song=songs.find(x=>checks(x).every(c=>c.ok))||songs[0]||data.find(x=>x.type==='Song');
  const route=(r,which,label)=>r?`<button data-action="jump" data-value="${which}" data-id="${esc(r.id)}" title="${label} · ${esc(r.title)}">${label}</button>`:'';
  return `<nav class="top-actions" aria-label="Workspace">
    <button data-action="desk" ${view==='desk'?'aria-current="page"':''}>Release desk</button>
    ${route(release,'preflight','Preflight')}
    ${route(song,'teaser','Teaser Studio')}
    <button class="help" data-action="guide" aria-label="How it works" title="How it works">${icon('help',18)}</button>
    ${view==='guide'?btn('New release','new','plus','primary'):''}
  </nav>`;
}

function render(){
  const upcoming=data.filter(r=>!past(r)).sort(byDate);
  const periods=[['upcoming','Upcoming',upcoming.length],['past','Past',data.length-upcoming.length],['all','All releases',data.length]];
  const menu=(id,options,chosen)=>`<select class="field" id="${id}-filter" aria-label="Filter by ${id}">${options.map(s=>`<option ${s===chosen?'selected':''}>${s}</option>`).join('')}</select>`;
  app.innerHTML=`<header class="topbar"><div class="wrap">
    ${wordmark('desk')}${deskNav(upcoming)}
  </div></header>
  <main class="wrap content">${view==='desk'?`
    <div class="intro"><div><div class="mono muted">Nacre Studio / Release operations</div><h1>Release desk.</h1></div>
      <div class="actions">${btn('New release','new','plus','primary')}</div>
    </div>
    ${upcoming.length?spotlight(upcoming[0]):''}
    <section id="release-section" aria-label="Release catalog">
      <div class="filters">
        <div class="seg" role="group" aria-label="Release period">${periods.map(([v,label,n])=>`<button data-action="period" data-value="${v}" aria-pressed="${period===v}" class="${period===v?'active':''}">${label} <span>${String(n).padStart(2,'0')}</span></button>`).join('')}</div>
        <div class="filter-right">
          <label class="search">${icon('search',17)}<input id="query" aria-label="Search releases" placeholder="Search releases" value="${esc(query)}"><kbd>${navigator.platform.includes('Mac')?'⌘':'Ctrl'} K</kbd></label>
          ${menu('type',['All types','Song','Film'],typeFilter)}
          ${menu('status',['All statuses','Draft','Needs checks','Ready','Released'],statusFilter)}
        </div>
      </div>
      <div class="release-table">
        <div class="table-head mono"><span>Release</span><span>Type</span><span>Release date</span><span>Preflight</span><span>Status</span><span></span></div>
        <div id="release-rows"></div>
      </div>
      <footer class="foot mono"><span id="result-count" aria-live="polite"></span><span>${storageError?'Session only':'Saved on this device'}</span></footer>
    </section>`:guideHTML()}</main>`;
  if(view==='desk')renderRows();
}
function renderRows(){
  const root=$('#release-rows');
  if(!root)return;
  const rows=filtered();

  $('#result-count').textContent=`${rows.length} ${rows.length===1?'release':'releases'}`;
  root.innerHTML=rows.map(r=>{
    const results=checks(r),n=results.filter(c=>c.ok).length,src=coverSrc(r);
    const when=timeToRelease(r);
    return `<button class="release-row" data-action="open" data-id="${esc(r.id)}">
      <span class="release-name">
        ${src?`<img class="thumb" data-art="${esc(r.id)}" src="${esc(src)}" alt="" loading="lazy">`:`<span class="thumb placeholder">${icon(r.type==='Song'?'music':'film',24)}</span>`}
        <span><b>${esc(r.title)}</b><small>${esc(r.artist||'Independent')}</small></span>
      </span>
      <span class="type-cell">${icon(r.type==='Song'?'music':'film',16)} ${esc(r.type)}</span>
      <span class="date-cell">${fmt(r.date)}${!r.released?`<small class="${when==='Overdue'?'late':''}">${when}</small>`:''}</span>
      <span class="readiness-cell ${n===3?'complete':''}" aria-label="${n} of 3 checks passed"><span class="segments">${results.map(c=>`<i class="${c.ok?'done':''}" title="${esc(c.title)} · ${c.ok?'Passed':'Needs attention'}"></i>`).join('')}</span>${n}/3</span>
      ${tag(r)}${icon('chevron',18)}</button>`
  }).join('')||`<div class="empty"><h3>${!data.length?'No releases yet':'No matching releases'}</h3><p>${!data.length?'Create a release to start checking your assets.':'Try another search or view the entire catalog.'}</p>${data.length?btn('Clear filters','clear','refresh'):btn('New release','new','plus','primary')}</div>`;
}
function guideHTML(){return `<div class="intro"><div><div class="mono muted">Studio handbook</div><h1>Track. Validate. Launch.</h1><p>Three steps. No account, no upload to a server.</p></div></div><div class="guide"><div class="panel"><h3>01 / Track your slate</h3><p>Upcoming shows unreleased projects dated today or later. Past includes released and overdue items. Filter by status, type or title, and edit your releases whenever needed.</p></div><div class="panel"><h3>02 / Run preflight</h3><p>AFTERFRAME reads the dimensions and duration of local media. Our intentionally simple studio rules require square artwork at least 1,000 px for songs, landscape artwork at least 1,000 × 560 px (ratio ≥ 1.6) for films, audio of at least 15 seconds or readable video at least 640 px wide, and producer-entered credits. Ready means these three checks passed, not platform approval or rights clearance.</p></div><div class="panel"><h3>03 / Cut a teaser</h3><p>For a ready song, choose any 15-second excerpt. The app combines cover art, live waveform, title and date into a vertical video. Preview before export. Recording happens in real time in a supported desktop browser; the file format is chosen by browser capabilities.</p></div><div class="panel"><h3>Storage & demo</h3><p>Release metadata is saved in localStorage and uploaded files in IndexedDB when available. Browser storage can be cleared or run out of space. Keep your original assets. Sample artwork and audio are included locally; demo records are fictional.</p><p>For the guided demo: open Residual Frequencies, use the supplied square artwork to fix its preflight blocker, then cut a teaser.</p><button class="btn danger" style="margin-top:13px" data-action="reset">Reset demo workspace</button></div></div>`}
const reduceMotion=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
function artOrigin(id){
  const origin=document.activeElement?.querySelector?.('[data-art]')||
    $('#overlay .approved-art, #overlay .expected img, #overlay .overview-art')||
    $$('.hero-art[data-art],.release-row [data-art]').find(el=>el.dataset.art===id);
  const rect=origin?.getBoundingClientRect();
  return rect&&rect.bottom>0&&rect.top<innerHeight&&rect.width?{rect,src:origin.currentSrc}:null;
}
function carryArt(element,from){
  if(!element||!from||reduceMotion()||!element.animate)return;
  const to=element.getBoundingClientRect();
  if(!to.width||!to.height||to.top>=innerHeight)return;
  const {rect,src}=from;
  const x=rect.left+rect.width/2-to.left-to.width/2;
  const y=rect.top+rect.height/2-to.top-to.height/2;
  const scale=Math.min(1.4,Math.max(.38,rect.width/to.width));
  const timing={duration:430,easing:'cubic-bezier(.2,.78,.22,1)'};
  element.animate([{transform:`translate(${x}px,${y}px) scale(${scale})`,opacity:.4},{transform:'none',opacity:1}],timing);
  if(!src||!element.matches('.teaser-canvas,.approved-art')||src===element.currentSrc)return;
  // Keep the cover visible while the preview is decoding or being replaced.
  if(src.startsWith('blob:')&&![...urls.values()].includes(src))return;
  const still=new Image();
  still.alt='';
  still.src=src;
  Object.assign(still.style,{position:'fixed',pointerEvents:'none',zIndex:16,objectFit:'cover',
    left:rect.left+'px',top:rect.top+'px',width:rect.width+'px',height:rect.height+'px'});
  overlay.append(still);
  still.animate([{opacity:1},{transform:`translate(${-x}px,${-y}px) scale(${to.width/rect.width},${to.height/rect.height})`,opacity:0}],timing)
    .finished.then(()=>still.remove(),()=>still.remove());
}
function openRelease(id,which='overview',celebrate=false){
  if(!byId(id))return;
  selected=id;tab=which;
  if(!overlay.firstElementChild)lastFocus=document.activeElement;
  renderDrawer(celebrate);
  document.body.style.overflow='hidden';
  app.inert=true;
  if(!celebrate)$('.drawer-top .brand')?.focus({preventScroll:true});
}
function renderDrawer(celebrate=false){
  const from=artOrigin(selected);
  $('.leaving')?.remove();
  stopTeaser();
  if(!storageError&&toastNode.dataset.transient==='true')toastNode.replaceChildren();
  const restore=document.activeElement?.dataset.upload;
  const scroll=$('.drawer-scroll')?.scrollTop||0;
  const previousTab=$('[role=tab][aria-selected=true]')?.dataset.value;
  const r=byId(selected);
  if(!r)return;
  const n=checks(r).filter(c=>c.ok).length;
  const studio=tab==='teaser'&&n===3;
  const links=[['overview','Overview'],['preflight','Preflight']];
  if(r.type==='Song')links.push(['teaser','Teaser Studio']);
  const src=coverSrc(r);
  overlay.innerHTML=`<aside class="drawer ${studio?'studio':''} ${previousTab?'continuing':''} ${celebrate?'celebrate':''}" role="dialog" aria-modal="true" aria-label="${esc(r.title)} release details">
    <div class="drawer-top"><div class="wrap">
      ${wordmark('close')}
      <div class="tabs" role="tablist" aria-label="Release sections">
        ${links.map(([v,l])=>`<button role="tab" aria-controls="detail-body" tabindex="${tab===v?0:-1}" aria-selected="${tab===v}" data-action="tab" data-value="${v}">${l}</button>`).join('')}
      </div>
    </div></div>
    <div class="drawer-scroll"><div class="wrap">
      <div class="detail-title">
        <div><div class="mono muted">Release desk / ${esc(r.id)}</div>
        <h2>${esc(r.title)}</h2><p>${esc(r.artist||'Independent')} · ${r.type} · ${fmt(r.date,{day:'numeric',month:'long',year:'numeric'})}</p></div>
        ${tag(r)}${btn('Back','close','arrow','back')}
      </div>
      <div id="detail-body" role="tabpanel" aria-label="${tab}">
        ${tab==='overview'?`<div class="overview-layout">${src?`<img class="overview-art" src="${esc(src)}" alt="">`:''}<section>${overviewHTML(r)}</section></div>`:tab==='preflight'?preflightHTML(r):teaserHTML(r)}
      </div>
    </div></div>
    <div class="drawer-bottom"><div class="wrap">
      ${studio?btn('Release desk','close','arrow','back'):btn('Delete','delete','trash','danger')}
      <div>${btn('Edit details','edit','edit')}${r.released?btn('Unmark released','unrelease','refresh'):btn('Mark released','release','check','primary',state(r)!=='Ready'?'disabled title="Complete preflight first"':'')}</div>
    </div></div>
  </aside>`;
  const activeTab=$('[role=tab][aria-selected=true]');
  if(previousTab!==tab||celebrate)carryArt($('.overview-art,.detected img,.approved-art,.teaser-canvas'),from);
  if(previousTab===tab&&!celebrate)$('.drawer-scroll').scrollTop=scroll;
  if(celebrate&&matchMedia('(max-width:690px)').matches){
    $('.summary-pane')?.scrollIntoView({block:'start',behavior:reduceMotion()?'instant':'smooth'});
  }
  const target=celebrate&&r.type==='Song'?$('.launch'):restore?$('#overlay [data-upload="'+restore+'"]'):null;
  (target||activeTab).focus({preventScroll:!!target||celebrate});
  if(celebrate&&target&&innerWidth>690)target.scrollIntoView({block:'nearest'});
  syncPending(r);
  if(tab==='teaser')initTeaser(r)
}
function overviewHTML(r){return `<div class="detail-grid block"><div class="panel"><div class="mono muted">Release date</div><p><strong>${fmt(r.date)}</strong></p></div><div class="panel"><div class="mono muted">Readiness</div><p><strong>${checks(r).filter(x=>x.ok).length} of 3 checks</strong></p></div></div><div class="panel block"><h3>Release notes</h3><p class="small" style="white-space:pre-wrap">${esc(r.notes||'No release notes yet.')}</p></div><div class="panel block"><h3>Production credits</h3><p class="small" style="white-space:pre-wrap">${esc(r.credits||'No credits entered yet.')}</p></div><div class="panel block"><div class="section-head"><div><h3>Before it goes live</h3><p>Three checks decide readiness.</p></div>${tag(r)}</div>${checkList(r)}<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px">${btn('Run preflight','tab','arrow','primary','data-value="preflight"')}${r.type==='Song'?btn('Teaser Studio','tab','spark','','data-value="teaser"'):''}</div></div>`}
function checkList(r){return checks(r).map(c=>`<div class="check-row"><span class="${c.ok?'pass':'fail'}">${icon(c.ok?'checkcircle':'alert',19)}</span><div class="grow"><b>${esc(c.title)}</b><small>${esc(c.detail)}</small></div><span class="mono ${c.ok?'pass':'fail'}">${c.ok?'Pass':'Fix'}</span></div>`).join('')}
function fileButtons(r,key){
  const cover=key==='cover',a=r[key],kind=cover?'image':r.type==='Song'?'audio':'video';
  const action=a?'Replace':'Upload';
  return `<label class="btn upload-label ${cover?'primary':''}">${icon('upload',15)} ${action}${cover?' artwork':''}
    <input type="file" data-upload="${key}" accept="${kind}/*" aria-label="${action} ${cover?'cover artwork':kind+' master'}">
  </label>${a?`<button class="icon-btn" data-action="remove-asset" data-value="${key}" aria-label="Remove ${key}" title="Remove ${key}">${icon('trash',16)}</button>`:''}`;
}
function coverPanel(r,ok){
  const a=r.cover,src=esc(coverSrc(r)),song=r.type==='Song';
  const sample=!ok&&r.id==='AF-001'&&r.sample&&song;
  const ratio=song?1:1000/560;
  const aspect=a?a.width/a.height:ratio;
  const mismatch=a&&(song?aspect!==1:aspect<1.6);
  const heading=ok?'Artwork verified.':!a?'Add cover artwork.':mismatch?'Aspect ratio mismatch.':'Artwork too small.';
  const rule=song?'Square artwork, at least 1,000 × 1,000 px.':'Landscape artwork, at least 1,000 × 560 px with a ratio of 1.6 or wider.';
  const expected=sample?sampleCover.src:src;
  return `<section class="cover-panel inspection" data-check="cover">
    <div class="mono muted">01 / Cover artwork</div>
    <h3>${heading}</h3><p>${rule}</p>
    ${!a?`<div class="missing-cover">${icon('image',35)}<span>No artwork selected</span></div>`:ok?`
    <div class="verified"><img class="approved-art" style="aspect-ratio:${aspect}" src="${src}" alt="Verified cover artwork"><div><span class="mono">${icon('checkcircle',19)} Passed</span><strong>${a.width} × ${a.height} px</strong><p>${esc(a.name)}${a.sessionOnly?' · Session only':''}</p></div></div>`:`
    <div class="comparison">
      <figure><div class="detected" style="aspect-ratio:${aspect};max-width:${aspect*32}vh;--crop-w:${Math.min(100,100*ratio/aspect)}%;--crop-h:${Math.min(100,100*aspect/ratio)}%">
        <img src="${src}" alt="Current artwork">${mismatch?'<i></i>':''}</div>
        <figcaption class="mono">Detected ${a.width} × ${a.height}</figcaption></figure>
      <figure><div class="expected" style="aspect-ratio:${ratio};max-width:${ratio*32}vh"><img src="${expected}" alt="${sample?'Sample square cover':'Example framing only'}"></div>
        <figcaption class="mono">Expected ≥ ${song?'1000 × 1000':'1000 × 560'}</figcaption></figure>
    </div>`}
    <div class="asset-actions">${fileButtons(r,'cover')}${sample?btn('Use sample cover','sample-cover','','sample'):''}</div>
    <div class="file-error" role="alert" hidden></div>
    <small>${a&&!ok?`${esc(a.name)}${a.sessionOnly?' · Session only':''} · ${sample?'Sample shown for comparison.':'Framing guide only.'} Your original is unchanged.`:'Local artwork limit · 25 MiB / 50 MP'}</small>
  </section>`;
}
function preflightHTML(r){
  const results=checks(r),n=results.filter(c=>c.ok).length;
  const heading=n===3?'Ready to launch.':['Three checks left.','Two checks left.','One check left.'][n];
  const m=r.media;
  return `<div class="preflight">
    ${coverPanel(r,results[0].ok)}
    <section class="summary-pane">
      <header class="preflight-summary ${n===3?'good':''}" role="status">
        <div class="mono">Release preflight</div>
        <h3>${heading}</h3>
        <div class="counter"><strong>0${n}<span>/03</span></strong>
          ${n===3?'<svg viewBox="0 0 50 50" aria-hidden="true"><circle cx="25" cy="25" r="22"/><path d="m14 25 7 7 15-16"/></svg>':''}</div>
      </header>
      <div class="inspections">
        ${results.map((check,i)=>`<div class="check-row ${i===1?'inspection':''}" data-check="${['cover','media','credits'][i]}">
          <div class="check-title"><b>0${i+1} / ${check.title}</b>
            <span class="${check.ok?'pass':'fail'}">${check.ok?i===2?'Complete':'Passed':'Action required'}</span>
          </div>
          ${i===1?`<small>${m?`${esc(m.name)} · ${preciseSec(m.duration)}${m.width?` · ${m.width} × ${m.height} px`:''}${m.sessionOnly?' · Session only':''}`:'No master selected'}</small>
            ${!check.ok?`<small class="fail">${instruction(r,1)}</small>`:''}
            <div class="asset-actions">${fileButtons(r,'media')}</div>
            <div class="file-error" role="alert" hidden></div>`:''}
          ${i===2?`<div class="credit-line"><small>${esc(r.credits||'Add a production credit.')}</small>${btn('Edit','edit','edit')}</div>`:''}
        </div>`).join('')}
      </div>
      ${r.type==='Song'?btn('Open Teaser Studio','tab','arrow','launch primary',`data-value="teaser" ${n===3?'':'disabled'}`):''}
    </section>
  </div>`;
}
function teaserHTML(r){if(!checks(r).every(x=>x.ok))return `<div class="panel empty">${icon('alert',28)}<h3 style="margin:10px 0">Finish preflight first</h3><p>Teaser Studio is available when the cover, audio master and credits pass inspection.</p>${btn('Open preflight','tab','arrow','primary','data-value="preflight"')}</div>`;return `<div class="teaser-studio">
    <div class="monitor">
      <div class="mono">Preview / 9:16 / 720 × 1280</div>
      <div class="teaser-canvas">
        <canvas id="teaser-canvas" width="720" height="1280" aria-label="Vertical teaser preview"></canvas>
        <video id="teaser-video" aria-label="Exported teaser" controls playsinline hidden></video>
      </div>
      <div class="mono monitor-time"><i></i><span id="transport">Still frame</span> / <span id="clock">00:07.00</span></div>
    </div>
    <div class="teaser-controls">
      <div class="mono kicker">Teaser Studio / ${esc(r.id)}</div>
      <h3>Find the moment.</h3>
      <p>Choose a 15-second excerpt from your audio master.</p>
      <div class="edit-section">
        <label for="excerpt" class="mono">01 / Audio excerpt</label>
        <div class="source"><span>${esc(r.media.name)}</span><span class="mono" id="track-time">${preciseSec(r.media.duration)}</span></div>
        <div class="timeline">
          <div id="wave-strip" aria-hidden="true"></div>
          <div class="selection"><i class="needle"></i></div>
          <div class="seek-track"></div>
          <input id="excerpt" disabled type="range" min="0" max="0" step="0.1" value="0" aria-label="Excerpt start time">
        </div>
        <div class="excerpt-range mono"><span>In <b id="excerpt-start">0:00.0</b></span><span>Out <b id="excerpt-end">0:15.0</b></span><span>Length<b>15.0 s</b></span></div>
      </div>
      <div class="edit-section">
        <div class="mono">02 / Export</div>
        <div class="source"><span>Vertical video · 720 × 1280</span><span id="format" class="mono">Video</span></div>
        <div id="teaser-msg" role="status">Loading audio and artwork…</div>
        <div id="record-progress" hidden><span></span><output id="elapsed"></output></div>
        <div class="teaser-buttons">
          ${btn('Preview','preview','play','','id="preview-btn" disabled')}
          ${btn('Stop','stop','pause','','id="stop-btn" hidden')}
          ${btn('Export teaser','record','download','primary','id="record-btn" disabled')}
          ${btn('Download video','download','download','primary','id="download-btn" hidden')}
        </div>
      </div>
    </div>
  </div>`}

function closeOverlay(){
  stopTeaser();
  const panel=$('[role=dialog]',overlay);
  if(panel&&(!selected||byId(selected))&&panel.animate&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
    const ghost=panel.cloneNode(true);
    for(const node of $$('[data-action],[data-upload]',ghost)){
      node.removeAttribute('data-action');node.removeAttribute('data-upload');
    }
    const inner=$('.drawer-scroll',panel);
    ghost.classList.add('leaving');
    ghost.inert=true;
    ghost.removeAttribute('role');
    for(const el of $$('[id]',ghost))el.removeAttribute('id');
    document.body.append(ghost);
    if(inner)$('.drawer-scroll',ghost).scrollTop=inner.scrollTop;
    ghost.animate([{opacity:1},{opacity:0,translate:'12px 0'}],{duration:110}).finished.finally(()=>ghost.remove());
  }
  overlay.innerHTML='';selected=null;document.body.style.overflow='';app.inert=false;
  let target=lastFocus;
  if(!target?.isConnected||!target.offsetWidth){
    const id=target?.dataset.id;
    target=id?$$('.release-row').find(row=>row.dataset.id===id):null;
  }
  (target||$('.seg .active')||$('.brand'))?.focus();
  lastFocus=null}
function showForm(r=null){$('.leaving')?.remove();stopTeaser();if(!r)lastFocus=document.activeElement;app.inert=true;overlay.innerHTML=`<div class="overlay-bg" data-action="cancel-form"></div><section class="modal" role="dialog" aria-modal="true" aria-label="${r?'Edit release':'New release'}"><button class="icon-btn close" data-action="cancel-form" aria-label="Close form">${icon('close')}</button><div class="mono muted" style="margin-bottom:7px">Release desk / ${r?'Edit':'Create'}</div><h2>${r?'Edit release':'New release'}</h2><form id="release-form"><div class="form-grid"><label class="full">Title<input name="title" required maxlength="80" value="${esc(r?.title||'')}" placeholder="e.g. A new transmission"></label><label>Release type<select name="type" ${r?.released?'disabled':''}><option ${r?.type==='Song'?'selected':''}>Song</option><option ${r?.type==='Film'?'selected':''}>Film</option></select></label><label>Release date<input name="date" type="date" min="0001-01-01" max="9999-12-31" required value="${esc(r?.date||day(1))}"></label><label class="full">Artist / studio<input name="artist" maxlength="80" value="${esc(r?.artist||'')}" placeholder="Independent artist"></label><label class="full">Production credits<textarea name="credits" maxlength="1000" placeholder="Music, direction, editing…">${esc(r?.credits||'')}</textarea></label><label class="full">Release notes<textarea name="notes" maxlength="1000" placeholder="A little context for your team…">${esc(r?.notes||'')}</textarea></label></div><p class="small" style="margin-top:10px">Title and date are required. Add credits and both assets to pass preflight.</p><div class="form-actions">${btn('Cancel','cancel-form','','','type="button"')}<button class="btn primary" type="submit">${r?'Save changes':'Create release'} ${icon('arrow',15)}</button></div></form></section>`;document.body.style.overflow='hidden';$('#release-form').addEventListener('submit',e=>{e.preventDefault();const f=new FormData(e.currentTarget);const title=String(f.get('title')).trim();if(!title||!validDate(f.get('date'))){
  const field=e.currentTarget.elements.namedItem(!title?'title':'date');
  field.setCustomValidity(!title?'Enter a release title.':'Enter a valid date.');
  field.reportValidity();
  field.oninput=()=>field.setCustomValidity('');
  return
}const type=f.get('type')||r?.type||'Song';const values={title,type,date:f.get('date'),artist:String(f.get('artist')).trim(),credits:String(f.get('credits')).trim(),notes:String(f.get('notes')).trim()};if(r){
  const wasReady=checks(r).every(c=>c.ok);
  const oldMedia=r.type!==type?r.media:null;
  if(r.type!==type){pending.get(r)?.clear();r.media=null;r.released=false}
  Object.assign(r,values);
  if(persist()&&oldMedia?.key)delFile(oldMedia.key);
  if(period!=='all')period=past(r)?'past':'upcoming';
  render();openRelease(r.id,'preflight',!wasReady&&checks(r).every(c=>c.ok));notify('Release updated.')}else{const id='AF-'+Math.random().toString(36).slice(2,8).toUpperCase();data.push({id,...values,cover:null,media:null,released:false,sample:false});persist();view='desk';period=past(byId(id))?'past':'upcoming';statusFilter='All statuses';typeFilter='All types';query='';render();openRelease(id,'preflight');notify('Release created. Add your assets to begin.')}});$('input[name=title]')?.focus()}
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
  if(selected!==r.id||!$('.drawer:not(.leaving)'))return;
  const busy=!!pending.get(r)?.size;
  for(const row of $$('.inspection'))row.classList.toggle('checking',!!pending.get(r)?.has(row.dataset.check));
  $('.drawer').setAttribute('aria-busy',String(busy));
  const mark=$('[data-action=release]');
  if(mark)mark.disabled=busy||state(r)!=='Ready';
  for(const b of $$('#overlay [data-value=teaser]'))b.disabled=busy||(!b.matches('[role=tab]')&&!checks(r).every(c=>c.ok));
}
async function uploadFile(r,key,file,sample=false){
  if(!file&&!sample)return;
  const row=$('#overlay .inspection[data-check="'+key+'"]');
  if(row){
    row.classList.remove('updated','rejected');
    $('.file-error',row).hidden=true;
  }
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
    const wasReady=checks(r).every(c=>c.ok);
    const old=r[key];
    if(key==='cover'&&!sample)urls.set(fileKey,URL.createObjectURL(file));
    r[key]=sample?{...sampleCover,...meta}:{...meta,name:file.name,key:fileKey,size:file.size,sessionOnly:!durable};
    r.released=false;
    if(persist()&&old?.key)delFile(old.key);
    render();
    tasks.delete(key);
    if(selected===r.id&&$('.drawer:not(.leaving)')){
      renderDrawer(!wasReady&&checks(r).every(c=>c.ok));
      $('.inspection[data-check="'+key+'"]')?.classList.add('updated');
    }
    notify(durable?'File inspected. Checks updated.':'File inspected. Available this session only.');
  }catch(e){
    if(current()){
      const message=(e.message||'Inspection failed.')+(r[key]?' Previous file retained.':'');
      if(selected===r.id){
        const error=$('#overlay .inspection[data-check="'+key+'"] .file-error');
        if(error){
          error.textContent=message;
          error.hidden=false;
          error.closest('.inspection').classList.add('updated','rejected');
        }
      }
      notify(message);
    }
  }finally{
    if(tasks.get(key)===token)tasks.delete(key);
    syncPending(r);
  }
}
// Teaser engine: shared audio clock drives preview and recording; the decoded envelope and live analyser drive the waveform.
async function assetBlob(a){if(a?.key)return getFile(a.key);if(a?.src){const res=await fetch(a.src);if(!res.ok)throw Error('Sample file could not be loaded.');return res.blob()}return null}
const ctx2=(canvas)=>canvas.getContext('2d',{alpha:false});
function coverFit(ctx,img,x,y,w,h,zoom=1){const scale=Math.max(w/img.width,h/img.height)*zoom;const dw=img.width*scale,dh=img.height*scale;ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();ctx.drawImage(img,x+(w-dw)/2,y+(h-dh)/2,dw,dh);ctx.restore()}
// Keep the typography clear of the right-side and bottom player controls.
function titleLayout(c,title){
  const words=title.trim().split(/\s+/);
  for(let size=96;size>=32;size-=4){
    const font=`800 ${size}px Manrope, sans-serif`;
    const spacing=`${-.056*size}px`;
    c.font=font;c.letterSpacing=spacing;
    const lines=[];
    let line='';
    for(const word of words){
      const next=line?line+' '+word:word;
      if(line&&c.measureText(next).width>538){lines.push(line);line=word}
      else line=next;
    }
    lines.push(line);
    if(size===32||(lines.length*size<=245&&lines.every(l=>c.measureText(l).width<=538)))
      return {lines,font,spacing,size};
  }
}
function drawTeaser(t,elapsed=0){
  if(!t.image)return;
  const c=ctx2(t.canvas),ink='#fff9ed',coral='#ff9074';
  const time=t.running&&!t.reduceMotion?elapsed:7;
  const ease=(start,length)=>{
    const x=Math.min(1,Math.max(0,(time-start)/length));
    return x*x*(3-2*x);
  };
  const travel=ease(0,15),reveal=ease(2.25,1.6),exit=ease(10.8,.78);
  const mono=size=>{c.font=`500 ${size}px "IBM Plex Mono", monospace`;c.letterSpacing='1.2px'};
  const r=t.release,artist=(r.artist||'Independent').toUpperCase();
  const date=fmt(r.date,{day:'numeric',month:'long',year:'numeric'}).toUpperCase();
  c.save();
  c.fillStyle='#0d1516';c.fillRect(0,0,720,1280);
  // Pan from a close detail to the upper part of the frame on the title cue.
  const edge=1320-110*travel;
  const center=582-128*reveal-70*exit;
  c.globalAlpha=.5;
  coverFit(c,t.image,0,0,720,1280,1.22);
  c.globalAlpha=1;
  c.drawImage(t.image,366-edge/2-34*travel,center-edge/2,edge,edge);
  const shade=c.createLinearGradient(0,0,0,1280);
  for(const [p,a] of [[0,.4],[.3,.04],[.43,.16],[.51,.72],[.66,.92],[.77,.98],[1,1]])
    shade.addColorStop(p,`rgba(11,21,23,${a})`);
  c.fillStyle=shade;c.fillRect(0,0,720,1280);
  c.save();
  const intro=ease(.35,.62)*(1-ease(2.32,.6));
  c.globalAlpha=intro;
  mono(24);c.fillStyle=coral;c.fillRect(72,882,16,16);
  c.fillStyle=ink;c.fillText(r.released?'OUT NOW':'NEW SINGLE',106,898,510);
  c.restore();

  t.layout??=titleLayout(c,r.title);
  const {lines,size,font,spacing}=t.layout;
  const baseline=855;
  c.save();
  c.translate(0,-60*exit);
  c.globalAlpha=ease(2.62,.58)*(1-exit);
  mono(23);c.fillStyle=ink;
  c.fillText(artist+'  /  '+r.id,72,baseline-size*lines.length-14,540);
  c.font=font;c.letterSpacing=spacing;
  lines.forEach((line,i)=>{
    const enter=ease(2.93+i*.13,.73);
    const y=baseline-size*(lines.length-1-i);
    c.save();
    c.globalAlpha=enter*(1-exit);
    c.translate(0,32*(1-enter));
    c.fillText(line,67,y,530);
    if(i===lines.length-1&&!/[.!?…]$/.test(line)){
      c.fillStyle=coral;
      const side=Math.round(size*.135);
      c.fillRect(74+Math.min(530,c.measureText(line).width),y-side,side,side);
    }
    c.restore();
  });
  mono(25);c.globalAlpha=ease(3.6,.6)*(1-exit);
  c.fillText((r.released?'RELEASED ':'OUT ')+date,72,923,544);
  c.restore();

  c.save();
  const end=ease(11.28,.84);
  c.globalAlpha=end;c.translate(0,40*(1-end));
  c.fillStyle=ink;mono(23);
  c.fillText(r.title.toUpperCase(),73,659,536);
  c.fillStyle=coral;c.font='720 197px "Big Shoulders",Manrope,sans-serif';c.letterSpacing='-3px';
  c.fillText(r.date.slice(-2),66,857,190);
  c.fillStyle=ink;c.font='800 61px Manrope,sans-serif';
  c.fillText(fmt(r.date,{month:'long'}),277,789,327);
  c.fillText(r.date.slice(0,4),277,857);
  mono(23);c.fillText(artist,73,926,535);
  c.restore();

  // Selected PCM supplies the contour. A live analyser supplies the moving pulse.
  t.samples??=new Float32Array(512);
  let power=0;
  if(t.running&&t.analyser){
    t.analyser.getFloatTimeDomainData(t.samples);
    for(const s of t.samples)power+=s*s;
  }
  t.level=t.running ? .76*(t.level||0)+.24*Math.min(1,Math.sqrt(power/512)*7):.55;
  const played=Math.min(1,elapsed/15);
  c.globalAlpha=ease(.3,.6);
  for(let i=0;i<136;i++){
    const distance=Math.abs(i/136-played);
    const accent=t.running?Math.max(0,1-distance*9)*t.level:0;
    const h=2+(t.envelope?.[i]||0)*(13+22*t.level+34*accent);
    c.fillStyle=i/136<played?coral:ink;
    c.fillRect(74+i*4,997-h/2,2,h);
  }
  c.globalAlpha=1-ease(0,.42)+ease(14.55,.45);
  c.fillStyle='#0d1516';c.fillRect(0,0,720,1280);
  c.restore();
}
function excerptEnvelope(t){
  const audio=t.buffer,pcm=audio.getChannelData(0);
  const right=audio.numberOfChannels>1?audio.getChannelData(1):pcm;
  const span=audio.sampleRate*15/136;
  const envelope=new Float32Array(136);
  for(let i=0;i<envelope.length;i++){
    const start=Math.floor(t.offset*audio.sampleRate+i*span);
    let power=0;
    for(let j=start;j<start+span&&j<audio.length;j+=16)
      power+=Math.max(pcm[j]**2,right[j]**2);
    envelope[i]=Math.sqrt(power);
  }
  const peak=Math.max(.001,...envelope);
  t.envelope=envelope.map(v=>v/peak);
}
function setTeaserMessage(msg){const n=$('#teaser-msg');if(n)n.textContent=msg}
async function initTeaser(r){const canvas=$('#teaser-canvas');if(!canvas)return;const t={release:r,canvas,active:true,running:false,offset:0};teaser=t;try{const AC=window.AudioContext||window.webkitAudioContext;if(!AC)throw Error('Web Audio is unavailable in this browser.');const [cover,audio]=await Promise.all([assetBlob(r.cover),assetBlob(r.media)]);if(!cover||!audio)throw Error('Original files are missing. Replace them in Preflight.');if(!t.active)return;t.ctx=new AC();const coverURL=URL.createObjectURL(cover);try{t.image=await new Promise((res,rej)=>{const img=new Image();img.onload=()=>res(img);img.onerror=()=>rej(Error('Cover could not be decoded.'));img.src=coverURL})}finally{URL.revokeObjectURL(coverURL)}if(!t.active)return;t.buffer=await t.ctx.decodeAudioData(await audio.arrayBuffer());if(!t.active)return;if(t.buffer.duration<15)throw Error('The decoded song is shorter than 15 seconds.');const input=$('#excerpt');
  input.max=Math.floor((t.buffer.duration-15)*10)/10;
  t.mime=mimeChoice(t);
  $('#format').textContent=t.mime?t.mime.split(';')[0].split('/')[1].toUpperCase():'Preview only';
  $('#track-time').textContent=preciseSec(t.buffer.duration);
  await Promise.all([document.fonts.load('800 96px Manrope'),document.fonts.load('720 100px "Big Shoulders"'),document.fonts.load('500 22px "IBM Plex Mono"')]).catch(()=>{});
  if(!t.active)return;
  controlsRunning(t,false);
  setTeaserMessage(!t.mime?unsupported:Number(input.max)===0?'The full 15-second track is selected.':matchMedia('(pointer:coarse), (max-width:690px)').matches?'Drag the highlighted section to choose your excerpt.':'Drag the selection. Arrow keys move 0.1 s, Shift + arrow moves 1 s.');
  
  setupWaveform(t)}catch(e){if(t.active)setTeaserMessage((e.message||'Unable to prepare teaser.')+' Check your files or try desktop Chrome or Edge.')}}
function setupWaveform(t){
  const input=$('#excerpt'),wave=$('#wave-strip');
  const pcm=t.buffer.getChannelData(0),peaks=[];
  const right=t.buffer.numberOfChannels>1?t.buffer.getChannelData(1):pcm;
  const count=180;
  for(let i=0;i<count;i++){
    const a=Math.floor(i*pcm.length/count),b=Math.floor((i+1)*pcm.length/count);
    let sum=0,n=0;
    // Sample a short window at each position to retain transients.
    const span=Math.min(b-a,Math.ceil(t.buffer.sampleRate*.035));
    const start=Math.floor((a+b-span)/2);
    for(let j=start;j<start+span;j+=3){
      sum+=Math.max(pcm[j]*pcm[j],right[j]*right[j]);n++;
    }
    peaks.push(Math.sqrt(sum/Math.max(1,n)));
  }
  const max=Math.max(.001,...peaks);
  t.peaks=peaks.map(p=>p/max);
  wave.innerHTML=peaks.map(p=>`<i style="height:${Math.max(4,Math.round(p/max*100))}%"></i>`).join('');
  // The highlighted window moves as a unit. Start dragging anywhere inside it.
  let grab=0,rail=false;
  const position=e=>(e.clientX-input.getBoundingClientRect().left)/input.clientWidth*t.buffer.duration;
  function seek(e){
    input.value=rail?position(e)*Number(input.max)/t.buffer.duration:position(e)-grab;
    updateExcerpt(t);
  }
  input.addEventListener('keydown',e=>{
    if(!input.disabled&&e.shiftKey&&['ArrowRight','ArrowLeft'].includes(e.key)){
      e.preventDefault();
      input.value=Number(input.value)+(e.key==='ArrowRight'?1:-1);
      updateExcerpt(t);
    }
  });
  input.onpointerdown=e=>{
    if(input.disabled||e.button!==0)return;
    e.preventDefault();
    input.focus({preventScroll:true});
    input.setPointerCapture(e.pointerId);
    rail=e.clientY>input.getBoundingClientRect().bottom-19;
    grab=position(e)-Number(input.value);
    if(grab<0||grab>15)grab=7.5;
    seek(e);
  };
  input.onpointermove=e=>{
    if(input.hasPointerCapture(e.pointerId)&&!input.disabled)seek(e);
  };
  updateExcerpt(t);
}
function updateExcerpt(t){const input=$('#excerpt');if(!input)return;if(t?.downloadURL&&Number(input.value)!==t.offset){
    clearDownload(t);
    setTeaserMessage('Excerpt changed. Cut again to download this selection.');
  }
  const n=Number(input.value)||0;$('#excerpt-start').textContent=preciseSec(n);$('#excerpt-end').textContent=preciseSec(n+15);input.setAttribute('aria-valuetext',preciseSec(n)+' to '+preciseSec(n+15));const duration=t?.buffer?.duration||15;
  const timeline=$('.timeline');
  timeline.style.setProperty('--start',100*n/duration+'%');
  timeline.style.setProperty('--window',1500/duration+'%');
  timeline.style.setProperty('--seek',100*n/(Number(input.max)||1)+'%');
  const bars=$$('#wave-strip i');
  bars.forEach((b,i)=>b.classList.toggle('selected',(i+1)*duration/bars.length>n&&i*duration/bars.length<n+15));
  t.offset=n;
  if(t.image){
    cancelAnimationFrame(t.redraw);
    t.redraw=requestAnimationFrame(()=>{if(t.active&&!t.run){excerptEnvelope(t);drawTeaser(t)}});
  }
}
const unsupported='Preview only. This browser cannot record a supported video with sound. Try desktop Chrome or Edge.';
function mimeChoice(t){
  if(!window.MediaRecorder?.isTypeSupported||!t.canvas.captureStream||!t.ctx.createMediaStreamDestination)return '';
  const formats=['video/mp4;codecs=avc1.42001f,mp4a.40.2','video/webm;codecs=vp9,opus','video/webm;codecs=vp8,opus','video/webm','video/mp4'];
  return formats.find(m=>{try{return MediaRecorder.isTypeSupported(m)}catch{return false}})||'';
}
function timecode(n){
  const cs=Math.round(n*100);
  return `${String(Math.floor(cs/6000)).padStart(2,'0')}:${(cs%6000/100).toFixed(2).padStart(5,'0')}`;
}
function monitorState(label,seconds=7){
  $('#transport').textContent=label;
  $('#clock').textContent=timecode(seconds);
}
function controlsRunning(t,active){
  if(teaser!==t)return;
  $('#preview-btn').disabled=active;
  $('#record-btn').disabled=active||!t.mime;
  $('#excerpt').disabled=active||Number($('#excerpt').max)===0;
  $('#stop-btn').hidden=!active;
  $('#record-progress').hidden=!active;
  $('.teaser-studio').classList.toggle('playing',active);
  $('.needle').style.left='0%';
  $('.teaser-studio').classList.toggle('recording',active&&t.run?.record);
  monitorState(active?(t.run?.record?'Recording':'Playing'):t.downloadURL?'Exported':'Still frame',active||t.downloadURL?0:7);
  $('#elapsed').textContent=active?'0:00.0 / 0:15.0':'';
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
  if(t.active)monitorState('Still frame');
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
    if(restoreFocus)$(success?'#download-btn':run.record?'#record-btn':'#preview-btn').focus({preventScroll:true});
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
      video.ontimeupdate=()=>{if(t.active&&t.downloadURL)monitorState('Exported',video.currentTime)};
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
    excerptEnvelope(t);
    if(record)startRecording(t,run);
    const start=t.ctx.currentTime+.02;
    t.offset=Math.min(Number($('#excerpt').value)||0,t.buffer.duration-15);
    gain.gain.setValueAtTime(0,start);
    gain.gain.linearRampToValueAtTime(1,start+.18);
    gain.gain.setValueAtTime(1,start+14.6);
    gain.gain.linearRampToValueAtTime(0,start+15);
    source.onended=()=>{
      if(t.run!==run)return;
      if(!record)return endRun(t,run,t.mime?'Preview complete. Export when ready.':unsupported);
      if(run.recorder.state!=='recording'||Math.abs(t.ctx.currentTime-start-15)>.45)
        return endRun(t,run,'Recording interrupted. Keep this tab visible and try again.');
      run.finishing=true;
      releaseAudio(t,run);
      monitorState('Checking',15);
      setTeaserMessage('Checking video…');
      run.timer=setTimeout(()=>endRun(t,run,'Recording did not finish. Please retry.'),10000);
      try{run.recorder.stop()}catch{endRun(t,run,'Recording failed to finish. Please retry.')}
    };
    source.start(start,t.offset,15);
    run.timer=setTimeout(()=>endRun(t,run,'Playback interrupted. Please retry.'),18000);
    setTeaserMessage(record?'Recording… keep this tab visible.':'Playing your 15-second excerpt.');
    const needle=$('.needle');
    function tick(){
      if(t.run!==run||!t.running)return;
      const elapsed=Math.max(0,t.ctx.currentTime-start);
      drawTeaser(t,elapsed);
      $('#clock').textContent=timecode(Math.min(elapsed,15));
      needle.style.left=Math.min(100,elapsed/15*100)+'%';
      $('#elapsed').textContent=preciseSec(Math.min(15,elapsed))+' / 0:15.0';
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
  cancelAnimationFrame(t.redraw);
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
  renderRows();break;case'clear':query='';statusFilter='All statuses';typeFilter='All types';period='all';render();$('#query').focus();break;case'jump':openRelease(b.dataset.id,b.dataset.value);break;case'inspect':openRelease(b.dataset.id,'preflight');break;case'open':openRelease(b.dataset.id);break;case'close':closeOverlay();break;case'tab':if(b.dataset.value===tab)break;tab=b.dataset.value;renderDrawer();break;case'edit':if(r)showForm(r);break;case'cancel-form':e.preventDefault();if(r){renderDrawer()}else closeOverlay();break;case'delete':if(r&&confirm(`Delete “${r.title}” and its stored files from this device? This cannot be undone.`)){data=data.filter(x=>x.id!==r.id);if(persist())for(const k of ['cover','media'])if(r[k]?.key)delFile(r[k].key);render();closeOverlay();notify('Release deleted.')}break;case'release':if(r&&state(r)==='Ready'){stopTeaser();r.released=true;persist();render();renderDrawer();notify('Marked as released. No external publication was performed.')}break;case'unrelease':if(r){stopTeaser();r.released=false;persist();render();renderDrawer();notify('Release returned to active tracking.')}break;case'remove-asset':if(r){const k=b.dataset.value;pending.get(r)?.delete(k);const old=r[k];r[k]=null;r.released=false;if(persist()&&old?.key)delFile(old.key);render();renderDrawer();notify('Asset removed.')}break;case'sample-cover':if(r)await uploadFile(r,'cover',null,true);break;case'preview':await playTeaser(false);break;case'record':await playTeaser(true);break;case'stop':if(teaser)finishPlayback(teaser);break;case'download':downloadTeaser();break;case'reset':if(confirm('Reset all local release records and uploaded assets to the sample workspace?')){const old=data;data=seed();period='upcoming';query='';typeFilter='All types';statusFilter='All statuses';view='desk';if(persist())for(const x of old)for(const k of ['cover','media'])if(x[k]?.key)delFile(x[k].key);render();notify('Demo workspace reset.')}break;}});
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
