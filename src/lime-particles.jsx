import React,{useEffect,useRef,useState} from 'react';
import * as THREE from 'three';
// Real GPU-rendered particle morphs, with a local Canvas fallback.
export function LimeParticleField({performance,motion,fallback}) {
 const host=useRef(null),target=useRef(0),[mode,S]=useState(0),[failed,F]=useState(false);
 const staticMode=performance==='lite'||motion!=='full';
 useEffect(()=>{if(staticMode||failed)return;const el=host.current;if(!el)return;const media=matchMedia('(prefers-reduced-motion: reduce)');if(media.matches){F(true);return}
 let renderer;try{renderer=new THREE.WebGLRenderer({alpha:true,antialias:false,powerPreference:performance==='full'?'high-performance':'low-power'})}catch{F(true);return}
 const n=performance==='full'?18000:9000,scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(45,1,.1,100),g=new THREE.BufferGeometry(),a=new Float32Array(n*3),b=new Float32Array(n*3),c=new Float32Array(n*3),seed=new Float32Array(n);
 renderer.setPixelRatio(Math.min(devicePixelRatio||1,performance==='full'?1.5:1.2));el.appendChild(renderer.domElement);renderer.domElement.setAttribute('aria-hidden','true');
 for(let i=0;i<n;i++){const q=(i+.5)/n,z=2*q-1,t=i*2.399963,r=1.18+.13*Math.sin(i*13.7),s=Math.sqrt(1-z*z),j=i*3;a[j]=r*s*Math.cos(t);a[j+1]=r*z;a[j+2]=r*s*Math.sin(t);const d=Math.sqrt(q)*1.65,ang=d*4.6+(i%3)*2.094+.35*Math.sin(i*19.1);b[j]=d*Math.cos(ang);b[j+1]=d*Math.sin(ang)*.48+.07*Math.sin(i*3);b[j+2]=d*Math.sin(ang)*.7;const side=i%2?1:-1,rr=.88+.11*Math.sin(t*7)*Math.cos(z*17);c[j]=side*.52+rr*s*Math.cos(t)*.62;c[j+1]=rr*z*1.12;c[j+2]=rr*s*Math.sin(t);seed[i]=q}
 g.setAttribute('position',new THREE.BufferAttribute(a,3));g.setAttribute('galaxy',new THREE.BufferAttribute(b,3));g.setAttribute('neural',new THREE.BufferAttribute(c,3));g.setAttribute('seed',new THREE.BufferAttribute(seed,1));
 const u={time:{value:0},morph:{value:0},pointer:{value:new THREE.Vector2(99,99)},ratio:{value:renderer.getPixelRatio()}};
 const mat=new THREE.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,vertexShader:[
 'attribute vec3 galaxy;attribute vec3 neural;attribute float seed;uniform float time;uniform float morph;uniform vec2 pointer;uniform float ratio;varying vec3 col;varying float alpha;',
 'void main(){vec3 p=mix(position,galaxy,smoothstep(0.,1.,morph));p=mix(p,neural,smoothstep(1.,2.,morph));p*=1.+.04*sin(time*.9+seed*9.);p+=.04*vec3(sin(p.y*5.+time),cos(p.z*5.+time*.7),sin(p.x*4.-time));vec4 mv=modelViewMatrix*vec4(p,1.);vec4 clip=projectionMatrix*mv;vec2 delta=clip.xy/clip.w-pointer;float f=exp(-dot(delta,delta)*15.);clip.xy+=normalize(delta+vec2(.0001))*f*.11*clip.w;gl_Position=clip;gl_PointSize=clamp((3.5+seed*3.)*ratio/-mv.z,1.,3.);col=mix(vec3(.35,.53,.025),vec3(.78,1.,.18),smoothstep(-1.3,1.3,p.y));alpha=.18+seed*.44+f*.35;}'
 ].join('\n'),fragmentShader:'varying vec3 col;varying float alpha;void main(){float d=length(gl_PointCoord-.5)*2.;float glow=exp(-d*d*4.)*(1.-smoothstep(.65,1.,d));gl_FragColor=vec4(col,glow*alpha);}'});
 const points=new THREE.Points(g,mat);scene.add(points);camera.position.z=4.8;
 const pointer=new THREE.Vector2(99,99);let visible=true,frame=0,previous=0;
 const resize=()=>{if(!el.clientWidth||!el.clientHeight)return;renderer.setSize(el.clientWidth,el.clientHeight,false);camera.aspect=el.clientWidth/el.clientHeight;camera.position.z=camera.aspect<1?5.6:4.8;camera.updateProjectionMatrix()};
 const move=e=>{const r=el.getBoundingClientRect();if(r.width&&r.height)pointer.set((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2)};const leave=()=>pointer.set(99,99);
 const lost=e=>{e.preventDefault();F(true)};renderer.domElement.addEventListener('webglcontextlost',lost);el.addEventListener('pointermove',move,{passive:true});el.addEventListener('pointerleave',leave);el.addEventListener('pointerup',leave);
 const ro=new ResizeObserver(resize);ro.observe(el);const io=new IntersectionObserver(([e])=>{visible=e.isIntersecting});io.observe(el);resize();
 const draw=t=>{frame=requestAnimationFrame(draw);if(!visible||document.hidden||media.matches)return;if(performance!=='full'&&t-previous<25)return;previous=t;u.time.value=t*.001;u.morph.value+=(target.current-u.morph.value)*.05;u.pointer.value.lerp(pointer,.12);points.rotation.y=Math.sin(t*.00022)*.4;points.rotation.z=Math.sin(t*.00016)*.12;renderer.render(scene,camera)};
 frame=requestAnimationFrame(draw);return()=>{cancelAnimationFrame(frame);ro.disconnect();io.disconnect();el.removeEventListener('pointermove',move);el.removeEventListener('pointerleave',leave);el.removeEventListener('pointerup',leave);renderer.domElement.removeEventListener('webglcontextlost',lost);scene.remove(points);g.dispose();mat.dispose();renderer.dispose();renderer.domElement.remove()};
 },[performance,motion,failed,staticMode]);
 if(staticMode||failed)return fallback;
 return <><div className="precision-gpu-field" ref={host}/><div className="precision-particle-modes" aria-label="Intelligence visual formation">{['Orb','Galaxy','Neural'].map((n,i)=><button type="button" key={n} aria-pressed={mode===i} onClick={()=>{target.current=i;S(i)}}>{n}</button>)}</div></>
}
