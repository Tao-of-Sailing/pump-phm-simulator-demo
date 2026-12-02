// PHM独立演示模型。所有数值为演示设置，不是航空产品标定值。
export const CONFIG=Object.freeze({rpm:3000,pressure:28,angle:14,displacement:44.1/.935/3,flowThreshold:2.15,efficiencyThreshold:85,horizon:750,seed:20261201});
export const SCENARIOS=[
 {id:'healthy',name:'健康基线稳态',summary:'保持健康带，预测窗口内通常不达限。'},
 {id:'valve',name:'配流副渐进磨损',summary:'三阶段演示退化，配流端面成为主要检查部位。'},
 {id:'compound',name:'3／4号柱塞与滑靴并发',summary:'单柱塞独立变化；间隙、相位压力与摩擦副响应联动。'},
 {id:'cavitation',name:'入口低压与磨损耦合',summary:'260 h后入口条件改变，风险升高并加快退化。'}
];
export const LEVELS=['正常','关注','预警','严重'];
export const STATUS_KEYS=['normal','advisory','warning','critical'];
export const clamp=(v,lo=0,hi=1)=>Math.min(hi,Math.max(lo,v));
export const level=v=>v==null?-1:v<.2?0:v<.45?1:v<.75?2:3;
export const fmt=(v,d=2)=>Number.isFinite(v)?v.toLocaleString('zh-CN',{maximumFractionDigits:d}):'—';
const noise=(t,k)=>{let x=Math.sin(t*12.9898+k*78.233+CONFIG.seed)*43758.5453;return (x-Math.floor(x))*2-1;};
const smooth=x=>{x=clamp(x);return x*x*(3-2*x);};
export function wearAt(id,t){
 const u=Math.max(0,t)/680,pistons=Array.from({length:9},(_,i)=>({index:i+1,gap_um:15+.45*Math.sin(i*2),severity:.04}));
 let valve=.04,slipper=.04,cavitation=.03,bearing=.05,damage=.005;
 if(id==='valve'){damage=.45*u+.55*u**3;valve=clamp(.04+.96*damage);slipper=.04+.10*damage;bearing=.05+.08*damage;}
 if(id==='compound'){
  const z=Math.max(0,t)/600;pistons[2]={index:3,gap_um:15+77*z**1.8,severity:clamp(z**1.8)};
  pistons[3]={index:4,gap_um:15+43*z**1.8,severity:clamp(43/77*z**1.8)};
  slipper=clamp(.8*z**1.6);valve=.06+.14*z;damage=.68*z**2.2+.32*z**1.6;bearing=.07+.15*z;
 }
 if(id==='cavitation'){const a=Math.max(0,t-260)/250;cavitation=.03+.97*smooth((t-260)/100);damage=.25*u+.9*a**1.8;valve=clamp(.05+.8*damage);slipper=clamp(.04+.65*damage);bearing=.05+.16*damage;}
 if(id==='healthy'){damage=.005+.004*Math.sin(t/60);pistons.forEach((p,i)=>p.gap_um=15+.7*Math.sin(t/100+i));}
 return {valve:clamp(valve),slipper:clamp(slipper),cavitation:clamp(cavitation),bearing:clamp(bearing),damage:Math.max(0,damage),pistons};
}
function quantities(id,t){
 const wear=wearAt(id,t),rpm=CONFIG.rpm*(1+.0015*Math.sin(t/17)),qth=CONFIG.displacement*rpm/1000;
 const caseFlow=.9+1.25*wear.damage,efficiency=93.5-8.5*wear.damage;
 const output=qth*efficiency/100,otherLoss=qth-output-caseFlow;
 return {wear,rpm,qth,caseFlow,efficiency,output,otherLoss};
}
const makeSensor=(key,name,value,unit,baseline,severity,note,extra={})=>({key,name,value,unit,baseline,severity:clamp(severity),status:STATUS_KEYS[level(clamp(severity))],note,quality:'simulation',...extra});
export function snapshot(id,t){
 t=clamp(Number(t)||0,0,750);const q=quantities(id,t),w=q.wear;
 const inlet=id==='cavitation'?.35-.22*smooth((t-260)/100):.35+.003*Math.sin(t/20);
 const pressure=28*(1-.018*w.damage),vibration=2.4+4*w.slipper+5*w.cavitation+2*w.pistons[2].severity;
 const temp=48+12*w.slipper+10*w.damage,casePressure=.12+.08*w.damage;
 const phaseWave=Array.from({length:256},(_,i)=>{
  const seconds=i/12800,phase=seconds*CONFIG.rpm/60*2*Math.PI,slot=Math.floor(((phase%(2*Math.PI))/(2*Math.PI))*9)%9;
  return pressure+.38*Math.sin(9*phase)*(1-.7*w.pistons[slot].severity)+.13*Math.sin(18*phase)+.35*w.cavitation*noise(i+t,2);
 });
 const sparse=(v,a,k)=>Array.from({length:48},(_,i)=>v+a*noise(t-i/12,k)+a*.4*Math.sin(i/5));
 const sensors=[
  makeSensor('outlet_pressure','出口动态压力',pressure,'MPa',28,Math.max(w.valve,w.pistons[2].severity,w.cavitation),'模拟压力含450 Hz柱塞通过分量；相位畸变只用于演示。',{waveform:phaseWave,waveform_rate_hz:12800,peak_to_peak:Math.max(...phaseWave)-Math.min(...phaseWave)}),
  makeSensor('case_drain_flow','壳体泄油流量',q.caseFlow,'L/min',.9,(q.caseFlow-.9)/1.25,'与2.15 L/min演示达限线对照；不等于全部内部流量损失。',{waveform:sparse(q.caseFlow,.012,3),threshold:2.15}),
  makeSensor('outlet_flow','主流量／容积效率',q.output,'L/min',44.1,(93.5-q.efficiency)/8.5,'理论流量减壳体泄漏与其他演示损失。',{waveform:sparse(q.output,.08,4),efficiency_pct:q.efficiency}),
  makeSensor('vibration','壳体振动 RMS',vibration,'m/s²',2.4,Math.max(w.slipper,w.cavitation,w.pistons[2].severity),'轴／径向响应为仿真量；不将RMS当作特定零件确诊。',{waveform:sparse(vibration,.3,5),axial:vibration*.82,radial:vibration}),
  makeSensor('inlet_pressure','入口绝对压力',inlet,'MPa abs',.35,w.cavitation,'0.18 MPa为情景提示值，不是油液通用汽化阈值。',{waveform:sparse(inlet,.003,6),threshold:.18,pressure_reference:'absolute'}),
  makeSensor('case_pressure','壳体泄油压力',casePressure,'MPa',.12,w.damage*.55,'演示背压提示线0.45 MPa；真实限值须核对厂家。',{waveform:sparse(casePressure,.002,7),threshold:.45}),
  makeSensor('drain_temp','泄油温度',temp,'°C',48,Math.max(w.slipper,w.damage*.65),'演示摩擦／损失温升，与工况一起解读。',{waveform:sparse(temp,.1,8)}),
  makeSensor('speed','转速／斜盘角',q.rpm,'r/min',3000,0,'工况基准；轴动画采用独立观看倍率。',{waveform:sparse(q.rpm,1,9),swash_angle_deg:14})
 ];
 const max=Math.max(w.valve,w.slipper,w.cavitation,...w.pistons.map(p=>p.severity));
 const state=level(max),hi=clamp(1-(.35*w.valve+.20*w.slipper+.20*Math.max(...w.pistons.map(p=>p.severity))+.18*w.cavitation+.07*w.bearing))*100;
 const label=id==='healthy'?'健康基线模板':id==='compound'?'3／4号柱塞与滑靴模板':id==='cavitation'?'入口异常与磨损模板':'配流副渐进磨损模板';
 return {mode:'simulation',timestamp_h:t,source:'固定种子机理约束仿真 · 参数未标定',condition:{rpm:q.rpm,outlet_pressure_mpa:28,swash_angle_deg:14,oil_temp_c:48},
 sensors,wear:w,hi,status:STATUS_KEYS[state],statusText:['正常','早期偏离演示','磨损预警演示','严重偏离演示'][state],
 diagnostic:{title:label,text:'壳体回油 '+fmt(q.caseFlow)+' L/min，容积效率 '+fmt(q.efficiency)+'%。'+(id==='compound'?'3号与4号间隙分别为 '+fmt(w.pistons[2].gap_um)+'／'+fmt(w.pistons[3].gap_um)+' μm。':id==='cavitation'?'入口条件改变伴随压力与振动响应升高。':'多信号与同工况演示健康基线对照。')+'这是情景模板判读，不是训练后的确定学习诊断。',residual:Math.max(.005,(1-max)*.09),method:'演示模板对照 · 无真实算法后端'},flow:q.caseFlow,efficiency:q.efficiency,theoretical:q.qth,otherLoss:q.otherLoss};
}
export function historyAt(id,t){const values=[];const step=Math.max(1,Math.floor(t/180));for(let h=0;h<t;h+=step){let q=quantities(id,h);values.push({t:h,flow:q.caseFlow,efficiency:q.efficiency,hi:snapshotHI(q.wear)});}const q=quantities(id,t);values.push({t,flow:q.caseFlow,efficiency:q.efficiency,hi:snapshotHI(q.wear)});return values;}
function snapshotHI(w){return clamp(1-(.35*w.valve+.20*w.slipper+.20*Math.max(...w.pistons.map(p=>p.severity))+.18*w.cavitation+.07*w.bearing))*100;}
const quantile=(a,p)=>{const s=[...a].sort((x,y)=>x-y),i=(s.length-1)*p;return s[Math.floor(i)]+(s[Math.ceil(i)]-s[Math.floor(i)])*(i%1);};
export function forecast(history){
 const last=history.at(-1);if(!last)return {available:false,reason:'没有历史观测',points:[]};
 const now=last.t;
 const fail=(flow,eff)=>flow>=CONFIG.flowThreshold||eff<=CONFIG.efficiencyThreshold;
 if(fail(last.flow,last.efficiency))return {available:true,rul:0,low:0,high:0,eol:now,criterion:last.flow>=2.15&&last.efficiency<=85?'回油＋效率':last.flow>=2.15?'回油流量':'容积效率',points:[],method:'当前已达演示阈值'};
 const past=history.filter(p=>p.t>=now-80);
 if(now<20||past.length<3)return {available:false,reason:'历史不足20 h，先积累演示观测',points:[]};
 const first=past[0],middle=past[Math.floor(past.length/2)],span=Math.max(1,now-first.t);
 function slopes(key,sign){let v=Math.max(0,sign*(last[key]-middle[key])/Math.max(1,now-middle.t)),old=Math.max(0,sign*(middle[key]-first[key])/Math.max(1,middle.t-first.t));return {v,a:Math.max(0,(v-old)/(span/2))};}
 const f=slopes('flow',1),e=slopes('efficiency',-1),h=slopes('hi',-1),members=Array.from({length:41},(_,j)=>{let v=.65+j/40*.7,a=.35+j/40*1.3;return {v,a};});
 const ends=[],criteria=[],points=[];
 for(let dt=0;dt<=750;dt+=2){
  const flows=members.map(m=>last.flow+f.v*m.v*dt+.5*f.a*m.a*dt*dt);
  const health=members.map(m=>clamp((last.hi-h.v*m.v*dt-.5*h.a*m.a*dt*dt)/100)*100);
  const efficiencies=members.map(m=>last.efficiency-e.v*m.v*dt-.5*e.a*m.a*dt*dt);
  for(let j=0;j<members.length;j++)if(ends[j]==null&&fail(flows[j],efficiencies[j])){const prevF=last.flow+f.v*members[j].v*(dt-2)+.5*f.a*members[j].a*(dt-2)**2,prevE=last.efficiency-e.v*members[j].v*(dt-2)-.5*e.a*members[j].a*(dt-2)**2;const df=flows[j]-prevF,de=prevE-efficiencies[j],tf=df>0?(CONFIG.flowThreshold-prevF)/df:Infinity,te=de>0?(prevE-CONFIG.efficiencyThreshold)/de:Infinity;ends[j]=now+dt-2+2*clamp(Math.min(tf,te));criteria[j]=Math.abs(tf-te)<1e-7?'回油＋效率':tf<=te?'回油流量':'容积效率';}
  points.push({t:now+dt,hi:quantile(health,.5),hiLow:quantile(health,.025),hiHigh:quantile(health,.975),flow:quantile(flows,.5),flowLow:quantile(flows,.025),flowHigh:quantile(flows,.975),efficiency:quantile(efficiencies,.5),effLow:quantile(efficiencies,.025),effHigh:quantile(efficiencies,.975)});
 }
 const medianEnd=ends[20],finite=ends.filter(Number.isFinite);
 if(!Number.isFinite(medianEnd))return {available:false,reason:'预测750 h内未达限',points,method:'历史局部趋势／加速度的仿真外推'};
 const low=finite.length?quantile(finite,.025)-now:0,allReached=finite.length===members.length;
 return {available:true,eol:medianEnd,rul:Math.max(0,medianEnd-now),low:Math.max(0,low),high:allReached?quantile(finite,.975)-now:null,criterion:criteria[20],points:points.filter(p=>p.t<=medianEnd+40),method:'局部趋势＋正退化假设集合；95%仿真分位带未校准',maintenance:[Math.max(now,medianEnd-100),Math.max(now,medianEnd-50)]};
}
export function eventsAt(id,t){
 const entries=[],last={};
 for(let h=0;h<=t;h+=5){let s={wear:wearAt(id,h)};for(const [key,severity,name] of [['valve',s.wear.valve,'配流副'],['slipper',s.wear.slipper,'滑靴—斜盘'],['piston3',s.wear.pistons[2].severity,'3号柱塞'],['piston4',s.wear.pistons[3].severity,'4号柱塞'],['bearing',s.wear.bearing,'主轴支承'],['cavitation',s.wear.cavitation,'入口／槽口风险']]){
  let k=level(severity);if(k>0&&k!==(last[key]??0))entries.push({t:h,key,level:k,name,message:LEVELS[k]+'：'+name+'演示指数 '+fmt(severity*100,0)+'%；建议核查对应测点与零件。'});last[key]=k;
 }}
 return entries.reverse().slice(0,30);
}
export function simulate(id,t){const s=snapshot(id,t),history=historyAt(id,t);return {...s,history,rul:forecast(history),events:eventsAt(id,t)};}

