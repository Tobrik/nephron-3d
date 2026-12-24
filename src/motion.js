import {gsap} from 'gsap'
import {ScrollTrigger} from 'gsap/ScrollTrigger'
import {ScrollToPlugin} from 'gsap/ScrollToPlugin'
import {pages} from './data'
import {stage3D} from './stage'
gsap.registerPlugin(ScrollTrigger,ScrollToPlugin)
ScrollTrigger.config({ignoreMobileResize:true})
const $=q=>document.querySelector(q),$$=q=>[...document.querySelectorAll(q)],reduce=matchMedia('(prefers-reduced-motion: reduce)').matches,mobile=matchMedia('(max-width:740px),(max-aspect-ratio: 10/11)')
let ix=0,paused=reduce,dialog='',presenter=null,start=0,elapsed=0,ticker=null,active=0,anchors=[],jumping=false
const col=['#ff927a','#ff987d','#ffc579','#ff8b79','#83e0ff','#84e5ff','#ffcc81','#78e1f4','#f9d498','#ffca75','#ff9b87','#8adef5','#ff957c','#8ae3ff']
const idlist=[0,1,2,3,4,5,6,7,8,9,10,11,12,13]
const pad=n=>String(n).padStart(2,'0')
const word=s=>s.split(' ').map(w=>'<span class="mask"><span class="word">'+w+'</span></span>').join(' ')
const selector=(key,labels)=>'<div class="switch" data-key="'+key+'"><i class="slider"></i>'+labels.map((l,i)=>'<button aria-pressed="'+(i===0&&key!=='quiz')+'">'+l+'</button>').join('')+'</div>'
const metrics={1:[180,' л'],5:[99.2,'%'],13:[178.5,' л']}
const heads=['','180 л','Нефрон','Фильтрация','Обмен в канальцах','','Сигнал из мозга','Действие АДГ','Дефицит и избыток АДГ','Кому не хватало воды?','Повреждение нефронов','Диализ','Пересадка почки','']
pages[0].cue='Спроси класс, сколько воды почки фильтруют за сутки. Прокрути страницу, чтобы заглянуть внутрь почки.'
pages[1].body=['Столько первичной мочи за сутки образуют обе почки при скорости фильтрации 125 мл в минуту.','<b>Почему с мочой выходит всего около 1,5 л?</b>']
pages[9].body=['Каждую пробу собрали за минуту. Сравните объём и концентрацию мочи и выберите пробу.']
pages[13].body=['Столько воды почки возвращают в кровь за сутки в нашем примере. Это результат <b>реабсорбции</b>.','При нехватке воды АДГ усиливает её возврат в кровь. Почки выводят меньше мочи, и она становится более концентрированной.']
for(let i of idlist.slice(1)){
 const d=pages[i],m=metrics[i],h=m?'<span class="count">'+String(m[0]).replace('.',',')+'</span><span class="unit">'+m[1].replace(' ','&nbsp;')+'</span>':word(heads[i])
 let extras=i===1?selector('cut',['В разрезе','Снаружи']):i===7?selector('adh',['Воды мало','Воды много'])+'<div id="water" class="response" aria-live="polite"></div>':i===9?selector('quiz',['Проба 1','Проба 2','Проба 3'])+'<div id="answer" class="response" aria-live="polite"></div>':i===13?'<div class="endLinks"><button data-to="0">К началу</button><button id="refs">Источники</button></div>':''
 $('main').insertAdjacentHTML('beforeend','<section class="story '+(m?'metric':'')+'" id="t'+i+'" style="--ink:'+col[i]+'"><div class="mobileSpace"></div><div class="copy"><h2>'+h+'</h2>'+d.body.map(s=>'<p>'+s+'</p>').join('')+extras+'</div></section>')
}
const sections=$$('main>section')
let view={focus:0,reveal:0,cut:0,wet:false,selected:0,stop:false,paused,reduce,mobile:mobile.matches,anchors:[],idlist,choose:n=>choose(n)}
const scene=stage3D(view)
function slideSwitch(key,n,immediate=false){
 let el=$('[data-key="'+key+'"]'),b=el.querySelectorAll('button'),slider=el.firstChild
 b.forEach((btn,j)=>btn.setAttribute('aria-pressed',n===j))
 gsap.to(slider,{x:n>=0?b[n].offsetLeft:0,width:n>=0?b[n].offsetWidth:0,duration:reduce||immediate?0:.48,ease:'power4.out',overwrite:true})
}
function announce(el){if(!reduce)gsap.fromTo(el,{opacity:.15,y:10},{opacity:1,y:0,duration:.38,overwrite:true,ease:'power2.out'})}
function toggle(out){slideSwitch('cut',+out);gsap.to(view,{cut:out?1:0,ease:'power2.inOut',duration:reduce?0:1.15,overwrite:'auto'})}
function setWater(wet,initial=false){
 slideSwitch('adh',+wet,initial);view.wet=wet
 $('#water').textContent=wet?'АДГ меньше. В кровь возвращается меньше воды. Объём мочи растёт, а её концентрация снижается.':'АДГ больше. В кровь возвращается больше воды. Мочи становится меньше, а её концентрация растёт.'
 if(!initial)announce($('#water'))
}
function choose(n){
 view.selected=n;slideSwitch('quiz',n-1)
 $('#answer').innerHTML=['','У первой пробы средние показатели. При нехватке воды почки выводят меньше мочи с более высокой концентрацией.','Во второй пробе больше всего воды и самая низкая концентрация. Вероятно, воды было в избытке.','<b>Верно, проба 3.</b> Всего 1 мл при 600 мОсм/л. Во всех пробах по 0,6 мОсм растворённых частиц. Различается количество воды.'][n]
 announce($('#answer'))
 $$('#tags button').forEach((b,j)=>b.setAttribute('aria-pressed',j===n-1))
}
$$('.switch').forEach(s=>s.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>({cut:()=>toggle(!!i),adh:()=>setWater(!!i),quiz:()=>choose(i+1)})[s.dataset.key]()))
setWater(false,true)
const timeline=gsap.timeline({defaults:{ease:'power3.out'}})
if(!reduce){
 timeline.from('h1 span',{yPercent:59,opacity:0,rotationX:-70,stagger:.067,duration:1.12,transformPerspective:740},0)
 .to(view,{reveal:1,duration:1.86,ease:'expo.out'},.05)
 .from('.question,.explore',{opacity:0,y:24,duration:.91,stagger:.15},.57)
 .from('header',{opacity:0,y:-17,duration:.78},.17)
}else{view.reveal=1}
const limit=gsap.utils.clamp(0,1),ease=gsap.parseEase('power2.inOut')
const title=$('h1'),foot=$('.heroBottom'),letters=$$('h1 span')
const opening=gsap.timeline({paused:true})
opening.to(letters,{xPercent:i=>(i-2)*59,yPercent:i=>Math.abs(i-2)*-18,scale:1.74,duration:.6,ease:'power1.in'},0)
 .to(title,{opacity:0,duration:.29,ease:'power1.inOut'},.15)
 .to(foot,{opacity:0,y:34,duration:.26,ease:'power1.in'},0)
