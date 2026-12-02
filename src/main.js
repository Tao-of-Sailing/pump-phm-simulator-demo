import {mountShowroom} from './phm-showroom.js';
const key='pump-simulator-font-size',sizes=['standard','larger','large'];
let size='standard';try{const saved=localStorage.getItem(key);if(sizes.includes(saved))size=saved;}catch{}
document.documentElement.dataset.readingSize=size;
export let demo=mountShowroom(document.querySelector('#root'));
function updateChoices(){document.querySelectorAll('[data-size]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.size===size)));}
document.addEventListener('click',event=>{const button=event.target.closest('[data-size]');if(!button)return;size=button.dataset.size;document.documentElement.dataset.readingSize=size;try{localStorage.setItem(key,size);}catch{}updateChoices();window.dispatchEvent(new Event('reading-change'));});
updateChoices();
window.addEventListener('pagehide',()=>demo.dispose());
window.addEventListener('pageshow',event=>{if(event.persisted){demo=mountShowroom(document.querySelector('#root'));updateChoices();}});
