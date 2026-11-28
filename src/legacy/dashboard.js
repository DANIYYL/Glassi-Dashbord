const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const $=s=>document.querySelector(s);
const ease=t=>t>=1?1:1-Math.pow(2,-10*t);          // easeOutExpo
const fmt=n=>n>=1e4?Math.round(n/1e3)+'k':n>=1e3?(n/1e3).toFixed(1)+'k':Math.round(n)+'';

/* ---------- data ---------- */
const CH=[{n:'Organic search',c:'#5b8cff',s:.38,m:1.05},{n:'Paid search',c:'#2dd4bf',s:.27,m:.8},{n:'Clinic referrals',c:'#34d399',s:.17,m:1.3},{n:'Dental suppliers',c:'#f5b84b',s:.11,m:1.1},{n:'Direct',c:'#fb7185',s:.07,m:.9}];
const NORM=CH.reduce((a,c)=>a+c.s*c.m,0);
const F=[
 {name:'Visit to paid',desc:'From the first visit to the pricing page to a paid plan.',meta:'5 steps · 30 days',days:30,d:'+2.8%',start:48200,steps:['Visited pricing','Started trial','Booked a patient','Invited the team','Paid'],p:[100,20,9.1,5.8,3.83],q:[100,19.2,8.8,5.6,3.72]},
 {name:'Onboarding',desc:'From sign-up to an active clinic in week two.',meta:'5 steps · 14 days',days:14,d:'+10%',start:9400,steps:['Signed up','Created clinic','Added patients','Sent first invite','Active in week 2'],p:[100,82,68,52,41],q:[100,78,62,47,37]},
 {name:'Practice to Group',desc:'From a single practice to a multi-site group.',meta:'5 steps · 90 days',days:90,d:'+13%',start:3100,steps:['Single practice','Added a location','Added a manager','Shared reports','Group plan'],p:[100,31,14,7.9,4.7],q:[100,29,12.6,7,4.1]},
 {name:'Recall campaign',desc:'From a recall message to a booked visit.',meta:'4 steps · 21 days',days:21,d:'+7.0%',start:12600,steps:['Recall sent','Opened','Clicked booking link','Booked'],p:[100,46,27,17],q:[100,44,25,15.9]}
];
const chv=(f,k)=>f.p.map((p,i)=>f.start*CH[k].s*(p/100)*(i?CH[k].m/NORM:1));
const vals=(f,ch)=>ch<0?f.p.map((_,i)=>CH.reduce((a,_c,k)=>a+chv(f,k)[i],0)):chv(f,ch);

let fi=0,ch=-1,sel=1,prev=true,first=true;

/* ---------- animated number ---------- */
function count(el,to,delay=0,dur=1600){
  const from=el._v||0; el._v=to; cancelAnimationFrame(el._r); clearTimeout(el._t);
  if(RM){el.textContent=fmt(to);return}
  el._t=setTimeout(()=>{const t0=performance.now();
    (function step(t){const k=Math.min(1,(t-t0)/dur);el.textContent=fmt(from+(to-from)*ease(k));if(k<1)el._r=requestAnimationFrame(step)})(t0)},delay*1000);
}

/* ---------- sidebar ---------- */
const ICON={board:'<rect x="4" y="5" width="16" height="14" rx="3"/><path d="M9 5v14"/>',grid:'<rect x="4" y="4" width="6" height="6" rx="1.5"/><rect x="14" y="4" width="6" height="6" rx="1.5"/><rect x="4" y="14" width="6" height="6" rx="1.5"/><rect x="14" y="14" width="6" height="6" rx="1.5"/>',doc:'<path d="M7 3h7l4 4v14H7zM14 3v4h4"/>',funnel:'<path d="M4 5h16l-6 7v6l-4 2v-8z"/>',bars:'<path d="M5 6h14M5 11h9M5 16h5"/>',gear:'<circle cx="12" cy="12" r="3.5"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4"/>',user:'<circle cx="12" cy="8" r="3.5"/><path d="M5 20c1-4 4-5 7-5s6 1 7 5"/>',bld:'<path d="M6 3h12v18H6zM9 7h2M13 7h2M9 11h2M13 11h2M10 21v-4h4v4"/>',pie:'<circle cx="12" cy="12" r="8"/><path d="M12 4v8l5 4"/>',pulse:'<path d="M3 12h4l3-6 4 12 3-6h4"/>',pin:'<path d="M12 21s-6-5.5-6-10a6 6 0 0 1 12 0c0 4.5-6 10-6 10z"/><circle cx="12" cy="11" r="2"/>',route:'<circle cx="7" cy="6" r="2"/><circle cx="17" cy="18" r="2"/><path d="M7 8v3a3 3 0 0 0 3 3h4a3 3 0 0 1 3 3"/>',mega:'<path d="M4 10v4h3l7 4V6L7 10zM17 9a4 4 0 0 1 0 6"/>',team:'<circle cx="9" cy="8" r="3"/><circle cx="17" cy="9" r="2.3"/><path d="M3 19c.8-3.5 3-4.5 6-4.5s5.2 1 6 4.5M16 14.5c2.5 0 4 1 5 4"/>',set:'<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="2.5"/>'};
const LAYOUT=['logo','board','grid','|','doc','funnel','bars','gear','|','user','bld','pie','pulse','|','pin','route','mega','|','team','set','~','av'];
const DOTS=['gear','bld'];
const LBL={board:'Overview',grid:'Assistant',doc:'Reports',funnel:'Funnels',bars:'Cohorts',gear:'Devices',user:'Patients',bld:'Clinics',pie:'Revenue',pulse:'Activity',pin:'Locations',route:'Automations',mega:'Campaigns',team:'About',set:'Settings'};
const ROUTE={board:'overview',grid:'assistant',funnel:'funnels',bars:'cohorts',gear:'devices',route:'automations',team:'about'};
function toast(t){const e=$('#toast');e.textContent=t;e.classList.add('on');clearTimeout(e._t);e._t=setTimeout(()=>e.classList.remove('on'),1900)}
(function rail(){
  const r=$('#rail');let h='<div class="rpill" id="rp"></div>';
  LAYOUT.forEach(k=>{
    if(k==='|')h+='<div class="sep"></div>';else if(k==='~')h+='<div class="spacer"></div>';
    else if(k==='logo')h+='<div class="logo"><svg width="22" height="22" viewBox="0 0 24 24"><path d="M7 16a4 4 0 0 1 .5-8 5 5 0 0 1 9.5 1.5A3.3 3.3 0 0 1 17 16zM12 12v6M9.5 15.5 12 18l2.5-2.5"/></svg></div>';
    else if(k==='av')h+='<div class="av">AO</div>';
    else h+=`<button class="ri${ROUTE[k]?'':' dis'}" ${ROUTE[k]?'':'aria-disabled="true" title="Coming soon · به‌زودی" '}data-k="${k}" data-l="${LBL[k]}" aria-label="${LBL[k]}"><svg viewBox="0 0 24 24">${ICON[k]}</svg><span class="tx">${LBL[k]}</span>${DOTS.includes(k)?'<i></i>':''}</button>`;
  });
  r.innerHTML=h;
  r.onclick=e=>{const b=e.target.closest('.ri');if(!b)return;const k=b.dataset.k;if(ROUTE[k])location.hash=ROUTE[k]};
  let curK='',tmr=0;
  const place=(k,keep)=>{const el=r.querySelector(`[data-k=${k}]`),rp=$('#rp');if(!el)return;rp.style.top=el.offsetTop+'px';rp.style.height=el.offsetHeight+'px';
    if(!keep&&(el.offsetTop<r.scrollTop||el.offsetTop+el.offsetHeight>r.scrollTop+r.clientHeight))r.scrollTop=el.offsetTop-r.clientHeight/2};
  window.pillTo=(k,intro)=>{clearTimeout(tmr);curK=k;const el=r.querySelector(`[data-k=${k}]`),rp=$('#rp');
    r.querySelectorAll('.ri').forEach(x=>x.classList.toggle('on',x===el));
    if(intro&&!RM){rp.style.top=el.offsetTop+'px';rp.style.height='0px';tmr=setTimeout(()=>place(curK),450)}else place(k)};
  addEventListener('resize',()=>place(curK,true));if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>place(curK,true));
})();

/* ---------- saved funnels ---------- */
function buildSaved(){
  $('#saved').innerHTML=F.map((f,i)=>`<button class="sf in${i===fi?' on':''}" data-i="${i}" style="--d:${.95+i*.13}s">
    <div class="r"><span>${f.name}</span><span>${f.p[f.p.length-1]}%</span></div>
    <div class="r"><small>${f.meta}</small><span class="chip">${f.d}</span></div>
    <div class="mini">${f.p.map((p,j)=>`<i data-h="${Math.max(3,p/100*32)}" style="--bd:${1.5+i*.13+j*.07}s"></i>`).join('')}</div></button>`).join('');
  requestAnimationFrame(()=>requestAnimationFrame(()=>document.querySelectorAll('.mini i').forEach(e=>e.style.height=e.dataset.h+'px')));
  $('#saved').onclick=e=>{const b=e.target.closest('.sf');if(!b)return;fi=+b.dataset.i;sel=Math.min(1,F[fi].steps.length-1);
    document.querySelectorAll('.sf').forEach(x=>x.classList.toggle('on',x===b));buildChart()};
}
function buildChips(){
  $('#chips').innerHTML=[{n:'All channels',c:''},...CH].map((c,i)=>`<button class="cb${i-1===ch?' on':''}" data-c="${i-1}" ${c.c?`style="--c:${c.c}"`:''}>${c.c?'<i></i>':''}${c.n}</button>`).join('');
  $('#chips').onclick=e=>{const b=e.target.closest('.cb');if(!b)return;ch=+b.dataset.c;
    document.querySelectorAll('.cb').forEach(x=>x.classList.toggle('on',x===b));update()};
}

