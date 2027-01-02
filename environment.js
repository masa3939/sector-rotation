const SR_DEMO=location.pathname.split('/')[1]==='sector-demo';
const srStorage={getItem:k=>localStorage.getItem((SR_DEMO?'demo:':'')+k),setItem:(k,v)=>localStorage.setItem((SR_DEMO?'demo:':'')+k,v),removeItem:k=>localStorage.removeItem((SR_DEMO?'demo:':'')+k)};
const SR_DB=SR_DEMO?'sector-demo-v1':'sector-v1';
const srStandalone=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
let srInstallPrompt=null;window.addEventListener('beforeinstallprompt',e=>{if(SR_DEMO){e.preventDefault();srInstallPrompt=e;window.srGuideRefresh?.()}});
if(SR_DEMO){document.documentElement.dataset.demo='true';document.querySelector('link[rel=manifest]').href='./manifest-demo.json?v=1706';document.title='Sector Rotation Demo';}
