const toggle=document.querySelector('#enabled');chrome.storage.local.get('v2enabled').then(v=>toggle.checked=v.v2enabled!==false);toggle.onchange=()=>chrome.storage.local.set({v2enabled:toggle.checked});

document.querySelector('#apiSettings').onclick=()=>chrome.runtime.openOptionsPage();
