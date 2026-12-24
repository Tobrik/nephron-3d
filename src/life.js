import * as T from 'three'
import {V,PI,TAU,sin,cos,sqrt,rand,rng,group,mesh,pipe,orb,shader,M,batch,bean,spline} from './world'
export const lumen=shader('#ffa952',.58,0,.43),blood=shader('#fe1940',.44,0,.32),fluid=shader('#6cb1dc',.71,0,.22),cyan=shader('#54e5ff',.85),aqua=shader('#19c6d8',.71)
const cells=shader('#e1212c',.18,1), amber=new T.MeshBasicMaterial({color:'#ffcf74'}),sky=new T.MeshBasicMaterial({color:'#8befff'})
const rb=new T.LatheGeometry(Array.from({length:41},(_,i)=>{let a=i*PI/40,h=sin(a);return new T.Vector2(h,cos(a)*(.21+.73*h*h))}),36)
export function redCell(p,x,y,z,r){let o=mesh(p,rb,cells,x,y,z);o.scale.setScalar(r);o.rotation.set(rng(-1.34,1.34),rng(-1.22,1.22),rng(-1.36,1.36));return o}
export function life(){
 let base=group(),functions=[],tags=[]
 function label(s,x,y,z,dx,dy,color){tags.push({s,x,y,z,dx,dy,color})}
 function flow(path,m,count,r,speed,scatter=0,mode='dot',show=()=>true){
 let c=Array.isArray(path)?spline(path):path
 let dots=group(base)
 let items=Array.from({length:count},(_,i)=>{let o=mode==='cell'?redCell(dots,0,0,0,r):orb(dots,m,0,0,0,r)
 let a=TAU*rand(),d=rng(.3,1)*scatter;return {o,offset:V(d*cos(a),d*sin(a),rng(-.8,.8)*scatter),t:(i+rand()*.5)/count}})
 functions.push((t,state)=>{
  dots.visible=show(state);if(!dots.visible)return
  for(let {o,t:phase,offset} of items){
   let f=(t*speed+phase+100)%1;c.getPointAt(f,o.position).add(offset)
   if(mode==='cell'){o.rotation.x=.6*sin(f*6+phase*7)+.8;o.rotation.z=f*4+phase*3}
   let k=Math.min(1,f*13,(1-f)*13)
   o.scale.setScalar(k*r)
  }
 })
 return dots
 }
 return {base,functions,flow,label,tags,tick:(t,s)=>{for(let f of functions)f(t,s)}}
}
function glomerulus(g,detail=true,muted=false){
 let scaffold=group(g)
 const mr=muted?M.gray:M.red
 let entry=[[-1.94,1.39,.04],[-1.36,1.34,.02],[-.7,1.16,0],[-.47,.77,0],[-.14,.36,.04]]
 let exit=[[.23,.36,.02],[.5,.77,.05],[.75,1.17,.07],[1.32,1.24,.1],[1.94,1.29,.17]]
 pipe(scaffold,muted?M.gray:M.artery,entry,[.18,.174,.18,.15,.12],48,22)
 pipe(scaffold,mr,exit,[.115,.11,.116,.12],40,20)
 for(let j=0;j<8;j++){
 let a=j*TAU/8,
 pts=[[-.2,.56,0],[-.28,.31,.023]]
 let right=j%2===1
 for(let i=0;i<=78;i++){
 let u=i/78,h=u*PI*2.7+a,w=(.94-.09*cos(3*h+a)),v=(.49+.26*sin(5*h+a)+.05*cos(3*h))*(.55+.45*sin(PI*u))
 let x=w*sin(h)*.81, y=w*cos(h)*.83
 let z=.49*sin(a+u*8)+.12*sin(u*PI*12)
 let q=1/Math.max(1,sqrt(x*x+y*y+z*z)/.90)
 pts.push([q*(x*(.84+.16*sin(7*h+a))+.10*sin(4*h+a)),q*(y*(.86+.14*cos(7*h+a))+.09*cos(4*h+a))-.028,q*z])
 }
 pts.push([.21,.31,.0],[.28,.55,0])
 pipe(scaffold,muted?M.gray:[M.artery,M.red,M.pink,M.red][j%4],pts,.076,detail?178:118,detail?12:8)
 }
 const bowl=mesh(scaffold,new T.SphereGeometry(1.13,64,44,0,TAU,.501,2.403),muted?M.glass:M.ice)
 const trim=mesh(scaffold,new T.TorusGeometry(.55,.028,12,68),muted?M.gray:M.silver,0,.99,0);trim.rotation.x=PI/2
 const lip=mesh(scaffold,new T.TorusGeometry(.26,.023,12,52),M.silver,0,-1.094,0);lip.rotation.x=PI/2
 if(detail){
 for(let i=0;i<98;i++){
 let a=rng(0,TAU),t=rng(1.49,2.81),r=rng(.99,1.08)
 orb(scaffold,i%3?M.water:M.gold,r*cos(a)*sin(t),r*cos(t),r*sin(a)*sin(t),rng(.011,.035))
 }
 }
 batch(scaffold)
}
export function nephron(){
 const a=life(),{base,flow,label}=a,g=group(base)

 const corpuscle=filtration()
 const wallSegment=exchange()
 base.add(corpuscle.base,wallSegment.base)
 corpuscle.base.position.set(-.96,1.45,0)
 corpuscle.base.scale.setScalar(.43)
 wallSegment.base.scale.setScalar(.207)
 wallSegment.base.position.set(-1.105,.302,.248)
 a.corpuscle=corpuscle;a.segment=wallSegment
 // Continuous tubule through the microscope field and into the loop.
 const proximal=[[-1.395,-.102,.248],[-1.421,-.15,.233],[-1.57,-.189,.13],[-1.79,-.054,.09],[-1.795,.229,0],[-1.71,.41,-.129],[-1.565,.295,-.19],[-1.49,.027,-.15],[-1.426,-.26,-.1],[-1.26,-.41,.051],[-.93,-.458,.09],[-.76,-.264,.025],[-.59,-.432,-.09],[-.87,-.69,0]]
 const micro=group(base)
 for(let pts of [
 [[-.844,.714,.248],[-.69,.783,.178],[-.565,.65,.047],[-.24,.603,.03],[.28,.577,.2],[.891,.542,-.019]],
 [[-.811,-.116,.248],[-.951,-.233,.171],[-1.24,-.15,.039],[-1.45,-.287,.044],[-1.64,-.193,.101],[-2.065,.168,.079]]
 ])pipe(micro,blood,pts,[.09,.082,.046,.019,.016],43,16)
 const loop=[proximal.at(-1),[-.83,-1.27,0],[-.77,-1.91,0],[-.66,-2.11,0],[-.38,-2.24,0],[-.09,-2.17,0],[.046,-1.93,0],[.08,-1.23,0],[.085,.22,0],[.065,1.08,-.1],[.025,1.44,-.33]]
 const distal=[loop.at(-1),[-.25,1.55,-.38],[-.35,1.31,-.25],[-.12,1.03,.06],[.12,1.17,.2],[.36,1.36,.27],[.64,1.26,.21],[.63,.99,.045],[.31,.74,0],[.39,.49,.05],[.78,.49,.11],[.94,.81,.16],[1.14,.97,.1],[1.48,.85,0]]
 let duct=[[1.48,1.96,.0],[1.48,.64,0],[1.47,-1.24,0],[1.47,-2.32,0]]
 for(let [pts,r] of [[proximal,.089],[loop,[.088,.059,.054,.068,.088]],[distal,.101],[duct,.142]]){
 let c=pipe(base,lumen,pts,r,128,18);pipe(base,M.gold,c.curve,(typeof r==='number'?r:.073)*.54,128,12)
 flow(c.curve,M.white,9,.043,.115,.037)
 }
 for(let y of [1.52,.19,-.4])pipe(base,lumen,[[1.95,y+.48,0],[1.84,y+.19,0],[1.48,y,0]],.088)
 let v=group(base)
 let wall=[[-.14,2.01,.08],[.38,2.04,.01],[.81,1.77,.06],[1.04,1.35,-.07],[.83,.91,-.25],[.89,.22,-.16],[.41,-.12,-.09],[.29,-.62,-.04],[.27,-1.71,.03],[.16,-2.16,.06],[-.28,-2.43,.09],[-.84,-2.32,.08],[-1.04,-2.09,.06],[-1.12,-1.31,.07],[-1.24,-.74,.07],[-1.79,-.47,.13],[-2.04,.08,.11],[-2.03,1.0,-.06],[-2.32,1.34,0]]
 let half=wall.slice(0,11);pipe(v,M.red,half,.034,110,12);pipe(v,M.blue,wall.slice(10),.044,118,12)
 for(let j=0;j<6;j++){
 let y=-.73-.189*j
 pipe(v,j<3?M.red:M.blue,[[.31,y,-.01],[.08,y-.16,.12],[-.32,y-.06,.06],[-.7,y-.12,-.12],[-1.1,y-.23,.06]],.012,26,8)
 }
 for(let j=0;j<4;j++){let y=.04+.23*j
 pipe(v,M.red,[[.85,y,-.15],[.51,y-.16,.16],[.19,y-.02,.29],[-.23,y+.12,.22],[-.7,y+.03,-.13],[-1.21,y-.13,-.15],[-1.72,y+.06,-.14],[-2.03,y,.02]],.016,58,8)}
 batch(v)
 label('Клубочек',-1.05,1.58,.18,-132,-22,'#ff9582')
 label('Каналец',-1.36,.34,.285,-113,45,'#ffcc82')
 label('Петля Генле',-.51,-2.2,0,-140,-46,'#ffcc82')
 label('Собирательная<br>трубочка',1.46,-.68,0,65,82,'#ffcc82')
 return a
}
export function filtration(){
 let a=life(),{base,flow,label}=a
 glomerulus(base)
 let out=[[0,-1.08,0],[-.034,-1.299,.079],[-.301,-1.454,.285],[-.771,-1.538,.523],[-.933,-1.637,.57],[-.944,-1.75,.577]]
 pipe(base,lumen,out,[.265,.217,.21,.21],68,32)
 for(let j=0;j<21;j++){
 let angle=j*TAU/21
 let path=[[.62*cos(angle),.32,.62*sin(angle)],[.995*cos(angle),-.24,.995*sin(angle)],[.76*cos(angle),-.74,.76*sin(angle)],[.25*cos(angle),-1.04,.25*sin(angle)],...out.slice(1)]
 flow(path,j%4?M.water:M.gold,4,.021+rng(0,.017),rng(.192,.32),.065)
 }
 label('Кровь',-1.28,1.38,.04,-53,-75,'#ff9184')
 label('Капсула Боумена',.91,-.42,.46,92,47,'#89dfff')
 label('Первичная моча',-.35,-1.46,.4,133,34,'#ffd395')
 base.position.y=.08;return a
}
export function exchange(){
 let a=life(),{flow,base,label}=a
 let c=[[-1.26,1.99,0],[-1.21,1.46,0],[-1.2,.58,.09],[-1.18,-.55,0],[-1.24,-1.61,-.05],[-1.42,-2.02,0]],
 b=c.map(([x,y,z])=>[-x,y,z])
 for(let [pts,m] of [[c,lumen],[b,blood]]){
 pipe(base,m,pts,.435,72,48)
 for(let [j,[x,y,z]] of [pts[0],pts.at(-1)].entries()){let o=mesh(base,new T.TorusGeometry(.433,.022,12,60),m,x,y,z);o.quaternion.setFromUnitVectors(V(0,0,1),spline(pts).getTangent(j))}
 }
 flow([...b].reverse(),null,13,.218,.19,.162,'cell')
 for(let j=0;j<8;j++)flow(c,j%2?M.gold:M.water,8,.048,.156+rng(0,.05),.223)
 for(let j=0;j<7;j++){
 let y=.36+j*.139
 flow([[-1.2,y,.18],[-.62,y+.14,.09],[.57,y+.14,.0],[1.22,y+.24,0]],j%3===0?M.gold:M.water,4,.055,.34,.045)
 }
 for(let j=0;j<4;j++){
 let y=-.43-j*.17
 flow([[1.2,y,.16],[.45,y-.03,.04],[-.43,y-.15,.02],[-1.2,y-.22,.0]],M.mint,4,.059,.32,.065)
 }
 for(let [y,sign,m] of [[1.63,1,M.water],[-1.47,-1,M.mint]]){
 let a=[-.541*sign,y,.02],b=[.541*sign,y,.02]
 pipe(base,m,[a,b],.015,8,10)
 let cone=mesh(base,new T.ConeGeometry(.072,.16,16),m,b[0],y,.02);cone.rotation.z=-PI/2*sign
 }
 label('Каналец',-1.38,1.55,.2,-78,-60,'#ffca82')
 label('Капилляр',1.36,1.52,.2,75,-62,'#ff8475')
 return a
}
export function volumes(){
 let a=life(),{base,functions}=a,cluster=group(base)
 for(let j=0;j<10;j++)for(let i=0;i<12;i++){
 let last=i===11&&j===9
 let o=orb(cluster,last?M.gold:cyan,(i-5.5)*.337,(j-4.5)*-.337,0,.14)
 if(last)a.label('1,5 л',o.position.x,o.position.y,0,49,58,'#ffbf6f')
 functions.push((t)=>{o.position.z=.11*sin(t*1.5-.52*i-.45*j);if(last)o.scale.setScalar(.143+.014*sin(t*2))})
 }
 return a
}
export function hormone(){
 let a=life(),{base,flow,label}=a
 let tree=group(base)
 const axon=shader('#df8947',.56,1),bulb=shader('#ffb352',.46,1)
 function branch(p,d,r,depth){
 let q=p.clone().add(d),adv=V(...d.toArray()).multiplyScalar(.68)
 let mid=p.clone().lerp(q,.52).add(V(rng(-.064,.064),rng(-.063,.063),rng(-.085,.085)))
 pipe(tree,axon,[p,mid,q],[r,r*.57,r*.53],8,7)
 if(depth)for(let sign of [-1,1]){let e=adv.clone().applyAxisAngle(V(0,0,1),sign*rng(.18,.77));e.z+=rng(-.159,.159);branch(q,e,.56*r,depth-1)}
 else orb(tree,M.gold,q.x,q.y,q.z,.01)
 }
 for(let n=-1;n<=1;n++){
 let x=n*.92,y=1.18-.24*abs(n),z=sin(n*4)*.21
 orb(tree,bulb,x,y,z,.265,.24,.22);orb(tree,M.ivory,x-.04,y+.02,z+.168,.10)
 for(let i=0;i<7;i++){let d=PI*(i/6*1.18-.09);branch(V(x,y,z),V(cos(d)*rng(.36,.53),sin(d)*rng(.31,.44),rng(-.18,.16)),.087,3)}
 let path=[[x,y,z],[.88*x+.066,.61,z-.041],[.55*x,.14,z+.1],[.38*x,-.58,z],[.72*x,-1.10,z+.03]]
 pipe(tree,axon,path,[.108,.051,.035,.039,.079],48,10)
 orb(tree,bulb,.72*x,-1.06,z,.173,.18,.18)
 for(let i=0;i<8;i++){
 let dx=rng(-.31,.31)
 let p=[[.72*x,-1.1,z],[.72*x+dx*.6,-1.23,z+.05],[.72*x+dx,-1.34,z+.07]]
 pipe(tree,axon,p,[.035,.024,.02],10,7);orb(tree,M.ivory,...p[2],.046)
 }
 flow(path,M.white,6,.039,.18,.011)
 flow([[.72*x,-1.32,z+.02],[.72*x+.02,-1.56,.01],[1.21,-1.59,.03],[2.04,-1.52,.06]],M.gold,10,.043,.263,.108)
 }
 batch(tree)
 let cap=[[-2.07,-1.51,.06],[-1.3,-1.63,.06],[0,-1.64,0],[1.3,-1.59,0],[2.07,-1.48,.04]]
 pipe(base,blood,cap,.262,56,36);flow(cap,null,10,.158,.15,.085,'cell')
 label('Нейрон гипоталамуса',.86,.93,.04,104,95,'#ffd192')
 label('Задняя доля гипофиза',-.64,-1.03,.14,-109,-75,'#ffd192')
 label('АДГ в крови',.97,-1.62,.12,82,63,'#ff9381')
 return a
}
const abs=Math.abs
export function channels(){
 let a=life(),{base,flow,functions,label}=a
 let seal=group(base),plane=group(base), protein=shader('#35cacd',.73,1),heads=shader('#6f91c4',.44),tails=shader('#46558a',.19)
 const pores=[-1.35,0,1.35]
 let lip=new T.SphereGeometry(1,12,9)
 for(let j=-4;j<=4;j++)for(let i=-11;i<=11;i++)for(let s of [-1,1]){
 let x=i*.185+.015*sin(j),z=j*.182,y=s*.284+.045*sin((x+.31*z)*2.8)
 if(Math.hypot(x,z)<.384)continue
 let layer=pores.some(q=>Math.hypot(x-q,z)<.384)?seal:plane
 let h=mesh(layer,lip,heads,x,y,z);h.scale.setScalar(.088)
 for(let k of [-1,1])pipe(layer,tails,[[x+k*.029,y,z],[x+k*.045,y-s*.149,z+.02],[x+k*.026,y-s*.26,z+.03]],.021,5,6)
 }
 batch(plane);batch(seal);functions.push((t,s)=>{seal.visible=s.wet})
 for(let [i,x] of pores.entries()){
 let ch=group(base)
 for(let k=0;k<10;k++){
 let u=k*TAU/10,pts=Array.from({length:26},(_,l)=>{let v=l/25,r=.221+.13*(cos(v*TAU)+1)*.5+.017*sin(v*25+u),ang=u+v*.85;return [r*cos(ang),v*1.02-.51,r*sin(ang)]})
 pipe(ch,k%2?protein:aqua,pts,[.11,.096,.111,.101,.098,.135],30,12)
 for(let pos of [pts[0],pts[25]])orb(ch,protein,...pos,.115)
 }
 batch(ch)
 ch.position.x=x
 functions.push((t,s)=>{let on=i===1||s.wet===false;ch.position.y=T.MathUtils.lerp(ch.position.y,on?0:-1.31,s.jump?1:.12);ch.scale.setScalar(1+.026*sin(t*1.7+i));ch.visible=on||ch.position.y> -1.2})
 flow([[x+.13,1.83,0],[x,1.15,.01],[x,.38,0],[x,-.22,.0],[x-.044,-.84,0],[x-.145,-1.79,.04]],cyan,8,.071,.33,.046,'dot',s=>!s.wet||i===1)
 }
 for(let i=0;i<48;i++){
 let x=rng(-2.1,2.1),y=rng(.82,1.86),z=rng(-.72,.86),o=orb(base,M.water,x,y,z,rng(.029,.074));functions.push(t=>{o.position.y=y+.095*sin(x*4+t*1.6);o.position.x=x+.06*cos(t+y*7)})
 }
 label('Просвет трубочки',-.95,1.26,.2,-101,-88,'#8fe9ff')
 label('Аквапорин',0,.18,.3,136,-134,'#76f6e5')
 label('Внутри клетки',-.35,-1,.12,-119,94,'#89e5ff')
 return a
}
let honey=shader('#ffa322',.75),mid=shader('#f5cf65',.76),pale=shader('#f8eec3',.72)
export function samples(quiz){
 let a=life(),{base,functions}=a
 let list=quiz?[2,4,1]:[4,1]
 list.forEach((v,i)=>{
 let g=group(base);g.position.x=(i-(list.length-1)/2)*1.49
 let r=.487,H=3.16,bot=-1.5,top=bot+H,liquid=bot+v*.633
 function spin(m,arr){return mesh(g,new T.LatheGeometry(arr.map(([x,y])=>new T.Vector2(x,y)),80),m)}
 spin(M.glass,[[.001,bot-.075],[r-.051,bot-.075],[r-.007,bot-.046],[r,bot+.027],[r,top],[r-.021,top],[r-.021,bot+.02],[r-.05,bot-.002],[0,bot]])
 let m=v===1?honey:v===2?mid:pale
 spin(m,[[0,bot],[r-.09,bot],[r-.043,bot+.013],[r-.04,liquid+.025],[r-.082,liquid],[0,liquid]])
 for(let [y,rad,w,mm] of [[bot-.046,r-.021,.031,M.silver],[top,r-.004,.024,M.silver],[liquid,r-.052,.014,M.ivory]]){
 let o=mesh(g,new T.TorusGeometry(rad,w,12,72),mm,0,y,0);o.rotation.x=PI/2}
 for(let j=1;j<=20;j++){
 let arc=mesh(g,new T.TorusGeometry(r+.004,.006,6,20,j%5?.233:.56),M.milk,0,bot+j*.633/5,0);arc.rotation.x=-PI/2;arc.rotation.z=-1.8
 }
 })
 return a
}
export function impairment(){
 let a=life(),{base,label}=a
 let regular=group(),faded=group()
 glomerulus(regular,false,false);glomerulus(faded,false,true)
 for(let [i,[x,y,z]] of [[-1.31,1.28,-.41],[.3,1.2,.1],[1.64,1.19,-.31],[-1.59,-.1,-.1],[-.19,0,.59],[1.33,-.07,.09],[-1.39,-1.45,-.46],[.06,-1.48,.2],[1.63,-1.57,-.33]].entries()){
 let muted=[1,3,5,6,8].includes(i),o=(muted?faded:regular).clone()
 let w=group(base);w.add(o);let s=muted?.385:.48;w.scale.setScalar(s);w.position.set(x,y,z);w.rotation.set(.29,rng(-.36,.41),rng(-.37,.43))
 pipe(w,muted?M.gray:lumen,[[0,-1.05,0],[.07,-1.4,.14],[.57,-1.62,-.05],[.9,-1.41,-.31],[.53,-1.28,-.61],[.1,-1.49,-1.13]],[.2,.136,.148],26,10)
 }
 label('Повреждённый клубочек',.3,1.3,.1,92,-102,'#b4cbe9')
 label('Работающий клубочек',.06,-1.48,.2,-80,91,'#ff9983');return a
}
export function dialysis(){
 let a=life(),{base,flow,label}=a
 function lathe(m,pts){return mesh(base,new T.LatheGeometry(pts.map(p=>new T.Vector2(...p)),72),m)}
 lathe(M.glass,[[.632,-1.48],[.632,1.48],[.60,1.48],[.60,-1.48]])
 let fibres=group(base)
 for(let k=0;k<6;k++)for(let i=0;i<=k*7;i++){
 let rad=k*.093,u=i*TAU/(k*7+1),x=rad*cos(u),z=rad*sin(u)
 pipe(fibres,i%3?M.red:M.pink,[[x,-1.49,z],[x+.012,.1,z],[x,1.49,z]],.037,8,10)
 }
 batch(fibres)
 for(let s of [-1,1]){
 let cap=s>0?M.red:M.blue
 let spin=(m,list)=>lathe(m,list.map(([r,y])=>[r,s*y]))
 spin(M.silver,[[.13,1.88],[.41,1.79],[.66,1.68],[.67,1.49],[.6,1.46]])
 spin(cap,[[.10,2.12],[.14,2.10],[.14,1.94],[.29,1.91],[.57,1.80],[.695,1.68],[.697,1.60],[.61,1.59]])
 for(let y of [1.52,1.64,1.73,1.92,2.05]){let r=y>1.89?.149:y>1.7?.64:.686
 let o=mesh(base,new T.TorusGeometry(r,.024,9,64),M.silver,0,s*y,0);o.rotation.x=PI/2}
 let p=[[0,s*2.02,0],[0,s*2.38,.0],[s*.18,s*2.55,-.11],[s*.71,s*2.52,-.16],[s*1.38,s*2.22,-.32],[s*1.7,s*2.11,-.44]]
 pipe(base,blood,p,.109,48,18);pipe(base,M.artery,p,.071,48,16)
 let q=[[s*.62,-s*1.11,0],[s*.97,-s*1.12,0],[s*1.26,-s*.98,0],[s*1.43,-s*.31,-.22],[s*1.83,s*.31,-.41],[s*2.16,s*.57,-.43]]
 pipe(base,M.ice,q,.117,46,20);flow(s>0?[...q].reverse():q,M.water,12,.049,.32,.044)
 pipe(base,M.silver,[[s*.62,-s*1.11,0],[s*.77,-s*1.11,0],[s*.91,-s*1.11,0]],[.177,.137,.164],14,22)
 }
 for(let i=0;i<12;i++){let u=TAU*i/12
 flow([[.557*cos(u),-1.4,.557*sin(u)],[.559*cos(u+.09),0,.559*sin(u+.09)],[.55*cos(u),1.43,.55*sin(u)]],M.water,7,.023,.26,.016)}
 label('Кровь',0,2.29,0,-115,-34,'#ff9e87')
 label('Полые волокна',-.27,.49,.46,-151,107,'#ff9e87')
 label('Диализат',1.4,-.32,-.22,46,-149,'#77eaff')
 return a
}
export function graft(){
 let a=life(),{base,label}=a
 for(let s of [-1,1]){
 let o=bean(base,M.gray);o.scale.set(-s*.382,.382,.382);o.position.set(s*1.27,1.34+.066*s,0);o.rotation.z=.22*s
 pipe(base,M.gray,[[s*.96,1.31,0],[s*.65,1.07,-.06],[s*.54,.51,-.18],[s*.51,-.33,-.24],[s*.49,-.95,0],[s*.25,-1.61,0]],.045)
 for(let j of [-1,1]){
 let x=j*.124,m=j<0?M.artery:M.blue
 pipe(base,m,[[x,1.55+j*.07,0],[s*.57,1.5+j*.07,-x],[s*1.0,1.38+j*.084,-x]],.075)
 pipe(base,m,[[x,.08,.0],[s*.34+x,-.38,-.13],[s*.91+x,-.87,-.23],[s*1.43+x,-1.71,-.24],[s*1.67+x,-2.02,-.22]],[.117,.102,.094,.077])
 }
 }
 for(let j of [-1,1])pipe(base,j<0?M.artery:M.blue,[[j*.124,2.34,-.05],[j*.124,1.23,0],[j*.124,.035,0]],.118)
 let o=bean(base);a.donor=o;o.scale.setScalar(.339);o.position.set(-1.37,-.857,.51);o.rotation.set(.17,-.24,-.41)
 for(let j of [-1,1])pipe(base,j<0?M.red:M.blue,[[-1.26,-.81+j*.09,.51],[-.91,-.72+j*.09,.36],[-.73+j*.136,-.697,-.15]],.067)
 pipe(base,M.gold,[[-1.19,-.94,.52],[-.954,-1.09,.48],[-.76,-1.51,.47],[-.31,-1.76,.1]],.058)
 orb(base,M.ivory,0,-1.83,.0,.5,.42,.39);pipe(base,M.ivory,[[0,-2.1,0],[0,-2.26,0],[0,-2.52,0]],[.18,.093,.083])
 label('Собственные почки',1.3,1.46,.22,88,-78,'#acc8e7')
 label('Донорская почка',-1.46,-.8,.68,-72,-96,'#ff9e87')
 label('Мочевой пузырь',.22,-1.82,.19,105,32,'#ffcf87')
 return a
}
