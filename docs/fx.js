var k=`
.fx-layer{position:fixed;inset:0;pointer-events:none;z-index:50;overflow:hidden}
.fx-bit{position:absolute;left:0;top:0;width:.75rem;height:.75rem;border-radius:2px;background:var(--fx-c);
 animation:fx-fly var(--fx-t) var(--motion-easing) forwards}
.fx-bit[data-shape="star"]{clip-path:polygon(50% 0,61% 35%,98% 35%,68% 57%,79% 91%,50% 70%,21% 91%,32% 57%,2% 35%,39% 35%)}
.fx-bit[data-shape="heart"]{clip-path:path("M6 11 1 6a3 3 0 0 1 5-4 3 3 0 0 1 5 4z")}
@keyframes fx-fly{from{transform:translate(var(--x0),var(--y0)) rotate(0) scale(1)}
 to{transform:translate(var(--x1),var(--y1)) rotate(var(--r)) scale(.4);opacity:0}}
.fx-banner{position:absolute;left:50%;top:38%;padding:.75rem 1.5rem;border-radius:999px;background:var(--accent);
 color:var(--on-accent);font-size:var(--text-section);font-weight:var(--weight-strong);white-space:nowrap;
 box-shadow:var(--shadow-glow);animation:fx-banner 1.4s var(--motion-easing) forwards}
@keyframes fx-banner{0%{transform:translate(-150vw,-50%) skewX(-12deg)}25%,70%{transform:translate(-50%,-50%) skewX(0)}
 100%{transform:translate(150vw,-50%) skewX(12deg)}}
.fx-level{position:absolute;inset:0;display:grid;place-content:center;text-align:center;gap:.5rem;
 background:radial-gradient(circle,color-mix(in srgb,var(--accent) 45%,transparent),transparent 70%);
 animation:fx-level 1.8s var(--motion-easing) forwards}
.fx-level b{font-size:var(--text-title);line-height:1;color:var(--ink);text-shadow:var(--shadow-glow)}
.fx-level span{font-size:var(--text-section);color:var(--accent);font-weight:var(--weight-strong)}
@keyframes fx-level{0%{opacity:0;transform:scale(.6)}20%,75%{opacity:1;transform:scale(1)}100%{opacity:0;transform:scale(1.15)}}
.fx-combo{position:absolute;right:1rem;top:5rem;padding:.25rem .75rem;border-radius:999px;background:var(--ink);
 color:var(--page);font-weight:var(--weight-strong);animation:fx-combo 1.2s var(--motion-easing) forwards}
@keyframes fx-combo{0%{opacity:0;transform:scale(.4) rotate(-12deg)}25%{opacity:1;transform:scale(1.2) rotate(6deg)}
 40%,80%{transform:scale(1) rotate(0)}100%{opacity:0;transform:translateY(-1rem)}}
.deck>.slide{animation:fx-deal calc(var(--motion-duration)*2.4) var(--motion-easing) backwards}
.deck[data-fx="back"]>.slide{animation-name:fx-rewind}
@keyframes fx-deal{from{opacity:0;transform:translateY(1.5rem) scale(.9) rotate(-3deg)}}
@keyframes fx-rewind{from{opacity:0;transform:translateX(-60%) rotate(-10deg)}}
.fx-pop{animation:fx-pop calc(var(--motion-duration)*3) var(--motion-easing)}
@keyframes fx-pop{40%{transform:scale(1.25)}}
.finish-trophy{animation:fx-trophy 1.2s var(--motion-easing) backwards}
@keyframes fx-trophy{0%{opacity:0;transform:translateY(-3rem) scale(.3) rotate(-30deg)}60%{transform:scale(1.2) rotate(8deg)}}
.finish-tile,.finish-badge{animation:fx-rise calc(var(--motion-duration)*3) var(--motion-easing) backwards}
.finish-tile:nth-child(2),.finish-badge:nth-child(2){animation-delay:.12s}
.finish-tile:nth-child(3),.finish-badge:nth-child(3){animation-delay:.24s}
.finish-badge:nth-child(4){animation-delay:.36s}
@keyframes fx-rise{from{opacity:0;transform:translateY(1rem) scale(.8)}}
`,x=["var(--accent)","var(--ink)","var(--accent-hover)","var(--muted)"],u=["star","heart","square"],p=document.createElement("style");p.textContent=k;document.head.append(p);var m=Object.assign(document.createElement("div"),{className:"fx-layer"});m.setAttribute("aria-hidden","true");document.body.append(m);var r=(t,e)=>t+Math.random()*(e-t),d=t=>{let e=document.querySelector(t)?.getBoundingClientRect();return e?{x:e.left+e.width/2,y:e.top+e.height/2}:null};function v(t){t.addEventListener("animationend",()=>t.remove(),{once:!0}),m.append(t)}function c(t,e,n,a=160,i=[500,900]){for(let s=0;s<e;s++){let o=document.createElement("i");o.className="fx-bit",o.dataset.shape=u[s%u.length];let l=n??{x:t.x+r(-a,a),y:t.y+r(-a,a*.6)},g={"--fx-c":x[s%x.length],"--fx-t":`${Math.round(r(...i))}ms`,"--x0":`${t.x+r(-12,12)}px`,"--y0":`${t.y+r(-12,12)}px`,"--x1":`${l.x+r(-10,10)}px`,"--y1":`${l.y+r(-10,10)}px`,"--r":`${Math.round(r(-360,360))}deg`};for(let[y,b]of Object.entries(g))o.style.setProperty(y,b);v(o)}}function w(t){for(let e=0;e<t;e++)c({x:r(0,innerWidth),y:-20},1,{x:r(0,innerWidth),y:innerHeight+20},0,[1400,2600])}function f(t,...e){let n=document.createElement("div");n.className=t;for(let[a,i]of e.entries())n.append(Object.assign(document.createElement(a?"span":"b"),{textContent:i}));v(n)}function h(t){let e=document.querySelector(t);e&&(e.classList.remove("fx-pop"),e.offsetWidth,e.classList.add("fx-pop"))}function E(){for(let t of document.querySelectorAll("[data-count]")){let e=Number(t.dataset.count),n=t.dataset.suffix??"",a=performance.now(),i=s=>{let o=Math.min(1,(s-a)/900);t.textContent=`${Math.round(e*o)}${n}`,o<1&&requestAnimationFrame(i)};requestAnimationFrame(i)}}var S=new Set([3,5,10,15,20,30,40,50]);document.addEventListener("cdx:fx",t=>{let e=t.detail,n=document.querySelector(".deck");n&&(n.dataset.fx=e.kind);let a=d(".deck .answers, .deck .choice-row")??{x:innerWidth/2,y:innerHeight/2};switch(e.kind){case"star":c(a,8,d(".journey-stars")??void 0),setTimeout(()=>h(".journey-stars"),600);break;case"level":c(a,10,d(".hud-avatar")??void 0),f("fx-level","Seviye atlad\u0131n\u0131z!",e.text),c({x:innerWidth/2,y:innerHeight/2},40,void 0,Math.min(innerWidth,420)/2),setTimeout(()=>h(".hud-avatar"),700);break;case"stage":f("fx-banner",e.text);break;case"finish":w(70),E();break}(e.kind==="star"||e.kind==="level")&&S.has(e.streak)&&f("fx-combo",`Seri \xD7${e.streak}!`)});
