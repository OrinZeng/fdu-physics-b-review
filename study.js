function finishPage(){
 const compact=['首页','课程','速查','自测','真题','错题'];
 const symbols=['grid','book','search','pen','notes','flag'];
 document.querySelectorAll('nav a').forEach((a,i)=>{
  a.setAttribute('aria-label',a.textContent);
  if(a.classList.contains('active'))a.setAttribute('aria-current','page');
  const badge=a.querySelector('sup');
  if(badge)badge.remove();
  a.innerHTML='<span class="desk">'+a.textContent+'</span><span class="touch">'+icon(symbols[i],21)+compact[i]+'</span>';
  if(badge)a.append(badge)
 });
 document.querySelectorAll('.course-nav a').forEach((link,i)=>{
  const title=link.textContent;
  link.title=title;
  link.setAttribute('aria-label',title);
  link.innerHTML='<span class="long">'+title+'</span><span class="quick">'+['物理','微积分','线代','普化','生物'][i]+'</span>'
 });
 const name=document.querySelector('.realName');
 if(name){
  const parts=name.textContent.split('　·　');
  if(parts.length===2){
   name.textContent=parts[0]+' ';
   const index=document.createElement('span');index.textContent=parts[1];name.append(index)
  }
 }
 const hero=document.querySelector('.folio');
 if(!hero)return;
 const total=ids.reduce((n,k)=>n+library[k].topics.length,0);
 const count=ids.reduce((n,k)=>n+Object.keys(records[k].answers).length,0);
 const real=ids.reduce((n,k)=>n+Object.values(records[k].real||{}).flatMap(r=>Object.values(r)).filter(q=>q.ok!=null).length,0);
 const stats=hero.querySelector('p');stats.className='metrics';
 stats.innerHTML=[['已掌握',masterCount(),total],['自测',count],['真题',real]].map(([title,n,max])=>'<span><strong>'+n+(max?'<em> / '+max+'</em>':'')+'</strong>'+title+'</span>').join('');
 const kicker=hero.querySelector('.kicker');
 kicker.textContent='复旦大学　/　2026 秋';
 const status=hero.querySelector('.last-visit');
 hero.querySelector('.actions').after(status);
 document.querySelectorAll('.volume').forEach((card,i)=>{
  const code=ids[i],n=records[code].done.length,total=library[code].topics.length;
  card.querySelector('.between small').textContent=n+' / '+total+' 个知识点';
  card.querySelector('.spine h3').insertAdjacentHTML('afterend','<span class="volumeArrow">'+icon('chevron',14)+'</span>')
 })
}

'use strict';
const papersOf=s=>papers.filter(p=>p.s===s&&drills[p.id]);
const realTotal=s=>papersOf(s).reduce((n,p)=>n+drills[p.id].length,0);
const realRecord=(p,i)=>state.real?.[p.id]?.[i]||{};
const realPath=(p,i)=>'papers/'+p.id+'/'+(i+1);
const realList=()=>papersOf(subject).flatMap(p=>drills[p.id].map((q,i)=>({q,p,i,r:realRecord(p,i)})));
const needsReview=r=>r.ok===false||r.pending===true;
const realWrongs=()=>realList().filter(x=>needsReview(x.r));
function revisit(p,i,text,cls){
 return '<a class="'+cls+'" data-redo="'+p.id+'" data-index="'+i+'" href="'+route(subject,realPath(p,i))+'">'+text+'</a>'
}
function retryReal(r){
 Object.assign(r,{reveal:false,value:'',edit:true,pending:needsReview(r),ok:null});
 save()
}
document.addEventListener('click',e=>{
 const a=e.target.closest('a[data-redo]');
 if(!a||e.metaKey||e.ctrlKey||e.altKey||e.shiftKey)return;
 const r=state.real?.[a.dataset.redo]?.[Number(a.dataset.index)];
 if(r?.reveal&&needsReview(r))retryReal(r)
});
const realGrade=r=>r.edit?'重做中':r.ok===true?'已掌握':r.ok===false?'待订正':r.reveal?'待自评':r.value?'草稿':'未作答';
const realText=s=>s.split(/(\\\[[\s\S]*?\\\]|\$[^$]+?\$|@@[\w-]+@@)/g).map((t,i)=>{
 if(i%2===0)return t.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
 if(t.startsWith('@@'))return '<img class="realFig" alt="本题配图" src="'+readerFigures[t.slice(2,-2)]+'">';
 return t[0]==='$'?math(t.slice(1,-1)):math(t.slice(2,-2),true)
}).join('');

