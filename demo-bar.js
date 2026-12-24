/* हर डेमो के नीचे: वापसी और संपर्क */
(()=>{const t=document.title.replace(/^डेमो \d+ · /,'').replace(/ · डेमो$/,'');
const s=document.createElement('style');s.textContent='body{padding-bottom:84px!important}.dbar{position:fixed;left:0;right:0;bottom:0;z-index:50;display:flex;gap:10px;justify-content:center;padding:12px 14px calc(12px + env(safe-area-inset-bottom));background:#06120ff2;font-family:system-ui,"Kohinoor Devanagari",sans-serif}.dbar a{border-radius:40px;padding:12px 18px;font-size:15px;font-weight:700;text-decoration:none;white-space:nowrap;color:#fff;border:1px solid #ffffff44}.dbar a+a{background:#25d366;color:#03231a;border-color:#25d366}';
document.head.appendChild(s);const b=document.createElement('nav');b.className='dbar';
b.innerHTML='<a href="../index.html#videos">← सारे डेमो</a><a>💬 अपने यहाँ लगवाइए</a>';
b.lastChild.href='https://wa.me/919909027326?text='+encodeURIComponent('नमस्ते, मैंने "'+t+'" का डेमो देखा। अपने यहाँ लगवाने पर बात करनी है');document.body.appendChild(b);})();
