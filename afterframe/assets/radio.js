// The media graph outlives desk, gallery and inspector renders.
function createStudioRadio(){
  const player = new Audio();
  player.preload = 'none';
  const room = $('#listening');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const clock = seconds => Math.floor(seconds/60)+':'+String(Math.floor(seconds%60)).padStart(2,'0');
  const cover = r => r && coverSrc(r) || 'assets/favicon.svg';
  const glyph = (path,size=20) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="${path}"/></svg>`;
  const toggle = `<span class="start">${icon('play',18)}</span><span class="halt">${icon('pause',18)}</span>`;
  const expand = glyph('M14 4h6v6M20 4l-7 7M10 20H4v-6m0 6 7-7',16);
  const step = glyph('M5 5v14l11-7zM19 5v14');
  let tracks=[], current, sourceKey, objectURL, intent=0, pendingPlay=false;
  let context, analyser, gain, samples, seekTo=0, volume=.8, muted=false;
  let frame, lastDraw=0, power=0, visual, print;

  function mini(){
    return `<div class="radio-mini" role="group" aria-label="Studio Radio">
      <button class="radio-toggle" data-radio="toggle" aria-label="Play radio">${toggle}</button>
      <button class="tune-in" data-radio="expand" aria-haspopup="dialog" title="Studio Radio">
        <span class="sr-only">Expand </span>
        <span class="station-copy"><span class="mono">Studio Radio</span> <b></b></span>
        <canvas width="164" height="64" aria-hidden="true"></canvas>
        <span class="radio-symbol">${glyph('M2 10v4m4-7v10m4-14v18m4-14v10m4-8v6m4-5v4',22)}</span>${expand}
      </button>
    </div>`;
  }
  function trackButton(r){
    return `<button class="listen-work radio-toggle" data-radio="track" data-track="${esc(r.id)}" aria-label="Play ${esc(r.title)}">${toggle}</button>`;
  }

  room.innerHTML=`<div class="wrap">
    <header class="station-head">
      <h2 id="station-name"><img src="assets/favicon.svg" alt="">Studio Radio<span>.</span></h2>
      <button data-radio="collapse" autofocus aria-label="Minimize Studio Radio">Minimize ${glyph('M4 12h16')}</button>
    </header>
    <div class="turntable">
      <div class="record" aria-hidden="true"><div class="vinyl"><img alt=""></div>
        ${studioMotion.orbits?.()||''}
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
    seek.max=length;
    seek.value=seconds;
    seek.setAttribute('aria-valuetext',clock(seconds)+' of '+clock(length));
    seek.style.setProperty('--elapsed',(length?seconds/length*100:0)+'%');
    $('#radio-time').textContent=clock(seconds);
    $('#radio-length').textContent=clock(length);
  }
  function levels(){
    const value=muted?0:volume;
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
    if(key!==sourceKey||current?.id!==r?.id)unload();
    sourceKey=key;
    current=r;
  }
  function sync(){
    tracks=data.filter(r=>r.type==='Song'&&(r.media?.key||r.media?.src)).sort(byDate);
    choose(tracks.find(r=>r.id===current?.id)||tracks.find(r=>!past(r))||tracks[0]);
    if(room.open)queue();
  }
  async function play(){
    if(!current||blocked())return;
    const ticket=++intent;
    const video=$('#teaser-video');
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
      message.textContent='Playback failed. Check the audio master in Preflight.';
      if(!room.open)notify(message.textContent);
      refresh();
    }
  }
  function queue(){
    $('.tracks',room).innerHTML=tracks.map((r,i)=>`
      <button data-radio="track" data-track="${esc(r.id)}">
        <span class="sr-only"></span>
        <span class="mono">${String(i+1).padStart(2,'0')}</span>
        <img alt="" loading="lazy" src="${esc(cover(r))}">
        <span><b>${esc(r.title)}</b><small>${esc(r.artist||'Independent')}</small></span>
        <span class="mono">${clock(r.media.duration||0)}</span>${toggle}
      </button>`).join('');
  }
  function refresh(){
    const active=playing();
    const title=current?.title||'No songs yet';
    for(const mini of $$('.radio-mini')){
      $('b',mini).textContent=title;
      const expand=$('.tune-in',mini);
      expand.title=blocked()?'Radio paused during Teaser Studio playback':'Studio Radio · '+title;
      expand.disabled=blocked();
      mini.classList.toggle('broadcast',active);
    }
    for(const button of $$('[data-radio=toggle],[data-radio=track]')){
      const id=button.dataset.track;
      const track=id?byId(id):current;
      const selected=!!track&&track.id===current?.id;
      const live=selected&&active;
      button.classList.toggle('broadcast',live);
      const verb=live?'Pause ':'Play ';
      if(button.closest('.tracks'))$('.sr-only',button).textContent=verb;
      else button.setAttribute('aria-label',verb+(track?.title||'radio'));
      button.disabled=!track||blocked();
      if(id)button.setAttribute('aria-current',String(selected));
    }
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
      $('.performer',room).textContent=current?(current.artist||'Independent'):'Add a song master in Preflight to listen here.';
      for(const button of $$('[data-radio=next],[data-radio=prev]'))button.disabled=tracks.length<2||blocked();
      seek.disabled=!current;
      position();
    }
    animate();
  }

  // A single analyser drives the visible scope and artwork. It never enters
  // the Teaser Studio audio graph or its recording stream.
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
    if(!visual||motion.matches||document.hidden||!analyser||player.paused||muted||!volume)return;
    const c=visual.getContext('2d');
    if(!c)return;
    const w=visual.width,h=visual.height;
    function trace(now){
      frame=requestAnimationFrame(trace);
      if(now-lastDraw<32)return;
      lastDraw=now;
      analyser.getByteTimeDomainData(samples);
      let energy=0;
      c.clearRect(0,0,w,h);
      c.lineWidth=room.open?3:2.6;
      c.strokeStyle=room.open?'#ffa38c':'#ff826c';
      c.beginPath();
      const stride=room.open?3:12;
      for(let i=0;i<samples.length;i+=stride){
        const amplitude=(samples[i]-128)/128;
        energy+=amplitude*amplitude;
        c.lineTo(w*i/samples.length,h*(.5+Math.max(-.48,Math.min(.48,amplitude*1.3))));
      }
      c.stroke();
      power=power*.8+.2*Math.min(1,Math.sqrt(energy*stride/samples.length)*6);
      print?.style.setProperty('--pulse',power.toFixed(3));
    }
    frame=requestAnimationFrame(trace);
  }
  document.addEventListener('click',event=>{
    const button=event.target.closest('[data-radio]');
    if(!button||button.disabled)return;
    const action=button.dataset.radio;
    if(action==='expand'){
      const art=overlay.firstElementChild?
        (current?.id===selected?studioMotion.detailArt():null):studioMotion.deskArt(current?.id);
      const from=studioMotion.artwork(art);
      queue();
      room.showModal();
      room.scrollTop=0;
      refresh();
      studioMotion.listening?.(false,from);
    }else if(action==='collapse')room.close();
    else if(action==='mute'){
      muted=!muted;
      if(!muted&&!volume)volume=.8;
      levels();
    }else if(action==='next'||action==='prev'){
      const offset=action==='next'?1:-1;
      const resume=playing();
      choose(tracks[(tracks.indexOf(current)+offset+tracks.length)%tracks.length]);
      refresh();
      studioMotion.listening?.(true);
      if(resume)play();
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
  player.addEventListener('timeupdate',()=>{if(room.open)position()});
  player.addEventListener('ended',()=>{seekTo=0;refresh()});
  player.addEventListener('pause',refresh);
  player.addEventListener('playing',refresh);
  document.addEventListener('play',event=>{
    if(event.target.id==='teaser-video')pause();
  },true);
  room.addEventListener('close',refresh);
  motion.addEventListener('change',animate);
  document.addEventListener('visibilitychange',animate);
  levels();
  return {sync,mini,trackButton,refresh,pause};
}