// Small numeric grammar. Only the arithmetic listed in the answer hint is accepted.
function realNumber(raw){
 const s=raw.normalize('NFKC').toLowerCase().replace(/\s+/g,'').replaceAll('−','-').replaceAll('π','pi').replaceAll('×','*').replaceAll('÷','/').replaceAll('√','sqrt');
 if(!s||s.length>100)return NaN;
 const tokens=s.match(/(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?|pi|sqrt|ln|[-+*/^()]/g);
 if(!tokens||tokens.join('')!==s)return NaN;
 let i=0;
 function atom(){
  const t=tokens[i++];
  if(t==='pi')return Math.PI;
  if(['(','ln','sqrt'].includes(t)){
   if(t!=='('&&tokens[i++]!=='(')return NaN;
   const x=sum();
   if(tokens[i++]!==')')return NaN;
   return t==='ln'?Math.log(x):t==='sqrt'?Math.sqrt(x):x
  }
  return Number(t)
 }
 function power(){
  if(['+','-'].includes(tokens[i]))return (tokens[i++]==='-'?-1:1)*power();
  const x=atom();
  if(tokens[i]!=='^')return x;
  i++;const y=power();return Number.isFinite(x)&&Number.isFinite(y)?x**y:NaN
 }
 function product(){
  let x=power();
  while(['*','/','pi','(','sqrt','ln'].includes(tokens[i])){
   const t=tokens[i];if(t==='*'||t==='/')i++;
   const y=power();if(!Number.isFinite(y)||t==='/'&&!y)return NaN;
   x=t==='/'?x/y:x*y
  }
  return x
 }
 function sum(){
  let x=product();
  while(['+','-'].includes(tokens[i]))x+=(tokens[i++]==='+'?1:-1)*product();
  return x
 }
 const x=sum();return i===tokens.length&&Number.isFinite(x)?x:NaN
}
function realCheck(q,v){
 if(q.type==='数值'){
  const x=realNumber(v),y=realNumber(q.key);
  if(!Number.isFinite(x))return null;
  return Math.abs(x-y)<=Math.max(1e-9,.001*Math.abs(y))
 }
 const normalize=s=>s.normalize('NFKC').replace(/[\s,；;、^{}]/g,'').replaceAll('−','-');
 return normalize(v)===normalize(q.key)
}
function realReview(){
 const items=realWrongs();
 if(!items.length)return '';
 return '<section class="realReview"><h2>真题 · 待订正 '+items.length+'</h2>'+items.map(({p,q,i})=>revisit(p,i,'第 '+(i+1)+' 题　'+p.name+' · '+q.type+'　→','link')).join('')+'</section>'
}
function realReferences(){
 const extra=papers.filter(p=>p.s===subject&&p.answer);
 return extra.length?'<details class="realRefs"><summary>补充资料 · 数学科学学院公开卷（不计入刷题）</summary>'+extra.map(p=>'<p>'+p.name+'　<a class="link" href="'+p.url+'" target="_blank" rel="noopener noreferrer">题面</a>　<a class="link" href="'+p.answer+'" target="_blank" rel="noopener noreferrer">答案</a></p>').join('')+'</details>':''
}
function realForm(q,r){
 const auto=!!q.key;
 const hint=q.hint||(auto?'可输入小数、分数、pi、sqrt( ) 或 ln( )，允许 0.1% 相对误差。':'写下关键步骤和结论。若在纸上作答，请先完成推导，再对照解析自评。');
 const fields=q.options?'<div class="realChoices">'+q.options.map((text,i)=>{
  const letter='ABCD'[i];
  const mark=r.reveal?(q.key===letter?' correct':r.value===letter?' missed':''):'';
  return `<label class="realChoice${mark}"><input type="radio" name="choice" value="${letter}" ${r.value===letter?'checked':''} ${r.reveal?'disabled':''}><b>${letter}</b><span>${realText(text)}</span></label>`
 }).join('')+'</div>':`<label for="realValue">${r.reveal?'你的作答':'作答区'}</label>${auto?'<input maxlength="100" id="realValue" autocomplete="off" placeholder="填写答案">':'<textarea maxlength="5000" rows="4" id="realValue" placeholder="在这里记录解题过程或要点"></textarea>'}${r.reveal?'':'<p class="meta">'+hint+'</p>'}`;
 return `<form id="realForm">${fields}<div role="alert" id="realMsg"></div>${r.reveal?'':`<div class="actions"><button class="btn primary" type="submit">${auto?'提交答案':'提交并对照解析'}</button>${auto?'':'<button class="btn" type="button" data-paperdone>已在纸上作答</button>'}<button type="button" class="link" data-giveup>不会，加入错题</button></div>`}</form>`
}
function realResult(q,r){
 if(!r.reveal)return '';
 const rate=!q.key&&r.ok==null;
 const status=rate?'对照解析，给自己评分':r.ok?(q.key?'回答正确':'自评已掌握'):'已加入错题本';
 return `<section tabindex="-1" class="realResult ${r.ok===false?'missed':''}"><h3>${status}${q.key?'　·　参考答案 '+realText(q.type==='判断'?q.options['AB'.indexOf(q.key)]:q.key):''}</h3>
 <div class="realBody">${realText(q.a)}</div>
 <div class="actions">${!q.key?'<button class="btn primary" data-rate="yes">已掌握</button><button class="btn" data-rate="no">有遗漏，需重做</button>':''}${rate?'':'<button class="link" data-retry>重新作答</button>'}</div></section>`
}
function examPage(id,num){
 const sets=papersOf(subject),all=realList(),bad=all.filter(x=>needsReview(x.r));
 const p=sets.find(x=>x.id===(id||state.realLast))||sets[0],qs=drills[p.id];
 const valid=n=>Number.isInteger(n)&&n>=0&&n<qs.length;
 const i=valid(Number(num)-1)?Number(num)-1:valid(state.cursor?.[p.id])?state.cursor[p.id]:0;
 const q=qs[i],r=realRecord(p,i);
 if(!studySync.passive){state.realLast=p.id;state.cursor??={};state.cursor[p.id]=i;save()}
 const done=qs.filter((_,j)=>realRecord(p,j).ok!=null).length;
 const next=qs.findIndex((_,j)=>realRecord(p,j).ok==null);
 const left=all.filter(x=>x.r.ok==null);
 const missed=bad.find(x=>x.p!==p||x.i!==i);
 const finish=done===qs.length;
 const step=i<qs.length-1?go(realPath(p,i+1),'下一题 →','btn'):!finish&&next!==i?go(realPath(p,next),'回到未完成题','btn'):go('wrong','查看错题本','btn');
 const notes={biology:'选录可独立作答的综合题。开放题参考解仅供自评。',chemistry:'两份同题卷合并，学年按文件名标注。',calculus:'旧高数 A 上卷含空间几何、矩阵题，请按本届大纲选做。',physics:'旧卷考试方式与本届可能不同。热学 A 卷供选练。',linear:'旧课程和班型有差异，回忆稿只选录条件较完整的题目。'};
 return `<section class="real" data-set="${p.id}" data-at="${i}">
 <div class="realTop"><div><h1>真题集</h1><p class="meta">${subjects[subject][0]}　·　已完成 ${all.length-left.length} / ${all.length} 题　·　待订正 ${bad.length}</p></div>
 <div class="actions">${missed?revisit(missed.p,missed.i,'下一道错题','btn small'):''}<button class="btn" data-random>随机一题</button><button class="btn" data-catalog>选题</button></div></div>
 <div class="realGrid"><article class="realMain">
 <div class="realLine"><span class="kind">${q.type}</span><span>${realText(q.no)}</span><span>${q.key?'自动判分':'对照自评'}</span></div>
 <h2 class="realName">${p.name}　·　${i+1} / ${qs.length}</h2>
 <div class="realBody">${realText(q.q)}</div>
 ${realForm(q,r)}${realResult(q,r)}
 <div class="realStep">${i?go(realPath(p,i-1),'← 上一题','link'):'<span></span>'}${step}</div>
 ${finish?'<p class="realFinish">本组已完成　·　掌握 '+qs.filter((_,j)=>realRecord(p,j).ok===true).length+' / '+done+' 题　'+(left.length?go(realPath(left[0].p,left[0].i),'继续未做题 →','link'):go('wrong','复盘错题 →','link'))+'</p>':''}</article>
 <aside class="realSide"><label for="setPicker">切换题组</label><select id="setPicker">${sets.map(s=>'<option value="'+s.id+'" '+(s===p?'selected':'')+'>'+s.name+' · '+drills[s.id].length+' 题</option>').join('')}</select>
 <div class="between"><b>答题卡</b><span class="meta">已完成 ${done} / ${qs.length}</span></div>${meter(percent(done,qs.length))}
 <div class="realMap">${qs.map((x,j)=>{
  const v=realRecord(p,j),t=realGrade(v);
  return `<a href="${route(subject,realPath(p,j))}" title="${x.type} · ${t}" aria-label="第 ${j+1} 题，${t}" ${i===j?'aria-current="step"':''} class="${v.ok===true?'correct':v.ok===false?'missed':v.value?'started':''}">${j+1}${v.ok===true?'✓':v.ok===false?'×':''}</a>`
 }).join('')}</div><p class="meta">✓ 已掌握　 × 待订正　 · <button class="link" data-sync>同步进度</button></p>
 <hr><b>本组相关知识</b><div class="links">${p.topics.map(t=>go('learn/'+point(t).n+'/'+t,point(t).title,'jump-link')).join('')}</div>
 <p class="meta">${p.kind}　·　${p.source}<br>${notes[subject]}</p></aside></div>
 <p class="meta realFoot">选自个人重制资料，部分题解为整理者补写。仅供复习，请勿外传。</p>${realReferences()}</section>`
}
function realCatalog(){
 const list=realList();
 openPanel('选题 · '+subjects[subject][0],`<div class="paperTools"><input type="search" id="rQuery" aria-label="题目搜索" placeholder="年份、题干或关键词"><select id="rType" aria-label="题型"><option value="">全部题型</option>${[...new Set(list.map(x=>x.q.type))].map(v=>'<option>'+v+'</option>').join('')}</select><select id="rState" aria-label="进度"><option value="">全部进度</option><option>未作答</option><option>待订正</option><option>待自评</option><option>草稿</option><option>已掌握</option></select></div><div id="realHits"></div>`);
 function filterReal(){
  const word=$('#rQuery').value.toLowerCase().trim(),kind=$('#rType').value,status=$('#rState').value;
  const hits=list.filter(({q,p,r})=>(!kind||q.type===kind)&&(!status||realGrade(r)===status||status==='待订正'&&needsReview(r))&&[q.no,q.q,p.name,p.kind,p.note].join(' ').toLowerCase().includes(word));
  $('#realHits').innerHTML='<p class="meta">共 '+hits.length+' 题</p>'+hits.map(({p,i,q,r})=>go(realPath(p,i),'<small>'+p.name+'　·　'+(i+1)+'　·　'+q.type+'　·　'+realGrade(r)+'</small><span>'+realText(q.q.replace(/@@[\w-]+@@/g,'〔图〕'))+'</span>','realHit')).join('')
 }
 $('#rType').onchange=$('#rState').onchange=$('#rQuery').oninput=filterReal;filterReal();$('#rQuery').focus()
}
function wireExams(){
 const root=$('.real'),p=papersOf(subject).find(x=>x.id===root.dataset.set),i=Number(root.dataset.at),q=drills[p.id][i];
 const form=$('#realForm'),field=$('#realValue');
 state.real??={};state.real[p.id]??={};
 const r=state.real[p.id][i]??={};
 function refresh(target){
  state.realLast=p.id;state.cursor[p.id]=i;save();render();
  const focus=$(target);
  if(focus){focus.focus({preventScroll:true});focus.scrollIntoView({block:'nearest'})}
 }
 if(field){field.value=r.value||'';field.readOnly=!!r.reveal}
 form.oninput=()=>{
  if(r.reveal)return;
  r.value=field?field.value:form.elements.choice.value;
  $('#realMsg').textContent='';state.realLast=p.id;state.cursor[p.id]=i;save()
 };
 form.onsubmit=e=>{
  e.preventDefault();if(r.reveal)return;
  const v=(field?field.value:form.elements.choice.value).trim();
  if(!v){$('#realMsg').textContent=q.options?'请先选择一个答案。':'请先写下答案。';return}
  const ok=q.key?realCheck(q,v):null;
  if(q.key&&ok===null){$('#realMsg').textContent='无法识别这个数值，请检查括号和运算符，或输入小数。';return}
  Object.assign(r,{value:v,reveal:true,ok,edit:false,pending:!q.key&&needsReview(r)});
  refresh('.realResult')
 };
 $('#setPicker').onchange=e=>{location.hash=route(subject,'papers/'+e.target.value)};
 root.onclick=e=>{
  const b=e.target.closest('button');if(!b)return;
  const d=b.dataset;
  if('catalog' in d)return realCatalog();
  if('random' in d){
   const list=realList().filter(x=>x.p!==p||x.i!==i);
   const fresh=list.filter(x=>!x.r.reveal&&!x.r.value);
   const x=shuffle(fresh.length?fresh:list)[0];
   if(x.r.reveal&&x.r.ok===false)retryReal(x.r);
   location.hash=route(subject,realPath(x.p,x.i));return
  }
  if('retry' in d){
   retryReal(r);
   refresh('#realValue,.realChoice input')
  }
  if('paperdone' in d||'giveup' in d){
   Object.assign(r,{value:r.value||('giveup' in d?'未作答':'已在纸上作答'),reveal:true,ok:'giveup' in d?false:null,edit:false});
   refresh('.realResult')
  }
  if('rate' in d){r.ok=d.rate==='yes';r.pending=false;refresh('.realStep .btn');say(r.ok?'已记录掌握':'已加入错题本')}
 }
}

;
'use strict';
const studySync=(()=>{
 const prefix=storageKey('sync2.'),cache=new Map(),before={},changed=new Set();
 let ready=false,passive=false,revision=0,running,timer,pull=false,offline=false,sessionLost=false;
 const encode=JSON.stringify,copy=v=>JSON.parse(encode(v));
 const slots=s=>{
  const r=records[s],out={};
  for(const f of ['stars','hw','done'])for(const k of r[f])out[f+'/'+k]=true;
  for(const [k,v] of Object.entries(r.answers))out['answers/'+k]=v;
  if(r.visited)out.last=r.last;
  if(r.set)out.set=r.set;
  if(r.realLast)out.realLast=r.realLast;
  for(const [p,v] of Object.entries(r.cursor||{}))out['cursor/'+p]=v;
  for(const [p,rows] of Object.entries(r.real||{}))for(const [i,v] of Object.entries(rows)){
   if(v&&Object.keys(v).length)out['real/'+p+'/'+i]=v
  }
  return out
 };
 function usable(slot,v){
  if(slot==='course')return ids.includes(v);
  if(slot==='resume')return typeof v==='string'&&/^(physics|linear|calculus|biology|chemistry)\/(tasks|run|learn\/\d{1,2}(\/(\d{1,2}[a-z]|ex|hw))?|papers\/\1-\d{1,3}\/\d{1,2})$/.test(v);
  const [s,f,k,i]=slot.split('/');if(!ids.includes(s))return false;
  const c=library[s],has=t=>c.topics.some(x=>x.id===t);
  if(f==='last')return has(v);
  if(f==='stars'||f==='done')return has(k)&&typeof v==='boolean';
  if(f==='hw')return c.chapters.some(x=>x.hw.includes(k))&&typeof v==='boolean';
  if(f==='answers')return c.questions.some(x=>String(x.id)===k)&&typeof v==='boolean';
  if(f==='realLast')return papersOf(s).some(p=>p.id===v);
  if(f==='cursor'||f==='real'){
   if(!papersOf(s).some(p=>p.id===k))return false;
   if(f==='cursor')return Number.isInteger(v)&&!!drills[k][v];
   return /^\d{1,2}$/.test(i)&&!!drills[k][i]&&v&&typeof v==='object'&&Object.entries(v).every(([k,x])=>k==='value'?typeof x==='string'&&x.length<=5000:k==='ok'?x===null||typeof x==='boolean':['reveal','edit','pending'].includes(k)&&typeof x==='boolean')
  }
  if(f==='set')return v&&typeof v.title==='string'&&!/[<>&"]/.test(v.title)&&/^(mix|wrong|[fcq]\d{1,3}|t\d{1,2}[a-z])$/.test(v.mode)&&
   Array.isArray(v.items)&&Number.isInteger(v.at)&&!!v.items[v.at]&&v.items.every(x=>{
    const q=c.questions.find(z=>z.id===x?.qid);
    return q&&Array.isArray(x.order)&&x.order.length===q.options.length&&new Set(x.order).size===x.order.length&&x.order.every(j=>Number.isInteger(j)&&j>=0&&j<q.options.length)&&(x.answer===null||x.order.includes(x.answer))
   });
  return false
 }
 function storeSlot(slot,row){
  cache.set(slot,row);
  try{localStorage.setItem(prefix+slot,encode(row))}catch{$('#warning').hidden=false}
 }
 function stage(slot,v,legacy=false){
  const cur=cache.get(slot);
  if(!usable(slot,v)||cur&&encode(cur.value)===encode(v))return;
  storeSlot(slot,{...cur,rev:cur?.rev||0,value:copy(v),dirty:true,legacy});
  if(ready)schedule()
 }
 function apply(slot){
  const v=copy(cache.get(slot).value);
  if(slot==='course'){lastCourse=v;return}
  if(slot==='resume')return;
  const [s,f,k,i]=slot.split('/'),r=records[s];
  if(['done','hw','stars'].includes(f)){
   r[f]=r[f].filter(x=>x!==k);if(v)r[f].push(k)
  }else if(f==='real'){
   r.real??={};r.real[k]??={};r.real[k][i]=v
  }else if(f==='answers'||f==='cursor'){
   r[f]??={};r[f][k]=v
  }else{
   r[f]=v;if(f==='last')r.visited=true
  }
 }
 function hydrate(){
  if(!changed.size)return;
  let visible=false;
  for(const slot of changed){
   apply(slot);
   if(slot.startsWith(subject+'/')||!location.hash||location.hash==='#home')visible=true
  }
  changed.clear();
  for(const s of ids)before[s]=copy(slots(s));
  if(!ready||!visible)return;
  if(modal.open){modal.addEventListener('close',repaint,{once:true});return}
  repaint()
 }
 function repaint(){
  const active=document.activeElement,field=active?.id==='realValue';
  const start=field?active.selectionStart:0,end=field?active.selectionEnd:0,top=scrollY;
  if(modal.open)return;
  passive=true;
  try{
   render();
   if(field&&$('#realValue')){$('#realValue').focus({preventScroll:true});$('#realValue').setSelectionRange(start,end)}
   scrollTo({top,behavior:'instant'})
  }finally{passive=false}
 }
 function record(){
  if(!ready||passive)return;
  const next=slots(subject),prev=before[subject];
  for(const k of new Set([...Object.keys(next),...Object.keys(prev)])){
   if(encode(prev[k])!==encode(next[k]))stage(subject+'/'+k,k in next?next[k]:false)
  }
  before[subject]=copy(next);
  checkpoint()
 }
 function checkpoint(){
  if(!ready||passive)return;
  const path=location.hash.slice(1).split('/');
  if(ids.includes(path[0]))path.shift();
  const [page,n,t]=path;
  stage('course',subject);
  let next;
  if(page==='papers'&&state.realLast)next=realPath({id:state.realLast},state.cursor[state.realLast]);
  if(page==='learn'&&point(state.last))next='learn/'+(point(state.last).n)+'/'+(['ex','hw'].includes(t)?t:state.last);
  if(page==='run'&&state.set)next=state.set.finished?'':page;
  if(page==='tasks'&&subject==='physics')next=page;
  if(next)stage('resume',subject+'/'+next)
 }
 function resume(){
  const path=cache.get('resume')?.value;
  if(!path)return null;
  const [s,page,k,i]=path.split('/'),r=records[s];
  if(page==='papers'&&drills[k]?.[i-1])return {href:'#'+path,label:'继续真题 · 第 '+i+' 题',s};
  if(page==='run'&&r.set&&!r.set.finished)return {href:'#'+path,label:'继续自测 · 第 '+(r.set.at+1)+' 题',s};
  if(page==='learn'||page==='tasks')return {href:'#'+path,label:'继续学习',s};
  return null
 }
 function restore(){
  const migrated=prefix+'imported';
  try{
   for(let i=0;i<localStorage.length;i++){
    const key=localStorage.key(i);
    if(!key?.startsWith(prefix)||key===migrated)continue;
    const slot=key.slice(prefix.length);
    try{
     const v=JSON.parse(localStorage.getItem(key));
     if(usable(slot,v.value)&&Number.isSafeInteger(v.rev)&&v.rev>=0)cache.set(slot,v)
    }catch{}
   }
   if(!localStorage.getItem(migrated)){
    function seed(k,v){if(!cache.has(k))stage(k,v,true)}
    for(const s of ids)for(const [k,v] of Object.entries(slots(s)))seed(s+'/'+k,v);
    const r=records[lastCourse],p=r.realLast;
    if(localStorage.getItem(storageKey('last'))){
     seed('course',lastCourse);
     if(p&&Number.isInteger(r.cursor?.[p]))seed('resume',lastCourse+'/papers/'+p+'/'+(r.cursor[p]+1));
     else if(r.set&&!r.set.finished)seed('resume',lastCourse+'/run');
     else if(r.visited)seed('resume',lastCourse+'/learn/'+parseInt(r.last)+'/'+r.last)
    }
    localStorage.setItem(migrated,'1')
   }
  }catch{$('#warning').hidden=false}
  for(const s of ids)records[s]={done:[],stars:[],hw:[],answers:{},last:'1a',set:null};
  for(const k of cache.keys())apply(k);
  for(const s of ids)before[s]=copy(slots(s));
  selectCourse(lastCourse)
 }
 const conflicts=()=>[...cache].filter(([,r])=>r.remote!==undefined);
 const pending=()=>[...cache].filter(([,r])=>r.dirty&&r.remote===undefined);
 function status(){
  const msg=sessionLost?'请重新登录':offline?'同步暂停，点击重试':conflicts().length?'有记录待合并':pending().length||!ready?'正在同步…':'已同步';
  document.querySelectorAll('[data-sync]').forEach(el=>{el.textContent=msg;el.dataset.issue=String(offline||conflicts().length>0)});
  $('#syncAlert').hidden=!(offline||conflicts().length);
  $('#syncAlert').textContent=offline?'同步暂停，请联网后重试。':'有不同设备的作答待确认，点击选择版本。'
 }
 function schedule(){
  clearTimeout(timer);timer=setTimeout(()=>sync(false),400);status()
 }
 async function request(changes){
  const headers={'X-Atlas-User':viewer.name};
  const options={headers,cache:'no-store',signal:AbortSignal.timeout(12000)};
  if(changes)Object.assign(options,{method:'POST',body:encode({changes}),keepalive:true,headers:{...headers,'X-Atlas':'1','Content-Type':'application/json'}});
  const res=await window.studyRequest('/api/progress'+(changes?'':'?after='+revision),options);
  if([401,403].includes(res.status)){sessionLost=true;location.reload()}
  if(!res.ok)throw Error('sync '+res.status);
  return res.json()
 }
 function merge(row,sent){
  const {slot,value,rev}=row,cur=cache.get(slot);
  if(!usable(slot,value)||cur?.rev>=rev)return;
  if(sent&&encode(value)===encode(sent.value)&&cur!==sent){
   storeSlot(slot,{...cur,rev});return
  }
  if(cur?.dirty&&encode(cur.value)!==encode(value)){
   if(/\/(real\/|set$|answers\/)/.test(slot)){
    storeSlot(slot,{...cur,rev,remote:value});return
   }
   // Older navigation must not move the learner away from a newer checkpoint.
  }
  storeSlot(slot,{value,rev});
  if(!cur||encode(cur.value)!==encode(value))changed.add(slot)
 }
 async function transfer(){
  try{
   do{
    if(pull){
     pull=false;
     let page;
     do{
      page=await request();
      for(const row of page.rows){merge(row);revision=row.rev}
     }while(page.more)
    }
    while(pending().length){
     const batch=new Map(),changes=[];
     let size=0;
     for(const [slot,row] of pending()){
      const c={slot,base:row.rev,value:row.value},bytes=new TextEncoder().encode(encode(c)).length+1;
      if(changes.length>=24||size+bytes>54000)break;
      changes.push(c);batch.set(slot,row);size+=bytes
     }
     if(!changes.length)throw Error('record too large');
     const result=await request(changes);
     if(result.rows.length!==changes.length)throw Error('incomplete sync');
     for(const row of result.rows)merge(row,batch.get(row.slot))
    }
   }while(pull);
   offline=false
  }catch{offline=true}
  finally{hydrate();status()}
  return !offline&&!pending().length
 }
 function sync(read=true){
  if(read)pull=true;
  if(!running)running=transfer().finally(()=>{running=null});
  return running
 }
 function resolve(){
  const pair=conflicts()[0];if(!pair)return;
  const [slot,r]=pair,[s,f,k,i]=slot.split('/');
  const title=f==='real'?papers.find(p=>p.id===k).name+' · 第 '+(+i+1)+' 题':f==='set'?'自测进度':'自测第 '+k+' 题';
  const describe=v=>f==='real'?(v.value||'空白')+' · '+realGrade(v):f==='set'?v.title+' · 第 '+(v.at+1)+' 题'+(v.finished?' · 已完成':''):v?'已答对':'待订正';
  openPanel('选择保留的记录','<p>'+subjects[s][0]+'　'+title+'</p><h3>这台设备</h3><pre id="mine"></pre><h3>账号中的版本</h3><pre id="theirs"></pre><div class="actions"><button class="btn" data-keep="mine">保留本机</button><button class="btn primary" data-keep="remote">保留账号版本</button></div>');
  $('#mine').textContent=describe(r.value);$('#theirs').textContent=describe(r.remote);
  modal.querySelectorAll('[data-keep]').forEach(b=>b.onclick=async()=>{
   modal.close();
   if(cache.get(slot)!==r)return resolve();
   const mine=b.dataset.keep==='mine';
   storeSlot(slot,{value:mine?r.value:r.remote,rev:r.rev,dirty:mine});
   if(!mine){changed.add(slot);hydrate()}
   await sync();resolve()
  })
 }
 async function start(){
  restore();status();
  await sync();ready=true;status();
  window.addEventListener('hashchange',render);render();
  document.addEventListener('click',async e=>{
   if(!e.target.closest('[data-sync],#syncAlert'))return;
   const ok=await sync();
   if(conflicts().length){if(modal.open)modal.close();resolve()}
   else say(ok?'学习记录已同步':'暂时无法同步，请稍后重试')
  });
  let reading;
  window.addEventListener('scroll',()=>{
   clearTimeout(reading);
   if(passive||!$('.reading .note'))return;
   const hash=location.hash;
   reading=setTimeout(()=>{
    if(location.hash!==hash||modal.open||document.hidden)return;
    const items=[...document.querySelectorAll('.reading .note')];
    const at=items.filter(el=>el.getBoundingClientRect().top<=Math.max(150,innerHeight*.34)).at(-1);
    const id=at?.id.slice(2);
    if(id&&point(id)&&state.last!==id){state.last=id;state.visited=true;record()}
   },700)
  },{passive:true});
  window.addEventListener('online',()=>sync());
  window.addEventListener('pagehide',()=>sync(false));
  document.addEventListener('visibilitychange',()=>sync(!document.hidden));
  window.addEventListener('pageshow',e=>{if(e.persisted)sync()});
  setInterval(()=>{if(!document.hidden)sync()},45000)
 }
 return {start,sync,record,checkpoint,resume,status,get passive(){return passive}}
})();

;
'use strict';
function mountAccounts(root,request){
 root.innerHTML='<form id="issue"><input required autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="新用户名，例如 student01" aria-label="新用户名" minlength="3" maxlength="31" pattern="[A-Za-z][A-Za-z0-9_\\-]{2,30}" title="以字母开头，共 3–31 位，支持数字、下划线和连字符"><button type="submit" class="btn primary">新增账号</button></form><div id="issued" role="status"></div><div class="between userCount"><b>学生账号</b><span id="countMembers"></span></div><div id="members">正在读取账号…</div>';
 const form=root.querySelector('form'),input=form.querySelector('input'),list=root.querySelector('#members'),issued=root.querySelector('#issued'),count=root.querySelector('#countMembers');
 let busy=false,locked=false;
 function lock(message){
  locked=true;
  root.replaceChildren();
  const text=document.createElement('p');text.textContent=message;root.append(text)
 }
 function disable(value){
  for(const b of root.querySelectorAll('input,button'))b.disabled=value
 }
 async function refresh(){
  try{
   const rows=await request();
   if(locked)return;
   count.textContent=rows.filter(a=>a.enabled).length+' 个正常 / 共 '+rows.length+' 个';
   list.replaceChildren();
   for(const a of rows){
    const row=document.createElement('div');row.className='member';
    const name=document.createElement('b'),status=document.createElement('span');
    name.textContent=a.name;status.textContent=a.enabled?'正常':'已停用';
    row.append(name,status);
    for(const [action,label] of [['reset','重置密码'],a.enabled?['disable','停用']:['enable','恢复']]){
     const b=document.createElement('button');
     b.className='link';b.dataset.action=action;b.dataset.name=a.name;b.textContent=label;
     b.onclick=()=>{if(confirm('确认对 '+a.name+' 执行「'+label+'」？原有登录会话将失效。'))change(action,a.name)};
     row.append(b)
    }
    list.append(row)
   }
   if(!rows.length)list.textContent='还没有学生账号。'
  }catch(e){
   if(e.expired)return lock(e.message);
   list.textContent=e.message+' ';
   const retry=document.createElement('button');retry.className='link';retry.textContent='重新加载';retry.onclick=refresh;list.append(retry)
  }finally{disable(busy)}
 }
 async function change(action,name){
  if(busy||locked)return;
  busy=true;disable(true);issued.textContent='正在处理…';
  try{
   const user=await request({action,name});
   if(locked)return;
   if(user.password){
    issued.innerHTML='<b>请立即保存，关闭后不再显示</b><textarea readonly rows="2" aria-label="新账号凭据"></textarea>';
    issued.querySelector('textarea').value='用户名　'+user.name+'\n密码　'+user.password;
    if(action==='create')input.value='';
    issued.scrollIntoView({block:'nearest'})
   }else issued.textContent=user.name+(action==='enable'?' 已恢复':' 已停用，原会话已失效');
   await refresh()
  }catch(e){if(e.expired)lock(e.message);else issued.textContent=e.message}
  finally{busy=false;disable(false)}
 }
 form.onsubmit=e=>{e.preventDefault();change('create',input.value.trim())};
 disable(true);refresh();
 return {lock,refresh}
}

;
async function service(path,payload){
 const r=await window.studyRequest('/api/'+path,payload?{method:'POST',headers:{'Content-Type':'application/json','X-Atlas':'1'},body:JSON.stringify(payload)}:{cache:'no-store'});
 if(r.status===401){location.reload();throw Error('登录已过期')}
 const result=await r.json();if(!r.ok)throw Error(result.message||'请求失败');return result
}
const control=viewer.name==='admin'?window.atlasControl:null;
const isManager=viewer.admin||!!control;
function profile(){
 openPanel(isManager?'账号管理':'我的账号','<div class="between who"><span>'+viewer.name+' · '+(isManager?'管理员':'学生')+'</span>'+button('data-signout','退出登录','btn small')+'</div><p>学习进度、错题、收藏和作答草稿随账号同步。换设备前请确认已同步。</p><p>学习记录　<button class="link" data-sync>立即同步</button></p>'+(isManager?'<div id="accountList"></div>':'<p>密码遗失请联系管理员。</p>'));
 studySync.status();
 if(!isManager)return;
 const root=$('#accountList');
 if(control?.url){
  root.innerHTML='<p>在独立窗口新增账号、重置密码或停用与恢复账号。</p><a id="manageLink" class="btn primary" target="_blank" rel="noopener noreferrer">打开账号管理窗口 ↗</a>';
  $('#manageLink').href=control.url;
  return
 }
 const panel=mountAccounts(root,control?.request||(payload=>service('accounts',payload)));
 modal.addEventListener('close',()=>panel.lock(''),{once:true})
}
document.addEventListener('click',async e=>{
 if(e.target.closest('[data-profile]'))profile();
 if(e.target.closest('[data-signout]')){
  try{if(!await studySync.sync(false)&&!confirm('仍有记录未同步。退出后需要在本机重新登录才能重试，仍要退出吗？'))return;await service('logout',{});location.reload()}catch{say('退出失败，请重试')}
 }
});
document.querySelector('dialog').addEventListener('close',()=>{const field=document.querySelector('#issued');if(field)field.replaceChildren()});
async function checkSession(){
 try{const now=await service('me');if(now.name!==viewer.name)location.reload()}catch{}
}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)checkSession()});
window.addEventListener('pageshow',e=>{if(e.persisted)checkSession()});
setInterval(()=>{if(!document.hidden)checkSession()},90000);

