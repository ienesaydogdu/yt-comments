// Browser-only fixture: exercises the real extension JS/CSS without account access.
const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const root = path.join(__dirname, "../extension");
const html = `<!doctype html><html><meta charset="utf-8"><title>Layout verification fixture</title>
<style>
*{box-sizing:border-box}body{margin:0;font:14px Arial;background:#fff;color:#111}
header{height:64px;padding:14px;display:flex;gap:12px;align-items:center;background:#eee}
button{padding:5px 10px}#metrics{font-size:12px}ytd-watch-flexy{display:block}
#columns{display:flex;gap:20px;padding:16px 20px}#primary{width:70%;min-width:0}#secondary{width:30%;min-width:0}
#player{aspect-ratio:16/9;background:#15251c;color:white;border-radius:14px}
#player-container-outer,#player-container-inner,#player-container,ytd-player,#movie_player{display:block;height:100%}
#movie_player{display:grid;place-items:center;font-size:32px}ytd-watch-metadata{display:block;margin:10px 0}
#description{background:#eee;padding:12px;border-radius:8px;margin-top:8px;line-height:1.5}
ytd-comments{display:block}article{padding:18px 0;border-bottom:1px solid #ddd}
#related{display:block}ytd-item-section-renderer{display:block}yt-lockup-view-model{display:block;margin:12px 0}
.yt-lockup-view-model{display:flex;gap:12px}.yt-lockup-view-model__content-image{height:110px;width:190px;flex:none;border-radius:8px;background:#81ac94;display:grid;place-items:center}
</style><link rel="stylesheet" href="/content.css">
<header><b>Layout fixture</b><button id="horizontal">Yatay şerit</button><button id="vertical">Dikey liste</button><output id="metrics"></output></header>
<ytd-watch-flexy><div id="columns"><div id="primary"><div id="primary-inner"><div id="player"><div id="player-container-outer"><div id="player-container-inner"><div id="player-container"><ytd-player><div id="movie_player">Video</div></ytd-player></div></div></div></div><div id="below"><ytd-watch-metadata><h2>Video başlığı</h2><div>Kanal · Beğen · Paylaş</div><div id="description">Video açıklaması. Uzun açıklamalar bu alanın içinde kayar.</div></ytd-watch-metadata><ytd-comments id="comments"><h2>208 Yorum</h2></ytd-comments></div></div></div><div id="secondary"><div id="secondary-inner"><ytd-watch-next-secondary-results-renderer id="related"><div>Öneri filtreleri</div><div id="items"><ytd-item-section-renderer><div id="contents"></div></ytd-item-section-renderer></div></ytd-watch-next-secondary-results-renderer></div></div></div></ytd-watch-flexy>
<script>
const listeners=[];const settings={enabled:true,recommendationLayout:'vertical'};
window.chrome={storage:{local:{get:async()=>({...settings}),set:async(values)=>{const changes={};for(const [key,value]of Object.entries(values)){changes[key]={newValue:value};settings[key]=value}listeners.forEach(fn=>fn(changes,'local'))}},onChanged:{addListener:fn=>listeners.push(fn)}},runtime:{onMessage:{addListener(){}}}};
for(let i=1;i<=18;i++){const card=document.createElement('yt-lockup-view-model');card.innerHTML='<div class="yt-lockup-view-model"><div class="yt-lockup-view-model__content-image">Video '+i+'</div><div>Önerilen video '+i+'<br>Kanal adı</div></div>';document.querySelector('#contents').append(card)}
for(let i=1;i<=35;i++){const comment=document.createElement('article');comment.textContent='Yorum '+i+' — video oynarken bu panel bağımsız kayar.';document.querySelector('#comments').append(comment)}
for(const mode of ['horizontal','vertical'])document.querySelector('#'+mode).onclick=()=>chrome.storage.local.set({recommendationLayout:mode});
setInterval(()=>{const rail=document.querySelector('#related');const rec=document.querySelector('#yan-yana-recommendations');document.querySelector('#metrics').textContent='viewport='+innerWidth+'x'+innerHeight+'; pageY='+scrollY+'; railX='+Math.round(rail.scrollLeft)+'; railWidth='+rail.scrollWidth+'/'+rail.clientWidth+'; bottom='+Math.round(rec?.getBoundingClientRect().bottom||0)+'; locked='+document.documentElement.hasAttribute('data-yc-page-fixed')},200);
</script><script src="/content.js"></script></html>`;
http.createServer((req, res) => {
  const pathname = new URL(req.url, "http://127.0.0.1").pathname;
  if (pathname === "/watch") { res.setHeader("Content-Type", "text/html; charset=utf-8"); res.end(html); }
  else if (["/content.css", "/content.js"].includes(pathname)) {
    res.setHeader("Content-Type", pathname.endsWith("css") ? "text/css" : "text/javascript");
    res.end(fs.readFileSync(path.join(root, pathname.slice(1))));
  } else { res.statusCode = 404; res.end(); }
}).listen(4317, "127.0.0.1", () => console.log("Fixture: http://127.0.0.1:4317/watch?v=fixture"));
