(() => {
  'use strict';
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const TASK_KEY = 'taskflow-datheon-task2-v1';
  const THEME_KEY = 'taskflow-theme-v1';
  const CATEGORIES = ['Work', 'Personal', 'Study', 'Other'];
  const PRIORITIES = ['High', 'Medium', 'Low'];
  const dateISO = (date = new Date()) => {
    const y = date.getFullYear(), m = String(date.getMonth() + 1).padStart(2, '0'), d = String(date.getDate()).padStart(2, '0');
    return y + '-' + m + '-' + d;
  };
  const fromISO = value => { const [y,m,d] = value.split('-').map(Number); return new Date(y,m-1,d); };
  const relativeDay = offset => { const d = new Date(); d.setDate(d.getDate() + offset); return dateISO(d); };
  const today = () => dateISO();
  const score = {High: 0, Medium: 1, Low: 2};
  const isOverdue = task => !task.completed && task.due && task.due < today();
  function newId() { return globalThis.crypto?.randomUUID?.() || Date.now().toString(36) + '-' + Math.random().toString(36).slice(2); }
  function sample(title, description, category, priority, delta, completed = false) {
    return {id:newId(), title, description, category, priority, due:relativeDay(delta), completed, createdAt:Date.now() + delta, sample:true};
  }
  const starterTasks = () => [
    sample('Plan the week ahead','Example task · Outline the most important goals.','Personal','Medium',0),
    sample('Review project requirements','Example task · Read and organize the deliverables.','Study','High',0,true),
    sample('Prepare presentation','Example task · Put together a clear outline.','Work','High',1),
    sample('Practice JavaScript','Example task · Work through a CRUD exercise.','Study','Medium',2),
    sample('Organize workspace','Example task · Clear the desk and notes.','Personal','Low',-1,true),
    sample('Send weekly update','Example task · Summarize progress and blockers.','Work','High',-1)
  ];
  function validDate(value) {
    return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) && dateISO(fromISO(value)) === value;
  }
  function normalize(task) {
    if (!task || typeof task !== 'object' || typeof task.title !== 'string' || !task.title.trim()) return null;
    return {id:typeof task.id === 'string' && task.id ? task.id : newId(), title:task.title.trim().slice(0,100), description:typeof task.description === 'string' ? task.description.slice(0,500) : '', category:CATEGORIES.includes(task.category) ? task.category : 'Other', priority:PRIORITIES.includes(task.priority) ? task.priority : 'Medium', due:validDate(task.due) ? task.due : '', completed:task.completed === true, createdAt:Number.isFinite(task.createdAt) ? task.createdAt : Date.now(), sample:task.sample === true};
  }
  let storageWarning = false;
  function loadTasks() {
    try {
      const saved = localStorage.getItem(TASK_KEY);
      if (saved === null) {
        const initial = starterTasks();
        try { localStorage.setItem(TASK_KEY,JSON.stringify(initial)); } catch { storageWarning = true; }
        return initial;
      }
      const parsed = JSON.parse(saved);
      if (!Array.isArray(parsed)) throw new Error('Invalid saved data');
      const seen = new Set();
      return parsed.map(normalize).filter(t => { if (!t || seen.has(t.id)) return false; seen.add(t.id); return true; });
    } catch { storageWarning = true; return []; }
  }
  let tasks = loadTasks();
  const initialDate = new Date();
  const state = {view:'all',status:'all',category:'',query:'',sort:'due',selectedDate:'',month:new Date(initialDate.getFullYear(),initialDate.getMonth(),1),editingId:null,confirm:null};
  let toastTimer;
  function announce(title,message,error=false) {
    clearTimeout(toastTimer);
    $('#toast-title').textContent = title;
    $('#toast-message').textContent = message;
    $('#toast-icon').textContent = error ? '!' : '✓';
    $('#toast-icon').style.background = error ? 'var(--red-soft)' : '';
    $('#toast-icon').style.color = error ? 'var(--red)' : '';
    $('#toast').hidden = false;
    toastTimer = setTimeout(() => { $('#toast').hidden = true; }, 4200);
  }
  function commit(next, title, message) {
    tasks = next;
    try { localStorage.setItem(TASK_KEY, JSON.stringify(tasks)); storageWarning = false; }
    catch { storageWarning = true; }
    render();
    if (storageWarning) announce('Storage unavailable','Changes work for this session but may not survive reload.',true);
    else if (title) announce(title,message);
  }
  function iconText(tag,className,text) {
    const el=document.createElement(tag);
    if (className) el.className=className;
    el.textContent=text;
    return el;
  }
  function setText(id,value) { $('#' + id).textContent=String(value); }
  function readableDate(value) {
    if (!value) return 'No due date';
    if (value === today()) return 'Today';
    if (value === relativeDay(1)) return 'Tomorrow';
    return fromISO(value).toLocaleDateString(undefined,{month:'short',day:'numeric',year:fromISO(value).getFullYear()!==new Date().getFullYear()?'numeric':undefined});
  }
  function renderStats() {
    const total=tasks.length, complete=tasks.filter(t=>t.completed).length, active=total-complete;
    const overdue=tasks.filter(isOverdue).length;
    const pct=total ? Math.round(complete/total*100) : 0;
    setText('total-count',total);setText('completed-count',complete);setText('active-count',active);setText('overdue-count',overdue);
    setText('completed-note',pct+'% completion rate');
    setText('nav-total',total);setText('nav-today',tasks.filter(t=>t.due===today()).length);
    setText('nav-upcoming',tasks.filter(t=>!t.completed&&t.due>today()).length);setText('nav-completed',complete);
    setText('tab-all',total);setText('tab-active',active);setText('tab-completed',complete);
    setText('progress-percent',pct+'%');setText('legend-done',complete);setText('legend-todo',active);
    $('#donut').style.background='conic-gradient(var(--purple) '+pct+'%, var(--border) '+pct+'%)';
    $('#donut').setAttribute('aria-label',pct+' percent complete');
    setText('progress-caption',total===0?'Start with your first task.':active===0?'All tasks completed — well done!':complete+' of '+total+' tasks completed.');
    const dueToday=tasks.filter(t=>!t.completed&&t.due===today()).length;
    setText('hero-message',dueToday ? 'You have '+dueToday+' active '+(dueToday===1?'task':'tasks')+' due today.' : 'Give your goals a clear plan, one task at a time.');
    setText('today-label',new Date().toLocaleDateString(undefined,{weekday:'long',month:'long',day:'numeric'}));
    $$('[data-category-count]').forEach(el=>el.textContent=tasks.filter(t=>t.category===el.dataset.categoryCount).length);
  }
  function filteredTasks() {
    const q=state.query.trim().toLowerCase();
    const result=tasks.filter(t=>{
      if (state.view==='today'&&t.due!==today()) return false;
      if (state.view==='upcoming'&&(t.completed||!t.due||t.due<=today())) return false;
      if (state.view==='overdue'&&!isOverdue(t)) return false;
      if (state.selectedDate&&t.due!==state.selectedDate) return false;
      if (state.status==='active'&&t.completed) return false;
      if (state.status==='completed'&&!t.completed) return false;
      if (state.category&&t.category!==state.category) return false;
      if (q&&![t.title,t.description,t.category,t.priority,t.due].some(v=>v.toLowerCase().includes(q))) return false;
      return true;
    });
    const byDue=(a,b)=>(a.due||'9999-12-31').localeCompare(b.due||'9999-12-31') || score[a.priority]-score[b.priority] || b.createdAt-a.createdAt;
    result.sort((a,b)=>Number(a.completed)-Number(b.completed) || (state.sort==='priority'?score[a.priority]-score[b.priority]||byDue(a,b):state.sort==='newest'?b.createdAt-a.createdAt:state.sort==='az'?a.title.localeCompare(b.title):byDue(a,b)));
    return result;
  }
  function createTaskRow(t) {
    const row=document.createElement('article');row.className='task-row'+(t.completed?' is-completed':'');row.dataset.taskId=t.id;
    const check=iconText('button','task-check','✓');
    check.type='button';check.dataset.action='toggle';check.setAttribute('aria-label',(t.completed?'Mark active: ':'Complete: ')+t.title);check.setAttribute('aria-pressed',String(t.completed));
    const content=document.createElement('div');content.className='task-main';
    content.append(iconText('h3','task-title',t.title));
    if (t.description) content.append(iconText('p','task-description',t.description));
    const meta=document.createElement('div');meta.className='task-meta';
    meta.append(iconText('span','tag cat-'+t.category.toLowerCase(),t.category),iconText('span','tag priority-'+t.priority.toLowerCase(),t.priority));
    const due=iconText('span','task-date'+(isOverdue(t)?' late':''),'◷ '+readableDate(t.due)+(isOverdue(t)?' · Overdue':''));
    if (t.due) due.title=t.due;
    meta.append(due);content.append(meta);
    const actions=document.createElement('div');actions.className='task-controls';
    const edit=iconText('button','task-action','✎');edit.type='button';edit.dataset.action='edit';edit.title='Edit task';edit.setAttribute('aria-label','Edit: '+t.title);
    const remove=iconText('button','task-action delete','×');remove.type='button';remove.dataset.action='delete';remove.title='Delete task';remove.setAttribute('aria-label','Delete: '+t.title);
    actions.append(edit,remove);row.append(check,content,actions);
    return row;
  }
  function hasFilters() { return state.category||state.query||state.view!=='all'||state.status!=='all'||state.selectedDate; }
  function renderList() {
    const results=filteredTasks(), list=$('#task-list');
    list.replaceChildren();
    if (!results.length) {
      const empty=document.createElement('div');empty.className='empty-state';
      empty.append(iconText('div','empty-icon','✓'),iconText('h3','',hasFilters()?'No matching tasks':'Your list is clear'),iconText('p','',hasFilters()?'Try another filter or search term.':'Create your first task and start making progress.'));
      const btn=iconText('button','primary-button',hasFilters()?'Clear filters':'Create a task');btn.type='button';btn.dataset.emptyAction=hasFilters()?'clear':'create';empty.append(btn);list.append(empty);
    } else { results.forEach(t=>list.append(createTaskRow(t))); }
    setText('result-count',results.length+' of '+tasks.length+' '+(tasks.length===1?'task':'tasks'));
    $('#clear-completed').hidden=!tasks.some(t=>t.completed);
    $('#clear-filters').hidden=!hasFilters();
    const parts=[];
    if(state.category)parts.push(state.category);if(state.selectedDate)parts.push(readableDate(state.selectedDate));if(state.view==='overdue')parts.push('Overdue');if(state.query)parts.push('Search: “'+state.query+'”');
    $('#filter-summary').hidden=!parts.length;$('#filter-summary').textContent=parts.join(' · ');
    const headings={all:'My tasks',today:'Today’s tasks',upcoming:'Upcoming tasks',completed:'Completed tasks',calendar:'Calendar tasks',overdue:'Overdue tasks'};
    setText('tasks-heading',state.category?state.category+' tasks':state.selectedDate?'Tasks for '+readableDate(state.selectedDate):headings[state.view]);
    setText('task-subtitle',results.length? 'Manage your priorities, dates and progress.':'No tasks match this view.');
    const navName=state.category||({all:'Overview',today:'Today',upcoming:'Upcoming',completed:'Completed',calendar:'Calendar',overdue:'Overdue'})[state.view];
    setText('breadcrumb-current',navName);
    setText('page-heading',state.view==='all'&&!state.category?'My workspace':navName);
    $$('[data-view]').forEach(b=>{const active=!state.category&&b.dataset.view===state.view;b.classList.toggle('active',active);if(active)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');});
    $$('[data-category]').forEach(b=>{const active=b.dataset.category===state.category;b.classList.toggle('active',active);b.setAttribute('aria-pressed',String(active));});
    $$('[data-status]').forEach(b=>{const active=b.dataset.status===state.status;b.classList.toggle('selected',active);b.setAttribute('aria-pressed',String(active));});
  }
  function renderCalendar() {
    const month=state.month, y=month.getFullYear(), m=month.getMonth();
    setText('calendar-month',month.toLocaleDateString(undefined,{month:'long',year:'numeric'}));
    const offset=(new Date(y,m,1).getDay()+6)%7;
    const count=new Date(y,m+1,0).getDate();
    const cells=Math.ceil((offset+count)/7)*7;
    const calendar=$('#calendar-grid');calendar.replaceChildren();
    for(let i=0;i<cells;i++) {
      const d=new Date(y,m,1-offset+i), iso=dateISO(d), countDue=tasks.filter(t=>t.due===iso).length;
      const b=iconText('button','day'+(d.getMonth()!==m?' outside':'')+(iso===today()?' today':'')+(iso===state.selectedDate?' selected':'')+(countDue?' has-tasks':''),String(d.getDate()));
      b.type='button';b.dataset.date=iso;b.setAttribute('aria-label',d.toLocaleDateString(undefined,{weekday:'long',month:'long',day:'numeric',year:'numeric'})+', '+countDue+' '+(countDue===1?'task':'tasks'));b.setAttribute('aria-pressed',String(iso===state.selectedDate));
      if(iso===today())b.setAttribute('aria-current','date');calendar.append(b);
    }
  }
  function render() {renderStats();renderList();renderCalendar();}
  function resetFilters(renderNow=true) {
    state.view='all';state.status='all';state.category='';state.query='';state.selectedDate='';$('#search').value='';
    if(renderNow)render();
  }
  function selectView(view) {
    resetFilters(false);state.view=view;if(view==='completed')state.status='completed';
    if(view==='today'){const d=new Date();state.month=new Date(d.getFullYear(),d.getMonth(),1);}
    render();closeMenu();
    if(view==='calendar')$('#calendar-panel').scrollIntoView({behavior:'smooth',block:'start'});
    else if(view!=='all')$('.tasks-panel').scrollIntoView({behavior:'smooth',block:'start'});
  }
  function selectDate(iso) {
    resetFilters(false);state.view='calendar';state.selectedDate=iso;
    const d=fromISO(iso);state.month=new Date(d.getFullYear(),d.getMonth(),1);
    render();$('.tasks-panel').scrollIntoView({behavior:'smooth',block:'start'});
  }
  const taskDialog=$('#task-dialog'),taskForm=$('#task-form'),confirmDialog=$('#confirm-dialog');
  function openTask(task=null) {
    state.editingId=task?.id||null;taskForm.reset();$('#form-error').hidden=true;
    setText('dialog-title',task?'Edit task':'Create a task');
    setText('dialog-subtitle',task?'Update details, priority or deadline.':'Turn an intention into a plan.');
    setText('save-task',task?'Save changes':'Create task');
    $('#task-title').value=task?.title||'';
    $('#task-description').value=task?.description||'';
    $('#task-category').value=task?.category||state.category||'Study';
    $('#task-priority').value=task?.priority||'Medium';
    $('#task-date').value=task?.due??state.selectedDate??'';
    if(!taskDialog.open){taskDialog.showModal();$('#task-title').focus();}
  }
  function closeTask(){if(taskDialog.open)taskDialog.close();}
  taskDialog.addEventListener('close',()=>{state.editingId=null;});
  taskForm.addEventListener('submit',event=>{
    event.preventDefault();
    const title=$('#task-title').value.trim(),description=$('#task-description').value.trim(),category=$('#task-category').value,priority=$('#task-priority').value,due=$('#task-date').value;
    if(!title||!CATEGORIES.includes(category)||!PRIORITIES.includes(priority)||(due&&!validDate(due))){
      $('#form-error').textContent='Please enter a task name and valid task details.';$('#form-error').hidden=false;return;
    }
    const existing=tasks.find(t=>t.id===state.editingId);
    const record={id:existing?.id||newId(),title,description,category,priority,due,completed:existing?.completed||false,createdAt:existing?.createdAt||Date.now(),sample:false};
    closeTask();
    if(existing)commit(tasks.map(t=>t.id===existing.id?record:t),'Task updated','Your changes have been saved.');
    else {resetFilters(false);commit([record,...tasks],'Task created','Your new task is ready.');}
  });
  function openConfirm(ids) {
    if(!ids.length)return;
    state.confirm=ids;
    const task=ids.length===1?tasks.find(t=>t.id===ids[0]):null;
    setText('confirm-title',task?'Delete task?':'Clear completed tasks?');
    setText('confirm-message',task?'“'+task.title+'” will be removed. This cannot be undone.':ids.length+' completed tasks will be removed. This cannot be undone.');
    setText('confirm-delete',task?'Delete task':'Clear completed');
    confirmDialog.showModal();
  }
  confirmDialog.addEventListener('close',()=>{state.confirm=null;});
  $('#confirm-delete').addEventListener('click',()=>{
    const ids=state.confirm;if(!ids)return;
    confirmDialog.close();commit(tasks.filter(t=>!ids.includes(t.id)),ids.length===1?'Task deleted':'Completed tasks cleared','Your task list has been updated.');
  });
  $('#task-list').addEventListener('click',e=>{
    const empty=e.target.closest('[data-empty-action]');
    if(empty){if(empty.dataset.emptyAction==='clear')resetFilters();else openTask();return;}
    const action=e.target.closest('[data-action]');if(!action)return;
    const row=action.closest('[data-task-id]'),task=tasks.find(t=>t.id===row?.dataset.taskId);if(!task)return;
    if(action.dataset.action==='edit')openTask(task);
    if(action.dataset.action==='delete')openConfirm([task.id]);
    if(action.dataset.action==='toggle'){
      commit(tasks.map(t=>t.id===task.id?{...t,completed:!t.completed}:t),task.completed?'Task reactivated':'Task completed',task.completed?'Moved back to active tasks.':'Great work — progress recorded.');
      const updated=$$('[data-task-id]').find(r=>r.dataset.taskId===task.id);updated?.querySelector('.task-check')?.focus({preventScroll:true});
    }
  });
  $('#clear-completed').addEventListener('click',()=>openConfirm(tasks.filter(t=>t.completed).map(t=>t.id)));
  $('#clear-filters').addEventListener('click',()=>resetFilters());
  ['add-task','hero-add'].forEach(id=>$('#'+id).addEventListener('click',()=>openTask()));
  ['close-dialog','cancel-task'].forEach(id=>$('#'+id).addEventListener('click',closeTask));
  $('#cancel-confirm').addEventListener('click',()=>confirmDialog.close());
  taskDialog.addEventListener('click',e=>{if(e.target===taskDialog)closeTask();});
  confirmDialog.addEventListener('click',e=>{if(e.target===confirmDialog)confirmDialog.close();});
  $$('[data-view]').forEach(b=>b.addEventListener('click',()=>selectView(b.dataset.view)));
  $$('[data-category]').forEach(b=>b.addEventListener('click',()=>{
    const value=b.dataset.category;const wasActive=state.category===value;
    resetFilters(false);state.category=wasActive?'':value;render();closeMenu();$('.tasks-panel').scrollIntoView({behavior:'smooth',block:'start'});
  }));
  $$('[data-stat]').forEach(b=>b.addEventListener('click',()=>{
    resetFilters(false);const stat=b.dataset.stat;
    if(stat==='overdue')state.view='overdue';
    else if(stat==='completed'){state.view='completed';state.status='completed';}
    else if(stat==='active')state.status='active';
    render();$('.tasks-panel').scrollIntoView({behavior:'smooth',block:'start'});
  }));
  $$('[data-status]').forEach(b=>b.addEventListener('click',()=>{
    if(state.view==='completed'&&b.dataset.status!=='completed')state.view='all';
    if((state.view==='upcoming'||state.view==='overdue')&&b.dataset.status==='completed')state.view='all';
    state.status=b.dataset.status;renderList();
  }));
  $('#search').addEventListener('input',e=>{state.query=e.target.value;renderList();});
  $('#sort').addEventListener('change',e=>{state.sort=e.target.value;renderList();});
  $('#calendar-grid').addEventListener('click',e=>{const button=e.target.closest('[data-date]');if(button)selectDate(button.dataset.date);});
  $('#prev-month').addEventListener('click',()=>{state.month=new Date(state.month.getFullYear(),state.month.getMonth()-1,1);renderCalendar();});
  $('#next-month').addEventListener('click',()=>{state.month=new Date(state.month.getFullYear(),state.month.getMonth()+1,1);renderCalendar();});
  $('#today-calendar').addEventListener('click',()=>selectDate(today()));
  const menu=$('#mobile-menu'),sidebar=$('#sidebar'),overlay=$('#mobile-overlay');
  function openMenu(){sidebar.inert=false;sidebar.classList.add('open');menu.setAttribute('aria-expanded','true');overlay.hidden=false;}
  function closeMenu(){sidebar.classList.remove('open');menu.setAttribute('aria-expanded','false');overlay.hidden=true;sidebar.inert=innerWidth<=800;}
  menu.addEventListener('click',()=>sidebar.classList.contains('open')?closeMenu():openMenu());
  overlay.addEventListener('click',closeMenu);
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&sidebar.classList.contains('open')){closeMenu();menu.focus();}});
  window.addEventListener('resize',()=>{if(innerWidth>800||!sidebar.classList.contains('open'))closeMenu();});
  closeMenu();
  function applyTheme(theme) {
    const dark=theme==='dark';document.documentElement.dataset.theme=dark?'dark':'light';
    $('#theme-toggle').setAttribute('aria-pressed',String(dark));setText('theme-icon',dark?'☀':'☾');setText('theme-label',dark?'Light mode':'Dark mode');
    try{localStorage.setItem(THEME_KEY,dark?'dark':'light');}catch{}
  }
  let initialTheme='light';try{initialTheme=localStorage.getItem(THEME_KEY)||'light';}catch{}
  applyTheme(initialTheme);
  $('#theme-toggle').addEventListener('click',()=>applyTheme(document.documentElement.dataset.theme==='dark'?'light':'dark'));
  $('#toast-close').addEventListener('click',()=>{$('#toast').hidden=true;clearTimeout(toastTimer);});
  window.addEventListener('storage',event=>{if(event.key===TASK_KEY||event.key===null){tasks=loadTasks();render();}if(event.key===THEME_KEY)applyTheme(event.newValue||'light');});
  render();
  if(storageWarning)announce('Storage unavailable','Your browser may not save tasks across reloads.',true);
})();
