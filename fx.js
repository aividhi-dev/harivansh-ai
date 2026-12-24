/* पन्ने के हिस्सों के एनिमेशन (फ़ोन पर भी चलते हैं) */
(()=>{
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const el=(c,h)=>{const d=document.createElement('div');d.className=c;if(h)d.innerHTML=h;return d;};
const clamp=v=>v<0?0:v>1?1:v;
const onView=(n,f,th=.25)=>new IntersectionObserver(e=>e.forEach(x=>f(x.isIntersecting)),{threshold:th}).observe(n);
const jobs=[];let tick=false;
const run=()=>{tick=false;jobs.forEach(f=>f());};
addEventListener('scroll',()=>{if(!tick){tick=true;requestAnimationFrame(run);}},{passive:true});addEventListener('resize',run);
/* कितना हिस्सा पार हुआ: ऊपर किनारा from पर 0, to पर 1 */
const prog=(n,from=.85,to=.35)=>{const r=n.getBoundingClientRect(),h=innerHeight;return clamp((h*from-r.top)/(h*(from-to)+r.height*.5));};

/* 1. संदेश की यात्रा: कदम कार्डों से होकर जाता चमकता तार */
$$('.steps,.flow').forEach(s=>{
 const cards=$$(':scope>div:not(.ar2)',s);const rail=el('rail','<i></i><b></b>');s.classList.add('hasrail');s.appendChild(rail);
 jobs.push(()=>{const p=calm?1:prog(s,.8,.3);s.style.setProperty('--p',p);cards.forEach((c,i)=>c.classList.toggle('lit',p>(i+.35)/cards.length));});
});

/* 2. अव्यवस्था से व्यवस्था: बिखरे संदेश साफ़ पर्ची बन जाते हैं */
const cmp=$('.cmp');
if(cmp){const T=[['📞','"भैया, 2 चाय लिख लो"','T-101 · 2 चाय'],['💬','"कल वाला ऑर्डर हुआ?"','स्थिति: तैयार ✓'],['📝','पर्ची कहीं खो गई','पर्ची फ़ोन में सेव ✓'],['💸','"पैसे बाद में दूँगा"','पेमेंट मिल गया ✓'],['🌙','रात का संदेश, अनदेखा','तुरंत जवाब ✓'],['😠','नाराज़ ग्राहक चला गया','मैनेजर को अलर्ट ✓']];
 const X=[[-30,-16,-13],[26,-30,9],[-8,22,7],[31,14,-11],[-28,30,12],[10,-8,-6]];
 const st=el('sort','<div class="sort-h"><span>भागदौड़</span><i></i><span>सिस्टम</span></div><div class="sort-b"></div>');const b=$('.sort-b',st);
 const chips=T.map((t,i)=>{const c=el('sc1','<em>'+t[0]+'</em><span>'+t[1]+'</span>');b.appendChild(c);return c;});
 cmp.parentNode.insertBefore(st,cmp);
 jobs.push(()=>{const p=calm?1:prog(b,.9,.5);st.style.setProperty('--p',p);const small=b.clientWidth<600,cols=small?1:2,rows=Math.ceil(6/cols),H=b.clientHeight,W=b.clientWidth;
  chips.forEach((c,i)=>{const k=clamp(p*1.7-i*.11),e=k*k*(3-2*k),done=e>.6;
   const tx=(i%cols-(cols-1)/2)*(W/cols),ty=(Math.floor(i/cols)-(rows-1)/2)*(H/rows);
   const sx=X[i][0]/100*W*(small?.55:1),sy=X[i][1]/100*H;
   c.style.transform='translate(-50%,-50%) translate('+(sx+(tx-sx)*e)+'px,'+(sy+(ty-sy)*e)+'px) rotate('+X[i][2]*(1-e)+'deg)';
   if(c.dataset.d!==''+done){c.dataset.d=done;c.classList.toggle('done',done);c.lastChild.textContent=T[i][done?2:1];c.firstChild.textContent=done?'✅':T[i][0];}});});
}

/* 3. कार्ड: स्क्रीन के बीच वाला जागता है, माउस पर झुकता है */
const cards=$$('.bento .gc,.bn .gc,.use .gc,.ben .gc,.tr .gc');
cards.forEach(c=>c.classList.add('fxc'));
if(matchMedia('(hover:hover)').matches&&!calm)cards.forEach(c=>{
 c.addEventListener('pointermove',e=>{const r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;c.style.transform='perspective(900px) rotateX('+(-y*5)+'deg) rotateY('+(x*6)+'deg) translateY(-4px)';});
 c.addEventListener('pointerleave',()=>c.style.transform='');});
else jobs.push(()=>{const mid=innerHeight*.5;let best=null,bd=1e9;cards.forEach(c=>{const r=c.getBoundingClientRect(),d=Math.abs(r.top+r.height/2-mid);if(d<bd&&d<r.height/2+40){bd=d;best=c;}});cards.forEach(c=>c.classList.toggle('hot',c===best));});

/* 4. कस्टम हिस्सा: पाँच कदम बारी-बारी जलते हैं */
const fl=$('.fl');if(fl){const k=$$(':scope>div',fl);let i=0,on=false;onView(fl,v=>on=v);setInterval(()=>{if(!on||calm)return;k.forEach((d,j)=>d.classList.toggle('lit',j===i));i=(i+1)%k.length;},1100);}

/* 5. शीर्षकों पर रोशनी की लहर */
$$('section h2').forEach(h=>onView(h,v=>{if(v)h.classList.add('sweep');},.9));

/* 6. पूरी कहानी वाला वीडियो */
const f=$('#film');if(f){const v=$('video',f),pl=$('.fm-play',f),ch=$$('.fm-ch button',f),bars=ch.map(b=>$('i',b));
 const at=ch.map(b=>+b.dataset.t);
 const go=t=>{if(t!=null)v.currentTime=t;v.muted=false;v.play().catch(()=>{});};
 pl.onclick=()=>go();v.onclick=()=>v.paused?go():v.pause();
 ch.forEach((b,i)=>b.onclick=()=>{go(at[i]);const r=$('.fm-screen',f).getBoundingClientRect();if(r.top<0||r.bottom>innerHeight)$('.fm-screen',f).scrollIntoView({behavior:'smooth',block:'center'});});
 v.onplay=()=>f.classList.add('playing');v.onpause=v.onended=()=>f.classList.remove('playing');
 v.ontimeupdate=()=>{const t=v.currentTime,d=v.duration||165;ch.forEach((b,i)=>{const e=at[i+1]||d,on=t>=at[i]&&t<e;b.classList.toggle('on',on&&t>0);bars[i].style.width=clamp((t-at[i])/(e-at[i]))*100+'%';});};
 onView(f,x=>{if(!x&&!v.paused)v.pause();},.1);}

/* 7. वेबसाइट पेज: नमूना वेबसाइट आपके सामने बनती है */
const site=$('.site .bd');if(site){const parts=$$('.tp,.hr,.gr>div,.bt>span',site);site.classList.add('build');
 const cur=el('cur2','👆');site.appendChild(cur);let on=false,busy=false;
 const loop=async()=>{if(busy)return;busy=true;const w=ms=>new Promise(r=>setTimeout(r,ms));
  while(on){parts.forEach(p=>p.classList.remove('made'));await w(600);
   for(const p of parts){const r=p.offsetTop,l=p.offsetLeft;cur.style.transform='translate('+(l+p.offsetWidth*.6)+'px,'+(r+p.offsetHeight*.5)+'px)';await w(330);p.classList.add('made');await w(120);}
   await w(3500);}
  busy=false;};
 if(calm)parts.forEach(p=>p.classList.add('made'));else onView(site,v=>{on=v;if(v)loop();},.3);}
run();setTimeout(run,600);
})();
