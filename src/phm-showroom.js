import {CONFIG,SCENARIOS,simulate,clamp} from './phm-engine.js';
import {mountShowroomScene,severityColor} from './phm-showroom-scene.js';
import {escapeText as esc,signalWave,signalPath,lifetimeChart} from './phm-showroom-charts.js';
import {resolveInitialLang,saveLang,getText,fmtNum,fmtMax} from './i18n.js';

const GUIDE_KEY='pump-simulator-guide-seen';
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

function parseParams(){
 const p=new URLSearchParams(location.search);
 const sc=p.get('scenario');
 const scenario=SCENARIOS.some(s=>s.id===sc)?sc:'compound';
 const rawT=p.get('t')??p.get('time');
 const numT=rawT!==null&&rawT!==''?Number(rawT):NaN;
 const time=Number.isFinite(numT)?Math.round(clamp(numT,0,CONFIG.horizon)*10)/10:420;
 const m=p.get('metric');
 const metric=['flow','efficiency','hi'].includes(m)?m:'flow';
 const guideParam=p.get('guide');
 const tour=p.get('tour')==='1';
 let guideSeen=false;
 try{guideSeen=localStorage.getItem(GUIDE_KEY)==='1';}catch{}
 const showGuide=guideParam==='0'?false:(tour||!guideSeen);
 return {lang:resolveInitialLang(p),scenario,time,metric,showGuide};
}

