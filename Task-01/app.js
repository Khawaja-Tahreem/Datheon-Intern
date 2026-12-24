(() => {
  'use strict';
  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => [...root.querySelectorAll(s)];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const fine = matchMedia('(pointer: fine)');
  const storageKey = 'tk-portfolio-preview-v1';
  // Theme preference is independent of portfolio preview settings.
  const themeKey = 'tk-portfolio-theme-v1';
  const themeToggle = $('#theme-toggle');
  let currentTheme = 'light';
  try { if (localStorage.getItem(themeKey) === 'dark') currentTheme = 'dark'; } catch {}
  function applyTheme(theme) {
    currentTheme = theme === 'dark' ? 'dark' : 'light';
    const dark = currentTheme === 'dark';
    document.documentElement.dataset.theme = currentTheme;
    themeToggle.setAttribute('aria-pressed', String(dark));
    themeToggle.querySelector('.theme-icon').textContent = dark ? '☀' : '☾';
    // Keep the accessible toggle label stable; its pressed state communicates dark mode.
    try { localStorage.setItem(themeKey, currentTheme); } catch {}
  }
  applyTheme(currentTheme);
  themeToggle.addEventListener('click', () => applyTheme(currentTheme === 'dark' ? 'light' : 'dark'));

  const config = {university:'',semester:'',email:'tahreemkhawaja697@gmail.com',github:'https://github.com/Khawaja-Tahreem',linkedin:'https://www.linkedin.com/in/tahreem-khawaja-615938441/',uniflowGithub:'',uniflowDemo:'',cravoraGithub:'',cravoraDemo:'',carrepublicGithub:'',carrepublicDemo:'',medcycleGithub:'',medcycleDemo:'',hbsalonGithub:'',hbsalonDemo:'',photo:'',cv:''};
  let settings = {...config};
  try { const x = JSON.parse(localStorage.getItem(storageKey)||'{}'); if(x&&typeof x==='object'){settings={...config,...x};for(const k of ['email','github','linkedin','photo','cv'])if(!settings[k]&&config[k])settings[k]=config[k];} } catch {}
  const projects = {
    uniflow:{title:'UniFlow — Smart FYP Management System',type:'ACADEMIC MANAGEMENT SYSTEM',description:'A web-based academic workspace designed to make final year project proposals easier to submit, review and track. The implementation uses PHP and MySQL with role-based access.',tags:['PHP','MySQL','HTML','CSS','XAMPP'],features:['Student registration and sign-in with role-based sessions.','Proposal submission with project title, abstract and PDF documents.','Student dashboard with proposal status and downloadable files.','Coordinator dashboard with proposal statistics and screening workflow.'],note:'The dashboard illustration is a representative preview; the original project screenshot can be added later.'},
    cravora:{title:'CRAVORA — Taste Beyond Ordinary',type:'RESTAURANT WEB APPLICATION',description:'An interactive restaurant application demo with a responsive user experience and a real database-backed ordering and reservation workflow.',tags:['HTML','CSS','JavaScript','Node.js','SQLite / D1'],features:['Browse a food menu with search, filters, details and favorites.','Shopping cart, delivery and pickup checkout, and order history.','Order status tracking and table reservation request workflows.','Administrator controls for menu availability, orders and reservations.'],note:'Portfolio demonstration only; no real food delivery or payments are processed. Project artwork preview uses an asset from CRAVORA.'},
    carrepublic:{title:'The Car Republic — Automotive Care Website',type:'AUTOMOTIVE SERVICES WEBSITE',description:'A multi-page automotive workshop website built in HTML, CSS and JavaScript. It presents detailing, restoration, renovation and accessory services through a cinematic, responsive interface.',tags:['HTML5','CSS3','JavaScript'],features:['Video-led homepage with mobile-friendly navigation.','Interactive before-and-after comparison slider.','Filterable workshop gallery with image and video lightboxes.','Appointment form with required-field, date and time validation.','Product listings plus contact and login/registration demo interfaces.'],note:'Frontend demonstration. The booking, contact and login forms are local UI demos and are not connected to a live backend. Preview uses original project artwork.'},
    medcycle:{title:'Med-Cycle PRO — Healthcare Services Website',type:'HEALTHCARE SERVICES WEB APPLICATION',description:'A Laravel-based website for a healthcare revenue cycle management company. It combines service information, pricing and process pages with database-backed inquiries and customer and administrator access.',tags:['Laravel','PHP','Blade','HTML','CSS','Database'],features:['Public service, pricing, process, about and contact pages.','Customer registration and session-based login/logout.','Contact inquiry form with server-side validation and database storage.','Protected admin login and paginated inquiry dashboard.'],note:'Project capabilities are described from the supplied source code; the portfolio preview is representative and does not operate medical billing or process patient data.'},
    hbsalon:{title:'HB Salon — Salon Booking System',type:'SALON APPOINTMENT WEB APPLICATION',description:'A Laravel-based salon website that connects service discovery to appointment requests and database-backed booking management.',tags:['Laravel','PHP','Blade','HTML','CSS','JavaScript','Database'],features:['Service listings with prices and special Friday and Saturday packages.','Appointment booking with customer details, date, available time options and server-side validation.','Service-price calculation and weekday restrictions for special offers.','Payment-method selection recorded with each booking.','Customer registration, authentication and an authenticated admin dashboard listing appointments.'],note:'Project artwork is illustrative and uses the original HB Salon logo. Payment-method choices are recorded by the application; real online payments are not processed by the supplied code.'}
  };
  const skills = {
    html:{title:'HTML5',type:'FRONTEND · MARKUP LANGUAGE',description:'HTML is the foundation of my web interfaces. I use structured markup to organize content and build user-facing pages.',tags:['Semantic markup','Forms','Accessibility'],features:['Create structured navigation, headings, forms and content sections.','Build clear layouts that can adapt to mobile and desktop.','Used in The Car Republic, CRAVORA and UniFlow.'],note:'My applications combine HTML with CSS and JavaScript for presentation and interactivity.'},
    css:{title:'CSS3',type:'FRONTEND · STYLESHEET LANGUAGE',description:'CSS is how I bring visual concepts to life with layouts, typography, colors and animation.',tags:['Flexbox','Grid','Media queries','Transitions'],features:['Design responsive layouts using flexible grids and media queries.','Create distinctive themes, hover effects and animations.','Applied to the responsive interfaces of The Car Republic, CRAVORA and HB Salon.'],note:''},
    javascript:{title:'JavaScript',type:'FRONTEND · PROGRAMMING LANGUAGE',description:'JavaScript helps me add real interaction to websites beyond static layouts.',tags:['DOM','Events','Form validation'],features:['Handle user input and update interface elements dynamically.','Build gallery filtering, before-and-after comparisons and lightboxes.','Support dynamic cart and menu interactions in CRAVORA, and service-price display in HB Salon.'],note:''},
    php:{title:'PHP',type:'BACKEND · SERVER-SIDE LANGUAGE',description:'I use PHP to process requests, implement business logic and work with server-side data.',tags:['Sessions','Authentication','Database integration'],features:['Handle form submissions, validation and application workflows.','Use session-based authentication and role-restricted access.','Applied in UniFlow proposal submission and coordinator dashboards.'],note:''},
    laravel:{title:'Laravel',type:'BACKEND · PHP FRAMEWORK',description:'Laravel helps me build organized applications with a clear separation between routes, business logic, models and views.',tags:['MVC','Blade','Eloquent','Validation'],features:['Build routes, controllers and Blade templates.','Validate requests, store model records and implement authentication.','Used in Med-Cycle PRO inquiries and HB Salon appointment workflows.'],note:''},
    mysql:{title:'MySQL',type:'BACKEND · RELATIONAL DATABASE',description:'MySQL is part of my database-backed web development toolkit.',tags:['SQL','Relational data','Queries'],features:['Create and work with relational tables and data records.','Write queries for retrieving, inserting and updating data.','Used in UniFlow proposal records, user roles and dashboard statistics.'],note:''},
    programming:{title:'Programming Fundamentals',type:'SOFTWARE ENGINEERING',description:'My academic foundation helps me approach programming tasks logically and break problems into smaller steps.',tags:['Variables','Control flow','Functions'],features:['Understand conditions, loops and functions.','Break a problem into manageable parts.','Apply programming logic to form handling and application workflows.'],note:''},
    oop:{title:'Object-Oriented Programming',type:'SOFTWARE ENGINEERING',description:'OOP helps me understand reusable, structured software through classes and objects.',tags:['Classes','Objects','Encapsulation'],features:['Understand classes, objects and their relationships.','Study encapsulation, inheritance and polymorphism.','Recognize object-oriented organization in Laravel models and controllers.'],note:''},
    dsa:{title:'Data Structures',type:'SOFTWARE ENGINEERING',description:'Data structures help me understand how information is organized and accessed in software.',tags:['Arrays','Stacks','Queues','Trees'],features:['Study common structures such as arrays, stacks, queues and trees.','Practice traversals and problem-solving exercises.','Use these concepts to build a stronger programming foundation.'],note:''}
  };
  function safeURL(url){try {const u=new URL(url);return ['https:','http:'].includes(u.protocol)?u.href:''}catch{return ''}}
  function openDialog(dialog){if(!dialog.open){dialog.showModal();document.body.style.overflow='hidden'}}
  function closeDialog(dialog){if(dialog.open)dialog.close()}
  for(const d of $$('dialog')){
    d.addEventListener('close',()=>{document.body.style.overflow='';});
    d.addEventListener('click',e=>{if(e.target===d){const b=d.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)closeDialog(d)}});
    $$('.dialog-close,.dialog-dismiss',d).forEach(b=>b.addEventListener('click',()=>closeDialog(d)));
  }
  function addLink(container,label,url,cls){let clean=safeURL(url);if(!clean)return;let a=document.createElement('a');a.href=clean;a.target='_blank';a.rel='noopener noreferrer';a.className=cls||'';a.textContent=label;container.append(a);}
  function projectDialog(id, kind='project'){
    const p=(kind==='skill'?skills:projects)[id];if(!p)return;$('#dialog-features-heading').textContent=kind==='skill'?'Practical applications':'Key functionality';$('#project-dialog .dialog-close').setAttribute('aria-label',kind==='skill'?'Close skill details':'Close project details');$('#dialog-title').textContent=p.title;$('#dialog-kicker').textContent=p.type;$('#dialog-description').textContent=p.description;$('#dialog-note').textContent=p.note;
    const tags=$('#dialog-tags'), feats=$('#dialog-features'), links=$('#dialog-links');tags.replaceChildren();feats.replaceChildren();links.replaceChildren();
    p.tags.forEach(t=>{const a=document.createElement('span');a.textContent=t;tags.append(a)});
    p.features.forEach(t=>{const l=document.createElement('li');l.textContent=t;feats.append(l)});
    if(kind==='project'){addLink(links,'View source code',settings[id+'Github'],'btn btn-dark');addLink(links,'Open live demo',settings[id+'Demo'],'btn btn-dark');}
    $('#dialog-note').hidden=!p.note;
    openDialog($('#project-dialog'));
  }
  $$('[data-open-project]').forEach(b=>b.addEventListener('click',()=>projectDialog(b.dataset.openProject)));
  $$('[data-open-skill]').forEach(b=>b.addEventListener('click',()=>projectDialog(b.dataset.openSkill,'skill')));
  function applySettings(){
    const img=$('#profile-image'), mono=$('#monogram');
    if(typeof settings.photo==='string'&&/^data:image\//.test(settings.photo)){img.src=settings.photo;img.hidden=false;mono.hidden=true}else{img.removeAttribute('src');img.hidden=true;mono.hidden=false}
    const ed=[settings.university,settings.semester].filter(Boolean).join(' · ');
    $('#edu-detail').textContent=ed||'Currently pursuing my degree, with a focus on programming, OOP and data structures.';
    $('#academic-card').textContent=ed||'Strengthening my technical foundations with practical projects.';
    const actualCV=typeof settings.cv==='string'&&/^data:application\/pdf/.test(settings.cv);
    $$('.cv-link').forEach(a=>{a.href=actualCV?settings.cv:'tahreem-draft-cv.pdf';a.download=actualCV?'Tahreem-Khawaja-CV.pdf':'Tahreem-Khawaja-draft-CV.pdf';a.firstChild.textContent=actualCV?'Download CV ':'Download draft CV '});
    $('#contact-cv').firstChild.textContent=actualCV?'Download CV ':'Download draft CV ';
    const email=String(settings.email||'').trim();
    const contacts={github:safeURL(settings.github),linkedin:safeURL(settings.linkedin),email:/^[^\s@?&#]+@[^\s@?&#]+\.[^\s@?&#]+$/.test(email)?'mailto:'+email:''};
    for(const [key,url] of Object.entries(contacts)){
      const card=$('[data-contact="'+key+'"]'), link=$('.contact-card-link',card), state=$('.contact-card-state',card);
      if(url){link.href=url;link.hidden=false;card.classList.add('contact-card-active');state.textContent=key==='email'?'Send email':'Visit profile'}
      else{link.removeAttribute('href');link.hidden=true;card.classList.remove('contact-card-active');state.textContent=key==='email'?'Email pending':'Profile link pending'}
    }
  }
  applySettings();
  $('#contact-cv').addEventListener('click',()=>$('.cv-link').click());
  const settingFields=['university','semester','email','github','linkedin','uniflowGithub','uniflowDemo','cravoraGithub','cravoraDemo','carrepublicGithub','carrepublicDemo','medcycleGithub','medcycleDemo','hbsalonGithub','hbsalonDemo'];
  const form=$('#settings-form');
  $('#settings-button').addEventListener('click',()=>{for(const k of settingFields)form.elements[k].value=settings[k]||'';form.elements.photo.value='';form.elements.cv.value='';$('#settings-status').textContent='';openDialog($('#settings-dialog'));});
  function readFile(file){return new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(r.result);r.onerror=rej;r.readAsDataURL(file)})}
  form.addEventListener('submit',async e=>{
    e.preventDefault();if(!form.reportValidity())return;const next={...settings};const status=$('#settings-status');
    for(const k of settingFields){const value=form.elements[k].value.trim();if(k!=='university'&&k!=='semester'&&k!=='email'&&value&&!safeURL(value)){status.textContent='Enter a valid http or https URL for all profile and project links.';return;}next[k]=value;}
    const photo=form.elements.photo.files[0], cv=form.elements.cv.files[0];
    if(photo&&(!photo.type.startsWith('image/')||photo.size>1500000)){status.textContent='Choose an image under 1.5 MB.';return}
    if(cv&&(cv.type!=='application/pdf'||cv.size>1500000)){status.textContent='Choose a PDF under 1.5 MB.';return}
    try{if(photo)next.photo=await readFile(photo);if(cv)next.cv=await readFile(cv);localStorage.setItem(storageKey,JSON.stringify(next));settings=next;applySettings();status.textContent='Preview changes saved on this browser.';closeDialog($('#settings-dialog'))}catch{status.textContent='Could not save these changes. Try smaller files.'}
  });
  $('#reset-settings').addEventListener('click',()=>{try{localStorage.removeItem(storageKey)}catch{}settings={...config};applySettings();for(const k of settingFields)form.elements[k].value='';form.elements.photo.value='';form.elements.cv.value='';$('#settings-status').textContent='Preview reset.'});
  const menu=$('#menu-toggle'), nav=$('#navigation');
  function closeMenu(){menu.setAttribute('aria-expanded','false');menu.setAttribute('aria-label','Open navigation');nav.classList.remove('open')}
  menu.addEventListener('click',()=>{const expanded=menu.getAttribute('aria-expanded')==='true';if(expanded)closeMenu();else{menu.setAttribute('aria-expanded','true');menu.setAttribute('aria-label','Close navigation');nav.classList.add('open')}});
  $$('nav a').forEach(a=>a.addEventListener('click',closeMenu));document.addEventListener('keydown',e=>{if(e.key==='Escape')closeMenu()});window.addEventListener('resize',()=>{if(innerWidth>820)closeMenu()});
  const back=$('#back-top'),bar=$('.scroll-progress'), sections=$$('main section[id]'), navLinks=$$('nav a');
  function scrollState(){const y=scrollY,max=document.documentElement.scrollHeight-innerHeight;bar.style.transform='scaleX('+Math.min(1,Math.max(0,max?y/max:0))+')';back.classList.toggle('show',y>innerHeight*.65);back.tabIndex=y>innerHeight*.65?0:-1;let active=sections[0];for(const s of sections){if(s.getBoundingClientRect().top<=innerHeight*.34)active=s}navLinks.forEach(a=>{const on=a.hash==='#'+active.id;a.classList.toggle('active',on);if(on)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')})}
  let scrollQueued=false;window.addEventListener('scroll',()=>{if(!scrollQueued){scrollQueued=true;requestAnimationFrame(()=>{scrollState();scrollQueued=false})}},{passive:true});scrollState();
  back.addEventListener('click',()=>window.scrollTo({top:0,behavior:reduced.matches?'instant':'smooth'}));
  if('IntersectionObserver' in window&&!reduced.matches){
    document.documentElement.classList.add('enhanced');
    const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('visible');observer.unobserve(entry.target)}}),{threshold:.12});
    $$('.reveal').forEach(el=>{el.style.setProperty('--delay',(Number(el.dataset.delay)||0)+'ms');observer.observe(el)});
    const count=$('[data-count]');let counted=false;
    const countObserver=new IntersectionObserver(entries=>entries.forEach(({isIntersecting})=>{if(isIntersecting&&!counted){counted=true;const start=performance.now();function tick(now){let r=Math.min(1,(now-start)/800);count.firstChild.textContent=Math.round(Number(count.dataset.count)*(1-Math.pow(1-r,3)));if(r<1)requestAnimationFrame(tick)}requestAnimationFrame(tick);countObserver.disconnect()}}),{threshold:.6});countObserver.observe(count);
  }
  if(!reduced.matches){
    const role=$('#role-text'), titles=['Full-Stack Web Developer','Software Engineering Student'];let idx=0,len=titles[0].length,removing=true;
    function type(){if(reduced.matches){role.textContent=titles[0];return}if(document.hidden){setTimeout(type,1500);return}let full=titles[idx];if(removing){len--;role.textContent=full.substring(0,Math.max(0,len));if(len<=0){removing=false;idx=(idx+1)%titles.length;setTimeout(type,260);return}setTimeout(type,36)}else{len++;role.textContent=full.substring(0,len);if(len===full.length){removing=true;setTimeout(type,2300)}else setTimeout(type,55)}}
    setTimeout(type,3400);
    if(fine.matches){
      const glow=$('.cursor-glow');addEventListener('pointermove',e=>{glow.style.left=e.clientX+'px';glow.style.top=e.clientY+'px';glow.style.opacity='1'},{passive:true});document.addEventListener('pointerleave',()=>glow.style.opacity='0');
      $$('.tilt').forEach(el=>{el.addEventListener('pointermove',e=>{if(reduced.matches)return;const b=el.getBoundingClientRect(),x=(e.clientX-b.left)/b.width-.5,y=(e.clientY-b.top)/b.height-.5;el.style.transform='perspective(1100px) rotateX('+(-y*3)+'deg) rotateY('+(x*3)+'deg)'});el.addEventListener('pointerleave',()=>el.style.transform='')});
      $$('.magnetic').forEach(el=>{el.addEventListener('pointermove',e=>{if(reduced.matches)return;const b=el.getBoundingClientRect();el.style.transform='translate('+((e.clientX-b.left-b.width/2)*.055)+'px,'+((e.clientY-b.top-b.height/2)*.09)+'px)'});el.addEventListener('pointerleave',()=>el.style.transform='')});
      const art=$('.hero-art');art.addEventListener('pointermove',e=>{if(reduced.matches)return;const b=art.getBoundingClientRect(),x=(e.clientX-b.left)/b.width-.5,y=(e.clientY-b.top)/b.height-.5;$('.art-grid').style.transform='translate('+(-x*12)+'px,'+(-y*12)+'px)'});art.addEventListener('pointerleave',()=>$('.art-grid').style.transform='');
    }
  }
  $('#year').textContent=new Date().getFullYear();
})();