/* ---------- chart ---------- */
function buildChart(){
  const f=F[fi],n=f.steps.length,base=first?1.05:.05;
  $('#ctitle').textContent=f.name;$('#cdesc').textContent=f.desc;
  const c=$('#cols');c.style.setProperty('--n',n);
  c.innerHTML=f.steps.map((s,i)=>`<div class="col" data-i="${i}"><div class="lab">${i+1}. ${s}</div><div class="val">0</div><div class="pc"></div>
    <div class="track"><div class="hatch"></div><div class="fill" style="--bd:${base+i*.14}s"></div><div class="tick" style="--bd:${base+.25+i*.14}s"></div></div></div>`).join('')
    +'<div class="ring"></div>'+f.steps.slice(1).map(()=>'<div class="cv"></div>').join('');
  c.onclick=e=>{const k=e.target.closest('.col');if(!k)return;sel=+k.dataset.i;update()};
  update(base);
}
function update(base=0){
  const f=F[fi],v=vals(f,ch),n=v.length,pct=v.map(x=>x/v[0]*100),c=$('#cols');
  $('#chart').classList.toggle('noprev',!prev);
  c.querySelectorAll('.col').forEach((el,i)=>{
    el.classList.toggle('sel',i===sel);
    count(el.querySelector('.val'),v[i],base+i*.14+.1);
    el.querySelector('.pc').textContent=i?`${pct[i]<10?pct[i].toFixed(1):Math.round(pct[i])}% of start`:'100% of start';
    const bottom=Math.max(pct[i],1.8)+'%';
    el.querySelector('.fill').style.height=bottom;
    el.querySelector('.hatch').style.bottom=bottom;
    el.querySelector('.tick').style.bottom=Math.max(f.q[i],1.8)+'%';
  });
  const tr=c.querySelectorAll('.track'),ring=c.querySelector('.ring'),t=tr[sel];
  Object.assign(ring.style,{top:t.offsetTop-3+'px',height:t.offsetHeight+6+'px',left:t.offsetLeft-3+'px',width:t.offsetWidth+6+'px',opacity:1});
  if(first)ring.style.transitionDelay='0s';
  c.querySelectorAll('.cv').forEach((el,i)=>{
    const a=tr[i],r=v[i+1]/v[i]*100;
    el.textContent=r.toFixed(1)+'%';el.style.color=r<30?'var(--warn)':'var(--ink)';
    el.style.left=(L==='fa'?a.offsetLeft-7:a.offsetLeft+a.offsetWidth+7)+'px';el.style.top=a.offsetTop+a.offsetHeight/2+'px';
    setTimeout(()=>el.classList.add('show'),RM?0:(first?2000+i*140:700+i*100));
  });
  const last=pct[n-1],lq=f.q[n-1];
  $('#sub').innerHTML=`${F.length} funnels · ${f.name} converts <b>${f.p[n-1].toFixed(2)}%</b> over ${f.days} days`;
  $('#foot').innerHTML=`<span><b>Overall</b>${last.toFixed(2)}%</span><span>Last period ${lq.toFixed(2)}%</span><span>Dashed ticks: last period</span><span class="hint">Click a step for its detail</span>`;
  detail(f,v);first=false;
}
function detail(f,v){
  const per=CH.map((_,k)=>chv(f,k)[sel]),mx=Math.max(...per);
  $('#dt').textContent=`${sel+1}. ${f.steps[sel]}`;
  $('#dp').textContent=sel?`${Math.round(v[sel-1]-v[sel]).toLocaleString()} left after “${f.steps[sel-1]}”`:'Everyone who entered the funnel';
  $('#rows').innerHTML=CH.map((c,k)=>`<div class="row${k===ch?' me':''}"><span>${c.n}</span><div class="bar"><i data-w="${per[k]/mx*100}" style="--bd:${k*.08}s"></i></div><span>${Math.round(per[k]).toLocaleString()}</span></div>`).join('');
  requestAnimationFrame(()=>requestAnimationFrame(()=>document.querySelectorAll('.bar i').forEach(e=>e.style.width=e.dataset.w+'%')));
  let w=1,worst=100;v.forEach((x,i)=>{if(i&&x/v[i-1]*100<worst){worst=x/v[i-1]*100;w=i}});
  $('#lk').textContent=(100-worst).toFixed(1)+'% drop';
  $('#lkp').textContent=`${f.steps[w-1]} → ${f.steps[w]}: ${Math.round(v[w-1]-v[w]).toLocaleString()} didn’t continue.`;
}

/* ---------- controls ---------- */
$('#sw').onclick=e=>{prev=!prev;e.currentTarget.setAttribute('aria-checked',prev);update()};
$('#theme').onclick=()=>{const r=document.documentElement;r.dataset.theme=r.dataset.theme==='light'?'dark':'light'};
addEventListener('resize',()=>{if(page==='funnels')update()});

/* ---------- boot ---------- */
let page='',pillInit=false,cm='c',tr=3;
const NM=['Nov 2025','Dec 2025','Jan 2026','Feb 2026','Mar 2026','Apr 2026','May 2026','Jun 2026','Jul 2026','Aug 2026','Sep 2026','Oct 2026'],CN=[118,104,131,126,142,137,156,149,163,171,158,176],CV=[100,91,86,85,83,82,79,78,79,78,75,75];
const cv=(i,m)=>{if(!m)return 100;const v=CV[m]+((i*5+m*3)%4)-1;return Math.round(cm==='r'?Math.min(v+Math.min(m*1.2,10),108):v)};
const CAL='<rect x="4" y="5" width="16" height="15" rx="3"/><path d="M4 10h16M9 3v4M15 3v4"/>';
const SC=[['Month 1','after the first renewal','<path d="M20 12a8 8 0 1 1-2.5-5.8M20 4v4h-4"/>'],['Month 6','half a year in',CAL],['Month 11','the Nov 2025 cohort',CAL],['Strongest start','','<path d="m12 4 2.4 5 5.4.7-4 3.8 1 5.4-4.8-2.7-4.8 2.7 1-5.4-4-3.8 5.4-.7z"/>']];
function cp(el,to,delay=0){const from=el._v||0;el._v=to;clearTimeout(el._t);cancelAnimationFrame(el._r);
  if(RM){el.textContent=to.toFixed(1)+'%';return}
  el._t=setTimeout(()=>{const t0=performance.now();(function s(t){const k=Math.min(1,(t-t0)/1500);el.textContent=(from+(to-from)*ease(k)).toFixed(1)+'%';if(k<1)el._r=requestAnimationFrame(s)})(t0)},delay*1000)}
