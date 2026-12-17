const palette=['#d8ff43','#8b7cff','#40d7c1','#ff9f68','#5ea8ff','#393a35'];
// JADA passenger-car registrations (EV column, excluding kei cars).
const months=[5419,6245,11245,6937,8957,12225,10062,8351,13440,12733,12576];
const currentTotal=months.reduce((sum,value)=>sum+value,0);
// January–October 2025 baseline plus 4,209 for November, derived from JADA’s 298.8% year-on-year index (12,576 registrations; unique whole-number baseline).
const priorYearSamePeriodTotal=31576+4209;
const data={
  2022:{label:'2022年',total:31592,makers:[['日産',16017],['輸入車（集計）',14348],['トヨタ',618],['ホンダ',371],['SUBARU',180]]},
  2023:{label:'2023年',total:43991,makers:[['輸入車（集計）',22848],['日産',17660],['トヨタ',2546],['SUBARU',632],['ホンダ',286]]},
  2024:{label:'2024年',total:34057,makers:[['輸入車（集計）',24057],['日産',7823],['トヨタ',1789],['SUBARU',229],['ホンダ',147]]},
  2025:{label:'2025年',total:39885,makers:[['輸入車（集計）',30458],['日産',4875],['トヨタ',4203],['SUBARU',330],['ホンダ',10]]},
  2026:{label:`2026年 1〜${months.length}月`,total:currentTotal,makers:[['輸入車（集計）',44934],['トヨタ',30607],['日産',18770],['ホンダ',8847],['SUBARU',5032]]}
};
const annual=Object.entries(data).map(([year,period])=>[year,period.total]);
let selected='2026',metric='units';
const n=new Intl.NumberFormat('ja-JP');
const list=()=>{const d=data[selected], items=d.makers.map(([name,value],i)=>({name,value,color:palette[i],share:value/d.total*100}));const rest=d.total-items.reduce((s,x)=>s+x.value,0);if(rest>0)items.push({name:'その他',value:rest,color:palette.at(-1),share:rest/d.total*100});return items};
function animateBars(){document.querySelectorAll('#bars .track i').forEach(x=>x.style.width='0');requestAnimationFrame(()=>requestAnimationFrame(()=>document.querySelectorAll('#bars .track i').forEach(x=>x.style.width=x.dataset.width)))}function render(){const d=data[selected],items=list(),max=metric==='units'?items[0].value:items[0].share;document.querySelector('#bars').innerHTML=items.map((x,i)=>`<button class="bar"><span class="rank">${String(i+1).padStart(2,'0')}</span><span>${x.name}</span><span class="track"><i data-width="${(metric==='units'?x.value:x.share)/max*100}%" style="width:0;background:${x.color}"></i></span><strong class="value">${metric==='units'?n.format(x.value)+'台':x.share.toFixed(1)+'%'}</strong></button>`).join('');if(document.querySelector('#bars').classList.contains('visible'))animateBars();let p=0;const stops=items.map(x=>{const q=p+x.share,s=`${x.color} ${p}% ${q}%`;p=q;return s});document.querySelector('#donut').style.background=`conic-gradient(${stops})`;document.querySelector('#legend').innerHTML=items.map(x=>`<div><i style="background:${x.color}"></i><span>${x.name}</span><b>${x.share.toFixed(1)}%</b></div>`).join('');document.querySelector('#sharePeriod').textContent=d.label;document.querySelector('#insight').innerHTML=`${items[0].name}が<br><b>${items[0].share.toFixed(1)}%</b>で最多。`;}
const select=document.querySelector('#yearSelect');Object.entries(data).forEach(([year,d])=>select.insertAdjacentHTML('beforeend',`<option value="${year}">${d.label}</option>`));select.value=selected;select.addEventListener('change',e=>{selected=e.target.value;render()});document.querySelectorAll('[data-metric]').forEach(b=>b.addEventListener('click',()=>{metric=b.dataset.metric;document.querySelectorAll('[data-metric]').forEach(x=>x.classList.toggle('active',x===b));render()}));
const trendCeiling=Math.ceil(Math.max(...annual.map(([,value])=>value))/10000)*10000;
const trendY=value=>100-(value/trendCeiling*86+7);document.querySelector('#trendPath').setAttribute('points',annual.map(([,value],i)=>`${i/4*1000},${trendY(value)}`).join(' '));document.querySelector('#trendPoints').innerHTML=annual.map(([year,value],i)=>`<div class="point" style="left:${i/4*100}%;top:${trendY(value)}%"><i></i><b>${(value/1000).toFixed(1)}k${year==='2026'?'*':''}</b><span>${year}</span></div>`).join('');const highest=Math.max(...months);
const peakMonth=months.indexOf(highest)+1;
const growth=(currentTotal/priorYearSamePeriodTotal-1)*100;
document.querySelector('#currentTotal').textContent=n.format(currentTotal);
document.querySelector('#currentGrowth').textContent=`${growth>=0?'+':''}${growth.toFixed(1)}%`;
document.querySelector('#trendTotal').textContent=`${n.format(currentTotal)}台*`;
document.querySelector('#peakTotal').textContent=n.format(highest);
document.querySelector('#peakPeriod').textContent=`2026年${peakMonth}月のBEV登録台数`;
document.querySelector('#months').innerHTML=months.map((value,i)=>`<div class="month" title="${i+1}月 ${n.format(value)}台" style="height:${value/highest*100}%;animation-delay:${i*.06}s"><span>${i+1}月</span></div>`).join('');const reveal=target=>{if(target.classList.contains('visible'))return;target.classList.add('visible');if(target.id==='bars')animateBars();if(target.id==='months')target.querySelectorAll('.month').forEach(x=>x.classList.add('animate'))};const motionTargets=[...document.querySelectorAll('#bars,.share-wrap,.trend,.trend-footer,#months')];const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(!entry.isIntersecting)return;reveal(entry.target);observer.unobserve(entry.target)}),{threshold:.12});motionTargets.forEach(x=>observer.observe(x));const revealVisible=()=>motionTargets.forEach(x=>{const r=x.getBoundingClientRect();if(r.top<innerHeight*.92&&r.bottom>0)reveal(x)});addEventListener('scroll',revealVisible,{passive:true});addEventListener('resize',revealVisible);requestAnimationFrame(revealVisible);render();
