import {CONFIG,SCENARIOS,simulate,fmt,LEVELS} from './phm-engine.js';
import {mountShowroomScene,componentName,severityColor} from './phm-showroom-scene.js';
import {escapeText as esc,signalWave,signalPath,lifetimeChart} from './phm-showroom-charts.js';
const paths={
 warning:'M12 3 2 21h20L12 3z M12 9v5 M12 17v1',
 chevron:'m9 5 7 7-7 7',
 play:'M7 4v16l14-8L7 4z',pause:'M7 4v16 M17 4v16',
 eye:'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6',
 layers:'m12 2 10 6-10 6L2 8l10-6z M2 13l10 6 10-6 M2 18l10 6 10-6',
 box:'m12 2 10 6v10l-10 6-10-6V8L12 2z M2 8l10 6 10-6 M12 14v10',
 close:'M5 5l14 14 M19 5 5 19',full:'M3 9V3h6 M15 3h6v6 M21 15v6h-6 M9 21H3v-6',
 target:'M12 2v4 M12 18v4 M2 12h4 M18 12h4 M12 5a7 7 0 1 0 0 14 7 7 0 0 0 0-14 M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6',
 settings:'M3 6h18 M3 12h18 M3 18h18 M7 3v6 M16 9v6 M10 15v6'
};
const icon=key=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[key]||paths.warning}"/></svg>`;
const readout=(v,d=2)=>Number.isFinite(v)?v.toLocaleString('zh-CN',{minimumFractionDigits:d,maximumFractionDigits:d}):'—';
export function mountShowroom(root){
 const state={scenario:'compound',time:420,speed:5,playing:false,selected:'piston-3',frame:null,metric:'flow',explosion:.18,alive:true};
 const motionPreference=matchMedia('(prefers-reduced-motion: reduce)');
 const abort=new AbortController();let scene,eventStamp='',waveMoving=!motionPreference.matches,waveOffset=0,waveClock=performance.now();
 document.body.classList.add('ss-active');
 root.innerHTML=`<div class="ss-app">
 <div class="ss-environment" aria-hidden="true"></div>
 <div class="ss-critical-glow" aria-hidden="true"></div>
 <div class="ss-title"><div class="ss-title-left"><span class="ss-source">仿真演示</span><a class="ss-brand-link" href="https://github.com/Tao-of-Sailing" target="_blank" rel="noopener noreferrer" title="航道 Tao.S · 顺风轻舵，自然而为。" aria-label="航道 Tao.S GitHub 主页"><img src="./assets/brand/logo-icon-inverse.svg" alt="" width="18" height="18" aria-hidden="true"><span>航道 Tao.S</span></a></div><h2>轴向柱塞泵健康管理</h2><div class="ss-title-tools"><div class="demo-fonts" role="group" aria-label="界面字号"><button data-size="standard" title="标准字号">标准</button><button data-size="larger" title="较大字号">较大</button><button data-size="large" title="大字字号">大字</button></div><button id="ssSettingsOpen" title="部件与显示" aria-label="打开部件与显示">${icon('settings')}</button><button id="ssFull" title="全屏演示" aria-label="全屏演示">${icon('full')}</button></div></div>
 <section class="ss-kpis" id="ssKPIs" aria-label="健康总览"></section>
 <div class="ss-main">
 <div class="ss-stage" id="ssStage"></div>
 <aside class="ss-control-rail" aria-label="演示控制"><h3 class="ss-pane-title"><label for="ssScenario">工况场景</label></h3><div class="ss-control-box">
 <select id="ssScenario">${SCENARIOS.map(s=>`<option value="${s.id}" ${s.id==='compound'?'selected':''}>${s.id==='compound'?'柱塞与滑靴并发磨损':s.name}</option>`).join('')}</select>
 <div class="ss-time-caption"><label id="ssTimeLabel" for="ssTime">时间轴</label><output id="ssTimeValue">420 h</output></div><input id="ssTime" type="range" min="0" max="750" step=".1" value="420"></div>
 <div class="ss-play-row"><button id="ssPlay">${icon('play')}<span>播放</span></button><select id="ssSpeed" aria-label="播放速度"><option value="1">1×</option><option value="5" selected>5×</option><option value="20">20×</option></select></div>
 <label class="ss-tool-select">${icon('eye')}<select id="ssView" aria-label="三维视角"><option value="overview">整泵总览</option><option value="valve">配流副</option><option value="piston">柱塞与缸孔</option><option value="slipper">滑靴与斜盘</option><option value="reset">复位视角</option></select></label>
 <div class="ss-transparency">${icon('layers')}<label for="ssOpacity">透明度</label><input id="ssOpacity" type="range" min="0" max="100" value="88"></div>
 <label class="ss-tool-toggle">${icon('layers')}<span>爆炸装配</span><input id="ssExplodeToggle" type="checkbox" checked><i aria-hidden="true"></i></label>
 <div id="ssError" class="ss-error" role="alert" hidden></div>
 </aside>
 <section class="ss-alarm" id="ssAlarm" aria-label="当前运行提示"><div class="ss-alarm-icon">${icon('warning')}</div><strong id="ssConclusion"></strong><span id="ssAlarmReason"></span><button id="ssLocate">定位部件 ${icon('chevron')}</button></section>
 <aside class="ss-telemetry"><h3 class="ss-pane-title">实时信号<button id="ssWave" type="button" title="仿真压力随播放／暂停联动，播放时按1/500速度循环慢放当前一转波形；可单独定格。" aria-pressed="${waveMoving}">${waveMoving?'压力待播':'压力定格'}</button></h3><div id="ssSensors"></div><button class="ss-subtle-button" id="ssAuxOpen">测点编号：示意 ${icon('target')}</button></aside>
 </div>
 <section class="ss-bottom"><div class="ss-lifetime"><div class="ss-chart-header ss-pane-title"><h3 id="ssTrendTitle">剩余寿命趋势</h3><select id="ssMetric" aria-label="趋势指标"><option value="flow">壳体泄油</option><option value="efficiency">容积效率</option><option value="hi">健康指数</option></select></div><div class="record-panel ss-chart-protection"><div id="ssChart"></div></div><div class="ss-legend"><span class="ss-legend-history">历史</span><span class="ss-legend-future">预测</span><span class="ss-legend-band">仿真分位带</span><span class="ss-legend-threshold" id="ssThresholdLegend">阈值 2.15 L/min</span></div></div>
 <section class="ss-alarm-log" aria-labelledby="ssLogTitle"><div class="ss-pane-title"><h3 id="ssLogTitle">报警记录</h3><span id="ssLogCount"></span></div><div class="ss-log-scroll" tabindex="0" aria-label="报警记录列表，可滚动"><table><thead><tr><th scope="col">运行时刻</th><th scope="col">级别</th><th scope="col">事件</th></tr></thead><tbody id="ssLogRows"></tbody></table></div><div class="ss-log-caption" id="ssLogCaption">运行时刻 h · 新事件在前</div></section></section>
 <aside class="ss-drawer" id="ssDrawer" aria-label="部件与显示" hidden><div class="ss-drawer-title"><h3>部件与显示</h3><button id="ssDrawerClose" aria-label="关闭部件与显示">${icon('close')}</button></div><div class="ss-drawer-scroll">
 <section id="ssSimulationSection"><h4>仿真条件</h4><p class="ss-detail-note">28 MPa · 3000 r/min · 斜盘14°</p><p class="ss-detail-note" id="ssSourceDetail"></p><p class="ss-detail-note" id="ssRulCaption"></p></section>
 <section><h4>空间控制</h4><label>爆炸拆解 <output id="ssExplosionValue">18%</output><input id="ssExplosion" type="range" min="0" max="100" value="18"></label><div class="ss-checks"><label><input id="ssMotion" type="checkbox" ${matchMedia('(prefers-reduced-motion: reduce)').matches?'':'checked'}>主轴观看旋转</label><label><input id="ssLabels" type="checkbox" checked>空间标注</label></div></section>
 <section id="ssPartsSection"><h4 id="ssSelectedPart">3号柱塞</h4><p id="ssPartReading"></p><div class="ss-nine" id="ssPistons"></div><div id="ssWear"></div></section>
 <section><h4>辅助信号</h4><div id="ssAuxSensors"></div></section>
 <details><summary>状态转移事件</summary><div id="ssEvents"></div></details>
 <details><summary>仿真模型说明</summary><div id="ssMethod"></div></details>
 <details id="ssAboutDetails"><summary>关于与许可</summary><div class="ss-about-body"><p><strong>航道 Tao.S</strong>（<code>Tao-of-Sailing</code>）· 顺风轻舵，自然而为。</p><p>由高校教师、科研工作者、哲学爱好者与开源实践者维护的个人开源工作坊，专注本地可控、诚实标界的教学与工程可视化工具。</p><p class="ss-inline-links"><a href="https://github.com/Tao-of-Sailing/pump-phm-simulator-demo" target="_blank" rel="noopener noreferrer">项目仓库</a><a href="https://github.com/Tao-of-Sailing" target="_blank" rel="noopener noreferrer">GitHub 主页</a><a href="https://github.com/Tao-of-Sailing/Tao-of-Sailing/discussions" target="_blank" rel="noopener noreferrer">Discussions</a><a href="https://github.com/Tao-of-Sailing/pump-phm-simulator-demo/issues" target="_blank" rel="noopener noreferrer">问题反馈</a></p><p>本项目原创代码、程序化三维模型与文档采用 <strong>Apache License 2.0</strong>（Copyright 2026 Tao-of-Sailing (航道 Tao.S)）。内置 Three.js r170、OrbitControls 与 Reflector 保留原有 MIT 许可；空展厅底图为原创 AI 生成环境图并随仓库发布。本演示仅含教学仿真，不代表企业实测或已验证诊断结果。</p></div></details>
 </div></aside>
 </div>`;
 const $=id=>root.querySelector('#'+id),listen=(id,event,fn)=>$(id).addEventListener(event,fn,{signal:abort.signal});
 function showError(message=''){if(!state.alive)return;$('ssError').textContent=message;$('ssError').hidden=!message;}
 function openDrawer(section='ssPartsSection'){$('ssDrawer').hidden=false;$('ssDrawer').querySelector('#'+section)?.scrollIntoView({block:'start',behavior:'instant'});}
 function closeDrawer(){$('ssDrawer').hidden=true;}
 function select(key,open=false){state.selected=key;scene.select(key);updatePart();if(open)openDrawer('ssPartsSection');}
 scene=mountShowroomScene($('ssStage'),key=>select(key,true));
 function updatePart(){const f=state.frame;if(!f)return;const p=state.selected.startsWith('piston-')?f.wear?.pistons[Number(state.selected.slice(7))-1]:null,v=p?.severity??f.wear?.[state.selected];$('ssSelectedPart').textContent=componentName(state.selected);
 $('ssPartReading').textContent=p?'等效径向间隙 '+fmt(p.gap_um,1)+' μm · 相对磨损 '+fmt(p.severity==null?null:p.severity*100,0)+'%':typeof v==='number'?'相对指数 '+fmt(v*100,0)+'%':'没有可核实的磨损估计';
 root.querySelectorAll('[data-ss-piston]').forEach(b=>b.classList.toggle('active',state.selected==='piston-'+b.dataset.ssPiston));}
 function renderKpis(f){
 const r=f.rul||{},fields=[['HI','健康指数',fmt(f.hi,f.status==='critical'?1:0),''],['RUL','剩余寿命',r.available?fmt(r.rul,0):'—',r.available?'h':''],['η<sub>v</sub>','容积效率',readout(f.efficiency,1),'%'],['ALM','当前状态',({normal:'正常',advisory:'运行关注',warning:'磨损预警',critical:'严重报警'}[f.status]),'']];
 $('ssKPIs').innerHTML=fields.map(([symbol,label,value,unit],j)=>`<div class="ss-kpi ${j===3?'ss-state-kpi':''}"><b class="ss-kpi-symbol" aria-hidden="true">${symbol}</b><span>${label}</span><strong>${esc(value)}<small>${unit}</small>${j===1&&r.available&&r.rul===0?'<em>已达演示阈值</em>':''}</strong></div>`).join('');
 }
 function renderSensors(f){
 const tags=[['PT','PT-01','p'],['FT','FT-02','Q<sub>d</sub>'],['FT','FT-03','Q'],['aRMS','ACC-04','a<sub>RMS</sub>']];
 $('ssSensors').innerHTML=f.sensors.slice(0,4).map((sensor,i)=>{const [mark,tag,symbol]=tags[i],name=['出口压力','壳体泄油','主流量','壳体振动 RMS'][i];return `<article class="ss-sensor" data-ss-sensor="${sensor.key}" title="${esc(sensor.note)}"><h4><span class="ss-instrument ${i===3?'ss-accel':''}" aria-hidden="true">${mark}</span><span>${name}</span><small>${tag}</small></h4><div class="ss-sensor-reading"><span class="ss-quantity" aria-hidden="true">${symbol}</span><div class="ss-spark">${signalWave(sensor,i===0?waveOffset:0)}</div><div class="ss-sensor-value"><strong>${readout(sensor.value,i===2?1:2)}</strong><span>${esc(sensor.unit)}</span></div></div></article>`;}).join('');
 $('ssAuxSensors').innerHTML=f.sensors.slice(4).map(sensor=>`<div class="ss-aux-row"><b>${esc(sensor.name)}</b><span>${fmt(sensor.value,2)} ${esc(sensor.unit)}</span><small>${esc(sensor.note)}</small></div>`).join('');
 }
 function renderWear(f){const ps=f.wear?.pistons||[],max=Math.max(100,...ps.map(p=>p.gap_um??0));
 $('ssPistons').innerHTML=Array.from({length:9},(_,i)=>{const p=ps[i];return `<button data-ss-piston="${i+1}" aria-label="选择${i+1}号柱塞"><span>${fmt(p?.gap_um,1)}</span><i style="--bar-height:${(p?.gap_um??0)/max*100}%;--bar-color:${severityColor(p?.severity).getStyle()}"></i><b>${i+1}#</b></button>`;}).join('');
 $('ssWear').innerHTML=[['valve','配流副'],['slipper','滑靴—斜盘'],['cavitation','卸荷槽风险'],['bearing','轴承支承']].map(([key,name])=>`<button data-ss-wear="${key}"><span>${name}</span><span class="ss-wear-track"><i style="width:${(f.wear?.[key]??0)*100}%;background:${severityColor(f.wear?.[key]).getStyle()}"></i></span><b>${fmt(f.wear?.[key]==null?null:f.wear[key]*100,0)}%</b></button>`).join('');
 root.querySelectorAll('[data-ss-piston]').forEach(b=>b.onclick=()=>select('piston-'+b.dataset.ssPiston));root.querySelectorAll('[data-ss-wear]').forEach(b=>b.onclick=()=>select(b.dataset.ssWear));updatePart();
 }
 function drawChart(){if(!state.frame)return;const r=$('ssChart').getBoundingClientRect(),font=parseFloat(getComputedStyle(root.querySelector('.ss-legend')).fontSize)||16;
 $('ssChart').innerHTML=lifetimeChart(state.frame,{width:r.width,height:r.height,font,metric:state.metric});
 $('ssTrendTitle').textContent=state.frame.rul?.available&&state.frame.rul.rul===0?({flow:'壳体泄油趋势',efficiency:'容积效率趋势',hi:'健康指数趋势'}[state.metric]):'剩余寿命趋势';}
 function alarmInfo(f){
  if(f.status==='normal')return {status:'normal',title:'正常运行｜状态平稳',reason:'当前未触发演示报警',key:null};
  const part=state.scenario==='compound'?'3、4号柱塞及滑靴':state.scenario==='cavitation'?'入口供油与卸荷槽':'配流副';
  const key=state.scenario==='compound'?'piston-3':state.scenario==='cavitation'?'cavitation':'valve';
  const prefix=f.status==='critical'?'严重报警':f.status==='advisory'?'运行关注':state.scenario==='cavitation'?'风险预警':'磨损预警';
  const flow=f.flow>=CONFIG.flowThreshold,eff=f.efficiency<=CONFIG.efficiencyThreshold;
  if(f.status==='critical'&&(flow||eff))return {status:f.status,title:prefix+'｜'+(flow&&eff?'泄油与效率':flow?'壳体泄油':'容积效率')+'达到演示阈值',reason:'壳体泄油 '+readout(f.flow)+' L/min · 容积效率 '+readout(f.efficiency,1)+'%',key};
  const reason=f.status==='critical'?'对应部件退化指数进入严重级别':state.scenario==='cavitation'?'入口条件改变 · 压力与振动响应升高':state.scenario==='compound'?'壳体泄油上升 · 振动增大':'配流副磨损指数上升 · 泄油增加';
  return {status:f.status,title:prefix+'｜'+part,reason,key};
 }
 function renderAlarm(f){const a=alarmInfo(f);root.querySelector('.ss-app').dataset.severity=a.status;
  $('ssConclusion').textContent=a.title;$('ssAlarmReason').textContent=a.reason;$('ssLocate').disabled=!a.key;
  $('ssLocate').setAttribute('aria-label',a.key?'定位'+componentName(a.key):'当前没有可定位的报警部件');
 }
 function renderEvents(f){
  const seen=new Set(),entries=f.events.filter(e=>e.t<=f.timestamp_h&&e.level>=1&&e.level<=3).sort((a,b)=>b.t-a.t).filter(e=>{const key=[e.t,e.key,e.level].join(':');if(seen.has(key))return false;seen.add(key);return true;});
  const stamp=JSON.stringify([state.scenario,entries]);if(stamp===eventStamp)return;eventStamp=stamp;
  $('ssLogCount').textContent='共 '+entries.length+' 条';
  $('ssLogRows').innerHTML=entries.length?entries.map(e=>`<tr data-ss-event="${esc(e.key)}" data-time="${e.t}" data-level="${e.level}" title="${esc(e.message)}"><td>${fmt(e.t,1)} h</td><td><span class="ss-event-level ss-level-${e.level}">${LEVELS[e.level]}</span></td><td>${esc(e.name)}</td></tr>`).join(''):'<tr><td colspan="3" class="ss-log-empty">当前时刻暂无事件</td></tr>';
 }
 function render(f){if(!state.alive)return;state.frame=f;scene.update(f);renderKpis(f);renderSensors(f);renderWear(f);renderAlarm(f);renderEvents(f);drawChart();
 $('ssTimeValue').textContent=fmt(f.timestamp_h,1)+' h';$('ssSourceDetail').textContent=f.source;
 const r=f.rul||{};$('ssRulCaption').textContent=r.available?'预计达限 '+fmt(r.eol,1)+' h · '+r.criterion:r.reason;
 $('ssThresholdLegend').textContent=state.metric==='flow'?'阈值 2.15 L/min':state.metric==='efficiency'?'阈值 85%':'HI无独立失效阈值';
 root.querySelector('.ss-legend-band').hidden=!(r.points||[]).some(p=>Number.isFinite(p.flowLow));root.querySelector('.ss-legend-future').hidden=!(r.points||[]).length;
 $('ssEvents').innerHTML=f.events.length?f.events.map(e=>`<p><b>${fmt(e.t,0)} h</b> · ${esc(LEVELS[e.level]+' · '+e.name)}</p>`).join(''):'<p>暂无事件</p>';
 $('ssMethod').innerHTML=`<p>${esc(f.diagnostic.text)}</p><p>${esc(r.method||r.reason||'')}</p><p>通用九柱塞斜盘泵，尺寸与间隙为教学示意。轴动画为观看速度；压力在播放时按1/500速度慢放。所有信号、磨损和寿命均为仿真，非已验证诊断结果。</p><p>演示排量约15.722 cm³/rev；泄油2.15 L/min或效率85%任一先达限。预测仅用过去80 h趋势；假设集合2.5%—97.5%分位带未校准。没有真实确定学习或磨损反演后端。</p><h4>测点说明</h4><dl>${f.sensors.map(sensor=>`<dt>${esc(sensor.name)}</dt><dd>${esc(sensor.note)}</dd>`).join('')}</dl>`;
 }
 function stop(){state.playing=false;$('ssPlay').innerHTML=icon('play')+'<span>播放</span>';updateWaveControl();}
 function tick(){render(simulate(state.scenario,state.time));}
 function updateWaveControl(){$('ssWave').textContent=waveMoving?(state.playing?'压力慢放':'压力待播'):'压力定格';$('ssWave').setAttribute('aria-pressed',String(waveMoving));}
 function setWaveMotion(moving){waveMoving=moving;waveClock=performance.now();updateWaveControl();}
 listen('ssWave','click',()=>setWaveMotion(!waveMoving));
 motionPreference.addEventListener('change',e=>{if(e.matches)setWaveMotion(false);},{signal:abort.signal});
 listen('ssSettingsOpen','click',()=>openDrawer());listen('ssAuxOpen','click',()=>openDrawer('ssPartsSection'));listen('ssDrawerClose','click',closeDrawer);
 listen('ssLocate','click',()=>{const key=alarmInfo(state.frame).key;if(key){select(key);scene.focus(key);}});
 window.addEventListener('keydown',e=>{if(e.key==='Escape')closeDrawer();},{signal:abort.signal});
 listen('ssFull','click',async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen();}catch(e){showError('浏览器未允许全屏，可使用窗口最大化');}});
 listen('ssScenario','change',e=>{state.scenario=e.target.value;tick();});listen('ssSpeed','change',e=>state.speed=Number(e.target.value));
 listen('ssTime','input',e=>{stop();state.time=Number(e.target.value);tick();});
 listen('ssPlay','click',()=>{state.playing=!state.playing;waveClock=performance.now();$('ssPlay').innerHTML=icon(state.playing?'pause':'play')+'<span>'+(state.playing?'暂停':'播放')+'</span>';updateWaveControl();});
 listen('ssView','change',e=>scene.view(e.target.value));listen('ssOpacity','input',e=>scene.opacity(1-Number(e.target.value)/100));
 function explode(v){state.explosion=v;scene.explode(v);$('ssExplosion').value=v*100;$('ssExplosionValue').textContent=fmt(v*100,0)+'%';$('ssExplodeToggle').checked=v>0;}
 listen('ssExplosion','input',e=>explode(Number(e.target.value)/100));listen('ssExplodeToggle','change',e=>explode(e.target.checked?.35:0));
 listen('ssMotion','change',e=>scene.rotate(e.target.checked));listen('ssLabels','change',e=>scene.labels(e.target.checked));
 listen('ssMetric','change',e=>{state.metric=e.target.value;drawChart();$('ssThresholdLegend').textContent=state.metric==='flow'?'阈值 2.15 L/min':state.metric==='efficiency'?'阈值 85%':'HI无独立失效阈值';});
 function resize(){const scale=Math.min(1.8,Math.max(1,innerWidth/1920));root.querySelector('.ss-app').style.setProperty('--ss-screen-scale',scale);drawChart();}
 const ro=new ResizeObserver(drawChart);ro.observe($('ssChart'));window.addEventListener('resize',resize,{signal:abort.signal});window.addEventListener('reading-change',resize,{signal:abort.signal});
 const timer=setInterval(()=>{if(!state.playing||document.hidden)return;state.time=Math.min(CONFIG.horizon,state.time+state.speed*.25);$('ssTime').value=state.time;if(state.time>=CONFIG.horizon)stop();tick();},250);
 // 256点覆盖一转。按源采样率的1/500推进观看游标，不写回任何仿真值。
 const waveTimer=setInterval(()=>{const now=performance.now(),elapsed=Math.min(100,now-waveClock)/1000;waveClock=now;
  if(!state.alive||!state.playing||!waveMoving||document.hidden||!state.frame)return;
  const sensor=state.frame.sensors.find(s=>s.key==='outlet_pressure');if(!sensor?.waveform?.length)return;
  waveOffset=(waveOffset+elapsed*sensor.waveform_rate_hz/500)%sensor.waveform.length;
  root.querySelector('[data-ss-sensor="outlet_pressure"] .ss-spark path')?.setAttribute('d',signalPath(sensor,waveOffset));
 },50);
 resize();tick();
 return {
  inspect:()=>({scenario:state.scenario,time:state.time,playing:state.playing,selected:state.selected,frame:state.frame,scene:scene.inspect()}),
  dispose:()=>{state.alive=false;abort.abort();clearInterval(timer);clearInterval(waveTimer);ro.disconnect();scene.dispose();document.body.classList.remove('ss-active');root.replaceChildren();}
 };
}

