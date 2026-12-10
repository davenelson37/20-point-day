'use strict';
const KEY='r-nelson-20-point-day-v1';
const base=BOB_SCORECARD;
const $=id=>document.getElementById(id);
function day(d=new Date()){return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');}
function fresh(date){return {date,counts:{},items:[],closed:false};}
function restore(){try{const d=JSON.parse(localStorage.getItem(KEY));return d&&d.date===day()&&d.counts&&Array.isArray(d.items)?d:fresh(day());}catch{return fresh(day());}}
let state=restore();
const safe=n=>Math.max(0,Math.min(100000,Math.floor(Number(n)||0)));
const rawTotal=s=>base.reduce((p,x)=>p+x.score(safe(s.counts[x.id])),0)+s.items.reduce((p,x)=>p+(x.done?safe(x.points):0),0);
const total=s=>Math.min(20,rawTotal(s));
function sync(){if(state.date!==day()){state=fresh(day());return true}return false;}
function save(){try{localStorage.setItem(KEY,JSON.stringify(state));}catch{$('storage').hidden=false}}
function el(tag,klass,label){const n=document.createElement(tag);if(klass)n.className=klass;if(label!=null)n.textContent=label;return n;}
function btn(label,name,fn){const b=el('button','ctl',label);b.type='button';b.setAttribute('aria-label',name);b.onclick=fn;return b}
const ns = 'http://www.w3.org/2000/svg';
const ticks = [];

for (let i = 0; i < 20; i++) {
  const group = Math.floor(i / 5);
  const index = i % 5;
  const angle = (13 + group * 90 + index * 16) * Math.PI / 180;
  const outer = 136;
  const inner = index === 4 ? 118 : 124;
  const line = document.createElementNS(ns, 'line');
  line.setAttribute('class', index === 4 ? 'tick major' : 'tick');
  const coords = {
    x1: 160 + Math.sin(angle) * inner,
    y1: 160 - Math.cos(angle) * inner,
    x2: 160 + Math.sin(angle) * outer,
    y2: 160 - Math.cos(angle) * outer,
  };
  Object.entries(coords).forEach(([key, value]) => line.setAttribute(key, value.toFixed(2)));
  $('ticks').append(line);
  ticks.push(line);
}


const scorecard = document.querySelector('.scorecard');
function dialCopy(score, closed) {
 if (closed) return ['Day closed','See you tomorrow.','Tomorrow starts at zero.'];
 if (score === 20) return ['Goal reached','You hit 20 points!','Close out or keep going.'];
 return ['Today’s Score',score===0?'A fresh start.':`${20-score} ${score===19?'point':'points'} to go.`,'Pick what matters next.'];
}
for (const lines of [dialCopy(0,false),dialCopy(1,false),dialCopy(19,false),dialCopy(20,false),dialCopy(20,true)]) {
 const spacer=el('div','copy-spacer');
 spacer.setAttribute('aria-hidden','true');
 spacer.append(el('p','kicker',lines[0]),el('h2','',lines[1]),el('p','',lines[2]));
 $('summary-copy').append(spacer);
}
let previousScore = -1;
function paintDial(score, closed){
 if (score !== previousScore) {
   $('dial-numeral').textContent=score;
   $('number').textContent='Today’s score: '+score+' of 20 points.';
   ticks.forEach((tick,i)=>{
     tick.style.transitionDelay = i>=previousScore && i<score ? Math.min((i-Math.max(previousScore,0))*19,285)+'ms' : '0ms';
     tick.classList.toggle('on',i<score);
   });
 }
 previousScore=score;
 scorecard.classList.toggle('is-full',score===20 && !closed);
 scorecard.classList.toggle('is-closed',closed);
 const lines=dialCopy(score,closed);
 ['stage','headline','description'].forEach((id,i)=>{if($(id).textContent!==lines[i])$(id).textContent=lines[i]});
}
function render(){
 $('date').textContent=new Date().toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric'});
 const score=total(state);paintDial(score,state.closed);
 $('close').textContent=state.closed?'Reopen today':'Close out today';
 $('add').disabled=state.closed;
 if(state.closed){$('form').hidden=true;$('add').setAttribute('aria-expanded','false');}
 $('baseline').replaceChildren(...base.map(x=>{
 const n=safe(state.counts[x.id]), p=x.score(n),row=el('div',p?'row done':'row'),name=el('div','name');
 name.append(el('strong','',x.name),el('small','',x.rule+(p&&score<20?' · '+p+(p===1?' point earned':' points earned'):'')));
 if(x.detail)name.append(el('small','rule-detail',x.detail));
 const controls=el('div','count');
 const change=delta=>{if(sync()){render();return}state.counts[x.id]=safe(n+delta);save();render()};
 const down=btn('−','Remove '+x.step+' '+(x.unit||'from '+x.name),()=>change(-x.step));
 const firstTarget={steps:6000,situps:15,chair:15};
 const increment=n===0?(firstTarget[x.id]||x.step):x.step;
 const up=btn('+','Add '+increment+' '+(x.unit||'to '+x.name),()=>change(increment));
 down.disabled=state.closed||n===0;up.disabled=state.closed||n>=100000;
 const count=el('span','count-value',n.toLocaleString()+' ');
 const units=x.countLabel||(x.unit==='steps'?['step','steps']:['rep','reps']);
 count.append(el('small','',units[n===1?0:1]));
 controls.append(down,count,up);row.append(name,controls);return row}));
 $('custom').replaceChildren(...(state.items.length?state.items.map((x,i)=>{
 const row=el('div',x.done?'row done':'row'),name=el('div','name');name.append(el('strong','',x.name),el('small','',x.points+' points'));
 const toggle=btn(x.done?'Undo':'Done',(x.done?'Undo ':'Complete ')+x.name,()=>{if(sync()){render();return}x.done=!x.done;save();render()});
 const remove=btn('×','Remove '+x.name,()=>{if(sync()){render();return}state.items.splice(i,1);save();render()});
 toggle.disabled=remove.disabled=state.closed;row.append(name,toggle,remove);return row}):[el('p','empty','Anything else that matters today? Add it here.')]));
}
function formToggle(open){$('form').hidden=!open;$('add').setAttribute('aria-expanded',String(open));if(open)$('task').focus();}
$('add').onclick=()=>formToggle($('form').hidden);
$('choices').onclick=e=>{const p=e.target.dataset.p;if(!p)return;$('value').value=p;[...$('choices').children].forEach(b=>b.setAttribute('aria-pressed',String(b===e.target)))};
$('value').oninput=()=>[...$('choices').children].forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.p===$('value').value)));
$('form').onsubmit=e=>{e.preventDefault();sync();const name=$('task').value.trim(),points=Number($('value').value);if(state.closed||!name||!Number.isInteger(points)||points<1||points>19)return;state.items.push({name,points,done:false});save();$('form').reset();[...$('choices').children].forEach(b=>b.setAttribute('aria-pressed','false'));formToggle(false);render();$('add').focus()};
$('close').onclick=()=>{if(sync()){render();return}state.closed=!state.closed;save();render()};
window.addEventListener('focus',()=>{if(sync())render()});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&sync())render()});
setInterval(()=>{if(sync())render()},15000);render();
