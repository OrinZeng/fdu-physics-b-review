'use strict';
const $ = s=>document.querySelector(s), app=$('#app'), modal=$('#modal');
const key='fdu.physics.b.2026.v1';
let state={done:[],stars:[],hw:[],answers:{},last:'1a',set:null};
try{Object.assign(state,JSON.parse(localStorage.getItem(key)||'{}'))}catch{$('#warning').hidden=false}
function save(){try{localStorage.setItem(key,JSON.stringify(state))}catch{$('#warning').hidden=false}}
const navItems=[['home','复习总览'],['learn','章节学习'],['formulas','公式速查'],['quiz','练习自测'],['wrong','错题本']];
const math=(f,displayMode=false)=>katex.renderToString(f,{displayMode,throwOnError:true,strict:'ignore'});
const rich=s=>s.replace(/\$([^$]*)\$/g,(_,f)=>math(f));
const eqs=t=>'<div class="eq">'+t.eq.split(';').map(f=>'<div class="eq-line">'+f.split(/,\\quad\s*/).map(part=>math(part,true)).join('')+'</div>').join('')+'</div>';
const ref=t=>`教材 §${t.sec} · p. ${t.page}　/　课件 ${t.slides}`;
const go=(url,html,cls='btn')=>`<a class="${cls}" href="#${url}">${html}</a>`;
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
 return go('learn/'+n,`${art(n)}<div class="ch-main"><div class="ch-name"><span>第 ${n} 章</span><b>${c.title}</b></div><div class="tags">${c.tags}</div></div><div class="mini"><span>${p}%</span>${meter(p)}</div>${icon('chevron',18)}`,'chapter');
}
function facets(){return '<div class="filters">'+['全部','力学','热学','静电学'].map(x=>button('data-group="'+x+'" aria-pressed="'+(filter===x)+'"',x,'filter')).join('')+'</div>'}
function overview(){
 let pc=percent(state.done.length,topics.length);
 return `<section class="hero">
 <div class="hero-art"></div><div class="hero-copy">
 <div class="eyebrow"><span></span>复旦大学<i></i>2026 秋季学期</div>
 <h1>大学物理<span> B</span><small>（上）</small><em>期末复习</em></h1>
 <button class="exam" data-about><span>前七章</span><i></i><span>${topics.length} 个知识点</span><i></i><span>${worked.length} 道例题</span><i></i><span>${questions.length} 道自测</span></button>
 <div class="actions">${go(state.visited?'learn/'+current().n+'/'+current().id:'learn/1',icon('book')+(state.visited?'继续学习':'开始学习'),'btn primary')}${startBtn('mix',icon('pen')+'综合自测','btn light')}</div>
 </div></section>
 <div class="dash"><section><div class="section-head"><h2>章节复习</h2>${facets()}</div>
 <div class="rows">${chapters.filter(c=>filter==='全部'||filter===c.group).map(chapterRow).join('')}</div>
 </section>
 <aside class="side">
 <section class="panel progress"><h3>${icon('chart',21)}学习进度</h3>
 <div class="pbody"><div class="ring" style="--p:${pc}%"><strong>${pc}<small>%</small></strong></div>
 <div class="stats">${[['掌握知识点',state.done.length,topics.length,'learn'],['已做练习',answered(),questions.length,'quiz'],['待订正',wrongs().length,null,'wrong']].map(([label,v,of,url])=>go(url,`<span>${label}</span><b>${v}${of?'<small> / '+of+'</small>':''}</b>`,'stat')).join('')}</div></div>
 </section>
 <section class="panel focus"><h3>${icon('target',22)}考前重点</h3>
 ${focusAreas.map(([name,id],i)=>go('focus/'+i,`<span class="tag a${id[0]}">第 ${id[0]} 章</span><span>${name}</span>${icon('chevron',16)}`,'focus-row')).join('')}
 <p class="meta">依据第 32 讲第 36 页的重点提醒</p></section>
 ${go('tasks',icon('notes',22)+'<b>教材习题清单</b><span>'+state.hw.length+' / '+chapters.flatMap(c=>c.hw).length+'</span>'+icon('chevron',16),'panel task-link')}
 </aside></div>`;
}
function savedButton(id){const active=state.stars.includes(id);return button('data-star="'+id+'" aria-label="'+(active?'取消收藏':'收藏公式')+'" aria-pressed="'+active+'"',icon('save',21),'star')}
function mastery(id){const done=state.done.includes(id);return button('data-master="'+id+'" aria-pressed="'+done+'"',icon('tick',17)+(done?'已掌握':'标记掌握'),'btn small')}
function card(t,formulaOnly=false){
 return `<article class="panel note" id="t-${t.id}"><div class="between"><h3>${t.title}</h3>${savedButton(t.id)}</div>
 <div class="meta">${ref(t)}</div>
 ${formulaOnly?'':'<p>'+rich(t.body)+'</p>'}${eqs(t)}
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
 return `<section class="panel task-card" id="tasks-${c.n}"><div class="between"><h3>第 ${c.n} 章　${c.title}</h3><span class="meta">习题从 p. ${c.ex} 开始</span></div><div class="hw">${c.hw.map(id=>'<label><input type="checkbox" data-hw="'+id+'" '+(state.hw.includes(id)?'checked':'')+'><span>'+id+'<small>课件 '+assignmentPages[id]+'</small></span></label>').join('')}</div>${note?'<p class="meta assignment">'+note+'</p>':''}</section>`
}
function learn(c,id){
 const n=c.n, ts=byChapter(topics,n);
 state.last=ts.some(t=>t.id===id)?id:ts[0].id;state.visited=true;save();
 const list=chapters.map(x=>go('learn/'+x.n,'<span>'+x.n+'</span>'+x.title,x===c?'chapterTab selected':'chapterTab')).join('');
 return `<div class="reading"><aside class="panel rail"><h3>章节目录</h3>${list}</aside><div class="read-main">
 <div class="meta crumb">${go('home','复习总览','link')} / 第 ${n} 章</div>
 <h1>${c.title}</h1><div class="caption">教材 p. ${c.p}–${(chapter(n+1)?.p||338)-1}　·　课件 ${c.lectures}　·　<span id="mc">已掌握 ${doneCount(n)} / ${ts.length}</span></div>
 <p>${c.lead}</p>
 <div class="tabs">${[['','知识梳理'],['ex','例题解析'],['hw','教材习题']].map(([v,name])=>go('learn/'+n+(v?'/'+v:''),name,'tab '+((v?v===id:!['ex','hw'].includes(id))?'active':''))).join('')}${startBtn('c'+n,'章节自测','link')}</div>
 ${id==='ex'?byChapter(worked,n).map(example).join(''):id==='hw'?homework(c)+'<p class="meta">课件中指定的教材习题编号。请在原书中完成，勾选后记录进度。</p>':
 '<div class="jump">'+ts.map(t=>go('learn/'+n+'/'+t.id,t.title,'jump-link')).join('')+'</div>'+ts.map(t=>card(t)+labFor(t.id)).join('')}
 <div class="actions bottom">${go('learn/'+n+(id==='ex'?'/hw':id==='hw'?'':'/ex'),id==='ex'?'教材习题':id==='hw'?'回到知识梳理':'查看例题')}${startBtn('c'+n,'章节自测 · '+count(n,questions)+' 题')}
 ${n<7?go('learn/'+(n+1),'下一章','link'):go('home','复习总览','link')}</div></div></div>`
}
function focusPage(i){
 const [title,...ids]=focusAreas[i], mode='f'+i;
 return `<div class="reader"><div class="crumb">${go('home','复习总览','link')} / 考前重点</div>${titlebar(title,'课件 32 · 第 36 页　｜　第 '+ids[0][0]+' 章',startBtn(mode,'专题练习 · '+pool(mode).length+' 题'))}
 ${ids.map(id=>card(point(id))+labFor(id)).join('')}<h2>例题解析</h2>${worked.filter(e=>ids.includes(e.topic)).map(example).join('')}
 <div class="actions bottom">${startBtn(mode,'开始专题练习')}${go(i===4?'home':'focus/'+(i+1),i===4?'返回总览':'下一个专题')}</div></div>`
}
function formulaPage(){
 return titlebar('公式速查','按知识点查找公式、适用条件和易错点。收藏保存在当前浏览器中。')+
 `<div class="tools"><label>${icon('search')}<input type="search" id="ff" placeholder="查找公式，如「动量」或「自由程」" aria-label="查找公式"></label>
 <select id="fc" aria-label="筛选章节"><option value="">全部章节</option>${chapters.map(c=>'<option value="'+c.n+'">第 '+c.n+' 章</option>').join('')}</select>
 ${button('id="only" aria-pressed="false"',icon('save')+'仅收藏')}</div><div id="found" class="grid"></div>`
}
const matchText=(t,s)=>[t.title,t.body,t.tip,t.eq,t.sec,chapter(t.n).title].join(' ').toLowerCase().includes(s);
function updateFormulas(){
 const query=$('#ff').value.trim().toLowerCase(), n=$('#fc').value;
 const list=topics.filter(t=>(!n||t.n==n)&&matchText(t,query)&&($('#only').ariaPressed!=='true'||state.stars.includes(t.id)));
 $('#found').innerHTML=list.map(t=>card(t,true)).join('')||'<div class="panel empty">没有匹配的公式，可以调整筛选条件。</div>'
}
function quizPage(){
 return titlebar('练习自测','按章节巩固，或从七章各抽两题完成综合自测。题目均为原创练习。',startBtn('mix',icon('pen')+'综合自测 · 14 题'))+
 (state.set&&!state.set.finished?'<div class="resume panel">上次练习 · '+state.set.title+'　'+(state.set.at+1)+' / '+state.set.items.length+go('run','继续答题','link')+'</div>':'')+
 '<div class="rows">'+chapters.map(c=>`<div class="chapter">${art(c.n)}<div class="ch-main"><div class="ch-name"><span>第 ${c.n} 章</span><b>${c.title}</b></div><div class="tags">已答 ${byChapter(questions,c.n).filter(q=>q.id in state.answers).length} / ${count(c.n,questions)} 题　·　例题 ${count(c.n,worked)} 道</div></div>${startBtn('c'+c.n,'开始练习','btn small')}</div>`).join('')+'</div><div class="bottom actions">'+go('wrong','我的错题')+go('tasks','教材习题清单')+'</div>'
}
function wrongPage(){
 const qs=wrongs();
 return '<div class="reader">'+titlebar('错题本',qs.length?'重做答对后，题目会自动移出错题本。':'当前没有待订正的题目。',qs.length?startBtn('wrong','全部重做 · '+qs.length+' 题'):go('quiz','选择练习','btn primary'))+
 qs.map(q=>`<article class="panel example"><div class="meta">第 ${q.n} 章 · ${point(q.topic).title}</div><p>${rich(q.ask)}</p><div class="between">${go('learn/'+q.n+'/'+q.topic,'复习知识点','link')}${startBtn('q'+q.id,'重新作答','btn small')}</div></article>`).join('')+'</div>'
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
 state.set={title,mode,at:0,items:shuffle(qs).map(q=>({qid:q.id,order:shuffle([0,1,2,3]),answer:null}))}; save();
 if(location.hash==='#run')render();else location.hash='run'
}
const getQ=item=>questions[item.qid-1];
function run(){
 const r=state.set;if(!r)return quizPage();
 if(r.finished){
  const successes=r.items.filter(x=>x.answer===0).length;
  return '<div class="reader">'+titlebar('练习完成',r.title+'　·　答对 '+successes+' / '+r.items.length+' 题',go('quiz','返回练习'))+
  '<div class="actions bottom">'+(successes<r.items.length?startBtn('wrong','重做错题'):'')+(r.mode!=='wrong'?startBtn(r.mode,'再练一次','btn'):'')+'</div>'+r.items.map(item=>{
   const q=getQ(item);
   return `<article class="panel example"><div class="${item.answer===0?'good':'bad'}">${item.answer===0?'答对':'答错'} · ${point(q.topic).title}</div><p>${rich(q.ask)}</p><p>正确答案　${rich(q.options[0])}</p><p>${rich(q.why)}</p>${go('learn/'+q.n+'/'+q.topic,'回到知识点','link')}</article>`}).join('')+'</div>'
 }
 const item=r.items[r.at],q=getQ(item),done=item.answer!==null;
 return `<div class="reader test"><div class="between"><h2>${r.title}</h2>${go('quiz','暂停练习','link')}</div>
 <div class="between"><span>第 ${q.n} 章 · ${point(q.topic).title}</span><b>${r.at+1} / ${r.items.length}</b></div>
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
 openPanel('资料说明',`<h3>大学物理 B（上） · 2026 秋</h3><p>这是一份个人整理的课程笔记。课程安排和考试范围请以任课教师的最新通知为准。</p>
 <p>本站按教材前七章整理，考前重点来自第 32 讲第 36 页，仅供安排复习顺序。</p>
 <h3>如何回查原文</h3><p>程守洙、江之永《普通物理学》第七版上册。知识点标注小节起始印刷页，课件“19·24–37”指 文件名以 19 开头的 PDF 第 24–37 页。第 11 讲使用不带 (1) 的 34 页版本。</p>
 <p>例题与自测为本站编写。教材习题清单只收录课件明确列出题号的练习。本站是个人复习资料，进度仅存于当前浏览器，不同设备之间的进度独立。</p>${go('tasks','查看教材习题清单','link')}`)
}
function search(){
 openPanel('搜索学习内容','<label class="search-box">'+icon('search')+'<input id="query" type="search" placeholder="输入知识点、公式或例题关键词" aria-label="搜索学习内容"></label><div id="results"></div>');
 const input=$('#query');input.focus();
 input.oninput=()=>{
  const word=input.value.trim().toLowerCase();
  const list=word?topics.filter(t=>matchText(t,word)).sort((a,b)=>Number(b.title.includes(word))-Number(a.title.includes(word))):focusAreas.map(f=>point(f[1]));
  const extras=word?worked.filter(e=>(e.title+e.ask).toLowerCase().includes(word)):[];
  $('#results').innerHTML=(word?'':'<p class="meta">考前重点</p>')+list.map(t=>go('learn/'+t.n+'/'+t.id,'第 '+t.n+' 章　'+t.title,'searchItem')).join('')+extras.map(e=>go('learn/'+e.n+'/ex','例题　'+e.title,'searchItem')).join('')||'<p>没有找到匹配的内容，试试更短的关键词。</p>'
 };input.oninput()
}
function render(){
 if(modal.open)modal.close();
 let [page,k,id]=location.hash.slice(1).split('/');
 if(page==='learn'&&!chapter(k)){k=current().n;id=state.visited?current().id:null}
 const active=({focus:'learn',tasks:'learn',run:'quiz'})[page]||page||'home';
 $('nav').innerHTML=navItems.map(([url,name])=>go(url,name+(url==='wrong'&&wrongs().length?' <sup>'+wrongs().length+'</sup>':''),active===url?'active':'')).join('');
 $('.find').innerHTML=icon('search')+'<span>搜索知识点</span><kbd>⌘ K</kbd>';
 document.title=(navItems.find(x=>x[0]===active)?.[1]||'期末复习')+' · 大学物理 B（上）';
 if(page==='learn')app.innerHTML=learn(chapter(k),id);
 else if(page==='focus'&&focusAreas[+k])app.innerHTML=focusPage(+k);
 else if(page==='formulas'){app.innerHTML=formulaPage();updateFormulas();$('#ff').oninput=updateFormulas;$('#fc').onchange=updateFormulas}
 else if(page==='wrong')app.innerHTML=wrongPage();
 else if(page==='quiz')app.innerHTML=quizPage();
 else if(page==='run')app.innerHTML=run();
 else if(page==='tasks')app.innerHTML='<div class="reader">'+titlebar('教材习题清单','按 课件标出的教材题号去重。完成原书习题后勾选。')+chapters.map(homework).join('')+'</div>';
 else app.innerHTML=overview();
 document.querySelectorAll('.lab').forEach(initLab);
 window.scrollTo(0,0);
 if(page==='learn'&&point(id))document.getElementById('t-'+id)?.scrollIntoView()
}
document.addEventListener('click',e=>{
 const a=e.target.closest('a');
 if(a){if(modal.open)modal.close();if(a.hash===location.hash){e.preventDefault();render()}return}
 const b=e.target.closest('button');if(!b)return;
 const d=b.dataset;
 if('group' in d){filter=d.group;app.innerHTML=overview()}
 if('about' in d)about();
 if('search' in d)search();
 if('close' in d)modal.close();
 if('start' in d)begin(d.start);
 if('option' in d)answer(+d.option);
 if('next' in d){const r=state.set;if(r.at===r.items.length-1)r.finished=true;else r.at++;save();render()}
 if('master' in d){toggle('done',d.master);const n=+d.master[0];state.last=state.done.includes(d.master)?(topics.slice(topics.indexOf(point(d.master))+1).find(t=>!state.done.includes(t.id))||topics.find(t=>!state.done.includes(t.id))||point(d.master)).id:d.master;state.visited=true;save();b.outerHTML=mastery(d.master);if($('#mc'))$('#mc').textContent='已掌握 '+doneCount(n)+' / '+count(n);say(state.done.includes(d.master)?'已记录掌握进度':'已取消掌握标记')}
 if('star' in d){toggle('stars',d.star);b.outerHTML=savedButton(d.star);if($('#only')?.ariaPressed==='true')updateFormulas();say(state.stars.includes(d.star)?'已收藏到公式速查':'已取消收藏')}
 if(b.id==='only'){b.ariaPressed=b.ariaPressed==='true'?'false':'true';updateFormulas()}
});
document.addEventListener('change',e=>{if(e.target.dataset.hw)toggle('hw',e.target.dataset.hw)});
document.addEventListener('keydown',e=>{if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();if(!modal.open)search()}});
modal.addEventListener('click',e=>{if(e.target===modal&&e.target.getBoundingClientRect().top>e.clientY)modal.close()});
window.addEventListener('hashchange',render);
render();
