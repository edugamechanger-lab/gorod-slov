/* Город Слов — игра (v2) */
(function(){
'use strict';
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const KEY='cityOfWords_v2';const PAD=n=>String(n).padStart(2,'0');let TOTAL=0;const DAYS={};let MARK=[];
function loadExam(ex){const pf=ex==='ege'?'EGE_':'DAY_';let n=0;while(window[pf+PAD(n+1)])n++;TOTAL=n;Object.keys(DAYS).forEach(k=>delete DAYS[k]);for(let i=1;i<=n;i++)DAYS[i]=window[pf+PAD(i)];MARK=(ex==='ege'?window.MARKERS_EGE:window.MARKERS)||[]}
const sceneUrl=d=>'assets/scene_'+(S.exam==='ege'?'ege':'day')+PAD(d)+'.jpg';
const CFG=window.CONFIG||{};
const PREVIEW=!!CFG.preview||/preview/.test(location.search+location.hash);
const mem={};
const store={get(k){try{return localStorage.getItem(k)}catch(e){return mem[k]||null}},set(k,v){try{localStorage.setItem(k,v)}catch(e){mem[k]=v}}};

function moscowISO(){const n=new Date();const u=n.getTime()+n.getTimezoneOffset()*60000;return new Date(u+3*3600000).toISOString().slice(0,10)}
function diffDays(a,b){return Math.floor((new Date(b)-new Date(a))/864e5)}
const S={exam:'oge',first:null,sound:true,seen:false,prog:{oge:{done:{},part:{}},ege:{done:{},part:{}}}};
(function load(){try{const r=JSON.parse(store.get(KEY)||'null');if(r)Object.assign(S,r)}catch(e){}if(!S.first){S.first=moscowISO();save()}})();
function save(){store.set(KEY,JSON.stringify(S))}
loadExam(S.exam);
const P=()=>S.prog[S.exam];
function unlocked(d){if(d>TOTAL)return false;return PREVIEW||diffDays(S.first,moscowISO())>=d-1}
const doneCount=()=>Object.keys(P().done).length;

/* звук */
let AC=null;
function tone(seq){if(!S.sound)return;try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();let t=AC.currentTime;seq.forEach(([f,d])=>{const o=AC.createOscillator(),g=AC.createGain();o.type='sine';o.frequency.value=f;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.12,t+.02);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(AC.destination);o.start(t);o.stop(t+d);t+=d*.8})}catch(e){}}
const SND={ok:()=>tone([[660,.12],[880,.2]]),no:()=>tone([[300,.18]]),win:()=>tone([[523,.12],[659,.12],[784,.12],[1047,.35]]),tap:()=>tone([[500,.05]])};

/* экраны */
function show(id){['home','day','coll'].forEach(x=>$('#'+x).hidden=x!==id);window.scrollTo(0,0);}
const esc=s=>String(s).replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
const LOCK='<svg viewBox="0 0 24 24"><rect x="5" y="10" width="14" height="10" rx="2" fill="currentColor"/><path d="M8 10V7a4 4 0 0 1 8 0v3" fill="none" stroke="currentColor" stroke-width="2"/></svg>';
const CHECK='<svg viewBox="0 0 24 24"><path d="M5 13l4 4 10-11" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';

