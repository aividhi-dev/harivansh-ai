/* साझा स्क्रिप्ट: सभी पन्नों पर */
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);e.target.querySelectorAll('[data-to]').forEach(cu)}}),{threshold:.14});
document.querySelectorAll('.rv').forEach(el=>io.observe(el));
function cu(el){const to=+el.dataset.to;if(!to||still){el.textContent=to;return;}let s=null;const d=1300;const f=t=>{s=s||t;const p=Math.min(1,(t-s)/d);el.textContent=Math.round(to*(1-Math.pow(1-p,3)));if(p<1)requestAnimationFrame(f)};requestAnimationFrame(f);}
const pr=document.getElementById('prog');if(pr)addEventListener('scroll',()=>{pr.style.transform='scaleX('+(scrollY/Math.max(1,document.body.scrollHeight-innerHeight))+')'},{passive:true});
const mm=document.getElementById('mm'),bgb=document.getElementById('bg');
if(mm&&bgb){bgb.onclick=()=>{mm.classList.toggle('o');bgb.textContent=mm.classList.contains('o')?'✕':'☰'};mm.querySelectorAll('a').forEach(a=>a.onclick=()=>{mm.classList.remove('o');bgb.textContent='☰'});}
function spot(root){(root||document).querySelectorAll('.gc').forEach(c=>c.addEventListener('pointermove',e=>{const r=c.getBoundingClientRect();c.style.setProperty('--mx',(e.clientX-r.left)+'px');c.style.setProperty('--my',(e.clientY-r.top)+'px');}))}
spot();
/* दूसरे पन्ने से #हिस्से पर आने पर सीधे वहीं पहुँचाना (फ़ॉन्ट और एनिमेशन लोड होने के बाद) */
if(location.hash.length>1){let moved=false;['wheel','touchstart','keydown','pointerdown'].forEach(e=>addEventListener(e,()=>moved=true,{once:true,passive:true}));
const jump=()=>{const t=document.getElementById(location.hash.slice(1));if(t&&!moved)t.scrollIntoView({behavior:'instant'});};
addEventListener('load',()=>{jump();setTimeout(jump,400);document.fonts&&document.fonts.ready.then(jump);});}
