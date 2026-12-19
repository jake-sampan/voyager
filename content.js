/* Shows the yachts, services, destinations and events saved by the admin dashboard in this browser (see liveContent in site.js).
   With nothing saved, every page stays exactly as written. Records are matched by id; new ones copy an existing block. */
{
const $=(s,el=document)=>el.querySelector(s);
/* shortcut: these two copy the admin's yachts (admin-voyager data.js) so every visitor sees them; replace with a shared database */
const extra=[
 {id:'meridian',name:'Meridian',headline:'Sixty-eight feet for a smaller party',feet:68,capacity:8,sleeps:4,cabins:2,image:'upper-deck.jpg',description:'Meridian is quick and quiet, built for day trips around Puget Sound and a night or two in the San Juans. You charter the whole yacht, with her captain and crew.',amenities:['Wi-Fi','Sonos throughout','water toys']},
 {id:'north-star',name:'North Star',headline:'Room to spread out, with a long swim platform',feet:82,capacity:10,sleeps:8,cabins:4,image:'bow-morning.webp',description:'North Star sleeps eight in four staterooms and has a wide aft deck for long dinners. She suits a week among the islands. You charter the whole yacht, with her captain and crew.',amenities:['Wi-Fi','streaming TV','water toys','full galley']}];
const {yachts,services,destinations,events}=liveContent||{yachts:extra};
const count=n=>['no','one','two','three','four','five','six','seven','eight','nine','ten'][n]||n;
const was=(r,field)=>!r.edited?.includes(field); /* true while staff have not touched that field */
const photo=(img,r)=>{const src='assets/'+r.image;if(img.getAttribute('src')!==src){img.src=src;img.alt=r.name}};
const trip=r=>`index.html?trip=${encodeURIComponent(r.name)}#contact`;
/* a link's words, leaving its arrow alone */
const words=(a,text)=>{a.firstChild.data=text+' '};
/* one block for each record, in order, and none for the rest */
const sync=(box,records,find,fill)=>{if(!box)return;
 const spare=box.firstElementChild.cloneNode(true),keep=records.map(r=>{let el=find(r);const fresh=!el;if(fresh)el=spare.cloneNode(true);fill(el,r,fresh);return el});
 box.replaceChildren(...keep)};
const byId=box=>r=>$(`[data-id="${CSS.escape(r.id)}"]`,box);

if(liveContent){
/* destinations page: the route line and the stops, south to north */
const course=$('#course');
if(course){
 const track=course.firstElementChild,ship=$('img',track),first=$('.leg').cloneNode(true),mark=$('a',track).cloneNode(true);
 const legs=destinations.map(r=>{let leg=document.getElementById(r.id);const fresh=!leg;if(fresh){leg=first.cloneNode(true);leg.id=r.id}
  const [go,more]=leg.querySelectorAll('.tale a');
  if(fresh){go.href=trip(r);more.remove()}else if(!was(r,'name'))words(more,'See '+r.name);
  if(fresh||!was(r,'name'))words(go,'Take us to '+r.name);
  $('h2',leg).textContent=r.name;$('.lede',leg).textContent=r.description;$('.time b',leg).nextSibling.data=' '+r.time;photo($('figure img',leg),r);
  $('dl',leg).replaceChildren(...r.highlights.map(line=>{const at=line.indexOf(':'),row=document.createElement('div'),dt=document.createElement('dt'),dd=document.createElement('dd');
   dt.textContent=at<0?line:line.slice(0,at);dd.textContent=at<0?'':line.slice(at+1).trim();row.append(dt,dd);return row}));
  return leg});
 const marks=destinations.map((r,i)=>{const a=$(`a[href="#${CSS.escape(r.id)}"]`,track)||mark.cloneNode(true);
  a.href='#'+r.id;a.style.setProperty('--i',i);a.setAttribute('aria-label',r.name);$('i',a).textContent=r.short||r.name;$('b',a).textContent=Math.floor(r.lat)+'°';return a});
 document.querySelectorAll('.leg').forEach(l=>l.remove());$('.note').before(...legs);
 track.replaceChildren(...marks,ship);course.style.setProperty('--n',Math.max(1,legs.length-1));
 course.style.display=legs.length?'':'none';
 /* the opening line names the two ends of the route */
 if(!['seattle','alaska'].every(id=>destinations.some(r=>r.id===id)))$('.lead .lede').textContent='Scroll north, or choose a stop.';
 if(legs.length!==5)$('.lead h1').textContent=legs.length?`One coast, ${count(legs.length)} way${legs.length>1?'s':''} to see it`:'New routes are on the way';
}

/* experiences page: the trips, and the year */
const time=d=>[/half/i.test(d)&&'half',/full/i.test(d)&&'full',/several/i.test(d)&&'multi'].filter(Boolean).join(' ');
const fits=(r,join)=>[r.duration,join,`${join===', '?'up':'Up'} to ${r.capacity} guests`];
sync($('#trips'),services,byId($('#trips')),(li,r,fresh)=>{
 if(fresh){li.dataset.id=li.id=r.id;$('h2',li).textContent=r.name;$('.more',li).href=trip(r)}else $('h2 a',li).textContent=r.name;
 li.dataset.time=time(r.duration);li.dataset.max=r.capacity;photo($('img',li),r);$('h2+p',li).textContent=r.description;
 $('.fit p',li).replaceChildren(...fits(r,document.createElement('br')));$('.more',li).setAttribute('aria-label','Plan '+r.name)});
sync($('#dates'),events,byId($('#dates')),(li,r,fresh)=>{
 if(fresh){li.dataset.id=r.id;$('.more',li).href=trip(r)}
 li.dataset.month=+r.date.slice(5,7);$('span',li).textContent=r.when;($('h3 a',li)||$('h3',li)).textContent=r.name;$('p',li).textContent=r.description;
 $('.more',li).setAttribute('aria-label','Plan '+r.name);
 if(r.spaces==='Full'){const full=document.createElement('b');full.textContent='Fully booked';$('.more',li).replaceWith(full)}});
if($('#trips')&&!services.length)$('.trips').style.display='none';
if($('#year')&&!events.length)$('#year').style.display='none';

/* homepage: the charter services and the dates. Its route reads liveContent itself */
sync($('#services ul'),services,byId($('#services')),(li,r,fresh)=>{
 if(fresh){li.dataset.id=r.id;$('a',li).href='experiences.html#'+r.id}
 photo($('img',li),r);$('h3',li).textContent=r.name;$('p',li).textContent=fits(r,', ').join('')});
if($('#services')&&!services.length)$('#services').style.display='none';
const dates=$('.dates');
if(dates){
 const open=events.filter(r=>r.spaces!=='Full'),lead=['holiday','july4','seafair'];
 const three=[...lead.map(id=>open.find(r=>r.id===id)).filter(Boolean),...open.filter(r=>!lead.includes(r.id))].slice(0,3);
 sync(dates,three,r=>$(`[data-occ="${CSS.escape(r.id)}"]`,dates),(a,r,fresh)=>{
  if(fresh){a.dataset.occ=r.id}
  if(fresh||!was(r,'name')||!was(r,'when'))$('h3',a).textContent=`${r.name}, ${r.when}`;
  if(fresh||!was(r,'description'))$('p',a).textContent=r.description;
  if(fresh||!was(r,'image'))photo($('img',a),r)});
 if(three.length<3){$('#events h2').textContent=`${three.length>1?'Two dates':'A date'} that fill${three.length>1?'':'s'} first`;if(!three.length)$('#events').style.display='none'}
}

}

/* yacht page: Voyager's own words and figures, then any other yacht below her */
const facts=$('.facts');
if(facts){
 const spare=facts.cloneNode(true);
 const figures=(el,r)=>{const put=(f,text)=>{$(`[data-f=${f}]`,el).textContent=text};
  put('feet',r.feet+' ft');put('sleeps',r.sleeps?`Up to ${r.sleeps}, in ${count(r.cabins)} stateroom${r.cabins===1?'':'s'}`:'Day trips only');put('day','Up to '+r.capacity);if(r.amenities.length)put('board',r.amenities.join(', '));else $('[data-f=board]',el).parentElement.remove()};
 const her=yachts.find(r=>r.id==='voyager');
 if(her){if(her.headline)$('.lead h1').textContent=her.headline;$('.lead .lede').textContent=her.description;figures(facts,her)}
 else if(liveContent){$('.lead h1').textContent=yachts.length?'Our yachts':'No yacht to show right now';$('.lead .lede').remove();$('#decks').style.display=facts.style.display='none'}
 const others=yachts.filter(r=>r!==her).map(r=>{const el=spare.cloneNode(true),side=document.createElement('div'),img=new Image(),p=document.createElement('p'),a=$('.invite .btn').cloneNode(true),h=$('h2',el);
  el.id=r.id;el.querySelectorAll('[data-her]').forEach(x=>x.remove());h.replaceWith(side);h.textContent=r.headline||r.name;p.className='lede';p.textContent=r.description;img.loading='lazy';photo(img,r);
  a.href=trip(r);words(a,'Plan a trip on '+r.name);side.append(img,h,p,a);figures(el,r);return el});
 facts.after(...others);
}
}