/* ГЛАВНАЯ */
function renderHome(){
  const d=new Date(moscowISO()+'T12:00:00');
  $('#date-chip').textContent=d.toLocaleDateString('ru-RU',{day:'numeric',month:'long'});
  $$('.exam-btn').forEach(b=>b.classList.toggle('is-on',b.dataset.exam===S.exam));
  $('#exam-tag').textContent=S.exam==='oge'?'ОГЭ':'ЕГЭ';
  /* маркеры */
  const mk=$('#markers');mk.innerHTML='';
  MARK.forEach(m=>{const b=document.createElement('button');b.type='button';b.className='marker';b.style.left=m.x+'%';b.style.top=m.y+'%';
    const un=unlocked(m.day),dn=!!P().done[m.day];
    if(dn){b.classList.add('done');b.innerHTML=CHECK}else if(un){b.classList.add('new');b.textContent=m.day}else{b.classList.add('locked');b.innerHTML=LOCK}
    b.setAttribute('aria-label','День '+m.day+': '+m.name);
    b.addEventListener('mouseenter',()=>tip(m.name+(dn?' — пройдено':un?'':' — пока закрыто')));b.addEventListener('mouseleave',()=>tip(''));
    b.addEventListener('click',()=>{if(mapMoved)return;clickDay(m.day)});mk.appendChild(b)});
  /* календарь */
  const cg=$('#cal-grid');cg.innerHTML='';
  const N=S.exam==='ege'?Math.max(TOTAL,8):(CFG.totalDays||24);
  for(let i=1;i<=N;i++){const b=document.createElement('button');b.type='button';b.className='cal';b.textContent=i;
    if(i<=TOTAL&&P().done[i]){b.classList.add('done');b.insertAdjacentHTML('beforeend','<i>★</i>')}
    else if(i<=TOTAL&&unlocked(i))b.classList.add('open');
    else{b.classList.add('lock');b.insertAdjacentHTML('beforeend',LOCK)}
    b.addEventListener('click',()=>clickDay(i));cg.appendChild(b)}
  $('#cal-note').textContent=S.exam==='ege'?(PREVIEW?TOTAL+' испытаний для ЕГЭ · версия для проверки: все дни открыты':TOTAL+' испытаний для ЕГЭ · новое здание открывается каждый день · продолжение скоро'):(PREVIEW?TOTAL+' испытаний готовы · остальные дни — продолжение скоро · версия для проверки: все дни открыты':TOTAL+' испытаний · новое здание открывается каждый день · дальше — продолжение скоро');
  /* прогресс */
  const n=doneCount();
  /* ёлка */
  const N24=24;
  $('#prog-num').textContent=n+' / '+N24;$('#prog-bar').style.width=(n/N24*100)+'%';
  buildTree();
  $('#tree').classList.toggle('lit',n>=TOTAL);
  $('#tree-cap').textContent=n>=TOTAL?TOTAL+' игрушек на месте, куранты дрогнули! Остальные '+(24-TOTAL)+' появятся в продолжении.':n?('Повешено игрушек: '+n+' из 24. Серые силуэты ждут своего дня.'):'Каждое здание хранит свою игрушку. Пройди день, и она повиснет на ёлке на своём месте.';
  $('#helper-say').textContent=helperHome();
}
const ROWS=[[290,2,104],[380,3,170],[470,3,148],[560,4,221],[660,4,200],[760,4,290],[900,4,323]];
const POS=[];ROWS.forEach(([y,c,hw])=>{for(let k=0;k<c;k++){const dx=c===1?0:(-1+2*k/(c-1))*hw*.72;POS.push([(500+dx)/10,y/11.4])}});
const PERM=[11,3,16,6,14,8,20,1,18,9,22,5,12,17,2,19,10,23,4,13,0,21,7,15];
const SLOT_DAYS=(()=>{const a=new Array(24).fill(0);PERM.forEach((s,i)=>a[s]=i+1);return a})();
let lastDone=null;
function buildTree(){const box=$('#tree-slots');box.innerHTML='';
  SLOT_DAYS.forEach((d,i)=>{const [x,y]=POS[i];const e=document.createElement('div');e.className='tslot';e.style.left=x+'%';e.style.top=y+'%';
    const rd=d<=TOTAL?DAYS[d].reward:null,got=rd&&!!P().done[d];
    e.title=got?rd.name:(rd?'День '+d+': здесь повисит «'+rd.name+'»':'День '+d+': продолжение скоро');
    e.innerHTML='<img src="'+(rd?rd.image:DAYS[1].reward.image)+'" alt=""'+(got?'':' class="ghost"')+'>'+(got?'':'<b>'+d+'</b>');
    if(got&&d!==lastDone)e.dataset.old='1';box.appendChild(e)});
  $$('.tslot[data-old] img').forEach(i=>i.style.animation='none');lastDone=null}
function helperHome(){
  const next=Array.from({length:TOTAL},(_,i)=>i+1).find(i=>unlocked(i)&&!P().done[i]);
  if(n7()) return 'Ёлка нарядилась, и куранты уже дрогнули! Продолжение скоро — загляни завтра.';
  if(!doneCount()&&next) return 'Пока слова потеряны, Новый год не наступит. Реши задания: «'+DAYS[1].location+'», и первая игрушка повиснет на ёлке!';
  if(next) return 'Открыто здание №'+next+': «'+DAYS[next].location+'». Верни слова и повесь игрушку на ёлку!';
  return 'На сегодня всё. Новое здание откроется завтра — не пропусти!';
}
const n7=()=>doneCount()>=TOTAL;
function tip(t){const e=$('#map-tip');e.textContent=t;e.classList.toggle('on',!!t)}
function clickDay(d){
  if(d>TOTAL||!unlocked(d)){SND.no();const left=d>TOTAL?null:d-1-diffDays(S.first,moscowISO());
    modal('<h2>Пока закрыто</h2><p>'+(d>TOTAL?'Это здание появится в продолжении. Загляни позже!':'Это здание откроется через '+left+' '+plural(left,'день','дня','дней')+'. Решай сегодняшнее и возвращайся завтра!')+'</p><div class="row"><button class="btn btn-gold" data-close>Понятно</button></div>');return}
  SND.tap();openDay(d);
}
const plural=(n,a,b,c)=>{n=Math.abs(n)%100;const m=n%10;return n>10&&n<20?c:m>1&&m<5?b:m===1?a:c};