function mark(){document.querySelectorAll('#heat .hrow[data-i]').forEach(r=>r.classList.toggle('tr',+r.dataset.i===tr));$('#heat').classList.add('tracing')}
function ucoh(){
  document.querySelectorAll('#heat .hrow[data-i]').forEach(r=>{const i=+r.dataset.i;r.querySelectorAll('.cell').forEach(c=>{const v=cv(i,+c.dataset.m);c.textContent=v;c.style.background=`rgba(79,125,255,${(.16+.7*Math.min(1,Math.max(0,(v-70)/30))).toFixed(2)})`})});
  const wa=m=>{let a=0,b=0;for(let i=0;i<12-m;i++){a+=cv(i,m)*CN[i];b+=CN[i]}return a/b};
  let b=0,bv=0;for(let i=0;i<9;i++){const v=cv(i,3);if(v>bv){bv=v;b=i}}
  const els=document.querySelectorAll('#stats .v');[wa(1),wa(6),cv(0,11)].forEach((v,k)=>cp(els[k],v,.9+k*.12));
  els[3].textContent=NM[b];$('#stats .sc:nth-child(4) .s').textContent=bv+'% at month 3';
  $('#htitle').textContent=cm==='c'?'Clinics still paying':'Revenue still collected';
}
function buildCoh(){
  $('#stats').innerHTML=SC.map((s,i)=>`<div class="sc card in" style="--d:${.85+i*.12}s"><div class="k"><svg viewBox="0 0 24 24">${s[2]}</svg>${s[0]}</div><div class="v">0.0%</div><div class="s">${s[1]}</div></div>`).join('');
  const g=$('#heat');let h='<div class="hrow hh"><span>Cohort</span><span>Clinics</span>'+Array.from({length:12},(_,m)=>`<span>M${m}</span>`).join('')+'</div>';
  NM.forEach((n,i)=>{h+=`<div class="hrow" data-i="${i}"><span class="rl">${n}</span><span class="rc">${CN[i]}</span>`;for(let m=0;m<12;m++)h+=m<12-i?`<span class="cell" data-m="${m}" style="--d:${(.9+(i+m)*.05).toFixed(2)}s"></span>`:'<span></span>';h+='</div>'});
  g.innerHTML=h;g.className='heat';
  g.onclick=e=>{const r=e.target.closest('.hrow[data-i]');if(!r)return;tr=+r.dataset.i;mark()};
  ucoh();requestAnimationFrame(()=>requestAnimationFrame(()=>g.classList.add('go')));
  setTimeout(()=>{if(page==='cohorts')mark()},RM?0:2500);
}
$('#seg').onclick=e=>{const b=e.target.closest('button');if(!b)return;cm=b.dataset.m;$('#seg').dataset.m=cm;document.querySelectorAll('#seg button').forEach(x=>x.classList.toggle('on',x===b));ucoh()};
$('#burger').onclick=()=>{const s=$('.shell');s.classList.toggle('open');$('#burger').setAttribute('aria-expanded',s.classList.contains('open'))};
$('.shell').addEventListener('click',e=>{if(e.target===e.currentTarget&&innerWidth<=900)e.currentTarget.classList.remove('open')});
/* ---------- Overview ---------- */
let rg=0;
const RGS=[{n:'This Month',m:'May',k:0,u:24800,r:58600,s:98500,a:[12.5,21.4,18.7],mod:[12500,8200,6100,4300,2700]},{n:'Last Month',m:'Apr',k:2,u:22050,r:48250,s:83000,a:[8.1,14.2,9.6],mod:[10900,7300,5200,3900,2300]}];
const MD=[['GPT-4o','G'],['Claude 3.5','C'],['Gemini 1.5','G'],['Llama 3','L'],['Mistral Large','M']];
const TS=[['Direct',46,'#5b8aff'],['Organic Search',28,'#2dd4bf'],['Referral',16,'#a78bfa'],['Social Media',10,'#f5b84b']];
const kf=n=>(n/1000).toFixed(1)+'K',FM=[kf,n=>'$'+kf(n),kf];
function cu(el,to,f,delay=0,dur=1500){const from=el._v||0;el._v=to;clearTimeout(el._t);cancelAnimationFrame(el._r);
  if(RM){el.textContent=f(to);return}
  el._t=setTimeout(()=>{const t0=performance.now();(function s(t){const k=Math.min(1,(t-t0)/dur);el.textContent=f(from+(to-from)*ease(k));if(k<1)el._r=requestAnimationFrame(s)})(t0)},delay*1000)}
const series=g=>Array.from({length:30},(_,i)=>Math.round(Math.min(29000,Math.max(3000,(9000+i*420+6500*Math.sin(i/2.3+g.k)+2200*Math.sin(i*1.3))*(g.k?.86:1)))));
const smooth=p=>{let d=`M${p[0][0]},${p[0][1]}`;for(let i=0;i<p.length-1;i++){const a=p[i-1]||p[i],b=p[i],c=p[i+1],e=p[i+2]||c;d+=`C${(b[0]+(c[0]-a[0])/6).toFixed(1)},${(b[1]+(c[1]-a[1])/6).toFixed(1)} ${(c[0]-(e[0]-b[0])/6).toFixed(1)},${(c[1]-(e[1]-b[1])/6).toFixed(1)} ${c[0]},${c[1]}`}return d};
const setD=(el,D)=>{el.setAttribute('d',D);el.style.d=`path('${D}')`};
const spk=j=>{const a=Array.from({length:12},(_,i)=>Math.sin(i/1.9+j*1.7)*.5+i*.11+Math.sin(i*2.3+j)*.18),mn=Math.min(...a),mx=Math.max(...a);return smooth(a.map((v,i)=>[+(i*120/11).toFixed(1),+(34-(v-mn)/(mx-mn)*30).toFixed(1)]))};
let PTS=[],SER=[];
function buildOv(){
  const p=$('#p-overview'),g=RGS[rg],C=2*Math.PI*54;let cum=0;
  p.className='page';
  p.innerHTML=`<div class="head"><div><h1><span>Overview</span></h1><p class="in" style="--d:.9s">Users, revenue and AI traffic at a glance</p></div>
  <div class="acts in" style="--d:.8s"><button class="pillbtn rgbtn"><span id="rgn">${g.n}</span><svg viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"/></svg></button></div></div>
  <div class="kpis">${['Users','Revenue','Sessions'].map((l,j)=>`<div class="card kp in" style="--d:${.85+j*.12}s"><div><div class="l">${l}</div><div class="v">0</div><div class="dl"></div></div><svg class="spark" viewBox="0 0 120 40"><path pathLength="1" style="--d:${1.1+j*.15}s" stroke="${['#5b8aff','#4aa3ff','#8b7bff'][j]}"/></svg></div>`).join('')}</div>
  <div class="ovg">
   <section class="card in" style="--d:1.1s"><div class="ch-head"><div><h2>Performance</h2><p>Daily active users</p></div></div>
    <div class="pf" id="pf"><svg id="pfs" viewBox="0 0 640 260"><defs><linearGradient id="pfa" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6d5cff" stop-opacity=".55"/><stop offset="1" stop-color="#4f7dff" stop-opacity="0"/></linearGradient><linearGradient id="pfl" x1="0" x2="1"><stop offset="0" stop-color="#4f7dff"/><stop offset="1" stop-color="#9b7bff"/></linearGradient><clipPath id="pfc"><rect class="cr" id="pcr" x="0" y="0" width="640" height="260"/></clipPath></defs><g id="pgr"></g><g clip-path="url(#pfc)"><path id="pa" fill="url(#pfa)"/><path id="pl" fill="none" stroke="url(#pfl)" stroke-width="2.5" stroke-linecap="round"/><g id="pd" fill="#7ea0ff"></g></g><g class="pcur" id="pc"><line id="pcl" x1="0" x2="0" y1="24" y2="224"/></g><g class="pcur" id="pk"><circle r="9" fill="#5b8aff" opacity=".25"/><circle r="4.5" fill="#cfe0ff"/></g></svg><div class="tip" id="tip"></div></div></section>
   <section class="card in" style="--d:1.25s"><h2 class="t">Top AI models</h2><div id="mods">${MD.map(([n,t],i)=>`<div class="mr"><i class="mt">${t}</i><div><span>${n}</span><div class="mb"><b style="--d:${1.5+i*.1}s"></b></div></div><span class="mv">0</span></div>`).join('')}</div>
    <button class="pillbtn" id="va" style="margin-top:10px" disabled title='Coming soon · به‌زودی'>View all</button></section></div>
  <div class="ovg2">
   <section class="card in" style="--d:1.4s"><h2 class="t">Traffic sources</h2><div class="dn" id="dn"><div class="dc"><svg viewBox="0 0 140 140" style="transform:rotate(-90deg)"><circle cx="70" cy="70" r="54" fill="none" stroke="var(--track)" stroke-width="16"/>${TS.map(([n,q,c],i)=>{const l=q/100*C,o=-cum/100*C;cum+=q;return `<circle class="seg" data-i="${i}" cx="70" cy="70" r="54" stroke="${c}" style="--l:${(l-3).toFixed(1)}px;--d:${1.6+i*.15}s;stroke-dashoffset:${o.toFixed(1)}px"/>`}).join('')}</svg><div><b id="tot">0</b><small>Total</small></div></div>
    <div>${TS.map(([n,q,c],i)=>`<div class="lg" data-i="${i}" style="--c:${c}"><i></i><span>${n}</span><span>${q}%</span></div>`).join('')}</div></div></section>
   <section class="card in" style="--d:1.55s"><div class="hello"><span class="sp"><svg width="22" height="22" viewBox="0 0 24 24"><path d="M12 3c.8 4.6 2.4 6.2 7 7-4.6.8-6.2 2.4-7 7-.8-4.6-2.4-6.2-7-7 4.600-.8 6.200-2.400 7-7z"/></svg></span><br>Hi there! 👋<br>How can I help you today?</div><button class="pillbtn ghost" id="oa">Open assistant</button></section></div>`;
  p.onclick=e=>{if(e.target.closest('.rgbtn')){rg^=1;updOv()}else if(e.target.closest('#va'))toast('Full model list isn’t in this prototype');else if(e.target.closest('#oa'))location.hash='assistant'};
  const dn=$('#dn');dn.onmouseover=e=>{const t=e.target.closest('[data-i]');t?dn.dataset.hi=t.dataset.i:delete dn.dataset.hi};dn.onmouseleave=()=>delete dn.dataset.hi;
  const sv=$('#pf svg'),mv=e=>{const r=sv.getBoundingClientRect();at(Math.round(((e.clientX-r.left)/r.width*PW-44)/((PW-56)/29)))};sv.onpointermove=mv;sv.onpointerdown=mv;
  updOv();requestAnimationFrame(()=>requestAnimationFrame(()=>p.classList.add('go')));
  setTimeout(()=>{if(page==='overview')at(21)},RM?0:2500);
}
let PW=640,PH=260,CURI=21,rzT=0;
const px=i=>44+i*(PW-56)/29,py=v=>PH-36-v/30000*(PH-60);
function pfDraw(){const el=$('#pf');if(!el||!$('#pgr'))return;const g=RGS[rg];
  PW=Math.max(300,Math.round(el.clientWidth||640));PH=innerWidth>900?Math.round(Math.min(340,Math.max(240,innerHeight*.3))):240;
  $('#pfs').setAttribute('viewBox',`0 0 ${PW} ${PH}`);$('#pcr').setAttribute('width',PW);$('#pcr').setAttribute('height',PH);
  $('#pgr').innerHTML=[[0,'0'],[10000,'10K'],[20000,'20K'],[30000,'30K']].map(([v,t])=>`<line class="gl" x1="44" x2="${PW-12}" y1="${py(v)}" y2="${py(v)}"/><text class="ax" x="34" y="${py(v)+4}" text-anchor="end">${t}</text>`).join('')+[0,7,14,21,28].map(i=>`<text class="ax" data-i="${i}" x="${px(i).toFixed(1)}" y="${PH-10}" text-anchor="middle">${g.m} ${i+1}</text>`).join('');
  $('#pcl').setAttribute('y1',py(30000));$('#pcl').setAttribute('y2',py(0));
  const S=SER=series(g),P=PTS=S.map((v,i)=>[+px(i).toFixed(1),+py(v).toFixed(1)]),L=smooth(P),b=py(0).toFixed(1);
  setD($('#pl'),L);setD($('#pa'),L+`L${P[29][0]},${b}L${P[0][0]},${b}Z`);
  $('#pd').innerHTML=P.map((q,i)=>i%3==1?`<circle cx="${q[0]}" cy="${q[1]}" r="3.5"/>`:'').join('');at(CURI)}
