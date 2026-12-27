// Only store changes to suggestions. Moving a release shifts untouched dates.
const releasePlan=(()=>{
  const steps=[
    ['recording',-42,'Finish the song','Finish the film and sound mix'],
    ['artwork',-35,'Prepare square cover art','Prepare wide artwork and stills'],
    ['delivery',-28,'Submit to your distributor','Check festival dates and submit your film'],
    ['pitch',-14,'Pitch an unreleased track for playlists',null],
    ['promotion',-10,'Prepare your promo video and images','Prepare your trailer and press images'],
    ['announce',-7,'Announce the release','Announce the screening or premiere'],
    ['launch',0,'Release day · check the listening link','Release day · check the viewing link'],
    ['follow',7,'Share a follow-up with listeners','Share a follow-up with viewers']
  ];
  function schedule(r){
    const today=day();
    return steps.flatMap(([id,offset,song,film])=>{
      const label=r.type==='Song'?song:film;
      if(!label)return [];
      const custom=r.roadmap?.[id]||{};
      const ms=Date.parse(r.date)+offset*86400000;
      const suggested=new Date(Math.min(Date.parse('9999-12-31'),Math.max(Date.parse('0001-01-01'),ms))).toISOString().slice(0,10);
      const fixed=id!=='launch'&&validDate(custom.date);
      const date=fixed?custom.date:suggested;
      const status=custom.done?'Done':custom.skip?'Skipped':date<today?'Overdue':date===today?'Today':'Upcoming';
      return [{id,date,label,title:custom.title||label,status,fixed,suggested,done:!!custom.done,skip:!!custom.skip}];
    }).sort((a,b)=>a.date.localeCompare(b.date));
  }
  function row(task){
    const {id,date,title,status,done,skip,fixed}=task;
    return `<li data-step-id="${id}" data-state="${status}">
      <label><input type="checkbox" ${done?'checked':''} aria-label="${esc(title)}" aria-describedby="due-${id}">
        <span><strong>${esc(title)}</strong>
        <small id="due-${id}"><b>${status}</b> · <time datetime="${date}">${fmt(date)}</time>${fixed?' · Fixed':''}</small></span>
      </label>
      <button type="button" data-task="edit" aria-label="Edit ${esc(title)}">Edit</button>
    </li>`;
  }
  const link=(url,title)=>`<a href="${url}" target="_blank" rel="noopener noreferrer">${title} ↗</a>`;
  function guidance(r){
    if(r.type==='Film')return `Festival deadlines vary. Check eligibility and dates on the listing before announcing a premiere. ${link('https://filmfreeway.com/articles/film-fest-submission-checklist/','FilmFreeway checklist')}`;
    return `${link('https://support.distrokid.com/hc/en-us/articles/52677658186003-How-to-Release-Music-on-DistroKid-Step-by-Step-for-New-Members','DistroKid')} recommends about four weeks for a coordinated release. Check your distributor’s timing and scheduling options.
      ${link('https://artists.spotify.com/en/new-releases','Spotify for Artists')} suggests pitching an unreleased track two weeks ahead. Placement is never guaranteed.`;
  }
  function paint(root,r,expanded){
    const list=schedule(r),active=list.filter(t=>!t.skip),next=active.find(t=>!t.done);
    const completed=active.filter(t=>t.done).length;
    root.innerHTML=`<div class="road-head"><h3>Release roadmap</h3><span>${completed} of ${active.length} done</span></div>
      <p class="small">${expanded?'Suggested dates move with your release. Dates you set stay fixed. Tick tasks yourself or skip any that don’t apply.':'Optional plan · Tick each task when you finish it.'}</p>
      <ol>${expanded?list.map(row).join(''):next?row(next):''}</ol>
      ${!next&&!expanded?'<p>Nothing left on your plan.</p>':''}
      <button class="road-link" data-task="toggle" aria-expanded="${expanded}">${expanded?'Show next task only':'View full roadmap'} ${icon('chevron',14)}</button>
      ${expanded?`<div class="road-guide"><p class="small">${guidance(r)}</p>
      <button class="road-link" data-task="calendar" ${next?'':'disabled'}>Download open tasks (.ics) ${icon('download',14)}</button>
      <small>One-time calendar copy. Later changes stay here.</small></div>`:''}`;
  }
  function edit(item,task){
    item.innerHTML=`<form class="form-grid task-edit">
      <label class="full">Task<input name="title" required maxlength="100" value="${esc(task.title)}"></label>
      ${task.id==='launch'?'<small class="full">Use Edit details to change release day.</small>':
        `<label class="full">Due date<input name="due" type="date" min="0001-01-01" max="9999-12-31" required value="${task.date}"></label>
        <button type="button" data-task="suggest" class="road-link full">Use suggested date · ${fmt(task.suggested)}</button>`}
      <div class="full"><button class="btn primary" type="submit">Save</button>
      <button type="button" data-task="cancel">Cancel</button>
      <button type="button" data-task="skip">${task.skip?'Restore task':'Skip task'}</button></div>
    </form>`;
    for(const control of item.closest('#roadmap').querySelectorAll('input[type=checkbox],[data-task=toggle],[data-task=edit],[data-task=calendar]')){
      control.disabled=true;
    }
    const form=$('form',item);
    form.elements.title.focus();
    form.oninput=e=>{
      e.target.setCustomValidity('');
      if(e.target.name==='due')form.dataset.fixed='true';
    };
  }
  function mount(r){
    const root=$('#roadmap');
    if(!root)return;
    let expanded=false;
    const show=()=>paint(root,r,expanded);
    show();
    function restore(id){
      show();
      const button=$('[data-step-id="'+id+'"] button',root)||$('[data-task=toggle]',root);
      button.focus();
    }
    function save(task,values,message){
      const previous=r.roadmap;
      r.roadmap={...previous,[task.id]:{...previous?.[task.id],...values}};
      if(!persist()){
        if(previous)r.roadmap=previous;
        else delete r.roadmap;
        show();
        notify('Could not save this task. Check your browser storage and try again.');
        return false;
      }
      notify(message);
      return true;
    }
    const taskFor=item=>schedule(r).find(t=>t.id===item?.dataset.stepId);
    root.onchange=e=>{
      if(e.target.type!=='checkbox')return;
      const task=taskFor(e.target.closest('li')),done=e.target.checked;
      save(task,{done,skip:false},task.title+(done?' completed.':' reopened.'));
      show();
      const box=$('[data-step-id="'+task.id+'"] input',root);
      (box||$('input',root)||$('[data-task=toggle]',root)).focus();
    };
    root.onclick=e=>{
      const button=e.target.closest('[data-task]');
      if(!button)return;
      const item=button.closest('li'),task=taskFor(item);
      switch(button.dataset.task){
        case 'toggle':
          expanded=!expanded;show();
          (expanded?$('input',root):$('[data-task=toggle]',root)).focus();
          break;
        case 'calendar':downloadCalendar(r);break;
        case 'edit':edit(item,task);break;
        case 'cancel':if(canLeaveWorkspace())restore(task.id);break;
        case 'suggest':
          button.form.elements.due.value=task.suggested;
          button.form.dataset.fixed='false';break;
        case 'skip':
          if(!canLeaveWorkspace())return;
          save(task,{skip:!task.skip,done:false},task.skip?'Task restored.':'Task skipped.');
          restore(task.id);break;
      }
    };
    root.onsubmit=e=>{
      e.preventDefault();
      const form=e.target,task=taskFor(form.closest('li'));
      const {title,due}=form.elements;
      if(!title.value.trim()||due&&!validDate(due.value)){
        const input=title.value.trim()?due:title;
        input.setCustomValidity('Enter a valid '+(input===due?'date':'task name')+'.');
        input.reportValidity();return;
      }
      const fixed=form.dataset.fixed===undefined?task.fixed:form.dataset.fixed==='true';
      save(task,{title:title.value.trim(),date:fixed?due.value:undefined},'Roadmap updated.');
      restore(task.id);
    };
    root.onkeydown=e=>{
      if(e.key==='Escape'&&e.target.closest('form')){
        e.preventDefault();e.stopPropagation();
        if(canLeaveWorkspace())restore(taskFor(e.target.closest('li')).id);
      }
    };
  }

  // RFC 5545 all-day events use local calendar dates, without a time zone.
  function downloadCalendar(r){
    const encode=text=>String(text).replace(/\\/g,'\\\\').replace(/[\r\n]+/g,'\\n').replace(/[,;]/g,'\\$&');
    const stamp=new Date().toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,'');
    const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//AFTERFRAME//Release plan//EN'];
    for(const t of schedule(r).filter(t=>!t.done&&!t.skip)){
      lines.push('BEGIN:VEVENT','UID:'+encode(r.id)+'-'+t.id+'@afterframe.local','DTSTAMP:'+stamp,
        'DTSTART;VALUE=DATE:'+t.date.replaceAll('-',''),'SUMMARY:'+encode(r.title+' · '+t.title),'END:VEVENT');
    }
    lines.push('END:VCALENDAR');
    const encoder=new TextEncoder();
    const folded=lines.map(line=>{
      let out='',length=0;
      for(const c of line){
        const bytes=encoder.encode(c).length;
        if(length+bytes>75){out+='\r\n ';length=1}
        out+=c;length+=bytes;
      }
      return out;
    });
    downloadCopy(r,'roadmap.ics',new Blob([folded.join('\r\n')+'\r\n'],{type:'text/calendar;charset=utf-8'}));
  }
  return {mount,schedule};
})();
