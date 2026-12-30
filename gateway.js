'use strict';
(()=>{
 const origins=["https://fdu-atlas-orin080716.netlify.app", "https://fdu-atlas-orin080716.vercel.app"];
 const local=origins.includes(location.origin);
 let host=local?location.origin:null;
 const screen=document.getElementById('gate'),msg=screen.querySelector('[role=alert]'),button=screen.querySelector('button'),form=screen.querySelector('form');
 let popup,ticket,panel,loading=false;
 const endpoint=op=>host+'/api/bridge?op='+op;
 const api=(path,opts={})=>{
  const [op,q]=path.slice(5).split('?');
  if(!['reader','progress','me','logout'].includes(op))throw Error('操作不支持');
  const signout=local&&panel&&op==='logout';
  const headers={...opts.headers,Authorization:'Bearer '+ticket};
  if(signout)headers['X-Atlas-Panel']=panel;
  return fetch(endpoint(op)+(q?'&'+q:''),{...opts,credentials:signout?'same-origin':'omit',headers})
 };
 const script=src=>new Promise((resolve,reject)=>{
  const s=document.createElement('script');s.src=src;s.onload=resolve;s.onerror=reject;document.head.append(s)
 });
 async function enter(token,context){
  if(loading||!/^[\w-]{43}$/.test(token))return;
  panel=typeof context==='string'&&/^[a-f0-9]{32}$/.test(context)?context:null;
  loading=true;ticket=token;button.disabled=true;msg.textContent='正在读取五科资料…';
  try{
   const res=await api('/api/reader',{cache:'no-store',signal:AbortSignal.timeout(35000)});
   if(!res.ok||!res.headers.get('content-type')?.includes('javascript'))throw Error('读取失败');
   const url=URL.createObjectURL(await res.blob());
   window.studyRequest=api;
   await script(url);URL.revokeObjectURL(url);
   if(panel&&viewer.name==='admin'){
    if(local){
     await script('./panel.js');
     window.atlasControl=Object.freeze({request:panelRequest(panel)})
    }else window.atlasControl=Object.freeze({url:host+'/manage.html#'+panel})
   }
   document.getElementById('entryStyle').remove();
   screen.remove();document.getElementById('studyStyle').disabled=false;
   document.body.append(document.getElementById('study').content.cloneNode(true));
   await script('./study.js?v=textbook1')
  }catch{
   if(!screen.isConnected){location.reload();return}
   ticket=null;loading=false;button.disabled=false;msg.textContent='资料载入失败，请重新登录。'
  }
 }
 if(local){
  form.onsubmit=async e=>{
   e.preventDefault();button.disabled=true;msg.textContent='正在验证…';
   try{
    const res=await fetch(endpoint('login'),{signal:AbortSignal.timeout(30000),method:'POST',headers:{'X-Atlas':'1','Content-Type':'application/json'},body:JSON.stringify(Object.fromEntries(new FormData(form)))});
    const result=await res.json();
    if(!res.ok||!result.ticket){msg.textContent=result.message||'请重新登录。';return}
    form.reset();await enter(result.ticket,result.panel)
   }catch{msg.textContent='连接超时或中断，请检查网络或切换线路。'}
   finally{button.disabled=false}
  };
  button.textContent='登录';button.disabled=false;
 }else{
  const line=document.getElementById('line');
  if(!line){form.hidden=true;return}
  const label=url=>url.includes('vercel.app')||url.endsWith(':8463')?'Vercel':'Netlify';
  const working=[];
  let waiting=origins.length;
  function update(){
   const auto=line.options[0];
   auto.textContent=working.length?'自动 · '+label(working[0]):waiting?'自动检测中…':'未检测到可用线路';
   button.disabled=loading||line.value==='auto'&&!working.length&&waiting>0;
   button.textContent=loading?'正在加载…':button.disabled?'检测线路中…':line.value==='auto'&&!working.length?'重新检测':'登录已有账号'
  }
  async function probe(url,option){
   try{
    const res=await fetch(url+'/api/bridge?op=health',{credentials:'omit',cache:'no-store',redirect:'error',signal:AbortSignal.timeout(6500)});
    if(!res.ok||(await res.json()).service!=='atlas')throw Error();
    working.push(url);option.textContent=label(url)+' · 可连接'
   }catch{option.textContent=label(url)+' · 未响应'}
   finally{waiting--;update()}
  }
  for(const url of origins){
   const option=new Option(label(url),url);line.add(option);probe(url,option)
  }
  update();
  line.onchange=()=>{msg.textContent='';update()};
  form.onsubmit=e=>{
   e.preventDefault();
   if(loading)return;
   const selected=line.value==='auto'?working[0]:line.value;
   if(!origins.includes(selected)){location.reload();return}
   host=selected;
   if(popup&&!popup.closed)popup.close();
   popup=window.open(host+'/authorize.html','_blank','popup,width=600,height=780');
   msg.textContent=popup?'请在 '+label(host)+' 窗口完成登录。':'弹窗被拦截，请使用下方直达入口。';
   const pending=popup;
   if(pending)setTimeout(()=>{
    if(popup===pending&&!loading&&screen.isConnected)msg.textContent='若窗口未打开或一直空白，请切换线路，或使用下方直达入口。'
   },9000)
  };
  window.addEventListener('message',e=>{
   if(popup&&e.origin===host&&e.source===popup&&typeof e.data?.ticket==='string')enter(e.data.ticket,e.data.panel)
  })
 }
})();
