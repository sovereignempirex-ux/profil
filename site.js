    const navShell=document.getElementById('navShell');
    const menuBtn=document.getElementById('menuBtn');
    const navLinks=document.getElementById('navLinks');
    window.addEventListener('scroll',()=>navShell.classList.toggle('scrolled',window.scrollY>24),{passive:true});
    menuBtn.addEventListener('click',()=>{const open=navLinks.classList.toggle('open');menuBtn.setAttribute('aria-expanded',String(open));menuBtn.classList.toggle('is-open',open);menuBtn.setAttribute('aria-label',open?(document.documentElement.lang==='ar'?'إغلاق القائمة':'Close navigation'):(document.documentElement.lang==='ar'?'فتح القائمة':'Open navigation'))});
    navLinks.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{navLinks.classList.remove('open');menuBtn.setAttribute('aria-expanded','false');menuBtn.classList.remove('is-open')}));
    document.getElementById('year').textContent=new Date().getFullYear();
    const revealObserver=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('visible');revealObserver.unobserve(entry.target)}}),{threshold:.12});
    document.querySelectorAll('.reveal').forEach(el=>revealObserver.observe(el));
    // Observe only navigation targets; intermediary sections should not clear the active link.
    const links=[...document.querySelectorAll('.nav-links a')];
    const targets=links.map(link=>document.querySelector(link.getAttribute('href'))).filter(Boolean);
    const setActive=id=>links.forEach(link=>{const active=link.hash==='#'+id;link.classList.toggle('active',active);if(active)link.setAttribute('aria-current','location');else link.removeAttribute('aria-current')});
    const progress=document.getElementById('progress');
    let scrollFrame=0;
    function updateNavigation(){
      scrollFrame=0;
      const h=document.documentElement;
      const max=h.scrollHeight-h.clientHeight;
      const atBottom=max>0&&h.scrollTop>=max-8;
      const threshold=navShell.offsetHeight+Math.min(120,innerHeight*.15);
      const current=atBottom?targets.at(-1):targets.reduce((selected,el)=>el.getBoundingClientRect().top<=threshold?el:selected,targets[0]);
      if(current)setActive(current.id);
      progress.style.width=(max>0?Math.min(100,h.scrollTop/max*100):0)+'%';
    }
    function scheduleNavigation(){if(!scrollFrame)scrollFrame=requestAnimationFrame(updateNavigation)}
    window.addEventListener('scroll',scheduleNavigation,{passive:true});
    window.addEventListener('resize',scheduleNavigation,{passive:true});scheduleNavigation();
    const COMMUNITY_URL='https://vanitasx.com/api/v1/community';
    const liveCells=['liveUsers','liveActive','liveKeys','liveReqs','liveBots'].map(id=>document.getElementById(id));
    function animateValue(el,to){const value=Number(to);el.textContent=to==null||!Number.isFinite(value)?'—':value.toLocaleString(document.documentElement.lang==='ar'?'ar-EG':'en-US')}
    async function loadLive(){
      try{
        const r=await fetch(COMMUNITY_URL,{cache:'no-store'});if(!r.ok)throw new Error(r.status);
        const d=await r.json();
        animateValue(liveCells[0],d.users?.total);animateValue(liveCells[1],d.users?.active7d);
        animateValue(liveCells[2],d.activeApiKeys);animateValue(liveCells[3],d.requests24h);
        animateValue(liveCells[4],d.botsOnline);
        const st=document.getElementById('liveStamp');
        if(st)st.textContent=(document.documentElement.lang==='ar'?' · حُدّث ':' · updated ')+new Date(d.generatedAt).toLocaleTimeString(document.documentElement.lang,{hour:'2-digit',minute:'2-digit'});
      }catch(err){
        liveCells.forEach(c=>{c.textContent='—';c.dataset.v=''});const st=document.getElementById('liveStamp');if(st)st.textContent=document.documentElement.lang==='ar'?' · غير متاح الآن':' · temporarily unavailable';
      }
    }
    const metrics=document.querySelector('.metrics');
    let started=false;
    const startLive=()=>{if(started)return;started=true;loadLive();setInterval(()=>{if(!document.hidden)loadLive()},60000)};
    if('IntersectionObserver' in window&&metrics){const observer=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)){observer.disconnect();startLive()}},{rootMargin:'250px'});observer.observe(metrics)}else startLive();
const themeButton=document.getElementById('theme-toggle');
const root=document.documentElement;
const arabic=root.lang==='ar';
const colorScheme=matchMedia('(prefers-color-scheme: dark)');
function chosenTheme(){return root.dataset.theme|| (colorScheme.matches?'dark':'light')}
function updateTheme(){if(themeButton){const dark=chosenTheme()==='dark';themeButton.textContent=arabic?(dark?'الوضع الفاتح':'الوضع الداكن'):(dark?'Light theme':'Dark theme');themeButton.setAttribute('aria-pressed',String(dark))}}
try{const stored=localStorage.getItem('vanitas-theme');if(stored==='light'||stored==='dark')root.dataset.theme=stored}catch{/* system theme remains */}
colorScheme.addEventListener('change',updateTheme);updateTheme();
themeButton?.addEventListener('click',()=>{root.dataset.theme=chosenTheme()==='dark'?'light':'dark';try{localStorage.setItem('vanitas-theme',root.dataset.theme)}catch{/* current preference still works */}updateTheme()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&navLinks.classList.contains('open')){navLinks.classList.remove('open');menuBtn.setAttribute('aria-expanded','false');menuBtn.classList.remove('is-open');menuBtn.focus()}});

/* A small, opt-in pointer response: no loops, no touch tracking, no forced motion. */
const cover=document.querySelector('[data-portrait-depth]');
if(cover&&matchMedia('(hover:hover) and (pointer:fine)').matches&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
 let frame=0,bounds=null;
 const reset=()=>{if(frame)cancelAnimationFrame(frame);frame=0;bounds=null;cover.style.removeProperty('--light-x');cover.style.removeProperty('--light-y');cover.style.removeProperty('--portrait-x');cover.style.removeProperty('--portrait-y')};
 cover.addEventListener('pointerenter',()=>{bounds=cover.getBoundingClientRect()});
 cover.addEventListener('pointermove',e=>{
  if(e.pointerType==='touch'||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  if(!bounds)bounds=cover.getBoundingClientRect();
  const x=Math.max(0,Math.min(1,(e.clientX-bounds.left)/bounds.width)),y=Math.max(0,Math.min(1,(e.clientY-bounds.top)/bounds.height));
  if(frame)cancelAnimationFrame(frame);
  frame=requestAnimationFrame(()=>{cover.style.setProperty('--light-x',(x*100).toFixed(1)+'%');cover.style.setProperty('--light-y',(y*100).toFixed(1)+'%');cover.style.setProperty('--portrait-x',((x-.5)*5).toFixed(2)+'px');cover.style.setProperty('--portrait-y',((y-.5)*5).toFixed(2)+'px');frame=0});
 },{passive:true});
 cover.addEventListener('pointerleave',reset);cover.addEventListener('pointercancel',reset);matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change',reset);
}
