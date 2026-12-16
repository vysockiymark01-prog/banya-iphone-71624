const $=q=>document.querySelector(q),form=$('form'),modal=$('dialog'),main=$('main'),names=['Сегодня','Вещи','Таймер','Бани','Походы'],paths=['M3 10L12 3L21 10V21H15V14H9V21H3Z','M3 6L5 8L9 4M12 6H21M3 13L5 15L9 11M12 13H21M3 20H8M12 20H21','M9 2H15M12 2V5M12 9V14L15 16M19 7L21 5M12 5A8.5 8.5 0 1 1 11.99 5','M2 13Q12 16 22 13L19 20H5ZM7 10C10 6 4 6 8 2M12 10C15 6 9 6 13 2M17 10C20 6 14 6 18 2','M3 5H21V21H3ZM7 3V7M17 3V7M3 10H21M7 15H11']
const icon=p=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+p+'"/></svg>'
$('#gear').innerHTML=icon('M3 7H8M12 7H21M3 17H13M17 17H21M8 7a2 2 0 1 0 4 0a2 2 0 1 0 -4 0M13 17a2 2 0 1 0 4 0a2 2 0 1 0 -4 0')
const esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const btn=(s,fn,c='')=>'<button type="button" class="'+c+'" onclick="'+fn+'">'+s+'</button>',row=(...a)=>'<div class="row">'+a.join('')+'</div>',box=s=>'<section>'+s+'</section>',field=(l,k,v='',type='text',attrs='')=>'<label>'+l+'<input type="'+type+'" name="'+k+'" value="'+esc(v)+'" '+attrs+'></label>',num=(l,k,v,min=0)=>field(l,k,v,'number','min="'+min+'" step="'+(min?1:0.01)+'"'),select=(l,k,opts,val)=>'<label>'+l+'<select name="'+k+'">'+opts.map(([i,s])=>'<option value="'+i+'" '+(String(i)===String(val)?'selected':'')+'>'+esc(s)+'</option>').join('')+'</select></label>'
const local=d=>new Date(+d-d.getTimezoneOffset()*60000).toISOString().slice(0,16),date=t=>new Date(t).toLocaleString('ru-RU',{dateStyle:'medium',timeStyle:'short'}),money=n=>n.toLocaleString('ru-RU',{maximumFractionDigits:2})+' ₽',share=t=>Number(t.cost||0)/Math.max(1,+t.count||1)
let profile=localStorage.getItem('banyaActive')||'banya1', profiles=JSON.parse(localStorage.getItem('banyaProfiles')||'null')||[{id:'banya1',name:'Основной'}];let state=JSON.parse(localStorage.getItem(profile)||'null')||{things:['Полотенце','Тапочки','Шапка','Веник','Вода'].map(name=>({name})),places:[],trips:[],heat:10,rest:5,color:'#2065b9',mode:'auto'},tab=0,ctx
function save(){try{init3();localStorage.setItem(profile,JSON.stringify(state))}catch{alert('Не удалось сохранить данные. Проверь свободное место.');return false}render();return true}
function go(i){tab=i;render();scrollTo(0,0)}
function sheet(title,html,fn,key,i){
form.innerHTML=row('<b>'+title+'</b>',btn('Закрыть','modal.close()'))+html+'<button class="primary">Сохранить</button>'+(i>=0?btn('Удалить','removeItem(&quot;'+key+'&quot;,'+i+')','danger'):'')
form.onsubmit=e=>{e.preventDefault();if(fn(Object.fromEntries(new FormData(form)))===false)return;modal.close();save()}
modal.showModal();modal.scrollTop=0}
function removeItem(k,i){if(confirm('Удалить запись?')){state.bin.unshift({k,item:state[k][i]});state.bin.length=Math.min(20,state.bin.length);state[k].splice(i,1);modal.close();save()}}
function edit(k,i=-1,seed={}){
const trip=k==='trips',thing=k==='things',t=state[k][i]||seed
let html=trip&&state.places.length?select('Из сохранённых бань','venue',[['','Выбрать'],...state.places.map((p,j)=>[j,p.name])],''):''
html+=field(thing?'Вещь':'Название','name',t.name,'text',trip?'':'required pattern=".*\\S.*"')
if(!thing)html+=field('Адрес','address',t.address)
if(trip)html+=field('Дата и время','at',t.at||local(new Date(Date.now()+86400000)),'datetime-local','required')+row(num('Аренда, ₽','cost',t.cost),num('Человек','count',t.count||1,1))+row(num('Минут','duration',t.duration||120,1),num('Мои покупки, ₽','extras',t.extras))+select('Напоминание в календаре','alarm',[['','Без напоминания'],[15,'За 15 минут'],[30,'За полчаса'],[60,'За час'],[120,'За 2 часа'],[1440,'За день'],['custom','Своя дата и время']],t.alarm??60)+field('Напомнить','when',t.when,'datetime-local')+select('Статус','done',[[0,'Планирую'],[1,'Посетил']],t.done||0)
else if(!thing)html+=num('Цена за час, ₽','rate',t.rate)+field('Телефон','phone',t.phone,'tel')
if(!thing&&!trip)html+=field('Залы через запятую','halls',t.halls)+num('Вместимость','capacity',t.capacity,1)+field('Что есть в бане','amenities',t.amenities)
if(trip)html+='<details><summary>Зал, залог и скидка</summary>'+field('Зал','hall',t.hall)+num('Залог, ₽','deposit',t.deposit)+select('Залог возвращён','returned',[[0,'Нет'],[1,'Да']],t.returned||0)+num('Скидка, уже учтённая в цене','discount',t.discount)+field('Абонемент или сертификат','pass',t.pass)+'</details>'
if(!thing)html+=select('Оценка','stars',[['','Без оценки'],...[1,2,3,4,5].map(n=>[n,'★'.repeat(n)])],t.stars)+'<label>Комментарий<textarea name="note">'+esc(t.note)+'</textarea></label>'
sheet(thing?'Вещь':trip?'Поход в баню':'Баня',html,o=>{
o.name=o.name.trim()||'Баня'
if(trip){delete o.venue;if(o.alarm==='custom'&&(!o.when||o.when>=o.at)){alert('Выбери напоминание до начала похода');return false}o.uid=t.uid||crypto.randomUUID()}
state[k][i<0?state[k].length:i]={...t,...o}},k,i)
const f=form.elements
if(trip){if(f.venue)f.venue.onchange=()=>{let p=state.places[f.venue.value];if(p){f.namedItem('name').value=p.name;f.address.value=p.address;if(p.rate)f.cost.value=Math.round(p.rate*f.duration.value/60*100)/100}}
f.alarm.onchange=()=>f.when.parentNode.hidden=f.alarm.value!=='custom';f.alarm.onchange()}}
function settings(){sheet('Настройки · 3.0',btn('Профили · '+esc(profiles.find(p=>p.id===profile)?.name),'people()')+btn('Корзина · '+state.bin.length,'trash()')+select('Заставка','intro',[[1,'Баня с дымком'],[0,'Выключена']],state.intro??1)+select('Звук касаний','clicks',[[0,'Выключен'],[1,'Включён']],state.clicks||0)+select('Тема','mode',[['auto','Как на iPhone'],['day','Светлая'],['night','Тёмная'],['clock','По времени суток']],state.mode)+select('Цвет','color',[['#2065b9','Озеро'],['#27745e','Хвоя'],['#a34d25','Кедр'],['#714fa1','Сирень']],state.color)+'<p>Записи хранятся на этом устройстве. После очистки данных сайта они могут исчезнуть.</p>'+btn('Скачать копию','download(JSON.stringify(state),&quot;banya.json&quot;,&quot;application/json&quot;)')+'<label>Восстановить копию iPhone<input type=file accept=".json" onchange="restore(this)"></label>',o=>Object.assign(state,o))}
async function restore(el){if(!el.files.length)return;try{const x=JSON.parse(await el.files[0].text());if(!['things','trips','places'].every(k=>Array.isArray(x[k])&&x[k].every(t=>typeof t?.name==='string'))||!x.trips.every(t=>Number.isFinite(Date.parse(t.at))&&typeof t.uid==='string')||![x.heat,x.rest].every(n=>Number.isInteger(n)&&n>0&&n<=180))throw Error();if(confirm('Заменить текущие записи данными из копии?')){if(['gear','passes','groups','bin','buy','sets'].some(k=>x[k]!=null&&!Array.isArray(x[k])))throw Error();state=x;modal.close();save()}}catch{alert('Нужна копия из версии для iPhone')}}
function download(content,name,type){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([content],{type}));a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000)}
function calendar(i){
const t=state.trips[i],start=Date.parse(t.at),stamp=x=>new Date(x).toISOString().replace(/[-:]/g,'').slice(0,15)+'Z',clean=x=>String(x||'').replaceAll('\\','\\\\').replace(/[,;]/g,'\\$&').replace(/[\r\n]+/g,'\\n')
let lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Banya//RU','BEGIN:VEVENT','UID:'+clean(t.uid)+'@banya','DTSTAMP:'+stamp(Date.now()),'DTSTART:'+stamp(start),'DTEND:'+stamp(start+60000*(+t.duration||120)),'SUMMARY:'+clean(t.name),'LOCATION:'+clean(t.address)]
for(const j of t.alerts||[]){const a=signals[j];if(a)lines.push('BEGIN:VALARM','TRIGGER;VALUE=DATE-TIME:'+stamp(start+60000*(a[1]+(a[2]?(+t.duration||120):0))),'ACTION:DISPLAY','DESCRIPTION:'+a[0],'END:VALARM')}
if(t.alarm)lines.push('BEGIN:VALARM',t.alarm==='custom'?'TRIGGER;VALUE=DATE-TIME:'+stamp(t.when):'TRIGGER:-PT'+Number(t.alarm)+'M','ACTION:DISPLAY','DESCRIPTION:Пора в баню','END:VALARM')
download([...lines,'END:VEVENT','END:VCALENDAR',''].join('\r\n'),'Баня.ics','text/calendar;charset=utf-8')}
function timerSettings(){sheet('Длительность',row(field('Заход, мин','heat',state.heat,'number','min=1 max=180 required'),field('Отдых, мин','rest',state.rest,'number','min=1 max=180 required')),o=>{state.heat=+o.heat;state.rest=+o.rest})}
function start(mode){if(state.end&&!confirm('Заменить текущий таймер?'))return
try{ctx??=new (window.AudioContext||window.webkitAudioContext)();ctx.resume()}catch{}
keepAwake();state.phase=mode;state.end=Date.now()+(state.remaining||60000*state[mode]);state.remaining=0;save()}
function tick(){
if(!state.end&&wake3){wake3.release().catch(()=>{});wake3=null}
let ms=state.end?state.end-Date.now():state.remaining||0
if(state.end&&ms<=0){state.end=0;state.phase='';save();if(ctx)for(let i=0;i<3;i++){let o=ctx.createOscillator(),g=ctx.createGain();g.gain.value=.18;o.frequency.value=720;o.connect(g);g.connect(ctx.destination);o.start(ctx.currentTime+i*.42);o.stop(ctx.currentTime+i*.42+.25)}alert('Время вышло');return}
let s=Math.ceil(ms/1000);if($('.clock'))$('.clock').textContent=[Math.floor(s/60),s%60].map(n=>String(n).padStart(2,'0')).join(':')}
function pause(){state.remaining=Math.max(1,state.end-Date.now());state.end=0;save()}
function stopTimer(){state.end=state.remaining=0;state.phase='';save()}
function timer(){return box(row('<b>'+(state.phase==='step'?esc(state.step):state.phase==='heat'?'Заход':state.phase==='rest'?'Отдых':'Банный таймер')+'</b>',btn('Настроить','timerSettings()'))+'<div class="clock">00:00</div>'+(state.end||state.remaining?row(btn(state.end?'Пауза':'Продолжить',state.end?'pause()':'start(state.phase)','primary'),btn('Сброс','stopTimer()','light')):btn('Начать заход · '+state.heat+' мин',"start('heat')",'primary')+btn('Отдых · '+state.rest+' мин',"start('rest')",'light')))+'<p>Для звука оставь приложение открытым и экран включённым. При блокировке используй таймер в «Часах».</p>'}
function thing(t,i){return '<div class="row line">'+btn((t.ok?'◉　':'○　')+esc(t.name),'toggle('+i+')','check '+(t.ok?'done':''))+btn('✎',"edit('things',"+i+")")+'</div>'}
function toggle(i){state.things[i].back=false;state.things[i].ok=!state.things[i].ok;save()}
function pack(all){let n=state.things.filter(t=>t.ok).length,arr=state.things
return box(row('<b>Собрано '+n+' из '+arr.length+'</b>',all?btn('Снять отметки','resetThings()'):btn('Все вещи ›','go(1)'))+'<progress max="'+(arr.length||1)+'" value="'+n+'"></progress>'+(all?arr:arr.filter(t=>!t.ok).slice(0,3)).map(t=>thing(t,arr.indexOf(t))).join('')+(!arr.length?'<p>Добавь вещи в список</p>':n===arr.length?'<p>Всё собрано. С лёгким паром!</p>':''))}
function resetThings(){state.things.forEach(t=>{t.ok=false;t.back=false});save()}
function repeat(i){let t=state.trips[i],d=new Date(t.at);while(+d<=Date.now())d.setDate(d.getDate()+7);edit('trips',-1,{name:t.name,address:t.address,cost:t.cost,count:t.count,duration:t.duration,hall:t.hall,guests:t.guests,alerts:t.alerts,plan:t.plan,at:local(d)})}
async function invite(i){let t=state.trips[i],text=[t.name,date(t.at),t.address,t.cost?'По '+money(share(t))+' с человека':'','Веник взял — уже полдела!'].filter(Boolean).join('\n');if(navigator.share){try{await navigator.share({text})}catch{}}else prompt('Приглашение',text)}
function tripCard(t){let i=state.trips.indexOf(t);return box(row('<b>'+esc(t.name)+'</b>',btn('Изменить',"edit('trips',"+i+")"))+'<p>'+date(t.at)+' · '+(+t.duration||120)+' мин<br>'+esc(t.address)+'</p>'+(t.cost?'<h2>'+money(share(t))+' с человека</h2>':'')+'<p>'+esc(t.stars?'★'.repeat(Math.min(5,Math.max(0,+t.stars))):'')+' '+esc(t.note)+'</p>'+(t.hall?'<p>'+esc(t.hall)+'</p>':'')+(+t.deposit&&!+t.returned?'<p>Вернуть залог · '+money(+t.deposit)+'</p>':'')+btn('Организация и расходы ›','tools3('+i+')','light')+(+t.done?btn('Повторить','repeat('+i+')'):row(btn('В календарь','calendar('+i+')'),btn('Поделиться','invite('+i+')'))+btn('Отметить посещение','finish('+i+')')))}
function finish(i){if(confirm('Перенести поход в историю?')){state.trips[i].done='1';save()}}
function placeCard(t,i){return box(galleryCover(t)+row('<b>'+esc(t.name)+'</b>',btn('Изменить',"edit('places',"+i+")"))+'<p>'+esc(t.address)+'<br>'+esc(t.phone)+' '+(t.rate?money(+t.rate)+'/ч':'')+'<br>'+esc(t.stars?t.stars+' из 5 · ':'')+esc(t.note)+'</p>'+'<p>'+esc([t.halls,t.amenities,t.capacity?t.capacity+' чел.':''].filter(Boolean).join(' · '))+'</p>'+btn('Галерея',"album('places',"+i+")")+btn('Маршрут','route('+i+')')+btn('Записать поход','fromPlace('+i+')'))}
function fromPlace(i){let p=state.places[i];edit('trips',-1,{name:p.name,address:p.address,cost:p.rate?2*p.rate:''})}
const dark=matchMedia('(prefers-color-scheme: dark)')
function baseRender(){
let night=state.mode==='clock'&&(new Date().getHours()<7||new Date().getHours()>=20)||state.mode==='night'||state.mode==='auto'&&dark.matches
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
let wake3
async function keepAwake(){try{if(!wake3&&navigator.wakeLock&&document.visibilityState==='visible'){const lock=await navigator.wakeLock.request('screen');wake3=lock;lock.addEventListener('release',()=>{if(wake3===lock)wake3=null})}}catch{}}
document.addEventListener('visibilitychange',()=>{if(state.end)keepAwake()})
const signals=[['Подтвердить бронь',-360],['Собрать вещи',-180],['Замочить веник',-20],['Осталось 15 минут аренды',-15,1],['Забрать вещи',-5,1],['Просушить вещи',60,1],['Постирать полотенца',720,1]]
function init3(){for(const k of ['gear','passes','groups','bin','buy','sets'])state[k]??=[]}
const menu3=(title,body)=>{form.innerHTML=row('<b>'+esc(title)+'</b>',btn('Закрыть','modal.close()'))+body;form.onsubmit=e=>e.preventDefault();if(!modal.open)modal.showModal();modal.scrollTop=0}
const list3=(a,fn)=>a.map(fn).join('')||'<p>Записей пока нет</p>',pair=(a,x,b,y)=>row(btn(a,x,'light'),btn(b,y,'light')),line3=s=>'<div class="line">'+s+'</div>',trip=i=>state.trips[i],members=s=>[...new Set((s||'').split(/[,;\n]/).map(s=>s.trim()).filter(Boolean))]
function render(){
 baseRender()
 let t=state.trips.filter(t=>+t.done).sort((a,b)=>Date.parse(b.at)-Date.parse(a.at))[0],html=''
 if(tab===0)html=pair('Сборы','packing3()','Звуки бани','mix()')+(t?box('<small>Последний поход</small><h2>'+esc(t.name)+'</h2>'+btn('Повторить поход','repeat('+state.trips.indexOf(t)+')')):'')
 if(tab===1)html=pair('Инвентарь',"catalog('gear')",'Покупки',"catalog('buy')")+btn('Шаблоны и сборы домой','packing3()','primary')
 if(tab===2)html=btn('Звуки бани','mix()','primary')
 if(tab===3)html=pair('Абонементы',"catalog('passes')",'Сравнить','compare()')
 if(tab===4)html=pair('Статистика','report()','Компании',"catalog('groups')")+pair('Из сообщения','parseTrip()','Календарь','schedule3()')
 if(tab===0||tab===2)main.insertAdjacentHTML('beforeend',html);else main.insertAdjacentHTML('afterbegin',html)
}
function people(){menu3('Профили',list3(profiles,(p,j)=>line3(btn(esc(p.name)+(p.id===profile?' ✓':''),'switch3('+j+')')))+btn('+ Новый профиль','switch3(-1)','primary')+'<p>Профили разделяют записи на этом устройстве. Копия сохраняет активный профиль.</p>')}
function switch3(j){if(j<0){let name=prompt('Имя профиля')?.trim();if(!name)return;j=profiles.push({name,id:'banya-'+crypto.randomUUID()})-1;localStorage.setItem('banyaProfiles',JSON.stringify(profiles))}localStorage.setItem('banyaActive',profiles[j].id);location.reload()}
function trash(){menu3('Последние 20 удалений',list3(state.bin,(x,j)=>line3(row(esc(x.item.name),btn('Вернуть','recover('+j+')')))))}
function recover(j){let {item,k}=state.bin[j];if(!['trips','things','places','gear','passes','groups','buy','sets'].includes(k))return;state[k].push(item);state.bin.splice(j,1);save();trash()}
const titles={gear:'Инвентарь',passes:'Абонементы и сертификаты',groups:'Компании',buy:'Покупки',sets:'Наборы вещей'}
function catalog(k){menu3(titles[k],btn('+ Добавить',"entry('"+k+"')",'primary')+list3(state[k],(x,j)=>{
 let a="'"+k+"',"+j
 return line3(row('<b>'+esc(x.name)+'</b>',btn('Изменить','entry('+a+')'))+'<p>'+esc([x.note,x.names,x.bought,x.cost?x.cost+' ₽':'',x.expiry,x.balance!=null?x.balance+' '+x.unit:'',k==='gear'?'Использовано '+(x.uses||0)+' раз':'',x.wash?'Стирка '+x.wash:'',x.left,x.condition,+x.low?'Докупить':''].filter(Boolean).join(' · '))+'</p>'+({gear:pair('+ Использование','adjust('+a+')','Постирал','washed('+j+')'),passes:btn('Списать','adjust('+a+')'),groups:btn('Голосование по датам','votes('+j+')'),buy:btn(x.ok?'Куплено ✓':'Отметить','adjust('+a+')'),sets:btn('Взять набор','adjust('+a+')')})[k])
}))}
function entry(k,j=-1){let x=state[k][j]||{},html=field('Название','name',x.name,'text','required')
 if(k==='gear')html+=field('Куплено','bought',x.bought,'date')+num('Цена, ₽','cost',x.cost)+field('Последняя стирка','wash',x.wash,'date')+field('Состояние','condition',x.condition)+field('Остаток','left',x.left)+select('Докупить','low',[[0,'Нет'],[1,'Да']],x.low||0)
 if(k==='passes')html+=select('Тип','unit',[['посещений','Абонемент'],['₽','Сертификат']],x.unit)+num('Остаток','balance',x.balance)+field('Действует до','expiry',x.expiry,'date')
 if(k==='groups'||k==='sets')html+=field(k==='sets'?'Вещи через запятую':'Имена через запятую','names',x.names,'text','required')
 sheet(titles[k],html+field('Заметка','note',x.note),o=>{if(k==='groups'&&x.votes&&o.names!==x.names)x.votes.forEach(v=>v.yes=v.yes.filter(n=>members(o.names).includes(n)));if(k==='passes'&&o.unit!=='₽'&&!Number.isInteger(+o.balance)){alert('Укажи целое число');return false}state[k][j<0?state[k].length:j]={...x,...o}},k,j)}
function adjust(k,j){let x=state[k][j];if(k==='gear')x.uses=(x.uses||0)+1
 if(k==='buy')x.ok=!x.ok
 if(k==='passes'){let n=Number(prompt('Сколько списать?',1)?.replace(',','.'));if(!(n>0&&n<=+x.balance&&(x.unit==='₽'||Number.isInteger(n))))return;x.balance=Math.round((x.balance-n)*100)/100}
 if(k==='sets')for(const name of members(x.names))if(!state.things.some(t=>t.name===name))state.things.push({name})
 save();catalog(k)}
function washed(j){state.gear[j].wash=local(new Date()).slice(0,10);save();catalog('gear')}
function packing3(){menu3('Сборы',btn('Наборы вещей',"catalog('sets')",'primary')+btn('Сохранить текущий набор','keepSet()')+'<h2>Забрать домой</h2>'+list3(state.things.filter(x=>x.ok),x=>line3(btn((x.back?'✓ ':'○ ')+esc(x.name),'back3('+state.things.indexOf(x)+')'))))}
function keepSet(){let name=prompt('Название набора');if(name){state.sets.push({name,names:state.things.map(x=>x.name).join(', ')});save();catalog('sets')}}
function back3(j){let x=state.things[j];x.back=!x.back;save();packing3()}
function votes(i){let g=state.groups[i],ns=members(g.names);g.votes??=[]
 menu3(g.name,btn('+ Предложить дату','voteDay('+i+')','primary')+list3(g.votes,(v,j)=>line3('<b>'+esc(v.day)+' · '+ns.filter(n=>v.yes.includes(n)).length+' из '+ns.length+'</b><br>'+ns.map((n,k)=>btn((v.yes.includes(n)?'✓ ':'○ ')+esc(n),'voteDay('+i+','+j+','+k+')')).join('')+btn('Создать поход','groupTrip('+i+','+j+')'))))}
function voteDay(i,j=-1,k){let g=state.groups[i];if(j<0){sheet('Предложить дату',field('День','day','','date','required'),o=>{g.votes.push({day:o.day,yes:[]});setTimeout(()=>votes(i),0)});return}
 let v=g.votes[j],n=members(g.names)[k];v.yes=v.yes.includes(n)?v.yes.filter(a=>a!==n):v.yes.concat(n);save();votes(i)}
function groupTrip(i,j){let v=state.groups[i].votes[j];modal.close();edit('trips',-1,{at:v.day+'T19:00',count:v.yes.length||1,guests:v.yes.join(', ')})}
function tools3(i){let t=trip(i);menu3(t.name,[['Участники и долги','ledger'],['План вечера','plan'],['Фото и коллаж','photos3'],['Игры и гостевая книга','games'],['Напоминания','alarms'],['Продление аренды','extend3'],['Сообщение для брони','book3'],['Дневник','diary']].map(([n,f])=>line3(btn(n+' ›',f+'('+i+')'))).join(''))}
function ledger(i){let t=trip(i),ns=members(t.guests),count=+t.count||1,base=Math.round(+t.cost*100)||0,paid=t.paid||[],due=ns.map((n,j)=>Math.floor(base/count)+(j<base%count?1:0)-Math.round((paid[j]||0)*100))
sheet('Аренда · '+money(share(t))+' на человека',field('Все участники через запятую, включая себя','guests',t.guests)+'<p>Сохрани список, затем внеси оплаты. Покупки каждый оплачивает отдельно.</p>'+ns.map((n,j)=>num(n+' · '+(due[j]<0?'переплата ':'осталось ')+money(Math.abs(due[j])/100),'p'+j,paid[j]||0)).join(''),o=>{let names=members(o.guests);t.paid=names.map(n=>+o['p'+ns.indexOf(n)]||0);t.guests=names.join(', ');if(names.length)t.count=names.length})}
function plan(i){let t=trip(i),at=Date.parse(t.at);t.plan??=[]
let steps=t.plan.map((x,j)=>{let time=date(at);at+=x.m*60000;return line3('<b>'+time+' · '+esc(x.name)+'</b>'+pair('▶ '+Number(x.m)+' мин','runStep('+i+','+j+')','Убрать','delStep('+i+','+j+')'))}).join('')
let left=(+t.duration||120)-(at-Date.parse(t.at))/60000
sheet('План вечера',steps+'<p>'+(left<0?'Сверх аренды ':'Осталось ')+Math.abs(left)+' мин</p>'+field('Новый этап','name','','text','required')+field('Минут','m',10,'number','min=1 max=1440 required'),o=>{t.plan.push({name:o.name,m:+o.m});setTimeout(()=>plan(i),0)})}
function delStep(i,j){trip(i).plan.splice(j,1);save();plan(i)}
function runStep(i,j){if((state.end||state.remaining)&&!confirm('Заменить таймер?'))return;let x=trip(i).plan[j];modal.close();state.end=0;state.remaining=x.m*60000;state.step=x.name;go(2);start('step')}
function alarms(i){let t=trip(i);sheet('Сигналы календаря','<p>После сохранения добавь событие из файла календаря. iOS может ограничить число сигналов.</p>'+signals.map(([name,m,end],j)=>'<label class="check3"><input type="checkbox" name="s'+j+'" '+(t.alerts?.includes(j)?'checked':'')+'>'+name+' · '+Math.abs(m)+' мин '+(m>0?'после':'до')+' '+(end?'конца':'начала')+'</label>').join(''),o=>{t.alerts=signals.map((_,j)=>j).filter(j=>o['s'+j]);setTimeout(()=>calendar(i),0)})}
function extend3(i){let t=trip(i);sheet('Продлить аренду',num('Цена за час, ₽','rate',Math.round((+t.cost||0)*60/(+t.duration||120)))+num('Дополнительные минуты','minutes',30,1)+'<p>После подтверждения изменятся цена и длительность.</p>',o=>{let sum=Math.round(o.rate*o.minutes*100/60)/100;if(!+o.minutes||!o.rate||!confirm('Доплата '+money(sum)+'. Применить?'))return false;t.duration=(+t.duration||120)+Number(o.minutes);t.cost=String(Math.round(((+t.cost||0)+sum)*100)/100)})}
async function send3(text){if(navigator.share){try{await navigator.share({text});return}catch(e){if(e.name==='AbortError')return}}prompt('Скопируй текст',text)}
function book3(i){let t=trip(i);send3('Здравствуйте! Можно забронировать '+t.name+' '+(t.hall||'')+' на '+date(t.at)+'? Нас '+(t.count||1)+', планируем '+(t.duration||120)+' мин. Подскажите стоимость и условия предоплаты.')}
function diary(i){let t=trip(i);sheet('Дневник',num('Температура, °C','temp',t.temp)+num('Заходов','rounds',t.rounds,1)+field('Впечатления','mood',t.mood)+field('Что взять в следующий раз','later',t.later),o=>Object.assign(t,o))}
function games(i){let t=trip(i);sheet('Для компании',btn('Весёлое приглашение','funInvite('+i+')')+pair('Крокодил','random3(0)','Угадай песню','random3(1)')+pair('Вопрос','random3(2)','Кто банщик?','random3(3,'+i+')')+'<p id="prompt3"></p><label>Гостевая книга<textarea rows="5" name="book">'+esc(t.book)+'</textarea></label>',o=>t.book=o.book)}
function funInvite(i){let t=trip(i);send3('Планёрка без галстуков! Повестка дня — лёгкий пар. '+t.name+' · '+date(t.at)+' · '+(t.address||'')+' · '+money(share(t))+' с человека.')}
function random3(k,i){let a=[['Покажи без слов самовар','Изобрази дирижёра','Покажи пельмень','Изобрази лыжника'],['Напой песню из мультика','Напой хит 90-х','Напой песню из кино'],['Какая песня станет гимном нашей компании?','Куда поедем всей компанией?','Какой запах напоминает детство?'],members(trip(i)?.guests)][k];$('#prompt3').textContent=a[Math.floor(Math.random()*a.length)]||'Сначала запиши имена участников'}
function route(i){let t=state.places[i];window.open('https://maps.apple.com/?q='+encodeURIComponent(t.address||t.name),'_blank','noopener')}
function compare(){menu3('Бани по цене за час',list3([...state.places].sort((a,b)=>(a.rate?+a.rate:Infinity)-(b.rate?+b.rate:Infinity)),x=>line3(esc(x.name)+' · '+(x.rate?money(+x.rate):'Цена неизвестна')+' · '+esc(x.capacity||'—')+' чел.'))+btn('Выбрать случайную баню','pickPlace()'))}
function pickPlace(){if(state.places.length){modal.close();fromPlace(Math.floor(Math.random()*state.places.length))}}
function parseTrip(){sheet('Из сообщения','<textarea rows="6" name="text" placeholder="21.12.2026 в 19:00&#10;Адрес: Лесная, 2&#10;Стоимость 4 500 ₽" required></textarea>',o=>{let s=o.text,d=s.match(/(\d\d?)\.(\d\d?)\.(\d{4})/),h=s.match(/(\d\d?):(\d\d)/),when=d?new Date(+d[3],+d[2]-1,+d[1],+(h?.[1]||19),+(h?.[2]||0)):new Date(Date.now()+86400000);setTimeout(()=>edit('trips',-1,{address:s.match(/адрес[: ]+([^\n]+)/i)?.[1],cost:s.match(/([\d \u00a0]+)\s*₽/)?.[1].replace(/\s/g,''),at:local(when)}),0)})}
function schedule3(){menu3('Календарь','<input type="date" id="day3" onchange="byDay()" value="'+local(new Date()).slice(0,10)+'"><div id="list3"></div>'+btn('Создать поход','dayTrip()','primary'));byDay()}
function byDay(){$('#list3').innerHTML=list3(state.trips.filter(t=>t.at.startsWith($('#day3').value)),t=>line3(esc(t.name)+' · '+date(t.at)))}
function dayTrip(){let d=$('#day3').value;modal.close();edit('trips',-1,{at:d+'T19:00'})}
function expense(t){return share(t)+(+t.extras||0)}
function report(year=new Date().getFullYear()){
let a=state.trips.filter(t=>+t.done&&+t.at.slice(0,4)===year),months=Array.from({length:12},(_,j)=>a.filter(t=>+t.at.slice(5,7)===j+1)),sum=x=>x.reduce((s,t)=>s+expense(t),0),max=Math.max(1,...months.map(sum)),vis=Math.max(1,...months.map(x=>x.length))
let rates=new Map(),groups=new Map(),weeks=new Set(),cost=0,min=0,best=0
for(let t of a){if(t.cost&&+t.duration){let v=rates.get(t.name)||[0,0];v[0]+=+t.cost;v[1]+=+t.duration;rates.set(t.name,v);cost+=+t.cost;min+=+t.duration}
let key=members(t.guests).sort().join(', ');if(key)groups.set(key,(groups.get(key)||0)+1)
weeks.add(Math.floor((Date.parse(t.at.slice(0,10))/86400000+3)/7))}
for(let w of weeks){let n=1;while(weeks.has(w+n))n++;best=Math.max(best,n)}
let group=[...groups].sort((a,b)=>b[1]-a[1])[0]
menu3('Статистика',row(btn('‹','report('+(year-1)+')'),'<b>'+year+'</b>',btn('›','report('+(year+1)+')'))+'<h2>'+money(sum(a))+' · '+a.length+' посещ.</h2><p>Скидки · '+money(a.reduce((s,t)=>s+(+t.discount||0),0))+'<br>Лучшая серия · '+best+' нед.<br>Частая компания · '+esc(group?.join(' · ')||'—')+'</p>'+months.map((x,j)=>'<small>'+new Date(year,j,1).toLocaleString('ru',{month:'long'})+' · '+x.length+' · '+money(sum(x))+'</small><div class="bars"><i style="width:'+100*x.length/vis+'%"></i><i style="width:'+100*sum(x)/max+'%"></i></div>').join('')+'<p>Верхняя полоса — посещения, нижняя — расходы.</p><h2>Аренда за час · '+(min?money(cost*60/min):'—')+'</h2>'+list3([...rates].map(([n,[c,m]])=>[n,c*60/m]).sort((a,b)=>a[1]-b[1]),([n,r])=>line3(esc(n)+' · '+money(r)))+btn('Скачать CSV','csv3('+year+')'))}
function csv3(y){let rows=[['Дата','Баня','Мои расходы','Оценка'],...state.trips.filter(t=>+t.done&&+t.at.slice(0,4)===y).map(t=>[date(t.at),t.name,expense(t).toFixed(2).replace('.',','),t.stars])];download('\uFEFF'+rows.map(r=>r.map(v=>'"'+String(v??'').replace(/^\s*[=+@-]/,"'$&").replaceAll('"','""')+'"').join(';')).join('\r\n'),'Баня-'+y+'.csv','text/csv')}
function pics(x){return (Array.isArray(x.photos)?x.photos:[]).filter(s=>/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(s))}
function galleryCover(x){return pics(x).length?'<img class="photo" src="'+pics(x)[0]+'" alt="Обложка">':''}
function photos3(i){album('trips',i)}
function album(k,i){let x=state[k][i],a=pics(x),id="'"+k+"',"+i
menu3('Галерея · '+x.name,'<label>Добавить фото<input type="file" accept="image/*" onchange="addPic(this,'+id+')"></label><p>Первое фото — обложка. Фотографии сжимаются и входят в резервную копию.</p>'+pair('Коллаж','collage3('+id+')','По годам','years3('+id+')')+list3(a,(s,j)=>'<img class="photo" src="'+s+'">'+pair('На обложку','pic3('+id+','+j+')','Удалить','pic3('+id+','+j+',true)')))}
function pic3(k,i,j,del){let x=state[k][i];if(del&&!confirm('Удалить фото?'))return;let a=pics(x),s=a.splice(j,1)[0];if(!del)a.unshift(s);x.photos=a;save();album(k,i)}
async function addPic(input,k,i){let file=input.files[0];if(!file)return
let url=URL.createObjectURL(file),im=new Image(),x=state[k][i];try{im.src=url;await im.decode();let c=document.createElement('canvas'),s=Math.min(1,800/Math.max(im.width,im.height));c.width=im.width*s;c.height=im.height*s;c.getContext('2d').drawImage(im,0,0,c.width,c.height);x.photos=[...pics(x),c.toDataURL('image/jpeg',.68)];if(!save())x.photos.pop();album(k,i)}catch{alert('Не удалось прочитать фото')}finally{URL.revokeObjectURL(url)}}
function years3(k,i){let x=state[k][i];menu3('Фото по годам',list3(state.trips.filter(t=>t.name===x.name&&pics(t).length).sort((a,b)=>a.at.localeCompare(b.at)),t=>'<h2>'+date(t.at)+'</h2>'+pics(t).map(s=>'<img class="photo" src="'+s+'">').join('')))}
async function collage3(k,i){let a=pics(state[k][i]).slice(-4);if(a.length<2)return alert('Нужно хотя бы два фото')
let c=document.createElement('canvas');c.width=c.height=1080;let g=c.getContext('2d')
for(let j=0;j<a.length;j++){let im=new Image();im.src=a[j];await im.decode();let x=j%2*540,y=j<2?0:540,w=a.length===3&&j===2?1080:540,h=a.length===2?1080:540,s=Math.max(w/im.width,h/im.height);g.save();g.beginPath();g.rect(x+3,y+3,w-6,h-6);g.clip();g.drawImage(im,x+(w-im.width*s)/2,y+(h-im.height*s)/2,im.width*s,im.height*s);g.restore()}
menu3('Удерживай фото для сохранения','<img style="width:100%" src="'+c.toDataURL()+'">')}
let music3,tracks=[]
function mix(){menu3('Звуки бани','<label>Свой трек<input type=file accept="audio/*" onchange="musicFile(this)"></label>'+['Дождь','Гул печи','Пар'].map((n,j)=>'<label>'+n+'<input type="range" min="0" max="100" value="'+(tracks[j]?.value||0)+'" oninput="volume3('+j+',+this.value)"></label>').join('')+btn('Выключить','silence3()','primary'))}
function volume3(j,v){ctx??=new AudioContext();ctx.resume();if(!tracks[j]){let source=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain(),buf=ctx.createBuffer(1,ctx.sampleRate*4,ctx.sampleRate),data=buf.getChannelData(0)
for(let i=0;i<data.length;i++)data[i]=(Math.random()*2-1)*(j===1&&Math.random()<.0006?6:1)
filter.type=['bandpass','lowpass','highpass'][j];filter.frequency.value=[1400,240,4800][j];source.buffer=buf;source.loop=true;gain.gain.value=0;source.connect(filter).connect(gain).connect(ctx.destination);source.start();tracks[j]={source,gain}}
tracks[j].value=v;tracks[j].gain.gain.setTargetAtTime(v*[.002,.007,.0008][j],ctx.currentTime,.05);if(!v){tracks[j].source.stop(ctx.currentTime+.25);tracks[j]=null}}
function stopMusic(){if(music3){music3.pause();URL.revokeObjectURL(music3.src);music3=null}}
function musicFile(el){if(!el.files.length)return;stopMusic();music3=new Audio(URL.createObjectURL(el.files[0]));music3.loop=true;music3.play().catch(()=>alert('Не удалось воспроизвести файл'))}
function silence3(){stopMusic();tracks.forEach(x=>x?.source.stop());tracks=[];modal.close()}
function splash(){if(!document.head)return;
document.head.insertAdjacentHTML('beforeend','<style>summary{cursor:pointer;padding:14px 0;color:var(--a)}dialog{overflow:auto}dialog button{overflow-wrap:anywhere}.check3{display:flex;align-items:center;gap:12px}.check3 input{width:24px;min-height:24px;accent-color:var(--a)}.bars i{display:block;height:5px;border-radius:4px;background:var(--a);margin:4px 0}.bars i+i{background:#cb8a42;margin-bottom:10px}.intro3{position:fixed;inset:0;display:grid;place-content:center;background:var(--paper);pointer-events:none;animation:fade3 1.25s forwards}.intro3 img{width:146px;border-radius:34px}.intro3 span{text-align:center;font: bold 34px Georgia;margin-top:12px}.intro3 em{font-size:30px;text-align:center;animation:rise3 1.2s forwards}@keyframes fade3{70%{opacity:1}to{opacity:0}}@keyframes rise3{to{transform:translateY(-28px);opacity:0}}</style>')
if(+state.intro!==0&&!matchMedia('(prefers-reduced-motion: reduce)').matches&&!state.end){document.body.insertAdjacentHTML('beforeend','<div class="intro3"><em>' +([11,0,1].includes(new Date().getMonth())?'❄  ♨  ❄':'♨')+'</em><img src="icon.png"><span>Баня</span></div>');setTimeout(()=>$('.intro3')?.remove(),1300)}
document.addEventListener('click',e=>{if(+state.clicks&&e.target.closest('button')){ctx??=new AudioContext();let o=ctx.createOscillator(),g=ctx.createGain();o.frequency.value=500;g.gain.value=.035;o.connect(g).connect(ctx.destination);o.start();o.stop(ctx.currentTime+.03)}})}

init3();render();splash();if(state.end)keepAwake();dark.addEventListener('change',render);setInterval(tick,500);document.addEventListener('visibilitychange',tick)
if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{})