addEventListener('resize',()=>{if(page==='overview'){clearTimeout(rzT);rzT=setTimeout(pfDraw,120)}});
function at(i){if(!PTS.length)return;i=Math.max(0,Math.min(29,i));const[x,y]=PTS[i],g=RGS[rg];CURI=i;
  $('#pc').style.transform=`translate(${x}px,0)`;$('#pk').style.transform=`translate(${x}px,${y}px)`;$('#pc').classList.add('on');$('#pk').classList.add('on');
  const t=$('#tip');t.style.left=Math.max(56,Math.min(PW-56,x))/PW*100+'%';t.style.top=y/PH*100+'%';t.classList.add('on');t.innerHTML=`<b>${g.m} ${i+1}</b>${kf(SER[i])} Users`}
function updOv(){
  const g=RGS[rg];
  $('#rgn').textContent=g.n;
  document.querySelectorAll('.kp').forEach((c,j)=>{cu(c.querySelector('.v'),[g.u,g.r,g.s][j],FM[j],.9+j*.12);c.querySelector('.dl').textContent='+'+g.a[j]+'%';setD(c.querySelector('path'),spk(j+rg*3))});
  pfDraw();
  const mx=Math.max(...g.mod);document.querySelectorAll('.mr').forEach((r,i)=>{cu(r.querySelector('.mv'),g.mod[i],kf,1.4+i*.1);r.querySelector('b').style.setProperty('--w',g.mod[i]/mx*100+'%')});
  cu($('#tot'),g.u,kf,1.5);
}
/* ---------- AI Assistant ---------- */
let asB=false;
function ans(q){if(L==='fa')return ansFa(q);const g=RGS[rg],S=series(g),m=Math.max(...S),mi=S.indexOf(m),s=q.toLowerCase(),has=(...w)=>w.some(x=>s.includes(x)),sum=g.mod.reduce((a,b)=>a+b,0);
  if(has('user','trend','grow'))return `Users are up ${g.a[0]}% to ${kf(g.u)} (${g.n.toLowerCase()}). The peak was ${g.m} ${mi+1} with ${kf(m)} users, and the trend is still climbing.`;
  if(has('revenue','money','sales'))return `Revenue reached $${kf(g.r)} (+${g.a[1]}%), about $${(g.r/g.u).toFixed(2)} per user. It is growing faster than the user base.`;
  if(has('session'))return `${kf(g.s)} sessions (+${g.a[2]}%), about ${(g.s/g.u).toFixed(1)} sessions per user.`;
  if(has('model','gpt','claude','ai'))return `GPT-4o leads with ${kf(g.mod[0])} requests, ${Math.round(g.mod[0]/sum*100)}% of AI traffic. Claude 3.5 follows with ${kf(g.mod[1])}.`;
  if(has('traffic','source','where','direct'))return 'Direct brings 46% of visitors, Organic Search 28%, Referral 16% and Social Media 10%.';
  if(has('funnel','cohort','retention','convert'))return 'Visit to paid converts 3.83% over 30 days, and about 91% of clinics are still paying after month 1. Open Funnels or Cohorts from the menu for detail.';
  return 'I can look at users, revenue, sessions, AI models, traffic sources, funnels or cohorts. Try one of the suggestions.';}
function say(q){q=q.trim();if(!q)return;const m=$('#msgs');
  m.insertAdjacentHTML('beforeend',`<div class="m u in">${q.replace(/</g,'&lt;')}</div><div class="m a in" style="--d:.25s"><div class="dots"><i></i><i></i><i></i></div></div>`);
  const b=m.lastElementChild;m.scrollTop=m.scrollHeight;
  setTimeout(()=>{const w=ans(q).split(' ');let i=0;b.textContent='';const t=setInterval(()=>{b.textContent=w.slice(0,++i).join(' ');m.scrollTop=m.scrollHeight;if(i>=w.length)clearInterval(t)},RM?0:32)},RM?0:1000)}
