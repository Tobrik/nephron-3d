import * as T from 'three'
export function lighting(ren){
 let w=ren.domElement.width,h=ren.domElement.height
 let rt=new T.WebGLRenderTarget(w,h,{depthTexture:new T.DepthTexture(w,h,T.UnsignedIntType),samples:4})
 let quad=new T.Scene(),view=new T.OrthographicCamera(-1,1,1,-1,0,2)
 let post=new T.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{src:{value:rt.texture},zbuf:{value:rt.depthTexture},px:{value:new T.Vector2(1/w,1/h)}},
 vertexShader:`varying vec2 f;void main(){f=uv;gl_Position=vec4(position.xy,0.,1.);}`,
 fragmentShader:`varying vec2 f;uniform sampler2D src;uniform sampler2D zbuf;uniform vec2 px;
 float getZ(vec2 uv){return 40./(40.-texture2D(zbuf,uv).x*39.);}
 float rnd(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711,.005837))));}
 void main(){
 vec4 a=texture2D(src,f);
 if(a.a<0.001){gl_FragColor=vec4(0.);return;}
 float z=getZ(f);float occ=0.;float jitter=rnd(gl_FragCoord.xy);
 vec2 rad=vec2(.5625,1.)*.039;
 vec2 r=vec2(cos(jitter*6.28),sin(jitter*6.28));
 if(z<29.){
 for(int j=1;j<=18;j++){
 float l=(float(j)+jitter)/19.;
 vec2 away=l*l*r*rad;
 float d=z-getZ(f+away);
 float e=z-getZ(f-away);
 float k1=smoothstep(.003,.012+l*l*.13,d)*(1.-smoothstep(.19,.75,d));
 float k2=smoothstep(.003,.012+l*l*.13,e)*(1.-smoothstep(.19,.75,e));
 float fade=smoothstep(.0,.55,abs(d+e)/(.03+abs(d)+abs(e)));
 occ+=fade*(k1+k2);
 r=mat2(-.737,-.675,.675,-.737)*r;
 }
 occ=clamp(occ/36.,0.,.65);
 }
 vec3 c=a.rgb/max(a.a,.001);
 c*=exp(-occ*vec3(3.5,4.9,5.1));
 c=mix(vec3(dot(c,vec3(.2,.68,.12))),c,1.085);
 c=pow(max(c,vec3(.0)),vec3(1.11)) * 1.09;
 c=c*(1.2+.21*c)/(1.1+.36*c);
 gl_FragColor=vec4(c,a.a);
 #include <colorspace_fragment>
 gl_FragColor.rgb*=a.a;
 }`})
 quad.add(new T.Mesh(new T.PlaneGeometry(2,2),post))
 let draw=(sc,cam)=>{ren.setRenderTarget(rt);ren.render(sc,cam);ren.setRenderTarget(null);ren.render(quad,view)}
 draw.update=()=>{rt.setSize(ren.domElement.width,ren.domElement.height)};return draw
}