export function mountShowroom(root){
 const init=parseParams();
 const state={lang:init.lang,scenario:init.scenario,time:init.time,speed:5,playing:false,selected:'piston-3',frame:null,metric:init.metric,explosion:.18,alive:true,guideVisible:init.showGuide};
 const motionPreference=matchMedia('(prefers-reduced-motion: reduce)');
 const abort=new AbortController();
 let scene,eventStamp='',waveMoving=!motionPreference.matches,waveOffset=0,waveClock=performance.now(),copyTimer=0;
 const t=()=>getText(state.lang);
 const fnum=(v,d=2)=>fmtNum(v,d,state.lang);
 const fmax=(v,d=2)=>fmtMax(v,d,state.lang);

 document.body.classList.add('ss-active');
 root.innerHTML=`<div class="ss-app">
 <div class="ss-environment" aria-hidden="true"></div>
 <div class="ss-critical-glow" aria-hidden="true"></div>
 <div class="ss-title"><div class="ss-title-left"><span class="ss-source" id="ssSourceBadge"></span><a class="ss-brand-link" id="ssBrandLink" href="https://github.com/Tao-of-Sailing" target="_blank" rel="noopener noreferrer"><img src="./assets/brand/logo-icon-inverse.svg" alt="" width="18" height="18" aria-hidden="true"><span id="ssBrandText"></span></a></div><h2 id="ssMainTitle"></h2><div class="ss-title-tools"><div class="demo-fonts" id="ssFontGroup" role="group"><button data-size="standard"></button><button data-size="larger"></button><button data-size="large"></button></div><button id="ssLang" type="button"></button><button id="ssSettingsOpen">${icon('settings')}</button><button id="ssFull">${icon('full')}</button></div></div>
 <section class="ss-kpis" id="ssKPIs"></section>
 <div class="ss-main">
 <div class="ss-stage" id="ssStage"><div class="ss-guide" id="ssGuide" hidden><span id="ssGuideText"></span><button id="ssGuideClose" type="button">${icon('close')}</button></div></div>
 <aside class="ss-control-rail" id="ssControlRail"><h3 class="ss-pane-title"><label for="ssScenario" id="ssScenarioLabel"></label></h3><div class="ss-control-box">
 <select id="ssScenario"></select>
 <div class="ss-time-caption"><label id="ssTimeLabel" for="ssTime"></label><output id="ssTimeValue"></output></div><input id="ssTime" type="range" min="0" max="750" step=".1" value="${state.time}"></div>
 <div class="ss-play-row"><button id="ssPlay"></button><select id="ssSpeed"></select></div>
 <label class="ss-tool-select">${icon('eye')}<select id="ssView"></select></label>
 <div class="ss-transparency">${icon('layers')}<label for="ssOpacity" id="ssOpacityLabel"></label><input id="ssOpacity" type="range" min="0" max="100" value="88"></div>
 <label class="ss-tool-toggle">${icon('layers')}<span id="ssExplodeLabel"></span><input id="ssExplodeToggle" type="checkbox" checked><i aria-hidden="true"></i></label>
 <div id="ssError" class="ss-error" role="alert" hidden></div>
 </aside>
 <section class="ss-alarm" id="ssAlarm"><div class="ss-alarm-icon">${icon('warning')}</div><strong id="ssConclusion"></strong><span id="ssAlarmReason"></span><button id="ssLocate"></button></section>
 <aside class="ss-telemetry"><h3 class="ss-pane-title"><span id="ssTelemetryTitle"></span><button id="ssWave" type="button" aria-pressed="${waveMoving}"></button></h3><div id="ssSensors"></div><button class="ss-subtle-button" id="ssAuxOpen"></button></aside>
 </div>
 <section class="ss-bottom"><div class="ss-lifetime"><div class="ss-chart-header ss-pane-title"><h3 id="ssTrendTitle"></h3><select id="ssMetric"></select></div><div class="record-panel ss-chart-protection"><div id="ssChart"></div></div><div class="ss-legend"><span class="ss-legend-history" id="ssLegHistory"></span><span class="ss-legend-future" id="ssLegFuture"></span><span class="ss-legend-band" id="ssLegBand"></span><span class="ss-legend-threshold" id="ssThresholdLegend"></span></div></div>
 <section class="ss-alarm-log" aria-labelledby="ssLogTitle"><div class="ss-pane-title"><h3 id="ssLogTitle"></h3><span id="ssLogCount"></span></div><div class="ss-log-scroll" id="ssLogScroll" tabindex="0"><table><thead><tr><th scope="col" id="ssColTime"></th><th scope="col" id="ssColLevel"></th><th scope="col" id="ssColEvent"></th></tr></thead><tbody id="ssLogRows"></tbody></table></div><div class="ss-log-caption" id="ssLogCaption"></div></section></section>
 <aside class="ss-drawer" id="ssDrawer" hidden><div class="ss-drawer-title"><h3 id="ssDrawerTitle"></h3><button id="ssDrawerClose">${icon('close')}</button></div><div class="ss-drawer-scroll">
 <section id="ssSimulationSection"><h4 id="ssSimTitle"></h4><p class="ss-detail-note" id="ssSimConditions"></p><p class="ss-detail-note" id="ssSourceDetail"></p><p class="ss-detail-note" id="ssRulCaption"></p><button type="button" class="ss-copy-link" id="ssCopyLink"></button></section>
 <section><h4 id="ssSpatialTitle"></h4><label><span id="ssExplosionLabel"></span> <output id="ssExplosionValue">18%</output><input id="ssExplosion" type="range" min="0" max="100" value="18"></label><div class="ss-checks"><label><input id="ssMotion" type="checkbox" ${motionPreference.matches?'':'checked'}><span id="ssMotionLabel"></span></label><label><input id="ssLabels" type="checkbox" checked><span id="ssLabelsLabel"></span></label></div></section>
 <section id="ssPartsSection"><h4 id="ssSelectedPart"></h4><p id="ssPartReading"></p><div class="ss-nine" id="ssPistons"></div><div id="ssWear"></div></section>
 <section><h4 id="ssAuxTitle"></h4><div id="ssAuxSensors"></div></section>
 <details><summary id="ssEventsSummary"></summary><div id="ssEvents"></div></details>
 <details><summary id="ssMethodSummary"></summary><div id="ssMethod"></div></details>
 <details id="ssAboutDetails"><summary id="ssAboutSummary"></summary><div class="ss-about-body" id="ssAboutBody"></div></details>
 </div></aside>
 </div>`;

 const $=id=>root.querySelector('#'+id),listen=(id,event,fn)=>$(id).addEventListener(event,fn,{signal:abort.signal});
 function showError(message=''){if(!state.alive)return;$('ssError').textContent=message;$('ssError').hidden=!message;}
 function openDrawer(section='ssPartsSection'){$('ssDrawer').hidden=false;$('ssDrawer').querySelector('#'+section)?.scrollIntoView({block:'start',behavior:'instant'});}
 function closeDrawer(){$('ssDrawer').hidden=true;}
 function dismissGuide(){
  if(!state.guideVisible)return;
  state.guideVisible=false;$('ssGuide').hidden=true;$('ssPlay').classList.remove('ss-play-hint');
  try{localStorage.setItem(GUIDE_KEY,'1');}catch{}
 }
 function syncGuide(){
  const show=state.guideVisible;
  $('ssGuide').hidden=!show;
  $('ssPlay').classList.toggle('ss-play-hint',show&&!motionPreference.matches);
 }
 function select(key,open=false){state.selected=key;scene.select(key);updatePart();if(open)openDrawer('ssPartsSection');}
 scene=mountShowroomScene($('ssStage'),key=>select(key,true));

 function applyLocaleChrome(){
  const s=t();
  document.documentElement.lang=state.lang==='en'?'en':'zh-CN';
  document.title=s.docTitle;
  $('ssSourceBadge').textContent=s.badgeSource;
  $('ssBrandText').textContent=s.brandText;
  $('ssBrandLink').title=s.brandTitle;
  $('ssBrandLink').setAttribute('aria-label',s.brandAria);
  $('ssMainTitle').textContent=s.title;
  $('ssFontGroup').setAttribute('aria-label',s.fontGroupAria);
  root.querySelectorAll('[data-size]').forEach(btn=>{
   const k=btn.dataset.size;
   btn.textContent=s.fonts[k];
   btn.title=s.fontTitles[k];
  });
  $('ssLang').textContent=s.langSwitch;
  $('ssLang').title=s.langTitle;
  $('ssLang').setAttribute('aria-label',s.langTitle);
  $('ssSettingsOpen').title=s.settingsLabel;$('ssSettingsOpen').setAttribute('aria-label',s.settingsLabel);
  $('ssFull').title=s.fullLabel;$('ssFull').setAttribute('aria-label',s.fullLabel);
  $('ssKPIs').setAttribute('aria-label',s.kpiAria);
  $('ssControlRail').setAttribute('aria-label',s.controlAria);
  $('ssScenarioLabel').textContent=s.scenarioLabel;
  $('ssScenario').innerHTML=SCENARIOS.map(sc=>`<option value="${sc.id}" ${sc.id===state.scenario?'selected':''}>${esc(s.scenarios[sc.id])}</option>`).join('');
  $('ssTimeLabel').textContent=s.timeLabel;
  $('ssPlay').innerHTML=icon(state.playing?'pause':'play')+'<span>'+esc(state.playing?s.pause:s.play)+'</span>';
  $('ssSpeed').setAttribute('aria-label',s.speedAria);
  $('ssSpeed').innerHTML=[1,5,20].map(v=>`<option value="${v}" ${v===state.speed?'selected':''}>${v}×</option>`).join('');
  $('ssView').setAttribute('aria-label',s.viewAria);
  const currentView=$('ssView').value||'overview';
  $('ssView').innerHTML=['overview','valve','piston','slipper','reset'].map(k=>`<option value="${k}" ${k===currentView?'selected':''}>${esc(s.views[k])}</option>`).join('');
  $('ssOpacityLabel').textContent=s.opacity;
  $('ssExplodeLabel').textContent=s.explode;
  $('ssAlarm').setAttribute('aria-label',s.alarmAria);
  $('ssTelemetryTitle').textContent=s.liveSignals;
  $('ssWave').title=s.waveTitle;
  $('ssAuxOpen').innerHTML=esc(s.auxOpen)+' '+icon('target');
  $('ssMetric').setAttribute('aria-label',s.metricAria);
  $('ssMetric').innerHTML=['flow','efficiency','hi'].map(k=>`<option value="${k}" ${k===state.metric?'selected':''}>${esc(s.metrics[k])}</option>`).join('');
  $('ssLegHistory').textContent=s.legendHistory;
  $('ssLegFuture').textContent=s.legendFuture;
  $('ssLegBand').textContent=s.legendBand;
  $('ssLogTitle').textContent=s.logTitle;
  $('ssLogScroll').setAttribute('aria-label',s.logScrollAria);
  $('ssColTime').textContent=s.logCols[0];$('ssColLevel').textContent=s.logCols[1];$('ssColEvent').textContent=s.logCols[2];
  $('ssLogCaption').textContent=s.logCaption;
  $('ssDrawer').setAttribute('aria-label',s.settingsLabel);
  $('ssDrawerTitle').textContent=s.settingsLabel;
  $('ssDrawerClose').setAttribute('aria-label',s.drawerCloseAria);
  $('ssSimTitle').textContent=s.simSectionTitle;
  $('ssSimConditions').textContent=s.simConditions;
  $('ssCopyLink').textContent=s.copyLink;
  $('ssSpatialTitle').textContent=s.spatialControls;
  $('ssExplosionLabel').textContent=s.explodeSlider;
  $('ssMotionLabel').textContent=s.shaftMotion;
  $('ssLabelsLabel').textContent=s.labelsToggle;
  $('ssAuxTitle').textContent=s.auxSection;
  $('ssEventsSummary').textContent=s.eventsSummary;
  $('ssMethodSummary').textContent=s.methodSummary;
  $('ssAboutSummary').textContent=s.aboutSummary;
  $('ssAboutBody').innerHTML=`<p>${s.aboutLead}</p><p>${s.aboutBio}</p><p class="ss-inline-links">${s.aboutLinks.map(([href,label])=>`<a href="${href}" target="_blank" rel="noopener noreferrer">${esc(label)}</a>`).join('')}</p><p>${s.aboutLicense}</p>`;
  $('ssGuideText').textContent=s.guideText;
  $('ssGuideClose').title=s.guideCloseAria;$('ssGuideClose').setAttribute('aria-label',s.guideCloseAria);
  scene.setLocale(s.componentName,s.sceneAria);
  updateWaveControl();
 }

 function updatePart(){
  const f=state.frame;if(!f)return;
  const s=t(),p=state.selected.startsWith('piston-')?f.wear?.pistons[Number(state.selected.slice(7))-1]:null,v=p?.severity??f.wear?.[state.selected];
  $('ssSelectedPart').textContent=s.componentName(state.selected);
  $('ssPartReading').textContent=p?s.partPistonReading(fmax(p.gap_um,1),fmax(p.severity==null?null:p.severity*100,0)):typeof v==='number'?s.partIndexReading(fmax(v*100,0)):s.partUnknown;
  root.querySelectorAll('[data-ss-piston]').forEach(b=>b.classList.toggle('active',state.selected==='piston-'+b.dataset.ssPiston));
 }
 function renderKpis(f){
  const s=t(),r=f.rul||{},fields=[['HI',s.kpis.hi,fmax(f.hi,f.status==='critical'?1:0),''],['RUL',s.kpis.rul,r.available?fmax(r.rul,0):'—',r.available?'h':''],['η<sub>v</sub>',s.kpis.eff,fnum(f.efficiency,1),'%'],['ALM',s.kpis.alm,s.statuses[f.status],'']];
  $('ssKPIs').innerHTML=fields.map(([symbol,label,value,unit],j)=>`<div class="ss-kpi ${j===3?'ss-state-kpi':''}"><b class="ss-kpi-symbol" aria-hidden="true">${symbol}</b><span>${esc(label)}</span><strong>${esc(value)}<small>${unit}</small>${j===1&&r.available&&r.rul===0?`<em>${esc(s.thresholdReached)}</em>`:''}</strong></div>`).join('');
 }
 function renderSensors(f){
  const s=t(),tags=[['PT','PT-01','p'],['FT','FT-02','Q<sub>d</sub>'],['FT','FT-03','Q'],['aRMS','ACC-04','a<sub>RMS</sub>']];
  $('ssSensors').innerHTML=f.sensors.slice(0,4).map((sensor,i)=>{const [mark,tag,symbol]=tags[i],loc=s.sensorsPrimary[i],localSensor={...sensor,name:loc.name,note:loc.note};return `<article class="ss-sensor" data-ss-sensor="${sensor.key}" title="${esc(loc.note)}"><h4><span class="ss-instrument ${i===3?'ss-accel':''}" aria-hidden="true">${mark}</span><span>${esc(loc.name)}</span><small>${tag}</small></h4><div class="ss-sensor-reading"><span class="ss-quantity" aria-hidden="true">${symbol}</span><div class="ss-spark">${signalWave(localSensor,i===0?waveOffset:0,s)}</div><div class="ss-sensor-value"><strong>${fnum(sensor.value,i===2?1:2)}</strong><span>${esc(sensor.unit)}</span></div></div></article>`;}).join('');
  $('ssAuxSensors').innerHTML=f.sensors.slice(4).map(sensor=>{const loc=s.sensorsAux[sensor.key]||{name:sensor.name,note:sensor.note};return `<div class="ss-aux-row"><b>${esc(loc.name)}</b><span>${fmax(sensor.value,2)} ${esc(sensor.unit)}</span><small>${esc(loc.note)}</small></div>`;}).join('');
 }
 function renderWear(f){
  const s=t(),ps=f.wear?.pistons||[],max=Math.max(100,...ps.map(p=>p.gap_um??0));
  $('ssPistons').innerHTML=Array.from({length:9},(_,i)=>{const p=ps[i];return `<button data-ss-piston="${i+1}" aria-label="${esc(s.selectPistonAria(i+1))}"><span>${fmax(p?.gap_um,1)}</span><i style="--bar-height:${(p?.gap_um??0)/max*100}%;--bar-color:${severityColor(p?.severity).getStyle()}"></i><b>${i+1}#</b></button>`;}).join('');
  $('ssWear').innerHTML=[['valve',s.wearBars.valve],['slipper',s.wearBars.slipper],['cavitation',s.wearBars.cavitation],['bearing',s.wearBars.bearing]].map(([key,name])=>`<button data-ss-wear="${key}"><span>${esc(name)}</span><span class="ss-wear-track"><i style="width:${(f.wear?.[key]??0)*100}%;background:${severityColor(f.wear?.[key]).getStyle()}"></i></span><b>${fmax(f.wear?.[key]==null?null:f.wear[key]*100,0)}%</b></button>`).join('');
  root.querySelectorAll('[data-ss-piston]').forEach(b=>b.onclick=()=>select('piston-'+b.dataset.ssPiston));root.querySelectorAll('[data-ss-wear]').forEach(b=>b.onclick=()=>select(b.dataset.ssWear));updatePart();
 }
 function drawChart(){
  if(!state.frame)return;
  const s=t(),r=$('ssChart').getBoundingClientRect(),font=parseFloat(getComputedStyle(root.querySelector('.ss-legend')).fontSize)||16;
  $('ssChart').innerHTML=lifetimeChart(state.frame,{width:r.width,height:r.height,font,metric:state.metric,lang:state.lang,strings:s});
  $('ssTrendTitle').textContent=state.frame.rul?.available&&state.frame.rul.rul===0?s.trendTitleReached[state.metric]:s.trendTitleDefault;
 }
 function alarmInfo(f){
  const s=t();
  if(f.status==='normal')return {status:'normal',title:s.alarmNormalTitle,reason:s.alarmNormalReason,key:null};
  const part=state.scenario==='compound'?s.alarmPartCompound:state.scenario==='cavitation'?s.alarmPartCavitation:s.alarmPartValve;
  const key=state.scenario==='compound'?'piston-3':state.scenario==='cavitation'?'cavitation':'valve';
  const prefix=f.status==='critical'?s.alarmCriticalPrefix:f.status==='advisory'?s.alarmAdvisoryPrefix:state.scenario==='cavitation'?s.alarmCavitationWarn:s.alarmWearWarn;
  const flow=f.flow>=CONFIG.flowThreshold,eff=f.efficiency<=CONFIG.efficiencyThreshold;
  if(f.status==='critical'&&(flow||eff)){
   const which=flow&&eff?s.alarmBothReached:flow?s.alarmFlowReached:s.alarmEffReached;
   return {status:f.status,title:state.lang==='en'?`${prefix} | ${which} ${s.alarmThresholdSuffix}`:`${prefix}｜${which}${s.alarmThresholdSuffix}`,reason:s.alarmFlowEff(fnum(f.flow),fnum(f.efficiency,1)),key};
  }
  const reason=f.status==='critical'?s.alarmReasonCritical:state.scenario==='cavitation'?s.alarmReasonCavitation:state.scenario==='compound'?s.alarmReasonCompound:s.alarmReasonValve;
  return {status:f.status,title:(state.lang==='en'?`${prefix} | ${part}`:`${prefix}｜${part}`),reason,key};
 }
 function renderAlarm(f){
  const s=t(),a=alarmInfo(f);root.querySelector('.ss-app').dataset.severity=a.status;
  $('ssConclusion').textContent=a.title;$('ssAlarmReason').textContent=a.reason;$('ssLocate').disabled=!a.key;
  $('ssLocate').innerHTML=esc(s.locate)+' '+icon('chevron');
  $('ssLocate').setAttribute('aria-label',a.key?s.locatePrefix+s.componentName(a.key):s.locateNone);
 }
 function renderEvents(f){
  const s=t(),seen=new Set(),entries=f.events.filter(e=>e.t<=f.timestamp_h&&e.level>=1&&e.level<=3).sort((a,b)=>b.t-a.t).filter(e=>{const key=[e.t,e.key,e.level].join(':');if(seen.has(key))return false;seen.add(key);return true;});
  const stamp=JSON.stringify([state.lang,state.scenario,entries]);if(stamp===eventStamp)return;eventStamp=stamp;
  $('ssLogCount').textContent=s.logCount(entries.length);
  $('ssLogRows').innerHTML=entries.length?entries.map(e=>{
   const name=s.eventNames[e.key]||e.name,lvl=s.levels[e.level],pctMatch=/(\d+)%/.exec(e.message),msg=pctMatch?s.eventMsg(lvl,name,pctMatch[1]):e.message;
   return `<tr data-ss-event="${esc(e.key)}" data-time="${e.t}" data-level="${e.level}" title="${esc(msg)}"><td>${fmax(e.t,1)} h</td><td><span class="ss-event-level ss-level-${e.level}">${esc(lvl)}</span></td><td>${esc(name)}</td></tr>`;
  }).join(''):`<tr><td colspan="3" class="ss-log-empty">${esc(s.logEmpty)}</td></tr>`;
 }
 function render(f){
  if(!state.alive)return;
  const s=t();state.frame=f;scene.update(f);renderKpis(f);renderSensors(f);renderWear(f);renderAlarm(f);renderEvents(f);drawChart();
  $('ssTimeValue').textContent=fmax(f.timestamp_h,1)+' h';
  $('ssSourceDetail').textContent=s.simSource;
  const r=f.rul||{};
  const crit=s.rulCriteria[r.criterion]||r.criterion;
  const reasonText=r.reason==='没有历史观测'?s.rulNoObs:r.reason==='历史不足20 h，先积累演示观测'?s.rulShort:r.reason==='预测750 h内未达限'?s.rulNoLimit:(r.reason||'');
  $('ssRulCaption').textContent=r.available?s.rulPredicted(fmax(r.eol,1),crit):reasonText;
  $('ssThresholdLegend').textContent=s.thresholdLegend[state.metric];
  root.querySelector('.ss-legend-band').hidden=!(r.points||[]).some(p=>Number.isFinite(p.flowLow));root.querySelector('.ss-legend-future').hidden=!(r.points||[]).length;
  $('ssEvents').innerHTML=f.events.length?f.events.map(e=>{
   const name=s.eventNames[e.key]||e.name;
   return `<p><b>${fmax(e.t,0)} h</b> · ${esc(s.levels[e.level]+' · '+name)}</p>`;
  }).join(''):`<p>${esc(s.noEvents)}</p>`;
  const diag=s.diagText(state.scenario,fmax(f.flow),fmax(f.efficiency),fmax(f.wear?.pistons[2]?.gap_um),fmax(f.wear?.pistons[3]?.gap_um));
  const methodText=s.rulMethods[r.method]||reasonText;
  $('ssMethod').innerHTML=`<p>${esc(diag)}</p><p>${esc(methodText)}</p>${s.methodParagraphs.map(p=>`<p>${esc(p)}</p>`).join('')}<h4>${esc(s.sensorNotesTitle)}</h4><dl>${f.sensors.map((sensor,i)=>{
   const loc=i<4?s.sensorsPrimary[i]:(s.sensorsAux[sensor.key]||{name:sensor.name,note:sensor.note});
   return `<dt>${esc(loc.name)}</dt><dd>${esc(loc.note)}</dd>`;
  }).join('')}</dl>`;
 }
 function stop(){state.playing=false;$('ssPlay').innerHTML=icon('play')+'<span>'+esc(t().play)+'</span>';updateWaveControl();}
 function tick(){render(simulate(state.scenario,state.time));}
 function updateWaveControl(){
  const s=t();
  $('ssWave').textContent=waveMoving?(state.playing?s.wavePlaying:s.waveIdle):s.waveHeld;
  $('ssWave').setAttribute('aria-pressed',String(waveMoving));
 }
 function setWaveMotion(moving){waveMoving=moving;waveClock=performance.now();updateWaveControl();}

 listen('ssLang','click',()=>{state.lang=state.lang==='en'?'zh':'en';saveLang(state.lang);applyLocaleChrome();tick();});
 listen('ssGuideClose','click',dismissGuide);
 listen('ssStage','pointerdown',dismissGuide);
 listen('ssWave','click',()=>setWaveMotion(!waveMoving));
 motionPreference.addEventListener('change',e=>{if(e.matches)setWaveMotion(false);},{signal:abort.signal});
 listen('ssSettingsOpen','click',()=>openDrawer());listen('ssAuxOpen','click',()=>openDrawer('ssPartsSection'));listen('ssDrawerClose','click',closeDrawer);
 listen('ssLocate','click',()=>{dismissGuide();const key=alarmInfo(state.frame).key;if(key){select(key);scene.focus(key);}});
 window.addEventListener('keydown',e=>{if(e.key==='Escape')closeDrawer();},{signal:abort.signal});
 listen('ssFull','click',async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen();}catch{showError(t().fullError);}});
 listen('ssScenario','change',e=>{state.scenario=e.target.value;tick();});listen('ssSpeed','change',e=>state.speed=Number(e.target.value));
 listen('ssTime','input',e=>{dismissGuide();stop();state.time=Number(e.target.value);tick();});
 listen('ssPlay','click',()=>{dismissGuide();state.playing=!state.playing;waveClock=performance.now();$('ssPlay').innerHTML=icon(state.playing?'pause':'play')+'<span>'+esc(state.playing?t().pause:t().play)+'</span>';updateWaveControl();});
 listen('ssView','change',e=>scene.view(e.target.value));listen('ssOpacity','input',e=>scene.opacity(1-Number(e.target.value)/100));
 function explode(v){state.explosion=v;scene.explode(v);$('ssExplosion').value=v*100;$('ssExplosionValue').textContent=fmax(v*100,0)+'%';$('ssExplodeToggle').checked=v>0;}
 listen('ssExplosion','input',e=>explode(Number(e.target.value)/100));listen('ssExplodeToggle','change',e=>explode(e.target.checked?.35:0));
 listen('ssMotion','change',e=>scene.rotate(e.target.checked));listen('ssLabels','change',e=>scene.labels(e.target.checked));
 listen('ssMetric','change',e=>{state.metric=e.target.value;drawChart();$('ssThresholdLegend').textContent=t().thresholdLegend[state.metric];});
 listen('ssCopyLink','click',async()=>{
  const u=new URL(location.href);
  u.searchParams.set('scenario',state.scenario);
  u.searchParams.set('t',String(Math.round(state.time*10)/10));
  u.searchParams.set('metric',state.metric);
  u.searchParams.set('lang',state.lang);
  u.searchParams.delete('tour');u.searchParams.delete('guide');
  const link=u.toString(),s=t();
  let msg=s.copiedLink;
  try{
   if(navigator.clipboard?.writeText)await navigator.clipboard.writeText(link);
   else throw new Error('no-clipboard');
  }catch{
   try{history.replaceState(null,'',u.pathname+u.search);}catch{}
   msg=s.copyFallback;
  }
  $('ssCopyLink').textContent=msg;
  clearTimeout(copyTimer);
  copyTimer=setTimeout(()=>{if(state.alive)$('ssCopyLink').textContent=t().copyLink;},2000);
 });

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

 applyLocaleChrome();syncGuide();resize();tick();
 return {
  inspect:()=>({scenario:state.scenario,time:state.time,playing:state.playing,selected:state.selected,lang:state.lang,frame:state.frame,scene:scene.inspect()}),
  dispose:()=>{state.alive=false;abort.abort();clearInterval(timer);clearInterval(waveTimer);clearTimeout(copyTimer);ro.disconnect();scene.dispose();document.body.classList.remove('ss-active');root.replaceChildren();}
 };
}