function buildAs(){
  if(asB)return;asB=true;
  $('#p-assistant').innerHTML=`<div class="head"><div><h1><span>AI Assistant</span></h1><p class="in" style="--d:.9s">Ask about users, revenue, models or traffic</p></div></div>
  <div class="chatg"><section class="card chat in" style="--d:.8s"><div class="msgs" id="msgs"><div class="hello"><span class="sp"><svg width="22" height="22" viewBox="0 0 24 24"><path d="M12 3c.8 4.6 2.4 6.2 7 7-4.6.8-6.2 2.4-7 7-.8-4.6-2.4-6.2-7-7 4.6-.8 6.2-2.4 7-7z"/></svg></span><br>Hi there! 👋<br>How can I help you today?</div></div>
   <div class="sugg" id="sugg">${['How are users trending?','Which AI model leads?','Where does traffic come from?','Summarize revenue'].map(t=>`<button>${t}</button>`).join('')}</div>
   <div class="cin"><input id="ci" placeholder="Ask anything about your analytics…" autocomplete="off"><button class="send" id="cs" aria-label="Send"><svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button></div></section>
   <aside class="card in" style="--d:1s"><p class="lbl">Today’s insights</p>
    <div class="ins"><b>Revenue outpaces users</b><span>+21.4% against +12.5% this month.</span></div>
    <div class="ins"><b>GPT-4o drives 37% of requests</b><span>Claude 3.5 is second at 8.2K.</span></div>
    <div class="ins"><b>Direct is the top source</b><span>46% of 24.8K visitors.</span></div></aside></div>`;
  const go=()=>{const i=$('#ci');say(i.value);i.value=''};
  $('#sugg').onclick=e=>{if(e.target.tagName==='BUTTON')say(e.target.textContent)};
  $('#cs').onclick=go;$('#ci').onkeydown=e=>{if(e.key==='Enter')go()};
}
/* ---------- shared ---------- */
const IC2={bulb:`<path d='M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z'/>`,lock:`<rect x='5' y='11' width='14' height='9' rx='2.5'/><path d='M8 11V8a4 4 0 0 1 8 0v3'/>`,clock:`<circle cx='12' cy='12' r='8.5'/><path d='M12 7.5V12l3 2'/>`,cam:`<rect x='3' y='6' width='14' height='12' rx='3'/><path d='m17 10 4-2.5v9L17 14'/>`,play:`<path d='M8 5.5v13l11-6.5z'/>`,check:`<circle cx='12' cy='12' r='9'/><path d='m8 12.5 2.8 2.8L16 9.5'/>`,warn:`<path d='M12 4 2.8 19.5h18.4z'/><path d='M12 10v4.5M12 17.2v.1'/>`,alert:`<circle cx='12' cy='12' r='9'/><path d='M12 7.5v5.5M12 16.2v.1'/>`,shield:`<path d='M12 3 5 6v5c0 4.5 3 8 7 10 4-2 7-5.5 7-10V6z'/><path d='M12 8.5v4M12 15.5v.1'/>`,bolt:`<path d='M13 3 5 13.5h6L10 21l8-10.5h-6z'/>`,plug:`<rect x='4' y='4' width='16' height='16' rx='5'/><path d='M9.5 10v2M14.5 10v2M10 16h4'/>`,sun:`<circle cx='12' cy='12' r='4'/><path d='M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4'/>`,moon:`<path d='M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z'/>`};
const sv=k=>`<svg viewBox='0 0 24 24'>${IC2[k]||ICON[k]}</svg>`;
function drag(el,cb){el.onpointerdown=e=>{e.preventDefault();el.setPointerCapture(e.pointerId);el.classList.add('dr');const mv=ev=>cb(ev,el.getBoundingClientRect());mv(e);el.onpointermove=mv;el.onpointerup=el.onpointercancel=()=>{el.onpointermove=null;el.classList.remove('dr')}}}
/* ---------- Devices ---------- */
const DV={room:-1,light:{on:true,v:70},heat:{on:true,t:22},fan:{on:true,s:2},air:{on:true,v:60},lock:{on:true},plug:{on:false},cam:{on:true}};
const DR={light:0,cam:0,heat:1,fan:1,air:2,plug:2,lock:3},DK=Object.keys(DR);
const RMS=[['Living room','#4f7dff',`<path d='M5 13v-3a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3v3M3 13h18v4H3zM6 17v2M18 17v2'/>`],['Bedroom','#2dd4bf',`<path d='M3 18V7M3 13h18v5M21 13v-2a3 3 0 0 0-3-3h-7v5'/>`],['Office','#8b7bff',`<path d='M3 9h18M5 9v10M19 9v10M9 9v5h6V9'/>`],['Entrance','#f5b84b',`<path d='M6 21V4h12v17M4 21h16M14 12h.01'/>`]];
const EN=[3,2,4,3,6,4,5,3,7,5,9,12,8,6];let dvT;
function buildDv(){
  const p=$('#p-devices');p.className='page';let n=0;const d=()=>`style='--d:${(.9+n++*.08).toFixed(2)}s'`;
  const house=`<svg class='hs' viewBox='0 0 300 170'><g fill='none' stroke='rgba(130,165,255,.65)' stroke-width='1.6' stroke-linejoin='round' stroke-linecap='round'><path class='dw' pathLength='1' d='M16 84 150 18 284 84'/><path class='dw' pathLength='1' style='--d:1.1s' d='M38 80V152H262V80'/><path class='dw' pathLength='1' style='--d:1.3s' d='M8 152H292M150 18V46'/>${[54,108,162].map((x,i)=>`<rect class='dw' pathLength='1' style='--d:${1.4+i*.15}s' x='${x}' y='94' width='40' height='36' rx='4'/>`).join('')}<rect class='dw' pathLength='1' style='--d:1.9s' x='214' y='94' width='34' height='58' rx='4'/></g>${[[74,112],[128,112],[182,112],[231,123]].map(([x,y],i)=>`<circle class='hd' data-i='${i}' cx='${x}' cy='${y}' r='5' style='color:${RMS[i][1]};fill:${RMS[i][1]};animation-delay:${i*.5}s'/>`).join('')}</svg>`;
  const dots=[1,2,3,4].map(k=>Array.from({length:6*k},(_,j)=>{const a=j/(6*k)*6.283;return `<circle cx='${(40+9*k*Math.cos(a)).toFixed(1)}' cy='${(40+9*k*Math.sin(a)).toFixed(1)}' r='${(2.1-.3*k).toFixed(2)}' opacity='${(1-.18*k).toFixed(2)}'/>`}).join('')).join('');
  const tg=k=>`<button class='tg' data-t='${k}' role='switch' aria-label='${k}'></button>`;
  const arc=`M31.8 108.2A54 54 0 1 1 108.2 108.2`;
  p.innerHTML=`<div class='head'><div><h1><span>Devices</span></h1><p class='in' style='--d:.9s' id='dsub'></p></div><div class='acts in' style='--d:.8s'><button class='pillbtn' id='alloff'>All off</button></div></div>
  <div class='dvh'><section class='card in hero' style='--d:.8s'>${house}<div class='side'><div class='mn'><svg class='wf' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round'><path d='M3 9a14 14 0 0 1 18 0'/><path d='M6 12.500a9 9 0 0 1 12 0'/><path d='M9 16a4.500 4.500 0 0 1 6 0'/></svg><b>Strong</b>Wi‑Fi · 5 GHz</div><div class='mn'><b id='bt'>0%</b>Hub battery<div class='bt'><i style='--w:82%'></i></div></div></div></section>
  <div class='rooms'>${RMS.map(([nm,c,ic],i)=>`<button class='rm in' data-r='${i}' style='--c:${c};--d:${1+i*.1}s'><svg viewBox='0 0 24 24'>${ic}</svg><span><b>${nm}</b><small></small></span></button>`).join('')}</div></div>
  <div class='dvg'>
   <div class='dt in' data-d='light' ${d()}><div class='vis'><svg id='bulb' viewBox='0 0 48 64' width='58'><path class='bf' d='M24 4a16 16 0 0 0-9 29c2 2 3 4 3 7h12c0-3 1-5 3-7A16 16 0 0 0 24 4z'/><path d='M18 46h12M19 52h10M21 58h6' stroke='#9aa6c8' stroke-width='3' stroke-linecap='round' fill='none'/></svg><div class='vs' id='lv'><i id='lvf'></i><b id='lvk'></b></div></div><div class='ft'><span>Ceiling light<small id='lvt'></small></span>${tg('light')}</div></div>
   <div class='dt in' data-d='heat' ${d()}><div class='vis'><div class='dl2' id='dial'><svg viewBox='0 0 140 140'><defs><linearGradient id='dg' x1='0' x2='1'><stop offset='0' stop-color='#3fa9ff'/><stop offset='1' stop-color='#ff5d73'/></linearGradient></defs><path d='${arc}' pathLength='100' fill='none' stroke='var(--track)' stroke-width='9' stroke-linecap='round'/><path class='pa' id='dpa' d='${arc}' pathLength='100' fill='none' stroke='url(#dg)' stroke-width='9' stroke-linecap='round' stroke-dasharray='0 100'/><circle id='dk' r='8' fill='#fff' cx='31.8' cy='108.2'/></svg><div class='dtx'><b id='dtv'></b><small id='dts'></small></div></div></div><div class='ft'><span>Thermostat<small>Bedroom</small></span>${tg('heat')}</div></div>
   <div class='dt in' data-d='fan' ${d()}><div class='vis' style='flex-direction:column'><svg viewBox='0 0 64 64' width='72'><g id='fb' fill='#2dd4bf' fill-opacity='.8'>${[0,120,240].map(a=>`<path d='M32 30c-3-10 1-19 11-21 4 9-1 18-11 21z' transform='rotate(${a} 32 32)'/>`).join('')}</g><circle cx='32' cy='32' r='4' fill='#9fe9dc'/></svg><div class='spd' id='spd'>${[1,2,3].map(k=>`<button data-s='${k}'>${k}</button>`).join('')}</div></div><div class='ft'><span>Ceiling fan<small id='fns'></small></span>${tg('fan')}</div></div>
   <div class='dt in' data-d='air' ${d()}><div class='vis' style='flex-direction:column'><svg viewBox='0 0 80 80' width='84'><g class='rot' fill='#34d399'>${dots}</g><circle class='cdot' cx='40' cy='40' r='5' fill='#6ee7b7'/></svg><div class='hb' id='ab'><i id='abf'></i></div></div><div class='ft'><span>Air purifier<small id='ars'></small></span>${tg('air')}</div></div>
   <div class='dt in w2' data-d='cam' ${d()}><div class='vis' style='padding:0;align-items:stretch'><div class='cam'><svg viewBox='0 0 300 130' preserveAspectRatio='xMidYMid slice'><rect x='22' y='18' width='64' height='62' rx='3' fill='#0e1c38'/><path d='M54 18v62M22 49h64' stroke='#07101f' stroke-width='2'/><rect x='116' y='72' width='130' height='34' rx='11' fill='#0b1530'/><rect x='126' y='56' width='110' height='26' rx='9' fill='#0d1936'/><rect x='262' y='40' width='8' height='70' rx='3' fill='#0b1530'/><circle cx='266' cy='36' r='12' fill='#12224a'/></svg><span class='rec'>REC</span><span class='ct' id='cc'></span><i class='scan'></i><div class='coff'>Camera off</div></div></div><div class='ft'><span>Living room camera<small>Recording · 1080p</small></span>${tg('cam')}</div></div>
   <div class='dt in' data-d='lock' ${d()}><div class='vis'><div class='lk' id='lkb'><i class='lr'></i><svg viewBox='0 0 64 64' width='52'><path id='shk' d='M20 28v-7a12 12 0 0 1 24 0v7' fill='none' stroke='#5eead4' stroke-width='5' stroke-linecap='round'/><rect x='14' y='28' width='36' height='26' rx='6' fill='#2dd4bf' fill-opacity='.85'/><circle cx='32' cy='39' r='4' fill='#06231f'/><path d='M32 42v6' stroke='#06231f' stroke-width='3' stroke-linecap='round'/></svg></div></div><div class='ft'><span>Front door<small id='lks'></small></span>${tg('lock')}</div></div>
   <div class='dt in' data-d='plug' ${d()}><div class='vis'><div class='pl'><svg class='ic' viewBox='0 0 24 24' width='42' fill='none' stroke='currentColor' stroke-width='1.6' stroke-linecap='round'>${IC2.plug}</svg></div></div><div class='ft'><span>Smart plug<small id='pws'></small></span>${tg('plug')}</div></div>
  </div>
  <section class='card in' style='--d:1.7s'><div class='eh'><div><h2>Energy today</h2><p id='ekw'></p></div><div class='bg'><svg viewBox='0 0 24 24'>${IC2.bolt}</svg></div></div><div class='eb'>${EN.map((v,i)=>`<div data-v='${(v*.2).toFixed(1)} kWh'><i style='--h:${v/12*78}%;--d:${1.9+i*.06}s'></i><span>${i%2?'':String(8+i).padStart(2,'0')}</span></div>`).join('')}</div></section>`;
  p.onclick=e=>{
    const t=e.target.closest('.tg');if(t){const s=DV[t.dataset.t];s.on=!s.on;applyDv();return}
    const r=e.target.closest('.rm');if(r){const i=+r.dataset.r;DV.room=DV.room===i?-1:i;applyDv();return}
    const sp=e.target.closest('#spd button');if(sp){DV.fan.s=+sp.dataset.s;DV.fan.on=true;applyDv();return}
    if(e.target.closest('#lkb')){DV.lock.on=!DV.lock.on;applyDv();return}
    if(e.target.closest('#alloff')){const any=DK.some(k=>DV[k].on);DK.forEach(k=>DV[k].on=!any);applyDv()}};
  drag($('#lv'),(ev,r)=>{DV.light.v=Math.round(Math.max(.05,Math.min(1,1-(ev.clientY-r.top)/r.height))*100);DV.light.on=true;applyDv()});
  drag($('#ab'),(ev,r)=>{DV.air.v=Math.round(Math.max(.1,Math.min(1,(ev.clientX-r.left)/r.width))*100);DV.air.on=true;applyDv()});
  drag($('#dial'),(ev,r)=>{const a=Math.atan2(ev.clientY-(r.top+r.height/2),ev.clientX-(r.left+r.width/2))*180/Math.PI;let q=((a-135)%360+360)%360;if(q>270)q=q>315?0:270;DV.heat.t=Math.round((16+q/270*14)*2)/2;DV.heat.on=true;applyDv()});
  requestAnimationFrame(()=>requestAnimationFrame(()=>{p.classList.add('go');applyDv();cu($('#bt'),82,v=>Math.round(v)+'%',1.4);cu($('#ekw'),EN.reduce((a,b)=>a+b,0)*.2,v=>v.toFixed(1)+' kWh · peak at 19:00',1.8)}));
  clearInterval(dvT);dvT=setInterval(tickDv,1000);tickDv();
}
function tickDv(){const c=$('#cc');if(!c||$('#p-devices').hidden)return;c.textContent=new Date().toLocaleTimeString([], {hour12:false});if(DV.plug.on)$('#pws').textContent=(38+Math.round(Math.random()*8))+' W'}
function applyDv(){
  const S=DV,p=$('#p-devices');if(!p||p.hidden||!$('#bulb'))return;
  p.querySelectorAll('.tg').forEach(t=>t.setAttribute('aria-checked',S[t.dataset.t].on));
  p.querySelectorAll('.dt').forEach(t=>{const k=t.dataset.d;t.classList.toggle('off',!S[k].on);t.classList.toggle('dim',S.room>=0&&DR[k]!==S.room)});
  p.querySelectorAll('.rm').forEach((r,i)=>{r.classList.toggle('on',i===S.room);const ds=DK.filter(k=>DR[k]===i);r.querySelector('small').textContent=`${ds.filter(k=>S[k].on).length}/${ds.length} active`});
  p.querySelectorAll('.hd').forEach((h,i)=>h.classList.toggle('sel',i===S.room));
  const L=S.light;$('#bulb').style.setProperty('--g',L.on?L.v*.3+'px':'0px');$('#lvf').style.height=L.v+'%';$('#lvk').style.bottom=L.v+'%';$('#lvt').textContent=L.on?L.v+'% brightness':'Off';
  const H=S.heat,hp=(H.t-16)/14,a=(135+270*hp)*Math.PI/180;
  $('#dpa').style.strokeDasharray=`${hp*100} 100`;$('#dk').setAttribute('cx',70+54*Math.cos(a));$('#dk').setAttribute('cy',70+54*Math.sin(a));$('#dtv').textContent=H.t+'°';$('#dts').textContent=H.on?(H.t<22?'Cooling':'Heating'):'Off';
  $('#fb').style.setProperty('--sp',['1.6s','.9s','.5s'][S.fan.s-1]);document.querySelectorAll('#spd button').forEach(b=>b.classList.toggle('on',+b.dataset.s===S.fan.s));$('#fns').textContent=S.fan.on?'Speed '+S.fan.s:'Off';
  $('#abf').style.width=S.air.v+'%';$('#ars').textContent=S.air.on?`${S.air.v}% · PM2.5 12 Good`:'Off';
  $('#lks').textContent=S.lock.on?'Locked':'Unlocked';
  $('#pws').textContent=S.plug.on?'42 W':'Off';
  const on=DK.filter(k=>S[k].on).length;$('#dsub').textContent=`${on} of ${DK.length} devices on · 4 rooms`;$('#alloff').textContent=on?'All off':'All on';
}
/* ---------- Automations ---------- */
const AU={fl:[true,true],sc:2,al:4};
const FL=[['Arrive home',[['pin','Geofence'],['bulb','Lights on'],['lock','Unlock door']]],['Night routine',[['clock','22:30'],['bulb','Dim lights'],['lock','Lock door'],['cam','Cameras on']]]];
const SCH=[['06:00',21],['09:00',18],['17:30',22],['22:00',19]];
const SCN=[['Good morning','sun','#f5b84b','ok'],['Away','lock','#8b7bff','wn'],['Movie','play','#4f7dff','ok'],['Night','moon','#2dd4bf','ok']];
const AL=[['ok','check','Backup completed','Hub · 2 min ago'],['warn','warn','Front door open for 12 min','Entrance · 12 min ago'],['err','alert','Garage hub offline','Reconnecting…'],['crit','shield','Smoke sensor battery critical','Hallway · replace now']];
function buildAu(){
  const p=$('#p-automations');p.className='page';AU.al=4;
  p.innerHTML=`<div class='head'><div><h1><span>Automations</span></h1><p class='in' style='--d:.9s' id='asub'></p></div><div class='acts in' style='--d:.8s'><button class='pillbtn prim' id='nf' disabled title='Coming soon · به‌زودی'>+ New flow</button></div></div>
  <div class='sns'>${SCN.map(([n,ic,c],i)=>`<button class='sn in' data-s='${i}' style='--c:${c};--d:${.8+i*.1}s'><i class='sp2'></i><div class='ico'>${sv(ic)}</div><span><b>${n}</b><small>Tap to run</small></span></button>`).join('')}</div>
  <div class='aug'><div class='stk'>
   <section class='card in' style='--d:1.1s'><p class='lbl'>Flows</p>${FL.map(([n,st],i)=>`<div class='fw'><div class='fh'><span>${n}</span><button class='tg' data-f='${i}' role='switch' aria-label='${n}'></button></div><div class='fl' data-f='${i}'>${st.map(([k,l],j)=>(j?`<i class='cn' style='--dl:${j*.4}s'></i>`:'')+`<div class='st'><div class='nd'>${sv(k)}</div><small>${l}</small></div>`).join('')}</div></div>`).join('')}</section>
   <section class='card in' style='--d:1.25s'><div class='fh'><span>Heating schedule</span><small id='stt' style='color:var(--mute);font-weight:400'></small></div><div class='tl'><div class='tk'></div><div class='tf' id='tf'></div>${SCH.map(([t,v],i)=>`<div class='tp' data-i='${i}' style='inset-inline-start:${i/3*100}%'><span class='t1'>${v}°</span><span class='t2'>${t}</span></div>`).join('')}</div></section></div>
   <section class='card in' style='--d:1.4s'><div class='fh'><span>Alerts</span><button class='pillbtn' id='clr' style='height:34px'>Clear all</button></div><div id='als'>${AL.map(([c,ic,t,s],i)=>`<div class='al ${c}' data-i='${i}'><div><div class='ai'>${sv(ic)}<span>${t}<small>${s}</small></span><button aria-label='Dismiss'>×</button></div></div></div>`).join('')}</div></section></div>`;
  p.onclick=e=>{
    const t=e.target.closest('.tg');if(t){AU.fl[+t.dataset.f]=!AU.fl[+t.dataset.f];updAu();return}
    const tp=e.target.closest('.tp');if(tp){AU.sc=+tp.dataset.i;updAu();return}
    const b=e.target.closest('.ai button');if(b){b.closest('.al').classList.add('gone');AU.al--;updAu();return}
    if(e.target.closest('#clr')){p.querySelectorAll('.al:not(.gone)').forEach((a,i)=>setTimeout(()=>a.classList.add('gone'),i*120));AU.al=0;updAu();return}
    if(e.target.closest('#nf')){toast('Flow builder isn’t in this prototype');return}
    const sn=e.target.closest('.sn');if(sn&&!sn.classList.contains('ld')){
      const[n,ic,c,res]=SCN[+sn.dataset.s],sm=sn.querySelector('small'),ico=sn.querySelector('.ico');
      sn.classList.remove('ok','wn');sn.classList.add('ld');sm.textContent='Applying…';
      setTimeout(()=>{sn.classList.remove('ld');sn.classList.add(res);ico.innerHTML=sv(res==='ok'?'check':'warn');sm.textContent=res==='ok'?'Applied to 6 devices':'Door left unlocked';toast(res==='ok'?n+' applied':n+': one device needs attention')},RM?0:1500);
      setTimeout(()=>{sn.classList.remove('ok','wn');ico.innerHTML=sv(ic);sm.textContent='Tap to run'},RM?0:5000)}};
  updAu();
  requestAnimationFrame(()=>requestAnimationFrame(()=>p.classList.add('go')));
}
function updAu(){
  const p=$('#p-automations');if(!p)return;
  p.querySelectorAll('.tg[data-f]').forEach(t=>t.setAttribute('aria-checked',AU.fl[+t.dataset.f]));
  p.querySelectorAll('.fl').forEach(f=>f.classList.toggle('off',!AU.fl[+f.dataset.f]));
  p.querySelectorAll('.tp').forEach((t,i)=>t.classList.toggle('on',i<=AU.sc));
  $('#tf').style.width=AU.sc/3*100+'%';$('#stt').textContent=`Now ${SCH[AU.sc][0]} → ${SCH[AU.sc][1]}°`;
  $('#asub').textContent=`${AU.fl.filter(Boolean).length} active flows · 4 scenes · ${AU.al} alerts`;
}
/* ---------- i18n (EN / FA + RTL) ---------- */
let L='en';try{L=localStorage.getItem('lg')||((navigator.language||'').startsWith('fa')?'fa':'en')}catch(e){}
const MON={Jan:'ژانویه',Feb:'فوریه',Mar:'مارس',Apr:'آوریل',May:'می',Jun:'ژوئن',Jul:'ژوئیه',Aug:'اوت',Sep:'سپتامبر',Oct:'اکتبر',Nov:'نوامبر',Dec:'دسامبر'};
const FD={'About':'درباره','Overview':'نمای کلی','AI Assistant':'دستیار هوشمند','Assistant':'دستیار','Reports':'گزارش‌ها','Funnels':'قیف‌ها','Cohorts':'گروه‌ها','Devices':'دستگاه‌ها','Automations':'اتوماسیون‌ها','Patients':'بیماران','Clinics':'کلینیک‌ها','Revenue':'درآمد','Activity':'فعالیت','Locations':'شعبه‌ها','Campaigns':'کمپین‌ها','Team':'تیم','Settings':'تنظیمات','Analytics':'تحلیل‌ها','›':'‹','+ New':'+ جدید','Live':'زنده','Search clinics, people, reports…':'جستجوی کلینیک، افراد، گزارش‌ها…',
'Export':'خروجی','Headline funnel':'قیف اصلی','Saved funnels':'قیف‌های ذخیره‌شده','Visit to paid':'از بازدید تا پرداخت','Onboarding':'شروع به کار','Practice to Group':'از مطب تا گروه','Recall campaign':'کمپین یادآوری',
'From the first visit to the pricing page to a paid plan.':'از اولین بازدید صفحه‌ی قیمت تا خرید طرح پولی.','From sign-up to an active clinic in week two.':'از ثبت‌نام تا کلینیک فعال در هفته‌ی دوم.','From a single practice to a multi-site group.':'از یک مطب منفرد تا گروه چندشعبه‌ای.','From a recall message to a booked visit.':'از پیام یادآوری تا نوبت ثبت‌شده.',
'All channels':'همه‌ی کانال‌ها','Organic search':'جستجوی ارگانیک','Paid search':'جستجوی پولی','Clinic referrals':'ارجاع کلینیک‌ها','Dental suppliers':'تأمین‌کنندگان دندانپزشکی','Direct':'مستقیم','Last period':'دوره‌ی قبل',
'Visited pricing':'بازدید از قیمت‌ها','Started trial':'شروع دوره‌ی آزمایشی','Booked a patient':'ثبت نوبت بیمار','Invited the team':'دعوت از تیم','Paid':'پرداخت','Signed up':'ثبت‌نام','Created clinic':'ایجاد کلینیک','Added patients':'افزودن بیماران','Sent first invite':'ارسال اولین دعوت','Active in week 2':'فعال در هفته‌ی دوم','Single practice':'مطب منفرد','Added a location':'افزودن شعبه','Added a manager':'افزودن مدیر','Shared reports':'اشتراک گزارش‌ها','Group plan':'طرح گروهی','Recall sent':'ارسال یادآوری','Opened':'بازشده','Clicked booking link':'کلیک روی لینک نوبت','Booked':'نوبت‌گرفته',
'Overall':'کل','Dashed ticks: last period':'خط‌چین: دوره‌ی قبل','Click a step for its detail':'برای جزئیات روی یک مرحله کلیک کنید','Everyone who entered the funnel':'همه‌ی کسانی که وارد قیف شدند','Biggest leak':'بیشترین ریزش',
'1,731 clinics in 12 monthly cohorts · share still paying':'1,731 کلینیک در 12 گروه ماهانه · سهم کلینیک‌های هنوز پرداخت‌کننده','Save to Reports':'ذخیره در گزارش‌ها','Strongest start':'قوی‌ترین شروع','after the first renewal':'پس از اولین تمدید','half a year in':'شش ماه پس از شروع','Clinics still paying':'کلینیک‌های هنوز پرداخت‌کننده','Revenue still collected':'درآمد هنوز وصول‌شده','Rows are signup months; columns are months since signup. Click a row to trace it.':'ردیف‌ها ماه ثبت‌نام و ستون‌ها ماه‌های پس از ثبت‌نام‌اند. برای دنبال کردن، روی یک ردیف کلیک کنید.','Cohort':'گروه',
'Users, revenue and AI traffic at a glance':'کاربران، درآمد و ترافیک هوش مصنوعی در یک نگاه','This Month':'این ماه','Last Month':'ماه گذشته','Users':'کاربران','Sessions':'نشست‌ها','Performance':'عملکرد','Daily active users':'کاربران فعال روزانه','Top AI models':'برترین مدل‌های هوش مصنوعی','View all':'مشاهده‌ی همه','Traffic sources':'منابع ترافیک','Total':'مجموع','Organic Search':'جستجوی ارگانیک','Referral':'ارجاع','Social Media':'شبکه‌های اجتماعی','Hi there! 👋':'سلام! 👋','How can I help you today?':'امروز چطور می‌توانم کمکتان کنم؟','Open assistant':'باز کردن دستیار',
'Ask about users, revenue, models or traffic':'درباره‌ی کاربران، درآمد، مدل‌ها یا ترافیک بپرسید','How are users trending?':'روند کاربران چطور است؟','Which AI model leads?':'کدام مدل پیشتاز است؟','Where does traffic come from?':'ترافیک از کجا می‌آید؟','Summarize revenue':'درآمد را خلاصه کن','Ask anything about your analytics…':'هر چیزی درباره‌ی تحلیل‌هایتان بپرسید…','Today’s insights':'بینش‌های امروز','Revenue outpaces users':'رشد درآمد از رشد کاربران جلوتر است','+21.4% against +12.5% this month.':'‎+21.4% در برابر ‎+12.5% در این ماه.','GPT-4o drives 37% of requests':'GPT-4o ‎37% درخواست‌ها را دارد','Claude 3.5 is second at 8.2K.':'Claude 3.5 با 8.2K دوم است.','Direct is the top source':'مستقیم، پرترافیک‌ترین منبع است','46% of 24.8K visitors.':'46% از 24.8K بازدیدکننده.',
'All off':'خاموش کردن همه','All on':'روشن کردن همه','Living room':'نشیمن','Bedroom':'اتاق خواب','Office':'دفتر کار','Entrance':'ورودی','Ceiling light':'چراغ سقفی','Thermostat':'ترموستات','Ceiling fan':'پنکه‌ی سقفی','Air purifier':'تصفیه‌هوا','Living room camera':'دوربین نشیمن','Front door':'درب ورودی','Smart plug':'پریز هوشمند','Off':'خاموش','Cooling':'خنک‌کننده','Heating':'گرمایش','Locked':'قفل','Unlocked':'باز','Recording · 1080p':'در حال ضبط · 1080p','Camera off':'دوربین خاموش','Strong':'قوی','Wi\u2011Fi · 5 GHz':'وای‌فای · 5 گیگاهرتز','Hub battery':'باتری هاب','Energy today':'انرژی امروز',
'+ New flow':'+ جریان جدید','Good morning':'صبح بخیر','Away':'خارج از خانه','Movie':'فیلم','Night':'شب','Tap to run':'برای اجرا ضربه بزنید','Applying…':'در حال اعمال…','Applied to 6 devices':'روی 6 دستگاه اعمال شد','Door left unlocked':'درب قفل‌نشده ماند','Flows':'جریان‌ها','Arrive home':'رسیدن به خانه','Night routine':'روال شب','Geofence':'ورود به محدوده','Lights on':'روشن شدن چراغ‌ها','Unlock door':'باز کردن قفل','Dim lights':'کم‌نور کردن چراغ‌ها','Lock door':'قفل کردن درب','Cameras on':'روشن شدن دوربین‌ها','Heating schedule':'برنامه‌ی گرمایش','Alerts':'هشدارها','Clear all':'پاک کردن همه','Backup completed':'پشتیبان‌گیری کامل شد','Hub · 2 min ago':'هاب · 2 دقیقه پیش','Front door open for 12 min':'درب ورودی 12 دقیقه است باز مانده','Entrance · 12 min ago':'ورودی · 12 دقیقه پیش','Garage hub offline':'هاب گاراژ آفلاین است','Reconnecting…':'در حال اتصال مجدد…','Smoke sensor battery critical':'باتری حسگر دود رو به اتمام است','Hallway · replace now':'راهرو · همین حالا تعویض کنید','Flow builder':'سازنده‌ی جریان','Full model list':'فهرست کامل مدل‌ها'};
const PT=[[/^(\d+) steps · (\d+) days$/,'$1 مرحله · $2 روز'],[/^(\d+)\. (.+)$/,m=>`${m[1]}. ${fa(m[2])}`],[/^(.+) of start$/,'$1 از شروع'],[/^Last period (.+)$/,'دوره‌ی قبل $1'],
[/^(\d+) funnels · (.+) converts$/,m=>`${m[1]} قیف · نرخ تبدیل ${fa(m[2])}:`],[/^over (\d+) days$/,'در $1 روز اخیر'],
[/^([\d,]+) left after “(.+)”$/,m=>`${m[1]} نفر پس از «${fa(m[2])}» ریختند`],[/^([\d.]+)% drop$/,'$1% ریزش'],[/^(.+) → (.+): ([\d,]+) didn’t continue\.$/,m=>`${fa(m[1])} ← ${fa(m[2])}: ${m[3]} نفر ادامه ندادند.`],
[/^Month (\d+)$/,'ماه $1'],[/^the (.+) cohort$/,m=>`گروه ${fa(m[1])}`],[/^(\d+)% at month 3$/,'$1% در ماه 3'],[/^(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) (\d{1,4})$/,m=>`${MON[m[1]]} ${m[2]}`],[/^([\d.]+K) Users$/,'$1 کاربر'],
[/^(\d+) of (\d+) devices on · 4 rooms$/,'$1 دستگاه از $2 دستگاه روشن · 4 اتاق'],[/^(\d+)\/(\d+) active$/,'$1/$2 فعال'],[/^(\d+)% brightness$/,'روشنایی $1%'],[/^Speed (\d)$/,'سرعت $1'],[/^(\d+)% · PM2\.5 12 Good$/,'$1% · PM2.5 12 (خوب)'],[/^([\d.]+) kWh · peak at 19:00$/,'$1 kWh · اوج مصرف 19:00'],
[/^(\d+) active flows · 4 scenes · (\d+) alerts$/,'$1 جریان فعال · 4 سناریو · $2 هشدار'],[/^Now (\S+) → (\d+)°$/,'اکنون $1 ← $2°'],
[/^(.+) isn’t in this prototype$/,m=>`${fa(m[1])} در این نمونه موجود نیست`],[/^(.+) applied$/,m=>`${fa(m[1])} اعمال شد`],[/^(.+): one device needs attention$/,m=>`${fa(m[1])}: یک دستگاه نیاز به توجه دارد`]];
const dg=t=>t.replace(/\d/g,d=>'۰۱۲۳۴۵۶۷۸۹'[d]).replace(/([۰-۹])\.(?=[۰-۹])/g,'$1٫').replace(/([۰-۹]),(?=[۰-۹]{3})/g,'$1٬');
const pd=s=>s.replace(/[A-Za-z][\w\-.]*|\d[\d.,]*/g,t=>/^\d/.test(t)?dg(t):t).replace(/%/g,'٪');
function fa(s){const k=s.trim();if(!k)return s;let r=FD[k];if(r===undefined)for(const[p,f]of PT){const m=k.match(p);if(m){r=typeof f==='function'?f(m):k.replace(p,f);break}}return r===undefined?s:s.replace(k,()=>r)}
const BAD=/^(SCRIPT|STYLE|TEXTAREA)$/;
function txt(n){const pn=n.parentNode;if(L!=='fa'||!pn||(pn.closest&&pn.closest('[data-noi]')))return;const v=n.nodeValue;if(v===n._fa)return;const o=pd(fa(v));if(o!==v){n._en=v;n._fa=o;n.nodeValue=o}}
function walk(r){if(r.nodeType===3){if(r.parentNode&&!BAD.test(r.parentNode.nodeName))txt(r);return}
  if(r.nodeType!==1)return;const w=document.createTreeWalker(r,4);let n;while(n=w.nextNode())if(!BAD.test(n.parentNode.nodeName))txt(n);
  r.querySelectorAll('[placeholder]').forEach(e=>{e._ph=e._ph||e.placeholder;e.placeholder=pd(fa(e._ph))})}
