/* होमपेज का 3D दृश्य: AI की खोज से पूरे सिस्टम तक (बिना किसी लाइब्रेरी के) */
(()=>{
const box=document.getElementById('gx');if(!box)return;
const cv=box.querySelector('canvas'),g=cv.getContext('2d');
const $=s=>box.querySelector(s);
const qEl=$('.gx-q'),qT=$('.gx-qt'),card=$('.gx-card'),labs=$('.gx-labs'),steps=$('.gx-steps'),act=$('.gx-act'),pp=$('.gx-pp');
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const Q='पास में अच्छा कैफ़े कौन सा है?';

/* [आइकन, छोटा नाम, शीर्षक, फ़ायदा, निशान, पंक्तियाँ] */
const N=[
['🔎','AI की खोज','ग्राहक AI से पूछता है','AI प्रोफ़ाइल, रिव्यू और जानकारी पढ़कर कुछ ही नाम बताता है।','ग्राहक',['"पास में अच्छा कैफ़े?"','✨ जवाब: आपका नाम भी']],
['📍','आपकी प्रोफ़ाइल','Google प्रोफ़ाइल, पूरी और ताज़ा','सही समय, मेन्यू, फ़ोटो और पता। चुने जाने का मौका बढ़ता है।','हम सेट करते हैं',['✓ समय और मेन्यू','✓ नई फ़ोटो','✓ सही श्रेणी']],
['💬','WhatsApp','एक टैप में बातचीत','रात हो या भीड़, ग्राहक को तुरंत जवाब।','ऑटो',['नमस्ते! 🙏 क्या चाहिए?','1️⃣ ऑर्डर  2️⃣ टेबल']],
['💳','ऑर्डर + पेमेंट','ऑर्डर और पेमेंट, अपने-आप','बिल बनता है, पेमेंट आता है, तब काम शुरू।','ऑटो',['बिल ₹320','✅ पेमेंट मिल गया']],
['🔔','मैनेजर को सूचना','आपके फ़ोन पर साफ़ पर्ची','कोई ऑर्डर या बुकिंग छूटती नहीं।','ऑटो',['पर्ची T-101','2 सैंडविच, 2 चाय · 5:30']],
['🙂','ग्राहक की राय','शिकायत आपको पहले पता','खराब अनुभव पर तुरंत अलर्ट, आप उसी वक़्त सुधार सकें।','ऑटो',['आज कैसा रहा? ★★☆☆☆','⚠️ मैनेजर को अलर्ट']],
['⭐','Google रिव्यू','हर ग्राहक को रिव्यू का लिंक','नए रिव्यू से पहचान ताज़ा रहती है। लिंक सबको एक जैसा।','ऑटो संदेश',['"अनुभव लिखिए 🙏"','जवाब का मसौदा तैयार']],
['🗓️','रिमाइंडर + रिपोर्ट','हफ़्ते के 3 काम, महीने का हिसाब','आपको याद नहीं रखना, WhatsApp खुद याद दिलाए।','ऑटो',['इस हफ़्ते: 📸 2 फ़ोटो','✍️ 2 जवाब · 🎁 1 ऑफ़र']]];
const n=N.length,SCAN=8,STEP=3.6,TOTAL=SCAN+n*STEP;

/* शहर */
let seed=7;const R=()=>(seed=(seed*16807)%2147483647)/2147483647;
const B=[];for(let i=-4;i<=4;i++)for(let k=-3;k<=3;k++){if(!i&&!k)continue;if(R()<.18)continue;B.push({x:i*92+R()*18-9,z:k*92+R()*18-9,w:40+R()*20,h:30+R()*95,d:Math.hypot(i*92,k*92)});}
const P=Array.from({length:70},()=>({x:R()*900-450,y:R()*320,z:R()*700-350,s:R()*1.6+.5,v:R()*14+6}));

const labEls=N.map((s,i)=>{const b=document.createElement('button');b.className='gx-lab';b.innerHTML='<i>'+s[0]+'</i><span>'+s[1]+'</span>';b.onclick=()=>jump(i);labs.appendChild(b);return b;});
const mk=(h,cls)=>{const d=document.createElement('div');d.className='gx-tag '+cls;d.innerHTML=h;labs.appendChild(d);return d;};
const tA=mk('जानकारी अधूरी ✕','bad'),tB=mk('पुरानी फ़ोटो, पुराने रिव्यू ✕','bad'),tU=mk('<b>आपकी दुकान</b>पूरी जानकारी ✓ ताज़ा रिव्यू ✓','good');
const low=B.filter(b=>Math.abs(b.d-200)<80),cA=low.find(b=>b.x<-90&&b.z<60)||B[3],cB=low.find(b=>b.x>90&&b.z<60)||B[9];
['खोज',...N.map(s=>s[1])].forEach((t,i)=>{const b=document.createElement('button');b.innerHTML='<i></i><span>'+(i?i:'✦')+'</span>';b.title=t;b.setAttribute('aria-label',t);b.onclick=()=>jump(i-1);steps.appendChild(b);});

let T=calm?SCAN+STEP*.9:0,playing=!calm,vis=true,last=0,W=0,H=0,mx=0,my=0,smx=0,smy=0,yaw=.5,pitch=.55,dist=900,shown=-2,small=false;
function jump(i){T=i<0?0:SCAN+i*STEP+.01;if(!playing)draw(0);}
pp.onclick=()=>{playing=!playing;pp.textContent=playing?'❚❚':'▶';};if(calm)pp.textContent='▶';
function size(){const d=Math.min(2,(devicePixelRatio||1)*(window.gxZoom||1));W=cv.clientWidth;H=cv.clientHeight;small=W<760;cv.width=W*d;cv.height=H*d;g.setTransform(d,0,0,d,0,0);draw(0);}
box.addEventListener('pointermove',e=>{const r=box.getBoundingClientRect();mx=(e.clientX-r.left)/r.width-.5;my=(e.clientY-r.top)/r.height-.5;});
box.addEventListener('pointerleave',()=>{mx=my=0;});

let cy_=1,sy_=0,cp=1,sp=0,CX=0,CY=0,F=1;
function pj(x,y,z){const X=x*cy_-z*sy_,Z=x*sy_+z*cy_,Y=y*cp+Z*sp,D=-y*sp+Z*cp+dist;return[CX+X*F/D,CY-Y*F/D,D,F/D];}
const poly=(p,fill,stroke,lw)=>{g.beginPath();p.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.closePath();if(fill){g.fillStyle=fill;g.fill();}if(stroke){g.strokeStyle=stroke;g.lineWidth=lw||1;g.stroke();}};
const ease=t=>t<0?0:t>1?1:t*t*(3-2*t);
function cuboid(x,z,w,h,col,a,edge){
 const c=[[x-w/2,z-w/2],[x+w/2,z-w/2],[x+w/2,z+w/2],[x-w/2,z+w/2]];
 const lo=c.map(p=>pj(p[0],0,p[1])),hi=c.map(p=>pj(p[0],h,p[1]));
 for(let i=0;i<4;i++){const j=(i+1)%4,f=[lo[i],lo[j],hi[j],hi[i]];
  if((f[1][0]-f[0][0])*(f[2][1]-f[0][1])-(f[1][1]-f[0][1])*(f[2][0]-f[0][0])>=0)continue;
  const gr=g.createLinearGradient(0,f[3][1],0,f[0][1]);gr.addColorStop(0,'rgba('+col+','+a*(i%2?.5:.32)+')');gr.addColorStop(1,'rgba('+col+','+a*.05+')');
  poly(f,gr,'rgba('+col+','+edge*.55+')');}
 poly(hi,'rgba('+col+','+a*.55+')','rgba('+col+','+edge+')');
}
function glow(x,y,r,col,a){const gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,'rgba('+col+','+a+')');gr.addColorStop(1,'rgba('+col+',0)');g.fillStyle=gr;g.fillRect(x-r,y-r,r*2,r*2);}
function ring(r,col,a,lw,y){g.beginPath();for(let i=0;i<=72;i++){const t=i/72*6.2832,p=pj(Math.cos(t)*r,y||0,Math.sin(t)*r);i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]);}g.strokeStyle='rgba('+col+','+a+')';g.lineWidth=lw||1;g.stroke();}
const place=(el,p,o)=>{el.style.opacity=o;el.style.visibility=o<.03?'hidden':'visible';el.style.transform='translate3d('+p[0]+'px,'+p[1]+'px,0) translate(-50%,-100%)';};

