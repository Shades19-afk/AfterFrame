'use strict';
// AFTERFRAME — local-first release desk. No accounts, APIs or publishing claims.
const $=(q,root=document)=>root.querySelector(q), $$=(q,root=document)=>Array.from(root.querySelectorAll(q));
const app=$('#app'), overlay=$('#overlay'), toastNode=$('#toast');
// Keep release actions available if the optional motion asset fails to load.
const studioMotion=window.afterframeMotion||{
  entrance(){}, artwork(){}, deskArt(){}, detailArt(){}, detail(){}, back(){},
  catalog(change){change()}, theme(button,change){change()}
};
if(!window.afterframeMotion)delete document.documentElement.dataset.opening;
const icon=(name,size=18)=>{const paths={mark:'<path d="M3 16 10 3h4L7 16H3Zm11 5 7-13h-4l-7 13h4Z" fill="currentColor" stroke="none"/>',grid:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',check:'<path d="m5 12 4 4L19 6"/>',checkcircle:'<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',alert:'<path d="M12 3 2.5 20h19L12 3Z"/><path d="M12 9v4m0 3h.01"/>',plus:'<path d="M12 5v14M5 12h14"/>',search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4 4"/>',arrow:'<path d="M5 12h14m-6-6 6 6-6 6"/>',chevron:'<path d="m9 6 6 6-6 6"/>',close:'<path d="m6 6 12 12M18 6 6 18"/>',film:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 4v16m10-16v16M3 9h4m-4 6h4m10-6h4m-4 6h4"/>',music:'<path d="M9 18V5l12-2v13M9 9l12-2"/><ellipse cx="6" cy="18" rx="3" ry="2"/><ellipse cx="18" cy="16" rx="3" ry="2"/>',help:'<circle cx="12" cy="12" r="9"/><path d="M9 9a3 3 0 1 1 4 3c-1 .5-1 1-1 2m0 3h.01"/>',upload:'<path d="M12 16V4m-5 5 5-5 5 5M4 16v4h16v-4"/>',trash:'<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13m-8 4v5m4-5v5"/>',edit:'<path d="m4 16-1 5 5-1L20 8l-4-4L4 16Zm9-9 4 4"/>',play:'<path d="m8 5 12 7-12 7V5Z" fill="currentColor" stroke="none"/>',pause:'<path d="M9 5v14m6-14v14"/>',download:'<path d="M12 4v12m-5-5 5 5 5-5M4 17v3h16v-3"/>',spark:'<path d="m12 2 2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5L12 2Z"/>',image:'<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8" cy="8" r="1.5"/><path d="m3 17 5-5 4 4 3-3 6 6"/>',folder:'<path d="M3 6h7l2 2h9v12H3V6Z"/>',archive:'<rect x="3" y="4" width="18" height="4" rx="1"/><path d="M5 8v12h14V8m-10 4h6"/>',refresh:'<path d="M20 11a8 8 0 1 0-2 6m2-12v6h-6"/>'};return `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">${paths[name]||paths.arrow}</svg>`};
const esc=(s='')=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const day=(offset=0,base)=>{const d=base?new Date(base+'T12:00:00'):new Date();d.setDate(d.getDate()+offset);return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};
const fmt=(d,opts={day:'numeric',month:'short',year:'numeric'})=>d?new Intl.DateTimeFormat('en-GB',opts).format(new Date(d+'T12:00:00')):'Unscheduled';

const preciseSec=n=>{const ticks=Math.round(n*10);return `${Math.floor(ticks/600)}:${(ticks%600/10).toFixed(1).padStart(4,'0')}`};
const AS='assets/';const KEY='afterframe.v1';
const sampleCover={name:'residual-cover.webp',src:AS+'frequency-cover.webp',width:1200,height:1200,mime:'image/webp'};
const sampleAudio={name:'residual-demo.wav',src:AS+'residual-demo.wav',duration:36,mime:'audio/wav'};
const SAMPLE_START='afterframe.sampleStart';
const SAMPLE_VERSION='afterframe.sampleVersion';
const catalogVersion=2;
const sampleOffsets={'AF-001':3,'AF-002':7,'AF-003':12,'AF-004':-5,'AF-005':-16,'AF-R01':-9,'AF-R02':-2};
let sampleStart=day();
const sampleDate=id=>day(sampleOffsets[id],sampleStart);
function studioSingle(id,title,slug,genre,notes,duration,extension,size){
  const image=slug+'.'+extension;
  return {
    id,title,type:'Song',date:sampleDate(id),artist:'AFTERFRAME',released:true,sample:true,
    credits:'Creative direction and production — AFTERFRAME · Instrumental generated with OpenAI Sound',
    notes,info:{format:'Single',genre,language:'Instrumental',producers:'AFTERFRAME'},
    art:AS+image,cover:{name:image,src:AS+image,width:size,height:size,mime:extension==='svg'?'image/svg+xml':'image/webp'},
    media:{name:slug+'.mp3',src:AS+slug+'.mp3',duration,mime:'audio/mpeg'}
  };
}
const studioSingles=()=>[
  studioSingle('AF-R01','Redline','redline','Hard rock',
    'A driving electric guitar instrumental with bass and acoustic drums. Studio Radio single 01.',54,'svg',1200),
  studioSingle('AF-R02','After Hours','after-hours','Neo-jazz / Blues rock',
    'Warm guitar and deep bass give way to a late-night saxophone solo. Studio Radio single 02.',78,'webp',1254)
];
const seed=()=>[
{id:'AF-001',title:'Residual Frequencies',type:'Song',date:sampleDate('AF-001'),artist:'Nacre Studio',credits:'Music & production — Nacre Studio',notes:'An ambient transmission from a place between signal and silence. Original sample composition.',art:AS+'frequency.webp',cover:{name:'residual-banner.webp',src:AS+'frequency.webp',width:1200,height:700,mime:'image/webp'},media:sampleAudio,released:false,sample:true},
{id:'AF-002',title:'Somewhere, Silence.',type:'Film',date:sampleDate('AF-002'),artist:'Nacre Studio',credits:'Direction & production — Nacre Studio',notes:'A quiet science-fiction short. Sample video is a four-second visual study.',art:AS+'silence.webp',cover:{name:'silence.webp',src:AS+'silence.webp',width:1200,height:700,mime:'image/webp'},media:{name:'silence-preview.mp4',src:AS+'silence-preview.mp4',duration:4,width:1280,height:720,mime:'video/mp4'},released:false,sample:true},
{id:'AF-003',title:'The Weight of Light',type:'Film',date:sampleDate('AF-003'),artist:'Nacre Studio',credits:'',notes:'An exploration of gravity and memory. Work in progress.',art:AS+'light.webp',cover:null,media:null,released:false,sample:true},
{id:'AF-004',title:'Signal / 01',type:'Song',date:sampleDate('AF-004'),artist:'Nacre Studio',credits:'Music & production — Nacre Studio',notes:'Archived sample release.',art:AS+'signal.svg',cover:{...sampleCover,name:'signal.svg',src:AS+'signal.svg',mime:'image/svg+xml'},media:sampleAudio,released:true,sample:true},
{id:'AF-005',title:'A Quiet Arrival',type:'Film',date:sampleDate('AF-005'),artist:'Nacre Studio',credits:'Direction & production — Nacre Studio',notes:'Archived sample release.',art:AS+'arrival.svg',cover:{name:'arrival.svg',src:AS+'arrival.svg',width:1200,height:700,mime:'image/svg+xml'},media:{name:'silence-preview.mp4',src:AS+'silence-preview.mp4',duration:4,width:1280,height:720,mime:'video/mp4'},released:true,sample:true},
...studioSingles()
];
function validDate(value){
  if(typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(value)||value.startsWith('0000'))return false;
  const date=new Date(value+'T00:00:00Z');
  return Number.isFinite(date.getTime())&&date.toISOString().slice(0,10)===value;
}
// Only bundled assets have URLs in storage. User files are IndexedDB references.
const bundled=new Set([...seed().flatMap(r=>[r.art,r.cover?.src,r.media?.src]),sampleCover.src].filter(Boolean));
function validCatalog(rows){
  const ids=new Set(),keys=new Set();
  function asset(a,image){
    if(a==null)return true;
    if(!a||typeof a.name!=='string'||typeof a.mime!=='string')return false;
    if(!image&&a.width!=null&&(!Number.isInteger(a.width)||!Number.isInteger(a.height)))return false;
    if(a.key){
      if(typeof a.key!=='string'||keys.has(a.key)||a.src)return false;
      keys.add(a.key);
    }else if(!bundled.has(a.src))return false;
    return image?Number.isInteger(a.width)&&a.width>0&&Number.isInteger(a.height)&&a.height>0:
      Number.isFinite(a.duration)&&a.duration>0;
  }
  return Array.isArray(rows)&&rows.every(r=>{
    if(!r||typeof r.id!=='string'||!r.id.trim()||ids.has(r.id))return false;
    ids.add(r.id);
    return typeof r.title==='string'&&r.title.trim()&&['Song','Film'].includes(r.type)&&
      validDate(r.date)&&typeof r.credits==='string'&&(r.artist==null||typeof r.artist==='string')&&
      (r.released==null||typeof r.released==='boolean')&&
      (!r.art||bundled.has(r.art))&&asset(r.cover,true)&&asset(r.cover?.original,true)&&asset(r.media,false);
  });
}
let data,savedRecords,readError=false,sampleVersion=0,conflict=false;
try{
  const stored=localStorage.getItem(KEY);
  savedRecords=stored;
  sampleVersion=Number(localStorage.getItem(SAMPLE_VERSION));
  data=stored===null?seed():JSON.parse(stored);
  if(!validCatalog(data))throw Error();
  if(stored!==null){
    // Older workspaces already have fixed dates. Infer only the reset anchor,
    // never rewrite existing dates (including manually edited sample dates).
    const savedStart=localStorage.getItem(SAMPLE_START);
    if(validDate(savedStart))sampleStart=savedStart;
    else{
      const votes=new Map();
      for(const r of data){
        if(!isSample(r))continue;
        const start=day(-sampleOffsets[r.id],r.date);
        votes.set(start,(votes.get(start)||0)+1);
      }
      sampleStart=[...votes].sort((a,b)=>b[1]-a[1])[0]?.[0]||sampleStart;
    }
    // Only append the new singles. Missing older records may have been deleted.
    if(sampleVersion<catalogVersion){
      const ids=new Set(data.map(r=>r.id));
      data.push(...studioSingles().filter(r=>!ids.has(r.id)));
    }
  }
  try{localStorage.setItem(SAMPLE_START,sampleStart)}catch{/* persist reports storage failures */}
}catch{
  readError=true;
  data=seed();
}
let view='desk',period='upcoming',statusFilter='All statuses',typeFilter='All types',query='',selected=null,tab='overview',lastFocus=null,teaser=null,toastTimer,storageError=readError;
if(data.some(overdue)||data.every(r=>r.released))period='all';
function overdue(r){return !r.released&&r.date<day()}
function isSample(r){
  return r.sample===true&&Object.hasOwn(sampleOffsets,r.id);
}
const welcomeKey='afterframe.welcomeDismissed';
let welcome=!data.some(r=>!isSample(r));
try{welcome=welcome&&!localStorage.getItem(welcomeKey)}catch{}
function dismissWelcome(){
  welcome=false;
  try{localStorage.setItem(welcomeKey,'1')}catch{}
}
function deskIntro(){
  const sample=byId('AF-001');
  const intro=welcome&&sample&&isSample(sample);
  return `<div class="intro ${intro?'welcome':''}">
    <div>
      <div class="mono muted">${intro?'Welcome to Afterframe':'Your workspace'}</div>
      <h1>Release desk<span>.</span></h1>
      ${intro?`<p>Plan a song or film, check files and make promo images or a 15-second song teaser.</p>`:''}
    </div>
    <div class="actions">
      ${btn(intro?'Add my first release':'New release','new','plus','primary')}
      ${intro?btn('Explore a sample release','explore','arrow','','data-id="AF-001"'):''}
    </div>
    ${intro?`<small>Files stay in this browser. Keep your originals.</small>
      <button class="icon-btn dismiss" data-action="dismiss" aria-label="Dismiss introduction" title="Dismiss introduction">${icon('close')}</button>`:''}
  </div>`;
}
function resetSamples(){
  if(!confirm('Restore the '+seed().length+' sample releases relative to today and their original files? This replaces edits and uploads on sample releases only. Releases you created and their files will be kept.'))return;
  try{
    if(localStorage.getItem(KEY)!==savedRecords){
      notify('Releases changed in another tab. Reload before resetting samples.');
      return;
    }
  }catch{
    notify('Cannot verify saved releases. Samples were left unchanged.');
    return;
  }
  const previous=data,previousStart=sampleStart,kept=data.filter(r=>!isSample(r));
  const ownedIds=new Set(kept.map(r=>r.id));
  const retained=new Set(kept.flatMap(assetKeys));
  sampleStart=day();
  data=[...seed().filter(r=>!ownedIds.has(r.id)),...kept];
  if(!persist()){
    data=previous;
    sampleStart=previousStart;
    notify('Sample reset cancelled. Nothing was removed.');
    return;
  }
  let anchorSaved=true;
  try{localStorage.setItem(SAMPLE_START,sampleStart)}
  catch(error){anchorSaved=false;console.error('Could not save the sample reset date.',error)}
  for(const r of previous.filter(isSample)){
    pending.get(r)?.clear();
    for(const key of assetKeys(r))if(!retained.has(key))delFile(key);
  }
  featuredId=null;
  period='upcoming';query='';typeFilter='All types';statusFilter='All statuses';view='desk';
  calendarDay='';calendarMonth=day().slice(0,7);
  render();$('.brand').focus();notify(anchorSaved?'Sample releases restored. Your own releases are unchanged.':'Sample releases restored, but their reset date could not be saved.');
}
function assetKeys(r){return [r.cover?.key,r.cover?.original?.key,r.media?.key].filter(Boolean)}
const urls=new Map();const memoryFiles=new Map();let dbPromise;
function db(){if(!dbPromise)dbPromise=new Promise((resolve,reject)=>{const r=indexedDB.open('afterframe-files',1);r.onupgradeneeded=()=>r.result.createObjectStore('files');r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);r.onblocked=()=>reject(Error('Storage blocked.'))});return dbPromise}
async function fileOp(mode,fn){const database=await db();return new Promise((resolve,reject)=>{const tx=database.transaction('files',mode);const req=fn(tx.objectStore('files'));tx.oncomplete=()=>resolve(req?.result);tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error)})}
function fileToken(){
  return Array.from(crypto.getRandomValues(new Uint8Array(16)),n=>n.toString(16).padStart(2,'0')).join('');
}
async function putFile(key,file){try{await fileOp('readwrite',s=>s.put(file,key));return true}catch{memoryFiles.set(key,file);return false}}
async function getFile(key){if(memoryFiles.has(key))return memoryFiles.get(key);try{return await fileOp('readonly',s=>s.get(key))}catch{throw Error('Could not read local files. Check browser storage permissions and reload.')}}
async function delFile(key){memoryFiles.delete(key);if(urls.has(key)){URL.revokeObjectURL(urls.get(key));urls.delete(key)}try{await fileOp('readwrite',s=>s.delete(key))}catch{}}
function persist(){
  if(readError)return false;
  try{
    if(localStorage.getItem(KEY)!==savedRecords){
      conflict=storageError=true;
      return false;
    }
    const records=JSON.stringify(data);
    localStorage.setItem(KEY,records);
    savedRecords=records;
    conflict=storageError=false;
    // Commit the marker only after the catalog write succeeds. Retry on a later save.
    if(sampleVersion<catalogVersion){
      try{
        localStorage.setItem(SAMPLE_VERSION,String(catalogVersion));
        sampleVersion=catalogVersion;
      }catch{storageError=true}
    }
    return true;
  }catch{storageError=true;return false}
}
function notify(msg){
  toastNode.dataset.transient=String(msg.startsWith('Checks updated.')||msg==='Release updated.'||msg==='Release created. Start with your cover.');
  if(conflict)msg+=' Another tab changed the desk. Back up unsaved work here, then reload.';
  else if(storageError)msg+=" Changes are session only. Local records could not be read or saved.";
  clearTimeout(toastTimer);
  toastNode.innerHTML=`<div class="toast">${esc(msg)}</div>`;
  toastTimer=setTimeout(()=>toastNode.innerHTML='',storageError?9000:4000);
}
function coverSrc(r){return r.cover?.key&&urls.get(r.cover.key)||r.cover?.src||r.art||''}
// Sample the local cover once per source. Prefer coloured midtones over
// borders, highlights and type. Only the surrounding paper receives the tint.
const coverTones=new Map();
document.addEventListener('load',event=>{
  const img=event.target;
  if(!img.matches?.('.hero-art,.work-print img,.overview-art,.detected img,.approved-art,.sleeve img'))return;
  const surface=img.closest('.hero,.work,.drawer,#listening');
  if(!surface)return;
  const src=img.currentSrc;
  let tone=coverTones.get(src);
  if(!tone){
    const tile=document.createElement('canvas');
    tile.width=tile.height=16;
    try{
      const ctx=tile.getContext('2d',{willReadFrequently:true});
      ctx.drawImage(img,0,0,16,16);
      const pixels=ctx.getImageData(0,0,16,16).data;
      const sum=[0,0,0];
      let weight=0;
      for(let i=0;i<pixels.length;i+=4){
        const r=pixels[i],g=pixels[i+1],b=pixels[i+2];
        const chroma=Math.max(r,g,b)-Math.min(r,g,b);
        const w=(chroma+8)**2*pixels[i+3];
        sum[0]+=r*w;sum[1]+=g*w;sum[2]+=b*w;weight+=w;
      }
      if(!weight)return;
      tone='rgb('+sum.map(n=>Math.round(n/weight)).join(' ')+')';
      if(coverTones.size>=64)coverTones.delete(coverTones.keys().next().value);
      coverTones.set(src,tone);
    }catch{return}
  }
  surface.style.setProperty('--art-tone',tone);
},true);
function checks(r){const c=r.cover,m=r.media, song=r.type==='Song';return [
{title:'Cover artwork',ok:!!c&&(song?c.width===c.height&&c.width>=1000:c.width/c.height>=1.6&&c.width>=1000&&c.height>=560),detail:c?`${c.width} × ${c.height} px · ${song?'square, at least 1,000 px':'landscape, at least 1,000 × 560 px and 1.6∶1'}`:`Upload ${song?'square cover art (1,000 px minimum)':'landscape artwork (1,000 × 560 px minimum, ratio ≥ 1.6)'}.`},
{title:song?'Finished song':'Finished film',ok:!!m&&Number.isFinite(m.duration)&&(song?m.mime?.startsWith('audio/')&&m.duration>=15&&m.duration<=1200:m.mime?.startsWith('video/')&&m.duration>0&&m.width>=640),detail:m?`${preciseSec(Math.floor((m.duration||0)*10)/10)} duration${m.width?` · ${m.width} × ${m.height} px`:''} · ${song?'minimum 15 seconds':'minimum 640 px width'}`:`Upload a readable ${song?'audio':'video'} file.`},
{title:'Credits',ok:!!r.credits?.trim(),detail:r.credits?.trim()?'Credits added.':'Add a name and role, even if you worked alone.'}
]}
function state(r){if(r.released)return 'Released';const c=checks(r);if(c.every(x=>x.ok))return 'Ready';return !r.cover&&!r.media&&!r.credits?.trim()?'Draft':'Needs checks'}
function deadlineNotice(){
  const late=data.filter(overdue).sort(byDate);
  if(!late.length)return '';
  const r=late[0];
  return `<div class="deadline">
    <span><strong>${late.length} overdue</strong> · ${isSample(r)?'Sample · ':''}${esc(r.title)}${late.length>1?' and '+(late.length-1)+' more':''} · Still unpublished</span>
    ${btn('Review overdue','overdue','arrow')}
  </div>`;
}
function nextAction(r){
  const i=checks(r).findIndex(c=>!c.ok);
  if(i===0)return r.cover?'Fix cover':'Add cover';
  if(i===1)return r.type==='Song'?'Choose audio':'Choose video';
  if(i===2)return 'Add credits';
  if(overdue(r))return 'Review date';
  return 'Create promo';
}
function past(r){return r.released||r.date<day()}
function tag(r){
  const s=state(r);
  const tone={'Needs checks':'bad',Ready:'good',Draft:'wait',Released:'neutral'}[s];
  return `<span class="tag ${tone}">${s==='Released'?'Published':s}</span>`;
}
function timeToRelease(r){
  const days=(Date.parse(r.date)-Date.parse(day()))/86400000;
  if(r.released)return 'Published';
  if(days<0)return 'Overdue';
  return days===0?'Today':days===1?'Tomorrow':`In ${days} days`;
}
function instruction(r,index){
  if(index===0)return r.type==='Song'?'Use square artwork at least 1,000 px wide.':'Use landscape artwork at least 1,000 × 560 px with a ratio of 1.6 or wider.';
  if(index===1)return r.type==='Song'?'Upload at least 15 seconds of audio.':'Upload a readable video at least 640 px wide.';
  return 'Add a name and role.';
}

const byId=id=>data.find(x=>x.id===id);
function setPeriod(value){
  period=value;
  featuredId=null;
  if(statusFilter==='Overdue'&&period==='upcoming'){
    statusFilter='All statuses';
    $('#status-filter').value=statusFilter;
  }
  for(const item of $$('.seg button')){
    const active=item.dataset.value===period;
    item.classList.toggle('active',active);
    item.setAttribute('aria-pressed',String(active));
  }
}
function filtered(scope=period){
  const term=query.trim().toLowerCase();
  return data.filter(r=>
    (scope==='all'||(scope==='past'?past(r):!past(r)))&&
    (statusFilter==='All statuses'||(statusFilter==='Overdue'?overdue(r):state(r)===statusFilter))&&
    (typeFilter==='All types'||r.type===typeFilter)&&
    `${r.title} ${r.artist} ${r.id}`.toLowerCase().includes(term)
  ).sort(catalogOrder);
}
function btn(label,action,i,cls='',extra=''){return `<button class="btn ${cls}" data-action="${action}" ${extra}>${i?icon(i,15):''}${label}</button>`}
function byDate(a,b){return a.date.localeCompare(b.date)}
// ISO dates put missed deadlines before today and future dates. Keep ties stable.
function catalogOrder(a,b){
  return Number(!!a.released)-Number(!!b.released)||(a.released?byDate(b,a):byDate(a,b));
}
function spotlight(r){
  const results=checks(r),n=results.filter(c=>c.ok).length;
  const issue=results.findIndex(c=>!c.ok),src=coverSrc(r);
  const days=Math.round((Date.parse(r.date)-Date.parse(day()))/86400000);
  const problem=issue===0&&r.cover?`${r.type==='Song'?'Square':'Landscape'} artwork required. Detected ${r.cover.width} × ${r.cover.height} px.`:
    issue>=0?instruction(r,issue):'Cover, finished file and credits checked.';
  const label=issue<0&&r.released?'Create promo':nextAction(r);
  return `<article class="hero" data-id="${esc(r.id)}">
    <div class="hero-visual">${src?`<img class="hero-art" data-art="${esc(r.id)}" alt="" src="${esc(src)}">`:`<div class="hero-art placeholder">${icon(r.type==='Song'?'music':'film',36)}</div>`}
    </div><div class="hero-copy">
      <div class="mono kicker">${isSample(r)?'Sample':'Your release'} / ${esc(r.id)}</div>
      <h2>${esc(r.title)}</h2>
      ${tag(r)}
      <p>${problem}</p>
      ${btn(label,'inspect','arrow','inverse',`data-id="${esc(r.id)}"`)}
    </div>
    <div class="countdown">
      <span class="mono">${r.released?'Published':days<0?'Days overdue':days===1?'Day to release':'Days to release'}</span>
      ${r.released?'':`<strong>${String(Math.abs(days)).padStart(2,'0')}</strong>`}
      <time class="mono" datetime="${r.date}">${fmt(r.date)}</time>
      <span class="mono">0${n} / 03 checks</span>
    </div>
  </article>`;
}
const palette = $('#palette');
const studioRoot = document.documentElement;
function themeButton(){
  const name = atmospheres[studioRoot.dataset.atmosphere][0];
  return `<button class="theme-btn" title="Studio atmosphere · ${name}" data-action="theme"
    aria-haspopup="dialog" aria-controls="palette" aria-expanded="false"
    aria-label="Studio atmosphere · ${name}"><span class="swatch" aria-hidden="true"></span></button>`;
}
palette.innerHTML = Object.entries(atmospheres).map(([id,[name]]) =>
  `<button data-palette="${id}"><span class="swatch" aria-hidden="true"></span>${name}${icon('check',18)}</button>`
).join('');
let paletteControl, paletteRevision = 0;
function closePalette() {
  if (!palette.open) return;
  palette.close();
  paletteControl.setAttribute('aria-expanded','false');
  paletteControl.focus({preventScroll:true});
}
function openPalette(control) {
  paletteControl = control;
  const box = control.getBoundingClientRect();
  control.setAttribute('aria-expanded','true');
  const options = $$('button',palette);
  const chosen = options.find(b=>b.dataset.palette===studioRoot.dataset.atmosphere);
  for (const b of options) b.setAttribute('aria-pressed',String(b===chosen));
  palette.style.right = Math.max(10,innerWidth-box.right)+'px';
  palette.style.top = Math.max(8,Math.min(innerHeight-324,box.bottom+9))+'px';
  palette.showModal();
  chosen.focus({preventScroll:true});
  palette.scrollTop = Math.max(0,chosen.offsetTop-palette.clientHeight/2);
}
palette.addEventListener('cancel',e=>{e.preventDefault();closePalette()});
palette.addEventListener('keydown',e=>{
  const keys = ['ArrowUp','ArrowDown','Home','End'];
  if (!keys.includes(e.key)) return;
  e.preventDefault();
  const items = $$('button',palette), i = items.indexOf(document.activeElement);
  const next = e.key==='Home'?0:e.key==='End'?items.length-1:i+(e.key==='ArrowDown'?1:-1);
  items[(next+items.length)%items.length].focus();
});
palette.addEventListener('click',e=>{
  const button = e.target.closest('[data-palette]');
  if (!button) return closePalette();
  const id = button.dataset.palette;
  const rect = $('.swatch',button).getBoundingClientRect();
  closePalette();
  const revision = ++paletteRevision;
  if (id===studioRoot.dataset.atmosphere) return;
  studioMotion.theme(rect,()=>{
    if (revision!==paletteRevision) return;
    setAtmosphere(id);
    const label = 'Studio atmosphere · '+atmospheres[id][0];
    for(const b of $$('.theme-btn')){
      b.title = label;
      b.setAttribute('aria-label',label);
    }
    $('#atmosphere-status').textContent = label;
    radio.recolor?.();
    try{localStorage.setItem('afterframe.atmosphere',id)}
    catch{notify('Atmosphere changed for this session only.')}
  },id);
});
window.addEventListener('resize',closePalette);
function wordmark(action){
  return `<button class="brand" data-action="${action}" aria-label="Afterframe release desk"><img src="assets/favicon.svg" alt="">AFTERFRAME<span>.</span></button>`;
}
function deskNav(){
  return `<nav class="top-actions" aria-label="Workspace">
    <button data-action="desk" ${view==='desk'?'aria-current="page"':''}>Release desk</button>
    <button data-action="jump" data-value="preflight">Checklist</button>
    <button data-action="jump" data-value="teaser">Promote</button>
    ${themeButton()}
    <button class="help" data-action="guide" aria-label="How it works" title="How it works">${icon('help',18)}</button>
  </nav>`;
}

// Keep the desk shortcuts aligned with the release the artist is working on.
function syncDeskShortcuts(target){
  for(const button of $$('.top-actions [data-action=jump]')){
    button.disabled=!target;
    button.dataset.id=target?.id||'';
    button.title=target?button.textContent+' · '+target.title:'Choose or create a release first';
    button.setAttribute('aria-label',button.title);
  }
}
let featuredId;
let catalogView='gallery',calendarMonth=day().slice(0,7),calendarDay='';
function viewOptions(){
  return `<div class="view-switch" role="group" aria-label="Catalog view">
    ${[['gallery','Gallery','M3 4h10v16H3zM17 4h4v7h-4zM17 15h4v5h-4z'],['list','List','M4 6h2m4 0h10M4 12h2m4 0h10M4 18h2m4 0h10'],['calendar','Calendar','M4 5h16v16H4zM4 10h16M8 3v4m8-4v4M8 14h2m4 0h2M8 17h2']].map(([key,label,path])=>
      `<button data-action="layout" data-value="${key}" aria-label="${label}" aria-pressed="${catalogView===key}">
        <svg width="16" height="16" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${path}"/></svg><span>${label}</span></button>`).join('')}
  </div>`;
}
function focusMonth(date){
  calendarMonth=date.slice(0,7);
  calendarDay='';
}
function stepMonth(delta){
  const d=new Date(calendarMonth+'-01T12:00:00');
  d.setMonth(d.getMonth()+delta);
  if(d.getFullYear()<1||d.getFullYear()>9999)return;
  calendarMonth=`${String(d.getFullYear()).padStart(4,'0')}-${String(d.getMonth()+1).padStart(2,'0')}`;
  calendarDay='';
}
function calendarEntry(r){
  const src=coverSrc(r);
  const status=state(r),late=!r.released&&r.date<day();
  return `<button class="calendar-entry" data-action="open" data-id="${esc(r.id)}" title="${esc(r.title)} · ${status}">
    ${src?`<img alt="" data-art="${esc(r.id)}" src="${esc(src)}">`:icon(r.type==='Song'?'music':'film',16)}
    <span><b>${isSample(r)?'Sample · ':''}${esc(r.title)}</b>${tag(r)}${late?'<small class="late">Overdue</small>':''}<span class="sr-only"> ${fmt(r.date)}, ${esc(r.type)}</span></span>
  </button>`;
}
function renderCalendar(root,rows){
  const first=calendarMonth+'-01',date=new Date(first+'T12:00:00'),today=day();
  const monthLabel=fmt(first,{month:'long',year:'numeric'});
  const offset=(date.getDay()+6)%7;
  date.setMonth(date.getMonth()+1,0);
  const days=date.getDate(),weekCount=Math.ceil((offset+days)/7);
  const monthRows=rows.filter(r=>r.date.startsWith(calendarMonth)).sort(byDate);
  const groups=new Map();
  for(const r of monthRows){
    if(!groups.has(r.date))groups.set(r.date,[]);
    groups.get(r.date).push(r);
  }
  if(!groups.has(calendarDay))calendarDay='';
  const cells=Array.from({length:weekCount*7},(_,index)=>{
    const n=index-offset+1;
    if(n<1||n>days)return '<td class="outside"></td>';
    const value=calendarMonth+'-'+String(n).padStart(2,'0'),items=groups.get(value)||[];
    const current=value===today?'aria-current="date"':'';
    const number=`<time datetime="${value}" ${current}>${n}</time>`;
    const title=fmt(value,{weekday:'long',day:'numeric',month:'long',year:'numeric'});
    const label=`${title}, ${items.length} ${items.length===1?'release':'releases'}`;
    return `<td class="${value===today?'is-today':''} ${calendarDay===value?'is-picked':''}">
      <div class="cell-body">${number}${items.map(calendarEntry).join('')}</div>
      ${items.length?`<button class="date-pick" data-action="pick-day" data-value="${value}" aria-label="${label}" aria-controls="agenda" aria-pressed="${calendarDay===value}">
        ${number}<span class="date-dots">${items.slice(0,3).map(r=>`<i class="${state(r)==='Ready'?'good':state(r)==='Needs checks'?'bad':state(r)==='Draft'?'wait':'neutral'}"></i>`).join('')}${items.length>3?'+':''}</span>
      </button>`:''}</td>`;
  });
  const agenda=calendarDay?groups.get(calendarDay):monthRows;
  const total=`${monthRows.length} ${monthRows.length===1?'release':'releases'}`;
  $('#result-count').textContent=`${monthLabel} · ${total}`;
  root.innerHTML=`<div class="month-bar">
      <h2 aria-live="polite">${monthLabel}</h2><div>
      ${btn('Today','today','','today-btn')}
      <button class="icon-btn previous" data-action="month" data-value="-1" aria-label="Previous month" ${calendarMonth==='0001-01'?'disabled':''}>${icon('chevron')}</button>
      <button class="icon-btn" data-action="month" data-value="1" aria-label="Next month" ${calendarMonth==='9999-12'?'disabled':''}>${icon('chevron')}</button></div>
    </div>
    <table class="month-grid" aria-label="${monthLabel} releases">
      <thead><tr>${['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'].map(w=>`<th scope="col" class="mono" aria-label="${w}">${w.slice(0,3)}</th>`).join('')}</tr></thead>
      <tbody>${Array.from({length:weekCount},(_,i)=>`<tr>${cells.slice(i*7,i*7+7).join('')}</tr>`).join('')}</tbody>
    </table>
    ${!monthRows.length?`<div class="month-empty">No matching releases in ${monthLabel}. ${rows.length?'Try another month.':btn('Clear filters','clear','refresh')}</div>`:''}
    <section id="agenda" aria-label="Release agenda"><div class="agenda-title">
      <h3 aria-live="polite">${calendarDay?fmt(calendarDay):total+' this month'}</h3>
      ${calendarDay?btn('All dates','all-days'):''}</div>
      ${agenda.map(releaseRow).join('')}
    </section>`;
}
function calendarAction(action,button){
  const value=button.dataset.value;
  if(action==='layout'){
    catalogView=value;
    for(const item of $$('.view-switch button'))item.setAttribute('aria-pressed',String(item===button));
    if(value==='calendar'){
      const rows=filtered();
      if(rows.length&&!rows.some(r=>r.date.startsWith(calendarMonth)))focusMonth(rows[0].date);
    }
  }else if(action==='month')stepMonth(Number(value));
  else if(action==='today')focusMonth(day());
  else calendarDay=action==='pick-day'&&calendarDay!==value?value:'';
  renderRows();
  if(action==='layout')return;
  const target=action==='all-days'?$('.today-btn'):$$('#release-rows [data-action]').find(el=>el.dataset.action===action&&el.dataset.value===value);
  (target&&!target.disabled?target:$('.today-btn'))?.focus({preventScroll:true});
}
function render(){
  radio.sync();
  if(statusFilter==='Overdue'&&(!data.some(overdue)||period==='upcoming'))statusFilter='All statuses';
  const periods=[['upcoming','Upcoming'],['past','Past'],['all','All releases']];
  const menu=(id,options,chosen)=>`<select class="field" id="${id}-filter" aria-label="Filter by ${id}">${options.map(s=>`<option value="${s}" ${s===chosen?'selected':''}>${s==='Released'?'Published':s}</option>`).join('')}</select>`;
  app.innerHTML=`<header class="topbar"><div class="wrap">
    ${wordmark('desk')}${deskNav()}${radio.mini()}
  </div></header>
  <main class="wrap content">${view==='desk'?`
    ${deskIntro()}
    ${deadlineNotice()}
    <section id="release-section" aria-label="Release catalog">
      <div class="filters">
        <div class="seg" role="group" aria-label="Release period">${periods.map(([v,label])=>`<button data-action="period" data-value="${v}" aria-pressed="${period===v}" class="${period===v?'active':''}">${label} <span></span></button>`).join('')}</div>
        ${viewOptions()}
        <div class="filter-right">
          <label class="search">${icon('search',17)}<input id="query" aria-label="Search releases" placeholder="Search releases" value="${esc(query)}"><kbd>${navigator.platform.includes('Mac')?'⌘':'Ctrl'} K</kbd></label>
          ${menu('type',['All types','Song','Film'],typeFilter)}
          ${menu('status',['All statuses','Draft','Needs checks','Ready','Released',...(data.some(overdue)?['Overdue']:[])],statusFilter)}
        </div>
      </div>
      <div class="release-table">
        <div class="table-head mono"><span>Release</span><span>Type</span><span>Release date</span><span>Checklist</span><span>Status</span><span></span></div>
        <div id="release-rows"></div>
      </div>
      <footer class="foot mono"><span id="result-count" aria-live="polite"></span><span>${storageError?'Session only':'Saved on this device'}</span></footer>
    </section>`:guideHTML()}</main>`;
  if(view==='desk')renderRows();
  else{
    syncDeskShortcuts(byId(featuredId)||[...data].sort(catalogOrder)[0]);
    radio.refresh();
  }
}
function renderRows(){
  const root=$('#release-rows');
  if(!root)return;
  const matches=filtered('all');
  const upcoming=matches.filter(r=>!past(r));
  const counts={upcoming:upcoming.length,past:matches.length-upcoming.length,all:matches.length};
  for(const button of $$('.seg [data-action=period]')){
    $('span',button).textContent=String(counts[button.dataset.value]).padStart(2,'0');
  }
  const rows=period==='all'?matches:period==='upcoming'?upcoming:
    matches.filter(past);
  const calendar=catalogView==='calendar';
  const gallery=catalogView==='gallery';
  $('.content').classList.toggle('calendar-view',calendar);
  $('.content').classList.toggle('gallery-view',gallery);
  $('.table-head').hidden=calendar||gallery;
  if(calendar)renderCalendar(root,rows);
  else{
    $('#result-count').textContent=`${rows.length} ${rows.length===1?'release':'releases'}`;
    if(gallery)renderGallery(root,rows);
    else root.innerHTML=rows.map(releaseRow).join('')||emptyCatalog();
  }
  const visible=calendar?rows.filter(r=>calendarDay?r.date===calendarDay:r.date.startsWith(calendarMonth)):rows;
  const target=visible.find(r=>r.id===featuredId)||visible[0];
  const hero=$('.content>.hero');
  if(catalogView!=='list'||!target)hero?.remove();
  else if(hero?.dataset.id!==target.id){
    hero?.remove();
    $('#release-section').insertAdjacentHTML('beforebegin',spotlight(target));
  }
  syncDeskShortcuts(target);
  radio.refresh();
}
function titleWords(text){
  return text.trim().split(/\s+/).map(word=>`<span class="title-word">${esc(word)}</span>`).join(' ');
}
// The feature and strip share one ordered, filtered set. Only replace the
// feature while browsing so the strip keeps its focus and scroll position.
let galleryRows=[];
const positionNumber=n=>String(n).padStart(2,'0');
function renderGallery(root,rows){
  galleryRows=rows;
  const index=Math.max(0,rows.findIndex(r=>r.id===featuredId));
  featuredId=rows[index]?.id;
  if(!rows.length){
    root.innerHTML=emptyCatalog();
    return;
  }
  root.innerHTML=`<section class="gallery-stage" aria-label="Featured release">
    ${leadWork(rows[index],index,rows.length)}
    <div class="release-strip" role="group" aria-label="Choose a featured release" aria-describedby="strip-help">
      ${rows.map((r,i)=>releaseThumb(r,i,index)).join('')}
    </div>
    <span id="strip-help" class="sr-only">Use left and right arrows to select a release. Tab to open its details.</span>
    <span class="sr-only" role="status" id="gallery-status"></span>
  </section>`;
  revealThumb($('.release-thumb[aria-current=true]',root),false);
}
function releaseThumb(r,i,index){
  const src=coverSrc(r),id=esc(r.id),title=esc(r.title);
  const active=i===index;
  return `<div class="release-tile">
    <button class="release-thumb" data-action="feature" data-id="${id}" aria-current="${active}"
      tabindex="${active?0:-1}" aria-controls="featured-release" title="Feature ${title}">
      <span class="sr-only">Feature ${i+1} of ${galleryRows.length}</span>
      ${src?`<img alt="" src="${esc(src)}" loading="${active||i<4?'eager':'lazy'}">`:
        `<span class="thumb-fallback">${icon(r.type==='Song'?'music':'film',26)}</span>`}
      <span class="thumb-copy">
        <b>${title}</b><small>${esc(r.artist||'Independent')}</small>
        <span class="thumb-meta"><time datetime="${r.date}">${fmt(r.date)}</time>${tag(r)}</span>
      </span>
    </button>
    <button class="thumb-open" data-action="open" data-id="${id}" tabindex="${active?0:-1}"
      title="Open release details · ${title}" aria-label="Open release details for ${title}">${icon('arrow',18)}</button>
  </div>`;
}
function revealThumb(button,smooth){
  const strip=button.closest('.release-strip');
  const rect=button.getBoundingClientRect(),area=strip.getBoundingClientRect();
  const delta=rect.left-area.left-(area.width-rect.width)/2;
  const behavior=smooth&&!matchMedia('(prefers-reduced-motion: reduce)').matches?'smooth':'instant';
  strip.scrollTo({left:strip.scrollLeft+delta,behavior});
}
window.addEventListener('resize',()=>{
  const active=$('.release-thumb[aria-current=true]');
  if(active)revealThumb(active,false);
});
function featureRelease(index,control,opening=false){
  const stage=$('.gallery-stage');
  const r=galleryRows[index];
  if(!stage||!r)return;
  const strip=$('.release-strip',stage);
  const tile=strip.children[index],thumb=$('.release-thumb',tile);
  const last=$('.release-thumb[aria-current=true]',strip);
  if(last!==thumb){
    const bounds=thumb.getBoundingClientRect(),area=strip.getBoundingClientRect();
    const visible=bounds.left>=area.left-1&&bounds.right<=area.right+1;
    const from=visible?studioMotion.artwork($('img',thumb)):null;
    featuredId=r.id;
    for(const item of [last,thumb]){
      const active=item===thumb;
      item.setAttribute('aria-current',String(active));
      item.tabIndex=$('.thumb-open',item.parentElement).tabIndex=active?0:-1;
    }
    $('.edition',stage).outerHTML=leadWork(r,index,galleryRows.length);
    $('#gallery-status').textContent=`${index+1} of ${galleryRows.length} · ${r.title} · ${timeToRelease(r)}`;
    radio.refresh();
    syncDeskShortcuts(r);
    if(!opening)studioMotion.feature?.(from);
  }
  revealThumb(thumb,true);
  if(control){
    let target=$('.work-open',stage);
    if(control.matches('.thumb-open'))target=$('.thumb-open',tile);
    else if(control.matches('.release-thumb'))target=thumb;
    else if(control.matches('[data-action=browse]'))target=$('.edition [data-value="'+control.dataset.value+'"]',stage);
    target.focus({preventScroll:true});
  }
}
function browseRelease(step,control){
  const count=galleryRows.length;
  if(count<2)return;
  const index=galleryRows.findIndex(r=>r.id===featuredId);
  featureRelease((index+step+count)%count,control);
}
function leadWork(r,index,total){
  const results=checks(r);
  const ready=results.every(c=>c.ok);
  const action=!ready?'Complete checklist':overdue(r)?'Review date':'Create promo';
  const src=coverSrc(r),id=esc(r.id);
  const next=!index&&period==='upcoming'&&!query&&typeFilter==='All types'&&statusFilter==='All statuses';
  return `<article class="work edition" id="featured-release">
    <button class="work-open" data-action="open" data-id="${id}" title="Open release details · ${esc(r.title)}">
      <span class="sr-only">Open release details for</span>
      <span class="work-print">
        ${src?`<img data-art="${id}" src="${esc(src)}" alt="" fetchpriority="high">`:
          `<span class="work-type">${esc(r.title.slice(0,2))}</span>`}
        ${studioMotion.orbits?.()||''}
      </span>
      <span class="edition-copy">
        <span class="edition-index mono">${isSample(r)?'Sample':next?'Next release':r.type} &nbsp;/&nbsp; ${id}</span>
        <span class="work-name" data-length="${r.title.length>40?'long':r.title.length>24?'medium':'short'}">${titleWords(r.title)}</span>
        <span class="edition-credit">${esc(r.artist||'Independent')} <span>/</span> ${r.type}</span>
        <span class="edition-info">${tag(r)}<span class="mono">${results.filter(c=>c.ok).length}/3 checks</span></span>
      </span>
      <span class="edition-date mono"><time datetime="${r.date}">${fmt(r.date)}</time> · ${timeToRelease(r)}</span>
      <span class="edition-arrow">Details ${icon('arrow',20)}</span>
    </button>
    <div class="edition-browse" role="group" aria-label="Browse releases">
      ${total>1?`<button data-action="browse" data-value="-1" aria-label="Previous release" title="Previous release">${icon('chevron')}</button>`:''}
      <span class="mono">${positionNumber(index+1)} / ${positionNumber(total)}</span>
      ${total>1?`<button data-action="browse" data-value="1" aria-label="Next release" title="Next release">${icon('chevron')}</button>`:''}
    </div>
    <div class="edition-tools">
      ${r.type==='Song'&&r.media?radio.trackButton(r):''}
      ${btn(action,'inspect','arrow','inverse',`data-id="${id}"`)}
    </div>
  </article>`;
}
function releaseRow(r){
    const results=checks(r),n=results.filter(c=>c.ok).length,src=coverSrc(r);
    const when=timeToRelease(r);
    return `<button class="release-row" data-action="open" data-id="${esc(r.id)}">
      <span class="release-name">
        ${src?`<img class="thumb" data-art="${esc(r.id)}" src="${esc(src)}" alt="" loading="lazy">`:`<span class="thumb placeholder">${icon(r.type==='Song'?'music':'film',24)}</span>`}
        <span><b>${esc(r.title)}</b><small>${isSample(r)?'Sample · ':''}${esc(r.artist||'Independent')}</small></span>
      </span>
      <span class="type-cell">${icon(r.type==='Song'?'music':'film',16)} ${esc(r.type)}</span>
      <span class="date-cell">${fmt(r.date)}${!r.released?`<small class="${when==='Overdue'?'late':''}">${when}</small>`:''}</span>
      <span class="readiness-cell ${n===3?'complete':''}" aria-label="${n} of 3 checks passed"><span class="segments">${results.map(c=>`<i class="${c.ok?'done':''}" title="${esc(c.title)} · ${c.ok?'Passed':'Needs attention'}"></i>`).join('')}</span>${n}/3</span>
      ${tag(r)}${icon('chevron',18)}</button>`
}
function emptyCatalog(){return `<div class="empty"><h3>${!data.length?'No releases yet':'No matching releases'}</h3><p>${!data.length?'Create a release to start checking your assets.':'Try another search or view the entire catalog.'}</p>${data.length?btn('Clear filters','clear','refresh'):btn('New release','new','plus','primary')}</div>`;
}
function guideHTML(){
  return `<div class="intro"><div><div class="mono muted">How it works</div><h1>From plan to promo.</h1></div>
    <div class="actions">${btn('New release','new','plus','primary')}</div></div>
    <div class="guide">
      <div class="panel"><h3>01 / Plan your release</h3><p>Start with a title and a date. You can change either later. Past includes published releases and overdue plans. Marking a release as published only updates this desk. You distribute it yourself.</p></div>
      <div class="panel"><h3>02 / Get release-ready</h3><p>Open the release checklist. Add a square cover and at least 15 seconds of audio for a song, or wide artwork and a video for a film. Credit everyone involved, including yourself. Ready means the three local checks passed. Platforms have their own rules and you’re responsible for permissions.</p></div>
      <div class="panel"><h3>03 / Promote your release</h3><p>For a ready song, choose 15 seconds in Teaser Studio, preview the vertical video and export it. Keep this tab visible until the download button appears. For a song or film, choose a square announcement or vertical story to download a still image.</p></div>
      <div class="panel"><h3>Privacy and samples</h3><p>Your details and files stay in this browser on this device. Clearing site data or using private browsing can erase them. Keep your originals. The fictional Nacre Studio and AFTERFRAME releases are for practice. Try the sample cover on Residual Frequencies.</p>
        <p>Back up one release from Plan → Release details &amp; backup. Keep your backup private. Restoring adds a personal copy, including any attached files.</p>
        <label class="btn upload-label restore-project">${icon('upload',16)} Restore a backup
          <input type="file" id="restore-backup" accept=".afterframe" aria-label="Restore a backup"></label>
        <div id="restore-status" role="status"></div>
        <button class="btn danger" style="margin-top:13px" data-action="reset">Reset sample releases</button></div>
    </div>`;
}
function openRelease(id,which='overview',celebrate=false){
  if(!byId(id))return;
  selected=id;tab=which;
  if(!overlay.firstElementChild)lastFocus=document.activeElement;
  renderDrawer(celebrate);
  document.body.style.overflow='hidden';
  app.inert=true;
}
function releaseAction(r){
  if(r.released)return btn('Undo published','unrelease','refresh');
  if(state(r)==='Ready')return btn('Mark published','release','check','primary','aria-describedby="local-only"');
  return btn(nextAction(r),'next-check','arrow','primary');
}
// All routes that replace the workspace share the same exit checks.
let savingFile=false;
function syncSwitchLock(){
  releaseSwitcher.lock(savingFile||!!teaser?.run?.record||!!pending.get(byId(selected))?.size);
}
async function exportFile(work){
  if(savingFile||teaser?.run)return;
  savingFile=true;
  syncSwitchLock();
  try{await work()}
  finally{savingFile=false;syncSwitchLock()}
}
function canLeaveWorkspace(){
  if(savingFile||teaser?.run?.record){
    notify(savingFile?'Wait for the download to finish preparing.':'Stop the export before leaving this release.');
    return false;
  }
  if(pending.get(byId(selected))?.size){
    notify('Wait for the file check to finish before leaving.');
    return false;
  }
  const form=$('.task-edit');
  if(form&&(form.dataset.fixed!==undefined||$$('input',form).some(el=>el.value!==el.defaultValue)))
    return confirm('Discard your unsaved roadmap edits?');
  if(teaser?.downloadURL&&!teaser.downloaded)
    return confirm('Leave without downloading this teaser? You will need to export it again.');
  return true;
}
function renderDrawer(celebrate=false,switching=null){
  // A live message occupies its own row above the actions instead of covering them.
  document.body.append(toastNode);
  const from=!switching&&studioMotion.artwork($('.drawer')?studioMotion.detailArt(celebrate):studioMotion.deskArt(selected,lastFocus));
  $('.file-preview')?.pause();
  stopTeaser();
  if(!storageError&&(switching||toastNode.dataset.transient==='true'))toastNode.replaceChildren();
  const restore=document.activeElement?.dataset.upload;
  const scroll=$('.drawer-scroll')?.scrollTop||0;
  const previousTab=$('[role=tab][aria-selected=true]')?.dataset.value;
  const r=byId(selected);
  if(!r)return;
  const n=checks(r).filter(c=>c.ok).length;
  const studio=tab==='teaser'&&n===3;
  const links=[['overview','Plan'],['preflight','Checklist'],['teaser','Promote']];
  const src=coverSrc(r);
  overlay.innerHTML=`<aside class="drawer ${studio?'studio':''} ${celebrate?'celebrate':''}" role="dialog" aria-modal="true" aria-label="${esc(r.title)} release details">
    <div class="drawer-top"><div class="wrap">
      ${wordmark('close')}
      <div class="tabs" role="tablist" aria-label="Release sections">
        ${links.map(([v,l])=>`<button role="tab" id="stage-${v}" aria-label="${v==='overview'?'Plan your release':v==='preflight'?'Release checklist · Get release-ready':'Promote your release'}" aria-controls="detail-body" tabindex="${tab===v?0:-1}" aria-selected="${tab===v}" data-action="tab" data-value="${v}">${l}</button>`).join('')}
      </div>
      ${studio?'':themeButton()}
      ${radio.mini()}
    </div></div>
    <div class="drawer-scroll"><div class="wrap">
      ${releaseSwitcher.html(r)}
      <div id="detail-body" role="tabpanel" aria-labelledby="stage-${tab}">
        ${tab==='overview'?`<div class="overview-layout">${src?`<img class="overview-art" src="${esc(src)}" alt="">`:''}<section>${overviewHTML(r)}</section></div>`:tab==='preflight'?preflightHTML(r):teaserHTML(r)}
      </div>
    </div></div>
    <div class="drawer-bottom"><div class="wrap">
      ${studio?btn('Release desk','close','arrow','back'):btn('Delete','delete','trash','danger')}
      <div>${btn(overdue(r)?'Edit date':'Edit details','edit','edit')}${releaseAction(r)}</div>
    </div>${r.released||n===3?'<p id="local-only">Tracking only · Nothing is posted or distributed.</p>':''}</div>
  </aside>`;
  $('.drawer-bottom').before(toastNode);
  releaseSwitcher.mount();
  if(tab==='overview')releasePlan.mount(r);
  radio.refresh();
  const activeTab=$('[role=tab][aria-selected=true]');
  if(!switching&&previousTab===tab&&!celebrate)$('.drawer-scroll').scrollTop=scroll;
  let target;
  if(switching)target=switching.step?$('[data-step-release="'+switching.step+'"]'):$('#switch-open');
  else if(celebrate)target=r.type==='Song'?$('.launch'):$('.summary-pane');
  else if(restore)target=$('#overlay [data-upload="'+restore+'"]');
  (target||activeTab).focus({preventScroll:!!target||celebrate});
  if(target)target.scrollIntoView({block:celebrate&&r.type==='Film'?'start':'nearest'});
  if(switching)studioMotion.switchRelease?.(switching.from);
  else studioMotion.detail(from,previousTab!==tab,celebrate);
  syncPending(r);
  if(studio){
    promoKit.mount(r);
    if(r.type==='Song')initTeaser(r);
  }
}
function downloadCopy(r,suffix,blob){
  const a=document.createElement('a');
  a.href=URL.createObjectURL(blob);
  a.download=(r.title.replace(/[^\p{L}\p{N}]+/gu,'-').slice(0,60)||'afterframe')+'-'+suffix;
  a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),60000);
  notify('Download started.');
}
function overviewHTML(r){
  const n=checks(r).filter(c=>c.ok).length;
  return `<div class="panel block plan">
    <div class="mono muted">01 / Plan your release</div>
    ${overdue(r)?'<p class="small">Your date has passed. Update it or mark the release if you already published it.</p>':''}
    <section id="roadmap" aria-label="Release roadmap"></section>
    </div>
    ${projectFiles.panel(r)}
    <div class="panel block"><h3>Release notes</h3><p class="small" style="white-space:pre-wrap">${esc(r.notes||'No notes yet.')}</p></div>
    <div class="panel block"><h3>Who worked on this release?</h3><p class="small" style="white-space:pre-wrap">${esc(r.credits||'No credits yet.')}</p></div>
    <div class="panel block"><h3>Release checklist</h3>${checkList(r)}
      <div class="plan-next">${n===3?btn('Open Promote','tab','arrow','','data-value="teaser"'):btn('Continue to checklist','tab','arrow','','data-value="preflight"')}
      <span>${n} of 3 checks complete</span></div></div>`;
}
function checkList(r){return checks(r).map(c=>`<div class="check-row"><span class="${c.ok?'pass':'fail'}">${icon(c.ok?'checkcircle':'alert',19)}</span><div class="grow"><b>${esc(c.title)}</b><small>${esc(c.detail)}</small></div><span class="mono ${c.ok?'pass':'fail'}">${c.ok?'Pass':'Fix'}</span></div>`).join('')}
function fileButtons(r,key){
  const cover=key==='cover',a=r[key],kind=cover?'image':r.type==='Song'?'audio':'video';
  const noun=cover?'artwork':kind;
  const action=(a?'Replace ':'Choose ')+noun;
  const hint=cover?'JPG, PNG or WebP · up to 25 MiB and 50 megapixels':
    kind==='audio'?'WAV or MP3 · 15 seconds to 20 minutes · up to 150 MiB':
    'MP4 or WebM · at least 640 px wide · up to 512 MiB';
  return `<div class="drop-target" data-drop="${key}">
    <div><label class="btn upload-label ${cover?'primary':''}">${icon('upload',15)} ${action}
      <input type="file" data-upload="${key}" accept="${kind}/*" aria-label="${action}" aria-describedby="${key}-hint">
    </label>${a?`<button class="icon-btn" data-action="remove-asset" data-value="${key}" aria-label="Remove ${noun}" title="Remove ${noun}">${icon('trash',16)}</button>`:''}</div>
    <small id="${key}-hint">${kind==='audio'?'Teaser Studio uses this release’s finished audio. ':''}<span class="drop-hint">Or drop a file here · </span>${hint}</small>
    <span class="file-progress" role="status"></span>
  </div>`;
}
function mediaPreview(r){
  const media=r.media;
  const src=media?.key?urls.get(media.key):media?.src;
  if(!src)return '';
  const kind=r.type==='Song'?'audio':'video';
  return `<${kind} class="file-preview" aria-label="Preview ${esc(r.title)}" controls playsinline preload="metadata" src="${esc(src)}"></${kind}>`;
}
function coverPanel(r,ok){
  const a=r.cover,src=esc(coverSrc(r)),song=r.type==='Song';
  const sample=!ok&&r.id==='AF-001'&&r.sample&&song;
  const ratio=song?1:1000/560;
  const aspect=a?a.width/a.height:ratio;
  const mismatch=a&&(song?aspect!==1:aspect<1.6);
  const heading=ok?'Your cover is ready.':!a?'Add your cover.':mismatch?
    song?'Your cover needs to be square.':'Choose a wider cover.':'Choose a larger cover.';
  const rule=song?'Use a square image, at least 1,000 × 1,000 pixels.':'Use a wide image, at least 1,000 × 560 pixels. Its width must be at least 1.6 times its height.';
  const expected=sample?sampleCover.src:src;
  return `<section class="cover-panel inspection" data-check="cover">
    <div class="mono muted">Cover artwork</div>
    <h3>${heading}</h3><p>${rule}</p>
    ${a?`<div class="art-tools">
      ${btn('Crop &amp; resize','crop','','')}
      ${a.original?btn('Restore original','restore-cover','refresh'):''}
    </div>
    ${a.enlarged?'<small class="late">Enlarged copy · A larger file cannot restore missing detail. Check your platform’s rules.</small>':''}`:''}
    <div class="asset-actions">${sample?btn('Use sample cover','sample-cover','','sample'):''}${fileButtons(r,'cover')}</div>
    <div class="file-error" role="alert" hidden></div>
    ${!a?'':ok?`
    <div class="verified"><img class="approved-art" style="aspect-ratio:${aspect}" src="${src}" alt="Verified cover artwork"><div><span class="mono">${icon('checkcircle',19)} Passed</span><strong>${a.width} × ${a.height} px</strong><p>${esc(a.name)}${a.sessionOnly?' · Session only':''}</p></div></div>`:`
    <div class="comparison">
      <figure><div class="detected" style="aspect-ratio:${aspect};max-width:${aspect*32}vh;--crop-w:${Math.min(100,100*ratio/aspect)}%;--crop-h:${Math.min(100,100*aspect/ratio)}%">
        <img src="${src}" alt="Current artwork">${mismatch?'<i></i>':''}</div>
        <figcaption class="mono">Your image <span>${a.width} × ${a.height}</span></figcaption></figure>
      <figure><div class="expected" style="aspect-ratio:${ratio};max-width:${ratio*32}vh"><img src="${expected}" alt="${sample?'Sample square cover':'Example framing only'}"></div>
        <figcaption class="mono">Target <span>≥ ${song?'1000 × 1000':'1000 × 560'}</span></figcaption></figure>
    </div>`}
    ${a&&!ok?`<small>${esc(a.name)}${a.sessionOnly?' · Session only':''} · ${sample?'Sample shown for comparison.':'Framing guide only.'} Your original is unchanged.</small>`:''}
  </section>`;
}
function preflightHTML(r){
  const results=checks(r),n=results.filter(c=>c.ok).length;
  const heading=n===3?'Checklist complete.':['Three checks left.','Two checks left.','One check left.'][n];
  const m=r.media;
  return `<div class="preflight">
    ${coverPanel(r,results[0].ok)}
    <section class="summary-pane" tabindex="-1" aria-label="Release checklist">
      <header class="preflight-summary ${n===3?'good':''}" role="status">
        <div class="mono">02 / Get release-ready</div>
        <h3>${heading}</h3>
        <small>Local checklist only. Platforms review releases separately.</small>
        <div class="counter" aria-label="${n} of 3 checks passed"><strong>0${n}<span>/03</span></strong>
          ${n===3?'<svg viewBox="0 0 50 50" aria-hidden="true"><circle cx="25" cy="25" r="22"/><path d="m14 25 7 7 15-16"/></svg>':''}</div>
      </header>
      <div class="inspections">
        ${results.map((check,i)=>`<div class="check-row ${i===1?'inspection':''}" data-check="${['cover','media','credits'][i]}">
          <div class="check-title"><b>0${i+1} / ${check.title}</b>
            ${i===0&&!check.ok?`<button class="fix-cover" data-action="find-cover">Go to cover ↑</button>`:
              `<span class="${check.ok?'pass':'fail'}">${check.ok?i===2?'Complete':'Passed':'Action required'}</span>`}
          </div>
          ${i===1?`<small>${m?`${esc(m.name)} · ${preciseSec(m.duration)}${m.width?` · ${m.width} × ${m.height} px`:''}${m.sessionOnly?' · Session only':''}`:'Choose your finished '+(r.type==='Song'?'song':'film')+'.'}</small>
            ${m&&!check.ok?`<small class="fail">${instruction(r,1)}</small>`:''}
            <div class="asset-actions">${fileButtons(r,'media')}</div>${mediaPreview(r)}
            <div class="file-error" role="alert" hidden></div>`:''}
          ${i===2?`<div class="credit-line"><small>${esc(r.credits||'Who worked on this release? Add a name and role.')}</small>${btn(r.credits?'Edit':'Add credits','edit','edit','','data-field="credits" aria-label="'+(r.credits?'Edit':'Add')+' credits"')}</div>`:''}
        </div>`).join('')}
      </div>
      ${n===3?btn('Open Promote','tab','arrow','launch primary','data-value="teaser"'):
        `<small>Next · ${nextAction(r)}. Complete the checklist to create ${r.type==='Film'?'promo images':'your promo kit'}.</small>`}
    </section>
  </div>`;
}
function teaserHTML(r){
  const missing=checks(r).flatMap((check,i)=>check.ok?[]:[instruction(r,i)]);
  if(missing.length)return `<div class="panel empty">${icon('alert',28)}
    <h3 style="margin:10px 0">Finish the checklist first</h3>
    <p>${missing.join(' ')}</p>
    ${btn('Open checklist','tab','arrow','primary','data-value="preflight"')}</div>`;
  if(r.type==='Film')return promoKit.html(r);
  return `${promoKit.html(r)}<div class="teaser-studio">
    <div class="monitor">
      <svg class="echo" viewBox="0 0 600 360" preserveAspectRatio="none" aria-hidden="true">
        ${Array.from({length:22},(_,i)=>`<path d="M0 ${174+i*.6} Q65 ${-170+23*i} 150 180 T300 180 T450 180 Q535 ${530-i*23} 600 ${186-i*.6}"/>`).join('')}
      </svg>
      <div class="mono">Preview / 9:16 / 720 × 1280</div>
      <div class="teaser-canvas">
        <canvas id="teaser-canvas" width="720" height="1280" aria-label="Vertical teaser preview of ${esc(r.title)} by ${esc(r.artist||'Independent')}, ${fmt(r.date)}"></canvas>
        <video id="teaser-video" aria-label="Exported teaser" controls playsinline hidden></video>
      </div>
      <div class="mono monitor-time"><i></i><span id="transport">Still frame</span> / <span id="clock">00:07.00</span></div>
    </div>
    <div class="teaser-controls">
      <div class="mono kicker">03 / Promote your release</div>
      <h3>Teaser Studio</h3>
      <p>Choose 15 seconds, preview your video, then export and download.</p>
      <div class="edit-section">
        <label for="excerpt" class="mono">01 / Choose 15 seconds</label>
        <div class="source"><span>${esc(r.media.name)}</span><span class="mono" id="track-time">${preciseSec(r.media.duration)}</span></div>
        <div class="timeline">
          <div id="wave-strip" aria-hidden="true"></div>
          <div class="selection"><i class="needle"></i></div>
          <div class="seek-track"></div>
          <input id="excerpt" disabled type="range" min="0" max="0" step="0.1" value="0" aria-label="Audio excerpt start time">
        </div>
        <div class="excerpt-range mono"><span>In <b id="excerpt-start">0:00.0</b></span><span>Out <b id="excerpt-end">0:15.0</b></span><span>Length<b>15.0 s</b></span></div>
        <div class="nudge" role="group" aria-label="Adjust excerpt start">
          ${[-1,-.1,.1,1].map(n=>`<button type="button" data-action="nudge" data-step="${n}" disabled aria-label="${n<0?'−':'+'}${Math.abs(n)} s · Move start ${n<0?'earlier':'later'}">${n<0?'−':'+'}${Math.abs(n)} s</button>`).join('')}
        </div>
        <span id="excerpt-announcement" class="sr-only" role="status"></span>
      </div>
      <div class="edit-section">
        <div class="mono export-title">02 / Preview &amp; export <span id="format">Video</span></div>
        <div class="export-status">
          <div id="teaser-msg" role="status">Loading audio and artwork…</div>
          <div id="record-progress" hidden><span></span><output id="elapsed" aria-live="off"></output></div>
        </div>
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
  const id=selected;
  $('.file-preview')?.pause();
  if(id&&view==='desk'&&filtered().some(r=>r.id===id)&&id!==featuredId){
    featuredId=id;
    if(catalogView==='calendar')focusMonth(byId(id).date);
    renderRows();
  }
  const from=studioMotion.artwork(studioMotion.detailArt());
  document.body.append(toastNode);
  toastNode.replaceChildren();
  stopTeaser();
  // Release the modal in one paint. A cloned outgoing panel could cover the next view.
  overlay.innerHTML='';selected=null;document.body.style.overflow='';app.inert=false;
  let target=lastFocus;
  if(!target?.isConnected||!target.offsetWidth)target=null;
  if(!target?.isConnected&&id)target=$$('.work-open,.calendar-entry,.release-row').find(row=>row.dataset.id===id&&row.offsetWidth);
  (target||$('.seg .active')||$('.brand'))?.focus();
  if(id)studioMotion.back(from,id,target);
  radio.refresh();
  lastFocus=null}
let editSource,initialDetails;
const formDetails=()=>JSON.stringify([...new FormData($('#release-form'))]);
function cancelForm(){
  if(formDetails()!==initialDetails&&!confirm('Discard your unsaved release details?'))return;
  if(!selected)return closeOverlay();
  renderDrawer();
  const control=editSource==='credits'?$('[data-field=credits]'):editSource==='next-check'?$('[data-action=next-check]'):$('.drawer-bottom [data-action=edit]');
  control?.focus();
}
function showForm(r=null){
  editSource=document.activeElement?.dataset.field||document.activeElement?.dataset.action;
  document.body.append(toastNode);toastNode.replaceChildren();stopTeaser();if(!r)lastFocus=document.activeElement;app.inert=true;overlay.innerHTML=`<div class="overlay-bg" data-action="cancel-form"></div><section class="modal" role="dialog" aria-modal="true" aria-label="${r?'Edit release':'New release'}"><button class="icon-btn close" data-action="cancel-form" aria-label="Close form">${icon('close')}</button><div class="mono muted" style="margin-bottom:7px">01 / Plan your release</div><h2>${r?'Edit release':'New release'}</h2><form id="release-form"><div class="form-grid"><label class="full">Title (required)<input name="title" required maxlength="80" value="${esc(r?.title||'')}" placeholder="e.g. A new transmission"></label><label>Release type<select name="type" ${r?.released?'disabled':''}><option ${r?.type==='Song'?'selected':''}>Song</option><option value="Film" ${r?.type==='Film'?'selected':''}>Film</option></select></label><label>Release date<input name="date" type="date" min="0001-01-01" max="9999-12-31" required value="${esc(r?.date||day(1))}"></label><label class="full">Artist / studio<input name="artist" maxlength="80" value="${esc(r?.artist||'')}" placeholder="Independent artist"></label><label class="full">Who worked on this release?<textarea name="credits" maxlength="1000" placeholder="Add names and roles, e.g. Music by Sam Lee">${esc(r?.credits||'')}</textarea></label><label class="full">Release notes<textarea name="notes" maxlength="1000" placeholder="A little context for your team…">${esc(r?.notes||'')}</textarea></label>${projectFiles.inputs(r)}</div><p class="small" style="margin-top:10px">Only title and date are required. Add files on the checklist. Keep a backup of your work.</p><div class="form-actions">${btn('Cancel','cancel-form','','','type="button"')}<button class="btn primary" type="submit">${r?'Save changes':'Create release'} ${icon('arrow',15)}</button></div></form></section>`;document.body.style.overflow='hidden';initialDetails=formDetails();
  $('#release-form').addEventListener('submit',e=>{e.preventDefault();const f=new FormData(e.currentTarget);const title=String(f.get('title')).trim();if(!title||!validDate(f.get('date'))){
  const field=e.currentTarget.elements.namedItem(!title?'title':'date');
  field.setCustomValidity(!title?'Enter a release title.':'Enter a valid date.');
  field.reportValidity();
  field.oninput=()=>field.setCustomValidity('');
  return
}const type=f.get('type')||r?.type||'Song';const values={title,type,info:projectFiles.info(Object.fromEntries(f)),date:f.get('date'),artist:String(f.get('artist')).trim(),credits:String(f.get('credits')).trim(),notes:String(f.get('notes')).trim()};if(r){
  const wasReady=checks(r).every(c=>c.ok);
  const oldMedia=r.type!==type?r.media:null;
  if(oldMedia&&!confirm('Changing the release type will remove the current song or film from this release. Your original file will stay on your device. Continue?'))return;
  if(r.type!==type){pending.get(r)?.clear();delete r.promotion;r.media=null;r.released=false}
  Object.assign(r,values);
  featuredId=r.id;
  if(persist()&&oldMedia?.key)delFile(oldMedia.key);
  if(period!=='all')period=past(r)?'past':'upcoming';
  if(statusFilter==='Overdue'&&!overdue(r))statusFilter='All statuses';
  if(catalogView==='calendar')focusMonth(r.date);
  const completed=!wasReady&&checks(r).every(c=>c.ok);
  render();openRelease(r.id,tab==='overview'&&!completed?'overview':'preflight',completed);notify('Release updated.')}else{let id;do{id='AF-'+fileToken().slice(0,8).toUpperCase()}while(byId(id));dismissWelcome();featuredId=id;data.push({id,...values,cover:null,media:null,released:false,sample:false});persist();if(catalogView==='calendar')focusMonth(values.date);view='desk';period=past(byId(id))?'past':'upcoming';statusFilter='All statuses';typeFilter='All types';query='';render();openRelease(id,'preflight');notify('Release created. Start with your cover.')}});$('input[name=title]')?.focus()}
async function inspectFile(file,key,type){
  const kind=key==='cover'?'image':type==='Song'?'audio':'video';
  const formats={image:'JPG or PNG',audio:'WAV or MP3',video:'MP4 or WebM'}[kind];
  const limit={image:25,audio:150,video:512}[kind];
  if(!file.size)throw Error('This file is empty. Choose another file.');
  if(file.size>limit*1024*1024)throw Error(`The ${kind} limit is ${limit} MiB. Choose a smaller file.`);
  if(file.type&&file.type!=='application/octet-stream'&&!file.type.startsWith(kind+'/'))
    throw Error(`Choose a supported ${kind} file, such as ${formats}.`);
  const url=URL.createObjectURL(file);
  const element=kind==='image'?new Image():document.createElement('video');
  const mime=file.type.startsWith(kind+'/')?file.type:kind+'/unknown';
  try{
    await new Promise((resolve,reject)=>{
      const timer=setTimeout(()=>reject(Error('Inspection timed out. Try another file.')),15000);
      const done=()=>{clearTimeout(timer);resolve()};
      element.onerror=()=>{clearTimeout(timer);reject(Error(`Unsupported or damaged ${kind} file. Try ${formats}.`))};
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
    if(width||height)throw Error('Choose a song file without video, such as WAV or MP3.');
    // Verify the same decoded samples used by the studio, including the 15 s boundary.
    const Offline=window.OfflineAudioContext||window.webkitOfflineAudioContext;
    if(!Offline)throw Error('Audio decoding is unavailable. Try desktop Chrome or Edge.');
    // A small compressed file can otherwise allocate gigabytes of decoded PCM.
    if(duration>1200)throw Error('Choose a song up to 20 minutes long.');
    const decoder=new Offline(1,1,48000);
    const buffer=await decoder.decodeAudioData(await file.arrayBuffer()).catch(()=>{
      throw Error('Audio could not be decoded. Try a WAV or MP3 file.');
    });
    if(buffer.duration>1200)throw Error('Choose a song up to 20 minutes long.');
    if(!buffer.length)throw Error('The song file is empty.');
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
  syncSwitchLock();
  for(const row of $$('.inspection')){
    const active=!!pending.get(r)?.has(row.dataset.check);
    row.classList.toggle('checking',active);
    $('.file-progress',row).textContent=active?'Checking file…':'';
  }
  $('.drawer').setAttribute('aria-busy',String(busy));
  const next=$('[data-action=next-check]');
  if(next)next.disabled=busy;
  const mark=$('[data-action=release]');
  for(const button of $$('.art-tools button'))button.disabled=busy;
  if(mark)mark.disabled=busy||state(r)!=='Ready';
  for(const b of $$('#overlay [data-value=teaser]'))b.disabled=busy||(!b.matches('[role=tab]')&&!checks(r).every(c=>c.ok));
}
async function uploadFile(r,key,file,sample=false){
  if(!file&&!sample)return;
  if(key==='cover'&&r.cover?.original&&!confirm('Replace both the cropped artwork and its original in this release? The original on your device stays unchanged.'))return;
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
  notify(`Checking ${file?.name||sampleCover.name}…`);
  try{
    if(sample){
      const response=await fetch(sampleCover.src);
      if(!response.ok)throw Error('Sample artwork unavailable.');
      file=new File([await response.blob()],sampleCover.name,{type:'image/webp'});
    }
    const meta=await inspectFile(file,key,type);
    if(!current())return;
    const fileKey=`${r.id}-${key}-${Date.now()}-${Math.random().toString(36).slice(2)}`;
    const progressLabel=selected===r.id&&$('.inspection[data-check="'+key+'"] .file-progress');
    if(progressLabel)progressLabel.textContent='Saving a copy in this browser…';
    const durable=sample||await putFile(fileKey,file);
    if(!current()){if(!sample)delFile(fileKey);return}
    const wasReady=checks(r).every(c=>c.ok);
    const old=r[key],released=r.released,previousSettings=r.promotion;
    if(old?.key&&!durable){
      memoryFiles.delete(fileKey);
      throw Error('Could not store a replacement. Check free space in this browser.');
    }
    if(key==='media'&&previousSettings)r.promotion={...previousSettings,offset:0};
    if(!sample)urls.set(fileKey,URL.createObjectURL(file));
    r[key]=sample?{...sampleCover,...meta}:{...meta,name:file.name,key:fileKey,size:file.size,sessionOnly:!durable};
    r.released=false;
    const saved=persist();
    if(!saved&&(old?.key||conflict)){
      r[key]=old;r.released=released;
      if(previousSettings)r.promotion=previousSettings;
      if(!sample)delFile(fileKey);
      throw Error('Could not save the replacement.');
    }
    if(saved&&old?.key){
      delFile(old.key);
      if(old.original?.key)delFile(old.original.key);
    }
    render();
    tasks.delete(key);
    if(selected===r.id&&$('.drawer:not(.leaving)')){
      renderDrawer(!wasReady&&checks(r).every(c=>c.ok));
      $('.inspection[data-check="'+key+'"]')?.classList.add('updated');
    }
    const passed=checks(r).filter(c=>c.ok).length;
    const progress=passed===3?'Checklist complete.':`${passed} of 3 checks passed.`;
    notify(`Checks updated. ${progress}${durable?'':' File available this session only.'}`);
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
// Drops and the native picker share validation, local storage and stale-read guards.
for(const eventName of ['dragover','dragleave','drop']){
  document.addEventListener(eventName,event=>{
    const zone=event.target.closest('[data-drop]');
    if(eventName==='dragleave'){
      if(zone&&!zone.contains(event.relatedTarget))zone.classList.remove('dragging');
      return;
    }
    if(!event.dataTransfer.types.includes('Files'))return;
    event.preventDefault();
    if(!zone)return;
    if(eventName==='dragover'){
      event.dataTransfer.dropEffect='copy';
      zone.classList.add('dragging');
      return;
    }
    zone.classList.remove('dragging');
    const files=event.dataTransfer.files,r=byId(selected);
    if(files.length!==1)return notify('Choose one file at a time.');
    $('input',zone).focus({preventScroll:true});
    if(r)uploadFile(r,zone.dataset.drop,files[0]);
  });
}
// Teaser engine: shared audio clock drives preview and recording; the decoded envelope and live analyser drive the waveform.
async function assetBlob(a,signal){if(a?.key)return getFile(a.key);if(a?.src){const res=await fetch(a.src,{signal});if(!res.ok)throw Error('Sample file could not be loaded.');return res.blob()}return null}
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
// Lift dark midtones once per cover without clipping highlights or lightening black.
function prepareCover(image){
  const size=Math.min(image.naturalWidth,1440);
  const frame=document.createElement('canvas');
  frame.width=frame.height=size;
  const c=frame.getContext('2d');
  c.drawImage(image,0,0,size,size);
  const pixels=c.getImageData(0,0,size,size),rgba=pixels.data;
  let luminance=0,samples=0;
  for(let i=0;i<rgba.length;i+=4*101){
    luminance+=.2126*rgba[i]+.7152*rgba[i+1]+.0722*rgba[i+2];
    samples++;
  }
  const gamma=Math.min(1,.73+.27*luminance/(samples*145));
  if(gamma>=1)return frame;
  const curve=Uint8ClampedArray.from({length:256},(_,i)=>255*(i/255)**gamma);
  for(let i=0;i<rgba.length;i+=4){
    rgba[i]=curve[rgba[i]];
    rgba[i+1]=curve[rgba[i+1]];
    rgba[i+2]=curve[rgba[i+2]];
  }
  c.putImageData(pixels,0,0);
  return frame;
}
// Keep bars and gaps visible when the 720px frame is scaled down on phones.
const waveformBars=68;
function drawTeaser(t,elapsed=0){
  if(!t.image)return;
  const c=ctx2(t.canvas),ink='#fffdf6',coral='#ff997e';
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
  const {lines,size,font,spacing}=t.layout??=titleLayout(c,r.title);
  c.restore();
  const baseline=855;
  const artistY=baseline-size*lines.length-24;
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
  // Anchor the scrim to the highest text baseline for short and long titles.
  const textEdge=(1-reveal)*.67+reveal*((1-exit)*((artistY-24)/1280)+exit*.49);
  for(const [p,a] of [[0,.16],[textEdge-.18,0],[textEdge-.09,.25],[textEdge,.78],[.7,.93],[1,1]])
    shade.addColorStop(p,`rgba(11,21,23,${a})`);
  c.fillStyle=shade;c.fillRect(0,0,720,1280);
  c.save();
  const intro=ease(.35,.62)*(1-ease(2.32,.6));
  c.globalAlpha=intro;
  mono(29);c.fillStyle=coral;c.fillRect(72,879,19,19);
  c.fillStyle=ink;c.fillText(r.released?'OUT NOW':'NEW SINGLE',106,898,510);
  c.restore();


  c.save();
  c.translate(0,-60*exit);
  c.globalAlpha=ease(2.62,.58)*(1-exit);
  mono(32);c.fillStyle=ink;
  c.shadowColor='rgba(0,0,0,.55)';c.shadowBlur=6;
  const credit=artist+'  /  '+r.id;
  c.fillText(c.measureText(credit).width<=540?credit:artist,72,artistY,540);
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
  mono(33);c.globalAlpha=ease(3.6,.6)*(1-exit);
  c.fillText((r.released?'RELEASED ':'OUT ')+date,72,923,544);
  c.restore();

  c.save();
  const end=ease(11.28,.84);
  c.globalAlpha=end;c.translate(0,40*(1-end));
  c.fillStyle=ink;mono(28);
  c.fillText(r.title.toUpperCase(),73,659,536);
  c.fillStyle=coral;c.font='720 197px "Big Shoulders",Manrope,sans-serif';c.letterSpacing='-3px';
  c.fillText(r.date.slice(-2),66,857,190);
  c.fillStyle=ink;c.font='800 61px Manrope,sans-serif';
  c.fillText(fmt(r.date,{month:'long'}),277,789,327);
  c.fillText(r.date.slice(0,4),277,857);
  mono(32);c.fillText(artist,73,926,535);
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
  for(let i=0;i<waveformBars;i++){
    const distance=Math.abs(i/waveformBars-played);
    const accent=t.running?Math.max(0,1-distance*9)*t.level:0;
    const h=2+(t.envelope?.[i]||0)*(13+22*t.level+34*accent);
    c.fillStyle=i/waveformBars<played?coral:ink;
    c.fillRect(74+i*8,997-h/2,4,h);
  }
  c.globalAlpha=1-ease(0,.42)+ease(14.55,.45);
  c.fillStyle='#0d1516';c.fillRect(0,0,720,1280);
  c.restore();
}
function excerptEnvelope(t){
  const audio=t.buffer,pcm=audio.getChannelData(0);
  const right=audio.numberOfChannels>1?audio.getChannelData(1):pcm;
  const span=audio.sampleRate*15/waveformBars;
  const envelope=new Float32Array(waveformBars);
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
async function initTeaser(r){const canvas=$('#teaser-canvas');if(!canvas)return;const t={release:r,canvas,active:true,running:false,offset:0,load:new AbortController()};teaser=t;try{const AC=window.AudioContext||window.webkitAudioContext;if(!AC)throw Error('Web Audio is unavailable in this browser.');const [cover,audio]=await Promise.all([assetBlob(r.cover,t.load.signal),assetBlob(r.media,t.load.signal)]);if(!cover||!audio)throw Error('Original files are missing. Replace them in the release checklist.');if(!t.active)return;t.ctx=new AC();const coverURL=URL.createObjectURL(cover);try{t.image=await new Promise((res,rej)=>{const img=new Image();img.onload=()=>res(img);img.onerror=()=>rej(Error('Cover could not be decoded.'));img.src=coverURL})}finally{URL.revokeObjectURL(coverURL)}if(!t.active)return;t.buffer=await t.ctx.decodeAudioData(await audio.arrayBuffer());if(!t.active)return;if(t.buffer.duration<15)throw Error('The decoded song is shorter than 15 seconds.');const input=$('#excerpt');
  input.max=Math.floor((t.buffer.duration-15)*10)/10;
  input.value=promoKit.settings(r).offset;
  t.mime=mimeChoice(t);
  $('#format').textContent=t.mime?t.mime.split(';')[0].split('/')[1].toUpperCase():'Preview only';
  $('#track-time').textContent=preciseSec(t.buffer.duration);
  await Promise.all([document.fonts.load('800 96px Manrope'),document.fonts.load('720 100px "Big Shoulders"'),document.fonts.load('500 22px "IBM Plex Mono"')]).catch(()=>{});
  if(!t.active)return;
  controlsRunning(t,false);
  setTeaserMessage(!t.mime?unsupported:Number(input.max)===0?'The full 15-second track is selected.':matchMedia('(pointer:coarse), (max-width:690px)').matches?'Tap the track or use the buttons to adjust the start.':'Drag the selection. Arrow keys move 0.1 s, Shift + arrow moves 1 s.');
  
  t.image=prepareCover(t.image);
  setupWaveform(t)}catch(e){
    if(!t.active)return;
    t.ctx?.close().catch(()=>{});
    t.ctx=null;
    setTeaserMessage((e.message||'Unable to prepare teaser.')+' Check your files or try desktop Chrome or Edge.');
  }
}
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
    setTeaserMessage('Excerpt changed. Export again to download this version.');
  }
  const n=Number(input.value)||0;$('#excerpt-start').textContent=preciseSec(n);$('#excerpt-end').textContent=preciseSec(n+15);input.setAttribute('aria-valuetext',preciseSec(n)+' to '+preciseSec(n+15));const duration=t?.buffer?.duration||15;
  const timeline=$('.timeline');
  timeline.style.setProperty('--start',100*n/duration+'%');
  timeline.style.setProperty('--window',1500/duration+'%');
  timeline.style.setProperty('--seek',100*n/(Number(input.max)||1)+'%');
  const bars=$$('#wave-strip i');
  bars.forEach((b,i)=>b.classList.toggle('selected',(i+1)*duration/bars.length>n&&i*duration/bars.length<n+15));
  if(t.offset!==n){
    t.offset=n;
    clearTimeout(t.saveOffset);
    t.saveOffset=setTimeout(()=>saveExcerpt(t),250);
  }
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
  radio.refresh();
  syncSwitchLock();
  for(const b of $$('.promo-picker button'))b.disabled=active;
  $('#preview-btn').disabled=active;
  $('#record-btn').disabled=active||!t.mime;
  $('#excerpt').disabled=active||Number($('#excerpt').max)===0;
  for(const button of $$('.nudge button'))button.disabled=$('#excerpt').disabled;
  $('#stop-btn').hidden=!active;
  $('#stop-btn').setAttribute('aria-label',t.run?.record?'Stop and cancel export':'Stop preview');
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
  video.removeAttribute('poster');
  if(video.hasAttribute('src')){video.removeAttribute('src');video.load()}
  t.canvas.hidden=false;
  if(t.downloadURL)URL.revokeObjectURL(t.downloadURL);
  t.downloadURL=null;t.downloaded=false;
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
    // Show the editor still while the completed video is paused at its opening fade.
    if(success)$('#teaser-video').poster=t.canvas.toDataURL('image/jpeg',.9);
    setTeaserMessage(message);
    if(restoreFocus)$(success?'#download-btn':run.record?'#record-btn':'#preview-btn').focus();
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
      endRun(t,run,`Teaser ready · ${t.ext.toUpperCase()} · ${(blob.size/1048576).toFixed(1)} MB. Play or download your video.`,true);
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
  if(savingFile)return;
  if(record&&!t.mime){setTeaserMessage(unsupported);return}
  radio.pause();
  saveExcerpt(t);
  const run=t.run={record};
  clearDownload(t);
  controlsRunning(t,true);
  $('#record-progress span').style.width='0%';
  $('#stop-btn').focus();
  if(matchMedia('(max-width:690px)').matches)$('.monitor').scrollIntoView({block:'start'});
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
    setTeaserMessage(record?'Recording 15 seconds… keep this tab visible.':'Playing your 15-second excerpt.');
    const echo=!record&&!t.reduceMotion&&$('.echo');
    const needle=$('.needle');
    function tick(){
      if(t.run!==run||!t.running)return;
      const elapsed=Math.max(0,t.ctx.currentTime-start);
      drawTeaser(t,elapsed);
      if(echo)echo.style.transform='scaleY('+(.16+t.level*1.2)+')';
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
function saveExcerpt(t){
  if(!t.saveOffset)return;
  clearTimeout(t.saveOffset);
  t.saveOffset=null;
  promoKit.remember(t.release,{offset:t.offset});
}
function stopTeaser(){
  const t=teaser;
  if(!t)return;
  saveExcerpt(t);
  t.active=false;
  t.load.abort();
  cancelAnimationFrame(t.redraw);
  if(t.run)finishPlayback(t);
  else clearDownload(t);
  t.ctx?.close().catch(()=>{});
  teaser=null;
}
function downloadTeaser(){const t=teaser;if(!t?.downloadURL||t.run)return;const a=document.createElement('a');a.href=t.downloadURL;a.download=`${t.release.title.toLowerCase().replace(/[^a-z0-9]+/g,'-')}-afterframe-teaser.${t.ext}`;a.click();t.downloaded=true;notify('Download started.')}
async function hydrate(){
  let missing=false;
  for(const r of data)for(const key of ['cover','media']){
    const a=r[key];
    if(a?.original?.key){
      try{
        const original=await getFile(a.original.key);
        if(original?.size)urls.set(a.original.key,URL.createObjectURL(original));
      }catch{readError=storageError=true}
    }
    if(!a?.key)continue;
    let file;
    try{file=await getFile(a.key)}
    catch(e){
      // Keep the saved references intact when the database itself is inaccessible.
      readError=storageError=true;
      notify(e.message);
    }
    if(!(file instanceof Blob)||!file.size||(a.size&&file.size!==a.size)){
      r[key]=a.original&&(a.original.src||urls.has(a.original.key))?a.original:null;
      missing=true;
    }else urls.set(a.key,URL.createObjectURL(file));
  }
  // Hydration can await IndexedDB. Never migrate over newer work from another tab.
  if(!readError){
    try{
      if(localStorage.getItem(KEY)!==savedRecords)readError=storageError=true;
    }catch{readError=storageError=true}
  }
  persist();
  render();
  if(missing)notify('Some local files are unavailable. Check storage or replace them in the release checklist.');
}
// Interaction layer — event delegation keeps render cycles deterministic.
document.addEventListener('click',async e=>{const b=e.target.closest('[data-action]');if(!b||b.disabled)return;const action=b.dataset.action;const r=byId(selected);if(b.tagName==='BUTTON'&&b.closest('form')&&b.type==='submit'&&action!=='cancel-form')return;
  if(b.closest('.drawer')&&['close','tab','next-check','edit','delete','release','unrelease'].includes(action)
    &&!(action==='tab'&&b.dataset.value===tab)&&!canLeaveWorkspace())return;
  switch(action){
    case'feature':featureRelease(galleryRows.findIndex(item=>item.id===b.dataset.id),b);break;
    case'browse':browseRelease(Number(b.dataset.value),b);break;
    case'layout':case'month':case'today':case'pick-day':case'all-days':studioMotion.catalog(()=>calendarAction(action,b),action==='layout');break;
    case'theme':openPalette(b);break;case'desk':case'guide':{
      view=action;
      render();
      window.scrollTo(0,0);
      const heading=$('main h1');
      heading.tabIndex=-1;
      heading.focus({preventScroll:true});
      studioMotion.entrance();
      break;
    }
    case'dismiss':dismissWelcome();render();$('[data-action=new]').focus();break;
    case'explore':dismissWelcome();featuredId='AF-001';render();$('.work-open[data-id="AF-001"]')?.focus({preventScroll:true});openRelease('AF-001','preflight');break;
    case'overdue':period='past';statusFilter='Overdue';typeFilter='All types';query='';calendarDay='';
      if(catalogView==='calendar')focusMonth(filtered()[0]?.date||day());
      render();$('#status-filter').focus();notify('Overdue releases. Change the date or mark a release you already published.');break;
    case'focus-search':view='desk';render();$('#query').focus();$('#release-section').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'start'});break;case'new':selected=null;showForm();break;case'period':setPeriod(b.dataset.value);
  studioMotion.catalog(renderRows,false);break;case'clear':calendarDay='';query='';statusFilter='All statuses';typeFilter='All types';period='all';render();$('#query').focus();break;case'jump':openRelease(b.dataset.id,b.dataset.value);break;case'inspect':{
    const item=byId(b.dataset.id);
    if(!item)break;
    const review=overdue(item);
    openRelease(item.id,!checks(item).every(c=>c.ok)?'preflight':review?'overview':'teaser');
    break;
  }case'open':
    if(b.matches('.thumb-open'))featureRelease(galleryRows.findIndex(item=>item.id===b.dataset.id),b,true);
    openRelease(b.dataset.id);break;case'close':closeOverlay();break;case'tab':if(b.dataset.value===tab)break;tab=b.dataset.value;renderDrawer();break;case'next-check':{
    const i=checks(r).findIndex(c=>!c.ok);
    if(i===2){showForm(r);$('[name=credits]').focus();break}
    if(tab!=='preflight'){tab='preflight';renderDrawer()}
    const target=i===0?$('.cover-panel .sample')||$('[data-upload=cover]'):$('[data-upload=media]');
    if(target){
      target.closest('.asset-actions').scrollIntoView({block:'center'});
      target.focus({preventScroll:true});
      if(target.type==='file')target.click();
    }
    break;
  }
  case'find-cover':$('[data-upload=cover]').focus();break;
  case'edit':if(r){showForm(r);if(b.dataset.field)$('[name=credits]').focus()}break;case'cancel-form':e.preventDefault();cancelForm();break;case'delete':if(r&&confirm(`Delete “${r.title}” and its stored files from this device? This cannot be undone.`)){data=data.filter(x=>x.id!==r.id);if(persist())for(const key of assetKeys(r))delFile(key);render();closeOverlay();notify('Release deleted.')}break;case'release':if(r&&state(r)==='Ready'){stopTeaser();r.released=true;persist();if(statusFilter==='Overdue')statusFilter='All statuses';render();renderDrawer();notify('Marked as published on this desk only. Nothing was sent.')}break;case'unrelease':if(r){stopTeaser();r.released=false;persist();render();renderDrawer();notify('Release returned to active tracking.')}break;case'sheet':if(r)projectFiles.sheet(r);break;
  case'backup':if(r)await exportFile(()=>projectFiles.backup(r,b));break;
  case'crop':if(r)artworkEditor.open(r);break;
  case'restore-cover':if(r)artworkEditor.restore(r);break;
  case'remove-asset':if(r){const k=b.dataset.value;
    if(!r[k]||!confirm(r[k].original?'Remove the crop and its original from this release? Your device file stays unchanged.':
      'Remove this '+(k==='cover'?'artwork':'finished file')+' from the release? Your device file stays unchanged.'))break;
    pending.get(r)?.delete(k);const old=r[k];r[k]=null;r.released=false;if(persist()&&old?.key){delFile(old.key);if(old.original?.key)delFile(old.original.key)}render();renderDrawer();notify('Asset removed.')}break;case'sample-cover':if(r)await uploadFile(r,'cover',null,true);break;case'nudge':{
    const input=$('#excerpt');
    if(!input||input.disabled||!teaser||teaser.run)break;
    input.value=(Number(input.value)+Number(b.dataset.step)).toFixed(1);
    updateExcerpt(teaser);
    $('#excerpt-announcement').textContent='Selected '+input.getAttribute('aria-valuetext');
    break;
  }
  case'preview':await playTeaser(false);break;case'record':await playTeaser(true);break;case'stop':if(teaser)finishPlayback(teaser);break;case'download':downloadTeaser();break;case'reset':resetSamples();break;}});
document.addEventListener('input',e=>{
  if(e.target.id==='query'){
    query=e.target.value;
    // Allow a desk search to find a published release from the initial Upcoming view.
    if(query.trim()){
      let matches=filtered();
      if(period!=='all'&&!matches.length){
        matches=filtered('all');
        if(matches.length)setPeriod('all');
      }
      if(catalogView==='calendar'&&matches.length)focusMonth(matches[0].date);
    }
    renderRows();
  }
  if(e.target.id==='excerpt')updateExcerpt(teaser);
});
document.addEventListener('change',e=>{
  if(e.target.id==='restore-backup')return projectFiles.restore(e.target);
  if(e.target.id==='status-filter'){statusFilter=e.target.value;
    if(statusFilter==='Overdue'&&period==='upcoming')$('.seg [data-value=past]').click();
    else renderRows()}if(e.target.id==='type-filter'){typeFilter=e.target.value;renderRows()}if(e.target.dataset.upload){const r=byId(selected);if(r){uploadFile(r,e.target.dataset.upload,e.target.files[0]);e.target.value=''}}});
document.addEventListener('keydown',e=>{if($('#listening').open||palette.open||$('#art-editor')?.open||$('#switch-menu')?.open)return;
  if(!e.altKey&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&e.target.closest('.gallery-stage')&&
      ['ArrowLeft','ArrowRight','Home','End'].includes(e.key)){
    e.preventDefault();
    if(e.key==='Home'||e.key==='End')featureRelease(e.key==='Home'?0:galleryRows.length-1,e.target);
    else browseRelease(e.key==='ArrowRight'?1:-1,e.target);
    return;
  }
  if(e.target.matches('[role=tab]')&&['ArrowLeft','ArrowRight','Home','End'].includes(e.key)){
    e.preventDefault();
    const tabs=$$('[role=tab]'),i=tabs.indexOf(e.target);
    tabs[e.key==='Home'?0:e.key==='End'?tabs.length-1:(i+(e.key==='ArrowRight'?1:-1)+tabs.length)%tabs.length].click()
  }
  if(e.key==='Escape'&&overlay.innerHTML){if($('#release-form'))cancelForm();else if(canLeaveWorkspace())closeOverlay()}if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'&&!overlay.innerHTML){e.preventDefault();view='desk';render();$('#query').focus()}if(e.key==='Tab'&&overlay.innerHTML){const dialog=$('[role=dialog]');const focusables=$$('button:not([disabled]):not([tabindex="-1"]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), video[controls], audio[controls], a[href], summary',dialog).filter(x=>x.offsetParent!==null);if(focusables.length){const first=focusables[0],last=focusables.at(-1);if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}}}});
// Leave vertical page scrolling, pinch zoom and the strip's native pan alone.
let galleryTouch;
app.addEventListener('touchstart',event=>{
  const target=event.target.closest('.edition .work-open');
  galleryTouch=target&&event.touches.length===1?{target,start:event.touches[0]}:null;
},{passive:true});
app.addEventListener('touchcancel',()=>{galleryTouch=null});
app.addEventListener('touchend',event=>{
  const gesture=galleryTouch;
  galleryTouch=null;
  if(!gesture?.target.isConnected||galleryRows.length<2)return;
  const end=event.changedTouches[0];
  const dx=end.clientX-gesture.start.clientX,dy=end.clientY-gesture.start.clientY;
  if(Math.abs(dx)<44||Math.abs(dx)<1.5*Math.abs(dy))return;
  if(event.cancelable)event.preventDefault();
  browseRelease(dx<0?1:-1);
},{passive:false});
let currentDay=day();
function refreshDate(){
  if(currentDay===day())return;
  currentDay=day();
  const searching=document.activeElement===$('#query');
  render();
  if($('#roadmap')&&!$('.task-edit'))releasePlan.mount(byId(selected));
  if(searching)$('#query')?.focus();
}
setInterval(refreshDate,30000);
document.addEventListener('visibilitychange',refreshDate);
const radio=typeof createStudioRadio==='function'?createStudioRadio():{
  sync(){},refresh(){},pause(){},mini:()=>'',trackButton:()=>''
};
window.addEventListener('pagehide',()=>{if(teaser)saveExcerpt(teaser)});
window.addEventListener('beforeunload',event=>{
  const form=$('#release-form'),task=$('.task-edit');
  if((form&&formDetails()!==initialDetails)||(task&&(task.dataset.fixed!==undefined||$$('input',task).some(el=>el.value!==el.defaultValue)))||
      savingFile||teaser?.run?.record||(teaser?.downloadURL&&!teaser.downloaded)||pending.get(byId(selected))?.size){
    event.preventDefault();
    event.returnValue=true;
  }
});
if(readError)notify('Showing demo data.');
hydrate();
