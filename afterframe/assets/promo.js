// The format picker never recreates the video session or its audio graph.
const promoKit=(()=>{
  function html(r){
    const formats=r.type==='Song'?[['video','15 s teaser']]:[];
    formats.push(['square','Square post'],['story','Story']);
    return `<div class="promo-picker" role="group" aria-label="Promo format">
      ${formats.map(([key,label],i)=>`<button data-format="${key}" aria-pressed="${!i}">${label}</button>`).join('')}
    </div>
    <section class="promo-print" hidden aria-label="Promotional image">
      <div><canvas id="promo-preview" aria-label="Release announcement preview"></canvas></div>
      <div><div class="mono">03 / Promote your release</div>
      <h3></h3><p class="print-size"></p>
      <p>Uses your cover, artist, title and date. Check the preview before sharing.</p>
      <button class="btn primary" type="button" disabled>${icon('download')} Download PNG</button>
      <p role="status"></p></div>
    </section>`;
  }

  function draw(canvas,r,image,story){
    const w=canvas.width=1080,h=canvas.height=story?1920:1080;
    const c=canvas.getContext('2d'),ink='#101616',ivory='#fff8ed',accent='#ff9a7e';
    const margin=74;
    c.fillStyle=ink;c.fillRect(0,0,w,h);
    if(story||r.type==='Film'){
      // Keep the entire frame in view for a wide film still.
      const area=story?1080:575;
      const scale=Math.min(w/image.naturalWidth,area/image.naturalHeight);
      const iw=image.naturalWidth*scale,ih=image.naturalHeight*scale;
      c.drawImage(image,(w-iw)/2,(story?233:0)+(area-ih)/2,iw,ih);
    }else{
      coverFit(c,image,0,0,w,h);
      const shade=c.createLinearGradient(0,240,0,h);
      shade.addColorStop(0,'#10161600');shade.addColorStop(.54,'#101616e5');shade.addColorStop(1,ink);
      c.fillStyle=shade;c.fillRect(0,0,w,h);
    }
    const baseline=story?h-220:h-76;
    const mono=()=>{c.font='500 30px "IBM Plex Mono",monospace';c.letterSpacing='1.6px'};
    const label=(r.type==='Song'?'SONG':'FILM')+(r.released?' / OUT NOW':' / NEW RELEASE');
    mono();
    c.fillStyle=ink;
    c.fillRect(margin-18,story?108:54,c.measureText(label).width+94,68);
    c.fillStyle=accent;c.fillRect(margin,story?132:78,20,20);
    c.fillStyle=ivory;c.fillText(label,margin+42,story?153:99);
    c.fillStyle=accent;
    c.fillText(fmt(r.date,{day:'numeric',month:'long',year:'numeric'}).toUpperCase(),margin,baseline,w-2*margin);
    const {lines,size}=titleLayout(c,r.title);
    const factor=Math.min(1.52,(story?277:244)/(lines.length*size*1.02));
    const px=size*factor;
    c.fillStyle=ivory;c.font=`800 ${px}px Manrope,sans-serif`;c.letterSpacing=-px*.052+'px';
    const top=baseline-96-(lines.length-1)*px*1.02;
    lines.forEach((s,i)=>c.fillText(s,margin,top+i*px*1.02,w-2*margin));
    c.font='650 40px Manrope,sans-serif';c.letterSpacing='0px';
    c.fillText(r.artist||'Independent',margin,top-px-18,w-2*margin);
  }

  function mount(r){
    const panel=$('.promo-print');
    if(!panel)return;
    const buttons=$$('[data-format]'),canvas=$('canvas',panel),save=$('button',panel);
    const message=$('[role=status]',panel),video=$('.teaser-studio');
    let mode,revision=0;
    async function choose(key){
      if(key===mode||teaser?.run)return;
      mode=key;
      const current=++revision;
      for(const b of buttons)b.setAttribute('aria-pressed',String(b.dataset.format===key));
      if(video)video.hidden=key!=='video';
      panel.hidden=key==='video';
      if(panel.hidden)return;
      $('#teaser-video')?.pause();
      const story=key==='story';
      $('h3',panel).textContent=story?'Release story':'Square announcement';
      $('.print-size',panel).textContent=story?'1080 × 1920 · PNG':'1080 × 1080 · PNG';
      save.disabled=true;
      canvas.style.visibility='hidden';
      message.textContent='Preparing image…';
      try{
        const image=new Image();
        image.src=coverSrc(r);
        await Promise.all([image.decode(),document.fonts.load('800 100px Manrope'),document.fonts.load('500 30px "IBM Plex Mono"')]);
        if(!panel.isConnected||current!==revision)return;
        draw(canvas,r,image,story);
        canvas.style.visibility='visible';
        message.textContent='';
        save.disabled=false;
      }catch{
        if(current===revision)message.textContent='Unable to prepare the image. Check your artwork and try again.';
      }
    }
    for(const b of buttons)b.onclick=()=>choose(b.dataset.format);
    save.onclick=()=>{
      const name=mode;
      canvas.toBlob(blob=>{
        if(blob)downloadCopy(r,name+'.png',blob);
        else message.textContent='Image export failed. Try again in another browser.';
      },'image/png');
    };
    choose(buttons[0].dataset.format);
  }
  return {html,mount};
})();