function setLang(l,rebuild){L=l;try{localStorage.setItem('lg',l)}catch(e){}
  const h=document.documentElement;h.lang=l;h.dir=l==='fa'?'rtl':'ltr';$('#lang').textContent=l==='fa'?'EN':'FA';
  if(l==='en'){const w=document.createTreeWalker(document.body,4);let n;while(n=w.nextNode())if(n._fa!==undefined&&n.nodeValue===n._fa){n.nodeValue=n._en;n._fa=undefined}document.querySelectorAll('[placeholder]').forEach(e=>{if(e._ph)e.placeholder=e._ph})}else walk(document.body);
  if(rebuild){page='';route()}}
function initLang(){new MutationObserver(ms=>{if(L!=='fa')return;for(const m of ms){if(m.type==='characterData')txt(m.target);else m.addedNodes.forEach(walk)}}).observe(document.body,{subtree:true,childList:true,characterData:true});
  $('#lang').onclick=()=>setLang(L==='fa'?'en':'fa',true);setLang(L,false)}
function ansFa(q){const g=RGS[rg],S=series(g),m=Math.max(...S),mi=S.indexOf(m),t=q.toLowerCase(),has=(...w)=>w.some(x=>t.includes(x)),sum=g.mod.reduce((a,b)=>a+b,0),mn=g.m==='May'?'می':'آوریل';
  if(has('کاربر','user','روند'))return `کاربران ${g.a[0]}% رشد کرده و به ${kf(g.u)} رسیده‌اند. اوج در ${mn} ${mi+1} با ${kf(m)} کاربر بود و روند همچنان صعودی است.`;
  if(has('درآمد','فروش','revenue'))return `درآمد به $${kf(g.r)} رسید (+${g.a[1]}%)، یعنی حدود $${(g.r/g.u).toFixed(2)} به‌ازای هر کاربر؛ رشد درآمد از رشد کاربران سریع‌تر است.`;
  if(has('نشست','session'))return `${kf(g.s)} نشست (+${g.a[2]}%)، حدود ${(g.s/g.u).toFixed(1)} نشست برای هر کاربر.`;
  if(has('مدل','gpt','claude'))return `GPT-4o با ${kf(g.mod[0])} درخواست پیشتاز است (${Math.round(g.mod[0]/sum*100)}% ترافیک هوش مصنوعی) و Claude 3.5 با ${kf(g.mod[1])} دوم است.`;
  if(has('ترافیک','منبع','traffic','source'))return 'مستقیم 46%، جستجوی ارگانیک 28%، ارجاع 16% و شبکه‌های اجتماعی 10% از بازدیدکنندگان را می‌آورند.';
  if(has('قیف','گروه','تبدیل','funnel','cohort'))return 'نرخ تبدیل «از بازدید تا پرداخت» در 30 روز 3.83% است و حدود 91% کلینیک‌ها بعد از ماه اول هنوز پرداخت می‌کنند. جزئیات را در صفحه‌ی قیف‌ها و گروه‌ها ببینید.';
  return 'می‌توانم درباره‌ی کاربران، درآمد، نشست‌ها، مدل‌های هوش مصنوعی، منابع ترافیک، قیف‌ها و گروه‌ها کمک کنم. یکی از پیشنهادها را امتحان کنید.'}