/* ЗУМ И ПЕРЕТАСКИВАНИЕ КАРТЫ */
let mapMoved=false;const MV={s:1,x:0,y:0};
function applyMap(){const vp=$('#map-viewport');const w=vp.clientWidth,h=vp.clientHeight;MV.s=Math.min(3,Math.max(1,MV.s));
  MV.x=Math.min(0,Math.max(w-w*MV.s,MV.x));MV.y=Math.min(0,Math.max(h-h*MV.s,MV.y));
  $('#map-canvas').style.transform='translate('+MV.x+'px,'+MV.y+'px) scale('+MV.s+')';
  const k=1/Math.sqrt(MV.s);$$('.marker').forEach(m=>m.style.scale=k)}
function zoomAt(f,cx,cy){const s0=MV.s;MV.s=Math.min(3,Math.max(1,MV.s*f));const r=MV.s/s0;MV.x=cx-(cx-MV.x)*r;MV.y=cy-(cy-MV.y)*r;applyMap()}
function initMap(){const vp=$('#map-viewport');const ptr=new Map();let last=null,pd=0,start=null;
  vp.addEventListener('pointerdown',e=>{ptr.set(e.pointerId,e);start={x:e.clientX,y:e.clientY};mapMoved=false;last={x:e.clientX,y:e.clientY};if(ptr.size===2){const [a,b]=[...ptr.values()];pd=Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)}});
  window.addEventListener('pointermove',e=>{if(!ptr.has(e.pointerId))return;ptr.set(e.pointerId,e);
    if(ptr.size===2){const [a,b]=[...ptr.values()];const d=Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY);const r=vp.getBoundingClientRect();if(pd)zoomAt(d/pd,(a.clientX+b.clientX)/2-r.left,(a.clientY+b.clientY)/2-r.top);pd=d;mapMoved=true;return}
    if(MV.s>1){const dx=e.clientX-last.x,dy=e.clientY-last.y;if(Math.abs(e.clientX-start.x)+Math.abs(e.clientY-start.y)>6){mapMoved=true;vp.classList.add('drag')}if(mapMoved){MV.x+=dx;MV.y+=dy;applyMap()}}
    last={x:e.clientX,y:e.clientY}});
  const up=e=>{ptr.delete(e.pointerId);pd=0;vp.classList.remove('drag');setTimeout(()=>{mapMoved=false},50)};
  window.addEventListener('pointerup',up);window.addEventListener('pointercancel',up);
  vp.addEventListener('wheel',e=>{if(!(e.ctrlKey||e.metaKey))return;e.preventDefault();const r=vp.getBoundingClientRect();zoomAt(e.deltaY<0?1.2:1/1.2,e.clientX-r.left,e.clientY-r.top)},{passive:false});
  $('#zoom-in').onclick=()=>zoomAt(1.4,vp.clientWidth/2,vp.clientHeight/2);$('#zoom-out').onclick=()=>zoomAt(1/1.4,vp.clientWidth/2,vp.clientHeight/2);
  window.addEventListener('resize',applyMap);applyMap()}

/* МОДАЛКИ */
function modal(html,onclose){const m=$('#modal');$('#modal-box').innerHTML=html;m.hidden=false;
  const close=()=>{m.hidden=true;onclose&&onclose()};
  $$('[data-close]',m).forEach(b=>b.onclick=close);m.onclick=e=>{if(e.target===m)close()};return close}
