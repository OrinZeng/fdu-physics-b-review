'use strict';
(()=>{
 const host='https://fdu-atlas-orin080716.vercel.app';
 const local=location.origin===host;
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
   const res=await api('/api/reader',{cache:'no-store'});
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
   await script('./study.js?v=accounts1')
  }catch{
   if(!screen.isConnected){location.reload();return}
   ticket=null;loading=false;button.disabled=false;msg.textContent='资料载入失败，请重新登录。'
  }
 }
 if(local){
  form.onsubmit=async e=>{
   e.preventDefault();button.disabled=true;msg.textContent='正在验证…';
   try{
    const res=await fetch(endpoint('login'),{method:'POST',headers:{'X-Atlas':'1','Content-Type':'application/json'},body:JSON.stringify(Object.fromEntries(new FormData(form)))});
    const result=await res.json();
    if(!res.ok||!result.ticket){msg.textContent=result.message||'请重新登录。';return}
    form.reset();await enter(result.ticket,result.panel)
   }catch{msg.textContent='连接失败，请稍后重试。'}
   finally{button.disabled=false}
  };
 }else{
  form.onsubmit=e=>{
   e.preventDefault();
   popup=window.open(host+'/authorize.html','_blank','popup,width=600,height=780');
   msg.textContent=popup?'请在独立登录页完成验证。':'浏览器拦截了登录窗口，请允许弹窗或打开备用入口。'
  };
  window.addEventListener('message',e=>{
   if(popup&&e.origin===host&&e.source===popup&&typeof e.data?.ticket==='string')enter(e.data.ticket,e.data.panel)
  })
 }
})();
