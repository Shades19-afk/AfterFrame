// The workspace catalog is independent of the desk's filters and selection.
const releaseSwitcher=(()=>{
  const catalog=()=>[...data].sort((a,b)=>Number(isSample(a))-Number(isSample(b))||byDate(a,b));
  const origin=r=>isSample(r)?'Fictional sample':'Your release';
  const readiness=r=>checks(r).filter(c=>c.ok).length+'/3 checks';
  function art(r){
    const src=coverSrc(r);
    return src?`<img class="switch-art" src="${esc(src)}" alt="" loading="lazy">`:
      `<span class="switch-art">${icon(r.type==='Song'?'music':'film')}</span>`;
  }
  function html(r){
    const status=r.released?'Published':overdue(r)?'Overdue, unpublished':'Unpublished';
    return `<div class="detail-title release-switcher">
      <div class="switch-current">
        ${art(r)}
        <div class="switch-copy">
          <div class="mono">${isSample(r)?'<span class="qualifier">Fictional </span>sample':'Your release'} <span class="release-id">/ ${esc(r.id)}</span> · ${r.type}</div>
          <h2 id="switch-title" title="${esc(r.title)}">${titleWords(r.title)}</h2>
          <p>${esc(r.artist||'Independent')} · ${fmt(r.date,{day:'numeric',month:'short',year:'numeric'})}</p>
        </div>
        <button id="switch-open" aria-haspopup="dialog" aria-label="Switch release, ${esc(r.title)}, ${origin(r)}, ${r.type}, ${readiness(r)}, ${status}" title="Switch release">${icon('chevron')}</button>
      </div>
      <div class="switch-steps">
        <button data-step-release="-1" aria-label="Previous release" aria-describedby="switch-title switch-status" title="Previous release">${icon('chevron')}</button>
        <button data-step-release="1" aria-label="Next release" aria-describedby="switch-title switch-status" title="Next release">${icon('chevron')}</button>
      </div>
      <div class="switch-status" id="switch-status">${tag(r)}<span>${readiness(r)}${r.released?'':' · '+status}</span></div>
      ${btn('Back','close','arrow','back')}
    </div>`;
  }

  function open(){
    const trigger=$('#switch-open'),rect=trigger.closest('.switch-current').getBoundingClientRect();
    const dialog=document.createElement('dialog');
    dialog.id='switch-menu';
    dialog.setAttribute('aria-label','Switch release');
    dialog.style.setProperty('--anchor-x',rect.left+'px');
    dialog.style.setProperty('--anchor-y',Math.max(12,rect.bottom+6)+'px');
    dialog.innerHTML=`<div class="switch-search">${icon('search')}
      <input type="search" autocomplete="off" autofocus aria-label="Search releases" placeholder="Search title, artist or ID">
      <button aria-label="Close release selector">${icon('close')}</button></div>
      <div role="status" class="sr-only"></div><div class="switch-results"></div>`;
    // Use the active atmosphere even when the studio itself uses dark controls.
    overlay.append(dialog);
    const search=$('input',dialog),list=$('.switch-results',dialog),all=catalog();
    function filter(){
      const query=search.value.trim().toLowerCase();
      const rows=all.filter(r=>[r.title,r.artist,r.id,r.type,origin(r)].join(' ').toLowerCase().includes(query));
      $('[role=status]',dialog).textContent=rows.length+' matching releases';
      list.innerHTML=rows.map((r,i)=>`
        ${!i||isSample(rows[i-1])!==isSample(r)?`<div class="mono">${isSample(r)?'Fictional samples':'Your releases'}</div>`:''}
        <button data-release="${esc(r.id)}" aria-current="${selected===r.id}">
          ${art(r)}
          <span><span class="sr-only">${origin(r)} </span><strong>${esc(r.title)}</strong>
            <small>${esc(r.artist||'Independent')} · ${fmt(r.date)} · ${esc(r.id)}</small>
            <small>${r.type} · ${readiness(r)} · ${r.released?'Published':state(r)+' · Unpublished'}</small>
          </span>${selected===r.id?icon('check'):''}
        </button>`).join('')||'<p>No matching releases</p>';
      list.scrollTop=0;
    }
    search.oninput=filter;
    dialog.onclose=()=>{
      dialog.remove();
      if(trigger.isConnected)trigger.focus({preventScroll:true});
    };
    dialog.onclick=e=>{
      const row=e.target.closest('[data-release]');
      if(row)select(row.dataset.release,trigger,studioMotion.artwork($('img',row)));
      else if(e.target===dialog||e.target.closest('button'))dialog.close();
    };
    dialog.onkeydown=e=>{
      if(e.isComposing||e.metaKey||e.ctrlKey||e.altKey)return;
      const buttons=$$('button',list),i=buttons.indexOf(e.target);
      if(e.key==='Enter'&&e.target===search){e.preventDefault();buttons[0]?.click();return}
      if(!buttons.length||!['ArrowDown','ArrowUp','Home','End'].includes(e.key))return;
      if(i<0&&['Home','End'].includes(e.key))return;
      e.preventDefault();
      if(i===0&&e.key==='ArrowUp')return search.focus();
      const next=e.key==='Home'?0:e.key==='End'?buttons.length-1:
        e.key==='ArrowDown'?(i+1)%buttons.length:i<0?buttons.length-1:i-1;
      buttons[next].focus();
    };
    filter();
    dialog.showModal();
    $('[aria-current=true]',list)?.scrollIntoView({block:'nearest'});
  }

  function select(id,control,from){
    const menu=$('#switch-menu');
    if(id===selected)return menu?.close();
    const next=byId(id);
    if(!next||!canLeaveWorkspace())return;
    menu?.close();
    selected=id;
    renderDrawer(false,{from,step:control.dataset.stepRelease});
  }
  function mount(){
    const root=$('.release-switcher');
    $('#switch-open').onclick=open;
    for(const button of $$('[data-step-release]',root)){
      button.onclick=()=>{
        const rows=catalog(),i=rows.findIndex(r=>r.id===selected);
        select(rows[(i+Number(button.dataset.stepRelease)+rows.length)%rows.length].id,button);
      };
    }
    root.onkeydown=e=>{
      if(e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||e.target.closest('.back'))return;
      if(!['ArrowLeft','ArrowRight','ArrowDown'].includes(e.key))return;
      e.preventDefault();
      (e.key==='ArrowDown'?$('#switch-open'):$('[data-step-release="'+(e.key==='ArrowRight'?1:-1)+'"]')).click();
    };
  }
  function lock(busy){
    for(const b of $$('#switch-open,[data-step-release]'))b.disabled=busy||data.length<2;
  }
  return {html,mount,lock};
})();
