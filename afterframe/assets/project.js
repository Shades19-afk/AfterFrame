// A release backup is a bounded JSON header followed by the original file bytes.
// Import accepts only known fields. Never trust stored IDs, URLs or check results.
const projectFiles=(()=>{
  const fields=[
    ['format','Release format','Single, EP, short film…'],
    ['genre','Genre'],['language','Language'],['collaborators','Collaborators'],
    ['writers','Songwriters'],['producers','Producers'],['distributor','Distributor'],
    ['isrc','ISRC if assigned'],['upc','UPC if assigned'],
    ['promo','Promotional link'],['published','Published link']
  ];
  function inputs(r){
    return `<details class="more-info full"><summary>More release details <span>Optional</span></summary>
    <div class="form-grid">${fields.map(([name,label,example])=>`<label class="${name==='writers'||name==='isrc'?'music-only ':''}${['promo','published'].includes(name)?'full':''}">${label}
      <input name="${name}" maxlength="500" ${example?`placeholder="${example}"`:''} value="${esc(r?.info?.[name]||'')}"></label>`).join('')}</div></details>`;
  }
  function info(source){
    const result={};
    for(const [key] of fields){
      const value=source[key];
      if(typeof value==='string'&&value.trim())result[key]=value.trim().slice(0,500);
    }
    return Object.keys(result).length?result:undefined;
  }
  function panel(r){
    const filled=fields.filter(([id])=>r.info?.[id]);
    return `<details class="panel block more-info"><summary>Release details &amp; backup</summary>
      ${filled.length?`<dl>${filled.map(([key,label])=>`<dt>${label}</dt><dd>${esc(r.info[key])}</dd>`).join('')}</dl>`:
        '<p class="small">Add credits, links or release codes under Edit details → More release details.</p>'}
      <p class="small">Your work stays in this browser. Clearing site data can erase it. A backup includes your plan, details and files. Keep it private. Use How it works to restore a new copy.</p>
      <div class="project-actions">${btn('Metadata sheet','sheet','download')+btn('Back up release','backup','download')}</div>
    </details>`;
  }
  function sheet(r){
    const rows=[['Title',r.title],['Artist / studio',r.artist],['Type',r.type],['Release date',r.date],
      ...fields.map(([key,label])=>[label,r.info?.[key]]),['Credits',r.credits],['Notes',r.notes],
      ['Cover',r.cover?.name],['Finished file',r.media?.name]];
    const content=rows.filter(([,v])=>v).map(([k,v])=>k+'\n'+v).join('\n\n');
    downloadCopy(r,'metadata.txt',new Blob([content+'\n'],{type:'text/plain;charset=utf-8'}));
  }

  const signature='AFTERFRAME/1\n',slots=['cover','original','media'];
  const maxHeader=128*1024;
  async function backup(r,b){
    if(pending.get(r)?.size)return notify('Wait for the file check to finish first.');
    b.disabled=true;b.textContent='Preparing…';
    try{
      const {title,artist,type,date,credits,notes,released,roadmap,info}=r;
      const record={title,artist,type,date,credits,notes,released,roadmap,info,promotion:r.promotion};
      const files={},parts=[];
      const snapshot=JSON.stringify(r);
      for(const slot of slots){
        const asset=slot==='original'?r.cover?.original:r[slot];
        if(!asset)continue;
        const bytes=await assetBlob(asset);
        if(!bytes?.size||asset.size&&bytes.size!==asset.size)throw Error();
        files[slot]={name:asset.name,mime:bytes.type||asset.mime,size:bytes.size,enlarged:asset.enlarged};
        parts.push(bytes);
      }
      if(snapshot!==JSON.stringify(r)||byId(r.id)!==r)throw Error();
      const header=new TextEncoder().encode(JSON.stringify({record,files}));
      if(header.length>maxHeader)throw Error();
      const prefix=signature+String(header.length).padStart(8,'0');
      downloadCopy(r,'project.afterframe',new Blob([prefix,header,...parts],{type:'application/octet-stream'}));
    }catch{notify('Could not make a complete backup. Check your files and try again.')}
    finally{b.disabled=false;b.textContent='Back up release'}
  }
  function cleanRecord(raw){
    if(!validDate(raw?.date)||!['Song','Film'].includes(raw.type)||typeof raw.title!=='string'||!raw.title.trim())throw Error();
    const text=(v,n=1000)=>typeof v==='string'?v.slice(0,n):'';
    const result={id:'AF-'+fileToken().slice(0,8).toUpperCase(),title:text(raw.title,80),date:raw.date,
      type:raw.type,artist:text(raw.artist,80),credits:text(raw.credits),notes:text(raw.notes),
      released:raw.released===true,sample:false,info:info(raw.info||{}),cover:null,media:null};
    if(byId(result.id))throw Error();
    if(raw.promotion)result.promotion=promoKit.settings(raw);
    if(raw.roadmap){
      result.roadmap={};
      for(const {id} of releasePlan.schedule(result)){
        const t=raw.roadmap[id];
        if(!t)continue;
        result.roadmap[id]={done:t.done===true,skip:t.done!==true&&t.skip===true,
          title:text(t.title,100)||undefined,date:validDate(t.date)?t.date:undefined};
      }
    }
    return result;
  }
  async function unpack(file){
    const size=signature.length+8;
    const prefix=await file.slice(0,size).text();
    const length=Number(prefix.slice(signature.length));
    if(!prefix.startsWith(signature)||!Number.isInteger(length)||length<1||length>maxHeader)throw Error();
    let start=size+length;
    const {record,files}=JSON.parse(await file.slice(size,start).text());
    const r=cleanRecord(record),parts=[];
    for(const slot of slots){
      const f=files[slot];
      if(!f)continue;
      const end=start+f.size;
      if(!Number.isSafeInteger(f.size)||f.size<=0||end>file.size||typeof f.name!=='string'||typeof f.mime!=='string')throw Error();
      const kind=slot==='media'?'media':'cover';
      const bytes=new File([file.slice(start,end)],f.name.slice(0,255),{type:f.mime});
      const meta=await inspectFile(bytes,kind,r.type);
      const asset={...meta,name:bytes.name,key:r.id+'-'+slot+'-'+fileToken(),size:bytes.size};
      if(slot==='original'){
        if(!r.cover)throw Error();
        r.cover.original=asset;
      }else r[slot]=asset;
      if(slot==='cover'&&f.enlarged===true)asset.enlarged=true;
      parts.push({bytes,asset});
      start=end;
    }
    if(start!==file.size)throw Error();
    return {r,parts};
  }
  let restoring=false;
  async function restore(input){
    const file=input.files[0];
    input.value='';
    if(!file||restoring)return;
    if(!confirm('Restore this backup as a new personal release? Existing releases will stay in place.'))return;
    restoring=input.disabled=true;
    const written=[];
    let message='Cannot read this backup. Choose an intact AFTERFRAME file.';
    const status=$('#restore-status');
    status.textContent='Checking your backup…';
    try{
      const {r,parts}=await unpack(file);
      message='Could not save the restored files. Check free space and browser storage.';
      status.textContent='Saving local copies…';
      for(const {asset,bytes} of parts){
        if(!await putFile(asset.key,bytes)){
          memoryFiles.delete(asset.key);
          throw Error();
        }
        written.push(asset.key);
        urls.set(asset.key,URL.createObjectURL(bytes));
      }
      if(readError||storageError||localStorage.getItem(KEY)!==savedRecords||!input.isConnected||overlay.firstElementChild){
        message='Workspace changed or storage unavailable. Return to How it works and try again.';
        throw Error();
      }
      data.push(r);
      if(!persist()){data.pop();throw Error()}
      written.length=0;
      dismissWelcome();
      period='all';statusFilter='All statuses';typeFilter='All types';query='';
      view='desk';catalogView='gallery';calendarDay='';featuredId=r.id;
      render();openRelease(r.id);
      notify('Restored as a separate release. Existing projects are unchanged.');
    }catch{
      await Promise.all(written.map(delFile));
      status.textContent=message;
      notify(message);
    }finally{restoring=input.disabled=false}
  }
  return {panel,inputs,info,sheet,backup,restore};
})();
