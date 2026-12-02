import {CONFIG,fmt} from './phm-engine.js';
export const escapeText=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function signalPath(sensor,offset=0){
 const values=sensor.waveform||[];if(values.length<2)return '';
 const lo=Math.min(...values),span=Math.max(...values)-lo||1,times=values.map((_,i)=>i),start=times[0],dt=times.at(-1)-start||1;
 // 按当前一转仿真窗口循环慢放，不修改原始波形。
 return values.map((v,i)=>{if(offset){const at=(i+offset)%values.length,j=Math.floor(at),fraction=at-j;v=values[j]*(1-fraction)+values[(j+1)%values.length]*fraction;}return (i?'L':'M')+(2+(times[i]-start)/dt*196).toFixed(2)+' '+(36-(v-lo)/span*29).toFixed(2);}).join(' ');
}
export function signalWave(sensor,offset=0,strings=null){
 const d=signalPath(sensor,offset);if(!d)return `<span class="ss-wave-empty">${escapeText(strings?.waveEmpty||'暂无波形')}</span>`;
 const aria=strings?.waveAria?strings.waveAria(sensor.name):`${sensor.name}波形`;
 return `<svg viewBox="0 0 200 42" aria-label="${escapeText(aria)}" role="img"><defs><linearGradient id="ss-wave-${sensor.key}" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#36dce8" stop-opacity=".23"/><stop offset="1" stop-color="#36dce8" stop-opacity="0"/></linearGradient></defs><path d="${d}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>`;
}
export function lifetimeChart(frame,{width=1000,height=180,font=16,metric='flow',lang='zh',strings=null}={}){
 const r=frame.rul||{},past=(frame.history||[]).filter(p=>Number.isFinite(p.t)&&Number.isFinite(p[metric])),future=(r.points||[]).filter(p=>Number.isFinite(p.t)&&Number.isFinite(p[metric]));
 if(!past.length&&!future.length)return `<div class="ss-empty-chart"><b>${escapeText(strings?.chartEmptyTitle||'暂无寿命曲线')}</b><span>${escapeText(strings?.chartEmptySub||'积累仿真历史后显示趋势')}</span></div>`;
 const W=Math.max(480,Math.round(width)),H=Math.max(100,Math.round(height)),L=font*3.8,R=font*2.3,T=font*1.8,B=font*2.0;
 const threshold=metric==='flow'?CONFIG.flowThreshold:metric==='efficiency'?CONFIG.efficiencyThreshold:null;
 const keys=metric==='flow'?['flowLow','flowHigh']:metric==='hi'?['hiLow','hiHigh']:['effLow','effHigh'];
 const all=[...past,...future],x0=0,x1=Math.max(1,...all.map(p=>p.t)),vs=all.map(p=>p[metric]);if(threshold!=null)vs.push(threshold);
 future.forEach(p=>keys.forEach(k=>{if(Number.isFinite(p[k]))vs.push(p[k]);}));
 const min=Math.min(...vs),max=Math.max(...vs),lo=Math.min(0,min-(max-min)*.08),hi=max+Math.max((max-min)*.14,metric==='flow'?.15:2);
 const x=t=>L+(t-x0)/(x1-x0)*(W-L-R),y=v=>T+(hi-v)/(hi-lo)*(H-T-B),line=a=>a.map((p,i)=>(i?'L':'M')+x(p.t).toFixed(2)+','+y(p[metric]).toFixed(2)).join(' ');
 const bands=future.filter(p=>keys.every(k=>Number.isFinite(p[k]))),area=bands.length?lineBand(bands):'';
 function lineBand(a){return a.map((p,i)=>(i?'L':'M')+x(p.t)+','+y(p[keys[0]])).join(' ')+[...a].reverse().map(p=>'L'+x(p.t)+','+y(p[keys[1]])).join(' ')+'Z';}
 const at=t=>{let j=future.findIndex(p=>p.t>=t);if(j<=0)return future[Math.max(j,0)]?.[metric]??0;let a=future[j-1],b=future[j];return a[metric]+(b[metric]-a[metric])*(t-a.t)/(b.t-a.t);};
 const label=strings?.chartLabels?.[metric]||(metric==='flow'?'壳体泄油（L/min）':metric==='efficiency'?'容积效率（%）':'健康指数 HI');
 const ariaLabel=strings?.chartAria?strings.chartAria(label):`${label}历史与预测`;
 const fmtAxis=(v,d)=>Number.isFinite(v)?v.toLocaleString(lang==='en'?'en-US':'zh-CN',{maximumFractionDigits:d}):'—';
 const chip=(xx,yy,text,cls)=>{const w=Math.max(font*3.8,text.length*font*.59+font);return `<g class="${cls}" transform="translate(${Math.max(L,Math.min(W-R-w,xx-w/2))},${yy})"><rect width="${w}" height="${font*1.5}" rx="4"/><text x="${w/2}" y="${font*1.06}" text-anchor="middle">${text}</text></g>`;};
 return `<svg class="ss-trend" viewBox="0 0 ${W} ${H}" role="img" aria-label="${escapeText(ariaLabel)}" data-eol="${r.eol??''}">
 <defs><clipPath id="ssPlotClip"><rect x="${L}" y="${T}" width="${W-L-R}" height="${H-T-B}"/></clipPath></defs>
 <text x="0" y="${font}">${escapeText(label)}</text>
 ${Array.from({length:Math.max(3,Math.min(5,Math.floor((H-T-B)/(font*1.5))+1))},(_,i)=>{const count=Math.max(3,Math.min(5,Math.floor((H-T-B)/(font*1.5))+1));const v=lo+(hi-lo)*i/(count-1);return `<path d="M${L},${y(v)}H${W-R}" class="ss-grid"/><text x="${L-12}" y="${y(v)+font*.33}" text-anchor="end">${fmtAxis(v,metric==='flow'?1:0)}</text>`;}).join('')}
 ${Array.from({length:7},(_,i)=>{const t=x1*i/6;return `<text x="${x(t)}" y="${H-font*.5}" text-anchor="${i===6?'end':i===0?'start':'middle'}">${fmtAxis(t,0)}${i===6?' h':''}</text>`;}).join('')}
 <g clip-path="url(#ssPlotClip)">
 ${r.maintenance?`<rect x="${x(r.maintenance[0])}" y="${T}" width="${x(r.maintenance[1])-x(r.maintenance[0])}" height="${H-T-B}" class="ss-maintenance"/>`:''}
 ${area?`<path d="${area}" class="ss-interval"/>`:''}
 <path d="${line(past)}" class="ss-history"/><path d="${line(future)}" class="ss-future"/>
 ${threshold!=null?`<path d="M${L},${y(threshold)}H${W-R}" class="ss-threshold"/>`:''}
 <path d="M${x(frame.timestamp_h)},${T}V${H-B}" class="ss-time-line"/>
 ${r.eol!=null&&future.length?`<path d="M${x(r.eol)},${T}V${H-B}" class="ss-eol-line"/><circle cx="${x(r.eol)}" cy="${y(at(r.eol))}" r="5" class="ss-eol-dot"/>`:''}
 </g>
 ${chip(x(frame.timestamp_h),0,fmtAxis(frame.timestamp_h,1)+' h','ss-now-chip')}
 ${r.eol!=null&&future.length?chip(x(r.eol),0,fmtAxis(r.eol,0)+' h','ss-eol-chip'):''}
 
 </svg>`;
}

