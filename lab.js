const labs={
 '5d':['温度怎样改变速率分布？','温度','K',150,900,300,25],
 '6c':['从同一初态膨胀','体积比 V₂/V₁','',1.1,4,2,0.1],
 '7i':['插入介质时的能量变化','相对介电常数','',1,6,3,0.1]
};
function labFor(id){
 if(!labs[id])return '';
 const [title,name,unit,min,max,value,step]=labs[id];
 return `<section class="panel lab" data-lab="${id}"><h3>${title}</h3><div class="viz"></div><label><span>${name} <output></output> ${unit}</span><input aria-label="${name}" type="range" min="${min}" max="${max}" value="${value}" step="${step}"></label><div class="meta"></div></section>`
}
function initLab(box){
 const id=box.dataset.lab, slider=box.querySelector('input');
 const line=(d,c='#255cca',w=2.4)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}"/>`;
 const label=(x,y,s,c='#405271',a='middle')=>`<text x="${x}" y="${y}" fill="${c}" text-anchor="${a}" font-size="13">${s}</text>`;
 const curve=(fn,x0=0)=>line(Array.from({length:181},(_,i)=>(i?'L':'M')+(46+i*2)+','+(176-130*fn(x0+i/180))).join(''));
 const orange='#c66218',blue='#2256bf';
 function plot(){
  const v=+slider.value;let text='',svg='';
  box.querySelector('output').textContent=v;
  if(id!=='7i')svg=line('M46 24v152h362','#90a4be',1.4);
  if(id==='5d'){
   const a=Math.sqrt(2*8.314*v/.028);
   const maxwell=(s,c)=>curve(x=>4/Math.sqrt(Math.PI)/s*(1600*x/s)**2*Math.exp(-((1600*x/s)**2))/.003).replace('#255cca',c);
   svg+=maxwell(Math.sqrt(2*8.314*300/.028),orange)+maxwell(a,blue)+label(48,16,'f(v)')+label(316,22,'300 K 参考',orange)+label(315,43,v+' K',blue);
   for(let i=0;i<=4;i++)svg+=label(46+i*90,195,400*i);
   svg+=label(224,216,'速率 (m/s)');
   text='氮气（M = 28 g/mol）　最概然速率 '+Math.round(a)+' m/s，平均速率 '+Math.round(2*a/Math.sqrt(Math.PI))+' m/s，方均根速率 '+Math.round(a*Math.sqrt(1.5))+' m/s。两条曲线在 300 K 时重合。'
  }else if(id==='6c'){
   svg+=curve(x=>1/(1+3*x))+curve(x=>(1+3*x)**(-5/3)).replace('#255cca',orange);
   const x=46+(v-1)*120;
   svg+=line('M'+x+' 37V176','#90a4be',1.4)+label(43,16,'p/p₁')+label(31,50,'1')+label(31,115,'0.5')+label(304,38,'可逆等温',blue)+label(304,59,'可逆绝热',orange);
   for(let i=0;i<4;i++)svg+=label(46+i*120,194,i+1);
   svg+=label(224,216,'体积比 V/V₁');
   text='单原子理想气体，初温 300 K。等温末压为初压的 '+(100/v).toFixed(1)+'%，绝热末压为 '+(100/v**(5/3)).toFixed(1)+'%。绝热末温约 '+Math.round(300/v**(2/3))+' K。'
  }else{
   for(const [i,num,s,c] of [[0,1,'初态','#7a8da8'],[1,1/v,'断电 · 定电荷',orange],[2,v,'接电源 · 恒压',blue]]){
    const y=165-num*133/v;
    svg+='<rect x="'+(47+i*135)+'" y="'+y+'" width="64" height="'+(165-y)+'" rx="4" fill="'+c+'"/>'+label(79+i*135,y-9,num.toFixed(2)+' W₀',c)+label(79+i*135,188,s)
   }
   text='初始场能为 W₀。填满介质后，恒压电源做功 '+(2*(v-1)).toFixed(2)+' W₀，外力功为 '+(1-v).toFixed(2)+' W₀。断电时外力功为 '+(1/v-1).toFixed(2)+' W₀。'
  }
  box.querySelector('.viz').innerHTML='<svg viewBox="0 0 440 222" role="img" aria-label="'+labs[id][0]+'">'+svg+'</svg>';
  box.querySelector('.meta').textContent=text
 }
 slider.oninput=plot;plot()
}