function saveModal(){
  const code=btoa(unescape(encodeURIComponent(JSON.stringify({first:S.first,prog:S.prog}))));
  modal('<h2>Сохранить прогресс</h2><p>Скопируй код и вставь его на другом устройстве, чтобы продолжить с того же места.</p><textarea id="code" readonly>'+code+'</textarea><div class="row"><button class="btn btn-gold" id="copy">Скопировать код</button></div><p style="margin-top:18px">Есть код? Вставь его сюда:</p><textarea id="incode" placeholder="Вставь код прогресса"></textarea><div class="row"><button class="btn" id="load">Загрузить прогресс</button><button class="btn btn-ghost" data-close>Закрыть</button></div><p id="smsg" style="min-height:22px"></p>');
  $('#copy').onclick=()=>{const t=$('#code');t.select();let ok=false;try{ok=navigator.clipboard?(navigator.clipboard.writeText(code),true):document.execCommand('copy')}catch(e){try{ok=document.execCommand('copy')}catch(_){}}$('#smsg').textContent=ok?'Код скопирован.':'Выдели код вручную и скопируй.'};
  $('#load').onclick=()=>{try{const o=JSON.parse(decodeURIComponent(escape(atob($('#incode').value.trim()))));if(!o.prog)throw 0;S.first=o.first||S.first;S.prog=o.prog;save();$('#smsg').textContent='Готово, прогресс загружен.';renderHome()}catch(e){$('#smsg').textContent='Код не распознан. Проверь, что скопирован целиком.'}};
}
function introModal(){
  modal('<img class="modal-fox" src="assets/zapyatushka.png" alt=""><h2>Привет, я Запятушка!</h2><p>Беда: <b>Новый год не наступил</b>. Хранитель слов потерял слова, они разлетелись по городу, и куранты на вокзале замолчали.</p><p>Исправить это могут только ученики. В каждом здании тебя ждут задания в формате '+(S.exam==='ege'?'ЕГЭ':'ОГЭ')+'. За каждый пройденный день ты получишь ёлочную игрушку и повесишь её на ёлку Города Слов. Нарядим ёлку, и куранты снова пробьют!</p><div class="row"><button class="btn btn-gold" data-close>Спасём Новый год!</button></div>',()=>{S.seen=true;save()});
}

