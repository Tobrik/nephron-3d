import * as T from 'three'
import parts from './sculpt.json'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
export const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z), PI=Math.PI, TAU=PI*2, {sin,cos,abs,pow,sqrt}=Math
let seed=36024
export const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
export const rng=(a,b)=>a+(b-a)*rand()
export function group(p){let o=new T.Group();if(p)p.add(o);return o}
export function mesh(p,geo,m,x=0,y=0,z=0){
 let o=new T.Mesh(geo,m);p.add(o);o.position.set(x,y,z);return o
}
const sphere=new T.SphereGeometry(1,36,24)
export function orb(p,m,x,y,z,a,b=a,c=a){let o=mesh(p,sphere,m,x,y,z);o.scale.set(a,b,c);return o}
export function spline(pts){return new T.CatmullRomCurve3(pts.map(p=>Array.isArray(p)?V(...p):p))}
export function pipe(p,m,pts,r,n=48,sides=16){
 let curve=Array.isArray(pts)?spline(pts):pts, geom=new T.TubeGeometry(curve,n,typeof r==='number'?r:1,sides,false)
 if(typeof r!=='number'){
  let pos=geom.attributes.position
  for(let i=0;i<=n;i++){let t=i/n,a=curve.getPointAt(t),j=t*(r.length-1),k=Math.floor(j),d=T.MathUtils.lerp(r[k],r[Math.min(r.length-1,k+1)],j-k)
  for(let b=0;b<=sides;b++){let l=i*(sides+1)+b,v=V().fromBufferAttribute(pos,l).sub(a).multiplyScalar(d).add(a);pos.setXYZ(l,v.x,v.y,v.z)}}
  geom.computeVertexNormals()
 }
 let o=mesh(p,geom,m);o.curve=curve;return o
}
export function batch(p){
 let groups=new Map()
 for(let o of [...p.children]){if(!o.isMesh)continue
 let a=groups.get(o.material)||[]; a.push(o);groups.set(o.material,a)}
 for(let [m,os] of groups){if(os.length<2)continue;let geos=os.map(o=>{o.updateMatrix();p.remove(o);let g=o.geometry.clone().applyMatrix4(o.matrix);return g})
 let g=mergeGeometries(geos);mesh(p,g,m);for(let ge of geos)ge.dispose()}
}
export function shader(hex,gloss=.4,texture=0,opacity=1,rim=1){
 let mat=new T.ShaderMaterial({
 uniforms:{dye:{value:new T.Color(hex)},gloss:{value:gloss},tex:{value:texture},alpha:{value:opacity},rim:{value:rim}},
 side:T.DoubleSide,transparent:opacity<1,depthWrite:opacity>=1,
 vertexShader:`
 varying vec3 n,p,v;
 void main(){
 p=position;
 vec4 pt=modelViewMatrix*vec4(position,1.);
 n=normalize(normalMatrix*normal);
 v=-pt.xyz;
 gl_Position=projectionMatrix*pt;}
 `,
 fragmentShader:`
 uniform vec3 dye;
 uniform float gloss,tex,alpha,rim;
 varying vec3 n,p,v;
 float hash(vec3 a){a=fract(a*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
 float noise(vec3 p){vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
 return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z);}
 float sat(float a){return clamp(a,0.,1.);}
 void main(){
 vec3 N=normalize(n),E=normalize(v);if(dot(N,E)<0.)N=-N;
 vec3 L=normalize(vec3(-.61,.86,.49)),L2=normalize(vec3(.86,.2,-.38));
 vec3 alb=dye;
 float f=0.;
 if(tex>0.){
 float w=noise(p*5.4)*.5+noise(p*13.)*.27+noise(p*47.)*.14+noise(p*117.)*.09;
 f=noise(p*140.)-.5;
 alb*=.51+.95*w+f*.24;
 if(tex>1.5){alb*=.82+noise(p*95.)*.38;}
 else{alb=mix(alb,alb*vec3(.48,.20,.35),.58*smoothstep(.54,.73,w));
 vec3 aa=vec3(dFdx(w+.045*f),dFdy(w+.045*f),0.);
 N=normalize(N-aa*.57);}
 }
 vec3 R=reflect(-E,N);
 float nv=sat(dot(N,E)),nl=dot(N,L);
 float edge=pow(1.-nv,3.);
 vec3 subs=alb*vec3(.55,.18,.13)*pow(sat(1.-abs(nl+.2)),2.);
 vec3 c=alb*(vec3(.08,.106,.185)+vec3(1.03,.99,.99)*pow(sat((nl+.35)/1.35),1.6)+vec3(.22,.30,.48)*sat(dot(N,L2)))+subs;
 c+=vec3(.17,.38,.68)*pow(sat(dot(N,L2)),3.)*rim;
 c+=vec3(.63,.27,.19)*pow(sat(dot(N,normalize(vec3(-.92,.28,-.31)))),4.)*rim;
 float h=sat(dot(R,L));
 float h2=sat(dot(R,normalize(vec3(.44,.91,.11))));
 float h3=sat(dot(R,normalize(vec3(-.75,-.46,-.53))));
 c+=gloss*(vec3(1.,.89,.83)*(.22*pow(h,8.)+.87*pow(h,76.)+.66*pow(h,310.))+
 vec3(.43,.75,1.)*(pow(h2,45.)*.7+pow(h3,80.)*.52));
 c+=rim*edge*(.27+.73*abs(N.y))*mix(vec3(1.,.49,.39),vec3(.45,.79,1.),sat(N.x+.35));
 c+=pow(sat(N.y),8.)*vec3(.31,.45,.59)*gloss;
 float a=alpha;
 if(alpha<1.){a=min(1.,alpha+edge*.5+pow(h,40.)*.38);c+=.055;}
 gl_FragColor=vec4(c,a);
 #include <colorspace_fragment>
 }`})
 return mat
}
export const M={
 skin:shader('#bf3034',.32,1),flesh:shader('#f87e61',.08,2),rim:shader('#ffc49a',.35),medulla:shader('#bd3840',.13,2),
 red:shader('#f0373a',.42,0),artery:shader('#e43133',.44,1),blue:shader('#246cca',.52,1),dark:shader('#541120',.13),vein:shader('#15429f',.28),
 gold:shader('#ffb453',.52),ivory:shader('#ffd4a1',.4,1),milk:shader('#ffe5cf',.18),maroon:shader('#7a131d',.25),pink:shader('#fa745c',.3),strand:shader('#ec7a68',.08,0,1,.35),
 water:shader('#3eddff',.8,0,1,.9),ice:shader('#88e1ff',.65,0,.2),glass:shader('#7399c6',.57,0,.095),tint:shader('#3bbbe6',.65,0,.33),gray:shader('#597292',.29,1),darkgray:shader('#263853',.22),
 silver:shader('#cfedff',.84),white:shader('#fff3dc',.6),mint:shader('#51eac9',.43),
}
const buf=Uint8Array.from(atob(BIN),c=>c.charCodeAt(0)).buffer
let off=0
const geo=parts.map(([name,mat,v,i])=>{
 let g=new T.BufferGeometry(),arr=Float32Array.from(new Int16Array(buf,off,v),n=>n/9000);off+=v*2
 g.setAttribute('position',new T.BufferAttribute(arr,3));g.setIndex(new T.BufferAttribute(new Uint16Array(buf,off,i),1));off+=i*2;g.computeVertexNormals();return g})
