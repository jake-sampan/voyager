/* the sun over Lake Union (47.63 N, 122.34 W) on one day, given as midnight UTC of that date: NOAA's short solar equations.
   Hours are Seattle clock time. half(d) is the time from noon until the sun stands d degrees high; ahead is 1 in daylight saving time */
const seattleHour=new Intl.DateTimeFormat('en-US',{timeZone:'America/Los_Angeles',hour:'numeric',hourCycle:'h23'});
const sunOn=day=>{const rad=Math.PI/180,lat=47.63*rad,offset=seattleHour.format(day+20*36e5)-20;
 const g=2*Math.PI/365*((day-Date.UTC(new Date(day).getUTCFullYear(),0,1))/864e5);
 const tilt=.006918-.399912*Math.cos(g)+.070257*Math.sin(g)-.006758*Math.cos(2*g)+.000907*Math.sin(2*g)-.002697*Math.cos(3*g)+.00148*Math.sin(3*g);
 const noon=(720+4*122.34-229.18*(.000075+.001868*Math.cos(g)-.032077*Math.sin(g)-.014615*Math.cos(2*g)-.040849*Math.sin(2*g)))/60+offset;
 return{noon,ahead:offset+8,
  height:h=>Math.asin(Math.sin(lat)*Math.sin(tilt)+Math.cos(lat)*Math.cos(tilt)*Math.cos((h-noon)*15*rad))/rad,
  half:d=>Math.acos(Math.max(-1,Math.sin(d*rad)/(Math.cos(lat)*Math.cos(tilt))-Math.tan(lat)*Math.tan(tilt)))/rad/15}};
const clock=h=>{const m=Math.round(h*60)%1440,k=Math.floor(m/60);return `${k%12||12}:${String(m%60).padStart(2,'0')} ${k<12?'am':'pm'}`};

/* Yachts, services, destinations and events as saved by the admin dashboard, which is served from the same address: published ones only,
   in the order the pages show them. null for everyone who has not edited anything, and the pages then stay as written */
const liveContent=(()=>{try{const c=JSON.parse(localStorage.getItem('voyager-content')),on=l=>l.filter(r=>r.status==='Published');
 return c&&{yachts:on(c.yachts),services:on(c.services),destinations:on(c.destinations).sort((a,b)=>a.lat-b.lat),
  events:on(c.events).filter(r=>r.spaces!=='Cancelled').sort((a,b)=>a.date.slice(5).localeCompare(b.date.slice(5)))}}catch{return null}})();
const esc=s=>String(s).replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
addEventListener('storage',e=>{if(e.key==='voyager-content')location.reload()});