/* ДЕНЬ */
const PH={start:['Читай внимательно, не спеши.','Я рядом, если что — нажми «Подсказка».','Новый год ждёт нас!'],ok:['Отлично!','Верно! Так держать!','Ещё одно слово вернулось!'],no:['Почти. Попробуй ещё раз.','Подумай ещё чуть-чуть.','Не сдавайся, ты близко!']};
let cur=null;
function say(k){const b=$('#day-bubble');b.textContent=PH[k][Math.floor(Math.random()*PH[k].length)];b.classList.add('on');clearTimeout(say.t);say.t=setTimeout(()=>b.classList.remove('on'),4000)}
function openDay(d){
  const D=DAYS[d];const part=P().part[d]||{i:0,res:[]};
  cur={d,D,i:part.i||0,res:part.res||[],tries:0,hint:false,solved:false};
  {const bg=$('#day-bg'),u=sceneUrl(d),im=new Image();bg.style.backgroundImage="linear-gradient(180deg,#1b2a52,#0b1226)";im.onload=()=>{bg.style.backgroundImage="url('"+u+"')"};im.src=u}
  show('day');renderTask();setTimeout(()=>say('start'),500);
}
function keep(){P().part[cur.d]={i:cur.i,res:cur.res};save()}
const TYPE={set:'Выбор цифр',match:'Соответствие',word:'Слово',text:'Развёрнутый ответ'};
function renderTask(){
  const {D,i}=cur;const t=D.tasks[i];const c=$('#day-card');cur.tries=0;cur.hint=false;cur.solved=false;
  const dots=D.tasks.map((_,k)=>'<i class="'+(k<i?(cur.res[k]==='skip'?'skip':'ok'):k===i?'cur':'')+'"></i>').join('');
  let h='<div class="dc-top"><div><div class="dc-loc">'+esc(D.location)+' · день '+cur.d+'</div><h2 class="dc-title">'+esc(D.title)+'</h2></div></div>';
  if(i===0)h+='<p class="dc-intro">'+esc(D.helperLine)+'</p>';
  h+='<div class="dots">'+dots+'</div><div class="task-head"><span class="tnum">Задание '+t.num+'</span><span class="ttype">'+(t.typeLabel||TYPE[t.format])+'</span></div>';
  if(t.passage&&D.passage)h+='<div class="passage"><small>Текст дня</small>'+esc(D.passage)+'</div>';
  h+='<div class="ttext">'+t.text.split('\n').filter(x=>x.trim()).map(x=>'<p>'+esc(x)+'</p>').join('')+'</div>';
  if(t.format==='set')h+='<div class="opts">'+t.options.map((o,k)=>'<button type="button" class="opt" data-v="'+(k+1)+'"><b>'+(k+1)+'</b><span>'+esc(o)+'</span></button>').join('')+'</div>';
  else if(t.format==='match'){const L=String(t.answer).length;h+='<input class="inp" id="ans" inputmode="numeric" maxlength="'+L+'" autocomplete="off" placeholder="'+(L===3?'Три цифры подряд, например 123':L+' цифр подряд без пробелов')+'">'}
  else if(t.format==='word')h+='<input class="inp" id="ans" autocomplete="off" autocapitalize="off" placeholder="Впиши ответ">';
  else h+='<textarea class="inp" id="ans" placeholder="Напиши свой ответ здесь"></textarea><div class="wc" id="wc">0 слов · нужно не менее '+(t.minWords||70)+'</div>';
  h+='<div id="fbbox"></div><div class="row" id="acts"><button class="btn btn-gold" id="check" type="button">'+(t.format==='text'?'Готово, проверить себя':'Проверить')+'</button><button class="btn" id="hint" type="button">Подсказка</button></div>';
  h+='<div class="dc-nav"><button class="btn btn-ghost" id="prev" type="button"'+(i?'':' disabled')+'>← Назад</button><button class="btn btn-gold" id="next" type="button" disabled>'+(i===D.tasks.length-1?'Завершить день':'Дальше →')+'</button></div>';
  c.innerHTML=h;c.scrollTop=0;
  $$('.opt',c).forEach(b=>b.onclick=()=>{if(cur.solved)return;b.classList.toggle('sel');SND.tap()});
  const inp=$('#ans');if(inp){inp.oninput=()=>{if(t.format==='text'){const n=words(inp.value);const w=$('#wc');const mw=t.minWords||70;w.textContent=n+' '+plural(n,'слово','слова','слов')+' · нужно не менее '+mw;w.classList.toggle('good',n>=mw)}};inp.onkeydown=e=>{if(e.key==='Enter'&&t.format!=='text')check()}}
  $('#check').onclick=check;$('#hint').onclick=()=>{cur.hint=true;fb('hint','Подсказка',t.hint)};$('#next').onclick=next;$('#prev').onclick=()=>{if(cur.i>0){cur.i--;renderTask()}};
}
const words=s=>(s.trim().match(/\S+/g)||[]).length;
function fb(kind,title,text,extra){$('#fbbox').innerHTML='<div class="fb '+kind+'"><b>'+title+'</b>'+esc(text)+(extra||'')+'</div>'}
function answerVal(t){if(t.format==='set')return $$('.opt.sel').map(b=>b.dataset.v).join('');return $('#ans').value}
function check(){
  const t=cur.D.tasks[cur.i];if(cur.solved)return;
  if(t.format==='text'){const n=words($('#ans').value),mw=t.minWords||70;if(n<mw){fb('no','Пока коротко','Напиши не менее '+mw+' слов. Сейчас: '+n+'.');SND.no();return}
    cur.solved=true;cur.res[cur.i]='ok';SND.ok();say('ok');
    const items=t.explanation.split(/(?:^|[\s;:.]+)\d\)\s/).slice(1).map(x=>x.replace(/[;.\s]+$/,''));
    $('#fbbox').innerHTML='<div class="fb ok"><b>Проверь себя по списку</b>Отметь то, что есть в твоей работе:<div class="check-list">'+items.map(x=>'<label><input type="checkbox"><span>'+esc(x)+'</span></label>').join('')+'</div></div>';
    done();return}
  const a=answerVal(t);const r=Check.check(t,a);
  if(r.correct){cur.solved=true;cur.res[cur.i]=cur.hint?'hint':'ok';SND.ok();say('ok');
    $$('.opt').forEach(b=>{if(t.answer.includes(b.dataset.v))b.classList.add('right')});
    fb('ok','Верно!',t.explanation);done()}
  else{cur.tries++;SND.no();say('no');
    if(!a||!String(a).trim()){fb('no','Сначала дай ответ','Выбери варианты или впиши ответ.');return}
    const extra=cur.tries>=2?'<div class="row"><button class="btn" id="reveal" type="button">Показать ответ и разбор</button></div>':'';
    fb('no','Пока неверно',r.message.replace(/^Пока неверно\.\s*/,'')+(cur.tries<2?' Попробуй ещё раз или нажми «Подсказка».':''),extra);
    const rv=$('#reveal');if(rv)rv.onclick=reveal}
}
function reveal(){const t=cur.D.tasks[cur.i];cur.solved=true;cur.res[cur.i]='skip';
  $$('.opt').forEach(b=>{b.classList.toggle('right',t.answer.includes(b.dataset.v));b.classList.remove('sel')});
  const ans=Array.isArray(t.answer)?t.answer[0]:t.answer;
  fb('hint','Правильный ответ: '+(t.format==='set'||t.format==='match'?ans.split('').join(' '):ans),t.explanation);done()}