const layers=sections.map((s,i)=>{
 if(!i)return null
 const body=s.querySelector('.copy'),head=body.querySelector('h2')
 const tl=gsap.timeline({paused:true,defaults:{ease:'power2.out'}})
 tl.fromTo(body,{opacity:0,yPercent:9},{opacity:1,yPercent:0,duration:.92,ease:'power1.inOut',immediateRender:false},0)
 .fromTo(head,{xPercent:11,letterSpacing:'-.028em'},{xPercent:0,letterSpacing:metrics[i]?'-.075em':'-.055em',duration:1,immediateRender:false},0)
 .fromTo(body.querySelectorAll('p,.switch,.response,.endLinks'),{y:22},{y:0,duration:.62,stagger:{amount:.16},immediateRender:false},.17)
 .to(body,{yPercent:-9,opacity:0,duration:1,ease:'power1.inOut'},1)
 return {tl,body,count:body.querySelector('.count')}
})
let lastShown=-1
function direct(f){
 const n=Math.round(f)
 if(n!==lastShown){
 sections.forEach((s,i)=>{
  let show=i===n
  s.style.visibility=show?'visible':'hidden'
  s.inert=!show
  if(!show&&i)layers[i].body.style.visibility="hidden"
 })
 lastShown=n
 }
 if(!n){opening.time(reduce?0:f);return}
 const item=layers[n],d=f-n
 let local=reduce?1:d<=0?limit((d+.392)/.335):1+limit((d-.063)/.303)
 item.tl.time(Math.max(.00001,local))
 item.body.style.visibility=local>.015&&local<1.999?'visible':'hidden'
 if(item.count){
  const amount=metrics[n][0]
  item.count.textContent=amount.toFixed(n===1?0:1).replace('.',',')
 }
}
const bounds=()=>{
 view.mobile=mobile.matches
 const H=innerHeight
 let gap=Math.round(Math.max(640,H)*(view.mobile?1.08:1.18))
 const restore=anchors.length&&anchors[1]!==gap
 $('main').style.height=(H+13*gap)+'px'
 anchors=sections.map((_,i)=>gap*i)
 view.anchors=anchors
 if(restore){gsap.killTweensOf(window,'scrollTo');gsap.killTweensOf(scrollState);jumping=false;window.scrollTo(0,view.focus*gap);scrollState.y=scrollY}
 for(let el of $$('.copy')){
 el.style.setProperty('--fit',1)
 let h=el.offsetHeight,scale=Math.min(1,(view.mobile?H*.513:H*.77)/h)
 el.style.setProperty('--fit',scale)
 }
 scene.resize()
 slideSwitch('adh',+view.wet,true);slideSwitch('quiz',view.selected-1,true);slideSwitch('cut',Math.round(view.cut),true)
}
let scrollState={y:scrollY}
let navigation=$$('nav button')
function track(){
 let h=scrollState.y,index=0
 while(index<anchors.length-2&&anchors[index+1]<=h)index++
 let f=index+gsap.utils.clamp(0,1,(h-anchors[index])/(anchors[index+1]-anchors[index]||1))
 view.focus=f;direct(f);let n=Math.round(f)
 if(n!==active){
 active=n;let id=idlist[n];ix=id
 const focus=ix>=10?10:ix>=9?9:ix>=6?6:ix>=3?3:ix>=1?1:0
 navigation.forEach(el=>el.classList.toggle('active',+el.dataset.to===focus))
 syncNotes()
 }
}
bounds()
const scroll=ScrollTrigger.create({start:0,end:'max',onRefresh:()=>{bounds();scrollState.y=scrollY;track()},onUpdate:s=>{
 let y=scrollY
 gsap.set('#progress',{scaleX:s.progress})
 if(reduce||jumping){gsap.killTweensOf(scrollState);scrollState.y=y;track()}
 else gsap.to(scrollState,{y,duration:.55,overwrite:true,onUpdate:track,ease:'power2.out'})
}})
track()
gsap.ticker.add(()=>{if(!document.hidden&&!view.stop)scene.update()})
function go(i){
 if(dialog)modal('')
 let j=idlist.indexOf(i);if(j<0)return
 gsap.killTweensOf(scrollState)
 jumping=true
 function done(){jumping=false;scrollState.y=scrollY;track()}
 gsap.to(window,{scrollTo:{y:anchors[j],autoKill:true,onAutoKill:done},duration:reduce?0:Math.min(4.5,1.35+Math.abs(j-active)*.31),ease:'power1.inOut',overwrite:'auto',onComplete:done})
}
function step(dir){let j=gsap.utils.clamp(0,idlist.length-1,active+dir);go(idlist[j])}
$$('[data-to]').forEach(el=>el.onclick=()=>go(+el.dataset.to))
$('#home').onclick=()=>go(0)
function full(){if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen?.().catch(()=>{})}
$('#full').onclick=full
$('#menu').onclick=()=>modal('menu')
$('#refs').onclick=()=>modal('sources')
$('#close').onclick=()=>modal('')
$('#dialog').onclick=e=>{if(e.target===$('#dialog'))modal('')}
let lastFocus
function modal(mode){
 if(!dialog)lastFocus=document.activeElement
 dialog=mode===dialog?'':mode
 $('#dialog').hidden=!dialog;view.stop=!!dialog;document.body.classList.toggle('lock',!!dialog)
 if(!dialog){lastFocus?.focus({preventScroll:true});return}
 let panel=$('#panel'),d=pages[ix],link=s=>'<li>'+s.replace(/(https:\/\/\S+)/,'<a target="_blank" rel="noopener noreferrer" href="$1">$1</a>')+'</li>'
 if(dialog==='menu'){
 panel.innerHTML='<h2>Содержание</h2><div class="links">'+pages.map((d,i)=>'<button class="'+(ix===i?'active':'')+'">'+d.title+'</button>').join('')+'</div><div class="bottomLinks"><button id="notes">Заметки</button><button id="speaker">Окно докладчика</button><button id="sources">Источники</button><button id="pause">'+(view.paused?'Включить движение':'Пауза')+'</button></div><small>Листайте страницу или нажимайте стрелки. F открывает полный экран, N показывает заметки, S открывает окно докладчика. Поверните модель мышью. Двойной щелчок вернёт её в исходное положение.</small>'
 $$('.links button').forEach((el,i)=>el.onclick=()=>go(i))
 $('#notes').onclick=()=>modal('notes');$('#speaker').onclick=present;$('#sources').onclick=()=>modal('sources');$('#pause').onclick=()=>{view.paused=!view.paused;modal('')}
 }else if(dialog==='notes'){
 panel.innerHTML='<h2>'+d.title+'</h2><p class="cue">'+d.cue+'</p><p>'+d.talk+'</p><h3>Источники</h3><ul>'+d.sources.map(link).join('')+'</ul><small>Модели схематичны. Масштаб и скорость движения частиц условны.</small>'
 }else{
 panel.innerHTML='<h2>Источники</h2><p>Учебник биологии, §§ 50–60. Для задачи использованы данные со страницы 210.</p><ul>'+[...new Set(pages.flatMap(p=>p.sources).filter(s=>s.includes('https://')))].map(link).join('')+'</ul><small>Модели схематичны. Для каждого фрагмента есть отдельные ссылки в заметках.</small>'
 }
 $('#dialog').scrollTop=0;$('#close').focus({preventScroll:true});announce(panel)
}
document.addEventListener('keydown',e=>{
 if(e.altKey||e.metaKey||e.ctrlKey)return
 const k=e.key,c=e.code
 if(k==='Escape'){if(dialog)modal('');else scene.reset();return}
 if(c==='KeyM')return modal('menu')
 if(c==='KeyN')return modal('notes')
 if(c==='KeyF')return full()
 if(c==='KeyS')return present()
 if(dialog)return
 if(c==='KeyP'){view.paused=!view.paused;return}
 if(ix===1&&c==='KeyC')return toggle(view.cut<.5)
 if(ix===7&&['1','2'].includes(k))return setWater(k==='2')
 if(ix===9&&['1','2','3'].includes(k))return choose(+k)
 if(ix===9&&c==='KeyR')return choose(3)
 if(k===' '&&e.target.tagName==='BUTTON'&&e.target.matches(':focus-visible'))return
 if(['ArrowDown','ArrowRight','PageDown',' '].includes(k)){e.preventDefault();if(!e.repeat)step(1)}
 if(['ArrowUp','ArrowLeft','PageUp'].includes(k)){e.preventDefault();if(!e.repeat)step(-1)}
})
document.fonts.ready.then(()=>{ScrollTrigger.refresh();bounds();track()})
function syncNotes(){
 if(!presenter||presenter.closed)return
 let d=pages[ix],el=id=>presenter.document.getElementById(id)
 el('num').textContent=pad(ix+1)+' / '+pages.length
 el('name').textContent=d.title;el('talk').textContent=d.talk
 el('cue').textContent=d.cue;el('after').textContent=ix===13?'Конец выступления':'Далее   '+pages[ix+1].title
 el('step').textContent=ix===13?'Сначала':'Далее'
 el('actions').innerHTML=''
 let btn=(str,fn)=>{let b=presenter.document.createElement('button');b.textContent=str;b.onclick=fn;el('actions').appendChild(b)}
 if(ix===1){btn('В разрезе',()=>toggle(false));btn('Снаружи',()=>toggle(true))}
 if(ix===7){btn('Воды мало',()=>setWater(false));btn('Воды много',()=>setWater(true))}
 if(ix===9){[1,2,3].forEach(n=>btn('Проба '+n,()=>choose(n)))}
 presenter.scrollTo(0,0)
}
function present(){
 if(dialog)modal('');if(presenter&&!presenter.closed){presenter.focus();return}
 presenter=window.open('','_blank','popup=yes,width=850,height=805')
 if(!presenter){modal('notes');return}
 const doc=presenter.document
 doc.documentElement.lang='ru';doc.title='Заметки докладчика'
 doc.body.innerHTML=`<style>
 *{box-sizing:border-box}body{background:#0a101b;color:#f3f6fd;font:21px/1.45 system-ui;margin:0;padding:32px 42px 125px}
 .row,footer{display:flex;align-items:center;gap:12px;flex-wrap:wrap}
 #num,#clock{font-variant-numeric:tabular-nums}#clock{margin-left:auto}
 h1{font-size:37px;letter-spacing:-.045em;line-height:1.08;margin:30px 0 18px}
 #talk{font-size:clamp(23px,3.12vw,32px);line-height:1.45;margin:18px 0}#cue{color:#88defe;margin:15px 0}
 #after{color:#acb7c9;border-top:1px solid #fff3;padding-top:17px}
 button{font:inherit;color:#fff;background:#ffffff14;border:1px solid #ffffff27;border-radius:35px;padding:9px 20px;font-size:17px;cursor:pointer}
 button:hover{background:#fff3}#step{background:#eef3fa;color:#070914}
 footer{background:#0c1424;position:fixed;inset:auto 0 0;padding:16px 36px;justify-content:flex-end}#actions{margin-right:auto}
 </style><div class="row"><span id="num"></span><b id="clock">00:00</b><button id="start">Старт</button><button id="restart">Сбросить</button></div><h1 id="name"></h1><p id="cue"></p><p id="talk"></p><p id="after"></p><footer><div id="actions" class="row"></div><button id="back">Назад</button><button id="step">Далее</button></footer>`
 const el=id=>doc.getElementById(id)
 start=0;elapsed=0
 function clock(){
 if(!presenter||presenter.closed){clearInterval(ticker);return}
 let sec=Math.floor((elapsed+(start?Date.now()-start:0))/1000)
 el('clock').textContent=pad(Math.floor(sec/60))+':'+pad(sec%60)}
 el('start').onclick=()=>{if(!start){start=Date.now();el('start').textContent='Пауза'}else{elapsed+=Date.now()-start;start=0;el('start').textContent='Старт'}clock()}
 el('restart').onclick=()=>{start=elapsed=0;el('start').textContent='Старт';clock()}
 el('step').onclick=()=>step(1);el('back').onclick=()=>step(-1)
 doc.addEventListener('keydown',e=>{if(['ArrowRight','ArrowDown',' ','PageDown'].includes(e.key)){e.preventDefault();step(1)}else if(['ArrowLeft','ArrowUp','PageUp'].includes(e.key)){e.preventDefault();step(-1)}else if(e.key==='Escape')presenter.close()})
 clearInterval(ticker);ticker=setInterval(clock,250);syncNotes()
}
window.addEventListener('pagehide',()=>{if(presenter&&!presenter.closed)presenter.close()})