;
function readingData(t,s=subject){
 return typeof courseReading==='undefined'?null:courseReading[s]?.[t.id]
}
function readingText(text){
 return text.split('$').map((f,i)=>i%2?math(f):f.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')).join('')
}
function readingItems(t,s=subject){
 const book=readingData(t,s);
 if(!book)return [];
 return [...book.lessons.map((row,i)=>['l'+i,'精讲',row]),...book.extra.map((row,i)=>['x'+i,'延伸',row])]
}
function readingLink(t,key){
 return 'learn/'+t.n+'/'+t.id+'/'+key
}
function readingIndex(list){
 const groups=list.map(t=>[t,readingItems(t)]).filter(([,rows])=>rows.length);
 if(!groups.length)return '';
 const count=groups.reduce((n,[t])=>n+readingData(t).lessons.length,0);
 const more=groups.reduce((n,[t])=>n+readingData(t).extra.length,0);
 return `<details class="reading-index panel"><summary>精读目录 <span>${count} 节精讲${more?' · '+more+' 篇延伸':''}</span></summary>
 <div>${groups.map(([t,rows])=>`<section><b>${t.n}　${t.title}</b>${rows.map(([key,label,[title]])=>go(readingLink(t,key),'<small>'+label+'</small>'+readingText(title),'reading-jump')).join('')}</section>`).join('')}</div></details>`
}
function readingBody(t){
 const book=readingData(t);
 if(!book)return '';
 const r=readingText;
 const lessons=book.lessons.map(([title,a,b,question,steps,ask,answer],i)=>
  `<section id="t-${t.id}-l${i}" class="deep-lesson">
   <div class="deep-label">精讲 ${String(i+1).padStart(2,'0')}</div><h4>${r(title)}</h4>
   <p>${r(a)}</p><p>${r(b)}</p>
   <div class="worked-reading"><div class="deep-label">例题</div><p>${r(question)}</p>
    <details><summary>查看分步解答</summary><ol>${steps.split('~').map(x=>'<li>'+r(x)+'</li>').join('')}</ol></details>
   </div>
   <details class="self-reading"><summary><b>自检</b> ${r(ask)}</summary><p>${r(answer)}</p></details>
  </section>`).join('');
 const extra=book.extra.map(([title,source,body],i)=>
  `<details class="extra-reading" id="t-${t.id}-x${i}"><summary>${r(title)} <small>${r(source)}</small></summary>
   ${body.split('¶').filter(x=>x.trim()).map(x=>'<p>'+r(x.trim())+'</p>').join('')}</details>`).join('');
 return '<div class="deep-text">'+lessons+(extra?'<div class="deep-label further">延伸阅读</div>'+extra:'')+'</div>'
}
function readingSearch(s,data,word,hits){
 for(const t of data.topics)for(const [key,label,row] of readingItems(t,s)){
  if(row.some(v=>v.toLowerCase().includes(word))){
   hits.push([row[0].toLowerCase().includes(word)?0:2,route(s,readingLink(t,key)),subjects[s][0]+' · '+label,readingText(row[0])])
  }
 }
}
function revealReading(id,key){
 const parent=document.getElementById('t-'+id);
 if(!parent)return;
 const el=/^[xl]\d+$/.test(key)?document.getElementById(parent.id+'-'+key):null;
 if(el?.tagName==='DETAILS')el.open=true;
 (el||parent).scrollIntoView({block:'start'})
}

;
'use strict';
const $ = s=>document.querySelector(s), app=$('#app'), modal=$('#modal');
loadRecords();selectCourse(lastCourse);
function save(){studySync.record()}
const navItems=[['home','研习首页'],['overview','课程目录'],['formulas','知识速查'],['quiz','练习自测'],['papers','真题集'],['wrong','错题本']];
const math=(f,displayMode=false)=>katex.renderToString(f,{displayMode,throwOnError:true,strict:'ignore'});
const rich=s=>s.replace(/\$([^$]*)\$/g,(_,f)=>math(f));
const eqs=t=>subject==='biology'?'<div class="eq prose">'+t.eq+'</div>':'<div class="eq">'+t.eq.split(';').map(f=>'<div class="eq-line">'+f.split(/,\\quad\s*/).map(part=>math(part,true)).join('')+'</div>').join('')+'</div>';
const ref=sourceInfo;
const go=(url,html,cls='btn')=>`<a class="${cls}" href="${url==="home"?"#home":route(subject,url)}">${html}</a>`;
const button=(attrs,html,cls='btn')=>`<button class="${cls}" ${attrs}>${html}</button>`;
const percent=(x,y)=>Math.round(x/y*100);
const wrongs=()=>questions.filter(q=>state.answers[q.id]===false);
const answered=()=>Object.keys(state.answers).length;
const doneCount=n=>byChapter(topics,n).filter(t=>state.done.includes(t.id)).length;
const count=(n,list=topics)=>byChapter(list,n).length;
const progress=n=>percent(doneCount(n),count(n));
const meter=p=>`<div class="meter"><i style="width:${p}%"></i></div>`;
const startBtn=(mode,label,cls='btn primary')=>button('data-start="'+mode+'"',label,cls);
const current=()=>point(state.last)||topics[0];
let noticeTimer,filter='全部';
function say(s){clearTimeout(noticeTimer);$('#toast').textContent=s;$('#toast').classList.add('on');noticeTimer=setTimeout(()=>$('#toast').classList.remove('on'),2100)}
function titlebar(title,desc,action=''){return `<div class="titlebar"><div><h1>${title}</h1><p>${desc}</p></div>${action}</div>`}
function toggle(key,v){let list=state[key];if(list.includes(v))list.splice(list.indexOf(v),1);else list.push(v);save()}
function chapterRow(c){
 const n=c.n, p=progress(n);
 return go('learn/'+n,`${sectionArt(n)}<div class="ch-main"><div class="ch-name"><span>第 ${n} ${unit()}</span><b>${c.title}</b></div><div class="tags">${c.tags}</div></div><div class="mini"><span>${p}%</span>${meter(p)}</div>${icon('chevron',18)}`,'chapter');
}
function facets(){return '<div class="filters">'+['全部','力学','热学','静电学'].map(x=>button('data-group="'+x+'" aria-pressed="'+(filter===x)+'"',x,'filter')).join('')+'</div>'}
function overview(){
 let pc=percent(state.done.length,topics.length);
 return `${courseIntro()}${roadmap()}${readingIndex(topics)}
 <div class="dash"><section><div class="section-head"><h2>学习目录</h2>${subject==="physics"?facets():""}</div>
 <div class="rows">${chapters.filter(c=>subject!=='physics'||filter==='全部'||filter===c.group).map(chapterRow).join('')}</div>
 </section>
 <aside class="side">
 <section class="panel progress"><h3>${icon('chart',21)}学习进度</h3>
 <div class="pbody"><div class="ring" style="--p:${pc}%"><strong>${pc}<small>%</small></strong></div>
 <div class="stats">${[['掌握知识点',state.done.length,topics.length,'learn'],['已做练习',answered(),questions.length,'quiz'],['待订正',wrongs().length,null,'wrong']].map(([label,v,of,url])=>go(url,`<span>${label}</span><b>${v}${of?'<small> / '+of+'</small>':''}</b>`,'stat')).join('')}</div></div>
 </section>
 <section class="panel focus"><h3>${icon('target',22)}${subject==='physics'?'考前重点':'专题选读'}</h3>
 ${focusAreas.map(([name,id],i)=>go('focus/'+i,`<span class="tag a${id[0]}">第 ${point(id).n} ${unit()}</span><span>${name}</span>${icon('chevron',16)}`,'focus-row')).join('')}
 <p class="meta">${subject==='physics'?'依据第 32 讲第 36 页的重点提醒':'按主题串联讲解、例题和自测'}</p></section>
 ${subject==='physics'?go('tasks',icon('notes',22)+'<b>教材习题清单</b><span>'+state.hw.length+' / '+chapters.flatMap(c=>c.hw).length+'</span>'+icon('chevron',16),'panel task-link'):go('formulas',icon('save')+'我的收藏<span>'+state.stars.length+'</span>','panel task-link')}
 </aside></div>`;
}
function savedButton(id){const active=state.stars.includes(id);return button('data-star="'+id+'" aria-label="'+(active?'取消收藏':'收藏知识点')+'" aria-pressed="'+active+'"',icon('save',21),'star')}
function mastery(id){const done=state.done.includes(id);return button('data-master="'+id+'" aria-pressed="'+done+'"',icon('tick',17)+(done?'已掌握':'标记掌握'),'btn small')}
function card(t,formulaOnly=false){
 return `<article class="panel note" id="t-${t.id}"><div class="between"><h3>${t.title}</h3>${savedButton(t.id)}</div>
 <div class="meta">${ref(t)}</div>
 ${formulaOnly?'':'<p>'+rich(t.body)+'</p>'}${formulaOnly?'':diagram(subject,t.id)}${eqs(t)}${formulaOnly?"":readingBody(t)}
 <div class="tip">${icon('bulb')}<span>${rich(t.tip)}</span></div>
 <div class="note-end">${formulaOnly?go('learn/'+t.n+'/'+t.id,'查看原理','link'):mastery(t.id)}
 ${questions.some(q=>q.topic===t.id)?startBtn('t'+t.id,'随堂练习','link'):''}</div></article>`
}
function example(e){
 return `<article class="panel example"><h3>${e.title}</h3><p>${rich(e.ask)}</p>
 <details><summary>查看分步解析</summary><ol>${e.steps.map(s=>'<li>'+rich(s)+'</li>').join('')}</ol>
 ${go('learn/'+e.n+'/'+e.topic,point(e.topic).title,'link')}</details></article>`
}
function homework(c){
 const note={1:"1-30 保留符号结果即可，不用代入数值。",2:"2-7 可再用质心系解一遍，对比两种思路。",7:"7-65 要求用两种方法求解。"}[c.n];
 return `<section class="panel task-card" id="tasks-${c.n}"><div class="between"><h3>第 ${c.n} ${unit()}　${c.title}</h3><span class="meta">习题从 p. ${c.ex} 开始</span></div><div class="hw">${c.hw.map(id=>'<label><input type="checkbox" data-hw="'+id+'" '+(state.hw.includes(id)?'checked':'')+'><span>'+id+'<small>课件 '+assignmentPages[id]+'</small></span></label>').join('')}</div>${note?'<p class="meta assignment">'+note+'</p>':''}</section>`
}
function learn(c,id){
 const n=c.n, ts=byChapter(topics,n);
 if(!studySync.passive){state.last=ts.some(t=>t.id===id)?id:ts[0].id;state.visited=true;save()}
 const list=chapters.map(x=>go('learn/'+x.n,'<span>'+x.n+'</span>'+x.title,x===c?'chapterTab selected':'chapterTab')).join('');
 return `<div class="reading"><aside class="panel rail"><h3>章节目录</h3>${list}</aside><div class="read-main">
 <div class="meta crumb">${go('overview',subjects[subject][0],'link')} / 第 ${n} ${unit()}</div>
 <h1>${c.title}</h1><div class="caption">${subject==='physics'?'教材 p. '+c.p+'–'+((chapter(n+1)?.p||338)-1)+'　·　课件 '+c.lectures:subjects[subject][0]}　·　<span id="mc">已掌握 ${doneCount(n)} / ${ts.length}</span></div>
 <p>${c.lead}</p>${anchorGuide(ts)}
 <div class="tabs">${[['','知识梳理'],['ex','例题解析'],['hw','教材习题']].filter(([v])=>v!=='hw'||subject==='physics').map(([v,name])=>go('learn/'+n+(v?'/'+v:''),name,'tab '+((v?v===id:!['ex','hw'].includes(id))?'active':''))).join('')}${startBtn('c'+n,'章节自测','link')}</div>
 ${id==='ex'?byChapter(worked,n).map(example).join(''):id==='hw'?homework(c)+'<p class="meta">课件中指定的教材习题编号。请在原书中完成，勾选后记录进度。</p>':
 readingIndex(ts)+(ts.length>1?'<div class="jump">'+ts.map(t=>go('learn/'+n+'/'+t.id,t.title,'jump-link')).join('')+'</div>':'')+ts.map(t=>card(t)+(subject==='physics'?labFor(t.id):'')).join('')}
 <div class="actions bottom">${go('learn/'+n+(id==='ex'?(subject==='physics'?'/hw':''):id==='hw'?'':'/ex'),id==='ex'?(subject==='physics'?'教材习题':'回到知识梳理'):id==='hw'?'回到知识梳理':'查看例题')}${startBtn('c'+n,'章节自测 · '+count(n,questions)+' 题')}
 ${n<chapters.length?go('learn/'+(n+1),'下一'+unit(),'link'):go('overview',subjects[subject][0],'link')}</div></div></div>`
}
function focusPage(i){
 const [title,...ids]=focusAreas[i], mode='f'+i;
 return `<div class="reader"><div class="crumb">${go('overview',subjects[subject][0],'link')} / 考前重点</div>${titlebar(title,subjects[subject][0]+'　｜　第 '+point(ids[0]).n+' '+unit(),startBtn(mode,'专题练习 · '+pool(mode).length+' 题'))}
 ${ids.map(id=>card(point(id))+(subject==='physics'?labFor(id):'')).join('')}<h2>例题解析</h2>${worked.filter(e=>ids.includes(e.topic)).map(example).join('')}
 <div class="actions bottom">${startBtn(mode,'开始专题练习')}${go(i===4?'overview':'focus/'+(i+1),i===4?'返回目录':'下一个专题')}</div></div>`
}
function formulaPage(){
 return titlebar('知识速查','查看本课程的关键关系与易错点。收藏会同步到你的账号。')+
 `<div class="tools"><label>${icon('search')}<input type="search" id="ff" placeholder="在本科目中搜索" aria-label="查找知识点"></label>
 <select id="fc" aria-label="筛选章节"><option value="">全部章节</option>${chapters.map(c=>'<option value="'+c.n+'">第 '+c.n+' '+unit()+'</option>').join('')}</select>
 ${button('id="only" aria-pressed="false"',icon('save')+'仅收藏')}</div><div id="found" class="grid"></div>`
}
const matchText=(t,s)=>[t.title,t.body,t.tip,t.eq,t.sec,chapter(t.n).title,...readingItems(t).flat(2)].join(' ').toLowerCase().includes(s);
function updateFormulas(){
 const query=$('#ff').value.trim().toLowerCase(), n=$('#fc').value;
 const list=topics.filter(t=>(!n||t.n==n)&&matchText(t,query)&&($('#only').ariaPressed!=='true'||state.stars.includes(t.id)));
 $('#found').innerHTML=list.map(t=>card(t,true)).join('')||'<div class="panel empty">没有匹配的知识点，可以调整筛选条件。</div>'
}
function quizPage(){
 return titlebar('练习自测','按学习单元做题，或从各单元抽题自测。这里是原创练习，去真题集可在线作答历年题。',startBtn('mix',icon('pen')+'综合自测 · '+mixCount()+' 题'))+
 (state.set&&!state.set.finished?'<div class="resume panel">上次练习 · '+state.set.title+'　'+(state.set.at+1)+' / '+state.set.items.length+go('run','继续答题','link')+'</div>':'')+
 '<div class="rows">'+chapters.map(c=>`<div class="chapter">${sectionArt(c.n)}<div class="ch-main"><div class="ch-name"><span>第 ${c.n} ${unit()}</span><b>${c.title}</b></div><div class="tags">已答 ${byChapter(questions,c.n).filter(q=>q.id in state.answers).length} / ${count(c.n,questions)} 题　·　例题 ${count(c.n,worked)} 道</div></div>${startBtn('c'+c.n,'开始练习','btn small')}</div>`).join('')+'</div><div class="bottom actions">'+go('wrong','我的错题')+(subject==='physics'?go('tasks','教材习题清单'):'')+'</div>'
}
function wrongPage(){
 const qs=wrongs(),rb=realWrongs().length;
 return '<div class="reader">'+titlebar('错题本',qs.length+rb?'重做答对后，题目会自动移出错题本。':'当前没有待订正的题目。',qs.length?startBtn('wrong','自测重做 · '+qs.length+' 题'):go('quiz','选择练习','btn primary'))+
 realReview()+qs.map(q=>`<article class="panel example"><div class="meta">第 ${q.n} ${unit()} · ${point(q.topic).title}</div><p>${rich(q.ask)}</p><div class="between">${go('learn/'+q.n+'/'+q.topic,'复习知识点','link')}${startBtn('q'+q.id,'重新作答','btn small')}</div></article>`).join('')+'</div>'
}
function shuffle(a){a=[...a];for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function pool(mode){
 let k=mode.slice(1);
 if(mode==='mix')return shuffle(chapters.flatMap(c=>shuffle(byChapter(questions,c.n)).slice(0,2)));
 if(mode==='wrong')return wrongs();
 if(mode[0]==='c')return byChapter(questions,k);
 if(mode[0]==='t')return questions.filter(q=>q.topic===k);
 if(mode[0]==='q')return questions.filter(q=>q.id===+k);
 return questions.filter(q=>focusAreas[k].slice(1).includes(q.topic))
}
function begin(mode){
 const qs=pool(mode);
 if(!qs.length){say('目前没有待订正的题目');return}
 const title=mode==='mix'?'综合自测':mode==='wrong'?'错题重练':mode[0]==='f'?focusAreas[mode.slice(1)][0]:mode[0]==='c'?chapter(qs[0].n).title:point(qs[0].topic).title;
 state.set={title,mode,at:0,items:shuffle(qs).map(q=>({qid:q.id,order:shuffle(q.options.map((_,i)=>i)),answer:null}))}; save();
 if(location.hash===route(subject,'run'))render();else location.hash=route(subject,'run')
}
const getQ=item=>questions[item.qid-1];
function run(){
 const r=state.set;if(!r)return quizPage();
 if(r.finished){
  const successes=r.items.filter(x=>x.answer===0).length;
  return '<div class="reader">'+titlebar('练习完成',r.title+'　·　答对 '+successes+' / '+r.items.length+' 题',go('papers','历年真题'))+
  '<div class="actions bottom">'+(successes<r.items.length?startBtn('wrong','重做错题'):'')+(r.mode!=='wrong'?startBtn(r.mode,'再练一次','btn'):'')+'</div>'+r.items.map(item=>{
   const q=getQ(item);
   return `<article class="panel example"><div class="${item.answer===0?'good':'bad'}">${item.answer===0?'答对':'答错'} · ${point(q.topic).title}</div><p>${rich(q.ask)}</p><p>正确答案　${rich(q.options[0])}</p><p>${rich(q.why)}</p>${go('learn/'+q.n+'/'+q.topic,'回到知识点','link')}</article>`}).join('')+'</div>'
 }
 const item=r.items[r.at],q=getQ(item),done=item.answer!==null;
 return `<div class="reader test"><div class="between"><h2>${r.title}</h2>${go('quiz','暂停练习','link')}</div>
 <div class="between"><span>第 ${q.n} ${unit()} · ${point(q.topic).title}</span><b>${r.at+1} / ${r.items.length}</b></div>
 ${meter(percent(r.at+(done?1:0),r.items.length))}
 <section class="panel question"><h3>${rich(q.ask)}</h3>
 ${item.order.map((index,i)=>button('data-option="'+index+'" '+(done?'disabled':''),'<b>'+'ABCD'[i]+'</b><span>'+rich(q.options[index])+'</span>','option '+(done?(index===0?'yes':item.answer===index?'no':''):''))).join('')}
 ${done?`<div class="feedback"><b class="${item.answer===0?'good':'bad'}">${item.answer===0?'回答正确':'回答有误 · 正确答案为 '+'ABCD'[item.order.indexOf(0)]}</b><p>${rich(q.why)}</p>
 <div class="between">${go('learn/'+q.n+'/'+q.topic,'查看知识点','link')}${button('data-next',r.at===r.items.length-1?'查看结果':'下一题','btn primary')}</div></div>`:''}
 </section></div>`
}
function answer(v){
 const r=state.set,item=r.items[r.at];
 if(item.answer!==null||r.finished)return;
 item.answer=v;state.answers[item.qid]=v===0;save();app.innerHTML=run();$('[data-next]').focus({preventScroll:true})
}
function openPanel(title,html){
 modal.innerHTML='<div class="between"><h2 id="dialogTitle">'+title+'</h2>'+button('data-close aria-label="关闭"',icon('cross'),'star')+'</div>'+html;
 modal.showModal()
}
function about(){
 if(!location.hash||location.hash==='#home')return openPanel('资料说明',ids.map(s=>'<h3>'+subjects[s][0]+'</h3><p>'+subjects[s][2]+'</p>').join('')+'<p>例题和自测均为原创练习。掌握进度、收藏和错题随账号同步。</p>');
 if(subject!=='physics')return openPanel('资料说明','<p>'+subjects[subject][2]+'</p><p>配套例题和自测为原创练习。学习进度按课程同步到你的账号。</p>');
 openPanel('资料说明',`<h3>大学物理 B（上） · 2026 秋</h3><p>这是一份个人整理的课程笔记。课程安排和考试范围请以任课教师的最新通知为准。</p>
 <p>本站按教材前七章整理，考前重点来自第 32 讲第 36 页，仅供安排复习顺序。</p>
 <h3>如何回查原文</h3><p>程守洙、江之永《普通物理学》第七版上册。知识点标注小节起始印刷页。课件“19·24–37”指文件名以 19 开头的 PDF 第 24–37 页。第 11 讲使用不带 (1) 的 34 页版本。</p>
 <p>例题与自测为本站编写。教材习题清单只收录课件明确列出题号的练习。本站是个人复习资料，登录同一账号即可跨设备继续学习。</p>${go('tasks','查看教材习题清单','link')}`)
}
function search(){
 openPanel('搜索学习内容','<label class="search-box">'+icon('search')+'<input id="query" type="search" placeholder="输入知识点、公式或例题关键词" aria-label="搜索学习内容"></label><div id="results"></div>');
 const input=$('#query');input.focus();
 input.oninput=()=>{
  const word=input.value.trim().toLowerCase();
  const hits=[];
  for(const s of [subject,...ids.filter(x=>x!==subject)]){
   const data=library[s];
   const relevant=t=>word?[t.title,t.body,t.tip,t.eq,data.chapters[t.n-1].title,subjects[s][0]].join(' ').toLowerCase().includes(word):s===subject&&data.focusAreas.some(a=>a.includes(t.id));
   for(const t of data.topics.filter(relevant)) hits.push([word&&t.title.includes(word)?0:1,route(s,'learn/'+t.n+'/'+t.id),subjects[s][0],t.title]);
   if(word)readingSearch(s,data,word,hits);
   if(word)for(const p of papersOf(s).filter(p=>(p.name+p.kind+p.note).toLowerCase().includes(word)))hits.push([1,route(s,'papers/'+p.id),subjects[s][0]+' · 真题',p.name]);
   if(word)for(const e of data.worked.filter(e=>(e.title+e.ask).toLowerCase().includes(word)))hits.push([2,route(s,'learn/'+e.n+'/ex'),subjects[s][0]+' · 例题',e.title]);
  }
  $('#results').innerHTML=hits.length?hits.sort((a,b)=>a[0]-b[0]).map(([,url,c,t])=>'<a class="searchItem" href="'+url+'"><small>'+c+'</small>　'+t+'</a>').join(''):'<p>未找到结果，请换一个关键词。</p>';
 };input.oninput()
}
function render(){
 if(modal.open)modal.close();
 const parts=location.hash.slice(1).split('/');
 const scoped=ids.includes(parts[0]);
 const code=scoped?parts.shift():parts[0]&&parts[0]!=='home'?'physics':lastCourse;
 selectCourse(code);
 let [page,k,id]=parts;
 if(!page)page=scoped?'overview':'home';
 if(page!=='home'&&!studySync.passive)remember();
 if(page==='learn'&&!chapter(k)){k=current().n;id=state.visited?current().id:null}
 if(subject!=='physics'&&id==='hw')id='';
 const active=({focus:'overview',learn:'overview',tasks:'overview',run:'quiz'})[page]||page;
 const totalWrong=wrongs().length+realWrongs().length;
 $('nav').innerHTML=navItems.map(([url,name])=>go(url,name+(url==='wrong'&&totalWrong&&page!=='home'?' <sup>'+totalWrong+'</sup>':''),active===url?'active':'')).join('');
 $('.find').innerHTML=icon('search')+'<span>搜索</span>';
 $('#profile').textContent=isManager?'账号管理':'我的账号';
 document.title=(page==='home'?'期末研习室':subjects[code][0])+' · 理科图鉴';
 let html='';
 if(page==='papers'){
  const opened=studySync.passive&&$('.real');
  html=opened?examPage(opened.dataset.set,String(Number(opened.dataset.at)+1)):examPage(k,id)
 }
 else if(page==='learn')html=learn(chapter(k),id);
 else if(page==='focus'&&focusAreas[+k])html=focusPage(+k);
 else if(page==='formulas')html=formulaPage();
 else if(page==='wrong')html=wrongPage();
 else if(page==='quiz')html=quizPage();
 else if(page==='run')html=run();
 else if(page==='tasks'&&subject==='physics')html='<div class="reader">'+titlebar('教材习题清单','按课件标出的教材题号去重。完成原书习题后勾选。')+chapters.map(homework).join('')+'</div>';
 else if(page==='home')html=libraryView();
 else html=overview();
 app.innerHTML=(page!=='home'&&page!=='run'?courseNav(active):'')+html;
 finishPage();alignLens();
 if(page==='papers')wireExams();
 if(page!=='home')studySync.checkpoint();
 studySync.status();
 if(page==='formulas'){updateFormulas();$('#ff').oninput=updateFormulas;$('#fc').onchange=updateFormulas}
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches)app.animate([{opacity:.35,transform:'translateY(5px)'},{opacity:1,transform:'translateY(0)'}],{duration:225,easing:'ease-out'});
 document.querySelectorAll('.lab').forEach(initLab);
 window.scrollTo(0,0);
 if(page==='learn'&&point(id))revealReading(id,parts[3])
}
document.addEventListener('click',e=>{
 const a=e.target.closest('a');
 if(a){if(modal.open)modal.close();if(a.origin===location.origin&&a.pathname===location.pathname&&a.hash&&a.hash===location.hash){e.preventDefault();render()}return}
 const b=e.target.closest('button');if(!b)return;
 const d=b.dataset;
 if('group' in d){filter=d.group;app.innerHTML=courseNav('overview')+overview()}
 if('about' in d)about();
 if('search' in d)search();
 if('close' in d)modal.close();
 if('start' in d)begin(d.start);
 if('option' in d)answer(+d.option);
 if('next' in d){const r=state.set;if(r.at===r.items.length-1)r.finished=true;else r.at++;save();render()}
 if('master' in d){toggle('done',d.master);const n=point(d.master).n;state.last=state.done.includes(d.master)?(topics.slice(topics.indexOf(point(d.master))+1).find(t=>!state.done.includes(t.id))||topics.find(t=>!state.done.includes(t.id))||point(d.master)).id:d.master;state.visited=true;save();b.outerHTML=mastery(d.master);if($('#mc'))$('#mc').textContent='已掌握 '+doneCount(n)+' / '+count(n);say(state.done.includes(d.master)?'已记录掌握进度':'已取消掌握标记')}
 if('star' in d){toggle('stars',d.star);b.outerHTML=savedButton(d.star);if($('#only')?.ariaPressed==='true')updateFormulas();say(state.stars.includes(d.star)?'已收藏到知识速查':'已取消收藏')}
 if(b.id==='only'){b.ariaPressed=b.ariaPressed==='true'?'false':'true';updateFormulas()}
});
document.addEventListener('change',e=>{if(e.target.dataset.hw)toggle('hw',e.target.dataset.hw)});
document.addEventListener('keydown',e=>{if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();if(!modal.open)search()}});
modal.addEventListener('click',e=>{if(e.target===modal&&e.target.getBoundingClientRect().top>e.clientY)modal.close()});
function alignLens(){
 const nav=$('nav'), chosen=nav.querySelector('.active');
 if(!chosen)return;
 nav.style.setProperty('--left',chosen.offsetLeft+'px');
 nav.style.setProperty('--width',chosen.offsetWidth+'px');
}
const still=matchMedia('(prefers-reduced-motion: reduce)');
let shineFrame=0;
document.addEventListener('pointermove',event=>{
 if(still.matches||event.pointerType==='touch')return;
 const target=event.target.closest('header,.btn,.volume,.find');
 if(!target)return;
 cancelAnimationFrame(shineFrame);
 shineFrame=requestAnimationFrame(()=>{
  const r=target.getBoundingClientRect();
  target.style.setProperty('--sx',(event.clientX-r.left)+'px');
  target.style.setProperty('--sy',(event.clientY-r.top)+'px');
 });
},{passive:true});
window.addEventListener('resize',alignLens);
document.fonts.ready.then(alignLens);
studySync.start();
