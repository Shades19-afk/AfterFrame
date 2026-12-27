// All edits are derived from the original, including edits to a previous crop.
const artworkEditor=(()=>{
  function commit(r,cover,onSaved){
    const old=r.cover,released=r.released,ready=checks(r).every(c=>c.ok);
    r.cover=cover;
    r.released=false;
    if(!persist()){
      r.cover=old;r.released=released;
      return false;
    }
    if(old.original&&old.key)delFile(old.key);
    onSaved?.();
    render();
    const celebrate=!ready&&checks(r).every(c=>c.ok);
    renderDrawer(celebrate);
    if(!celebrate)$('[data-action=crop]')?.focus();
    return true;
  }
  function restore(r){
    const original=r.cover?.original;
    if(!original||original.key&&!urls.has(original.key))return notify('Original unavailable. Choose it again from your device.');
    notify(commit(r,original)?'Original cover restored.':'Could not save this change.');
  }
  async function open(r){
    const before=r.cover,original=before?.original||before;
    if(!original||pending.get(r)?.size||$('#art-editor'))return;
    const url=original.src||urls.get(original.key);
    if(!url)return notify('Choose the original artwork again to edit it.');
    const song=r.type==='Song',ratio=song?1:16/9;
    const modal=document.createElement('dialog');
    modal.id='art-editor';
    modal.setAttribute('aria-labelledby','crop-title');
    modal.innerHTML=`<div class="crop-heading"><div><div class="mono muted">Cover artwork</div>
      <h2 id="crop-title">${song?'Square cover':'Landscape cover'}</h2></div>
      <button class="icon-btn" data-crop="close" aria-label="Close artwork editor">${icon('close')}</button></div>
      <div class="crop-grid">
        <figure><div><img alt="Original cover"></div><figcaption>Original · ${original.width} × ${original.height}</figcaption></figure>
        <figure><div><canvas aria-label="Preview of framed cover"></canvas></div><figcaption id="result-size">Preparing preview…</figcaption></figure>
      </div>
      <p class="small">Drag the preview or use the sliders. A JPG copy keeps the original intact.</p>
      <div class="crop-sliders">${[['zoom','Zoom',100,250,100],['x','Horizontal',0,100,50],['y','Vertical',0,100,50]].map(([id,label,min,max,value])=>
        `<label>${label}<input id="crop-${id}" type="range" min="${min}" max="${max}" value="${value}"><output aria-live="off">${value}%</output></label>`).join('')}
      </div>
      <p class="crop-warning" role="status"></p>
      <div class="copy-buttons">
        <button class="btn" data-crop="reset">Reset</button>
        <button class="btn" data-crop="download" disabled>Download JPG</button>
        <button class="btn primary" data-crop="apply" disabled>Use copy</button>
      </div>`;
    document.body.append(modal);
    const image=$('img',modal),canvas=$('canvas',modal),error=$('.crop-warning',modal);
    const [zoom,x,y]=$$('input',modal);
    const buttons=$$('.copy-buttons button',modal);
    const close=()=>{modal.close();modal.remove()};
    modal.oncancel=e=>{e.preventDefault();close()};
    $('[data-crop=close]',modal).onclick=close;
    modal.showModal();
    image.src=url;
    try{await image.decode()}catch{error.textContent='Could not load the original. Choose the image again.';return}
    if(!modal.open)return;
    const w=image.naturalWidth,h=image.naturalHeight;
    let crop,frame=0,drag;
    function draw(target,width,height){
      target.width=width;target.height=height;
      const context=target.getContext('2d',{alpha:false});
      context.imageSmoothingQuality='high';
      context.fillStyle='#fff';
      context.fillRect(0,0,width,height);
      context.drawImage(image,crop.left,crop.top,crop.width,crop.height,0,0,width,height);
    }
    function refresh(){
      const width=Math.min(w,h*ratio)*100/zoom.value,height=width/ratio;
      const size=song?Math.max(1000,Math.min(3000,Math.floor(width))):
        Math.max(1024,Math.min(1920,Math.floor(width/16)*16));
      const enlarged=width+.001<size;
      crop={width,height,left:(w-width)*x.value/100,top:(h-height)*y.value/100,size,enlarged};
      x.disabled=w-width<.01;y.disabled=h-height<.01;
      for(const input of [zoom,x,y]){
        input.nextElementSibling.textContent=input.value+'%';
        input.setAttribute('aria-valuetext',input.value+' percent');
      }
      $('#result-size',modal).textContent=`JPG · ${size} × ${size/ratio}`;
      error.textContent=enlarged?`Only ${Math.floor(width)} × ${Math.floor(height)} pixels in this crop. Enlarging adds no detail. Try less zoom or a larger original. Platform approval isn’t guaranteed.`:'';
      buttons[2].textContent=enlarged?'Use enlarged copy':'Use copy';
      cancelAnimationFrame(frame);
      frame=requestAnimationFrame(()=>{if(modal.open)draw(canvas,640,640/ratio)});
    }
    modal.oninput=refresh;
    canvas.onpointerdown=e=>{
      if(e.button!==0)return;
      const box=canvas.getBoundingClientRect();
      drag={id:e.pointerId,left:e.clientX,top:e.clientY,x:+x.value,y:+y.value,
        dx:100*crop.width/box.width/(w-crop.width),dy:100*crop.height/box.height/(h-crop.height)};
      canvas.setPointerCapture(e.pointerId);
    };
    canvas.onpointermove=e=>{
      if(drag?.id!==e.pointerId||!canvas.hasPointerCapture(e.pointerId))return;
      if(!x.disabled)x.value=drag.x-(e.clientX-drag.left)*drag.dx;
      if(!y.disabled)y.value=drag.y-(e.clientY-drag.top)*drag.dy;
      refresh();
    };
    canvas.onlostpointercapture=()=>{drag=null};
    refresh();
    buttons[0].onclick=()=>{zoom.value=100;x.value=y.value=50;refresh()};

    async function makeCopy(apply){
      const out=document.createElement('canvas');
      const {size,enlarged}=crop;
      canvas.style.pointerEvents='none';
      for(const control of [...buttons,zoom,x,y])control.disabled=true;
      let newKey,committed=false;
      try{
        draw(out,size,size/ratio);
        const blob=await new Promise(resolve=>out.toBlob(resolve,'image/jpeg',.94));
        if(!blob||blob.type!=='image/jpeg')throw Error('Cannot create a JPG in this browser.');
        if(!modal.open)return;
        if(!apply)return downloadCopy(r,'cover.jpg',blob);
        if(original.sessionOnly)throw Error('Your original is only available for this session. Download the JPG and keep both files.');
        newKey=r.id+'-crop-'+fileToken();
        if(!await putFile(newKey,blob))throw Error('Not enough local storage. Download the JPG instead.');
        if(!modal.open||r.cover!==before||byId(r.id)!==r||selected!==r.id)return;
        if(localStorage.getItem(KEY)!==savedRecords)throw Error('This desk changed in another tab. Reload before editing.');
        urls.set(newKey,URL.createObjectURL(blob));
        const copy={name:'cover.jpg',width:size,height:size/ratio,key:newKey,size:blob.size,mime:blob.type,original,enlarged};
        committed=commit(r,copy,close);
        if(!committed)throw Error('Could not save the copy. Download the JPG instead.');
        notify('JPG applied. Your original is available under Restore original.');
      }catch(e){
        error.textContent=e.message||'Could not make this copy. Try a smaller image.';
      }finally{
        if(!committed&&newKey)delFile(newKey);
        if(modal.open){
          canvas.style.pointerEvents='';
          for(const control of [...buttons,zoom,x,y])control.disabled=false;
          x.disabled=w-crop.width<.01;y.disabled=h-crop.height<.01;
        }
      }
    }
    buttons[1].disabled=buttons[2].disabled=false;
    buttons[1].onclick=()=>makeCopy(false);
    buttons[2].onclick=()=>makeCopy(true);
  }
  return {open,restore};
})();
