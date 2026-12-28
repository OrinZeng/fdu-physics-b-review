const subjects={
 physics:['大学物理 B（上）','运动与力 · 热学 · 静电场','《普通物理学》第七版上册前七章及课程讲义。'],
 calculus:['微积分 A','极限 · 微积分 · 微分方程','对应微积分 A1 第 1–16 周课件。每周精选概念，页码按课件 PDF 顺序。'],
 linear:['线性代数 A','矩阵 · 空间 · 特征值','按张巍《线性代数》七章编排，参考 Lay、Strang 第四版。后两章作为拓展阅读，考试范围以课程通知为准。'],
 chemistry:['普通化学 A','物态 · 结构 · 热力学','依据 2026 年绪论、第一至第四章课件和两份公式与常数表。页码按各章 PDF 顺序。'],
 biology:['普通生物学 A','细胞 · 遗传 · 演化与生态','选自《生命科学导论·教材式知识体系精编》16 章。每章聚焦一个核心问题，页码指向原文。']
};
const ids=Object.keys(subjects);
const library={physics:{chapters,topics,questions,worked,focusAreas}};
const picks={calculus:['4a','6a','9a','11a','16a'],linear:['2a','3a','4b','5a','5b'],chemistry:['1b','1d','2b','3b','4a'],biology:['3a','4a','7a','8a','16a']};
function register(code,source){
 const chapters=[],topics=[],worked=[],questions=[];
 let c;
 for(const row of source.trim().split('\n')){
  const cols=row.split('|');
  if(row.startsWith('#')){
   c={n:chapters.length+1,title:cols[0].slice(1),lead:cols[1],hw:[],tags:'',group:''};
   chapters.push(c);continue
  }
  if(cols.length!==10)throw Error('Invalid entry '+row.slice(0,30));
  const [title,slides,body,eq,tip,ask,steps,prompt,choices,why]=cols;
  const n=c.n,id=n+String.fromCharCode(97+topics.filter(t=>t.n===n).length);
  topics.push({id,n,title,slides,body,eq,tip});
  c.tags=c.tags?c.tags+' · '+title:title;
  worked.push({n,topic:id,title,ask,steps:steps.split('~')});
  questions.push({n,topic:id,id:questions.length+1,ask:prompt,options:choices.split('~'),why});
 }
 const focusAreas=picks[code].map(id=>[topics.find(t=>t.id===id).title,id]);
 library[code]={chapters,topics,questions,worked,focusAreas}
}
const records={};
const storageKey=id=>id==='physics'?'fdu.physics.b.2026.v1':'atlas.2026.'+id;
let subject='physics',state,key,lastCourse='physics';
function loadRecords(){
 for(const id of ids){
  const entry=records[id]={done:[],stars:[],hw:[],answers:{},last:'1a',set:null};
  try{Object.assign(entry,JSON.parse(localStorage.getItem(storageKey(id))||'{}'))}catch{document.querySelector('#warning').hidden=false}
 }
 try{const saved=localStorage.getItem('atlas.last');if(ids.includes(saved))lastCourse=saved}catch{}
}
function selectCourse(code){
 subject=code;state=records[code];key=storageKey(code);
 ({topics,chapters,questions,worked,focusAreas}=library[code])
}
function remember(){
 lastCourse=subject;
 try{localStorage.setItem('atlas.last',subject)}catch{}
}
const unit=()=>subject==='calculus'?'周':'章';
const paper=id=>'<span class="plate cover-'+id+'"></span>';
const route=(s,path='overview')=>'#'+s+'/'+path;
const masterCount=()=>ids.reduce((n,s)=>n+records[s].done.length,0);
const mixCount=()=>chapters.reduce((n,c)=>n+Math.min(2,count(c.n,questions)),0);
function libraryView(){
 const total=ids.reduce((n,k)=>n+library[k].topics.length,0),done=masterCount();
 const n=ids.reduce((n,k)=>n+Object.keys(records[k].answers).length,0);
 const chosen=records[lastCourse];
 const last=library[lastCourse].topics.find(t=>t.id===chosen.last)||library[lastCourse].topics[0];
 const link=chosen.visited?route(lastCourse,'learn/'+last.n+'/'+last.id):route('calculus','learn/6');
 const shelves=ids.map((s,i)=>{
  const [title,tags]=subjects[s],k=records[s].done.length,all=library[s].topics.length;
  return `<a class="volume" href="${route(s)}" style="--delay:${i*55}ms"><div class="cover">${paper(s)}</div><div class="spine"><h3>${title}</h3><div class="between"><small>${library[s].chapters.length} ${s==='calculus'?'周':'章'} · ${all} 个知识点</small><small>${percent(k,all)}%</small></div>${meter(percent(k,all))}</div></a>`
 }).join('');
 return `<section class="folio"><div><div class="kicker">复旦大学　·　2026 秋</div><h1>期末研习室</h1>
 <p>已掌握 ${done} / ${total} 个知识点　 ·　 已练习 ${n} 题</p>
 <div class="actions"><a class="btn ivory" href="${link}">${icon('book')}${chosen.visited?'继续学习':'几何导读'}</a>${go('quiz',icon('pen')+'练习自测','btn ghost')}</div></div></section>
 <div class="shelf-heading"><h2>我的课程</h2></div>
 <section class="shelves">${shelves}</section>
 <div class="shelf-heading"><h2>几何视角</h2></div>
 <section class="features">${[['calculus','6','中值定理','为什么一定能找到与弦平行的切线？'],['linear','2','方程组','交点与向量组合，如何描述同一个解？'],['linear','4/4b','正交投影','为什么最小二乘的误差一定垂直于列空间？']].map(([s,id,name,desc])=>`<a href="${route(s,'learn/'+id)}"><small>${name}</small><h3>${desc}</h3></a>`).join('')}</section>`
}
function courseNav(page){
 return '<div class="course-nav">'+ids.map(id=>'<a '+(subject===id?'aria-current="true"':'')+' href="'+route(id,page)+'">'+subjects[id][0]+'</a>').join('')+'</div>'
}
function sectionArt(n){return subject==='physics'?art(n):'<span class="numeral">'+String(n).padStart(2,'0')+'</span>'}
function sourceInfo(t){return subject==='physics'?'教材 §'+t.sec+' · p. '+t.page+'　/　课件 '+t.slides:t.slides}
function courseIntro(){
 return `<section class="intro"><div>${paper(subject)}</div><div><div class="kicker">复旦大学　·　2026 秋</div><h1>${subjects[subject][0]}</h1>
 <p>${subjects[subject][2]}</p><div class="actions">${go(state.visited?'learn/'+current().n+'/'+current().id:'learn/1',icon('book')+(state.visited?'继续学习':'开始学习'),'btn primary')}${startBtn('mix',icon('pen')+'综合自测','btn')}${subject==='physics'?button('data-about','资料说明','link'):''}</div></div></section>`
}
