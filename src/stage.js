import {gsap} from 'gsap'
import {lighting} from './tone'
import * as T from 'three'
import {V,M,renal,group,rng,rand,mesh,orb,sin,cos,TAU,PI,shader,pipe,batch} from './world'
import {nephron,filtration,exchange,volumes,hormone,channels,samples,impairment,dialysis,graft,life,redCell} from './life'
const $=q=>document.querySelector(q),model=$('#camera'),tags=$('#tags'),handle=$('#handle'),clamp=gsap.utils.clamp(0,1),mix=(a,b,f)=>a+(b-a)*f,smooth=x=>{x=clamp(x);return x*x*(3-2*x)}
const dim=$('.plasma'),blue=$('.cold'),cells=$('#cells')
const stills=STILLS
export function stage3D(state){
let W=0,H=0,ren,fx,cam,sc,pivot,root,fig,current,ix=-1,k,animT=0,objects={},controls={wet:false,jump:true},stamp=0,prevFocus=-4
let px=0,py=0,ax=0,ay=0,drag=null,mouse={x:0,y:0},oldKey='',bg=[],ready=false
function anatomy(i){
 let a=life();if(!k)k=renal()
 let cover=i===0
 a.base.add(k.base)
 k.outer.visible=i===13||i===0;k.cut.visible=i!==13
 if(i===1){
 a.label('Почечная артерия',1.84,.61,.32,61,-92,'#ff907e')
 a.label('Почечная вена',1.88,.18,.43,64,78,'#77c9ff')
 a.label('Мочеточник',1.27,-1.59,-.08,101,30,'#ffcf93')
 }
 if(i===13){
 let p=group(a.base)
 for(let j=0;j<5;j++){
 let r=2.11+j*.058
 for(let b=0;b<44;b++){
 let theta=b*TAU/44+rand()*.066
 let x=-.15+r*cos(theta),z=r*sin(theta),y=.53*cos(theta*2)-.18-.53*sin(theta)+j*.025
 orb(p,j%2?M.water:M.ice,x,y,z,rng(.009,.053))
 }}
 batch(p);a.functions.push(t=>{p.rotation.y=.26*t;p.rotation.x=.25;p.position.y=.09*sin(t)})
 }
 return a
}
const makers=[anatomy,anatomy,nephron,filtration,exchange,volumes,hormone,channels,()=>samples(false),()=>samples(true),impairment,dialysis,graft,anatomy]
// horizontal framing, scale, tilt, turn, roll, x and y translation
const pose=[
 [1136,.845,.155,-.48,-.293,-.17,.095],
 [1100,.845,.078,-.29,-.115,-.19,.095],
 [1139,.855,.065,-.13,-.05,0,.025],
 [1127,1.025,.115,-.12,-.06,0,.08],
 [1115,.882,.1,-.18,.065,0,0],
 [1123,.98,.135,-.23,.009,0,.08],
 [1124,.865,.08,-.14,.0,0,0],
 [1127,.98,.42,-.29,-.16,0,-.01],
 [1129,.96,.14,-.081,0,0,.04],
 [1121,.93,.126,0,0,0,.19],
 [1124,.884,.075,-.11,-.08,0,.02],
 [1141,.81,.13,-.37,-.31,0,.01],
 [1116,.854,.03,-.11,0,0,.02],
 [1110,.862,.09,-.38,-.18,-.19,.1]
]
function createAmbient(){
 const spots=[[3,37,15,-40,4,.76],[19,76,13,23,1,.87],[78,68,15,-21,1,.78],[95,43,22,35,6,.98],[11,104,30,-25,8,.89],[61,85,6,7,2,.51],[90,93,7,21,1,.72],[30,51,6,-60,3,.69],[67,47,5,33,2,.76],[10,59,4,-45,1,.69],[29,92,5,-26,2,.74],[79,11,6,20,4,.55],[64,9,8,-8,3,.48],[25,13,5,30,1,.68],[86,33,5,-49,1,.77]]
 let src=BLOOD
 for(let [i,[x,y,w,r,b,a]] of spots.entries()){
 let im=document.createElement('img');im.alt=''
 if(!src.length)break
 im.src=src[i%4];im.style.cssText='left:'+x+'%;top:'+y+'%;width:'+w+'vmax;filter:blur('+b+'px) brightness(.77);opacity:'+a
 cells.append(im);gsap.set(im,{rotation:r,xPercent:-50,yPercent:-50})
 bg.push({im,r,i,w})
 }
 let dust=$('#dust')
 for(let i=0;i<143;i++){
 let o=document.createElement('i'),s=rng(.55,2.4)
 o.style.cssText='top:'+rng(0,100)+'%;left:'+rng(0,100)+'%;width:'+s+'px;height:'+s+'px;opacity:'+rng(.05,.48)
 dust.append(o)
 }
}
function init(){
 try{
 ren=new T.WebGLRenderer({alpha:true,antialias:false,powerPreference:'high-performance'})
 sc=new T.Scene();cam=new T.PerspectiveCamera(32,1,1,40);cam.position.z=10;cam.updateMatrixWorld()
 pivot=group(sc);root=group(pivot)
 model.appendChild(ren.domElement)
 ren.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();stillMode()})
 }catch(e){ren=null}
 createAmbient();if(!ren)stillMode()
}
let fallback
function stillMode(){
 ren=null;model.replaceChildren();tags.replaceChildren();handle.hidden=true;oldKey=''
 fallback=stills.map(()=>{let img=new Image();img.alt='';model.append(img);return img})
}
function resize(){
 if(W===innerWidth&&H===innerHeight)return
 W=innerWidth;H=innerHeight
 if(!ren)return
 let ratio=Math.min(devicePixelRatio,2,Math.sqrt(1650000/(W*H)))
 ren.setPixelRatio(ratio);ren.setSize(W,H,false)
 if(!fx)fx=lighting(ren);else fx.update()
 cam.aspect=W/H;cam.updateProjectionMatrix()
}
function reset(){px=py=0;drag=null}
function labels(){
 tags.innerHTML='<svg width="100%" height="100%"></svg>'
 if(!ren)return
 for(let l of current.tags){
 let el=document.createElement('div');el.className='label';el.innerHTML=l.s;tags.append(el);l.el=el
 let svg=tags.firstChild,ns='http://www.w3.org/2000/svg'
 let line=document.createElementNS(ns,'path');line.setAttribute('stroke',l.color);line.setAttribute('stroke-width','1.2');line.setAttribute('fill','none');line.setAttribute('opacity','.82');svg.append(line)
 let dot=document.createElementNS(ns,'circle');dot.setAttribute('r',3.3);dot.setAttribute('fill',l.color);dot.setAttribute('stroke','#101524');svg.append(dot)
 l.line=line;l.dot=dot
 }
 if(ix===8||ix===9){
 let arr=ix===8?['Дефицит АДГ','Избыток АДГ']:['2 мл','4 мл','1 мл']
 current.vials=arr.map((s,j)=>{
 let el=document.createElement('div');el.className='sample'
 el.innerHTML='<strong>'+s+'</strong>'+(ix===9?[300,150,600][j]+' мОсм/л':'')
 tags.append(el)
 let btn
 if(ix===9){
 btn=document.createElement('button');btn.setAttribute('aria-label','Выбрать пробу '+(j+1));btn.setAttribute('aria-pressed',state.selected===j+1);btn.onclick=()=>state.choose(j+1);tags.append(btn)
 }
 return {el,btn,x:1.49*(j-(arr.length-1)/2)}
 })
 }
}
function project(x,y,z=0){
 let p=fig.localToWorld(V(x,y,z));p.project(cam);return [(1+p.x)*W/2,(1-p.y)*H/2]
}
function placeLabels(q){
 for(let l of current.tags){
 let [x,y]=project(l.x,l.y,l.z),right=l.dx>0
 let w=l.el.offsetWidth,xx=gsap.utils.clamp(W*.025,(state.mobile?.97:.533)*W-w,x+l.dx*q-(right?0:w)),yy=y+l.dy*q
 let end=right?xx-7:xx+w+7
 l.el.style.left=xx+'px';l.el.style.top=yy+'px';l.el.style.textAlign=right?'left':'right'
 l.line.setAttribute('d','M'+x+' '+y+' L'+(end+(right?-19:19)*q)+' '+yy+' H'+end);l.dot.setAttribute('cx',x);l.dot.setAttribute('cy',y)
 }
 if(current.vials)for(let {el,btn,x} of current.vials){
 let [l,t]=project(x,-1.71),[u,v]=project(x,1.74)
 let width=el.offsetWidth,origin=project(0,-1.71)[0]
 let margin=ix===8?(width+17)*.5:width+13
 const position=origin+Math.sign(x)*Math.max(Math.abs(l-origin),margin)
 el.style.left=position+'px';el.style.top=t+'px'
 if(btn)Object.assign(btn.style,{left:l+'px',top:v+'px',width:Math.abs(t-v)*.365+'px',height:t-v+'px'})
 }
}
const rigs=[],down=[],iris=group(),rest=group()
let trunk,glass,previous=-1
const step=(v,l=0,r=1)=>smooth((v-l)/(r-l))
const tween=(a,b,v)=>a.clone().lerp(b,v)
function coat(container){
 const cache=new Map(),amt={value:1}
 container.traverse(o=>{
  let src=o.material
  if(!src?.isShaderMaterial||!src.uniforms.dye)return
  if(!cache.has(src)){
   let m=src.clone();m.uniforms={...src.uniforms,strength:amt}
   m.fragmentShader='uniform float strength;'+src.fragmentShader.replace('gl_FragColor=vec4(c,a);','c=mix(vec3(.0037,.0026,.006),c,strength);gl_FragColor=vec4(c,a);')
   cache.set(src,m)
  }
  o.material=cache.get(src)
 })
 return amt
}
function setup(){
 if(!ren)return
 for(let i of [1,2,5,6,7,9,10,11,12,13]){
  let entry=objects[i]=makers[i](i)
  let g=rigs[i]=group(root);g.add(entry.base)
 }
 // There is only one renal corpuscle and one exchange segment.
 const n=objects[2];objects[3]=n.corpuscle;objects[4]=n.segment
 for(let i of [3,4]){
  let child=objects[i].base;child.removeFromParent()
  const ctl=rigs[i]=group(root);ctl.add(child);child.position.set(0,0,0);child.scale.setScalar(1)
 }
 objects[0]=objects[1];objects[8]=objects[9];rigs[8]=rigs[9]
 const k1=objects[1]
 k1.base.add(k.base)
 k.outer.visible=true;k.cut.visible=true
 let part=objects[12].donor
 // Reuse the actual sculpt from the opening for the graft and ending.
 part.visible=false
 objects[13].base.children.forEach(o=>{if(o!==k.base)iris.add(o)})
 objects[13].base.add(iris)
 const graft=k.base.clone()
 let skin=graft.children.find(o=>o.material?.uniforms?.split)
 skin.material=skin.material.clone();skin.material.uniforms.split.value=3
 graft.children[0].visible=false
 let support=group(graft)
 for(let child of [...graft.children])if(child!==support&&child!==skin&&child!==graft.children[2]&&child!==graft.children[0])support.add(child)
 objects[13].base.add(graft)
 objects[13].vessels=support
 for(let i of [1,2,3,4,5,6,7,9,10,11,12,13])down[i]=coat(rigs[i])
 glass=objects[9].base.children
 trunk=group(root)
 // One uninterrupted capillary linking the pituitary and the view of the membrane.
 let route=[[2.07,-1.48,.04],[2.95,-1.48,.14],[3.56,-1.97,.36],[3.75,-2.89,.25],[3.62,-3.88,-.29],[3.13,-4.48,-.72],[2.11,-4.8,-.76],[.64,-4.96,-.98],[-1.42,-4.8,-1.1],[-2.98,-4.66,-1.22]]
 let c=pipe(trunk,M.glass,route,.255,124,28)
 const lumen=c.material=c.material.clone()
 lumen.uniforms.dye.value.set('#f13c57');lumen.uniforms.alpha.value=.24
 let signal=life()
 signal.flow(route,null,17,.16,.093,.075,'cell')
 signal.flow(route,M.gold,42,.052,.14,.126)
 trunk.add(signal.base);trunk.signal=signal
 trunk.dim=coat(trunk)
 let network=life()
 let conduit=group(root)
 // A loop of tubing leads around the filter and back to the vascular diagram.
 for(let sign of [-1,1]){
 const path=sign===1?[[1.7,2.11,-.44],[2.52,1.74,-.65],[3.23,1.03,-.34],[3.56,-.42,-.36],[3.95,-1.58,-.16],[5.23,-2.12,-.25],[6.48,-1.84,-.51],[7.63,-1.68,-1.06],[8.82,-2,-1.34]]:
 [[-1.7,-2.11,-.44],[-2.54,-2.17,-.54],[-3.26,-1.56,-.47],[-3.52,-.21,-.54],[-3.99,1.41,-.34],[-4.86,2.03,-.27],[-6.47,1.94,-.48],[-7.54,1.36,-.96],[-8.63,1.19,-1.2]]
 let sleeve=pipe(conduit,lumen,path,.108,112,18)
 pipe(conduit,M.artery,path,.069,108,12)
 network.flow(path,M.pink,27,.048,.118,.05)
 }
 conduit.add(network.base);conduit.signal=network;conduit.dim=coat(conduit);objects[11].hose=conduit
 for(let i of [10,11,12])objects[i].base.updateMatrixWorld()
}
function activate(i){
 ix=i;reset();ax=ay=0
 if(!ren)return
 current=objects[i];fig=current.base
 controls.jump=true;labels()
}
// Screen positions are a continuous camera track. A focus is a point and
// a magnification, never a replacement mesh.
function lay(i,x,y,z,s,yaw=0,tilt=0,roll=0,light=1){
 let o=rigs[i];o.visible=true
 o.position.set(x,y,z);o.scale.setScalar(s);o.rotation.set(tilt,yaw,roll)
 down[i].value=light
 return o
}
function run(p,t){
 for(let o of rigs)if(o)o.visible=false
 trunk.visible=false;objects[11].hose.visible=false
 const d=step(p,.0,1),a=step(p,1.03,1.97),b=step(p,2.02,2.98),c=step(p,3.01,3.99),e=step(p,4.04,4.96)
 const q=step(p,5.035,5.965),r=step(p,6.04,6.96),s=step(p,7.025,7.975),z=step(p,8,9),h=step(p,9,10),j=step(p,10,11),m=step(p,11,12),w=step(p,12,13)
 if(p<5.1){
  // Shared coordinates in the nephron frame. Travel to the corpuscle,
  // then around the exact bend leaving its lower pole.
  let scale=(1/.43)**b*(.43/.207)**c
  let cx=-.96*b-.145*c-.165*sin(PI*c),cy=1.45*b-1.148*c-.035*sin(PI*c),cz=.248*c
  let lift=step(p,1.07,1.78)
  let dive=6.5**a
  let x0=-1.035,y0=.415,Z=.046
  let anchor=V(x0*(1-a),y0*(1-a),Z*dive*(1-a))
  let loc=V(-cx*scale,-cy*scale,-cz*scale)
  let away=step(p,4.5,5.09)
  let stretch=(1-e*.62)*(1-away*.998)
  let f=dive/6.5*stretch*scale
  // The nephron sits on the cortex, becoming visible as the cut reaches it.
  let angle=1.21*(1-a)
  let normal=V(0,0,1)
  let pan=V(-3.91*e,5.16*e+away*6,-1.2*e-away*2)
  let origin=loc.clone().multiplyScalar(stretch).add(anchor).add(pan)
  if(p<5.1){
   const project=(i,x,y,z,s,light)=>{
    let offset=V(x,y,z).applyAxisAngle(normal,angle).multiplyScalar(f).add(origin)
    return lay(i,...offset.toArray(),s*f,0,0,angle,light)
   }
   // Keep the surrounding anatomy real and in view at the next zoom level.
   let bright=step(p,.98,1.43)
   let liftFactor=.001+.999*step(p,.98,1.41)
   project(2,0,0,0,liftFactor, mix(.08,1,bright)*(1-.87*b)*(1-.85*c))
   project(3,-.96*liftFactor,1.45*liftFactor,0,.43*liftFactor,mix(.07,1,bright)*(1-.93*c))
   project(4,-1.105*liftFactor,.302*liftFactor,.248*liftFactor,.207*liftFactor,mix(.07,1,bright))
   if(p<=.987){for(let i of [2,3,4])rigs[i].visible=false}
  }
  if(p<5.1){
   let px=-x0*(dive-1+a),py=-y0*(dive-1+a)
   let tall=1+.45*b+.35*c
   let deep= -a*2.02-3.9*b-4.3*c
   let K=lay(1,px*tall+1.3*b-7*e,py*tall-1.35*b+5.9*e+19*away,deep-8*e,dive*tall*(1-.999*away),0,0,0,(1-.979*lift)*(1-.5*b)*(1-e))
   const shell=1-step(p,.05,.90)+state.cut*step(p,.05,.9)*(1-step(p,1,1.29))
   let split=mix(-2.43,2.43,shell)
   k.outer.material.uniforms.split.value=split
   k.outer.visible=split> -2.31;k.cut.visible=split<2.29
  }
 }
 if(p>=4&&p<=6){
  const dots=objects[5].base.children[0].children
  let grid=lay(5,0,0,0,1)
  for(let [i,o] of dots.entries()){
   let delay=(i%12)*.013+Math.floor(i/12)*.017
   let enter=step(p,4.075+delay,4.70+delay*.96)
   let leave=step(p,5.04+(119-i)*.0021,5.68+(119-i)*.00257)
   let x=(i%12-5.5)*.337,y=(Math.floor(i/12)-4.5)*-.337
   // Each measured portion of filtrate follows the stream from the tubule.
   let k=1-enter,rr=sin(PI*enter)
   let X=mix(i===119?-1.2:1.2,x,enter)-3.91*e*k+.53*rr*sin(i*.56)
   let Y=mix(y*.74+5.16*e,y,enter)-1.62*rr
   let Z=sin(i*2.16)*k*.148+.11*sin(t*1.5-.52*(i%12)-.45*Math.floor(i/12))*enter+rr*(1.03+.73*sin(i*22))
   let arch=sin(leave*PI)
   o.position.set(mix(X,(i%15-7)*.23,leave)+arch*.65*cos(i*.8),mix(Y,-1.6+5.18*(1-q),leave)+arch*1.47,mix(Z,.13*cos(i),leave)+.91*arch)
   let radius=i===119?.143+.014*sin(t*2):.14
   o.scale.setScalar(radius*step(enter,0,.71)*(1-step(leave,.29,1)))
   o.visible=o.scale.x>.0001
  }
 }
 if(p>4.60&&p<8.4){
  let pull=sin(PI*r)
  let start=step(p,4.61,5.06),end=step(p,7.56,8.39)
  let xo=-2.32*r-1.94*pull-2*s,yo=5.18*(1-q)+3*(1-step(p,5.01,5.6))+4.47*r+6.41*s+11*(1-start+end)
  let phase=lay(6,xo,yo,-.83*(1-q)-.67*r,1,0,0,0,1-.88*r)
  trunk.visible=true;trunk.position.copy(phase.position)
  trunk.dim.value=step(q,.35,.96)*(1-.91*r)
  trunk.signal.tick(t,controls)
  
 }
 if(p>5.52&&p<8.34){
  let pull=sin(PI*r)
  let height=4.47*(r-1)-1.22*(1-step(p,6,6.43))+3.79*s+1.17*step(p,7.55,7.93)-10*(1-step(p,5.54,6.12))+10*step(p,7.89,8.32)
  lay(7,2.32*(1-r)-1.94*pull,height,-.39*(1-r)-.67*s,1-.2*(1-r)-.39*s,.46*(1-r)-.39*s,.49*s,.31*(1-r),1-.73*s)
 }
 if(p>6.55&&p<10.3){
  const split=sin(PI*s)
  const shift=step(p,8.04,8.94)
  let tubes=lay(9,.47*split,-4.52*(1-s)-1.53*(1-step(p,7.08,7.44))-5.17*h-8*(1-step(p,6.57,7))-10*step(p,9.86,10.27),1.76*h-.45*(1-s),1+.36*h,0,-.22*h,.076*split)
  // Keep the two original vials; the third one comes up next to them.
  let left=glass[0]
  left.position.y=-6.2*(1-step(p,8.16,8.97))
  left.rotation.z=-.22*(1-shift)
  glass[1].position.x=-.745*(1-shift);glass[2].position.x=.745*(1+shift)
 }
 if(p>8.53&&p<11.55){
  let travel=sin(PI*j)
  let field=lay(10,-7.67*j-15*step(p,10.55,11.43),4.41*(1-h)-1.46*travel+12*(1-step(p,8.55,9.2)),-4.05*(1-h)-2.13*j,1-.26*(1-h)-.19*j,-.34*(1-h)-.38*j,.44*(1-h),-.08*j)
  field.rotation.z+=(1-h)*.38
 }
 if(p>9.2&&p<12.78){
  let fx=7.67*(1-j)-7.97*m+21*(1-step(p,9.26,10.31))-21*step(p,11.69,12.74),fy=-1.46*sin(PI*j)+1.59*sin(PI*m)
  let spin=-.55*(1-j)+.59*m
  let filter=lay(11,fx,fy,-1.49*(1-j)-1.74*m,1,spin,0,0)
  let hose=objects[11].hose
  hose.visible=true;hose.position.copy(filter.position);hose.rotation.copy(filter.rotation)
  hose.dim.value=.03+.97*sin(PI*(j+m)/2)
  hose.signal.tick(t,controls)
 }
 if(p>10.32){
  const scale=(1/.339)**w
  let base=lay(12,7.97*(1-m)+16*(1-step(p,10.37,11.43)),1.59*sin(PI*m),-2*(1-m),scale,.24*w,.0,.41*w,1-step(w,.17,.97)*.982)
  const pivot=V(-1.37,-.857,.51)
  const aim=pivot.clone().multiplyScalar(scale).applyEuler(base.rotation)
  base.position.addScaledVector(aim,-w)
  let place=base.position.clone().add(aim)
  let last=lay(13,...place.toArray(),.339*scale)
  last.quaternion.copy(base.quaternion).multiply(objects[12].donor.quaternion)
  if(w>0)last.quaternion.slerp(new T.Quaternion(),w)
  iris.scale.setScalar(step(w,.35,1));iris.visible=w>.35
  let sup=objects[13].vessels
  sup.visible=w>.16;sup.scale.setScalar(step(w,.16,.91))
 }
 for(let o of [1,2,3,4,6,7,9,10,11,12,13])if(rigs[o]?.visible)objects[o].tick(t,controls)
}
function flat(p,sx,sy,size,hero,cut){
 let j=Math.floor(p),u=step(p-j,.02,.98),i=Math.min(j+1,13)
 const img=(n,l,t,x,b=1,clip=1)=>{
 let im=fallback[n]
 if(!im.src||!im.src.startsWith('data:'))im.src='data:image/webp;base64,'+stills[n]
 let h=size*x/(n===0?1:.973),w=h*880/900
 im.style.cssText='display:block;width:'+w+'px;height:'+h+'px;left:'+(sx+l*size-w*.495)+'px;top:'+(sy+t*size-h*.51)+'px;filter:brightness('+b+');clip-path:inset('+(1-clip)*100+'% 0 0 0)'
 }
 fallback.forEach(im=>im.style.display='none')
 if(j===0||j===1){
  let d=j===0?0:u,k=(j===0?hero:1)*5**d
  if(cut<.999)img(1,.173*k*d,.085*k*d,k,1-.945*d)
  img(15,.173*k*d,.085*k*d,k,1-.945*d,cut)
  if(j===1)img(2,-.182*(1-d),-.084*(1-d),d)
 }else if(j===2){
 let k=2.48**u
 img(2,.166*k*u,.225*k*u,k,1-.93*u)
 img(3,-.166*k*(1-u),-.226*k*(1-u),.405*k)
 }else if(j===3){
 let k=2.33**u
 img(3,.057*k*u,-.248*k*u,k,1-.92*u)
 img(4,-.057*k*(1-u),.248*k*(1-u),k*.427*u)
 }else if(j===12){
 let k=2.8**u
 img(12,.221*k*u,-.138*k*u,k,1-.92*u)
 img(13,-.22*k*(1-u),.137*k*(1-u),.36*k*u)
 }else if(j===13)img(13,0,0,1)
 else{
  let a=j===7&&state.wet?14:j,b=i===7&&state.wet?14:i
  let side=j===10||j===11
  img(a,side?-u*1.19:0,side?.14*sin(PI*u):-u*1.1,1-.26*u)
  img(b,side?(1-u)*1.19:0,side?.14*sin(PI*u):(1-u)*1.1,.74+u*.26)
 }
}
function update(){
 if(!W)return
 let now=performance.now(),p=state.focus,j=Math.floor(p),u=p-j,i=Math.round(p),near=Math.abs(p-i),phone=state.mobile,st=state.reduce
 let dynamic=drag||Math.abs(px-ax)+Math.abs(py-ay)>.002||Math.abs(prevFocus-p)>.00001||state.reveal<1
 if(!dynamic&&now-stamp<21)return
 if(!state.paused)animT+=Math.min((now-stamp)/1000,.05)
 stamp=now;prevFocus=p
 let t=animT
 if(i!==ix)activate(i)
 let a=step(u,.015,.985),b=Math.min(j+1,13),first=step(p),wave=sin(a*PI)**2
 let [_,s1,rx,ry,rz,lx,ly]=pose[j].map((v,index)=>mix(v,pose[b][index],a))
 let size=phone?Math.min(H*.415,W*1.01):Math.min(H*.933,W*.537)
 let hs=phone?Math.min(.574,1.10*W/H):Math.min(.621,W/H*.78)
 let travel=([0,.154,.104,.11,.159,.155,.18,.116,.06,.118,.207,.196,.122,0][j])*wave
 let sx=phone?W*(.5+(j===1?.094:j===2?.073:0)*wave):W*(mix(.5,.27,first)+travel)
 let sy=H*mix(phone?.514:.517,phone?.272+.188*wave:.515,first)
 let power=sin(PI*first),intro=1-state.reveal
 let mag=[.136,.14,.15,.22,.15,.105,-.17,.075,-.055,-.092,-.17,-.17,.076,0][j]*wave
 let factor=mix(hs,size/H*s1,first)*(1+mag)*(1-.31*intro)
 if(phone&&j>0)factor*=1+wave*(j===10||j===11?Math.min(.48,W/H*1.2-.70):j===2||j===3?.24:.52)
 let kappa=1-step(p,.05,.9)+state.cut*step(p,.05,.9)*(1-step(p,1,1.29))
 let tagAlpha=(1-step(near,.058,.237))*(1-step(Math.abs(px)+Math.abs(py),.05,.34))*(i===1?1-step(state.cut,0,.24):1)*(i===0?0:1)
 tags.style.opacity=tagAlpha;tags.style.visibility=tagAlpha>.05?'visible':'hidden'
 let w=step(p,3.0,4.85)*(1-step(p,9,10.5))
 dim.style.opacity=(1-w)*(.38+.62*(1-first));blue.style.opacity=w*.84
 let cellAlpha=(1-step(p,1.03,1.97))*mix(1,.31,first)+.24*step(p,11.81,13)
 cells.style.opacity=cellAlpha
 if(cellAlpha>.01)for(let {im,r,i:j,w:wid} of bg){
 let f=wid*2.68,y=first+.65*step(p,1,2)-1.64*step(p,11,13)
 im.style.transform='translate(-50%,-50%) translate3d('+((mouse.x+sin(t*.23+j))*f+cos(j)*y*140)+'px,'+((mouse.y+cos(t*.32+j))*f-y*(100+wid*5))+'px,0) rotate('+(r+6*sin(t*.46+j)+y*64)+'deg) scale('+(1+y*.78)+')'}
 const dark=step(p,.26,.78)*(1-.97*step(near,.244,.414))
 document.documentElement.style.setProperty('--shade',dark)
 let activeHandle=ren&&![5,8,9].includes(i)&&near<.27
 handle.hidden=!activeHandle
 if(activeHandle)Object.assign(handle.style,{width:(phone?W:i===0?W*.47:W*.52)+'px',height:(i===0?H*.62:size*.89)+'px',top:sy-(i===0?H*.31:size*.445)+'px',left:sx-(phone?W*.5:i===0?W*.235:W*.26)+'px'})
 if(!ren)return flat(p,sx,sy,size,mix(H*hs/(.845*size),1,first),kappa)
 let move=1-step(p,4.3,4.98)+step(p,5,5.72)-step(p,7.26,7.96)+step(p,9.02,9.8)
 ax+=(px-ax)*.165;ay+=(py-ay)*.165
 let lock=1-step(near,.036,.43)
 let yaw=.69*power+.19*sin(p*PI)*wave
 pivot.rotation.set(ay*lock+move*mouse.y*.045,ax*lock+move*mouse.x*.092,0,'YXZ')
 pivot.scale.setScalar(factor)
 root.rotation.set(rx+.016*sin(t*.61)*move-intro*.45,ry+.054*sin(t*.44)*move+yaw+.97*intro,rz+.013*cos(t*.6)*move-.47*intro)
 root.position.set(lx,ly+.034*sin(t*.86)*move,0)
 controls.wet=state.wet;controls.jump=controls.jump||state.paused
 run(p,t);controls.jump=false
 cam.setViewOffset(W,H,W/2-sx,H/2-sy,W,H)
 fx(sc,cam)
 if(tagAlpha>.05)placeLabels(size/900)
}

window.addEventListener('pointermove',e=>{
 if(!state.paused&&!state.mobile)gsap.to(mouse,{x:e.clientX/W-.5,y:e.clientY/H-.5,duration:.86,ease:'power3.out',overwrite:true})
 if(!drag)return
 px=drag.px+(e.clientX-drag.x)*.008;py=gsap.utils.clamp(-1.12,1.12,drag.py+(e.clientY-drag.y)*.006)
})
handle.onpointerdown=e=>{drag={px,py,x:e.clientX,y:e.clientY};handle.setPointerCapture(e.pointerId)}
handle.onpointerup=handle.onpointercancel=handle.onlostpointercapture=()=>drag=null
handle.ondblclick=reset
init()
setup()
return {update,resize,reset}
}
