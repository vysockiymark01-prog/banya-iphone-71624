const $=q=>document.querySelector(q),form=$('form'),modal=$('dialog'),main=$('main'),names=['Сегодня','Вещи','Таймер','Бани','Походы'],paths=['M3 10L12 3L21 10V21H15V14H9V21H3Z','M3 6L5 8L9 4M12 6H21M3 13L5 15L9 11M12 13H21M3 20H8M12 20H21','M9 2H15M12 2V5M12 9V14L15 16M19 7L21 5M12 5A8.5 8.5 0 1 1 11.99 5','M2 13Q12 16 22 13L19 20H5ZM7 10C10 6 4 6 8 2M12 10C15 6 9 6 13 2M17 10C20 6 14 6 18 2','M3 5H21V21H3ZM7 3V7M17 3V7M3 10H21M7 15H11']
const icon=p=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+p+'"/></svg>'
$('#gear').innerHTML=icon('M3 7H8M12 7H21M3 17H13M17 17H21M8 7a2 2 0 1 0 4 0a2 2 0 1 0 -4 0M13 17a2 2 0 1 0 4 0a2 2 0 1 0 -4 0')
const esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const btn=(s,fn,c='')=>'<button type="button" class="'+c+'" onclick="'+fn+'">'+s+'</button>',row=(...a)=>'<div class="row">'+a.join('')+'</div>',box=s=>'<section>'+s+'</section>',field=(l,k,v='',type='text',attrs='')=>'<label>'+l+'<input type="'+type+'" name="'+k+'" value="'+esc(v)+'" '+attrs+'></label>',num=(l,k,v,min=0)=>field(l,k,v,'number','min="'+min+'" step="'+(min?1:0.01)+'"'),select=(l,k,opts,val)=>'<label>'+l+'<select name="'+k+'">'+opts.map(([i,s])=>'<option value="'+i+'" '+(String(i)===String(val)?'selected':'')+'>'+esc(s)+'</option>').join('')+'</select></label>'
const local=d=>new Date(+d-d.getTimezoneOffset()*60000).toISOString().slice(0,16),date=t=>new Date(t).toLocaleString('ru-RU',{dateStyle:'medium',timeStyle:'short'}),money=n=>n.toLocaleString('ru-RU',{maximumFractionDigits:2})+' ₽',share=t=>Number(t.cost||0)/Math.max(1,+t.count||1)
let state=JSON.parse(localStorage.getItem('banya1')||'null')||{things:['Полотенце','Тапочки','Шапка','Веник','Вода'].map(name=>({name})),places:[],trips:[],heat:10,rest:5,color:'#2065b9',mode:'auto'},tab=0,ctx
function save(){try{localStorage.setItem('banya1',JSON.stringify(state))}catch{alert('Не удалось сохранить данные. Проверь свободное место.')}render()}
function go(i){tab=i;render();scrollTo(0,0)}
function sheet(title,html,fn,key,i){
form.innerHTML=row('<b>'+title+'</b>',btn('Закрыть','modal.close()'))+html+'<button class="primary">Сохранить</button>'+(i>=0?btn('Удалить','removeItem(&quot;'+key+'&quot;,'+i+')','danger'):'')
form.onsubmit=e=>{e.preventDefault();if(fn(Object.fromEntries(new FormData(form)))===false)return;modal.close();save()}
modal.showModal();modal.scrollTop=0}
function removeItem(k,i){if(confirm('Удалить запись?')){state[k].splice(i,1);modal.close();save()}}
function edit(k,i=-1,seed={}){
const trip=k==='trips',thing=k==='things',t=state[k][i]||seed
let html=trip&&state.places.length?select('Из сохранённых бань','venue',[['','Выбрать'],...state.places.map((p,j)=>[j,p.name])],''):''
html+=field(thing?'Вещь':'Название','name',t.name,'text',trip?'':'required pattern=".*\\S.*"')
if(!thing)html+=field('Адрес','address',t.address)
if(trip)html+=field('Дата и время','at',t.at||local(new Date(Date.now()+86400000)),'datetime-local','required')+row(num('Аренда, ₽','cost',t.cost),num('Человек','count',t.count||1,1))+row(num('Минут','duration',t.duration||120,1),num('Мои покупки, ₽','extras',t.extras))+select('Напоминание в календаре','alarm',[['','Без напоминания'],[15,'За 15 минут'],[30,'За полчаса'],[60,'За час'],[120,'За 2 часа'],[1440,'За день'],['custom','Своя дата и время']],t.alarm??60)+field('Напомнить','when',t.when,'datetime-local')+select('Статус','done',[[0,'Планирую'],[1,'Посетил']],t.done||0)
else if(!thing)html+=num('Цена за час, ₽','rate',t.rate)+field('Телефон','phone',t.phone,'tel')
if(!thing)html+=select('Оценка','stars',[['','Без оценки'],...[1,2,3,4,5].map(n=>[n,'★'.repeat(n)])],t.stars)+'<label>Комментарий<textarea name="note">'+esc(t.note)+'</textarea></label>'
sheet(thing?'Вещь':trip?'Поход в баню':'Баня',html,o=>{
o.name=o.name.trim()||'Баня'
if(trip){delete o.venue;if(o.alarm==='custom'&&(!o.when||o.when>=o.at)){alert('Выбери напоминание до начала похода');return false}o.uid=t.uid||crypto.randomUUID()}
state[k][i<0?state[k].length:i]={...t,...o}},k,i)
const f=form.elements
if(trip){if(f.venue)f.venue.onchange=()=>{let p=state.places[f.venue.value];if(p){f.namedItem('name').value=p.name;f.address.value=p.address;if(p.rate)f.cost.value=Math.round(p.rate*f.duration.value/60*100)/100}}
f.alarm.onchange=()=>f.when.parentNode.hidden=f.alarm.value!=='custom';f.alarm.onchange()}}
function settings(){sheet('Оформление',select('Тема','mode',[['auto','Как на iPhone'],['day','Светлая'],['night','Тёмная']],state.mode)+select('Цвет','color',[['#2065b9','Озеро'],['#27745e','Хвоя'],['#a34d25','Кедр'],['#714fa1','Сирень']],state.color)+'<p>Записи хранятся на этом устройстве. После очистки данных сайта они могут исчезнуть.</p>'+btn('Скачать копию','download(JSON.stringify(state),&quot;banya.json&quot;,&quot;application/json&quot;)')+'<label>Восстановить копию iPhone<input type=file accept=".json" onchange="restore(this)"></label>',o=>Object.assign(state,o))}
async function restore(el){if(!el.files.length)return;try{const x=JSON.parse(await el.files[0].text());if(!['things','trips','places'].every(k=>Array.isArray(x[k])&&x[k].every(t=>typeof t?.name==='string'))||!x.trips.every(t=>Number.isFinite(Date.parse(t.at))&&typeof t.uid==='string')||![x.heat,x.rest].every(n=>Number.isInteger(n)&&n>0&&n<=180))throw Error();if(confirm('Заменить текущие записи данными из копии?')){state=x;modal.close();save()}}catch{alert('Нужна копия из версии для iPhone')}}
function download(content,name,type){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([content],{type}));a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000)}
function calendar(i){
const t=state.trips[i],start=Date.parse(t.at),stamp=x=>new Date(x).toISOString().replace(/[-:]/g,'').slice(0,15)+'Z',clean=x=>String(x||'').replaceAll('\\','\\\\').replace(/[,;]/g,'\\$&').replace(/[\r\n]+/g,'\\n')
let lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Banya//RU','BEGIN:VEVENT','UID:'+clean(t.uid)+'@banya','DTSTAMP:'+stamp(Date.now()),'DTSTART:'+stamp(start),'DTEND:'+stamp(start+60000*(+t.duration||120)),'SUMMARY:'+clean(t.name),'LOCATION:'+clean(t.address)]
if(t.alarm)lines.push('BEGIN:VALARM',t.alarm==='custom'?'TRIGGER;VALUE=DATE-TIME:'+stamp(t.when):'TRIGGER:-PT'+Number(t.alarm)+'M','ACTION:DISPLAY','DESCRIPTION:Пора в баню','END:VALARM')
download([...lines,'END:VEVENT','END:VCALENDAR',''].join('\r\n'),'Баня.ics','text/calendar;charset=utf-8')}
function timerSettings(){sheet('Длительность',row(field('Заход, мин','heat',state.heat,'number','min=1 max=180 required'),field('Отдых, мин','rest',state.rest,'number','min=1 max=180 required')),o=>{state.heat=+o.heat;state.rest=+o.rest})}
function start(mode){if(state.end&&!confirm('Заменить текущий таймер?'))return
try{ctx??=new (window.AudioContext||window.webkitAudioContext)();ctx.resume()}catch{}
state.phase=mode;state.end=Date.now()+(state.remaining||60000*state[mode]);state.remaining=0;save()}
function tick(){
let ms=state.end?state.end-Date.now():state.remaining||0
if(state.end&&ms<=0){state.end=0;state.phase='';save();if(ctx)for(let i=0;i<3;i++){let o=ctx.createOscillator(),g=ctx.createGain();g.gain.value=.18;o.frequency.value=720;o.connect(g);g.connect(ctx.destination);o.start(ctx.currentTime+i*.42);o.stop(ctx.currentTime+i*.42+.25)}alert('Время вышло');return}
let s=Math.ceil(ms/1000);if($('.clock'))$('.clock').textContent=[Math.floor(s/60),s%60].map(n=>String(n).padStart(2,'0')).join(':')}
function pause(){state.remaining=Math.max(1,state.end-Date.now());state.end=0;save()}
function stopTimer(){state.end=state.remaining=0;state.phase='';save()}
function timer(){return box(row('<b>'+(state.phase==='heat'?'Заход':state.phase==='rest'?'Отдых':'Банный таймер')+'</b>',btn('Настроить','timerSettings()'))+'<div class="clock">00:00</div>'+(state.end||state.remaining?row(btn(state.end?'Пауза':'Продолжить',state.end?'pause()':'start(state.phase)','primary'),btn('Сброс','stopTimer()','light')):btn('Начать заход · '+state.heat+' мин',"start('heat')",'primary')+btn('Отдых · '+state.rest+' мин',"start('rest')",'light')))+'<p>Для звука оставь приложение открытым и экран включённым. При блокировке используй таймер в «Часах».</p>'}
function thing(t,i){return '<div class="row line">'+btn((t.ok?'◉　':'○　')+esc(t.name),'toggle('+i+')','check '+(t.ok?'done':''))+btn('✎',"edit('things',"+i+")")+'</div>'}
function toggle(i){state.things[i].ok=!state.things[i].ok;save()}
function pack(all){let n=state.things.filter(t=>t.ok).length,arr=state.things
return box(row('<b>Собрано '+n+' из '+arr.length+'</b>',all?btn('Снять отметки','resetThings()'):btn('Все вещи ›','go(1)'))+'<progress max="'+(arr.length||1)+'" value="'+n+'"></progress>'+(all?arr:arr.filter(t=>!t.ok).slice(0,3)).map(t=>thing(t,arr.indexOf(t))).join('')+(!arr.length?'<p>Добавь вещи в список</p>':n===arr.length?'<p>Всё собрано. С лёгким паром!</p>':''))}
function resetThings(){state.things.forEach(t=>t.ok=false);save()}
function repeat(i){let t=state.trips[i],d=new Date(t.at);while(+d<=Date.now())d.setDate(d.getDate()+7);edit('trips',-1,{name:t.name,address:t.address,cost:t.cost,count:t.count,duration:t.duration,at:local(d)})}
async function invite(i){let t=state.trips[i],text=[t.name,date(t.at),t.address,t.cost?'По '+money(share(t))+' с человека':'','Веник взял — уже полдела!'].filter(Boolean).join('\n');if(navigator.share){try{await navigator.share({text})}catch{}}else prompt('Приглашение',text)}
function tripCard(t){let i=state.trips.indexOf(t);return box(row('<b>'+esc(t.name)+'</b>',btn('Изменить',"edit('trips',"+i+")"))+'<p>'+date(t.at)+' · '+(+t.duration||120)+' мин<br>'+esc(t.address)+'</p>'+(t.cost?'<h2>'+money(share(t))+' с человека</h2>':'')+'<p>'+esc(t.stars?'★'.repeat(Math.min(5,Math.max(0,+t.stars))):'')+' '+esc(t.note)+'</p>'+(+t.done?btn('Повторить','repeat('+i+')'):row(btn('В календарь','calendar('+i+')'),btn('Поделиться','invite('+i+')'))+btn('Отметить посещение','finish('+i+')')))}
function finish(i){if(confirm('Перенести поход в историю?')){state.trips[i].done='1';save()}}
function placeCard(t,i){return box(row('<b>'+esc(t.name)+'</b>',btn('Изменить',"edit('places',"+i+")"))+'<p>'+esc(t.address)+'<br>'+esc(t.phone)+' '+(t.rate?money(+t.rate)+'/ч':'')+'<br>'+esc(t.stars?t.stars+' из 5 · ':'')+esc(t.note)+'</p>'+btn('Записать поход','fromPlace('+i+')'))}
function fromPlace(i){let p=state.places[i];edit('trips',-1,{name:p.name,address:p.address,cost:p.rate?2*p.rate:''})}
const dark=matchMedia('(prefers-color-scheme: dark)')
function render(){
let night=state.mode==='night'||state.mode==='auto'&&dark.matches
document.body.classList.toggle('dark',night);document.body.style.setProperty('--a',night?({'#27745e':'#448670','#a34d25':'#b9592c','#714fa1':'#8960bc'}[state.color]||'#3578cc'):state.color)
$('#day').textContent=new Date().toLocaleDateString('ru-RU',{weekday:'long',day:'numeric',month:'long'})
$('h1').textContent=names[tab];$('nav').innerHTML=names.map((n,i)=>btn(icon(paths[i])+n,'go('+i+')',tab===i?'active':'')).join('')
let sorted=state.trips.slice().sort((a,b)=>Date.parse(a.at)-Date.parse(b.at)),plans=sorted.filter(t=>!+t.done),past=sorted.filter(t=>+t.done).reverse(),next=plans.find(t=>Date.parse(t.at)+60000*(+t.duration||120)>Date.now()),add=btn('+ Новый поход',"edit('trips')",'primary')
switch(tab){
case 0:main.innerHTML='<section class="cover"><small>'+(next?'Ближайший поход':'Баня')+'</small><h2>'+esc(next?next.name:'С лёгким паром!')+'</h2><p>'+(next?date(next.at):'Веник взял — уже полдела')+'</p>'+btn(next?'Открыть поход':'+ Запланировать',next?"edit('trips',"+state.trips.indexOf(next)+")":"edit('trips')")+'</section>'+pack(false)+box(row('<b>'+(state.end?'Таймер работает':'Заход · '+state.heat+' мин')+'</b>',btn('Таймер ›','go(2)')));break
case 1:main.innerHTML='<img class="photo" src="banya_shelf.jpg" alt="Веник и тазик">'+pack(true)+btn('+ Добавить вещь',"edit('things')",'primary');break
case 2:main.innerHTML=timer();break
case 3:main.innerHTML=btn('+ Добавить баню',"edit('places')",'primary')+(state.places.map(placeCard).join('')||box('Сохрани любимую баню, чтобы подставлять адрес и цену в новые походы.'));break
case 4:main.innerHTML=add+'<h2>Запланировано</h2>'+plans.map(tripCard).join('')+(plans.length?'<p>Для напоминания открой файл .ics в календаре и подтверди добавление. После изменения похода обнови событие вручную.</p>':'<p>Пока нет планов</p>')+'<h2>История · '+past.length+'</h2><p>Мои расходы · '+money(past.reduce((s,t)=>s+share(t)+Number(t.extras||0),0))+'</p>'+past.map(tripCard).join('');break}
if(tab===2)tick()}
render();dark.addEventListener('change',render);setInterval(tick,500);document.addEventListener('visibilitychange',tick)
if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{})
