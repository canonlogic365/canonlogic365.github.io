(()=>{
 let prompt=null,workers=null,revision=0
 const state=window.verbaDevice={status:'Preparing offline files…',ready:false,online:navigator.onLine,installed:matchMedia('(display-mode: standalone)').matches||!!navigator.standalone}
 const publish=change=>{Object.assign(state,change);window.dispatchEvent(new Event('verba-device'))}
 const failed=()=>publish({ready:false,status:'Offline files unavailable'})
 state.install=async()=>{
  if(!prompt)return
  try{const action=prompt;prompt=null;await action.prompt();await action.userChoice}
  catch{}finally{publish({canInstall:false})}
 }
 window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();prompt=e;publish({canInstall:true})})
 window.addEventListener('appinstalled',()=>{prompt=null;publish({installed:true,canInstall:false})})
 function check(){
  const w=navigator.serviceWorker.controller||workers?.active
  if(!w||w.state!=='activated')return
  const id=++revision
  const channel=new MessageChannel()
  const timer=setTimeout(()=>{if(revision===id)failed()},8000)
  channel.port1.onmessage=e=>{clearTimeout(timer);if(id!==revision)return
   if(!e.data.ready)return failed()
   publish({ready:true,status:state.online?'Offline ready':'Working offline'})}
  w.postMessage('check',[channel.port2])
 }
 async function prepare(){
  if(!('serviceWorker' in navigator))return failed()
  publish({status:'Preparing offline files…'})
  try{
   workers=await navigator.serviceWorker.register('./sw.js',{scope:'./',updateViaCache:'none'})
   const watch=()=>{const w=workers.installing;if(w)w.addEventListener('statechange',()=>{
    if(w.state==='redundant'&&!workers.active)failed()
    if(w.state==='activated')check()
   })}
   watch();workers.addEventListener('updatefound',watch)
   navigator.serviceWorker.ready.then(check)
   if(workers.active){check();if(!state.ready&&state.online)workers.update().catch(()=>{})}
  }catch{failed()}
 }
 state.prepare=prepare
 if('serviceWorker' in navigator)navigator.serviceWorker.addEventListener('controllerchange',check)
 window.addEventListener('online',()=>{publish({online:true});if(!state.ready)prepare();else check()})
 window.addEventListener('offline',()=>publish({online:false,status:state.ready?'Working offline':'Offline files incomplete'}))
 if('serviceWorker' in navigator)window.addEventListener('pageshow',check)
 prepare()
})()