export function bean(p,mat=M.skin){let g=group(p);for(let i of [0,1])mesh(g,geo[i],mat);return g}
export function renal(){
 let base=group(),cut=group(base),outer=mesh(base,geo[0],M.skin),back=mesh(base,geo[1],M.skin)
 for(let i=2;i<parts.length;i++)mesh(cut,geo[i],M[parts[i][1]])
 let pelvis=group(cut)
 let u=[[.24,.09,.06],[.58,.01,.04],[.86,-.13,.0],[1.06,-.32,-.04],[1.19,-.63,-.12],[1.21,-1.11,-.14],[1.31,-1.88,-.13],[1.37,-2.54,-.03]]
 pipe(base,M.ivory,u,[.31,.25,.163,.108,.09,.085,.084],72,36)
 const foci=[[.43,1.01],[.065,.88],[-.155,.56],[-.34,.21],[-.33,-.24],[-.16,-.65],[.16,-.91],[.48,-1.05]]
 const spans=[[.657,1.163],[1.205,1.701],[1.76,2.30],[2.38,3.076],[3.158,3.804],[3.88,4.458],[4.52,5.078],[5.13,5.585]]
 function xy(t,r){let h=sin(t),l=cos(t);return [(1.53+.085*h)*l*r+.12*h-.91*Math.exp(-(((h-.03)/.312)**2))*Math.max(0,l)**2.15*r,2.19*h*r+.07*l]}
 for(let [i,[x,y]] of foci.entries()){
 let s=Math.sign(y)
 let start=[[.29,.05,.08],[.24,s*.29,.09],[(x+.28)*.52,.69*y,.08],[x,y,.08]]
 pipe(pelvis,M.ivory,start,[.227,.146,.084,.132],32)
 orb(pelvis,M.ivory,x,y,.075,.125,.096,.094)
 const [a,b]=spans[i]
 for(let j=0;j<24;j++){
 let t=a+(b-a)*(.05+.9*(j+rand())/24),[X,Y]=xy(t,.81)
 let v=(t-a)/(b-a)*2-1
 let pts=Array.from({length:14},(_,q)=>{let w=q/13,frac=.06+.86*w;return [x+(X-x)*frac,y+(Y-y)*frac,.055+.085*(.42+.58*frac)*sqrt(1-v*v)+.027*sin(PI*frac)+rng(-.002,.002)]})
 pipe(pelvis,j%4?M.strand:M.pink,pts,rng(.0028,.006),14,5)
 }
 }
 // branching interlobar vessels
 for(let i=1;i<8;i++){
 let t=spans[i][0]-.029
 for(let j=0;j<2;j++){
 let h=t+j*.058,[x,y]=xy(h,.835),[x2,y2]=xy(h,.58),m=j?M.blue:M.red
 let path=[[.74,.263-j*.16,.28+j*.076],[.36,.26*y+.13,.482-j*.053],[x2*.55,y2*.77,.235-j*.028],[x2,y2,.093-j*.02],[x,y,.065]]
 pipe(pelvis,m,path,[.061,.042,.029,.019,.015],38,10)
 for(let d of [-1,1]){
 let arc=Array.from({length:8},(_,n)=>[...xy(h+n*.041*d,.835+j*.021),.058])
 pipe(pelvis,m,arc,[.015,.004],14,8)
 for(let k=1;k<=6;k++){
 let t2=h+k*.041*d
 pipe(pelvis,m,[arc[k],[...xy(t2,.9),.048],[...xy(t2+.015*d,rng(.92,.985)),.027]],[.007,.001],8,5)
 }
 }
 }
 }
 batch(pelvis)
 orb(base,M.ivory,.26,.09,.075,.26,.32,.30);let ports=[
 [[[.4,.19,.30],[.74,.275,.275],[1.21,.48,.1],[1.74,.56,.25],[2.34,.78,.59]],.156,M.artery,M.dark],
 [[[.44,.05,.334],[.85,.086,.34],[1.2,.14,.22],[1.68,.13,.35],[2.42,.33,.71]],.205,M.blue,M.vein]]
 for(let [pts,r,mat,inset] of ports){
 orb(base,mat,...pts[0],r*.96,r,r);let o=pipe(base,mat,pts,r,52,36),q=o.curve.getPoint(1),dir=o.curve.getTangent(1)
 let ring=mesh(base,new T.TorusGeometry(r*.927,.073*r,10,48),mat);ring.position.copy(q);ring.quaternion.setFromUnitVectors(V(0,0,1),dir)
 let inner=mesh(base,new T.CircleGeometry(.911*r,48),inset);inner.position.copy(q);inner.quaternion.copy(ring.quaternion)
 }
 outer.material=shader('#bd3133',.34,1)
 outer.material.uniforms.split={value:-3}
 outer.material.fragmentShader='uniform float split;'+outer.material.fragmentShader.replace('vec3 N=normalize(n)', 'if(p.y>split) discard;vec3 N=normalize(n)').replace('gl_FragColor=vec4(c,a);','c+=vec3(.9,.35,.15)*(1.-smoothstep(.0,.034,abs(p.y-split)));gl_FragColor=vec4(c,a);')
 return {base,cut,outer,back}
}
