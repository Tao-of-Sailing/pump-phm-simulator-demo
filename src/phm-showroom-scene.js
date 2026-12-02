import * as THREE from 'three';
import {OrbitControls} from '../vendor/OrbitControls.js';
import {Reflector} from '../vendor/Reflector.js';
import {createValvePlate} from './valve-geometry.js';
import {clamp} from './phm-engine.js';

const TAU=Math.PI*2,N=9,R=.98;
export const componentName=key=>key.startsWith('piston-')?key.slice(7)+'号柱塞':key.startsWith('slipper-')?key.slice(8)+'号滑靴':({valve:'配流副',slipper:'滑靴—斜盘',cavitation:'卸荷槽',bearing:'轴承支承',shaft:'传动轴'}[key]||key);
export function severityColor(v){if(v==null)return new THREE.Color('#829399');const stops=[0,.12,.35,.65,1],colors=['#71978a','#44b986','#e8b147','#ee792d','#e44435'];let i=0;while(i<3&&v>stops[i+1])i++;return new THREE.Color(colors[i]).lerp(new THREE.Color(colors[i+1]),clamp((v-stops[i])/(stops[i+1]-stops[i])));}

export function mountShowroomScene(host,onSelect){
 const canvasHost=document.createElement('div');canvasHost.className='ss-webgl';canvasHost.tabIndex=0;canvasHost.setAttribute('aria-label','轴向柱塞泵数字孪生，可拖动旋转、缩放和点击部件');
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.classList.add('ss-leaders');svg.setAttribute('aria-hidden','true');
 const labels=document.createElement('div');labels.className='ss-labels';host.append(canvasHost,svg,labels);
 const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(32,1,.1,150);
 const renderer=new THREE.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance'});
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.setClearColor(0,0);renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=.95;
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;
 canvasHost.append(renderer.domElement);
 const controls=new OrbitControls(camera,renderer.domElement);controls.enableDamping=true;controls.dampingFactor=.075;controls.minDistance=6;controls.maxDistance=20;controls.maxPolarAngle=Math.PI*.49;controls.target.set(.1,2.2,0);
 const resources=new Set(),monitored=new Set(),targets=new Map(),pickables=[],assemblies=[],boreMeshes=[],shoeMeshes=[];
 const textureCanvas=document.createElement('canvas');textureCanvas.width=textureCanvas.height=512;let ctx=textureCanvas.getContext('2d');ctx.fillStyle='#d5d5d5';ctx.fillRect(0,0,512,512);
 for(let y=0;y<512;y++){const shade=195+Math.sin(y*2.1)*12+Math.sin(y*.71)*17;ctx.fillStyle='rgb('+[shade,shade,shade].join(',')+')';ctx.fillRect(0,y,512,1);}
 const brushed=new THREE.CanvasTexture(textureCanvas);brushed.wrapS=brushed.wrapT=THREE.RepeatWrapping;brushed.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());resources.add(brushed);
 const metal=(color='#87959c',roughness=.29,metalness=.94)=>new THREE.MeshStandardMaterial({color,metalness,roughness,roughnessMap:brushed,bumpMap:brushed,bumpScale:.0015,envMapIntensity:1.6});
 const steel=metal(),edge=metal('#b9c4c8',.23),dark=metal('#424c54',.34),bronze=metal('#bba16b',.29,.84),black=new THREE.MeshStandardMaterial({color:'#101b22',roughness:.72,metalness:.35});
 const glass=new THREE.MeshPhysicalMaterial({color:'#9db6c3',roughness:.09,metalness:.08,transparent:true,opacity:.12,clearcoat:1,clearcoatRoughness:.12,depthWrite:false,side:THREE.DoubleSide});
 function own(base){const mat=base.clone();monitored.add(mat);return mat;}
 function group(parent=scene){const g=new THREE.Group();parent.add(g);return g;}
 const machine=group();machine.position.y=2.08;
 const barrel=group(machine),rotor=group(machine),swash=group(machine),valve=group(machine),housing=group(machine),shaft=group(machine),retainer=group(machine);
 function add(geo,mat,parent,key,pos=[0,0,0],shadow=true){const m=new THREE.Mesh(geo,mat);m.position.set(...pos);m.castShadow=shadow;m.receiveShadow=true;parent.add(m);if(key){m.userData.key=key;pickables.push(m);if(!targets.has(key))targets.set(key,[]);targets.get(key).push(m);}return m;}
 const cylinderGeometry=(r,h,segments=64)=>new THREE.CylinderGeometry(r,r,h,segments).rotateZ(-Math.PI/2);
 function cyl(r,h,mat,parent,key,pos=[0,0,0],segments=64){return add(cylinderGeometry(r,h,segments),mat,parent,key,pos);}
 function ringGeo(ro,ri,h,b=.018){
  b=Math.min(b,(ro-ri)/3,h/3);const pts=[[ri,-h/2+b],[ri+b,-h/2],[ro-b,-h/2],[ro,-h/2+b],[ro,h/2-b],[ro-b,h/2],[ri+b,h/2],[ri,h/2-b],[ri,-h/2+b]].map(p=>new THREE.Vector2(...p));
  return new THREE.LatheGeometry(pts,96).rotateZ(-Math.PI/2);
 }
 function ring(ro,ri,h,mat,parent,key,pos=[0,0,0]){return add(ringGeo(ro,ri,h),mat,parent,key,pos);}
 function roundedBox(w,h,d,r=.04){
  const s=new THREE.Shape(),x=-w/2,y=-h/2;s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.quadraticCurveTo(x+w,y,x+w,y+r);s.lineTo(x+w,y+h-r);s.quadraticCurveTo(x+w,y+h,x+w-r,y+h);s.lineTo(x+r,y+h);s.quadraticCurveTo(x,y+h,x,y+h-r);s.lineTo(x,y+r);s.quadraticCurveTo(x,y,x+r,y);
  const g=new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelSegments:2,steps:1,bevelSize:.015,bevelThickness:.015,curveSegments:5});g.translate(0,0,-d/2);return g;
 }
 const box=(w,h,d,mat,parent,pos)=>add(roundedBox(w,h,d),mat,parent,null,pos);
 function bolts(parent,x,r,count=12,size=.065){
  const geos=[cylinderGeometry(size*1.3,.02,24),cylinderGeometry(size,.065,6),cylinderGeometry(size*.48,.006,6)],mats=[dark,edge,black];
  geos.forEach((geo,k)=>{const inst=new THREE.InstancedMesh(geo,mats[k],count),o=new THREE.Object3D();for(let i=0;i<count;i++){let a=i*TAU/count;o.position.set(x+(k===0?0:k===1?.038:.074),r*Math.cos(a),r*Math.sin(a));o.rotation.x=a;o.updateMatrix();inst.setMatrixAt(i,o.matrix);}inst.castShadow=k===1;parent.add(inst);});
 }
 function torus(r,t,mat,parent,pos,segments=64){let g=new THREE.TorusGeometry(r,t,10,segments);g.rotateY(Math.PI/2);return add(g,mat,parent,null,pos,false);}
 // 带倒角的九孔缸体；孔的相位与各柱塞使用同一角度。
 const sh=new THREE.Shape();sh.absarc(0,0,1.33,0,TAU);
 let hole=new THREE.Path();hole.absarc(0,0,.315,0,TAU,true);sh.holes.push(hole);
 for(let i=0;i<N;i++){const a=i*TAU/N,h=new THREE.Path();h.absarc(-R*Math.sin(a),R*Math.cos(a),.221,0,TAU,true);sh.holes.push(h);}
 const barrelGeo=new THREE.ExtrudeGeometry(sh,{depth:1.55,bevelEnabled:true,bevelSegments:2,bevelSize:.012,bevelThickness:.012,curveSegments:40});barrelGeo.rotateY(Math.PI/2);
 // 平滑外圆柱法线，保留孔口与端面的硬边。
 const bp=barrelGeo.attributes.position,bn=barrelGeo.attributes.normal;
 for(let i=0;i<bp.count;i++){const yy=bp.getY(i),zz=bp.getZ(i),r=Math.hypot(yy,zz),nx=bn.getX(i);if(r>1.31&&Math.abs(nx)<.99){const k=Math.sqrt(Math.max(0,1-nx*nx));bn.setXYZ(i,nx,yy/r*k,zz/r*k);}}
 const barrelBody=add(barrelGeo,steel,barrel,'valve',[-.08,0,0]);
 ring(1.335,1.28,.065,dark,barrel,null,[.05,0,0]);ring(1.34,1.28,.065,dark,barrel,null,[1.35,0,0]);
 const rearWear=ring(1.31,.33,.035,own(steel),barrel,'valve',[1.49,0,0]);
 for(const x of [.18,.28,1.14,1.24])torus(1.332,.0045,dark,barrel,[x,0,0]);
 for(let i=0;i<N;i++){
  const a=i*TAU/N,key='piston-'+(i+1),y=R*Math.cos(a),z=R*Math.sin(a);
  const liner=ring(.219,.191,1.53,own(steel),barrel,key,[.70,y,z]);boreMeshes.push(liner);
  const g=group(rotor),rodMat=own(metal('#83b8a1',.21,.83));
  const profile=[[0,0],[.12,0],[.172,.09],[.172,.20],[.181,.23],[.181,2.02],[.184,2.06],[.184,2.30],[.13,2.36],[0,2.36]].map(([r,x])=>new THREE.Vector2(r,x));
  const rod=add(new THREE.LatheGeometry(profile,64).rotateZ(-Math.PI/2),rodMat,g,key);
  ring(.185,.17,.045,edge,g,key,[.27,0,0]);ring(.187,.171,.027,dark,g,key,[.35,0,0]);
  const ball=add(new THREE.SphereGeometry(.182,24,16),edge,g,key,[0,0,0]);
  const shoe=group(machine),sole=ring(.285,.054,.075,own(bronze),shoe,'slipper-'+(i+1));shoeMeshes.push(sole);
  cyl(.19,.082,bronze,shoe,'slipper-'+(i+1),[.07,0,0]);cyl(.055,.092,black,shoe,null,[-.006,0,0],24);torus(.235,.006,dark,shoe,[-.039,0,0]);
  assemblies.push({g,rod,ball,shoe,sole,index:i+1});
 }
 // 花键轴采用阶梯车削外形，轴承含滚动体和保持架。
 const shaftProfile=[[-4.02,0],[-4.02,.22],[-3.90,.28],[-3.06,.28],[-3.02,.32],[-2.55,.32],[-2.49,.27],[1.62,.27],[1.68,.32],[2.58,.32],[2.68,.27],[3.03,.27],[3.04,0]].map(([x,r])=>new THREE.Vector2(r,x));
 add(new THREE.LatheGeometry(shaftProfile,96).rotateZ(-Math.PI/2),edge,shaft,'shaft');
 const splines=new THREE.InstancedMesh(roundedBox(.76,.055,.07,.012),steel,16),obj=new THREE.Object3D();
 for(let i=0;i<16;i++){let a=i*TAU/16;obj.position.set(-3.52,.285*Math.cos(a),.285*Math.sin(a));obj.rotation.x=a; obj.updateMatrix();splines.setMatrixAt(i,obj.matrix);}shaft.add(splines);
 for(const x of [-3.02,-2.75,2.30,2.62])ring(.37,.27,.055,dark,shaft,'shaft',[x,0,0]);
 function bearing(x){
  ring(.79,.63,.23,steel,housing,'bearing',[x,0,0]);ring(.435,.325,.27,own(steel),housing,'bearing',[x,0,0]);
  const balls=new THREE.InstancedMesh(new THREE.SphereGeometry(.098,14,10),edge,12),ob=new THREE.Object3D();for(let i=0;i<12;i++){const a=i*TAU/12;ob.position.set(x-.02,.537*Math.cos(a),.537*Math.sin(a));ob.updateMatrix();balls.setMatrixAt(i,ob.matrix);}housing.add(balls);
  torus(.55,.022,bronze,housing,[x-.135,0,0]);torus(.55,.022,bronze,housing,[x+.135,0,0]);
 }
 bearing(-2.82);bearing(2.39);
 // 左侧固定斜盘，右侧固定配流盘。旋转组仅包含轴、缸体、柱塞公转与回程盘。
 ring(1.30,.38,.19,dark,swash,'slipper');ring(1.28,.38,.045,own(bronze),swash,'slipper',[.116,0,0]);
 bolts(swash,.14,1.17,9,.045);
 const retainerShape=new THREE.Shape();retainerShape.absarc(0,0,1.19,0,TAU);let centerHole=new THREE.Path();centerHole.absarc(0,0,.38,0,TAU,true);retainerShape.holes.push(centerHole);
 for(let i=0;i<N;i++){let a=i*TAU/N,h=new THREE.Path();h.absarc(-R*Math.sin(a),R*Math.cos(a),.235,0,TAU,true);retainerShape.holes.push(h);}
 let rg=new THREE.ExtrudeGeometry(retainerShape,{depth:.055,bevelEnabled:true,bevelSize:.004,bevelThickness:.004,bevelSegments:1,curveSegments:24});rg.rotateY(Math.PI/2);add(rg,steel,retainer,null);
 const vm=createValvePlate({radius:1.37,inner:.79,outer:1.15,orbit:R,bottom:0,thickness:.14,materials:{body:own(bronze),low:metal('#286f76',.3,.5),high:metal('#b3734e',.3,.7),groove:own(bronze)}});
 vm.group.rotation.z=-Math.PI/2;valve.add(vm.group);vm.body.forEach(m=>{m.userData.key='valve';pickables.push(m);targets.get('valve').push(m);});
 for(const {mesh:m} of vm.grooves){m.material=own(bronze);m.userData.key='cavitation';pickables.push(m);if(!targets.has('cavitation'))targets.set('cavitation',[]);targets.get('cavitation').push(m);}
 for(const x of [-2.80,2.35]){
  ring(1.53,1.23,.24,steel,housing,null,[x,0,0]);ring(1.56,1.49,.045,edge,housing,null,[x-.15,0,0]);bolts(housing,x-.16,1.39,14,.063);
  for(let i=0;i<4;i++){let a=i*Math.PI/2+.5,ob=box(.19,.15,.60,steel,housing,[x,1.02*Math.cos(a),1.02*Math.sin(a)]);ob.rotation.x=a-Math.PI/2;}
 }
 const shellGeo=new THREE.CylinderGeometry(1.535,1.535,5.12,96,1,true,-.38,TAU*.84).rotateZ(-Math.PI/2);
 const shell=add(shellGeo,glass,housing,null,[-.22,0,0],false);
 for(const x of [-2.59,2.14])ring(1.54,1.49,.075,glass,housing,null,[x,0,0]);
 const rimLines=new THREE.LineSegments(new THREE.EdgesGeometry(shellGeo,28),new THREE.LineBasicMaterial({color:'#94bdcf',transparent:true,opacity:.18}));rimLines.position.copy(shell.position);housing.add(rimLines);
 for(const x of [-2.82,2.35]){
  const sh=new THREE.Shape(),a=1.64,r=.20;sh.moveTo(-a+r,-a);sh.lineTo(a-r,-a);sh.quadraticCurveTo(a,-a,a,-a+r);sh.lineTo(a,a-r);sh.quadraticCurveTo(a,a,a-r,a);sh.lineTo(-a+r,a);sh.quadraticCurveTo(-a,a,-a,a-r);sh.lineTo(-a,-a+r);sh.quadraticCurveTo(-a,-a,-a+r,-a);
  const cut=new THREE.Path();cut.absarc(0,0,1.23,0,TAU,true);sh.holes.push(cut);for(const y of [-1.35,1.35])for(const z of [-1.35,1.35]){const h=new THREE.Path();h.absarc(y,z,.065,0,TAU,true);sh.holes.push(h);}
  const geo=new THREE.ExtrudeGeometry(sh,{depth:.16,bevelEnabled:true,bevelSize:.025,bevelThickness:.025,bevelSegments:2,curveSegments:40});geo.rotateY(Math.PI/2);const panel=add(geo,glass,housing,null,[x,0,0],false);
  const outline=new THREE.LineSegments(new THREE.EdgesGeometry(geo,35),new THREE.LineBasicMaterial({color:'#b4d2df',transparent:true,opacity:.23}));outline.position.copy(panel.position);housing.add(outline);
 }
 // 壳体纵向筋、安装脚和三个实际空间油口。
 for(const a of [Math.PI*.85,Math.PI*1.25]){let o=box(4.8,.09,.12,steel,housing,[-.2,1.48*Math.cos(a),1.48*Math.sin(a)]);o.rotation.x=a;}
 for(const x of [-2.8,2.35]){
  box(.50,.55,.60,steel,housing,[x,-1.42,-.65]);box(.50,.55,.60,steel,housing,[x,-1.42,.65]);
  box(1.15,.13,2.10,steel,housing,[x,-1.79,0]);
  for(const z of [-.87,.87]){const head=cyl(.09,.10,edge,housing,null,[x,-1.68,z],6);head.rotation.z=Math.PI/2;const washer=cyl(.14,.025,dark,housing,null,[x,-1.735,z],32);washer.rotation.z=Math.PI/2;}
 }
 for(const [x,z,r] of [[-1.8,-.45,.19],[1.83,-.32,.23],[.65,-.55,.14]]){
  const port=group(housing);port.position.set(x,1.39,z);port.rotation.z=Math.PI/2;
  ring(r*1.65,r,.15,steel,port,null);ring(r*1.44,r,.25,edge,port,null,[.16,0,0]);ring(r*1.48,r*1.04,.035,dark,port,null,[.295,0,0]);
  for(let t=.04;t<.27;t+=.04)torus(r*1.39,.007,dark,port,[t,0,0]);
 }
 for(const x of [-1.95,1.95]){const eye=ring(.15,.09,.08,steel,housing,null,[x,1.65,.3]);eye.rotation.y=Math.PI/2;}
 // 真实展台及低强度平面反射，不把概念泵图片贴进场景。
 box(8.9,.24,4.05,metal('#35434b',.35,.75),scene,[0,.08,0]);box(8.95,.045,4.1,edge,scene,[0,-.065,0]);
 for(const x of [-3.8,3.8])for(const z of [-1.6,1.6])box(.42,.12,.42,black,scene,[x,-.15,z]);
 const mirrorShader={...Reflector.ReflectorShader,fragmentShader:Reflector.ReflectorShader.fragmentShader.replace('vec4 base = texture2DProj( tDiffuse, vUv );', 'vec2 uv=vUv.xy/vUv.w;vec4 base=texture2D(tDiffuse,uv)*.4; base+=texture2D(tDiffuse,uv+vec2(.0018,0.))*.15; base+=texture2D(tDiffuse,uv-vec2(.0018,0.))*.15; base+=texture2D(tDiffuse,uv+vec2(0.,.0018))*.15; base+=texture2D(tDiffuse,uv-vec2(0.,.0018))*.15;').replace('vec4( blendOverlay( base.rgb, color ), 1.0 )','vec4(mix(vec3(.019,.028,.035),base.rgb*.25,.65),.42)')};
 const mirror=new Reflector(new THREE.PlaneGeometry(100,100),{textureWidth:1024,textureHeight:512,multisample:0,clipBias:.003,shader:mirrorShader});mirror.material.transparent=true;mirror.material.depthWrite=false;mirror.rotation.x=-Math.PI/2;mirror.position.y=-.225;scene.add(mirror);
 const mirrorRender=mirror.onBeforeRender;let renderIndex=0;mirror.onBeforeRender=(...a)=>{if(renderIndex%3===0||viewMoving)mirrorRender.apply(mirror,a);};
 const shadowPlane=new THREE.Mesh(new THREE.PlaneGeometry(100,100),new THREE.ShadowMaterial({color:'#000000',opacity:.30}));shadowPlane.rotation.x=-Math.PI/2;shadowPlane.position.y=-.222;shadowPlane.receiveShadow=true;scene.add(shadowPlane);
 // 高动态范围摄影棚反射：亮软箱实际进入PMREM，金属不再依赖平涂颜色。
 const environment=new THREE.Scene(),room=new THREE.Mesh(new THREE.BoxGeometry(30,18,30),new THREE.MeshBasicMaterial({color:new THREE.Color(.14,.18,.22),side:THREE.BackSide}));environment.add(room);
 for(const [pos,size,power,color] of [
 [[0,8,2],[16,.1,8],5,'#f0f5ff'],[[-8,3,5],[.1,7,7],3,'#c5e0f5'],[[6,4,-5],[.1,6,9],4,'#ffe8ce'],[[0,4,-10],[9,2,.1],2,'#e1ecf3'],[[3,3,9],[2,5,.1],3,'#c6d7e6']]){
  const c=new THREE.Color(color).multiplyScalar(power);const m=new THREE.Mesh(new THREE.BoxGeometry(...size),new THREE.MeshBasicMaterial({color:c}));m.position.set(...pos);environment.add(m);
 }
 const pmrem=new THREE.PMREMGenerator(renderer);const envTarget=pmrem.fromScene(environment,.04,.1,60);scene.environment=envTarget.texture;scene.environmentIntensity=.78;pmrem.dispose();environment.traverse(o=>{o.geometry?.dispose();o.material?.dispose();});
 scene.add(new THREE.HemisphereLight(0xc5d9e8,0x111923,.65));
 const keyLight=new THREE.DirectionalLight(0xf1f4ff,2.0);keyLight.position.set(-3.5,8,5);keyLight.castShadow=true;keyLight.shadow.mapSize.set(2048,2048);Object.assign(keyLight.shadow.camera,{left:-7,right:7,top:6,bottom:-5,near:1,far:22});keyLight.shadow.normalBias=.035;keyLight.shadow.bias=-.00015;scene.add(keyLight);
 const fill=new THREE.DirectionalLight(0xb8daf2,.85);fill.position.set(5,3,6);scene.add(fill);
 const rim=new THREE.DirectionalLight(0xffdec0,1.45);rim.position.set(3,6,-5);scene.add(rim);
 let current=null,selected='piston-3',exploded=.18,opacity=.12,rotating=!matchMedia('(prefers-reduced-motion: reduce)').matches,theta=-.40,alive=true,labelsVisible=true,viewMoving=false,targetCamera=null,targetLook=null,held=false,lastShadow=0;
 const cameras={overview:[-5.1,4.2,10.7],valve:[5.8,4.1,7.5],piston:[-1.4,3.6,8.0],slipper:[-6.8,4.0,6.1],reset:[-5.1,4.2,10.7]};
 camera.position.set(...cameras.overview);camera.zoom=1.22;camera.updateProjectionMatrix();controls.update();
 const labelKeys=['piston-3','piston-4','valve'],tagMap=new Map();
 for(const key of labelKeys){const b=document.createElement('button');b.type='button';b.className='ss-part-label';b.dataset.ssPart=key;b.textContent=componentName(key);b.onclick=()=>select(key,true);labels.append(b);const g=document.createElementNS(svg.namespaceURI,'g'),l=document.createElementNS(svg.namespaceURI,'path'),dot=document.createElementNS(svg.namespaceURI,'circle');dot.setAttribute('r','3.5');g.append(l,dot);svg.append(g);tagMap.set(key,{button:b,line:l,dot,group:g});}
 // 背面扩壳仅描绘部件边界；深度测试保留真实遮挡，不给整个模型铺发光色。
 const alarmEdges=[];
 for(const meshes of targets.values())for(const m of meshes)if(monitored.has(m.material)){
  const outline=new THREE.Mesh(m.geometry,new THREE.MeshBasicMaterial({color:'#f7b845',side:THREE.BackSide,transparent:true,opacity:.85,depthWrite:false,toneMapped:false}));
  outline.scale.set(1.004,1.10,1.10);outline.visible=false;m.add(outline);alarmEdges.push({mesh:m,outline});
 }
 function monitoredTarget(key){return targets.get(key)?.find(m=>monitored.has(m.material))||targets.get(key)?.[0];}
 function select(key,notify=false){if(!targets.has(key))return;selected=key;tagMap.forEach(({button},k)=>button.setAttribute('aria-pressed',String(k===key)));if(notify)onSelect(key);}
 function update(frame){current=frame;
  for(const [key,meshes] of targets){let severity=null;if(frame.wear){if(key.startsWith('piston-'))severity=frame.wear.pistons[Number(key.slice(7))-1]?.severity;else if(key.startsWith('slipper-')){const i=Number(key.slice(8))-1;severity=frame.mode==='simulation'&&frame.wear.pistons[2].severity>.1?(i===2?frame.wear.slipper:i===3?frame.wear.slipper*.65:.04):frame.wear.slipper;}else severity=frame.wear[key];}
   for(const m of meshes)if(monitored.has(m.material)){m.material.color.copy(severityColor(severity));m.userData.severity=severity;}
  }
 }
 function dynamics(){
  const beta=(current?.condition?.swash_angle_deg??14)*Math.PI/180,e=exploded,swashX=-2.11-e*.45;
  swash.position.x=swashX;swash.rotation.z=-beta;barrel.rotation.x=theta;barrel.position.x=e*.35;shaft.rotation.x=theta;valve.position.x=1.525+e*1.7;
  retainer.position.x=swashX+.34/Math.cos(beta);retainer.rotation.set(theta,0,-beta,'ZXY');
  assemblies.forEach((a,i)=>{const angle=theta+i*TAU/N,y=R*Math.cos(angle),z=R*Math.sin(angle),shoeY=y+.18*Math.sin(beta),shoeX=swashX+.176/Math.cos(beta)+shoeY*Math.tan(beta),ballX=shoeX+.18*Math.cos(beta);
   a.g.position.set(ballX+e*.35,y,z);a.shoe.position.set(shoeX+e*.35,shoeY,z);a.shoe.rotation.z=-beta;
  });
 }
 function anchor(key){if(key.startsWith('piston-')){const a=assemblies[Number(key.slice(7))-1];return a.g.localToWorld(new THREE.Vector3(.80,0,0));}return new THREE.Box3().setFromObject(monitoredTarget(key)).getCenter(new THREE.Vector3());}
 function projectLabels(){
  if(!labelsVisible)return;const rect=host.getBoundingClientRect(),w=rect.width,h=rect.height;svg.setAttribute('viewBox','0 0 '+w+' '+h);
  const positions=w>1000?[[.43,.18],[.48,.78],[.73,.25]]:w>650?[[.37,.10],[.50,.76],[.73,.20]]:[[.25,.05],[.75,.05],[.72,.85]];
  const alarm=host.parentElement.querySelector('.ss-alarm')?.getBoundingClientRect(),safeTop=alarm?Math.max(0,alarm.bottom-rect.top+8):0;
  let i=0;for(const [key,t] of tagMap){const p=anchor(key).project(camera),point={x:(p.x+1)*w/2,y:(1-p.y)*h/2},pos=positions[i++];t.button.style.left=(pos[0]*w)+'px';t.button.style.top=Math.max(pos[1]*h,key==='piston-4'?0:safeTop)+'px';
   const b=t.button.getBoundingClientRect(),bx=b.left-rect.left+b.width/2,by=b.top-rect.top+b.height/2;const elbow=(by+point.y)/2;
   t.line.setAttribute('d','M'+bx+','+by+' L'+(point.x+(bx-point.x)*.25)+','+elbow+' L'+point.x+','+point.y);t.dot.setAttribute('cx',point.x);t.dot.setAttribute('cy',point.y);
   const v=current?.wear?(key==='valve'?current.wear.valve:current.wear.pistons[Number(key.slice(7))-1]?.severity):null,color=v!=null?severityColor(v).getStyle():'#8fa4af';t.group.style.color=color;t.button.style.setProperty('--part-color',color);
  }
 }
 function layout(){const r=host.getBoundingClientRect();if(!r.width||!r.height)return;renderer.setSize(r.width,r.height,false);camera.aspect=r.width/r.height;camera.zoom=r.width<700?.47:r.width<1200?1.0:1.22;camera.updateProjectionMatrix();renderer.shadowMap.needsUpdate=true;}
 const resize=new ResizeObserver(layout);resize.observe(host);layout();
 let down=null;const pointerDown=e=>{down=[e.clientX,e.clientY];held=true;targetCamera=null;targetLook=null;},pointerUp=e=>{held=false;if(!down||Math.hypot(e.clientX-down[0],e.clientY-down[1])>5)return;const r=renderer.domElement.getBoundingClientRect(),p=new THREE.Vector2((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1),ray=new THREE.Raycaster();ray.setFromCamera(p,camera);let hit=ray.intersectObjects(pickables,false)[0];if(hit)select(hit.object.userData.key,true);};
 renderer.domElement.addEventListener('pointerdown',pointerDown);renderer.domElement.addEventListener('pointerup',pointerUp);
 let raf,last=0,frames=0,started=performance.now(),fps=0;
 function render(now){if(!alive)return;raf=requestAnimationFrame(render);const dt=Math.min(.05,(now-last)/1000||0);last=now;renderIndex++;
  if(rotating&&!document.hidden)theta+=dt*.12;
  viewMoving=!!targetCamera||!!targetLook||held;if(targetCamera){camera.position.lerp(targetCamera,.09);if(camera.position.distanceTo(targetCamera)<.01)targetCamera=null;}
  if(targetLook){controls.target.lerp(targetLook,.09);if(controls.target.distanceTo(targetLook)<.01)targetLook=null;}
  controls.update();dynamics();scene.updateMatrixWorld(true);projectLabels();
  if(now-lastShadow>220||viewMoving){renderer.shadowMap.needsUpdate=true;lastShadow=now;}
  for(const mesh of pickables)if(monitored.has(mesh.material))mesh.material.emissive.copy(mesh.material.color).multiplyScalar(mesh.userData.severity>=.2?.075:0);
  for(const {mesh,outline} of alarmEdges){const abnormal=mesh.userData.severity>=.2;outline.visible=abnormal||mesh.userData.key===selected;outline.material.color.set(abnormal?'#f7b845':'#a5c7da');}
  renderer.render(scene,camera);frames++;if(now-started>1000){fps=frames*1000/(now-started);frames=0;started=now;}
 }
 select(selected);raf=requestAnimationFrame(render);
 return {
  update,select,view:key=>{targetCamera=new THREE.Vector3(...(cameras[key]||cameras.overview));targetLook=new THREE.Vector3(.1,2.2,0);},
  focus:key=>{if(!targets.has(key))return;select(key);targetLook=anchor(key);const preset=key.startsWith('piston-')?'piston':key==='slipper'?'slipper':key==='valve'||key==='cavitation'?'valve':'overview';targetCamera=new THREE.Vector3(...cameras[preset]).sub(new THREE.Vector3(0,1.65,0)).normalize().multiplyScalar(8).add(targetLook);},
  explode:v=>{exploded=clamp(v);renderer.shadowMap.needsUpdate=true;},opacity:v=>{opacity=clamp(v);glass.opacity=opacity;glass.depthWrite=opacity>.8;},rotate:v=>rotating=v,
  labels:v=>{labelsVisible=v;labels.hidden=!v;svg.style.visibility=v?'visible':'hidden';},
  setLocale:(nameFn,ariaLabel)=>{if(ariaLabel)canvasHost.setAttribute('aria-label',ariaLabel);if(nameFn)tagMap.forEach(({button},k)=>{button.textContent=nameFn(k);});},
  inspect:()=>({selected,explode:exploded,opacity,rotating,theta,fps,camera:camera.position.toArray(),lookAt:controls.target.toArray(),zoom:camera.zoom,calls:renderer.info.render.calls,triangles:renderer.info.render.triangles,highlighted:[...new Set(alarmEdges.filter(({mesh,outline})=>outline.visible&&mesh.userData.severity>=.2).map(({mesh})=>mesh.userData.key))],
   pistons:assemblies.map((a,i)=>({index:i+1,material:a.rod.material.uuid,rgb:a.rod.material.color.toArray(),boreMaterial:boreMeshes[i].material.uuid,boreRGB:boreMeshes[i].material.color.toArray(),ball:a.g.getWorldPosition(new THREE.Vector3()).toArray(),shoe:a.shoe.getWorldPosition(new THREE.Vector3()).toArray()})),
   anchors:[...tagMap].map(([key,t])=>{const p=anchor(key).project(camera),r=host.getBoundingClientRect();return {key,x:(p.x+1)*r.width/2,y:(1-p.y)*r.height/2,drawnX:Number(t.dot.getAttribute('cx')),drawnY:Number(t.dot.getAttribute('cy'))};}),valveAngle:valve.rotation.x,swashAngle:swash.rotation.z,barrelAngle:barrel.rotation.x}),
  dispose:()=>{alive=false;cancelAnimationFrame(raf);resize.disconnect();controls.dispose();renderer.domElement.removeEventListener('pointerdown',pointerDown);renderer.domElement.removeEventListener('pointerup',pointerUp);mirror.dispose();envTarget.dispose();
   const gs=new Set(),ms=new Set();scene.traverse(o=>{if(o.geometry)gs.add(o.geometry);if(o.material)(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>ms.add(m));});gs.forEach(g=>g.dispose());ms.forEach(m=>m.dispose());resources.forEach(t=>t.dispose());renderer.dispose();renderer.forceContextLoss();host.replaceChildren();}
 };
}