function done(){$('#next').disabled=false;$('#check').disabled=true;keep()}
function next(){
  if(cur.i<cur.D.tasks.length-1){cur.i++;keep();renderTask();return}
  finish()}
function finish(){
  const ok=cur.res.filter(r=>r==='ok'||r==='hint').length,tot=cur.D.tasks.length;const pct=ok/tot;
  const clean=cur.res.filter(r=>r==='ok').length/tot;
  const stars=clean>=.85?3:pct>=.6?2:1;
  const first=!P().done[cur.d];const d=cur.d,D=cur.D;
  P().done[d]={stars,ok,tot};delete P().part[d];save();SND.win();
  const lastMsg=d>=TOTAL?(S.exam==='ege'?'<p><b>Ты прошёл все дни ЕГЭ!</b> Игрушки уже на ёлке, а продолжение скоро.</p>':'<p><b>Ёлка нарядилась, и куранты дрогнули!</b> Это только начало: впереди новые здания.</p>'):'<p>Игрушка уже на ёлке Города Слов. Новый год стал на шаг ближе.</p>';
  lastDone=d;
  modal('<div class="stars">'+'★'.repeat(stars)+'<span style="opacity:.25">'+'★'.repeat(3-stars)+'</span></div><h2>День пройден!</h2><p>'+ok+' из '+tot+' заданий выполнено. Получена игрушка:</p><img class="modal-reward" src="'+D.reward.image+'" alt=""><p><b>'+esc(D.reward.name)+'</b><br>'+esc(D.reward.description)+'</p>'+lastMsg+'<div class="row"><button class="btn btn-gold" data-close>Повесить на ёлку</button></div>',()=>{goHome()});
}
function goHome(){show('home');renderHome();applyMap()}

/* КОЛЛЕКЦИЯ */
function renderColl(){const g=$('#coll-grid');g.innerHTML='';for(let i=1;i<=TOTAL;i++){const D=DAYS[i],dn=!!P().done[i];const e=document.createElement('div');e.className='coll-item'+(dn?'':' lock');e.innerHTML='<img src="'+D.reward.image+'" alt=""><h3>'+(dn?esc(D.reward.name):'Закрыто')+'</h3><p>'+(dn?esc(D.reward.description):'Пройди день '+i+', чтобы открыть')+'</p>';g.appendChild(e)}show('coll')}

/* СНЕГ */
function snow(){const c=$('#snow'),x=c.getContext('2d');let w,h,f=[];const rs=()=>{w=c.width=innerWidth;h=c.height=innerHeight};rs();addEventListener('resize',rs);
  if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  for(let i=0;i<70;i++)f.push({x:Math.random()*w,y:Math.random()*h,r:Math.random()*2+.6,v:Math.random()*.6+.25,d:Math.random()*6});
  (function a(){x.clearRect(0,0,w,h);x.fillStyle='rgba(255,255,255,.7)';f.forEach(p=>{p.y+=p.v;p.d+=.01;p.x+=Math.sin(p.d)*.3;if(p.y>h){p.y=-5;p.x=Math.random()*w}x.beginPath();x.arc(p.x,p.y,p.r,0,7);x.fill()});requestAnimationFrame(a)})()}

/* СТАРТ */
function init(){
  snow();initMap();renderHome();
  $$('.exam-btn').forEach(b=>b.onclick=()=>{if(b.dataset.exam===S.exam)return;S.exam=b.dataset.exam;loadExam(S.exam);save();SND.tap();renderHome()});
  $('#btn-save').onclick=saveModal;$('#btn-collection').onclick=renderColl;$('#coll-back').onclick=goHome;$('#day-back').onclick=()=>{if(cur)keep();goHome()};
  const sb=$('#btn-sound');const sd=()=>{sb.style.opacity=S.sound?1:.4};sd();sb.onclick=()=>{S.sound=!S.sound;save();sd();SND.tap()};
  if(!S.seen)setTimeout(introModal,500);
}
init();
})();
