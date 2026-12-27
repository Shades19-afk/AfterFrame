// The media graph outlives desk, gallery and inspector renders.
function createStudioRadio(){
  const trimDb={'assets/redline.mp3':-3.4,'assets/after-hours.mp3':-2.5};
  const player = new Audio();
  player.preload = 'none';
  const room = $('#listening');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const clock = seconds => Math.floor(seconds/60)+':'+String(Math.floor(seconds%60)).padStart(2,'0');
  const cover = r => r && coverSrc(r) || 'assets/favicon.svg';
  const glyph = (path,size=20) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="${path}"/></svg>`;
  const toggle = `<span class="start">${icon('play',18)}</span><span class="halt">${icon('pause',18)}</span>`;
  const listIcon = glyph('M4 6h1m4 0h11M4 12h1m4 0h11M4 18h1m4 0h11',18);
  const step = glyph('M5 5v14l11-7zM19 5v14');
  let tracks=[], current, sourceKey, objectURL, intent=0, pendingPlay=false;
  let context, analyser, gain, samples, seekTo=0, volume=.8, muted=false;
  let frame, lastDraw=0, power=0, visual, print, spectrum;
  const compact = matchMedia('(max-width:820px), (pointer:coarse)');

  function mini(){
    return `<div class="radio-mini" role="group" aria-label="Studio Radio">
      <button class="tune-in" data-radio="expand" aria-haspopup="dialog">
        <i class="micro-vinyl" aria-hidden="true"><img alt=""></i>
        <span class="station-copy"><strong>Studio Radio</strong> <small aria-live="polite"></small></span>
        <canvas width="108" height="72" aria-hidden="true"></canvas>
      </button>
      <button data-radio="prev" aria-label="Previous track" title="Previous track">${step}</button>
      <button class="radio-toggle" data-radio="toggle">${toggle}</button>
      <button data-radio="next" aria-label="Next track" title="Next track">${step}</button>
      <button data-radio="list" aria-expanded="false" aria-label="Track list" title="Track list">${listIcon}</button>
      <div class="mini-queue" role="group" aria-label="Available tracks" hidden></div>
    </div>`;
  }
  function trackButton(r){
    return `<button class="listen-work radio-toggle" data-radio="track" data-track="${esc(r.id)}" aria-label="Play ${esc(r.title)}">${toggle}</button>`;
  }

  room.innerHTML=`<div class="room-fill" aria-hidden="true"></div><div class="wrap">
    <header class="station-head">
      <h2 id="station-name"><img src="assets/favicon.svg" alt="">Studio Radio<span>.</span></h2>
      <button data-radio="collapse" autofocus aria-label="Minimize Studio Radio">Minimize ${glyph('M4 12h16')}</button>
    </header>
    <div class="turntable">
      <div class="record" aria-hidden="true"><div class="vinyl"><img alt=""></div>
        ${studioMotion.orbits?.()||''}
        <canvas class="spectrum"></canvas>
        <div class="sleeve"><img alt=""></div>
      </div>
      <section class="transport" aria-label="Now playing">
        <div class="mono on-air"></div>
        <h3></h3><p class="performer"></p>
        <div class="scrub">
          <canvas width="1100" height="144" aria-hidden="true"></canvas>
          <input type="range" id="radio-seek" min="0" max="1" step=".1" value="0" aria-label="Seek in track">
        </div>
        <div class="readout mono"><span id="radio-time"></span><span id="radio-length"></span></div>
        <div class="transport-row">
          <button data-radio="prev" aria-label="Previous track">${step}</button>
          <button data-radio="toggle" class="radio-toggle" aria-label="Play radio">${toggle}</button>
          <button data-radio="next" aria-label="Next track">${step}</button>
          <button data-radio="mute" aria-label="Mute radio"></button>
          <input type="range" id="radio-volume" min="0" max="100" value="80" aria-label="Radio volume">
        </div>
      </section>
    </div>
    <div id="station-message" role="status"></div>
    <div class="station-queue"><h3 class="mono">Track list</h3><div class="tracks"></div></div>
  </div>`;
  const seek=$('#radio-seek'), loudness=$('#radio-volume');
  const mute=$('[data-radio=mute]'), message=$('#station-message');
  const playing=()=>pendingPlay||!player.paused;
  const duration=()=>Number.isFinite(player.duration)?player.duration:current?.media.duration||0;
  const blocked=()=>!!teaser?.run;
  function position(){
    const seconds=player.readyState?player.currentTime:seekTo;
    const length=duration();
    const elapsed=(length?seconds/length*100:0)+'%';
    for(const mini of $$('.radio-mini'))mini.style.setProperty('--elapsed',elapsed);
    if(!room.open)return;
    seek.max=length;
    seek.value=seconds;
    seek.setAttribute('aria-valuetext',clock(seconds)+' of '+clock(length));
    seek.style.setProperty('--elapsed',elapsed);
    const time=$('#radio-time'), total=$('#radio-length');
    if(time.textContent!==clock(seconds))time.textContent=clock(seconds);
    if(total.textContent!==clock(length))total.textContent=clock(length);
  }
  function levels(){
    // Match the bundled -18.5 LUFS demo. Keep user masters and the analyser untouched.
    const value=muted?0:volume*10**((trimDb[current?.media.src]||0)/20);
    player.muted=muted;
    if(gain)gain.gain.setTargetAtTime(value,context.currentTime,.012);
    else player.volume=value;
    loudness.value=volume*100;
    loudness.setAttribute('aria-valuetext',Math.round(volume*100)+' percent');
    mute.setAttribute('aria-label',muted?'Unmute radio':'Mute radio');
    mute.innerHTML=glyph('M3 9h4l5-4v14l-5-4H3z '+(muted?'M16 9l6 6m0-6-6 6':'M16 8q4 4 0 8M19 5q7 7 0 14'));
    animate();
  }
  function connect(){
    const AudioEngine=window.AudioContext||window.webkitAudioContext;
    if(context||!AudioEngine)return;
    context=new AudioEngine();
    analyser=context.createAnalyser();
    analyser.fftSize=1024;
    samples=new Uint8Array(analyser.fftSize);
    analyser.smoothingTimeConstant=.72;
    analyser.maxDecibels=-15;
    spectrum=new Uint8Array(analyser.frequencyBinCount);
    gain=context.createGain();
    gain.gain.value=muted?0:volume;
    context.createMediaElementSource(player).connect(analyser).connect(gain).connect(context.destination);
    player.volume=1;
    levels();
  }
  function pause(){
    intent++;
    pendingPlay=false;
    player.pause();
    refresh();
  }
  function unload(){
    intent++;
    pendingPlay=false;
    player.pause();
    player.removeAttribute('src');
    player.load();
    if(objectURL)URL.revokeObjectURL(objectURL);
    objectURL=null;
    seekTo=0;
    message.textContent='';
  }
  function choose(r){
    const key=r?.media.key||r?.media.src;
    const changed=key!==sourceKey;
    if(changed||current?.id!==r?.id)unload();
    sourceKey=key;
    current=r;
    if(changed)levels();
  }
  function sync(){
    const songs=data.filter(r=>r.type==='Song'&&(r.media?.key||r.media?.src)).sort(byDate);
    tracks=[...new Map(songs.map(r=>[r.id,r])).values()];
    const first=tracks.find(r=>!past(r))||tracks[0];
    choose(tracks.find(r=>r.id===current?.id)||first);
    if(room.open)queue();
  }
  function advance(offset,resume){
    if(tracks.length<2||blocked())return;
    const index=(tracks.indexOf(current)+offset+tracks.length)%tracks.length;
    choose(tracks[index]);
    refresh();
    if(room.open)studioMotion.listening?.(true);
    if(resume)play();
  }
  async function play(){
    if(!current||blocked())return;
    const ticket=++intent;
    const video=$('#teaser-video,.file-preview');
    if(video&&!video.paused)video.pause();
    pendingPlay=true;
    message.textContent='';
    refresh();
    try{
      connect();
      if(context)await context.resume();
      if(ticket!==intent||blocked())return;
      if(!player.hasAttribute('src')){
        const asset=current.media;
        if(asset.key){
          const file=await getFile(asset.key);
          if(intent!==ticket)return;
          if(!file)throw Error();
          player.src=objectURL=URL.createObjectURL(file);
        }else player.src=asset.src;
      }
      if(intent!==ticket||blocked())return;
      await player.play();
      if(intent!==ticket)return;
      pendingPlay=false;
      refresh();
    }catch{
      if(ticket!==intent)return;
      unload();
      message.textContent=current.media.src?'Could not load '+current.title+'. Check your connection and try again.':'Playback failed. Check the song file in the release checklist.';
      if(!room.open)notify(message.textContent);
      refresh();
    }
  }
  function queue(target=$('.tracks',room)){
    target.innerHTML=tracks.map((r,i)=>`
      <button data-radio="track" data-track="${esc(r.id)}">
        <span class="sr-only"></span>
        <span class="mono">${String(i+1).padStart(2,'0')}</span>
        <img alt="" loading="lazy" src="${esc(cover(r))}">
        <span><b>${esc(r.title)}</b><small>${isSample(r)?'Sample · ':''}${esc(r.artist||'Independent')}</small></span>
        <span class="mono">${clock(r.media.duration||0)}</span>${toggle}
      </button>`).join('');
  }
  function closeList(restore=false){
    const list=$('.mini-queue:not([hidden])');
    if(!list)return;
    const button=$('[data-radio=list]',list.parentElement);
    list.hidden=true;
    list.replaceChildren();
    button.setAttribute('aria-expanded','false');
    if(restore)button.focus({preventScroll:true});
  }
  function toggleList(button){
    const list=$('.mini-queue',button.parentElement);
    if(!list.hidden)return closeList(true);
    queue(list);
    list.hidden=false;
    button.setAttribute('aria-expanded','true');
    refresh();
    const selected=$('[aria-current=true]',list)||$('button',list);
    selected?.focus({preventScroll:true});
    if(selected)list.scrollTop=selected.offsetTop-(list.clientHeight-selected.offsetHeight)/2;
  }
  function dismissList(event){
    const mini=$('.mini-queue:not([hidden])')?.parentElement;
    if(mini&&!mini.contains(event.target))closeList();
  }
  document.addEventListener('pointerdown',dismissList);
  document.addEventListener('focusin',dismissList);
  document.addEventListener('keydown',event=>{
    const list=$('.mini-queue:not([hidden])');
    if(!list)return;
    if(event.key==='Escape'){
      event.preventDefault();
      event.stopPropagation();
      closeList(true);
    }else if(list.contains(event.target)&&['ArrowUp','ArrowDown','Home','End'].includes(event.key)){
      event.preventDefault();
      const items=$$('button',list);
      const next=items.indexOf(event.target)+(event.key==='ArrowUp'?-1:1);
      items[event.key==='Home'?0:event.key==='End'?items.length-1:(next+items.length)%items.length].focus();
    }
  },true);
  function refresh(){
    const active=playing();
    const title=current?.title||'No songs yet';
    for(const mini of $$('.radio-mini')){
      const label=$('small',mini);
      if(label.textContent!==title)label.textContent=title;
      const img=$('.micro-vinyl img',mini);
      if(img.getAttribute('src')!==cover(current))img.src=cover(current);
      const expand=$('.tune-in',mini);
      expand.title=blocked()?'Radio paused during Teaser Studio playback':'Open Studio Radio · '+title;
      expand.setAttribute('aria-label','Open Studio Radio '+title);
      expand.disabled=blocked();
      $('[data-radio=list]',mini).disabled=!tracks.length||blocked();
      mini.classList.toggle('broadcast',active);
    }
    for(const button of $$('[data-radio=toggle],[data-radio=track]')){
      const id=button.dataset.track;
      const track=id?tracks.find(r=>r.id===id):current;
      const selected=!!track&&track.id===current?.id;
      const live=selected&&active;
      button.classList.toggle('broadcast',live);
      const verb=live?'Pause ':'Play ';
      button.title=verb+(track?.title||'radio');
      if(button.closest('.tracks,.mini-queue'))$('.sr-only',button).textContent=verb;
      else button.setAttribute('aria-label',verb+(track?.title||'radio'));
      button.disabled=!track||blocked();
      if(id)button.setAttribute('aria-current',String(selected));
    }
    if(blocked())closeList();
    for(const button of $$('[data-radio=next],[data-radio=prev]'))button.disabled=tracks.length<2||blocked();
    position();
    room.classList.toggle('broadcast',active);
    if(room.open){
      const src=cover(current);
      for(const img of $$('.record img',room)){
        if(img.getAttribute('src')!==src)img.src=src;
      }
      $('.on-air',room).textContent=current?(active?'On air':'On deck')+'   /   '+current.id:'Studio Radio';
      const heading=$('.transport h3',room);
      if(heading.dataset.title!==title){
        heading.dataset.title=title;
        heading.innerHTML=titleWords(title);
      }
      $('.performer',room).textContent=current?(isSample(current)?'Sample · ':'')+(current.artist||'Independent'):'Add audio to a song in the release checklist.';
      seek.disabled=!current;
    }
    animate();
  }

  // Project the frequency bins onto the exposed arc of the record. Positions
  // are in units of 1/1000 of the record container, centred on the spindle.
  const scope=$('.spectrum',room);
  const ink=scope.getContext('2d');
  let phase=0, bass=0, presence=0, air=0;
  let arc=[],rings;
  function prepareScope(){
    const width=compact.matches?600:1100;
    if(scope.width!==width){
      scope.width=width;
      scope.height=Math.round(width*.92/1.14);
      const count=compact.matches?72:128;
      rings=compact.matches?7:12;
      arc=Array.from({length:count+1},(_,i)=>{
        const t=i/count, a=(t-.5)*4.1;
        return {a,x:Math.cos(a),y:Math.sin(a),ux:Math.cos((t-.5)*3.5),
          uy:Math.sin((t-.5)*3.5),frequency:45*270**t};
      });
    }
  }
  function band(low,high){
    const bin=analyser.fftSize/context.sampleRate;
    const start=Math.max(1,Math.round(low*bin)), end=Math.min(spectrum.length,Math.round(high*bin));
    let sum=0;
    for(let i=start;i<end;i++)sum+=spectrum[i]**2;
    return Math.sqrt(sum/Math.max(1,end-start))/255;
  }
  const light=$('#light');
  let signal,accent,radiant,lightTime=0;
  function recolor(){
    const colors=getComputedStyle(document.documentElement);
    signal=colors.getPropertyValue('--signal').trim()||'#ffa38c';
    accent=colors.getPropertyValue('--focus').trim()||'#aa392b';
    radiant=['opal','aurora','holographic'].includes(document.documentElement.dataset.atmosphere);
    light.removeAttribute('style');
  }
  function sample(dt){
    analyser.getByteFrequencyData(spectrum);
    const ease=1-Math.exp(-dt/125);
    bass+=(band(40,210)-bass)*ease;
    presence+=(band(210,2300)-presence)*ease;
    air+=(band(2300,11500)-air)*ease;
    phase+=dt*(.00032+.00056*bass);
  }
  function illuminate(now){
    if (!radiant || now-lightTime<125) return;
    lightTime=now;
    const surface=room.open?room:light;
    surface.style.setProperty('--intensity',(bass*.105).toFixed(3));
    surface.style.setProperty('--flow',(Math.sin(phase)*presence*9).toFixed(2)+'%');
    surface.style.setProperty('--glint',(air*.2).toFixed(3));
  }
  function equalizer(c){
    c.fillStyle=visual.closest('.studio')?signal:accent;
    for(let i=0;i<9;i++){
      const k=Math.max(1,Math.round(55*80**(i/8)*analyser.fftSize/context.sampleRate));
      const height=7+55*(spectrum[k]||0)/255;
      c.fillRect(12*i+2,(72-height)/2,7,height);
    }
  }
  function drawScope(){
    ink.resetTransform();
    ink.clearRect(0,0,scope.width,scope.height);
    const scale=scope.width/1140;
    ink.setTransform(scale,0,0,scale,650*scale,scope.height/2);
    const binScale=analyser.fftSize/context.sampleRate;
    // Individual frequency strokes are logarithmic, with bass at the top.
    ink.beginPath();
    for(const {ux,uy,frequency} of arc){
      const level=(spectrum[Math.round(frequency*binScale)]||0)/255;
      const length=3+level**2*62;
      ink.moveTo(338*ux,338*uy);
      ink.lineTo((338-length)*ux,(338-length)*uy);
    }
    ink.lineWidth=2;
    ink.strokeStyle=signal;
    ink.stroke();
    // Radial sections of a twisting ribbon. The midrange bends the mesh
    // while low frequencies expand its radius and high frequencies light it.
    const twist=phase*1.7;
    for(let j=0;j<rings;j++){
      const v=j/(rings-1);
      ink.beginPath();
      for(const {a,x,y} of arc){
        const fold=Math.sin(a*3+twist+v*2.7);
        const r=386+20*bass+(v-.5)*32+fold*(10+presence*34)+
          Math.sin(5*a-phase+v*4)*8;
        ink.lineTo(r*x,r*y);
      }
      ink.globalAlpha=j===0 ? .88 : .16+v*.25+air*.32;
      ink.strokeStyle=j===0?signal:'#ceeceb';
      ink.lineWidth=j===0?2:1.25;
      ink.stroke();
    }
    ink.globalAlpha=1;
    for(let i=0;i<3;i++){
      const a=(phase*(1+i*.21)+2.1*i)%(2*Math.PI)-Math.PI;
      const radius=361+i*36;
      ink.beginPath();
      ink.arc(0,0,radius,a-.44,a);
      ink.lineWidth=1.6;
      ink.strokeStyle=i===1?'#fff5df':signal;
      ink.stroke();
      ink.beginPath();
      ink.arc(radius*Math.cos(a),radius*Math.sin(a),4+bass*3,0,Math.PI*2);
      ink.fillStyle=ink.strokeStyle;
      ink.fill();
    }
  }

  // Only sample the radio graph while a visible surface needs it.
  let inView=true, watched;
  const visibility=window.IntersectionObserver && new IntersectionObserver(entries=>{
    for(const entry of entries){
      if(entry.target!==watched||entry.isIntersecting===inView)continue;
      inView=entry.isIntersecting;
      animate();
    }
  });
  function animate(){
    cancelAnimationFrame(frame);
    if(visual)visual.getContext('2d')?.clearRect(0,0,visual.width,visual.height);
    print?.style.removeProperty('--pulse');
    visual=room.open?$('.scrub canvas'):$('.drawer .radio-mini canvas')||$('.radio-mini canvas');
    print=null;
    if(room.open)print=$('.record');
    else if(!overlay.firstElementChild){
      print=$$('.listen-work').find(b=>b.dataset.track===current?.id)?.closest('.work');
      if(!print&&$('.hero-art')?.dataset.art===current?.id)print=$('.hero-visual');
    }
    const surface=room.open?$('.turntable'):visual?.closest('.radio-mini');
    if(watched!==surface){
      visibility?.disconnect();
      watched=surface;
      inView=true;
      if(surface)visibility?.observe(surface);
    }
    const active=!!(visual && inView && !motion.matches && !document.hidden && analyser &&
      !player.paused && !player.ended && !muted && volume && !blocked());
    room.classList.toggle('reactive',active&&room.open);
    for(const mini of $$('.radio-mini'))mini.classList.toggle('reactive',active&&!room.open&&mini.contains(visual));
    if(!active || room.open || overlay.firstElementChild)light.removeAttribute('style');
    if(!active){
      for(const prop of ['--intensity','--flow','--glint'])room.style.removeProperty(prop);
      return;
    }
    if(!signal)recolor();
    const c=visual.getContext('2d');
    if(!c)return;
    if(room.open && ink)prepareScope();
    const w=visual.width,h=visual.height;
    function trace(now){
      frame=requestAnimationFrame(trace);
      const dt=now-lastDraw;
      if(dt<(compact.matches?40:32))return;
      lastDraw=now;
      sample(Math.min(66,dt));
      c.clearRect(0,0,w,h);
      if(room.open || !overlay.firstElementChild)illuminate(now);
      if(!room.open){
        equalizer(c);
        print?.style.setProperty('--pulse',bass.toFixed(3));
        return;
      }
      analyser.getByteTimeDomainData(samples);
      let energy=0;
      c.lineWidth=3;
      c.strokeStyle=signal;
      c.beginPath();
      const stride=3;
      for(let i=0;i<samples.length;i+=stride){
        const amplitude=(samples[i]-128)/128;
        energy+=amplitude*amplitude;
        c.lineTo(w*i/samples.length,h*(.5+Math.max(-.48,Math.min(.48,amplitude*1.3))));
      }
      c.stroke();
      power=power*.8+.2*Math.min(1,Math.sqrt(energy*stride/samples.length)*6);
      if(ink)drawScope();
      print?.style.setProperty('--pulse',power.toFixed(3));
    }
    lastDraw=0;
    trace(performance.now());
  }
  compact.addEventListener('change',animate);
  let opener;
  function deskCover(){
    return overlay.firstElementChild?
      (current?.id===selected?studioMotion.detailArt():null):studioMotion.deskArt(current?.id);
  }
  function minimize(){
    if(studioMotion.minimize)studioMotion.minimize(room,opener,deskCover());
    else room.close();
    animate();
  }
  room.addEventListener('cancel',event=>{event.preventDefault();minimize()});
  // Allocate the backing store outside the first play gesture.
  if(window.requestIdleCallback)requestIdleCallback(()=>{
    if(!room.open && !motion.matches && !blocked() && ink)prepareScope();
  });
  document.addEventListener('click',event=>{
    const button=event.target.closest('[data-radio]');
    if(!button||button.disabled)return;
    const action=button.dataset.radio;
    if(action==='list')return toggleList(button);
    closeList(!!button.closest('.mini-queue'));
    if(action==='expand'){
      opener=button;
      const disc=$('.micro-vinyl',button.closest('.radio-mini')).getBoundingClientRect();
      room.style.setProperty('--origin',(disc.left+disc.width/2)+'px '+(disc.top+disc.height/2)+'px');
      const from=studioMotion.artwork(deskCover());
      queue();
      room.showModal();
      room.scrollTop=0;
      refresh();
      studioMotion.listening?.(false,from,disc);
    }else if(action==='collapse')minimize();
    else if(action==='mute'){
      muted=!muted;
      if(!muted&&!volume)volume=.8;
      levels();
    }else if(action==='next'||action==='prev'){
      advance(action==='next'?1:-1,playing());
    }else{
      const id=button.dataset.track;
      const changing=id&&id!==current?.id;
      if(changing){
        choose(tracks.find(r=>r.id===id));
      }
      if(playing())pause();
      else play();
      if(changing&&room.open)studioMotion.listening?.(true);
    }
  });
  seek.addEventListener('input',()=>{
    seekTo=Number(seek.value);
    if(player.readyState)player.currentTime=seekTo;
    position();
  });
  loudness.addEventListener('input',()=>{
    volume=Number(loudness.value)/100;
    muted=!volume;
    levels();
  });
  player.addEventListener('loadedmetadata',()=>{
    if(seekTo)player.currentTime=Math.min(seekTo,duration());
    position();
  });
  player.addEventListener('timeupdate',position);
  player.addEventListener('ended',()=>{
    seekTo=0;
    if(player.ended&&tracks.length>1&&!blocked())advance(1,true);
    else refresh();
  });
  player.addEventListener('pause',refresh);
  player.addEventListener('playing',refresh);
  document.addEventListener('play',event=>{
    if(event.target.matches?.('#teaser-video,.file-preview'))pause();
  },true);
  room.addEventListener('close',refresh);
  motion.addEventListener('change',animate);
  document.addEventListener('visibilitychange',animate);
  levels();
  return {sync,mini,trackButton,refresh,pause,recolor};
}
