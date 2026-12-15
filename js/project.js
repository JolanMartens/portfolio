// Ink colour switcher for project detail pages; shares the 'ink' choice with the rack.
{
const PAL=[['BLUEPRINT','#3355FF'],['ULTRAMARINE','#4338CA'],['TEAL','#0F766E'],['FOREST','#15803D'],['OCHRE','#B45309'],['VERMILION','#D92D20'],['MAGENTA','#BE185D'],['VIOLET','#7C3AED'],['GRAPHITE','#475467'],['INK','#111111']];
const root=document.documentElement,pal=document.getElementById('pal'),mq=matchMedia('(prefers-color-scheme: dark)');
let pi=0;try{const v=parseInt(localStorage.getItem('ink'),10);if(v>=0&&v<10)pi=v}catch(e){}
const dark=()=>root.dataset.theme?root.dataset.theme==='dark':mq.matches;
function mix(h){const n=parseInt(h.slice(1),16),c=[n>>16,n>>8&255,n&255].map(x=>Math.round(x+(255-x)*.4));return'#'+c.map(x=>x.toString(16).padStart(2,'0')).join('')}
function apply(){const h=PAL[pi][1];root.style.setProperty('--a',dark()?mix(h):h);
  pal.innerHTML=PAL.map((p,i)=>'<button aria-label="Ink '+(i+1)+': '+p[0].toLowerCase()+'" aria-pressed="'+(i===pi)+'" data-i="'+i+'"><span style="background:'+p[1]+'"></span><b>'+String(i+1).padStart(2,'0')+'</b></button>').join('')}
pal.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;pi=+b.dataset.i;try{localStorage.setItem('ink',pi)}catch(_){}apply()});
mq.addEventListener('change',apply);new MutationObserver(apply).observe(root,{attributes:true,attributeFilter:['data-theme']});
apply();
}