/* The reservation form as published by the admin dashboard's form builder (saved in this browser as voyager-form). With none saved, the form stays as written.
   Fields are named as the page's script expects: name, date (id dt), message, and a destination list that data-bind="dest" fills. */
{
const form=document.getElementById('f');let saved;
try{saved=JSON.parse(localStorage.getItem('voyager-form'))}catch{}
if(form&&Array.isArray(saved)&&saved.length){
 const names={name:'name',email:'email',phone:'phone',depart:'date',ret:'return-date',guests:'guests',requests:'message',terms:'terms',destination:'destination',yacht:'yacht',service:'service'};
 const html=saved.map(f=>{const n=names[f.key]||f.key,req=f.required?' required':'',lab=esc(f.label);
  if(f.type==='check')return `<label class="full tick"><input type="checkbox" name="${n}"${req}>${lab}</label>`;
  const head=f.required?lab:`<span><b>${lab}</b> (optional)</span>`;
  const wide=f.type==='textarea'?' class="full"':'';
  if(f.type==='select')return `<label>${head}<select name="${n}"${f.key==='destination'?' data-bind="dest"':''}${req}><option value="">Choose one</option>${(f.options||[]).map(o=>`<option>${esc(o)}</option>`).join('')}</select></label>`;
  if(f.type==='textarea')return `<label${wide}>${head}<textarea name="${n}"${req}></textarea></label>`;
  const id=f.key==='name'?' id="fn"':f.key==='depart'?' id="dt"':'';
  return `<label>${head}<input${id} name="${n}" type="${f.type}"${f.type==='number'?' min="1" step="1"':''}${f.key==='email'?' autocomplete="email"':''}${f.key==='name'?' autocomplete="name"':''}${req}></label>`}).join('');
 const fields=form.querySelector('.fields'),send=fields.querySelector('.full:has(button)'),sent=fields.querySelector('#sent');
 form.querySelector('.say')?.remove();
 fields.replaceChildren();fields.insertAdjacentHTML('beforeend',html);fields.append(send,sent);
}}
