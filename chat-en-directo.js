/* La Bruja del Viento: chat personal, carga bajo petición. */
(function(){
"use strict";
if(document.getElementById("bdv-chat-launch"))return;
const css=document.createElement("style");
css.textContent=`
#bdv-chat-launch{position:fixed;left:20px;bottom:20px;z-index:1001;display:flex;align-items:center;gap:9px;min-height:50px;padding:12px 19px;border:2px solid #c6a66b;border-radius:28px;background:#14251d;color:#f8edda;font:600 15px/1.25 Arial,sans-serif;cursor:pointer;box-shadow:0 5px 20px #0004}
#bdv-chat-launch:hover{background:#294936}#bdv-chat-launch:focus-visible,#bdv-chat-panel button:focus-visible{outline:3px solid #ab843b;outline-offset:3px}
#bdv-chat-panel{position:fixed;left:20px;bottom:84px;z-index:1002;width:min(345px,calc(100vw - 40px));max-height:calc(100dvh - 106px);overflow:auto;box-sizing:border-box;border:1px solid #c6a66b;border-radius:14px;background:#f8f2e4;color:#14251d;padding:18px;text-align:left;box-shadow:0 8px 36px #0005;font:15px/1.5 Arial,sans-serif}
#bdv-chat-panel h2{font:700 19px/1.3 Georgia,serif;color:#14251d;text-align:left;margin:0 36px 10px 0}
#bdv-chat-panel p{font:15px/1.5 Arial,sans-serif;color:#14251d;margin:9px 0;text-align:left}
#bdv-chat-panel .bdv-chat-privacy{font-size:12px;color:#425347}
#bdv-chat-panel a{color:#294936;text-decoration:underline}
#bdv-chat-close{position:absolute;top:10px;right:10px;width:33px;height:33px;border:0;border-radius:6px;background:transparent;color:#14251d;font-size:23px;cursor:pointer}
#bdv-chat-start{display:block;width:100%;margin:12px 0 0;padding:12px;border:1px solid #c6a66b;border-radius:8px;background:#14251d;color:#fff4db;font:700 15px/1.3 Arial,sans-serif;cursor:pointer}
#bdv-chat-start:disabled{opacity:.7;cursor:wait}#bdv-chat-status{font-size:13px!important}
#bdv-chat-launch[hidden],#bdv-chat-panel[hidden],#bdv-chat-status[hidden],#bdv-chat-wa[hidden]{display:none!important}
body.bdv-chat-active .whatsapp{visibility:hidden!important}
@media(max-width:600px){#bdv-chat-launch{left:10px;bottom:12px;padding:10px 12px;font-size:13px;gap:6px;min-height:44px}#bdv-chat-panel{left:10px;bottom:68px;width:min(345px,calc(100vw - 20px));max-height:calc(100dvh - 84px)}body:has(#bdv-chat-launch:not([hidden])) .whatsapp{right:10px;bottom:12px;padding:9px 12px;font-size:13px;min-height:44px;box-sizing:border-box}body:has(#bdv-chat-launch:not([hidden])) .whatsapp svg{width:20px;height:20px}}
`;
document.head.appendChild(css);
const launch=document.createElement("button");
launch.id="bdv-chat-launch";launch.type="button";launch.setAttribute("aria-expanded","false");launch.setAttribute("aria-controls","bdv-chat-panel");
launch.innerHTML='<span aria-hidden="true">☾</span> Chat en directo';
const panel=document.createElement("section");
panel.id="bdv-chat-panel";panel.hidden=true;panel.setAttribute("role","region");panel.setAttribute("aria-labelledby","bdv-chat-heading");
panel.innerHTML='<button id="bdv-chat-close" type="button" aria-label="Cerrar información del chat">×</button><h2 id="bdv-chat-heading">Chat con Alejandra</h2><p id="bdv-chat-intro">Escríbeme para informarte sobre tarot, consultas exprés y trabajos de magia. Te atenderé personalmente según disponibilidad. Si no estoy conectada, puedes dejarme un mensaje.</p><p class="bdv-chat-privacy">Al abrir el chat se conecta con Tawk.to. Evita compartir datos sensibles, bancarios o de otras personas. Consulta nuestra <a href="privacidad.html" target="_blank" rel="noopener noreferrer">política de privacidad</a> y la <a href="https://www.tawk.to/privacy-policy/" target="_blank" rel="noopener noreferrer">de Tawk.to</a>.</p><button id="bdv-chat-start" type="button">Abrir chat</button><p id="bdv-chat-status" role="status" aria-live="polite" hidden></p><p class="bdv-chat-privacy" id="bdv-chat-wa">Para reservas y consultas de pago también puedes <a href="https://wa.me/34673790307" target="_blank" rel="noopener noreferrer">escribirme por WhatsApp</a>. Las tiradas gratuitas se atienden únicamente por chat.</p>';
document.body.append(launch,panel);
const start=document.getElementById("bdv-chat-start"),status=document.getElementById("bdv-chat-status");
let ready=false,loading=false,wantsOpen=false,timer=null,started=false,freeRequest=false;
const intro=document.getElementById("bdv-chat-intro"),otherChannel=document.getElementById("bdv-chat-wa");
const generalIntro=intro.textContent;
function setChatTopic(free){freeRequest=free;intro.textContent=free?"Tu primera tirada gratuita incluye una pregunta concreta y tres cartas, una sola vez por persona entre las dos webs. Se atiende únicamente por este chat, según disponibilidad. Si no estoy conectada, puedes dejarme un mensaje. Indícame que quieres solicitar tu primera tirada gratuita.":generalIntro;otherChannel.hidden=free;}
function supportNote(){return freeRequest?" Vuelve a intentarlo más tarde desde el chat.":" Para reservas de pago también puedes utilizar WhatsApp.";}
function statusText(message){status.textContent=message;status.hidden=!message;}
function closePanel(focus){panel.hidden=true;launch.setAttribute("aria-expanded","false");if(focus)launch.focus();}
function showPanel(){panel.hidden=false;launch.setAttribute("aria-expanded","true");start.focus();}
function restoreLauncher(){
 document.body.classList.remove("bdv-chat-active");launch.hidden=false;launch.setAttribute("aria-expanded","false");
}
function markOpen(){closePanel(false);launch.hidden=true;document.body.classList.add("bdv-chat-active");}
function openWidget(){
 if(!ready||typeof window.Tawk_API.maximize!=="function")return;
 wantsOpen=false;
 try{window.Tawk_API.showWidget();window.Tawk_API.maximize();markOpen();}
 catch(e){restoreLauncher();showPanel();statusText("No se pudo abrir el chat."+supportNote());}
}
function connect(){
 wantsOpen=true;
 if(ready){openWidget();return;}
 if(loading)return;
 if(started){statusText("La conexión aún no está disponible. Si continúa el problema, actualiza la página."+supportNote());return;}
 loading=true;started=true;start.disabled=true;start.textContent="Conectando…";statusText("Abriendo el chat…");
 window.Tawk_API=window.Tawk_API||{};
 window.Tawk_LoadStart=new Date();
 window.Tawk_API.onLoad=function(){
  ready=true;loading=false;clearTimeout(timer);start.disabled=false;start.textContent="Abrir chat";statusText("");
  if(wantsOpen)openWidget();else if(typeof window.Tawk_API.hideWidget==="function")window.Tawk_API.hideWidget();
 };
 window.Tawk_API.onChatMaximized=markOpen;
 window.Tawk_API.onChatMinimized=function(){
  restoreLauncher();if(ready&&typeof window.Tawk_API.hideWidget==="function")window.Tawk_API.hideWidget();
 };
 window.Tawk_API.onChatHidden=restoreLauncher;
 const script=document.createElement("script");script.async=true;script.src="https://embed.tawk.to/6b2ff8de8331e403d2e676b7/1kapm89lo";script.charset="UTF-8";script.setAttribute("crossorigin","*");
 script.onerror=function(){clearTimeout(timer);loading=false;started=false;wantsOpen=false;start.disabled=false;start.textContent="Reintentar";statusText("No se ha podido conectar."+supportNote());script.remove();};
 timer=setTimeout(function(){if(!ready){loading=false;wantsOpen=false;start.disabled=false;start.textContent="Abrir chat";statusText("El chat está tardando en responder. Puedes actualizar la página."+supportNote());}},20000);
 document.head.appendChild(script);
}
launch.addEventListener("click",()=>{if(ready){setChatTopic(false);openWidget();return;}if(panel.hidden){setChatTopic(false);showPanel();}else {wantsOpen=false;closePanel(true);}});
document.getElementById("bdv-chat-close").addEventListener("click",()=>{wantsOpen=false;closePanel(true);});
panel.addEventListener("keydown",event=>{if(event.key==="Escape"){wantsOpen=false;closePanel(true);}});
start.addEventListener("click",connect);
document.querySelectorAll("[data-bdv-chat-open]").forEach(b=>b.addEventListener("click",()=>{setChatTopic(b.hasAttribute("data-bdv-chat-free"));if(ready&&!freeRequest)openWidget();else showPanel();}));
})();