/* shared by every page: solid header on scroll, mega menu, full-screen menu */
{
const top=document.getElementById('top'),menu=document.getElementById('menu');
const onS=()=>top.classList.toggle('solid',scrollY>40);
addEventListener('scroll',onS,{passive:true});onS();

/* the mega menu: one list feeds the header panels and the full-screen menu.
   Each link is [page, name, one line, photo] */
const mega={
 'destinations.html':{all:'All destinations, south to north',groups:[
  ['Washington',[
   ['seattle-puget-sound','Seattle and Puget Sound','Locks, skyline and small harbors','space-needle.webp'],
   ['san-juan-islands','San Juan Islands','Quiet coves and orcas','orcas.webp']]],
  ['British Columbia',[
   ['british-columbia','Victoria and Vancouver','Two cities, and islands between','victoria.webp'],
   ['desolation-sound','Desolation Sound','Waterfalls and warm water','toba-inlet.webp']]],
  ['Alaska',[
   ['southeast-alaska','Southeast Alaska','Glaciers, whales and bears','dawes-glacier.webp']]]]},
 'experiences.html':{all:'All experiences, by time and guests',groups:[
  ['An evening or a day',[
   ['sunset-cruise','Sunset cruise','','bridge-sunset.webp'],
   ['champagne-brunch','Champagne brunch','','brunch-dessert.webp'],
   ['dinner-extravaganza','Dinner extravaganza','','fresh-pasta.webp'],
   ['spa-on-the-seas','Spa on the seas','','spa-massage.webp'],
   ['party-at-the-dock','Party at the dock','','dock-night.webp'],
   ['lake-washington-tour','Lake Washington tour','','hunts-point.webp']]],
  ['Big occasions',[
   ['weddings-engagements','Weddings and engagements','','couple-sunset.webp'],
   ['seafair','Seafair','','hydroplanes.webp'],
   ['holiday-cruises','Holiday parades and cruises','','parade-boat.webp']]],
  ['Longer voyages',[
   ['seattle-puget-sound','Seattle and Puget Sound','','gig-harbor.webp'],
   ['san-juans-to-alaska','The San Juans to Alaska','','chatterbox-falls.webp']]]]}};
/* the menu follows what is published: gone, renamed or added there means the same here */
if(liveContent){
 const {destinations,services,events}=liveContent,follow=(m,records,place)=>{
  m.groups.forEach(g=>{g[1]=g[1].filter(l=>records.some(r=>r.page===l[0])).map(l=>{const r=records.find(r=>r.page===l[0]&&!r.when);
   return r?.edited?.includes('name')?[l[0],esc(r.name),l[2],l[3]]:l})});
  records.filter(r=>!r.page&&!r.when).forEach(r=>{const at=place(r);let g=m.groups.find(g=>g[0]===at);if(!g)m.groups.push(g=[at,[]]);g[1].push([r.id,esc(r.name),'',esc(r.image),true])});
  m.groups=m.groups.filter(g=>g[1].length)};
 follow(mega['destinations.html'],destinations,r=>esc(r.region));
 follow(mega['experiences.html'],[...services,...events],r=>/several/i.test(r.duration)?'Longer voyages':'An evening or a day');
}
const page=location.pathname.split('/').pop().replace('.html','');
const link=([href,name,line,photo,added],from)=>`<li><a href="${added?from+'#'+href:href+'.html'}" data-photo="${photo}"${href===page?' aria-current="page"':''}>${name}${line?`<small>${line}</small>`:''}</a></li>`;
const lists=(m,from)=>m.groups.map(([name,links])=>`<div><p>${name}</p><ul>${links.map(l=>link(l,from)).join('')}</ul></div>`).join('');
const down='<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9.5l6 6 6-6"/></svg>';
const items=[];
const show=(item,on)=>{clearTimeout(item.wait);
 if(on)items.forEach(i=>i!==item&&show(i,false));
 item.li.classList.toggle('open',on);item.btn.setAttribute('aria-expanded',on);
 top.classList.toggle('mega-open',items.some(i=>i.li.classList.contains('open')));
 if(on&&item.first&&!item.img.getAttribute('src'))item.img.src='assets/'+item.first};
Object.entries(mega).forEach(([href,m],n)=>{
 const a=top.querySelector(`.bar li>a[href="${href}"]`),li=a.parentElement,name=a.textContent;
 a.insertAdjacentHTML('afterend',`<button class="drop" aria-expanded="false" aria-controls="mega-${n}" aria-label="${name} menu">${down}</button>
<div class="mega" id="mega-${n}"><div class="cols">${lists(m,href)}</div><img alt="" width="600" height="400"><a class="all" href="${href}">${m.all} <svg class="icon"><use href="#i-go"/></svg></a></div>`);
 const panel=li.querySelector('.mega'),item={li,btn:li.querySelector('.drop'),img:panel.querySelector('img'),first:m.groups[0]?.[1][0][3],wait:0};
 items.push(item);li.classList.add('has-mega');
 /* a mouse opens it on hover; touch and keyboard use the arrow button */
 li.addEventListener('pointerenter',e=>{if(e.pointerType!=='mouse')return;clearTimeout(item.wait);item.wait=setTimeout(()=>show(item,true),90)});
 li.addEventListener('pointerleave',e=>{if(e.pointerType!=='mouse')return;clearTimeout(item.wait);item.wait=setTimeout(()=>show(item,false),220)});
 /* with a mouse the panel is already open from hovering, so a click must not shut it */
 item.btn.addEventListener('click',e=>show(item,e.pointerType==='mouse'||!li.classList.contains('open')));
 li.addEventListener('focusout',e=>{if(e.relatedTarget&&!li.contains(e.relatedTarget))show(item,false)});
 const preview=e=>{const l=e.target.closest('[data-photo]');if(l)item.img.src='assets/'+l.dataset.photo};
 panel.addEventListener('pointerover',preview);panel.addEventListener('focusin',preview);
 /* the same links, folded, in the full-screen menu */
 menu.querySelector(`li>a[href="${href}"]`).insertAdjacentHTML('afterend',`<details><summary>See all ${name.toLowerCase()} ${down}</summary><div class="cols">${lists(m,href)}</div></details>`);
});
document.addEventListener('keydown',e=>{if(e.key!=='Escape')return;const item=items.find(i=>i.li.classList.contains('open'));
 if(item){if(item.li.contains(document.activeElement))item.btn.focus();show(item,false)}});
document.addEventListener('pointerdown',e=>items.forEach(i=>i.li.contains(e.target)||show(i,false)));

document.getElementById('menu-open').addEventListener('click',()=>menu.showModal());
document.getElementById('menu-close').addEventListener('click',()=>menu.close());
menu.addEventListener('click',e=>{if(e.target.closest('a'))menu.close()});
matchMedia('(min-width:1021px)').addEventListener('change',e=>{if(e.matches)menu.close();else items.forEach(i=>show(i,false))});

/* entrances on scroll: each block rises once, the first time it is seen. The animation itself holds the
   block hidden, so without this script everything simply shows. Parts with motion of their own are left out. */
if(!matchMedia('(prefers-reduced-motion:reduce)').matches){
 const blocks='h2,h3,p,li,article,figure,details,form,.ask,.bill,.btn,.more,dl>div,section>img,.date';
 const own='.sky,.stop,.rail,.ship,.below,.quotes,.hull,.inside,.picker,.chart';
 const waiting=new Map(),seen=new IntersectionObserver(es=>es.filter(e=>e.isIntersecting).forEach((e,i)=>{
  const rise=waiting.get(e.target);seen.unobserve(e.target);waiting.delete(e.target);
  rise.effect.updateTiming({delay:Math.min(i,5)*70});rise.play()}),{rootMargin:'0px 0px -6%'});
 document.querySelectorAll('main>section:not(:first-of-type)').forEach(s=>s.querySelectorAll(blocks).forEach(b=>{
  if(b.closest(own)||b.parentElement.closest(blocks))return;
  const rise=b.animate({opacity:[0,1],transform:['translateY(28px)','none']},{duration:800,easing:'cubic-bezier(.16,1,.3,1)',fill:'backwards'});
  rise.pause();waiting.set(b,rise);seen.observe(b)}));
 addEventListener('beforeprint',()=>waiting.forEach(r=>r.finish()));
}

/* footer: Lake Union under today's real sky. Drag the hour and the footer suggests what to do aboard then */
const foot=document.querySelector('footer');
if(foot){
 const still=matchMedia('(prefers-reduced-motion:reduce)').matches,clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
 /* the time on the wall in Seattle, wherever the visitor is */
 const wall=zone=>new Date(new Date().toLocaleString('en-US',{timeZone:zone}));
 const now=()=>{const d=wall('America/Los_Angeles');return d.getHours()+d.getMinutes()/60};
 const here=wall('America/Los_Angeles'),{noon,height,half:until}=sunOn(Date.UTC(here.getFullYear(),here.getMonth(),here.getDate())),half=until(-.833);
 const sunrise=noon-half,sunset=noon+half;
 /* a winter sun stays low, so small heights are stretched to keep it clear of the skyline */
 const lift=d=>Math.sign(d)*(Math.abs(d)/70)**.6;
 /* until this hour, this is the one to suggest */
 const late=['party-at-the-dock','Party at the dock','The yacht stays at the dock, so nobody has to leave on time.'];
 const plans=[[sunrise-.75,...late],
  [11,'champagne-brunch','Champagne brunch','Pastries, omelets to order and the lake to yourselves.'],
  [sunset-2,'lake-washington-tour','Lake Washington tour','Landmark homes, floating bridges and a swim at Andrews Bay.'],
  [sunset+.5,'sunset-cruise','Sunset cruise','Out through the Montlake Cut, home as the skyline turns gold.'],
  [22.5,'dinner-extravaganza','Dinner extravaganza','A chef, several courses and a city lit up outside.'],
  [25,...late]];
 /* sun height in degrees, colour overhead, colour at the waterline */
 const skies=[[-14,[8,26,29],[16,50,56]],[-6,[12,40,46],[52,92,98]],[-1,[20,62,68],[226,122,92]],[5,[26,78,82],[240,160,122]],[14,[31,90,92],[126,178,170]]];
 const sky=(d,n)=>{const i=clamp(skies.findLastIndex(s=>s[0]<=d),0,skies.length-2),a=skies[i],b=skies[i+1],k=clamp((d-a[0])/(b[0]-a[0]),0,1);
  return `rgb(${a[n].map((v,j)=>Math.round(v+(b[n][j]-v)*k))})`};
 let seed=7;const any=()=>(seed=seed*16807%2147483647)/2147483647;
 /* none behind the words */
 const stars=Array.from({length:90},()=>[any()*100,any()*80,.5+any()*.9]).filter(([x,y])=>x>56||y>54).map(([x,y,r])=>`<circle cx="${x.toFixed(1)}%" cy="${y.toFixed(1)}%" r="${r.toFixed(1)}"/>`).join('');
 /* about a third of the offices are still lit */
 const windows=Array.from({length:110},(_,i)=>any()<.36?`M${2+i%10*8.6} ${3+Math.floor(i/10)*8.6}h3v3.4h-3z`:'').join('');
 const path=Array.from({length:49},(_,i)=>sunrise+i/48*2*half).map(h=>`${h.toFixed(2)} ${(1-Math.max(0,lift(height(h)))).toFixed(3)}`).join('L');
 const towers='M330 190V118h26v72zM362 190V92h30v98zM398 190V106l14-10 14 10v84zM432 190V66h34v124zM472 190V30h20v-10h14v10h6v160zM518 190V84h30v106zM554 190V58l17-16 17 16v132zM594 190V104h32v86zM632 190V126h28v64zM666 190V140h36v50z';
 foot.insertAdjacentHTML('afterbegin',`<div class="day">
<svg class="stars" aria-hidden="true">${stars}</svg>
<div class="hour"><h2></h2><p></p><div><a class="more"><span></span> <svg class="icon" aria-hidden="true"><use href="#i-go"/></svg></a><span class="tip">Drag the dot to change the hour</span><button hidden>Back to now</button></div></div>
<div class="scene"><input type="range" min="0" max="24" step="any" aria-label="Hour of the day in Seattle">
<div class="air" aria-hidden="true"><svg class="arc" viewBox="0 0 24 1" preserveAspectRatio="none"><path vector-effect="non-scaling-stroke" d="M${path}"/></svg><div class="sun"></div>
<svg class="city" viewBox="0 0 760 190"><defs><pattern id="lit" width="86" height="95" patternUnits="userSpaceOnUse"><path fill="#ffd08f" d="${windows}"/></pattern></defs>
<path d="M-2400 190v-12c900-16 1700-4 2400-10 60-14 120-20 190-12 60 6 90 8 150 6l360 4 60 20 2400-2v6z"/><path d="M149 16h2l1 26c16 1 27 5 30 9l-14 7-11 3c-2 30 2 62 12 110h-8c-6-30-9-60-9-92h-4c0 32-3 62-9 92h-8c10-48 14-80 12-110l-11-3-14-7c3-4 14-8 30-9z"/><path d="${towers}"/><path class="lit" d="${towers}"/></svg>
<div class="moored"><img src="assets/vessel.webp" alt="" width="1629" height="617" loading="lazy"><svg viewBox="0 0 1629 617"><path d="M463 346h89v64h-89zM564 348h96v69h-96zM672 352h85l-21 50-64 22zM560 266l112-58 90-20 140 2 88 76zM867 360l425 32 25 15-60 55h-170l-55-30-195-25z"/></svg></div></div>
<div class="lake"></div><div class="clock" aria-hidden="true"><span style="--at:${sunrise}">Sunrise<b>${clock(sunrise)}</b></span><span style="--at:${sunset}">Sunset<b>${clock(sunset)}</b></span><i></i></div></div></div>`);
 const day=foot.querySelector('.day'),dial=day.querySelector('input'),more=day.querySelector('.more'),tip=day.querySelector('.tip'),back=day.querySelector('button');
 let hour=0,live=true,run=0;
 const draw=h=>{hour=h;dial.value=h;const d=height(h),set=(k,v)=>day.style.setProperty(k,v);
  set('--h',h);set('--up',lift(d));set('--night',clamp((-d-1)/9,0,1));set('--top',sky(d,1));set('--low',sky(d,2));
  const [,href,name,line]=plans.find(p=>h<p[0]);
  day.querySelector('h2').textContent=`${clock(h)} on Lake Union`;day.querySelector('p').textContent=line;more.href=href+'.html';more.firstChild.textContent=name;
  dial.setAttribute('aria-valuetext',`${clock(h)}. ${name}`)};
 const glide=to=>{cancelAnimationFrame(run);if(still)return draw(to);const from=hour,t0=performance.now();
  const tick=t=>{const k=clamp((t-t0)/1800,0,1);draw(from+(to-from)*(1-(1-k)**3));if(k<1)run=requestAnimationFrame(tick)};run=requestAnimationFrame(tick)};
 const choose=h=>{cancelAnimationFrame(run);live=false;tip.hidden=true;back.hidden=false;draw(h)};
 dial.addEventListener('input',()=>choose(+dial.value));
 /* a quarter of an hour to a key press, an hour with Page Up and Page Down */
 dial.addEventListener('keydown',e=>{const s={ArrowRight:.25,ArrowUp:.25,ArrowLeft:-.25,ArrowDown:-.25,PageUp:1,PageDown:-1}[e.key];
  if(s){e.preventDefault();choose(clamp(Math.round((hour+s)*4)/4,0,24))}});
 back.addEventListener('click',()=>{live=true;dial.focus({preventScroll:true});back.hidden=true;tip.hidden=false;glide(now())});
 /* the first time it is seen, the day runs up to the present */
 draw(still?now():Math.max(0,now()-9));
 new IntersectionObserver((es,o)=>{if(!es.some(e=>e.isIntersecting))return;o.disconnect();if(live)glide(now());setInterval(()=>live&&draw(now()),3e4)},{threshold:.4}).observe(day.querySelector('.scene'));
}
}
