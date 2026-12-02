import * as THREE from 'three';
// 教学几何：固定平面配流盘，窗口贯通，过渡槽只切入上层。
export function createValvePlate({radius=1.43,inner=.78,outer=1.10,orbit=.94,bottom=0,thickness=.16,grooveDepth=.045,materials}){
 const group=new THREE.Group(),baseThickness=thickness-grooveDepth;
 const specs=[{start:.32,end:Math.PI-.32,material:materials.low,name:'吸油窗口'},{start:Math.PI+.32,end:2*Math.PI-.32,material:materials.high,name:'排油窗口'}];
 function hole(spec,grooves){let {start,end}=spec,p=new THREE.Path();p.moveTo(outer*Math.cos(start),outer*Math.sin(start));p.absarc(0,0,outer,start,end,false);if(grooves)p.lineTo(orbit*Math.cos(end+.18),orbit*Math.sin(end+.18));p.lineTo(inner*Math.cos(end),inner*Math.sin(end));p.absarc(0,0,inner,end,start,true);if(grooves)p.lineTo(orbit*Math.cos(start-.18),orbit*Math.sin(start-.18));p.closePath();return p}
 function plateShape(grooves){let s=new THREE.Shape();s.absarc(0,0,radius,0,Math.PI*2,false);let center=new THREE.Path();center.absarc(0,0,.31,0,Math.PI*2,true);s.holes.push(center,...specs.map(x=>hole(x,grooves)));return s}
 function extruded(shape,height,y,material){let geo=new THREE.ExtrudeGeometry(shape,{depth:height,bevelEnabled:false,curveSegments:48});geo.rotateX(-Math.PI/2);let m=new THREE.Mesh(geo,material);m.position.y=y;group.add(m);return m}
 const body=[extruded(plateShape(false),baseThickness,bottom,materials.body),extruded(plateShape(true),grooveDepth,bottom+baseThickness,materials.body)];
 const windows=specs.map(spec=>{let p=hole(spec,false),shape=new THREE.Shape(p.getPoints(96));let geo=new THREE.ShapeGeometry(shape);geo.rotateX(-Math.PI/2);let m=new THREE.Mesh(geo,spec.material);m.position.y=bottom+.004;group.add(m);return {mesh:m,name:spec.name}});
 const grooves=[];for(const [j,spec] of specs.entries())for(const side of ['start','end']){let a=side==='start'?spec.start:spec.end,t=side==='start'?a-.18:a+.18;let shape=new THREE.Shape();shape.moveTo(inner*Math.cos(a),inner*Math.sin(a));shape.lineTo(outer*Math.cos(a),outer*Math.sin(a));shape.lineTo(orbit*Math.cos(t),orbit*Math.sin(t));shape.closePath();let geo=new THREE.ShapeGeometry(shape);geo.rotateX(-Math.PI/2);let m=new THREE.Mesh(geo,materials.groove);m.position.y=bottom+baseThickness+.001;group.add(m);grooves.push({mesh:m,kind:j===0&&side==='start'?'卸荷槽':'过渡槽',tipAngle:t,side:spec.name})}
 return {group,body,windows,grooves,top:bottom+thickness,orbit};
}