function ui(i){if(shown===i)return;shown=i;
 [...steps.children].forEach((b,k)=>{b.classList.toggle('on',k===i+1);b.classList.toggle('dn',k<i+1);});
 labEls.forEach((b,k)=>b.classList.toggle('on',k===i));
 act.innerHTML=i<0?'<b>पहला दृश्य</b> AI आपके इलाक़े को पढ़ रहा है':'<b>पूरा सिस्टम</b> कदम '+(i+1)+' / '+n+' · '+N[i][2];
 if(i<0){card.classList.remove('in');return;}
 const s=N[i];card.classList.remove('in');void card.offsetWidth;
 card.innerHTML='<div class="h"><i>'+s[0]+'</i><em class="'+(s[4].startsWith('ऑटो')?'au':'')+'">'+(s[4].startsWith('ऑटो')?'⚡ ':'')+s[4]+'</em></div><h3>'+s[2]+'</h3><p>'+s[3]+'</p><div class="m">'+s[5].map((t,k)=>'<span style="animation-delay:'+(.25+k*.45)+'s">'+t+'</span>').join('')+'</div><small>नमूना</small>';
 card.classList.add('in');}

function draw(dt){
 const scan=T<SCAN,st=scan?-1:Math.min(n-1,Math.floor((T-SCAN)/STEP)),u=scan?0:((T-SCAN)%STEP)/STEP;
 ui(st);
 const m=ease((T-SCAN+1.2)/2.2)*(1-ease((T-TOTAL+.9)/.9)); /* 0 = शहर, 1 = चक्र */
 smx+=(mx-smx)*.06;smy+=(my-smy)*.06;
 const RR=small?190:265;
 const base=i=>i/n*6.2832-1.5708;
 let wantYaw=scan?.55+T*.055:-((st+ease((u-.82)/.18))*6.2832/n);
 let d=wantYaw-yaw;d=Math.atan2(Math.sin(d),Math.cos(d));yaw+=dt?d*Math.min(1,dt*2.6):d;
 const Yaw=yaw+smx*.35;
 cy_=Math.cos(Yaw);sy_=Math.sin(Yaw);pitch=.62-.1*m+smy*.18;cp=Math.cos(pitch);sp=Math.sin(pitch);
 dist=1000-ease(T/6)*120*(1-m)-40*m;
 F=dist*Math.min(1.25,W/(small?560:scan?900:1060));
 CX=W*(small?.5:.5-.15*m);CY=H*(small?.57:.56+.03*m);
 g.clearRect(0,0,W,H);
 glow(CX,CY,Math.max(W,H)*.45,'37,211,102',.1);glow(CX+W*.2,CY-H*.2,H*.7,'124,92,255',.12);
 /* तारे */
 P.forEach(p=>{p.y+=p.v*dt;if(p.y>320)p.y=0;const q=pj(p.x,p.y,p.z);if(q[2]>60){g.fillStyle='rgba(150,255,215,'+(.5*(1-p.y/320))+')';g.fillRect(q[0],q[1],p.s*q[3],p.s*q[3]);}});
 /* ज़मीन */
 g.lineWidth=1;for(let i=-6;i<=6;i++){[[pj(i*76,0,-456),pj(i*76,0,456)],[pj(-456,0,i*76),pj(456,0,i*76)]].forEach(l=>{g.strokeStyle='rgba(0,212,170,'+(.13-Math.abs(i)*.017)+')';g.beginPath();g.moveTo(l[0][0],l[0][1]);g.lineTo(l[1][0],l[1][1]);g.stroke();});}
 const sr=scan?((T%2.6)/2.6)*520:0;
 if(scan){ring(sr,'124,92,255',.9*(1-sr/520),3);ring(sr*.82,'0,212,170',.5*(1-sr/520),1.5);}
 /* इमारतें */
 const picked=ease((T-4.2)/1.4)*(1-m);
 const items=B.map(b=>({b,d:pj(b.x,0,b.z)[2]}));items.push({me:1,d:pj(0,0,0)[2]});
 if(m>.02)N.forEach((s,i)=>items.push({node:i,d:pj(Math.cos(base(i))*RR,0,Math.sin(base(i))*RR)[2]}));
 items.sort((a,b)=>b.d-a.d);
 if(m>.02){ring(RR,'0,212,170',.45*m,2);ring(RR+14,'124,92,255',.22*m,1);ring(RR*.5,'37,211,102',.18*m,1);}
 for(const it of items){
  if(it.b){const b=it.b,hit=scan?Math.max(0,1-Math.abs(b.d-sr)/70):0,sink=1-m*.96,bad=b===cA||b===cB;
   const col=bad&&T>2.6&&scan?'255,110,110':hit>.3?'124,92,255':'70,170,160';
   const a=(.55+hit*.45-picked*.25*(bad?0:1))*(1-m*.9);if(a>.04)cuboid(b.x,b.z,b.w,b.h*sink*ease(T*1.4-b.d/260),col,a,.35*a+hit*.5);}
  else if(it.me){const h=62+picked*95+m*30+Math.sin(T*2)*3;
   const q=pj(0,0,0),top=pj(0,h,0);
   glow(q[0],q[1],110*q[3]*(1+picked*.6),'37,211,102',.45);
   if(picked>.05||m>.05){const a=Math.max(picked,m),sky=pj(0,h+270,0),gr=g.createLinearGradient(0,sky[1],0,top[1]);gr.addColorStop(0,'rgba(37,211,102,0)');gr.addColorStop(1,'rgba(37,211,102,'+.5*a+')');poly([[top[0]-26*top[3],top[1]],[sky[0]-55*sky[3],sky[1]],[sky[0]+55*sky[3],sky[1]],[top[0]+26*top[3],top[1]]],gr);}
   cuboid(0,0,66,h,'37,230,140',1,.95);
   for(let k=0;k<2;k++){const o=(T*.5+k*.5)%1;ring(45+o*75,'37,211,102',.6*(1-o),1.5);}
   g.font=(30*top[3])+'px sans-serif';g.textAlign='center';g.fillText('☕',top[0],top[1]-10*top[3]);}
  else{const i=it.node,a=base(i),x=Math.cos(a)*RR,z=Math.sin(a)*RR,on=i===st,done=i<st,h=on?58+Math.sin(T*5)*4:24;
   const q=pj(x,0,z);if(on)glow(q[0],q[1],90*q[3],'255,176,32',.5*m);
   cuboid(x,z,on?46:34,h*m,on?'255,190,60':done?'37,211,102':'90,140,170',m*(on?1:.75),m*(on?1:.6));}
 }
 /* ऊर्जा की धारा */
 if(m>.3){const head=(st<0?0:st+ease((u-.55)/.45));
  g.globalCompositeOperation='lighter';
  for(let k=0;k<26;k++){const t=head-k*.028,a=base(t),p=pj(Math.cos(a)*RR,12,Math.sin(a)*RR);glow(p[0],p[1],(16-k*.5)*p[3],'120,255,190',(1-k/26)*m);}
  N.forEach((s,i)=>{if(i>st)return;const o=(T*.7+i*.13)%1,a=base(i),p=pj(Math.cos(a)*RR*(1-o),14+Math.sin(o*3.14)*70,Math.sin(a)*RR*(1-o));glow(p[0],p[1],7*p[3],i===st?'255,200,90':'90,240,190',.9*m);});
  g.globalCompositeOperation='source-over';}
 /* नाम-पट्टियाँ */
 labEls.forEach((el,i)=>{const a=base(i),p=pj(Math.cos(a)*RR,i===st?84:42,Math.sin(a)*RR);place(el,p,m<.5?0:(m-.5)*2*(small?(i===st?1:.85):(p[2]>dist+120&&i!==st?.55:1)));el.style.zIndex=i===st?9:Math.round(1500-p[2])>>6;});
 const fade=1-m*3;
 place(tA,pj(cA.x,cA.h+14,cA.z),Math.max(0,ease((T-2.6)/.6)*fade*(1-picked*.55)));
 place(tB,pj(cB.x,cB.h+14,cB.z),Math.max(0,ease((T-3.2)/.6)*fade*(1-picked*.55)));
 place(tU,pj(0,205,0),Math.max(0,ease((T-4.8)/.6)*fade));
 const typed=Math.ceil(Math.min(1,T/2.4)*Q.length);
 qT.textContent=scan?Q.slice(0,typed):Q;qEl.classList.toggle('off',!scan||T>4.6);
}
let run=null;
function frame(t){const dt=Math.min(.05,(t-last)/1000||0);last=t;
 if(run){run.e+=dt;T=run.a+(run.b-run.a)*Math.min(1,run.e/run.s);draw(dt);requestAnimationFrame(frame);return;}
 if(vis&&!document.hidden&&(playing||Math.abs(mx-smx)>.01)){if(playing)T=(T+dt)%TOTAL;draw(dt);}requestAnimationFrame(frame);}
new IntersectionObserver(e=>{vis=e[0].isIntersecting;}).observe(box);
addEventListener('resize',size);size();document.fonts&&document.fonts.ready.then(()=>draw(0));requestAnimationFrame(frame);
window.gxSeek=s=>{run=null;playing=false;T=s;draw(0);};
window.gxRun=(a,b,s)=>{run={a,b,s,e:0};};window.gxSize=size;
})();