const PG={overview:['board','Overview',buildOv],funnels:['funnel','Funnels',()=>{first=true;buildSaved();buildChips();buildChart()}],cohorts:['bars','Cohorts',buildCoh],assistant:['grid','AI Assistant',buildAs],devices:['gear','Devices',buildDv],automations:['route','Automations',buildAu],about:['team','About',()=>window.dispatchEvent(new Event('page:about'))]};
function route(){
  const h=location.hash.slice(1),p=PG[h]?h:'overview';if(p===page)return;page=p;
  Object.keys(PG).forEach(k=>$('#p-'+k).hidden=k!==p);
  $('.crumb b').textContent=PG[p][1];
  pillTo(PG[p][0],!pillInit);pillInit=true;const mn=$('.main');if(mn)mn.scrollTop=0;scrollTo(0,0);CURI=21;PG[p][2]();
  if(innerWidth<=900)$('.shell').classList.remove('open');
}
addEventListener('hashchange',route);initLang();route();

/* soft demo cursor: title → Funnels icon → step 2, then fades out */
if(!RM&&page==='funnels'){setTimeout(()=>{
  const cur=$('#cur'),c=(el,dx=0,dy=0)=>{const r=el.getBoundingClientRect();return[r.left+r.width/2+dx,r.top+r.height/2+dy]};
  const p=[c($('h1'),180,10),c($('[data-k=funnel]')),c($('.track:nth-of-type(1)')||$('.track'),0,0)];
  const t2=document.querySelectorAll('.track')[1],p3=c(t2,10,40);
  const k=[p[0],p[1],p3].map(([x,y])=>`translate(${x}px,${y}px)`);
  const a=cur.animate([{transform:k[0],opacity:0},{transform:k[0],opacity:1,offset:.12},{transform:k[1],opacity:1,offset:.5},{transform:k[2],opacity:1,offset:.9},{transform:k[2],opacity:0}],{duration:4400,easing:'cubic-bezier(.45,0,.2,1)',fill:'forwards'});
  a.onfinish=()=>cur.remove();
  addEventListener('pointermove',()=>{a.cancel();cur.remove()},{once:true});
},1400)}
