"use strict";
/* =================== CRM Nalisse V2 =================== */
const APP_VERSION='2.0';
const PATCHES=[
 {v:'2.0',major:true,titre:'La version partagée',points:['Chacun se connecte avec son e-mail et son mot de passe.','Toutes les fiches sont partagées en temps réel entre les membres, et hébergées à Paris.','Les comptes-rendus restent privés : seuls leur auteur et les admins les lisent, garanti par le serveur.','L’appli s’installe sur le téléphone et sur Windows depuis le navigateur.','L’IA Mistral : comptes-rendus remis en forme, lecture des cartes de visite et des notes photographiées, préparation des rendez-vous.','La veille web sur une structure : ce qu’elle a fait, ce qu’elle annonce, avec les sources.','La dictée enregistre ta voix puis la transcrit avec Voxtral : plus de coupure au premier silence.','Admins : page Équipe pour ajouter les membres, et suivi de la consommation de l’IA.']},
 {v:'1.3.1',major:false,titre:'Petits correctifs',points:['Le bouton + des pages Contacts, Structures, Projets et Références fonctionne.','Le micro se masque quand la dictée n’est pas autorisée, avec une explication.','L’emailing est signalé « en cours » tant que l’envoi n’est pas activé.']},
 {v:'1.3',major:true,titre:'Aux couleurs de Nalisse',points:['Couleurs de Nalisse en version pastel, et une couleur propre à chaque métier.','Contacts, structures et projets ont chacun leur look : cartes rondes, tuiles, fiches projet.','Parcours expliqué : il avance tout seul avec tes échanges, avec un rythme tranquille, régulier ou soutenu.','Emailing : on choisit les destinataires par critères qui s’additionnent ou s’excluent, avec l’expéditeur Nalisse.','Visite guidée, numéro de version et historique des nouveautés dans Plus.','Badges à trois niveaux et mur des badges de l’équipe.','Fiches d’exemple bien plus remplies.']},
 {v:'1.2',major:true,titre:'Plus chaleureux et plus complet',points:['Nouveau design, fiches contact en sections distinctes.','Projets reliés aux structures et aux contacts.','Mode rendez-vous avec page d’accueil et QR code.','Photos de cartes de visite et de notes, mise en forme des comptes-rendus.','Emailing, veille sur les structures, jardin de l’équipe.']},
 {v:'1.1',major:false,titre:'Les références Nalisse',points:['92 références importées avec leurs photos.','Tags par expertise, domaine, thème, acteur et territoire.']},
 {v:'1.0',major:false,titre:'Première version',points:['Contacts, structures, échanges, relances, ordre du jour, mode rendez-vous.']}
];
/* V2 : les données vivent dans Firebase (Firestore, Paris). Store.save() envoie les changements au serveur. */
const Store={save(){Remote.flush()}};
const UCOLS=['#DCE8F6','#FDE7CF','#D3EFE9','#FFF3C8','#E8DEF1','#FBDDE1','#D4ECE0','#F8DADB'];
let USERS=[];
const iso=d=>{const z=new Date(d.getTime()-d.getTimezoneOffset()*60000);return z.toISOString().slice(0,10)};
const today=()=>iso(new Date());
const addDays=(s,n)=>{const d=new Date(s+'T12:00:00');d.setDate(d.getDate()+n);return iso(d)};
const daysBetween=(a,b)=>Math.round((new Date(b+'T12:00:00')-new Date(a+'T12:00:00'))/864e5);
const endWeek=()=>{const d=new Date();const k=(d.getDay()+6)%7;d.setDate(d.getDate()+(6-k));return iso(d)};
const startWeek=()=>addDays(endWeek(),-6);
const fmt=s=>s?new Date(s+'T12:00:00').toLocaleDateString('fr-FR',{weekday:'short',day:'numeric',month:'short'}):'';
const fmtLong=s=>new Date(s+'T12:00:00').toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'});
function rel(s){const n=daysBetween(today(),s);if(n===0)return 'aujourd’hui';if(n===1)return 'demain';if(n===-1)return 'hier';if(n<0)return 'il y a '+(-n)+' j';if(n<7)return new Date(s+'T12:00:00').toLocaleDateString('fr-FR',{weekday:'long'});return fmt(s)}
let n0=0;const uid=()=>Date.now().toString(36)+(n0++).toString(36)+Math.random().toString(36).slice(2,6);

const BASE=window.NALISSE_REFS||[];
const BASEJ={};
function emptyState(){return {v:2,me:null,favs:{},cartes:{},drafts:{},seen:{},toured:{},shareBadges:{},usage:{},equipe:null,
  structures:[],contacts:[],echanges:[],rappels:[],projets:[],campagnes:[],mails:[],journal:[],refs:BASE.map(r=>Object.assign({},r))}}
let S=emptyState();
const U={view:'accueil',stack:[],pres:false,q:'',carnet:'contacts',fRel:'Tous',fMine:false,fCur:false,fDue:false,fTag:'',fDept:'',fType:'Tous',
  tour:0,rExp:'',rCat:'',rTheme:'',rAct:'',rLieu:'',rEch:'',rq:'',fOutil:'',fFav:false,tlUser:'',pMetier:'',mail:null,mailStep:1};

/* =================== Outils =================== */
const app=document.getElementById('app');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm=s=>String(s||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase();
const user=id=>USERS.find(u=>u.id===id)||(id?{id,nom:id.charAt(0).toUpperCase()+id.slice(1).replace(/-(.)/g,(m,c)=>'-'+c.toUpperCase()),full:id,role:'',admin:false,col:'#C9D3D8',ghost:true}:undefined);
const uname=id=>(user(id)||{}).nom||'Quelqu’un';
const isAdmin=()=>!!(USERS.find(u=>u.id===S.me)||{}).admin;
const byId=(arr,id)=>(arr||[]).find(x=>x.id===id);
const cname=c=>c?(c.prenom+' '+c.nom).trim():'Contact supprimé';
const structNames=c=>(c.structures||[]).map(id=>(byId(S.structures,id)||{}).nom).filter(Boolean).join(', ');
const exOf=id=>S.echanges.filter(e=>e.contactId===id).sort((a,b)=>b.date.localeCompare(a.date));
const hasEx=id=>S.echanges.some(e=>e.contactId===id);
const jamais=()=>S.contacts.filter(c=>c.statut==='Prospect'&&!hasEx(c.id));
const canSee=e=>e.auteur===S.me||isAdmin();
function log(kind,type,id){S.journal.unshift({d:new Date().toISOString(),u:S.me,kind,type,id});if(S.journal.length>400)S.journal.length=400}
function commit(){Store.save();render()}
const hasDemo=()=>S.contacts.some(c=>c._demo)||S.structures.some(x=>x._demo);
const RELC={Prospect:'var(--rel-prospect)',Client:'var(--rel-client)',Partenaire:'var(--rel-partenaire)',Autre:'var(--rel-autre)'};
const RELBG={Prospect:'var(--sky)',Client:'var(--greenp)',Partenaire:'var(--lilac)',Autre:'var(--line)'};
const ETAPES=['Repéré','Premier contact','Échange','Ressource envoyée','Proposition','Client'];
const PSTAT=['Idée','En discussion','Proposition','En cours','Terminé'];
const EXPERTISES=['Concertation',"Assistance à maîtrise d'usage",'Étude sociologique et citoyenne','Formation',"Maîtrise d'œuvre sociale",'Animation de communautés','Concertations numériques'];
const EXPC={'Concertation':'#6F5286',"Assistance à maîtrise d'usage":'#0A7C4E','Étude sociologique et citoyenne':'#DE4A52','Formation':'#EF8590',"Maîtrise d'œuvre sociale":'#F2992A','Animation de communautés':'#00AE9B','Concertations numériques':'#1A6AE6'};
const EXPP={'Concertation':'var(--lilac)',"Assistance à maîtrise d'usage":'var(--greenp)','Étude sociologique et citoyenne':'var(--redp)','Formation':'var(--rose)',"Maîtrise d'œuvre sociale":'var(--peach)','Animation de communautés':'var(--mint)','Concertations numériques':'var(--sky)'};
const TYPES=['Commune','Intercommunalité','Syndicat','Département ou Région','Parc naturel','Bailleur social','État ou établissement public','Agence d’urbanisme','Entreprise','Association','Autre'];
const MODES=['Téléphone','SMS','E-mail','Rendez-vous','Visio'];

/* icons (stroke) */
const P={
 home:'<path d="M4 11l8-7 8 7v9h-5v-6h-6v6H4z"/>',book:'<path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z"/><path d="M5 17a3 3 0 0 1 3-3h11"/>',
 folder:'<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',image:'<rect x="3" y="4" width="18" height="16" rx="4"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-8 8"/>',
 dots:'<circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/>',
 phone:'<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>',
 mail:'<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M3 7l9 6 9-6"/>',sms:'<path d="M4 5h16v11H9l-5 4z"/><path d="M8 10h8M8 13h5"/>',
 rdv:'<circle cx="8" cy="9" r="3"/><circle cx="16" cy="9" r="3"/><path d="M2 20c.6-3 3-5 6-5s5.4 2 6 5M14 15c3 0 6 1.5 8 5"/>',visio:'<rect x="3" y="6" width="13" height="12" rx="3"/><path d="M16 10l5-3v10l-5-3"/>',
 note:'<path d="M5 3h10l4 4v14H5z"/><path d="M9 12h6M9 16h6M9 8h3"/>',camera:'<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
 bell:'<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 20a2 2 0 0 0 4 0"/>',flag:'<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',
 bulb:'<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.8.8 1 1.5 1 2.5h6c0-1 .2-1.7 1-2.5A6 6 0 0 0 12 3z"/>',
 check:'<path d="M5 12l5 5 9-10"/>',plus:'<path d="M12 5v14M5 12h14"/>',search:'<circle cx="11" cy="11" r="6"/><path d="M20 20l-4-4"/>',
 mic:'<path d="M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM5 11a7 7 0 0 0 14 0M12 18v3"/>',
 back:'<path d="M15 5l-7 7 7 7"/>',star:'<path d="M12 3l2.7 5.6 6.1.8-4.5 4.3 1.1 6.1L12 16.9 6.6 19.8l1.1-6.1L3.2 9.4l6.1-.8z"/>',
 qr:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><path d="M14 14h3v3h-3zM20 14v.01M14 20h.01M17 17h4v4h-4"/>',
 present:'<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M12 16v4M8 20h8"/>',clock:'<circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 2"/>',
 pin:'<path d="M12 21s-6-6-6-11a6 6 0 0 1 12 0c0 5-6 11-6 11z"/><circle cx="12" cy="10" r="2"/>',edit:'<path d="M4 20h4L19 9l-4-4L4 16z"/>',
 spark:'<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5L18 18M6 18l2.5-2.5M15.5 8.5L18 6"/>',
 trash:'<path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13"/>',download:'<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',send:'<path d="M4 12l16-8-6 16-2-6z"/>',
 user:'<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>',building:'<path d="M4 21V8l8-5 8 5v13M9 21v-6h6v6"/>',
 tool:'<path d="M14 6l4 4-9 9H5v-4z"/>',globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.5 3 14.5 0 18M12 3c-3 3.5-3 14.5 0 18"/>',
 gift:'<rect x="4" y="9" width="16" height="12" rx="2"/><path d="M3 9h18M12 9v12M12 9c-2-4-6-4-6-1 0 1 1 1 6 1zM12 9c2-4 6-4 6-1 0 1-1 1-6 1z"/>',
 eye:'<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',chev:'<path d="M9 5l7 7-7 7"/>',
 filter:'<path d="M4 6h16M7 12h10M10 18h4"/>',layers:'<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 13l9 5 9-5"/>',hash:'<path d="M5 9h14M5 15h14M10 4L8 20M16 4l-2 16"/>'
};
const ic=(n,s=20,extra='')=>`<svg class="ico" viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${extra}>${P[n]||''}</svg>`;
const MODEI={'Téléphone':'phone','SMS':'sms','E-mail':'mail','Rendez-vous':'rdv','Visio':'visio','Rencontre':'rdv'};
function thermo(level,withWord=true){const n={Froid:1,'Tiède':2,Chaud:3}[level]||1;const c={1:'var(--cold)',2:'var(--warm)',3:'var(--hot)'}[n];
  const bars=[0,1,2].map(i=>`<rect x="${2+i*7}" y="${14-i*5}" width="5" height="${6+i*5}" rx="1.5" fill="${i<n?c:'#E6DCD0'}"/>`).join('');
  return `<span class="qual" title="Chaleur : ${esc(level)}"><svg width="22" height="20" viewBox="0 0 22 20" aria-hidden="true">${bars}</svg>${withWord?esc(level):''}</span>`}
function prio(p){if(p==='Haute')return `<span class="qual" style="color:#B4462F">${ic('flag',18,'fill="#F7C9BC"')}Priorité haute</span>`;if(p==='Basse')return `<span class="qual muted">${ic('flag',18)}Priorité basse</span>`;return ''}
const bulb=()=>`<span class="bulb" title="Profil curieux">${ic('bulb',18,'fill="#FBE7A1"')}</span>`;
const relLabel=s=>`<span class="rel" style="--c:${RELC[s]||RELC.Autre}">${esc(s)}</span>`;
const hashes=t=>(t||[]).map(x=>`<span class="hash">${esc(x)}</span>`).join(' ');
const micBtn=t=>`<button type="button" class="mic" data-act="mic" data-target="${t}" aria-label="Dicter">${ic('mic',20)}</button>`;
function avatar(o,label,cls='',ring){
  const st=ring?`--ring:${ring};`:'';
  if(o&&o.photo)return `<img class="av ${cls}" style="${st}" src="${o.photo}" alt="">`;
  const ini=(label||'?').split(/[\s-]+/).map(x=>x[0]||'').join('').slice(0,2).toUpperCase();
  return `<span class="av ${cls}" style="${st}background:${(o&&o.col)||'#F3E9DE'}">${esc(ini)}</span>`;
}
const uav=(id,cls='sm')=>{const u=user(id)||{nom:'?'};return avatar(u,u.nom,cls)};
function toast(m){const t=document.getElementById('toast');t.textContent=m;t.style.display='block';clearTimeout(toast.t);toast.t=setTimeout(()=>t.style.display='none',3000)}
function sheet(html){document.getElementById('sheetin').innerHTML=html;document.getElementById('sheet').classList.add('open');document.getElementById('sheetin').scrollTop=0}
function closeSheet(){document.getElementById('sheet').classList.remove('open');Dict.stop();if(RDIRTY){RDIRTY=false;setTimeout(render,0)}}
let YES=null;
function confirmBox(msg,label,fn){YES=fn;sheet(`<h2>${esc(msg)}</h2><div class="rowflex"><button class="btn primary" data-act="yes">${esc(label)}</button><button class="btn" data-act="close">Annuler</button></div>`)}
function confetti(n=110){
  if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  const c=document.getElementById('confetti');const x=c.getContext&&c.getContext('2d');if(!x)return;
  c.hidden=false;c.width=innerWidth;c.height=innerHeight;
  const cols=['#9FD9C9','#FFC9B3','#D7C7F7','#BFD9F7','#F7E08E','#1F7A72','#E8775B'];
  const Pp=Array.from({length:n},()=>({x:Math.random()*c.width,y:-20-Math.random()*c.height*.4,v:2+Math.random()*4,w:6+Math.random()*7,a:Math.random()*6,c:cols[Math.random()*cols.length|0]}));
  let f=0;(function tick(){x.clearRect(0,0,c.width,c.height);Pp.forEach(p=>{p.y+=p.v;p.a+=.1;x.fillStyle=p.c;x.fillRect(p.x+Math.sin(p.a)*12,p.y,p.w,p.w*.6)});if(++f<140)requestAnimationFrame(tick);else c.hidden=true})();
}
function dataUrlToBlob(u){const [h,b]=u.split(',');const m=(h.match(/data:([^;]+)/)||[])[1]||'image/jpeg';const s=atob(b);const a=new Uint8Array(s.length);for(let i=0;i<s.length;i++)a[i]=s.charCodeAt(i);return new Blob([a],{type:m})}
function shrink(file,max,q){return new Promise((res,rej)=>{const rd=new FileReader();rd.onload=()=>{const im=new Image();im.onload=()=>{const sc=Math.min(1,max/Math.max(im.width,im.height));const c=document.createElement('canvas');c.width=Math.round(im.width*sc);c.height=Math.round(im.height*sc);c.getContext('2d').drawImage(im,0,0,c.width,c.height);res(c.toDataURL('image/jpeg',q))};im.onerror=rej;im.src=rd.result};rd.onerror=rej;rd.readAsDataURL(file)})}
let PICK=null;function pickImage(fn){PICK=fn;const f=document.getElementById('filepick');f.value='';f.click()}

/* =================== Capacités de la page : dictée, IA, téléchargement =================== */
const CAP={sample:null,images:false};
function initCaps(){}
async function askIA(prompt,opts={}){
  if(!CAP.sample)throw {code:'none'};
  const r=await Cloud.ia('chat',{prompt,images:opts.images||[],tier:opts.modelTier||'default'});
  return (r&&r.text)||'';
}
function parseJSON(t){try{return JSON.parse(t)}catch(e){const m=String(t).match(/\{[\s\S]*\}/);if(m){try{return JSON.parse(m[0])}catch(e2){}}}return null}
function iaFail(e){const c=(e&&e.code)||'';console.warn(e);if(c.includes('resource-exhausted')){toast('Limite d’usage de l’IA atteinte pour l’instant, réessaie plus tard.');return}if(c.includes('permission-denied')||c.includes('unauthenticated')){toast('Ton compte n’a pas accès à l’IA.');return}if(c.includes('failed-precondition')){toast((e&&e.message)||'IA indisponible.');return}if(c.startsWith('functions/')){toast('L’IA n’a pas pu répondre : '+((e&&e.message)||c));return}
  if(e&&e.code==='not_granted'){CAP.sample=null;toast('Accès à l’IA refusé : la fonction reste masquée.');render()}else if(e&&e.code==='rate_limited')toast('L’IA est très sollicitée, réessaie dans un moment.');else toast('L’IA n’a pas pu répondre ici.')}

/* Dictée V2 : on enregistre la voix sur le téléphone, puis le serveur la fait transcrire par Voxtral (Mistral).
   Pas de coupure au premier silence. Repli sur la reconnaissance vocale du navigateur si l'enregistrement est impossible. */
const Dict={SR:null,rec:null,mr:null,stream:null,chunks:[],target:null,btn:null,active:false,partial:'',t0:0,tick:null,busy:false,
  init(){const SR=window.SpeechRecognition||window.webkitSpeechRecognition;if(SR)this.SR=SR;
    if((window.MediaRecorder&&navigator.mediaDevices&&navigator.mediaDevices.getUserMedia)||SR)document.body.classList.add('has-mic')},
  el(){return document.getElementById(this.target)},
  push(text){const el=this.el();if(!el||!text)return;this.partial='';const v=el.value!==undefined?el.value:el.textContent;const nv=(v?v.replace(/\s*$/,' '):'')+text.trim();if(el.value!==undefined)el.value=nv;else el.textContent=nv;el.dispatchEvent(new Event('input',{bubbles:true}));this.show()},
  show(msg){const b=document.getElementById('dictbar');b.classList.toggle('on',this.active||this.busy);
    const t=document.getElementById('dicttext');
    if(this.busy){t.innerHTML=esc(msg||'Transcription en cours…');return}
    if(this.mr){const s=Math.round((Date.now()-this.t0)/1000);t.innerHTML='Enregistrement '+Math.floor(s/60)+':'+String(s%60).padStart(2,'0')+' · parle normalement, touche « Terminer » à la fin';return}
    const el=this.el();const base=el?(el.value!==undefined?el.value:el.textContent):'';
    t.innerHTML=this.active?(esc(base.slice(-140))+(this.partial?' <em>'+esc(this.partial)+'</em>':'')||'Je t’écoute…'):''},
  denied(){this.active=false;this.off();sheet(`<h2>Micro refusé</h2><p>Le navigateur n’a pas l’autorisation d’utiliser le micro.</p><p>Sur Android : touche le cadenas à gauche de l’adresse, puis Autorisations, et active le micro. Le micro du clavier reste aussi disponible.</p><button class="btn primary" data-act="close">Compris</button>`)},
  off(){this.active=false;clearInterval(this.tick);if(this.btn)this.btn.classList.remove('on');this.btn=null;this.rec=null;this.partial='';if(this.stream){this.stream.getTracks().forEach(t=>t.stop());this.stream=null}this.show()},
  stop(){if(this.mr&&this.mr.state==='recording'){this.mr.stop();return}const was=this.active;this.active=false;try{if(this.rec)this.rec.stop()}catch(e){}this.off()},
  startSR(){try{const r=new this.SR();r.lang='fr-FR';r.continuous=true;r.interimResults=true;
      r.onresult=e=>{let p='';for(let i=e.resultIndex;i<e.results.length;i++){if(e.results[i].isFinal)this.push(e.results[i][0].transcript);else p+=e.results[i][0].transcript}this.partial=p;this.show()};
      r.onerror=ev=>{if(ev.error==='not-allowed'||ev.error==='service-not-allowed'){this.denied()}};
      r.onend=()=>{if(this.active){setTimeout(()=>{if(this.active)this.startSR()},150)}};this.rec=r;r.start()}catch(e){this.off();toast('Micro indisponible ici. Le micro du clavier fonctionne dans tous les champs.')}},
  async startRec(){
    try{this.stream=await navigator.mediaDevices.getUserMedia({audio:true})}catch(e){if(e&&e.name==='NotAllowedError'){this.denied()}else{this.off();toast('Micro indisponible.')}return}
    const types=['audio/webm;codecs=opus','audio/webm','audio/mp4','audio/ogg;codecs=opus'];const mime=types.find(t=>MediaRecorder.isTypeSupported&&MediaRecorder.isTypeSupported(t))||'';
    this.chunks=[];this.mr=new MediaRecorder(this.stream,mime?{mimeType:mime,audioBitsPerSecond:32000}:{});
    this.mr.ondataavailable=e=>{if(e.data&&e.data.size)this.chunks.push(e.data)};
    this.mr.onstop=()=>this.sendRec();
    this.t0=Date.now();this.mr.start(1000);this.tick=setInterval(()=>{this.show();if(Date.now()-this.t0>10*60*1000)this.stop()},500);this.show()},
  async sendRec(){const mr=this.mr;this.mr=null;const dur=Math.round((Date.now()-this.t0)/1000);const type=(mr&&mr.mimeType)||'audio/webm';
    const blob=new Blob(this.chunks,{type});this.chunks=[];const target=this.target;this.off();
    if(dur<1||!blob.size)return;
    this.busy=true;this.target=target;this.show('Transcription de '+dur+' s de dictée…');
    try{const b64=await new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(String(r.result).split(',')[1]);r.onerror=rej;r.readAsDataURL(blob)});
      const r=await Cloud.ia('transcribe',{audio:b64,mime:type,seconds:dur});this.busy=false;this.show();if(r&&r.text)this.push(r.text);else toast('Rien n’a été compris, réessaie un peu plus fort.')}
    catch(e){this.busy=false;this.show();iaFail(e)}},
  toggle(target,btn){
    if(this.busy){toast('Transcription en cours, un instant…');return}
    if(this.active){this.stop();return}
    this.target=target;this.btn=btn;btn.classList.add('on');this.active=true;this.show();
    if(CAP.sample&&window.MediaRecorder&&navigator.mediaDevices){this.startRec();return}
    if(this.SR){this.startSR();return}
    this.off();toast('Micro indisponible ici. Le micro du clavier fonctionne dans tous les champs.');
  }
};

/* =================== Calculs : complétude, suivi, rapprochements =================== */
const FILL=[['email','E-mail'],['tel1','Téléphone'],['fonction','Fonction'],['structures','Structure'],['entree','Point d’entrée'],['connu','Comment on l’a connu'],['methode','Méthode de contact'],['passees','Concertations passées'],['avenir','Projets à venir'],['questions','Questions à lui poser'],['suite','Suite à donner'],['tags','Tags']];
function completion(c){const f=FILL.filter(([k])=>Array.isArray(c[k])?c[k].length:!!c[k]);const miss=FILL.filter(([k])=>!(Array.isArray(c[k])?c[k].length:!!c[k]));return {pct:Math.round(f.length/FILL.length*100),miss}}
function ring(pct){const r=22,L=2*Math.PI*r;return `<span class="ring" title="Fiche complétée à ${pct} %"><svg viewBox="0 0 56 56"><circle cx="28" cy="28" r="${r}" fill="none" stroke="rgba(255,255,255,.8)" stroke-width="6"/><circle cx="28" cy="28" r="${r}" fill="none" stroke="var(--accent)" stroke-width="6" stroke-linecap="round" stroke-dasharray="${(L*pct/100).toFixed(1)} ${L.toFixed(1)}"/></svg><b>${pct}%</b></span>`}
const nextRappel=id=>S.rappels.filter(r=>r.contactId===id&&!r.done).sort((a,b)=>a.date.localeCompare(b.date))[0];
function suiviState(c){
  const r=nextRappel(c.id);const ex=exOf(c.id)[0];
  if(r&&r.date<=today())return `<span class="state due">${ic(MODEI[r.mode]||'bell',15)}Relance ${r.date<today()?'en retard':'aujourd’hui'}</span>`;
  if(r)return `<span class="state">${ic('bell',15)}Relance ${esc(rel(r.date))}</span>`;
  if(c.statut==='Prospect'&&!ex)return `<span class="state fresh">${ic('spark',15)}Jamais contacté</span>`;
  if(ex)return `<span class="state">${ic('clock',15)}Dernier échange ${esc(rel(ex.date))}</span>`;
  return '';
}
function tagsOf(c){let t=[...(c.tags||[])];let depts=[];(c.structures||[]).forEach(id=>{const s=byId(S.structures,id);if(s){t.push(...(s.tags||[]),s.type);if(s.dept)depts.push(String(s.dept))}});return {t:t.map(norm),depts}}
function refsFor(tags,depts){
  return S.refs.map(r=>{const rt=(r.tags||[]).map(norm);let sc=rt.filter(x=>tags.includes(x)).length*2;if(r.acteur&&tags.includes(norm(r.acteur)))sc+=2;if(r.dept&&depts.includes(String(r.dept)))sc+=1;return {r,sc}})
    .filter(x=>x.sc>0).sort((a,b)=>b.sc-a.sc).slice(0,3).map(x=>x.r);
}
function similar(s){
  return S.structures.filter(o=>o.id!==s.id).map(o=>{let sc=0;const why=[];if(o.type===s.type){sc+=2;why.push('même type')}if(s.profil&&o.profil===s.profil){sc+=1;why.push(s.profil.toLowerCase())}
    const a=+s.habitants,b=+o.habitants;if(a&&b&&b/a>=.5&&b/a<=2){sc+=1;why.push('taille proche')}if(s.dept&&o.dept===s.dept){sc+=1;why.push('même département')}
    const com=(o.tags||[]).filter(x=>(s.tags||[]).includes(x));sc+=com.length;if(com.length)why.push(com.length+' thème'+(com.length>1?'s':'')+' en commun');return {o,sc,why}})
    .filter(x=>x.sc>=3).sort((a,b)=>b.sc-a.sc).slice(0,4);
}
function probableNeeds(s){
  const sims=similar(s);const cnt={};
  sims.forEach(({o})=>(o.tags||[]).forEach(t=>{if(!(s.tags||[]).includes(t))cnt[t]=(cnt[t]||0)+1}));
  S.refs.filter(r=>r.acteur===s.type&&(!s.dept||r.dept===s.dept)).forEach(r=>(r.tags||[]).forEach(t=>{if(!(s.tags||[]).includes(t))cnt[t]=(cnt[t]||0)+.5}));
  return Object.entries(cnt).sort((a,b)=>b[1]-a[1]).slice(0,3).map(([t])=>t);
}
function allTags(arr,key='tags'){return [...new Set(arr.flatMap(x=>x[key]||[]))].sort((a,b)=>a.localeCompare(b,'fr'))}
function vals(k){return [...new Set(S.refs.map(r=>r[k]).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'fr'))}
const STOP=/^(je\s+cherche|je\s+veux\s+voir|j'aimerais\s+voir|montre(-|\s)?moi|affiche|ouvre|cherche|trouve|voir)\s+|\b(la\s+fiche\s+(de|du|d')|le\s+projet|la\s+structure|le\s+contact|les?\s+r[eé]f[eé]rences?\s+(sur|de)?)\b/gi;
function searchAll(q){
  const w=norm(String(q).replace(STOP,' ')).split(/\s+/).filter(x=>x.length>1);if(!w.length)return null;
  const hit=o=>{const h=norm(Object.entries(o).filter(([k,v])=>!['photo','id','photos','veille'].includes(k)&&(typeof v==='string'||typeof v==='number'||Array.isArray(v))).map(([k,v])=>Array.isArray(v)?v.filter(x=>typeof x==='string').join(' '):v).join(' '));return w.every(x=>h.includes(x))};
  return {c:S.contacts.filter(c=>hit(c)||hit({s:structNames(c)})),s:S.structures.filter(hit),p:S.projets.filter(hit),r:S.refs.filter(hit)};
}

/* =================== Synchronisation avec Firestore =================== */
const COLS=['contacts','structures','echanges','rappels','projets','campagnes','mails'];
function stable(o){if(Array.isArray(o))return '['+o.map(stable).join(',')+']';if(o&&typeof o==='object')return '{'+Object.keys(o).filter(k=>o[k]!==undefined).sort().map(k=>JSON.stringify(k)+':'+stable(o[k])).join(',')+'}';return JSON.stringify(o===undefined?null:o)}
BASE.forEach(b=>BASEJ[b.id]=stable(b));
let RDIRTY=false;
function scheduleRender(){const a=document.activeElement;const typing=a&&app.contains(a)&&/INPUT|TEXTAREA|SELECT/.test(a.tagName)||a&&a.isContentEditable;
  if(document.getElementById('sheet').classList.contains('open')||typing){RDIRTY=true;return}RDIRTY=false;render()}
const Remote={last:{},lastT:{},lastR:{},lastPrefs:'',texts:{},ready:false,started:false,
  out(col,o){const d=JSON.parse(JSON.stringify(o));Object.keys(d).forEach(k=>{if(k.startsWith('_')&&k!=='_demo')delete d[k]});if(col==='echanges'){delete d.texte;delete d.photos}return d},
  prefsDoc(){return {favs:S.favs[S.me]||[],carte:S.cartes[S.me]||null,toured:!!S.toured[S.me],seen:S.seen[S.me]||'',shareBadges:S.shareBadges[S.me]!==false}},
  mergeTexts(){S.echanges.forEach(e=>{const t=this.texts[e.id];if(t){e.texte=t.texte||'';e.photos=t.photos||[]}})},
  start(){if(this.started)return;this.started=true;this.ready=false;const self=this;let pending=COLS.length+4;let fired=false;
    const done=()=>{if(--pending<=0&&!fired){fired=true;self.ready=true;onDataReady()}};
    setTimeout(()=>{if(!fired){fired=true;self.ready=true;onDataReady()}},9000);
    COLS.forEach(col=>{let first=true;Cloud.watch(col,docs=>{self.recv(col,docs);if(first){first=false;done()}else scheduleRender()})});
    let ft=true;Cloud.watch('echangesTexte',docs=>{self.texts={};self.lastT={};docs.forEach(d=>{self.texts[d.id]=d;self.lastT[d.id]=stable({auteur:d.auteur,texte:d.texte||'',photos:d.photos||[]})});self.mergeTexts();if(ft){ft=false;done()}else scheduleRender()},isAdmin()?{}:{where:['auteur','==',S.me]});
    let fj=true;Cloud.watch('journal',docs=>{S.journal=docs.map(x=>({d:x.d,u:x.u,kind:x.kind,type:x.type,id:x.tid,jid:x.id,_demo:x._demo}));if(fj){fj=false;done()}else scheduleRender()},{orderBy:['d','desc'],limit:300});
    let fr=true;Cloud.watch('refs',docs=>{self.recvRefs(docs);if(fr){fr=false;done()}else scheduleRender()});
    let fp=true;Cloud.watch('prefs',docs=>{docs.forEach(p=>{S.favs[p.id]=p.favs||[];if(p.carte)S.cartes[p.id]=p.carte;S.toured[p.id]=!!p.toured;if(p.seen)S.seen[p.id]=p.seen;S.shareBadges[p.id]=p.shareBadges!==false});self.lastPrefs=stable(self.prefsDoc());if(fp){fp=false;done()}else scheduleRender()});
    if(isAdmin())Cloud.watch('usage',docs=>{S.usage={};docs.forEach(d=>S.usage[d.id]=d);scheduleRender()});
  },
  recv(col,docs){const prev={};docs.forEach(o=>{prev[o.id]=stable(this.out(col,o))});this.last[col]=prev;S[col]=docs;if(col==='echanges')this.mergeTexts()},
  recvRefs(docs){const ov={};this.lastR={};docs.forEach(d=>{ov[d.id]=d;this.lastR[d.id]=stable(d)});const out=[];
    BASE.forEach(b=>{const o=ov[b.id];if(o){if(!o._deleted)out.push(Object.assign({},o))}else out.push(Object.assign({},b))});
    docs.forEach(d=>{if(!BASEJ[d.id]&&!d._deleted)out.push(Object.assign({},d))});S.refs=out},
  flush(){if(!this.ready||!window.Cloud||!Cloud.user||!S.me)return;
    for(const col of COLS){const prev=this.last[col]||(this.last[col]={});const seen={};
      for(const o of S[col]){if(!o.id)o.id=uid();seen[o.id]=1;const d=this.out(col,o);const j=stable(d);if(prev[o.id]!==j){prev[o.id]=j;Cloud.set(col,o.id,d)}}
      for(const id of Object.keys(prev))if(!seen[id]){delete prev[id];Cloud.del(col,id);if(col==='echanges'&&this.texts[id]){delete this.texts[id];delete this.lastT[id];Cloud.del('echangesTexte',id)}}}
    for(const e of S.echanges){if(!('texte' in e))continue;if(!(e.auteur===S.me||isAdmin()))continue;const d={auteur:e.auteur,texte:e.texte||'',photos:e.photos||[]};if(e._demo)d._demo=true;const j=stable({auteur:d.auteur,texte:d.texte,photos:d.photos});if(this.lastT[e.id]!==j){this.lastT[e.id]=j;this.texts[e.id]=Object.assign({id:e.id},d);Cloud.set('echangesTexte',e.id,d)}}
    for(const j of S.journal){if(!j.jid){j.jid=uid();const d={d:j.d,u:j.u,kind:j.kind,type:j.type||'',tid:j.id||''};if(j._demo)d._demo=true;Cloud.set('journal',j.jid,d)}}
    const seenR={};
    for(const r of S.refs){seenR[r.id]=1;const j=stable(r);if(BASEJ[r.id]===j){if(this.lastR[r.id]){delete this.lastR[r.id];Cloud.del('refs',r.id)}continue}if(this.lastR[r.id]!==j){this.lastR[r.id]=j;Cloud.set('refs',r.id,JSON.parse(JSON.stringify(r)))}}
    BASE.forEach(b=>{if(!seenR[b.id]){const d={id:b.id,_deleted:true};const j=stable(d);if(this.lastR[b.id]!==j){this.lastR[b.id]=j;Cloud.set('refs',b.id,d)}}});
    Object.keys(this.lastR).forEach(id=>{if(!seenR[id]&&!BASEJ[id]){delete this.lastR[id];Cloud.del('refs',id)}});
    const p=this.prefsDoc();const pj=stable(p);if(this.lastPrefs!==pj){this.lastPrefs=pj;Cloud.set('prefs',S.me,p)}
  }
};
window.onCloudError=(e,where)=>{if(String(e&&e.code).includes('permission-denied'))toast('Accès refusé ('+where+'). Vérifie que les règles de sécurité sont publiées.');};

/* =================== Connexion et équipe =================== */
const AUTH={stage:'boot',msg:''};
const slug=s=>norm(s).replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'membre';
function buildUsers(eq){const m=(eq&&eq.membres)||{};USERS=Object.entries(m).map(([email,x],i)=>({id:x.id,nom:x.nom,full:x.full||x.nom,role:x.role||'',admin:!!x.admin,email,col:UCOLS[i%UCOLS.length]})).sort((a,b)=>(b.admin-a.admin)||a.nom.localeCompare(b.nom,'fr'))}
function onEquipe(eq){S.equipe=eq;
  if(!eq){AUTH.stage='setup';render();return}
  buildUsers(eq);const me=eq.membres&&eq.membres[Cloud.email()];
  if(!me){AUTH.stage='denied';render();return}
  S.me=me.id;CAP.sample=true;CAP.images=true;document.body.classList.add('has-ia');
  if(!Remote.started){AUTH.stage='loading';render();Remote.start()}else scheduleRender();
}
function onDataReady(){AUTH.stage='ok';render();
  if(!S.toured[S.me]){U.tour=0;tourSheet()}else if(S.seen[S.me]!==APP_VERSION&&PATCHES[0].major){S.seen[S.me]=APP_VERSION;Store.save();patchPopup()}
  checkVersion()}
async function checkVersion(){try{const r=await fetch('version.json',{cache:'no-store'});const v=(await r.json()).version;if(v&&v!==APP_VERSION){U.newVersion=v;scheduleRender()}}catch(e){}}
function boot(){
  const go2=()=>Cloud.onAuth(u=>{
    if(!u){AUTH.stage='login';AUTH.msg='';Remote.started=false;Remote.ready=false;S=emptyState();USERS=[];render();return}
    AUTH.stage='loading';render();
    Cloud.watchDoc('config/equipe',eq=>onEquipe(eq),e=>{AUTH.stage='error';AUTH.msg=String(e&&e.message||e);render()});
  });
  if(window.Cloud)go2();else{window.addEventListener('cloud-ready',go2,{once:true});setTimeout(()=>{if(!window.Cloud){AUTH.stage='error';AUTH.msg='Impossible de joindre Firebase. Vérifie ta connexion.';render()}},12000)}
}
function vAuth(){
  const head=`<div class="stack login" style="max-width:440px;margin:0 auto">${logoMark()}<p class="eyebrow">CRM Nalisse</p>`;
  if(AUTH.stage==='login')return head+`<h1>Connexion</h1><form id="loginform" class="card" novalidate>
    <label class="lb" for="l-email">E-mail</label><input type="email" id="l-email" autocomplete="username" value="${esc(AUTH.email||'')}">
    <label class="lb" for="l-pw">Mot de passe</label><input type="password" id="l-pw" autocomplete="current-password" style="width:100%;border:1.5px solid var(--line2);border-radius:14px;padding:10px 12px;min-height:46px">
    ${AUTH.msg?`<p class="small" style="color:#9B2C2C">${esc(AUTH.msg)}</p>`:''}
    <button class="btn primary" type="submit">Se connecter</button><button class="btn ghost" type="button" data-act="resetPw">Mot de passe oublié ?</button></form>
    <p class="small muted">Les comptes sont créés par un administrateur. Pas encore de compte ? Demande à Julien ou à Anne-Sophie.</p></div>`;
  if(AUTH.stage==='setup')return head+`<h1>Créer l’équipe</h1><p class="muted">Première connexion : tu deviens administrateur, puis tu ajouteras les autres membres dans Plus, puis Équipe.</p>
    <form id="setupform" class="card" novalidate><label class="lb" for="s-nom">Ton prénom</label><input type="text" id="s-nom">
    <label class="lb" for="s-full">Prénom et nom</label><input type="text" id="s-full"><label class="lb" for="s-role">Rôle</label><input type="text" id="s-role" placeholder="Ex. directeur artistique">
    <button class="btn primary" type="submit">Créer l’équipe</button></form><button class="btn ghost" data-act="logout">Se déconnecter</button></div>`;
  if(AUTH.stage==='denied')return head+`<h1>Compte pas encore ajouté</h1><p>Tu es connecté avec <strong>${esc(Cloud.email())}</strong>, mais cette adresse n’est pas dans l’équipe.</p><p class="muted">Demande à un administrateur de t’ajouter dans Plus, puis Équipe, avec exactement cette adresse.</p><button class="btn" data-act="logout">Se déconnecter</button></div>`;
  if(AUTH.stage==='error')return head+`<h1>Connexion impossible</h1><p class="muted">${esc(AUTH.msg)}</p><button class="btn primary" data-act="reload">Réessayer</button><button class="btn ghost" data-act="logout">Se déconnecter</button></div>`;
  return head+`<h1>Chargement…</h1><p class="muted">Récupération des fiches de l’équipe.</p></div>`;
}
function vEquipe(){
  if(!isAdmin())return '<p class="muted">Réservé aux administrateurs.</p>';
  const m=(S.equipe&&S.equipe.membres)||{};
  return `<button class="btn ghost" style="align-self:flex-start" data-act="go" data-view="plus">${ic('back',18)}Mon espace</button>${pagehead('Équipe',Object.keys(m).length+(Object.keys(m).length>1?' membres':' membre'),'rdv','var(--accent-soft)','var(--accent)')}
  <section class="card"><div class="list">${USERS.map(u=>`<div class="rowflex" style="flex-wrap:nowrap">${avatar(u,u.nom)}<span class="grow"><strong>${esc(u.full)}</strong>${u.admin?' <span class="soon">Admin</span>':''}<br><span class="small muted">${esc(u.email)}${u.role?' · '+esc(u.role):''}</span></span>${u.id!==S.me?`<button class="btn small ghost" data-act="rmMember" data-v="${esc(u.email)}" aria-label="Retirer">${ic('trash',16)}</button>`:''}</div>`).join('')}</div></section>
  <section class="card"><h2>Ajouter un membre</h2><form id="memberform" novalidate>
   <label class="lb" for="m-email">E-mail de connexion</label><input type="email" id="m-email">
   <label class="lb" for="m-nom">Prénom</label><input type="text" id="m-nom"><label class="lb" for="m-full">Prénom et nom</label><input type="text" id="m-full">
   <label class="lb" for="m-role">Rôle</label><input type="text" id="m-role"><label class="chk"><input type="checkbox" id="m-admin"> Administrateur (voit tous les comptes-rendus)</label>
   <button class="btn primary" type="submit">Ajouter</button></form>
   <p class="small muted">Ensuite, crée son compte dans la console Firebase : Authentication, Utilisateurs, Ajouter un utilisateur, avec la même adresse et un mot de passe provisoire. Il pourra le changer avec « Mot de passe oublié ».</p></section>`;
}
function iaUsageCard(){if(!isAdmin())return '';const m=new Date().toISOString().slice(0,7);const u=S.usage[m]||{};
  const cost=(u.veille||0)*0.15+(u.chat||0)*0.003+((u.transcribeSec||0)/60)*0.0035;
  return `<section class="card"><div class="sechead"><span class="eyebrow">IA ce mois-ci</span><span class="grow"></span><span class="small muted">admins</span></div>
   <div class="stats"><div class="stat"><b>${u.veille||0}</b><span class="small muted">veilles web</span></div><div class="stat"><b>${u.chat||0}</b><span class="small muted">mises en forme et préparations</span></div><div class="stat"><b>${Math.round((u.transcribeSec||0)/60)}</b><span class="small muted">minutes dictées</span></div></div>
   <p class="small muted">Coût estimé : environ ${cost.toFixed(2).replace('.',',')} $ (à confirmer dans la console Mistral).</p></section>`}

/* =================== Vues CRM =================== */
function topbar(){
  const u=user(S.me);
  return `<header class="top"><div class="logo">${logoMark()}<span>Nalisse <span class="amp">${U.pres?'&amp; vous':'CRM'}</span></span></div>
    <button class="roundbtn ${U.pres?'on':''}" data-act="pres" aria-label="${U.pres?'Revenir au CRM':'Passer en mode rendez-vous'}" title="${U.pres?'Revenir au CRM':'Mode rendez-vous'}">${U.pres?ic('back',22):ic('present',22)}</button>
    ${U.pres?'':`<button class="roundbtn" data-act="go" data-view="plus" aria-label="Mon espace" style="background:${u.col}"><b>${esc(u.nom.slice(0,2))}</b></button>`}</header>`;
}
function logoMark(){return `<svg width="40" height="40" viewBox="0 0 40 40" aria-hidden="true"><path d="M6 10a6 6 0 0 1 6-6h12a6 6 0 0 1 6 6v6a6 6 0 0 1-6 6h-8l-6 5v-5a6 6 0 0 1-4-6z" fill="#9FC6D4"/><path d="M16 22h10a6 6 0 0 0 6-6v-1a6 6 0 0 1 4 5.5v5a6 6 0 0 1-6 6h-1v4l-5-4h-2a6 6 0 0 1-6-6z" fill="#F5CF4A"/><circle cx="13" cy="13" r="1.8" fill="#174C5F"/><circle cx="19" cy="13" r="1.8" fill="#C8526F"/><circle cx="25" cy="13" r="1.8" fill="#174C5F"/></svg>`}
function nav(){
  const items=U.pres?[['rdv','Accueil','home'],['references','Références','image'],['outils','Expertises','layers'],['partenaires','Partenaires','rdv']]
    :[['accueil','Accueil','home'],['carnet','Carnet','book'],['projets','Projets','folder'],['references','Références','image'],['plus','Plus','dots']];
  return `<nav class="tabs" aria-label="Navigation"><div>${items.map(([v,l,i])=>`<button data-act="go" data-view="${v}" class="${U.view===v&&!U.stack.length?'on':''}">${ic(i,24)}${l}</button>`).join('')}</div></nav>`;
}
function rowContact(c){
  return `<button class="row" data-act="open" data-type="contact" data-id="${c.id}">${avatar(c,cname(c),'',RELC[c.statut])}<span class="rmain"><strong>${esc(cname(c))}${c.curieux?bulb():''}</strong><small>${esc([c.fonction,structNames(c)].filter(Boolean).join(' · '))}</small>
    <span class="rmeta">${relLabel(c.statut)}${c.statut==='Prospect'?thermo(c.chaleur,false):''}${suiviState(c)}</span></span>${ic('chev',18,'style="color:var(--muted)"')}</button>`;
}
function typeIcon(t){return {Commune:'building',Intercommunalité:'globe',Syndicat:'globe',Entreprise:'tool',Association:'rdv'}[t]||'building'}
function rowStruct(s,why){const n=S.contacts.filter(c=>(c.structures||[]).includes(s.id)).length;
  return `<button class="row" data-act="open" data-type="structure" data-id="${s.id}"><span class="av" style="background:var(--lemon);color:#8A6A00;border-radius:14px">${ic(typeIcon(s.type),22)}</span><span class="rmain"><strong>${esc(s.nom)}</strong><small>${esc([s.type,s.dept&&('Dép. '+s.dept),s.habitants&&(Number(s.habitants).toLocaleString('fr-FR')+' hab.')].filter(Boolean).join(' · '))}</small>
  <span class="rmeta"><span class="state">${ic('user',15)}${n} contact${n>1?'s':''}</span>${why?`<span class="state">${esc(why)}</span>`:''}</span></span>${ic('chev',18,'style="color:var(--muted)"')}</button>`}
const PCOL={'Idée':'#C7B6DB','En discussion':'#9FC6D4','Proposition':'#F5CF4A','En cours':'#E58AA0','Terminé':'#7CC4A2'};
function rowProjet(p,grouped){const i=PSTAT.indexOf(p.statut);const cs=(p.contacts||[]).map(id=>byId(S.contacts,id)).filter(Boolean);
  return `<button class="pcard" style="--pc:${PCOL[p.statut]}" data-act="open" data-type="projet" data-id="${p.id}"><span class="rowflex">${grouped?'':`<span class="lvl" style="color:#4B5F68">${esc(p.statut)}</span>`}<span class="grow"></span>${p.echeance?`<span class="state">${ic('clock',14)}${esc(fmt(p.echeance))}</span>`:''}</span>
   <strong>${esc(p.nom)}</strong><span class="small muted">${esc((p.structures||[]).map(id=>(byId(S.structures,id)||{}).nom).filter(Boolean).join(' · '))}</span>
   <span class="ptrack">${PSTAT.map((x,k)=>`<i class="${k<=i?'on':''}"></i>`).join('')}</span>
   <span class="rowflex"><span class="avstack" style="padding:0">${cs.slice(0,5).map(c=>avatar(c,cname(c),'sm')).join('')}</span><span class="small muted grow">${cs.length} contact${cs.length>1?'s':''} · ${(p.notes||[]).length} note${(p.notes||[]).length>1?'s':''}</span></span></button>`}
function weekCard(){
  const lim=endWeek();
  const rs=S.rappels.filter(r=>!r.done&&r.owner===S.me&&r.date<=lim).sort((a,b)=>a.date.localeCompare(b.date));
  return `<section class="card"><div class="sechead"><span class="eyebrow">Ta semaine</span><span class="grow"></span><span class="small muted">jusqu’à ${esc(fmt(lim))}</span></div>
  ${rs.length?`<div class="stack">${rs.map(r=>{const c=byId(S.contacts,r.contactId);const late=r.date<today();return `<div class="task"><button class="check" data-act="rdone" data-id="${r.id}" aria-label="Marquer comme fait">${ic('check',16)}</button>
    <span class="chan">${ic(MODEI[r.mode]||'bell',18)}</span><button class="tmain" data-act="open" data-type="contact" data-id="${r.contactId}"><strong>${esc(cname(c))}</strong><br><span class="small ${late?'':'muted'}" style="${late?'color:#B4462F;font-weight:600':''}">${esc(r.mode)} · ${late?'en retard, prévu '+esc(rel(r.date)):esc(rel(r.date))}${r.note?' · '+esc(r.note):''}</span></button>
    <button class="btn small ghost" data-act="rlater" data-id="${r.id}" title="Reporter d’une semaine">+7 j</button></div>`}).join('')}</div>`
  :`<p class="muted">Rien de prévu pour toi cette semaine. Profites-en pour ouvrir une nouvelle conversation.</p>`}</section>`;
}
function monthStats(){const m=today().slice(0,7);return {prem:S.echanges.filter(e=>e.premier&&e.date.slice(0,7)===m).length,won:S.journal.filter(j=>j.kind==='won'&&j.d.slice(0,7)===m).length}}
function garden(){
  const {prem,won}=monthStats();const goal=20;
  const items=[];for(let i=0;i<Math.min(prem,24);i++)items.push('f');for(let i=0;i<Math.min(won,6);i++)items.splice((i*5+2)%(items.length+1),0,'t');
  const W=640,H=120,cols=['#F4A7A0','#F7D07A','#B8A6EE','#8ED6C0','#F2A6C8','#9CC4F2'];
  const g=items.map((k,i)=>{const x=24+(i+.5)*(W-48)/items.length;const h=k==='t'?54:24+((i*37)%22);
    if(k==='t')return `<g><rect x="${x-3}" y="${H-24-h+20}" width="6" height="${h-16}" rx="3" fill="#B08968"/><circle cx="${x}" cy="${H-24-h+14}" r="18" fill="#8ED6C0"/><circle cx="${x-10}" cy="${H-24-h+22}" r="12" fill="#6FC3A8"/></g>`;
    const c=cols[i%cols.length];return `<g><path d="M${x} ${H-24}V${H-24-h}" stroke="#7CB89F" stroke-width="2.5"/><path d="M${x} ${H-24-h/2}q8-6 12 0q-6 5-12 0z" fill="#9AD3B4"/><circle cx="${x}" cy="${H-26-h}" r="7" fill="${c}"/><circle cx="${x}" cy="${H-26-h}" r="2.6" fill="#FBE7A1"/></g>`}).join('');
  return `<section class="card garden" style="background:linear-gradient(180deg,#FFFDFA,#F1F8F3)"><div class="sechead"><span class="eyebrow">Le jardin de l’équipe</span></div>
   <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${prem} conversations ouvertes et ${won} client${won>1?'s':''} ce mois-ci"><path d="M0 ${H-22}q160-14 320 0t320 0V${H}H0z" fill="#DDEFE3"/>${g||`<text x="${W/2}" y="${H/2}" text-anchor="middle" font-size="16" fill="#7B7186">Chaque premier contact fera pousser une fleur.</text>`}</svg>
   <p>Ce mois-ci, l’équipe a ouvert <strong>${prem} conversation${prem>1?'s':''}</strong>${won?` et gagné <strong>${won} client${won>1?'s':''}</strong> (un arbre)`:''}.</p>
   <div class="stack" style="gap:6px"><div class="meter"><i style="width:${Math.min(100,prem/goal*100)}%"></i></div><span class="small muted">Objectif commun : ${goal} premières conversations ce mois-ci</span></div></section>`;
}
function myStreak(){let n=0;let we=endWeek();for(let k=0;k<12;k++){const ws=addDays(we,-6);if(S.echanges.some(e=>e.premier&&e.auteur===S.me&&e.date>=ws&&e.date<=we)){n++;we=addDays(we,-7)}else{if(k===0){we=addDays(we,-7);continue}break}}return n}
function resultsHtml(){
  const r=searchAll(U.q);if(!r)return '';
  if(!r.c.length&&!r.s.length&&!r.r.length&&!r.p.length)return `<p class="muted">Rien trouvé pour « ${esc(U.q)} ».</p>`;
  const sec=(t,html)=>`<p class="eyebrow" style="margin-top:6px">${t}</p><div class="list">${html}</div>`;
  return `<div class="stack">${r.c.length?sec('Contacts',r.c.slice(0,8).map(rowContact).join('')):''}${r.s.length?sec('Structures',r.s.slice(0,6).map(s=>rowStruct(s)).join('')):''}${r.p.length?sec('Projets',r.p.map(rowProjet).join('')):''}
  ${r.r.length?sec('Références',r.r.slice(0,6).map(x=>`<button class="row" data-act="open" data-type="ref" data-id="${x.id}"><span class="rmain"><strong>${esc(x.titre)}</strong><small>${esc([x.client,x.annee].filter(Boolean).join(' · '))}</small></span></button>`).join('')+(r.r.length>6?`<p class="small muted">Et ${r.r.length-6} autres références.</p>`:'')):''}</div>`;
}
function vAccueil(){
  const j=jamais();const me=user(S.me);const st=myStreak();
  const h=new Date().getHours();const hello=h<12?'Bonjour':h<18?'Bon après-midi':'Bonsoir';
  return `<div class="stack" style="gap:4px"><p class="eyebrow">${esc(fmtLong(today()))}</p><h1>${hello} ${esc(me.nom)}</h1>${st>1?`<p class="small muted">${st}ᵉ semaine d’affilée avec un premier contact, joli fil rouge.</p>`:''}</div>
  ${hasDemo()?`<div class="banner"><span class="grow small">Des fiches d’exemple fictives sont chargées pour tester.</span>${isAdmin()?'<button class="btn small" data-act="wipe">Effacer les exemples</button>':''}</div>`:''}${!S.contacts.length&&isAdmin()?`<div class="banner"><span class="grow small">La base est vide. Tu peux charger des fiches d’exemple pour tester avec l’équipe.</span><button class="btn small" data-act="loadDemo">Charger les exemples</button></div>`:''}
  <div class="search">${ic('search',20,'style="color:var(--muted)"')}<input id="q" type="text" placeholder="Chercher ou dire « la fiche de Camille »" value="${esc(U.q)}" autocomplete="off" aria-label="Rechercher">${micBtn('q')}</div>
  <div id="results">${resultsHtml()}</div>
  <div class="big">
    <button class="bigbtn a" data-act="go" data-view="prospects"><span class="num">${j.length}</span><strong>Prospects jamais contactés</strong><span>Voir la liste</span></button>
    <button class="bigbtn b" data-act="random"><span class="num">🎲</span><strong>Un prospect au hasard</strong><span>Ton premier contact de la semaine</span></button>
  </div>
  ${weekCard()}
  ${garden()}`;
}
function vProspects(){const j=jamais();return `<button class="btn ghost" style="align-self:flex-start" data-act="go" data-view="accueil">${ic('back',18)}Accueil</button><p class="eyebrow">À découvrir</p><h1>Prospects jamais contactés</h1><p class="muted">Personne dans l’équipe n’a encore échangé avec eux.</p><div class="list">${j.map(rowContact).join('')||'<p class="muted">Tout le monde a déjà été contacté au moins une fois.</p>'}</div>`}
function contactList(){
  let L=S.contacts.slice().sort((a,b)=>cname(a).localeCompare(cname(b),'fr'));
  if(U.fRel!=='Tous')L=L.filter(c=>c.statut===U.fRel);
  if(U.fMine)L=L.filter(c=>c.attribue===S.me);if(U.fCur)L=L.filter(c=>c.curieux);
  if(U.fDue)L=L.filter(c=>{const r=nextRappel(c.id);return r&&r.date<=endWeek()});
  if(U.fTag)L=L.filter(c=>(c.tags||[]).includes(U.fTag));
  if(U.fDept)L=L.filter(c=>(c.structures||[]).some(id=>(byId(S.structures,id)||{}).dept===U.fDept));
  return L;
}
function pagehead(title,sub,icon,bg,col,extra=''){return `<div class="pagehead" style="--ph:${bg};--phc:${col}"><span class="phi">${ic(icon,28)}</span><div class="grow"><h1>${title}</h1><p class="small" style="color:#4B5F68">${sub}</p></div>${extra}</div>`}
function stile(s){const cs=S.contacts.filter(c=>(c.structures||[]).includes(s.id));
  return `<button class="stile" data-act="open" data-type="structure" data-id="${s.id}"><span class="band"><span>${ic(typeIcon(s.type),22)}</span></span><span class="sb"><small>${esc(s.type)}</small><strong>${esc(s.nom.replace(/^(Commune|Ville) de /,''))}</strong>
   <small>${esc([s.habitants&&Number(s.habitants).toLocaleString('fr-FR')+' hab.',s.dept&&'Dép. '+s.dept].filter(Boolean).join(' · '))}</small>
   ${s.veille?`<small style="color:var(--accent-ink);font-weight:600">${ic('globe',14)} Veille à jour</small>`:''}
   <span class="avstack">${cs.slice(0,4).map(c=>avatar(c,cname(c),'sm')).join('')}${cs.length?'':'<small>Aucun contact</small>'}</span></span></button>`}
function vCarnet(){
  const tabs=`<div class="tabs2" role="tablist"><button class="c ${U.carnet==='contacts'?'on':''}" data-act="carnet" data-v="contacts">${ic('user',20)}Contacts · ${S.contacts.length}</button><button class="s ${U.carnet==='structures'?'on':''}" data-act="carnet" data-v="structures">${ic('building',20)}Structures · ${S.structures.length}</button></div>`;
  if(U.carnet==='structures'){
    let L=S.structures.slice().sort((a,b)=>a.nom.localeCompare(b.nom,'fr'));if(U.fType!=='Tous')L=L.filter(s=>s.type===U.fType);
    return pagehead('Structures','Communes, intercos, syndicats, entreprises…','building','var(--lemon)','#8A6A00',`<button class=\"roundbtn\" style=\"background:var(--accent);color:#fff\" data-act=\"newStruct\" aria-label=\"Ajouter\">${ic('plus',24)}</button>`)+tabs+
    `<div class="chips scroll">${['Tous',...TYPES.filter(t=>S.structures.some(s=>s.type===t))].map(t=>`<button class="chip ${U.fType===t?'on':''}" data-act="fType" data-v="${esc(t)}">${esc(t)}</button>`).join('')}</div>
    <div class="sgrid">${L.map(stile).join('')||'<p class="muted">Aucune structure.</p>'}</div>`;
  }
  const L=contactList();const more=[U.fTag,U.fDept].filter(Boolean).length;
  return pagehead('Contacts','Les personnes, avec où on en est avec chacune','user','var(--sky)','var(--rel-prospect)',`<button class=\"roundbtn\" style=\"background:var(--accent);color:#fff\" data-act=\"newContact\" aria-label=\"Ajouter\">${ic('plus',24)}</button>`)+tabs+
  `<div class="chips scroll"><button class="chip ${U.fRel==='Tous'?'on':''}" data-act="fRel" data-v="Tous">Tous</button>${['Prospect','Client','Partenaire'].map(t=>`<button class="chip ${U.fRel===t?'on':''}" data-act="fRel" data-v="${t}" style="--c:${RELC[t]}"><span class="d"></span>${t}s</button>`).join('')}
   <button class="chip ${U.fMine?'on':''}" data-act="fMine">${ic('user',16)}Les miens</button><button class="chip ${U.fCur?'on':''}" data-act="fCur">${ic('bulb',16)}Curieux</button><button class="chip ${U.fDue?'on':''}" data-act="fDue">${ic('bell',16)}À relancer</button>
   <button class="chip ${more?'on':''}" data-act="moreFilters">${ic('filter',16)}${more?'Filtres · '+more:'Plus de filtres'}</button></div>
  <p class="legendbar">La couleur autour de la photo indique la relation : ${['Prospect','Client','Partenaire'].map(t=>`<span class="rel" style="--c:${RELC[t]}">${t}</span>`).join(' ')}</p>
  <div class="rowflex"><span class="small muted grow">${L.length} contact${L.length>1?'s':''}</span><button class="btn small ghost" data-act="exportSeg">${ic('download',16)}Exporter</button></div>
  <div class="list">${L.map(rowContact).join('')||'<p class="muted">Aucun contact avec ces filtres.</p>'}</div>`;
}
function vProjets(){
  const groups=PSTAT.map(st=>({st,L:S.projets.filter(p=>p.statut===st)})).filter(g=>g.L.length);
  return pagehead('Projets','Ce qui relie structures, contacts et notes','folder','var(--rose)','var(--coral)',`<button class=\"roundbtn\" style=\"background:var(--accent);color:#fff\" data-act=\"newProjet\" aria-label=\"Ajouter\">${ic('plus',24)}</button>`)+
  (groups.map(g=>`<div class="pgroup"><p class="eyebrow" style="color:#4B5F68"><span style="display:inline-block;width:10px;height:10px;border-radius:3px;background:${PCOL[g.st]};margin-right:8px"></span>${esc(g.st)} · ${g.L.length}</p>${g.L.map(p=>rowProjet(p,true)).join('')}</div>`).join('')||'<p class="muted">Aucun projet pour l’instant.</p>');
}
/* ---- Références ---- */
function refList(){
  let L=S.refs.slice();const favs=S.favs[S.me]||[];
  if(U.rExp)L=L.filter(r=>r.expertise===U.rExp);if(U.rCat)L=L.filter(r=>r.categorie===U.rCat);if(U.rTheme)L=L.filter(r=>(r.tags||[]).includes(U.rTheme));
  if(U.rAct)L=L.filter(r=>r.acteur===U.rAct);if(U.rLieu)L=L.filter(r=>r.lieu===U.rLieu);if(U.rEch)L=L.filter(r=>r.echelle===U.rEch);
  if(U.fOutil)L=L.filter(r=>(r.outils||[]).includes(U.fOutil));if(U.fFav)L=L.filter(r=>favs.includes(r.id));
  const w=norm(U.rq).split(/\s+/).filter(Boolean);
  if(w.length)L=L.filter(r=>{const h=norm([r.titre,r.client,r.lieu,r.resume,r.accompagnement,r.chiffres,(r.tags||[]).join(' '),(r.outils||[]).join(' ')].join(' '));return w.every(x=>h.includes(x))});
  return L;
}
function refCard(r){
  const fav=(S.favs[S.me]||[]).includes(r.id);const col=EXPP[r.expertise]||'var(--sky)';
  return `<article class="ref" data-act="open" data-type="ref" data-id="${r.id}" style="cursor:pointer"><div class="ph" style="background-color:${col}">${r.photo?`<img src="${esc(r.photo)}" alt="" loading="lazy">`:esc((r.titre||'?')[0])}
    ${r.expertise?`<span class="ribbon" style="--x:${EXPC[r.expertise]||'#999'}"><i></i>${esc(r.expertise)}</span>`:''}
    <button class="star ${fav?'on':''}" data-act="fav" data-id="${r.id}" aria-label="${fav?'Retirer des favoris':'Mettre en favori'}">${ic('star',20,fav?'fill="currentColor"':'')}</button></div>
    <div class="bd"><h3>${esc(r.titre)}</h3>
    <p class="small muted">${esc([r.client,r.lieu].filter(Boolean).join(' · '))}</p><p class="tiny muted">${esc(r.annee||'')}</p></div></article>`;
}
function refFilterCount(){return [U.rCat,U.rTheme,U.rAct,U.rLieu,U.rEch,U.fOutil].filter(Boolean).length}
function refGrid(){const L=refList();return `<p class="small muted">${L.length} référence${L.length>1?'s':''}</p><div class="refgrid">${L.map(refCard).join('')||'<p class="muted">Aucune référence avec ces filtres.</p>'}</div>`}
function vReferences(){
  const n=refFilterCount();
  return `${U.pres?`<div><p class="eyebrow">Ce que nous avons fait</p><h1>Nos références</h1></div>`:pagehead('Références',S.refs.length+' projets menés par Nalisse','image','var(--lilac)','#6F5286',`<button class="roundbtn" style="background:var(--accent);color:#fff" data-act="newRef" aria-label="Ajouter une référence">${ic('plus',24)}</button>`)}
  <div class="search">${ic('search',20,'style="color:var(--muted)"')}<input id="rq" type="text" placeholder="Un lieu, un sujet, un client…" value="${esc(U.rq)}" autocomplete="off" aria-label="Chercher dans les références">${micBtn('rq')}</div>
  <div class="chips scroll"><button class="chip ${!U.rExp?'on':''}" data-act="rExp" data-v="">Toutes</button>${EXPERTISES.filter(x=>S.refs.some(r=>r.expertise===x)).map(x=>`<button class="chip ${U.rExp===x?'on':''}" data-act="rExp" data-v="${esc(x)}"><span style="width:9px;height:9px;border-radius:3px;background:${EXPC[x]}"></span>${esc(x)}</button>`).join('')}</div>
  <div class="rowflex"><button class="btn small ${n?'soft':''}" data-act="refFilters">${ic('filter',16)}${n?'Filtres · '+n:'Plus de filtres'}</button><button class="btn small ${U.fFav?'soft':''}" data-act="fFav">${ic('star',16)}Favoris</button>${n||U.fFav||U.rq||U.rExp?'<button class="btn small ghost" data-act="rReset">Tout effacer</button>':''}</div>
  <div id="refgrid">${refGrid()}</div>`;
}
function vOutils(){const o=allTags(S.refs,'outils');const n=f=>S.refs.filter(f).length;
  return `<p class="eyebrow">Notre savoir-faire</p><h1>Nos expertises</h1><div class="big">${EXPERTISES.filter(x=>n(r=>r.expertise===x)).map((x,i)=>`<button class="bigbtn" style="background:${EXPP[x]};box-shadow:inset 0 -6px 0 ${EXPC[x]}" data-act="fExp" data-v="${esc(x)}"><span class="num" style="color:${EXPC[x]}">${n(r=>r.expertise===x)}</span><strong>${esc(x)}</strong><span>références</span></button>`).join('')}</div>
  <h2>Nos formats et outils</h2><p class="small muted">Dont nos outils maison : la plateforme Dites-nous tout et Puzzle ton quartier.</p><div class="list">${o.map(x=>`<button class="row" data-act="fOutil" data-v="${esc(x)}"><span class="rmain"><strong>${esc(x)}</strong><small>${n(r=>(r.outils||[]).includes(x))} référence(s)</small></span>${ic('chev',18)}</button>`).join('')}</div>`}
function vPartenaires(){const L=S.contacts.filter(c=>c.statut==='Partenaire');const mets=[...new Set(L.map(c=>c.metier).filter(Boolean))].sort();
  const F=U.pMetier?L.filter(c=>c.metier===U.pMetier):L;
  return `<p class="eyebrow">Notre réseau</p><h1>Nos partenaires</h1><p class="muted">Des personnes avec qui nous travaillons et que nous recommandons volontiers.</p>
  <div class="chips scroll"><button class="chip ${!U.pMetier?'on':''}" data-act="pMetier" data-v="">Tous</button>${mets.map(m=>`<button class="chip ${U.pMetier===m?'on':''}" data-act="pMetier" data-v="${esc(m)}">${esc(m)}</button>`).join('')}</div>
  <div class="list">${F.map(c=>`<button class="row" data-act="partner" data-id="${c.id}">${avatar(c,cname(c),'',RELC.Partenaire)}<span class="rmain"><strong>${esc(cname(c))}</strong><small>${esc([c.metier||c.fonction,structNames(c)].filter(Boolean).join(' · '))}</small></span>${ic('chev',18)}</button>`).join('')||'<p class="muted">Aucun partenaire pour le moment.</p>'}</div>`}
/* ---- Mode rendez-vous : accueil ---- */
function vRdv(){
  return `<section class="stack" style="gap:10px;padding-top:6px"><p class="eyebrow">Bureau d’études en concertation publique</p>
   <h1 style="font-size:2.3rem">Faire de la concertation un vrai levier pour vos projets.</h1>
   <p class="muted">Depuis 2016, à Ambérieu-en-Bugey, nous concevons des démarches participatives sur mesure pour les collectivités, les bailleurs et les institutions : stratégie, animation, médiation, évaluation.</p></section>
  <div class="stats"><div class="card stat" style="padding:14px"><b>100+</b><span class="small muted">projets accompagnés</span></div><div class="card stat" style="padding:14px"><b>20 000+</b><span class="small muted">citoyens impliqués</span></div><div class="card stat" style="padding:14px"><b>6</b><span class="small muted">expertises</span></div></div>
  <div class="big">
   <button class="bigbtn a" data-act="go" data-view="references"><span>${ic('image',28)}</span><strong>Découvrir nos références</strong><span>${S.refs.length} projets en images</span></button>
   <button class="bigbtn d" data-act="go" data-view="outils"><span>${ic('layers',28)}</span><strong>Nos expertises</strong><span>De la concertation à la formation</span></button>
   <button class="bigbtn e" data-act="go" data-view="partenaires"><span>${ic('rdv',28)}</span><strong>Nos partenaires</strong><span>Paysage, vidéo, architecture…</span></button>
   <button class="bigbtn b" data-act="shareCard"><span>${ic('qr',28)}</span><strong>Mes coordonnées</strong><span>QR code à scanner</span></button>
  </div>
  <section class="card"><span class="eyebrow">L’équipe</span><div class="teamrow">${USERS.map(u=>`<div>${avatar(u,u.full,'')}<strong>${esc(u.nom)}</strong><span class="tiny muted">${esc(u.role)}</span></div>`).join('')}</div></section>`;
}
/* ---- Plus ---- */
function vPlus(){
  const row=(v,t,s,i,act='go')=>`<button class="row" data-act="${act}" data-view="${v}"><span class="av" style="background:var(--accent-soft);color:var(--accent-ink)">${ic(i,22)}</span><span class="rmain"><strong>${t}</strong><small>${s}</small></span>${ic('chev',18)}</button>`;
  return `<p class="eyebrow">Connecté : ${esc(user(S.me).full)}</p><h1>Mon espace</h1>
  ${badgesCard()}
  ${iaUsageCard()}
  <div class="list">
  ${row('reunion','Ordre du jour de la prochaine réunion','Les échanges à partager','note')}
  ${row('emailing','Emailing <span class="soon">En cours</span>','Création des mails prête, envoi pas encore activé','mail')}
  ${isAdmin()?row('equipe','Équipe','Membres et accès','rdv'):''}
  ${isAdmin()?row('mouvements','Derniers mouvements','Tout ce qui a bougé, en timeline','clock'):''}
  ${row('carte','Ma carte de visite','À partager par QR code','qr')}
  ${row('legende','Comment lire les fiches','Couleurs, icônes et tags','eye')}
  ${row('','Visite guidée','Découvrir l’appli en quelques écrans','spark','tour')}
  ${row('versions','Version '+APP_VERSION,'Mettre à jour et voir les nouveautés','download')}
  ${row('donnees','Données et sauvegarde','Copier ou restaurer la base','download')}
  <button class="row" data-act="logout"><span class="av" style="background:var(--line)">${ic('user',22)}</span><span class="rmain"><strong>Se déconnecter</strong><small>${esc(Cloud.email())}</small></span></button></div>`;
}
function myStreakOf(u){let n=0;let we=endWeek();for(let k=0;k<12;k++){const ws=addDays(we,-6);if(S.echanges.some(e=>e.premier&&e.auteur===u&&e.date>=ws&&e.date<=we)){n++;we=addDays(we,-7)}else{if(k===0){we=addDays(we,-7);continue}break}}return n}
const BADGES=[
 ['🚪','Ouvreur de portes','premières conversations ouvertes',[1,5,15],u=>S.echanges.filter(e=>e.premier&&e.auteur===u).length],
 ['📝','Mémoire vive','comptes-rendus notés',[3,10,30],u=>S.echanges.filter(e=>e.auteur===u).length],
 ['🔁','Fidèle au rendez-vous','relances faites',[3,10,25],u=>S.rappels.filter(r=>r.done&&!r.annule&&(r.doneBy||r.owner)===u).length],
 ['💡','Éclaireur','profils curieux repérés',[1,3,8],u=>S.contacts.filter(c=>c.curieux&&c.attribue===u).length],
 ['🌳','Jardinier','fiches nourries à 75 %',[1,5,15],u=>S.contacts.filter(c=>c.attribue===u&&completion(c).pct>=75).length],
 ['🧵','Fil rouge','semaines d’affilée avec un premier contact',[2,4,8],u=>myStreakOf(u)],
 ['🔭','Vigie','veilles de structure mises à jour',[1,3,8],u=>new Set(S.journal.filter(j=>j.kind==='veille'&&j.u===u).map(j=>j.id)).size],
 ['🧩','Bâtisseur','projets créés ou nourris',[1,3,6],u=>S.journal.filter(j=>(j.kind==='projet'||j.kind==='note')&&j.u===u).length],
 ['📸','Reporter','photos de notes jointes',[1,5,15],u=>S.echanges.filter(e=>e.auteur===u).reduce((n,e)=>n+((e.photos||[]).length),0)],
 ['🎉','Faiseur de victoires','prospects devenus clients',[1,3,6],u=>S.journal.filter(j=>j.kind==='won'&&j.u===u).length]
];
const LVL=['Bronze','Argent','Or'];
function badgesOf(u){return BADGES.map(([e,t,d,th,f])=>{const n=f(u);const lv=th.filter(x=>n>=x).length;return {e,t,d,th,n,lv,next:th[lv]}})}
function badgesCard(){const b=badgesOf(S.me);const got=b.filter(x=>x.lv).length;
  return `<section class="card"><div class="sechead"><span class="eyebrow">Mes badges</span><span class="grow"></span><span class="small muted">${got} sur ${b.length}</span></div>
  <div class="badges">${b.map(x=>`<div class="badge ${x.lv?'got':'no'}"><span class="bi">${x.e}</span><strong>${x.t}</strong><span class="pips">${[0,1,2].map(i=>`<i class="${i<x.lv?'on':''}"></i>`).join('')}</span><span class="tiny muted">${x.lv?`<span class="lvl" style="color:var(--coral)">${LVL[x.lv-1]}</span> · `:''}${x.n} ${x.d}${x.next?` · prochain niveau à ${x.next}`:' · niveau max'}</span></div>`).join('')}</div>
  <label class="chk"><input type="checkbox" data-act="shareB"${S.shareBadges[S.me]!==false?' checked':''}> Montrer mes badges sur le mur de l’équipe</label>
  <button class="btn small" style="align-self:flex-start" data-act="go" data-view="mur">${ic('rdv',16)}Voir le mur de l’équipe</button></section>`}
function vMur(){
  return `<button class="btn ghost" style="align-self:flex-start" data-act="go" data-view="plus">${ic('back',18)}Mon espace</button>${pagehead('Le mur de l’équipe','Les badges que chacun a choisi de montrer. Pas de classement, juste de quoi se féliciter.','gift','var(--lemon)','var(--coral)')}
  <section class="card wall">${USERS.map(u=>{const b=badgesOf(u.id).filter(x=>x.lv);const shown=S.shareBadges[u.id]!==false;
    return `<div class="who">${avatar(u,u.nom)}<div class="grow"><strong>${esc(u.nom)}</strong><div class="ems">${!shown?'<span class="small muted">Badges non partagés</span>':b.length?b.map(x=>`<span title="${esc(x.t)} · ${LVL[x.lv-1]}">${x.e}<sup>${'★'.repeat(x.lv)}</sup></span>`).join(''):'<span class="small muted">Pas encore de badge</span>'}</div></div></div>`}).join('')}</section>
  <p class="small muted">Les étoiles indiquent le niveau : bronze, argent, or.</p>`}
function exHtml(e,withName){
  const c=byId(S.contacts,e.contactId);const head=`${withName?`<strong>${esc(cname(c))}</strong> · `:''}${esc(e.canal)} · ${fmt(e.date)} · ${esc(uname(e.auteur))}`;
  if(!canSee(e))return `<div class="ti past"><span class="dot">${ic('eye',14)}</span><p class="tt">${head}</p><p class="small muted">Compte-rendu réservé à ${esc(uname(e.auteur))} jusqu’à la réunion.</p></div>`;
  return `<div class="ti past"><span class="dot">${ic(MODEI[e.canal]||'note',14)}</span><p class="tt">${head}${e.resultat&&e.resultat!=='A répondu'?' · '+esc(e.resultat):''}${e.premier?' · premier contact':''}</p><p class="tx">${esc(e.texte)}</p>${photosHtml(e.photos)}</div>`;
}
const photosHtml=a=>(a&&a.length)?`<div class="thumbs" style="margin-top:6px">${a.map((p,i)=>`<img src="${p}" alt="Photo de notes ${i+1}" data-act="zoom">`).join('')}</div>`:'';
function vReunion(){
  const L=S.echanges.filter(e=>e.reunion&&!e.archive).sort((a,b)=>b.date.localeCompare(a.date));
  return `<button class="btn ghost" style="align-self:flex-start" data-act="go" data-view="plus">${ic('back',18)}Mon espace</button><p class="eyebrow">Réunion d’équipe</p><h1>Ordre du jour</h1><p class="muted">Les échanges notés depuis la dernière réunion. Chacun voit les siens, les admins voient tout.</p>
  <section class="card"><div class="tl">${L.map(e=>`<div data-act="open" data-type="contact" data-id="${e.contactId}" style="cursor:pointer">${exHtml(e,true)}</div>`).join('')||'<p class="muted">Rien à l’ordre du jour pour l’instant.</p>'}</div></section>
  ${isAdmin()&&L.length?'<button class="btn" data-act="clearReunion">La réunion a eu lieu, vider l’ordre du jour</button>':''}`;
}
/* ---- Timeline admin ---- */
const KIND={add:['a ajouté','plus','var(--mint)','#2E7D5B'],edit:['a modifié','edit','var(--sky)','#2F5F9E'],echange:['a noté un échange avec','note','var(--peach)','#9A4A2E'],won:['a gagné un client :','gift','var(--lemon)','#8A6400'],
  projet:['a créé le projet','folder','var(--lilac)','#5A3E9A'],note:['a ajouté une note au projet','note','var(--lilac)','#5A3E9A'],veille:['a mis à jour la veille de','globe','var(--accent-soft)','var(--accent-ink)'],campagne:['a envoyé la campagne','mail','var(--rose)','#9A2E5A'],photo:['a ajouté une photo de notes pour','camera','var(--peach)','#9A4A2E'],del:['a supprimé une fiche','trash','var(--line)','#666']};
function targetName(j){if(j.type==='contact')return cname(byId(S.contacts,j.id));if(j.type==='structure')return (byId(S.structures,j.id)||{}).nom||'une structure';if(j.type==='projet')return (byId(S.projets,j.id)||{}).nom||'un projet';if(j.type==='ref')return (byId(S.refs,j.id)||{}).titre||'une référence';if(j.type==='campagne')return (byId(S.campagnes,j.id)||{}).nom||'';return ''}
function vMouvements(){
  if(!isAdmin())return '<p class="muted">Réservé aux administrateurs.</p>';
  const ws=startWeek();const wk=S.journal.filter(j=>j.d.slice(0,10)>=ws);
  const cnt=k=>wk.filter(j=>j.kind===k).length;
  let L=S.journal.slice(0,150);if(U.tlUser)L=L.filter(j=>j.u===U.tlUser);
  const groups=[];L.forEach(j=>{const d=j.d.slice(0,10);let g=groups[groups.length-1];if(!g||g.d!==d){g={d,items:[]};groups.push(g)}g.items.push(j)});
  const dl=d=>{const n=daysBetween(d,today());return n===0?'Aujourd’hui':n===1?'Hier':fmtLong(d)};
  return `<button class="btn ghost" style="align-self:flex-start" data-act="go" data-view="plus">${ic('back',18)}Mon espace</button><p class="eyebrow">Vue admin</p><h1>Derniers mouvements</h1>
  <div class="stats"><div class="card stat" style="padding:14px"><b>${cnt('add')}</b><span class="small muted">nouveaux contacts cette semaine</span></div><div class="card stat" style="padding:14px"><b>${cnt('echange')}</b><span class="small muted">échanges notés</span></div><div class="card stat" style="padding:14px"><b>${cnt('won')}</b><span class="small muted">client${cnt('won')>1?'s':''} gagné${cnt('won')>1?'s':''}</span></div></div>
  <div class="chips scroll"><button class="chip ${!U.tlUser?'on':''}" data-act="tlUser" data-v="">Toute l’équipe</button>${USERS.map(u=>`<button class="chip ${U.tlUser===u.id?'on':''}" data-act="tlUser" data-v="${u.id}">${esc(u.nom)}</button>`).join('')}</div>
  <section class="card">${groups.map(g=>`<p class="dayhead">${esc(dl(g.d))}</p>${g.items.map(j=>{const k=KIND[j.kind]||KIND.edit;return `<button class="mv" data-act="open" data-type="${j.type}" data-id="${j.id}"><span class="mi" style="background:${k[2]};color:${k[3]}">${ic(k[1],18)}</span><span class="grow"><strong>${esc(uname(j.u))}</strong> ${k[0]} <strong>${esc(targetName(j))}</strong><br><span class="tiny muted">${new Date(j.d).toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'})}</span></span>${uav(j.u)}</button>`}).join('')}`).join('')||'<p class="muted">Aucun mouvement.</p>'}</section>`;
}
/* ---- Carte de visite ---- */
function vcard(k){return ['BEGIN:VCARD','VERSION:3.0',`N:${k.nom||''};${k.prenom||''}`,`FN:${[k.prenom,k.nom].filter(Boolean).join(' ')}`,'ORG:Nalisse',k.fonction&&`TITLE:${k.fonction}`,k.tel&&`TEL;TYPE=CELL:${k.tel}`,k.email&&`EMAIL:${k.email}`,k.site&&`URL:${k.site}`,'END:VCARD'].filter(Boolean).join('\n')}
function qrSvg(text){try{if(typeof qrcode==='undefined')return '';qrcode.stringToBytes=qrcode.stringToBytesFuncs['UTF-8'];const q=qrcode(0,'M');q.addData(text);q.make();return q.createSvgTag(5,8).replace(/width="\d+px" height="\d+px"/,'')}catch(e){return ''}}
function myCard(){const u=user(S.me);return S.cartes[S.me]||null}
function cardBlock(){
  const k=myCard();
  if(!k)return `<section class="card"><p>Renseigne tes coordonnées une fois, puis fais scanner ton QR code pour les transmettre.</p><button class="btn primary" data-act="editCarte">Créer ma carte</button></section>`;
  const svg=qrSvg(vcard(k));
  return `<section class="card" style="align-items:center;text-align:center"><p class="eyebrow">Nalisse</p><h2>${esc([k.prenom,k.nom].filter(Boolean).join(' '))}</h2><p class="muted">${esc(k.fonction||'')}</p>
  ${svg?`<div class="qr">${svg}</div><p class="small muted">À scanner avec l’appareil photo pour enregistrer le contact.</p>`:'<p class="muted">Le QR code n’a pas pu être généré ici.</p>'}
  <p class="small">${esc([k.tel,k.email].filter(Boolean).join(' · '))}</p>
  <p class="tiny muted">Partage par NFC : impossible depuis cette page. Une carte ou un autocollant NFC programmé avec ta fiche fera le même effet d’un simple contact.</p></section>`;
}
function vCarte(){return `<button class="btn ghost" style="align-self:flex-start" data-act="go" data-view="plus">${ic('back',18)}Mon espace</button><h1>Ma carte de visite</h1>${cardBlock()}${myCard()?'<button class="btn" data-act="editCarte">Modifier ma carte</button>':''}`}
function vVersions(){
  return `<button class="btn ghost" style="align-self:flex-start" data-act="go" data-view="plus">${ic('back',18)}Mon espace</button>${pagehead('Version '+APP_VERSION,'Tu utilises la dernière version publiée.','download','var(--accent-soft)','var(--accent)')}
  <button class="btn primary" data-act="forceUpdate">${ic('download',18)}Forcer la mise à jour</button>
  <section class="card"><h2>Historique des nouveautés</h2>${PATCHES.map(p=>`<div class="stack" style="gap:4px"><p class="lvl" style="color:var(--coral)">Version ${p.v}</p><strong>${esc(p.titre)}</strong><ul class="patch small" style="margin:0;padding-left:18px">${p.points.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>`).join('<hr style="border:0;border-top:1px solid var(--line);width:100%">')}</section>`}
function patchPopup(){const p=PATCHES[0];sheet(`<div class="tourart">✨</div><p class="eyebrow">Nouvelle version ${p.v}</p><h2>${esc(p.titre)}</h2><ul class="patch" style="margin:0;padding-left:20px">${p.points.map(x=>`<li>${esc(x)}</li>`).join('')}</ul><div class="rowflex"><button class="btn primary" data-act="close">C’est parti</button><button class="btn ghost" data-act="go" data-view="versions">Voir l’historique</button></div>`)}
const TOUR=[
 ['👋','Bienvenue dans le CRM Nalisse','Un outil pour suivre nos contacts sans pression. Voici l’essentiel en sept écrans.'],
 ['🏠','L’accueil','Tes relances de la semaine, et seulement celles-là. Le bouton 🎲 te propose un prospect jamais contacté : un par semaine, c’est le rituel de l’équipe.'],
 ['🎙️','La dictée','Le bouton micro rouge transforme ta voix en texte, partout dans l’appli. Parle normalement, puis touche « Terminer » en bas de l’écran pour arrêter.'],
 ['📇','Le carnet','Contacts et structures. La couleur autour d’une photo indique la relation : bleu prospect, vert client, violet partenaire.'],
 ['🧭','Le parcours','Sur chaque fiche, le parcours avance tout seul quand tu notes un échange. Choisis un rythme tranquille, régulier ou soutenu et l’appli prépare les relances.'],
 ['🖥️','Le mode rendez-vous','Le bouton écran en haut cache tout le CRM : présentation de Nalisse, références, partenaires et ton QR code, à montrer en face à face.'],
 ['🌸','Le jardin et les badges','Chaque premier contact fait pousser une fleur dans le jardin de l’équipe. Tes badges sont dans Plus, et tu choisis de les montrer ou non.']
];
function tourSheet(){const i=U.tour,t=TOUR[i];sheet(`<div class="tourart">${t[0]}</div><p class="eyebrow">${i+1} sur ${TOUR.length}</p><h2>${esc(t[1])}</h2><p>${esc(t[2])}</p><div class="dots">${TOUR.map((x,k)=>`<i class="${k===i?'on':''}"></i>`).join('')}</div>
  <div class="rowflex">${i>0?`<button class="btn" data-act="tourPrev">Précédent</button>`:''}<span class="grow"></span>${i<TOUR.length-1?`<button class="btn ghost" data-act="tourEnd">Passer</button><button class="btn primary" data-act="tourNext">Suivant</button>`:`<button class="btn primary" data-act="tourEnd">C’est parti</button>`}</div>`)}
function vLegende(){
  const r=(ex,t,d)=>`<div class="legend-row"><span class="ex">${ex}</span><span class="grow"><strong>${t}</strong><br><span class="small muted">${d}</span></span></div>`;
  return `<button class="btn ghost" style="align-self:flex-start" data-act="go" data-view="plus">${ic('back',18)}Mon espace</button><p class="eyebrow">Mode d’emploi</p><h1>Comment lire les fiches</h1>
  <section class="card"><h2>La relation : une couleur</h2>${['Prospect','Client','Partenaire'].map(s=>r(`<span class="av" style="--ring:${RELC[s]};background:${RELBG[s]}">AB</span>`,s,'Anneau autour de la photo, mot coloré, et fond de la fiche')).join('')}</section>
  <section class="card"><h2>La qualification : des icônes</h2>${r(thermo('Froid'),'Chaleur','Trois barres : froid, tiède, chaud')}${r(prio('Haute'),'Priorité','Affichée seulement si haute ou basse')}${r(bulb(),'Curieux','À contacter en premier pour un test ou un événement')}</section>
  <section class="card"><h2>Le suivi : une phrase</h2>${r(`<span class="state fresh">${ic('spark',15)}Jamais contacté</span>`,'Où en est-on','Relance due, dernier échange, jamais contacté')}</section>
  <section class="card"><h2>Les thèmes : des mots-dièse</h2>${r(hashes(['élu','eau']),'Tags libres','Pour segmenter, sans cadre ni couleur')}</section>
  <section class="card"><h2>Ce sur quoi on agit</h2>${r('<span class="chip">Filtre</span>','Pastilles','Uniquement pour filtrer une liste')}${r('<span class="btn small soft">Action</span>','Boutons','Pour faire quelque chose')}${r('<span class="check" style="display:inline-grid"></span>','Cercle pointillé','Une tâche à cocher')}</section>`;
}
function vDonnees(){
  return `<button class="btn ghost" style="align-self:flex-start" data-act="go" data-view="plus">${ic('back',18)}Mon espace</button><h1>Données et sauvegarde</h1>
  <section class="card"><p>Les fiches sont enregistrées dans la base partagée de l’équipe, hébergée à Paris, et restent consultables hors connexion sur cet appareil.</p>
  <p class="small muted">${S.contacts.length} contacts · ${S.structures.length} structures · ${S.projets.length} projets · ${S.refs.length} références · ${S.echanges.length} échanges</p>
  <div class="rowflex"><button class="btn soft" data-act="downloadBackup">${ic('download',16)}Télécharger une sauvegarde</button></div></section>
  ${isAdmin()?`<section class="card"><h2>Fiches d’exemple</h2><p class="small muted">Pour tester à plusieurs sans vraies données. Elles se suppriment d’un coup, sans toucher aux vraies fiches.</p>
  <div class="rowflex">${hasDemo()?'<button class="btn danger" data-act="wipe">Effacer les exemples</button>':'<button class="btn" data-act="loadDemo">Charger les exemples</button>'}</div></section>`:''}`;
}
/* ---- Fiche contact ---- */
function dContact(c){
  const comp=completion(c);const r=nextRappel(c.id);const ex=exOf(c.id);
  const structs=(c.structures||[]).map(id=>byId(S.structures,id)).filter(Boolean);
  const projs=S.projets.filter(p=>(p.contacts||[]).includes(c.id));
  const mails=S.mails.filter(m=>m.contactId===c.id);
  const {t,depts}=tagsOf(c);const refs=refsFor(t,depts);
  const et=c.etape||0;
  const items=[...ex.map(e=>({d:e.date,h:exHtml(e)})),...S.rappels.filter(x=>x.contactId===c.id&&!x.done).map(x=>({d:x.date,fut:1,h:`<div class="ti future"><span class="dot">${ic(MODEI[x.mode]||'bell',14)}</span><p class="tt" style="${x.date<=today()?'color:#B4462F':''}">${esc(x.mode)} · ${esc(rel(x.date))} · ${esc(uname(x.owner))}</p>${x.note?`<p class="tx">${esc(x.note)}</p>`:''}<div class="rowflex" style="margin-top:6px"><button class="btn small soft" data-act="rdone" data-id="${x.id}">${ic('check',16)}C’est fait</button><button class="btn small ghost" data-act="rlater" data-id="${x.id}">Reporter d’une semaine</button></div></div>`}))]
    .sort((a,b)=>a.d.localeCompare(b.d));
  const ti=items.findIndex(i=>i.d>=today());const tl=items.map((i,k)=>(k===ti?'<div class="today">aujourd’hui</div>':'')+i.h).join('')+(ti===-1&&items.length?'<div class="today">aujourd’hui</div>':'');
  const tile=(k,label,col,wide)=>c[k]?`<button class="tile ${wide?'wide':''}" style="--c:${col}" data-act="qfield" data-id="${c.id}" data-k="${k}" data-l="${esc(label)}"><span class="tl2">${label}</span><span class="tv">${esc(c[k])}</span></button>`:`<button class="tile empty ${wide?'wide':''}" data-act="qfield" data-id="${c.id}" data-k="${k}" data-l="${esc(label)}">＋ ${label}</button>`;
  return `<section class="hero" style="--hero:${RELBG[c.statut]}"><div class="rowflex"><span class="rel" style="--c:${RELC[c.statut]}">${esc(c.statut)}</span><span class="grow"></span>${ring(comp.pct)}</div>
    <div class="who">${avatar(c,cname(c),'xl',RELC[c.statut])}<div class="grow"><h1>${esc(cname(c))}</h1><p>${esc(c.fonction||'')}</p></div></div>
    ${structs.length?`<div class="rowflex">${structs.map(s=>`<button class="linkchip" data-act="open" data-type="structure" data-id="${s.id}">${ic('building',16)}${esc(s.nom)}</button>`).join('')}</div>`:''}
    <div class="qualrow">${c.statut==='Prospect'?thermo(c.chaleur):''}${prio(c.priorite)}${c.curieux?`<span class="qual">${bulb()}Curieux</span>`:''}${c.attribue?`<span class="qual">${uav(c.attribue)} Suivi par ${esc(uname(c.attribue))}</span>`:''}</div>
    ${comp.pct<100?`<p class="small" style="color:#4E4658">Fiche nourrie à ${comp.pct} %. Il manque : ${esc(comp.miss.slice(0,3).map(m=>m[1].toLowerCase()).join(', '))}${comp.miss.length>3?'…':''}</p>`:'<p class="small">Fiche complète, bravo.</p>'}</section>
  <div class="qa">
    <button data-act="tel" data-v="${esc(c.tel1||'')}"><span class="i">${ic('phone',20)}</span>Appeler</button>
    <button data-act="mailto" data-v="${esc(c.email||'')}"><span class="i">${ic('mail',20)}</span>E-mail</button>
    <button data-act="newEx" data-id="${c.id}"><span class="i" style="background:var(--coral-soft);color:#A9452C">${ic('note',20)}</span>Échange</button>
    <button data-act="newRappel" data-id="${c.id}"><span class="i">${ic('bell',20)}</span>Relance</button>
    <button data-act="editContact" data-id="${c.id}"><span class="i">${ic('edit',20)}</span>Modifier</button>
  </div>
  <section class="card"><div class="sechead"><h2>Parcours</h2><button class="help" data-act="parcoursHelp" aria-label="Comment marche le parcours">?</button></div>
    ${c.pasMaintenant?`<p class="small" style="color:#9B2C2C">En pause : ${esc(c.pasMaintenant)}</p>`:''}
    <div class="steps">${ETAPES.map((s,i)=>`<button class="step ${i<et?'done':''} ${i===et?'cur':''}" data-act="etape" data-id="${c.id}" data-v="${i}"><i></i>${s}</button>`).join('')}</div>
    ${et<5?`<div class="nextstep"><span class="small">${esc(ETAPE_TIPS[et][0])}</span><strong>Prochaine étape : ${esc(ETAPE_TIPS[et][1])}</strong>
      <div class="rowflex">${et===0?`<button class="btn small primary" data-act="newEx" data-id="${c.id}">${ic('note',16)}Noter le premier contact</button>`:et===2?`<button class="btn small primary" data-act="etape" data-id="${c.id}" data-v="3">${ic('send',16)}J’ai envoyé une ressource</button>`:et===3?`<button class="btn small primary" data-act="etape" data-id="${c.id}" data-v="4">${ic('send',16)}J’ai fait une proposition</button>`:`<button class="btn small primary" data-act="newEx" data-id="${c.id}">${ic('note',16)}Noter un échange</button>`}</div></div>`:''}
    <div><p class="small muted" style="margin-bottom:6px">Rythme des relances avec ${esc(c.prenom||'ce contact')}</p><div class="seg">${Object.keys(RYTHMES).map(r=>`<button class="${(c.rythme||'Régulier')===r?'on':''}" data-act="setRythme" data-id="${c.id}" data-v="${r}">${r}</button>`).join('')}</div><p class="tiny muted" style="margin-top:6px">${esc(RYTHMES[c.rythme||'Régulier'].d)} ${RYTHMES[c.rythme||'Régulier'].oui.map(x=>'J+'+x[0]).join(', ')}.</p></div>
    <div class="rowflex">${c.statut!=='Client'?`<button class="btn fun" data-act="won" data-id="${c.id}">🎉 C’est devenu un client</button>`:''}<button class="btn small ghost" data-act="pasMaintenant" data-id="${c.id}">${c.pasMaintenant?'Reprendre le parcours':'Mettre en pause'}</button></div></section>
  <section class="card"><div class="sechead"><h2>Suivi des échanges</h2><button class="btn small soft" data-act="newEx" data-id="${c.id}">${ic('plus',16)}Échange</button></div>
    ${c.sansRelance?`<p class="small" style="color:#9A4A2E">Pas de relance prévue : ${esc(c.sansRelance)}</p>`:''}
    ${items.length?`<div class="tl">${tl}</div>`:`<p class="muted">Aucun échange pour l’instant. ${c.statut==='Prospect'?'C’est peut-être le moment d’ouvrir la conversation.':''}</p>`}</section>
  ${CAP.sample?`<section class="ia"><h3>${ic('spark',20)}Préparer le prochain échange</h3>${c.prep?`<p class="pre small">${esc(c.prep)}</p><p class="tiny muted">Préparé par l’IA à partir de la fiche, à vérifier.</p>`:'<p class="small">Points de douleur probables, 3 arguments pour lancer la discussion, questions à poser, à partir de la fiche, de sa structure et des références.</p>'}<button class="btn small" data-act="prepContact" data-id="${c.id}">${c.prep?'Refaire':'Préparer'}</button></section>`:''}
  <section class="card"><h2>Repères</h2><div class="tiles">
    ${tile('entree','Point d’entrée','var(--mint)')}${tile('connu','Comment on l’a connu','var(--sky)')}
    ${tile('passees','Concertations passées','var(--lilac)')}${tile('avenir','Projets à venir','var(--peach)')}
    ${tile('questions','Questions à lui poser','var(--lemon)',true)}${tile('suite','Suite à donner','var(--rose)',true)}
    ${tile('notes','Notes','#F3EDE6',true)}</div></section>
  <section class="card"><h2>Coordonnées</h2><dl class="coords">
    ${[['phone',[c.tel1,c.tel2].filter(Boolean).join(' · ')],['mail',c.email],['pin',c.adresse],['clock',c.methode&&('Préfère : '+c.methode)]].filter(x=>x[1]).map(([i,v])=>`<div><dt>${ic(i,18)}</dt><dd>${esc(v)}</dd></div>`).join('')||'<p class="muted">À compléter.</p>'}</dl>
    ${(c.tags||[]).length?`<p>${hashes(c.tags)}</p>`:''}</section>
  ${projs.length?`<section class="card"><h2>Projets</h2><div class="list">${projs.map(rowProjet).join('')}</div></section>`:''}
  ${mails.length?`<section class="card"><h2>Emails reçus</h2>${mails.map(m=>{const k=byId(S.campagnes,m.campId)||{};const col={Cliqué:'#2E9D6B',Ouvert:'#3F7FD0',Envoyé:'#8C8496'}[m.status];return `<div class="rowflex"><span class="chan" style="background:var(--rose);color:#9A2E5A">${ic('mail',18)}</span><span class="grow"><strong>${esc(k.nom||'')}</strong><br><span class="small muted">${esc(fmt(k.date))}</span></span><span class="qual" style="color:${col}">${ic(m.status==='Envoyé'?'send':m.status==='Ouvert'?'eye':'check',16)}${esc(m.status)}</span></div>`}).join('')}${hasDemo()?'<p class="tiny muted">Exemples : le suivi réel viendra de Brevo.</p>':''}</section>`:''}
  ${refs.length?`<section class="card"><h2>Références qui peuvent lui parler</h2><div class="carousel">${refs.map(refCard).join('')}</div></section>`:''}`;
}
/* ---- Fiche structure ---- */
function dStructure(s){
  const cs=S.contacts.filter(c=>(c.structures||[]).includes(s.id));const sim=similar(s);const needs=probableNeeds(s);
  const t=[...(s.tags||[]),s.type].map(norm);const refs=refsFor(t,s.dept?[String(s.dept)]:[]);
  const projs=S.projets.filter(p=>(p.structures||[]).includes(s.id));
  const v=s.veille||{};const q=encodeURIComponent;
  return `<section class="hero" style="--hero:var(--lilac)"><span class="eyebrow" style="color:#5A3E9A">${esc(s.type)}</span><div class="who"><span class="av xl" style="background:#fff;color:#5A3E9A">${ic(typeIcon(s.type),38)}</span><div class="grow"><h1>${esc(s.nom)}</h1>${s.dept?`<p>Département ${esc(s.dept)}</p>`:''}</div></div>
   <div class="stats">${s.habitants?`<div class="stat"><b>${Number(s.habitants).toLocaleString('fr-FR')}</b><span class="small">habitants</span></div>`:''}${s.profil?`<div class="stat"><b style="font-size:1.4rem">${esc(s.profil)}</b><span class="small">profil</span></div>`:''}<div class="stat"><b>${cs.length}</b><span class="small">contact${cs.length>1?'s':''}</span></div></div>
   ${(s.tags||[]).length?`<p>${hashes(s.tags)}</p>`:''}</section>
  <div class="qa" style="grid-template-columns:repeat(4,1fr)">
   <button data-act="newContact" data-struct="${s.id}"><span class="i">${ic('user',20)}</span>Contact</button>
   <button data-act="newProjet" data-struct="${s.id}"><span class="i">${ic('folder',20)}</span>Projet</button>
   <button data-act="editVeille" data-id="${s.id}"><span class="i">${ic('globe',20)}</span>Veille</button>
   <button data-act="editStruct" data-id="${s.id}"><span class="i">${ic('edit',20)}</span>Modifier</button></div>
  <section class="card" style="background:linear-gradient(160deg,#FFFDFA,#EEF7F4)"><div class="sechead"><h2>Veille et opportunités</h2>${v.date?`<span class="tiny muted">mise à jour ${esc(rel(v.date))}</span>`:''}</div>
   <div class="tiles">
    <div class="tile wide" style="--c:var(--mint)"><span class="tl2">Ce qu’elle a déjà fait</span><span class="tv">${esc(s.realise||'Pas encore renseigné.')}</span></div>
    <div class="tile wide" style="--c:var(--sky)"><span class="tl2">Ce qu’elle annonce</span><span class="tv">${esc(v.annonce||'Programme de mandat, délibérations, site : rien de noté pour l’instant.')}</span></div>
    <div class="tile wide" style="--c:var(--peach)"><span class="tl2">Besoins repérés</span><span class="tv">${esc(s.besoins||'—')}</span></div>
    ${needs.length?`<div class="tile wide" style="--c:var(--lemon)"><span class="tl2">Besoins probables, vus chez des structures proches</span><span class="tv">${needs.map(n=>'• '+esc(n)).join('\n')}</span></div>`:''}
    ${v.angles?`<div class="tile wide" style="--c:var(--lilac)"><span class="tl2">Angles d’approche</span><span class="tv">${esc(v.angles)}</span></div>`:''}
   </div>
   <div class="rowflex"><a class="btn small" href="https://www.google.com/search?q=${q('"'+s.nom+'" concertation OR participation citoyenne')}" target="_blank" rel="noopener">${ic('search',16)}Ses concertations</a>
    ${s.type==='Commune'?`<a class="btn small" href="https://www.google.com/search?q=${q('"'+s.nom.replace(/^Commune de |^Ville de /,'')+'" programme municipal 2026 démocratie participative')}" target="_blank" rel="noopener">${ic('search',16)}Son programme de mandat</a>`:''}
    ${CAP.sample?`<button class="btn small soft" data-act="anglesIA" data-id="${s.id}">${ic('spark',16)}Proposer des angles (IA)</button><button class="btn small primary" data-act="veilleWeb" data-id="${s.id}">${ic('globe',16)}Lancer une veille web</button>`:''}</div>
   ${v.sources&&v.sources.length?`<details><summary class="small" style="cursor:pointer;font-weight:600">${v.sources.length} source${v.sources.length>1?'s':''} consultée${v.sources.length>1?'s':''}</summary><ul class="small" style="margin:6px 0 0;padding-left:18px">${v.sources.map(x=>`<li><a href="${esc(/^https:\/\//.test(x.url)?x.url:'#')}" target="_blank" rel="noopener">${esc(x.title||x.url)}</a></li>`).join('')}</ul></details>`:''}
   <p class="tiny muted">La veille web cherche sur internet ce que la structure a fait et annonce en matière de concertation, avec les sources. Environ 0,15 $ par veille : vérifie toujours les informations avant de les utiliser.</p></section>
  <section class="card"><h2>Contacts</h2><div class="list">${cs.map(rowContact).join('')||'<p class="muted">Aucun contact rattaché.</p>'}</div></section>
  ${projs.length?`<section class="card"><h2>Projets</h2><div class="list">${projs.map(rowProjet).join('')}</div></section>`:''}
  <section class="card"><h2>Structures au profil proche</h2>${sim.length?`<div class="list">${sim.map(x=>rowStruct(x.o,x.why.join(', '))).join('')}</div>`:'<p class="small muted">Aucune pour l’instant. Le rapprochement se fait sur le type, la taille, le profil, le département et les thèmes.</p>'}</section>
  ${refs.length?`<section class="card"><h2>Références à montrer</h2><div class="carousel">${refs.map(refCard).join('')}</div></section>`:''}
  ${(s.adresse||s.email||s.tel||s.notes)?`<section class="card"><h2>Coordonnées</h2><dl class="coords">${[['pin',s.adresse],['mail',s.email],['phone',s.tel],['note',s.notes]].filter(x=>x[1]).map(([i,v])=>`<div><dt>${ic(i,18)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl></section>`:''}`;
}
/* ---- Fiche projet ---- */
function dProjet(p){
  const i=PSTAT.indexOf(p.statut);
  return `<section class="hero" style="--hero:var(--peach)"><span class="eyebrow" style="color:#9A4A2E">Projet</span><h1>${esc(p.nom)}</h1>${p.description?`<p>${esc(p.description)}</p>`:''}
   <div class="steps">${PSTAT.map((s,k)=>`<button class="step ${k<i?'done':''} ${k===i?'cur':''}" data-act="pstat" data-id="${p.id}" data-v="${k}"><i></i>${s}</button>`).join('')}</div>
   ${p.echeance?`<p class="small">${ic('clock',16)} Échéance ${esc(fmt(p.echeance))}</p>`:''}${(p.tags||[]).length?`<p>${hashes(p.tags)}</p>`:''}</section>
  <div class="qa" style="grid-template-columns:repeat(3,1fr)"><button data-act="pnote" data-id="${p.id}"><span class="i">${ic('note',20)}</span>Note</button><button data-act="pphoto" data-id="${p.id}"><span class="i">${ic('camera',20)}</span>Photo</button><button data-act="editProjet" data-id="${p.id}"><span class="i">${ic('edit',20)}</span>Modifier</button></div>
  <section class="card"><h2>Structures</h2><div class="list">${(p.structures||[]).map(id=>byId(S.structures,id)).filter(Boolean).map(s=>rowStruct(s)).join('')||'<p class="muted">Aucune.</p>'}</div></section>
  <section class="card"><h2>Contacts</h2><div class="list">${(p.contacts||[]).map(id=>byId(S.contacts,id)).filter(Boolean).map(rowContact).join('')||'<p class="muted">Aucun.</p>'}</div></section>
  <section class="card"><h2>Notes</h2>${(p.notes||[]).length?`<div class="tl">${p.notes.slice().sort((a,b)=>b.date.localeCompare(a.date)).map(n=>`<div class="ti past"><span class="dot">${ic(n.photo?'camera':'note',14)}</span><p class="tt">${fmt(n.date)} · ${esc(uname(n.auteur))}</p>${n.texte?`<p class="tx">${esc(n.texte)}</p>`:''}${n.photo?photosHtml([n.photo]):''}</div>`).join('')}</div>`:'<p class="muted">Aucune note.</p>'}</section>`;
}
function dRef(r){
  const ch=(r.chiffres||'').split(' · ').filter(Boolean);
  return `<section class="card" style="padding:0;overflow:hidden">${r.photo?`<img src="${esc(r.photo)}" alt="" style="width:100%;max-height:260px;object-fit:cover;display:block">`:''}<div class="stack" style="padding:18px">
  ${r.expertise?`<span class="rel" style="--c:${EXPC[r.expertise]}">${esc(r.expertise)}</span>`:''}<h1>${esc(r.titre)}</h1><p class="muted">${esc([r.client,r.lieu,r.annee].filter(Boolean).join(' · '))}</p>
  <div class="rowflex">${r.acteur?`<span class="qual">${ic('building',16)}${esc(r.acteur)}</span>`:''}${r.echelle?`<span class="qual">${ic('rdv',16)}${esc(r.echelle)}</span>`:''}${r.categorie?`<span class="qual">${ic('layers',16)}${esc(r.categorie)}</span>`:''}</div>
  ${ch.length?`<div class="figs">${ch.map(x=>`<span class="fig">${esc(x)}</span>`).join('')}</div>`:''}
  ${r.resume?`<h2>Contexte</h2><p class="pre">${esc(r.resume)}</p>`:''}
  ${r.accompagnement?`<h2>Notre accompagnement</h2><p class="pre">${esc(r.accompagnement)}</p>`:''}
  ${r.temoignage?`<blockquote style="margin:0;font-family:var(--display);font-size:1.15rem">« ${esc(r.temoignage)} »</blockquote>`:''}
  ${(r.outils||[]).length?`<p><strong>Formats :</strong> ${esc(r.outils.join(', '))}</p>`:''}${(r.tags||[]).length?`<p>${hashes(r.tags)}</p>`:''}
  ${U.pres?'':`<button class="btn" style="align-self:flex-start" data-act="editRef" data-id="${r.id}">${ic('edit',16)}Modifier</button>`}</div></section>`;
}
/* ---- Emailing ---- */
const SEGDEF=()=>({inc:{rel:[],type:[],dept:[],tag:[],chal:[]},exc:{rel:[],type:[],dept:[],tag:[],chal:[]},cur:false,off:[]});
const FAM=[['rel','Relation'],['type','Type de structure'],['dept','Département'],['tag','Tags et thèmes'],['chal','Chaleur']];
function cvals(c){const st=(c.structures||[]).map(id=>byId(S.structures,id)).filter(Boolean);
  return {rel:[c.statut],type:st.map(s=>s.type),dept:st.map(s=>s.dept).filter(Boolean),tag:[...(c.tags||[]),...st.flatMap(s=>s.tags||[])],chal:[c.chaleur]}}
function famOptions(k){if(k==='rel')return ['Prospect','Client','Partenaire','Autre'].filter(x=>S.contacts.some(c=>c.statut===x));if(k==='chal')return ['Froid','Tiède','Chaud'];
  return [...new Set(S.contacts.flatMap(c=>cvals(c)[k]))].sort((a,b)=>a.localeCompare(b,'fr'))}
function segMatch(c,sg){const v=cvals(c);
  for(const [k] of FAM){const inc=sg.inc[k]||[];if(inc.length&&!inc.some(x=>v[k].includes(x)))return false;const exc=sg.exc[k]||[];if(exc.some(x=>v[k].includes(x)))return false}
  return !sg.cur||c.curieux}
function segList(sg,all){return S.contacts.filter(c=>c.email&&segMatch(c,sg)&&(all||!(sg.off||[]).includes(c.id)))}
const DEPTN={'01':'Ain','38':'Isère','42':'Loire','69':'Rhône','71':'Saône-et-Loire','73':'Savoie','74':'Haute-Savoie'};
const lab=(k,x)=>k==='dept'?(DEPTN[x]?DEPTN[x]+' ('+x+')':'Dép. '+x):k==='type'&&x==='Commune'?'Commune (mairie)':x;
function segSentence(sg){const parts=FAM.filter(([k])=>sg.inc[k].length).map(([k])=>sg.inc[k].map(x=>lab(k,x)).join(' ou '));
  const ex=FAM.flatMap(([k])=>sg.exc[k].map(x=>lab(k,x)));
  return (parts.length?'Contacts : '+parts.join(' et '):'Tous les contacts')+(sg.cur?', curieux seulement':'')+(ex.length?', sauf '+ex.join(', '):'')+'.'}
function newDraft(){return {id:uid(),nom:'Nouvelle campagne',from:S.sender||'Nalisse <contact@nalisse.com>',seg:SEGDEF(),blocks:[{t:'img',src:''},{t:'title',text:'La concertation en début de mandat',color:'#1F7A72'},{t:'text',html:'Bonjour,<br><br>Écrivez ici votre message. Vous pouvez coller du texte, le mettre en <b>gras</b> ou en <span style="color:#E8775B">couleur</span>.'},{t:'btn',label:'Découvrir nos références',url:'https://nalisse.com/nos-references/',color:'#1F7A72'}]}}
function vEmailing(){
  const back=`<button class="btn ghost" style="align-self:flex-start" data-act="go" data-view="plus">${ic('back',18)}Mon espace</button>`;
  if(!U.mail){
    return `${back}<p class="eyebrow">Emailing</p><h1>Campagnes <span class="soon">En cours</span></h1><div class="banner"><span class="small"><strong>Fonctionnalité en cours.</strong> Tu peux préparer les destinataires et le contenu ; l’envoi par Brevo et le suivi des ouvertures seront activés avec la V2.</span></div><button class="btn primary" style="align-self:flex-start" data-act="mailNew">${ic('plus',18)}Nouvelle campagne</button>
    <div class="list">${S.campagnes.slice().sort((a,b)=>b.date.localeCompare(a.date)).map(k=>`<div class="card" style="gap:8px"><div class="rowflex"><strong class="grow">${esc(k.nom)}</strong><span class="small muted">${esc(k.statut)} · ${esc(fmt(k.date))}</span></div><span class="small muted">${esc(k.segment)} · ${k.dest} destinataires</span>
      ${k.statut==='Envoyée'?`<div class="stats"><div class="stat"><b style="font-size:1.4rem">${Math.round(k.ouv/k.dest*100)} %</b><span class="tiny muted">ouvertures</span></div><div class="stat"><b style="font-size:1.4rem">${Math.round(k.clics/k.dest*100)} %</b><span class="tiny muted">clics</span></div><div class="stat"><b style="font-size:1.4rem">${k.dest}</b><span class="tiny muted">envois</span></div></div>`:`<button class="btn small" style="align-self:flex-start" data-act="mailOpen" data-id="${k.id}">Reprendre</button>`}</div>`).join('')||'<p class="muted">Aucune campagne.</p>'}</div>
    ${hasDemo()?'<p class="tiny muted">Statistiques d’exemple : les vraies viendront de Brevo.</p>':''}`;
  }
  const m=U.mail;const st=U.mailStep;const L=segList(m.seg);
  const steps=['Destinataires','Contenu','Envoi'].map((t,i)=>`<button class="step ${i+1<st?'done':''} ${i+1===st?'cur':''}" data-act="mailStep" data-v="${i+1}"><i></i>${t}</button>`).join('');
  let body='';
  if(st===1){const sg=m.seg;const all=segList(sg,true);
    body=`<section class="card"><h2>Expéditeur</h2><label class="lb" for="m-from">De</label><input type="text" id="m-from" data-mf="from" value="${esc(m.from||S.sender||'Nalisse <contact@nalisse.com>')}"><p class="tiny muted">La boîte générale de Nalisse. L’adresse exacte sera à confirmer dans Brevo.</p></section>
     <section class="card"><h2>Qui reçoit ce mail ?</h2><p class="small muted">Touche un critère une fois pour l’<strong style="color:#0A5C3A">inclure</strong>, deux fois pour l’<strong style="color:#9B2C2C">exclure</strong>, trois fois pour l’enlever. Dans une même famille, les critères s’additionnent (Ain <em>ou</em> Rhône). Entre familles, ils se combinent (Commune <em>et</em> Ain).</p>
     ${FAM.map(([k,t])=>{const o=famOptions(k);return o.length?`<div class="stack" style="gap:6px"><p class="lvl" style="color:#4B5F68">${t}</p><div class="chips">${o.map(x=>{const st=sg.inc[k].includes(x)?'inc':sg.exc[k].includes(x)?'exc':'';return `<button class="crit ${st}" data-act="crit" data-k="${k}" data-v="${esc(x)}">${st==='inc'?ic('check',14):st==='exc'?'✕':''}${esc(lab(k,x))}</button>`}).join('')}</div></div>`:''}).join('')}
     <label class="chk"><input type="checkbox" data-act="segCur"${sg.cur?' checked':''}> Seulement les profils curieux ${bulb()}</label>
     <div class="sentence">${esc(segSentence(sg))}</div></section>
     <section class="card"><div class="sechead"><h2>${segList(sg).length} destinataire${segList(sg).length>1?'s':''}</h2><button class="btn small ghost" data-act="exportMailSeg">${ic('download',16)}CSV</button></div><p class="small muted">Seuls les contacts avec une adresse e-mail. Décoche une personne pour la retirer de cet envoi.</p>
     <div class="stack" style="gap:8px">${all.map(c=>`<label class="chk"><input type="checkbox" data-act="segOff" data-id="${c.id}"${(sg.off||[]).includes(c.id)?'':' checked'}> <span>${esc(cname(c))}<br><span class="small muted">${esc([c.fonction,structNames(c)].filter(Boolean).join(' · '))}</span></span></label>`).join('')||'<p class="muted">Personne ne correspond à ces critères.</p>'}</div></section>
     <button class="btn primary" data-act="mailStep" data-v="2">Continuer vers le contenu</button>`}
  if(st===2){body=`<label class="lb" for="m-nom">Nom de la campagne</label><input type="text" id="m-nom" data-mf="nom" value="${esc(m.nom)}">
     <div class="stack">${m.blocks.map((b,i)=>blockEditor(b,i,m.blocks.length)).join('')}</div>
     <div class="rowflex"><span class="small muted">Ajouter :</span><button class="btn small" data-act="addBlk" data-v="img">${ic('image',16)}Image</button><button class="btn small" data-act="addBlk" data-v="title">Titre</button><button class="btn small" data-act="addBlk" data-v="text">Texte</button><button class="btn small" data-act="addBlk" data-v="btn">Bouton</button></div>
     <p class="eyebrow">Aperçu</p><div class="mailcanvas"><div class="mail" id="mailprev">${mailHtml(m,true)}</div></div>
     <button class="btn primary" data-act="mailStep" data-v="3">Continuer vers l’envoi</button>`}
  if(st===3){body=`<section class="card"><h2>Prêt à partir</h2><p><strong>De :</strong> ${esc(m.from||'')}<br><strong>À :</strong> ${L.length} destinataire${L.length>1?'s':''}<br><span class="small muted">${esc(segSentence(m.seg))}</span></p>
     <div class="rowflex"><button class="btn primary" disabled title="Avec le serveur, en V2">${ic('send',18)}Envoyer via Brevo</button><button class="btn" data-act="mailSave">Enregistrer le brouillon</button><button class="btn" data-act="mailCopy">Copier le code du mail</button></div>
     <p class="small muted">L’envoi passera par le serveur de l’appli, qui garde la clé Brevo à l’abri : création de la campagne, envoi, puis retour des ouvertures et des clics sur chaque fiche contact.</p></section>`}
  return `<button class="btn ghost" style="align-self:flex-start" data-act="mailClose">${ic('back',18)}Campagnes</button><h1>${esc(m.nom)}</h1><div class="steps">${steps}</div>${body}`;
}
const SWC=['#2A2433','#1F7A72','#E8775B','#3F7FD0','#8A5CD0','#C89400'];
function blockEditor(b,i,n){
  const tools=`<span class="grow"></span>${i>0?`<button class="btn small ghost" data-act="blkUp" data-v="${i}" aria-label="Monter">↑</button>`:''}${i<n-1?`<button class="btn small ghost" data-act="blkDown" data-v="${i}" aria-label="Descendre">↓</button>`:''}<button class="btn small ghost" data-act="blkDel" data-v="${i}" aria-label="Supprimer">${ic('trash',16)}</button>`;
  const sw=(k)=>`<div class="swatches">${SWC.map(c=>`<button class="sw" style="background:${c}" data-act="blkColor" data-v="${i}" data-k="${k}" data-c="${c}" aria-label="Couleur ${c}"></button>`).join('')}</div>`;
  if(b.t==='img')return `<div class="blk"><div class="blkhead">${ic('image',18)}Image pleine largeur${tools}</div>${b.src?`<img src="${b.src}" alt="" style="width:100%;border-radius:10px">`:''}<button class="btn small" data-act="blkImg" data-v="${i}">${b.src?'Changer l’image':'Choisir une image'}</button></div>`;
  if(b.t==='title')return `<div class="blk"><div class="blkhead">Titre${tools}</div><input type="text" data-blk="${i}" data-k="text" value="${esc(b.text)}" style="color:${b.color};font-weight:700">${sw('color')}</div>`;
  if(b.t==='text')return `<div class="blk"><div class="blkhead">Texte${tools}</div><div class="rowflex"><button class="btn small" data-act="rteBold" data-v="${i}"><b>G</b></button><span class="small muted">Couleur du texte sélectionné :</span>${sw('sel')}</div><div class="rte" contenteditable="true" id="rte-${i}" data-rte="${i}">${b.html}</div></div>`;
  if(b.t==='btn')return `<div class="blk"><div class="blkhead">Bouton${tools}</div><input type="text" data-blk="${i}" data-k="label" value="${esc(b.label)}" aria-label="Texte du bouton"><input type="url" data-blk="${i}" data-k="url" value="${esc(b.url)}" aria-label="Lien du bouton">${sw('color')}</div>`;
  return '';
}
function mailHtml(m,preview){
  const inner=m.blocks.map(b=>{
    if(b.t==='img')return b.src?`<tr><td style="padding:0"><img src="${b.src}" width="600" alt="" style="width:100%;max-width:600px;display:block;border:0"></td></tr>`:(preview?`<tr><td style="padding:40px;background:#EFE5DA;text-align:center;color:#7B7186;font-family:Arial,sans-serif">Image pleine largeur</td></tr>`:'');
    if(b.t==='title')return `<tr><td style="padding:28px 32px 8px;font-family:Georgia,serif;font-size:26px;line-height:1.2;color:${b.color};font-weight:bold">${esc(b.text)}</td></tr>`;
    if(b.t==='text')return `<tr><td style="padding:8px 32px;font-family:Arial,sans-serif;font-size:16px;line-height:1.55;color:#2A2433">${b.html}</td></tr>`;
    if(b.t==='btn')return `<tr><td style="padding:16px 32px 28px"><a href="${esc(b.url)}" style="display:inline-block;background:${b.color};color:#ffffff;text-decoration:none;font-family:Arial,sans-serif;font-weight:bold;padding:14px 24px;border-radius:10px">${esc(b.label)}</a></td></tr>`;
    return '';}).join('');
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;margin:0 auto;background:#ffffff">${inner}</table>`;
}
function cleanHtml(html){const d=document.createElement('div');d.innerHTML=html;
  (function walk(n){[...n.childNodes].forEach(ch=>{if(ch.nodeType===1){const t=ch.tagName;if(!['B','STRONG','I','EM','BR','SPAN','FONT','P','DIV'].includes(t)){ch.replaceWith(document.createTextNode(ch.textContent));return}
    const col=ch.style&&ch.style.color||ch.getAttribute('color');[...ch.attributes].forEach(a=>ch.removeAttribute(a.name));if(col)ch.setAttribute('style','color:'+col);walk(ch)}})})(d);return d.innerHTML}

/* =================== Rendu =================== */
function vDetail(){
  const d=U.stack[U.stack.length-1];let o,h='';
  if(d.type==='contact'&&(o=byId(S.contacts,d.id)))h=dContact(o);
  else if(d.type==='structure'&&(o=byId(S.structures,d.id)))h=dStructure(o);
  else if(d.type==='projet'&&(o=byId(S.projets,d.id)))h=dProjet(o);
  else if(d.type==='ref'&&(o=byId(S.refs,d.id)))h=dRef(o);
  else if(d.type==='campagne'){U.stack.pop();U.view='emailing';return VIEWS.emailing()}
  else h='<p class="muted">Cette fiche n’existe plus.</p>';
  return `<button class="btn ghost" style="align-self:flex-start" data-act="back">${ic('back',18)}Retour</button>${h}`;
}
const VIEWS={equipe:vEquipe,versions:vVersions,mur:vMur,accueil:vAccueil,carnet:vCarnet,projets:vProjets,references:vReferences,plus:vPlus,reunion:vReunion,mouvements:vMouvements,carte:vCarte,donnees:vDonnees,prospects:vProspects,outils:vOutils,partenaires:vPartenaires,rdv:vRdv,legende:vLegende,emailing:vEmailing};
const VIEWS_CRM=['equipe','versions','mur','accueil','carnet','projets','references','plus','reunion','mouvements','carte','donnees','prospects','legende','emailing'];
const VIEWS_PRES=['rdv','references','outils','partenaires'];
function render(){
  document.body.classList.toggle('pres',U.pres);
  if(AUTH.stage!=='ok'){app.innerHTML=vAuth();return}
  app.innerHTML=topbar()+(U.newVersion?`<div class="banner"><span class="grow small">Nouvelle version ${esc(U.newVersion)} disponible.</span><button class="btn small primary" data-act="forceUpdate">Mettre à jour</button></div>`:'')+(U.stack.length?vDetail():(VIEWS[U.view]||vAccueil)())+nav();
}
function go(v){const ok=U.pres?VIEWS_PRES:VIEWS_CRM;if(!ok.includes(v))v=ok[0];U.view=v;U.stack=[];U.q='';try{if(location.hash!=='#'+v)location.hash=v}catch(e){}render();scrollTo(0,0)}
function openD(type,id){if(!id||!type)return;closeSheet();U.stack.push({type,id});render();scrollTo(0,0)}

/* =================== Formulaires =================== */
let FORM=null;
function fieldHtml(f,o){
  const [k,label,type,opts]=f;const v=o[k]??'';const id='f-'+k;
  switch(type){
    case 'group':return `<p class="groupt">${label}</p>`;
    case 'area':return `<label class="lb" for="${id}">${label}</label><div class="withmic"><textarea id="${id}" rows="3">${esc(v)}</textarea>${micBtn(id)}</div>`;
    case 'select':return `<label class="lb" for="${id}">${label}</label><select id="${id}">${opts.map(x=>`<option value="${esc(x)}"${x===v?' selected':''}>${esc(x||'Non précisé')}</option>`).join('')}</select>`;
    case 'seg':return `<label class="lb">${label}</label><div class="seg" data-seg="${k}">${opts.map(x=>`<button type="button" class="${x===v?'on':''}" data-act="segpick" data-k="${k}" data-v="${esc(x)}">${k==='chaleur'?thermo(x,false):''}${esc(x)}</button>`).join('')}</div><input type="hidden" id="${id}" value="${esc(v)}">`;
    case 'user':return `<label class="lb">${label}</label><div class="seg" data-seg="${k}"><button type="button" class="${!v?'on':''}" data-act="segpick" data-k="${k}" data-v="">Personne</button>${USERS.map(u=>`<button type="button" class="${u.id===v?'on':''}" data-act="segpick" data-k="${k}" data-v="${u.id}">${esc(u.nom)}</button>`).join('')}</div><input type="hidden" id="${id}" value="${esc(v)}">`;
    case 'check':return `<label class="chk"><input type="checkbox" id="${id}"${v?' checked':''}> ${label}</label>`;
    case 'tags':{const pool=(opts||[]).filter(t=>!(v||[]).includes(t)).slice(0,16);return `<label class="lb" for="${id}">${label}</label><input type="text" id="${id}" value="${esc((v||[]).join(', '))}" placeholder="Séparés par des virgules">${pool.length?`<div class="chips">${pool.map(t=>`<button type="button" class="chip" data-act="addTag" data-target="${id}" data-v="${esc(t)}">＋ ${esc(t)}</button>`).join('')}</div>`:''}`}
    case 'multi':{const list=opts();return `<fieldset><legend>${label}</legend>${list.length?list.map(x=>`<label class="chk"><input type="checkbox" name="m-${k}" value="${x.id}"${(v||[]).includes(x.id)?' checked':''}> ${esc(x.label)}</label>`).join(''):'<span class="small muted">Rien pour l’instant.</span>'}${k==='structures'?`<input type="text" id="f-newstruct" placeholder="Ou créer une nouvelle structure" aria-label="Nouvelle structure">`:''}</fieldset>`}
    case 'photo':return `<label class="lb">${label}</label><div class="rowflex"><img id="f-photoprev" class="av" alt="" ${v?`src="${v}"`:'hidden'}><button type="button" class="btn small" data-act="formPhoto">${ic('camera',16)}${v?'Changer':'Ajouter une photo'}</button></div>`;
    default:return `<label class="lb" for="${id}">${label}</label><input type="${type}" id="${id}" value="${esc(v)}"${type==='number'?' inputmode="numeric"':''}>`;
  }
}
function openForm(title,fields,obj,onSave,onDelete,top=''){
  FORM={fields,obj,onSave,onDelete,photo:obj.photo||''};
  sheet(`<h2>${esc(title)}</h2>${top}<form id="genform" novalidate>${fields.map(f=>fieldHtml(f,obj)).join('')}<div class="rowflex" style="position:sticky;bottom:-28px;background:var(--surface);padding:10px 0"><button class="btn primary" type="submit">Enregistrer</button><button class="btn" type="button" data-act="close">Annuler</button>${onDelete?'<button class="btn danger" type="button" data-act="formDelete">Supprimer</button>':''}</div></form>`);
}
function collect(){
  const o={};
  FORM.fields.forEach(([k,,type])=>{if(type==='group')return;const el=document.getElementById('f-'+k);
    if(type==='check')o[k]=el.checked;
    else if(type==='tags')o[k]=[...new Set(el.value.split(',').map(x=>x.trim()).filter(Boolean))];
    else if(type==='multi'){o[k]=[...document.querySelectorAll(`input[name=m-${k}]:checked`)].map(x=>x.value);const ns=document.getElementById('f-newstruct');if(k==='structures'&&ns&&ns.value.trim()){const s={id:uid(),nom:ns.value.trim(),type:'Autre',tags:[],dept:'',habitants:'',profil:'',realise:'',besoins:'',email:'',tel:'',adresse:'',site:'',notes:''};S.structures.push(s);log('add','structure',s.id);o[k].push(s.id)}}
    else if(type==='photo')o[k]=FORM.photo;
    else o[k]=el?el.value.trim():'';
  });return o;
}
const fContact=()=>[['g1','Identité','group'],['photo','Photo','photo'],['prenom','Prénom','text'],['nom','Nom','text'],['fonction','Fonction','text'],['structures','Structures','multi',()=>S.structures.map(s=>({id:s.id,label:s.nom}))],
  ['email','E-mail','email'],['tel1','Téléphone','tel'],['tel2','Second téléphone','tel'],['adresse','Adresse','text'],
  ['g2','Qualification','group'],['statut','Relation','seg',['Prospect','Client','Partenaire','Autre']],['metier','Métier (pour l’annuaire partenaires)','text'],['chaleur','Chaleur','seg',['Froid','Tiède','Chaud']],['priorite','Priorité','seg',['Basse','Normale','Haute']],['attribue','Suivi par','user'],
  ['curieux','Profil curieux : ouvert aux tests et aux événements','check'],
  ['g3','Repères','group'],['entree','Point d’entrée dans la structure','text'],['connu','Comment on l’a connu','text'],['methode','Méthode de contact préférée','seg',['Téléphone','SMS','E-mail','Présentiel','Visio']],
  ['passees','Concertations passées','area'],['avenir','Projets à venir possibles','area'],['questions','Questions à lui poser','area'],['suite','Suite à donner','area'],['notes','Notes','area'],['tags','Tags','tags',allTags(S.contacts)]];
const fStruct=()=>[['nom','Nom','text'],['type','Type','select',TYPES],['dept','Département (numéro)','text'],['habitants','Nombre d’habitants','number'],['profil','Profil','seg',['Rural','Périurbain','Urbain']],
  ['realise','Déjà réalisé en concertation','area'],['besoins','Besoins repérés','area'],['adresse','Adresse','text'],['email','E-mail générique','email'],['tel','Téléphone','tel'],['site','Site internet','text'],['notes','Notes','area'],['tags','Thèmes','tags',[...new Set([...allTags(S.structures),...allTags(S.refs)])]]];
const fRef=()=>[['titre','Titre','text'],['expertise','Expertise','select',['',...EXPERTISES]],['categorie','Domaine','select',['',...vals('categorie')]],['client','Client','text'],['acteur','Type d’acteur','select',['',...TYPES]],['lieu','Territoire','text'],['dept','Département (numéro)','text'],['annee','Année','text'],['resume','Contexte','area'],['accompagnement','Notre accompagnement','area'],['echelle','Taille de la démarche','select',['','Moins de 100 participants','100 à 500 participants','Plus de 500 participants']],
  ['outils','Formats et outils','tags',allTags(S.refs,'outils')],['chiffres','Chiffres clés (séparés par « · »)','text'],['temoignage','Témoignage client','area'],['tags','Thèmes','tags',allTags(S.refs)]];
const fProjet=()=>[['nom','Nom du projet','text'],['statut','Où en est-on','seg',PSTAT],['description','Description','area'],['echeance','Échéance','date'],['structures','Structures','multi',()=>S.structures.map(s=>({id:s.id,label:s.nom}))],['contacts','Contacts','multi',()=>S.contacts.map(c=>({id:c.id,label:cname(c)+(structNames(c)?' · '+structNames(c):'')}))],['tags','Thèmes','tags',allTags(S.refs)]];
function scanTop(){return `<button type="button" class="btn fun" data-act="scanCard" style="width:100%">${ic('camera',20)}Prendre en photo une carte de visite</button><p class="tiny muted" id="scanmsg">${CAP.sample&&CAP.images?'Les champs seront remplis automatiquement ; ceux qui restent vides s’affichent en jaune.':'La lecture automatique demande l’IA, indisponible ici : la photo sera jointe à la fiche.'}</p>`}
function editContact(id,structId){
  const c=id?byId(S.contacts,id):{statut:'Prospect',chaleur:'Froid',priorite:'Normale',structures:structId?[structId]:[],tags:[]};
  openForm(id?'Modifier le contact':'Nouveau contact',fContact(),c,v=>{
    if(!v.prenom&&!v.nom){toast('Indique au moins un nom.');return false}
    if(id){Object.assign(c,v);if(v.statut==='Client')c.etape=5;log('edit','contact',c.id)}else{const n=Object.assign({id:uid(),etape:0,cree:today(),auteur:S.me},v);S.contacts.push(n);log('add','contact',n.id);U.stack.push({type:'contact',id:n.id})}
  },id?()=>confirmBox('Supprimer définitivement '+cname(c)+' et ses échanges ?','Supprimer',()=>{S.contacts=S.contacts.filter(x=>x.id!==id);S.echanges=S.echanges.filter(e=>e.contactId!==id);S.rappels=S.rappels.filter(r=>r.contactId!==id);S.projets.forEach(p=>p.contacts=(p.contacts||[]).filter(x=>x!==id));U.stack.pop();log('del','','');closeSheet();commit()}):null,id?'':scanTop());
}
function editStruct(id){
  const s=id?byId(S.structures,id):{type:'Commune',tags:[]};
  openForm(id?'Modifier la structure':'Nouvelle structure',fStruct(),s,v=>{
    if(!v.nom){toast('Indique un nom.');return false}
    if(id){Object.assign(s,v);log('edit','structure',s.id)}else{const n=Object.assign({id:uid()},v);S.structures.push(n);log('add','structure',n.id);U.stack.push({type:'structure',id:n.id})}
  },id?()=>confirmBox('Supprimer '+s.nom+' ?','Supprimer',()=>{S.structures=S.structures.filter(x=>x.id!==id);S.contacts.forEach(c=>c.structures=(c.structures||[]).filter(x=>x!==id));S.projets.forEach(p=>p.structures=(p.structures||[]).filter(x=>x!==id));U.stack.pop();closeSheet();commit()}):null);
}
function editProjet(id,structId){
  const p=id?byId(S.projets,id):{statut:'Idée',structures:structId?[structId]:[],contacts:[],tags:[],notes:[]};
  openForm(id?'Modifier le projet':'Nouveau projet',fProjet(),p,v=>{
    if(!v.nom){toast('Indique un nom.');return false}
    if(id){Object.assign(p,v);log('edit','projet',p.id)}else{const n=Object.assign({id:uid(),notes:[]},v);S.projets.push(n);log('projet','projet',n.id);U.stack.push({type:'projet',id:n.id})}
  },id?()=>confirmBox('Supprimer ce projet ?','Supprimer',()=>{S.projets=S.projets.filter(x=>x.id!==id);U.stack.pop();closeSheet();commit()}):null);
}
function editRef(id){
  const r=id?byId(S.refs,id):{tags:[],outils:[]};
  openForm(id?'Modifier la référence':'Nouvelle référence',fRef(),r,v=>{
    if(!v.titre){toast('Indique un titre.');return false}
    if(id){Object.assign(r,v);log('edit','ref',r.id)}else{const n=Object.assign({id:uid()},v);S.refs.push(n);log('add','ref',n.id)}
  },id?()=>confirmBox('Supprimer cette référence ?','Supprimer',()=>{S.refs=S.refs.filter(x=>x.id!==id);U.stack.pop();closeSheet();commit()}):null);
}
/* ---- Échange : compte-rendu, photo de notes, IA, séquence de relance ---- */
const RYTHMES={
  'Tranquille':{d:'On laisse du temps : pour un projet lointain ou un contact à ne pas brusquer.',oui:[[7,'E-mail','Merci pour l’échange, sans pression'],[30,'E-mail','Partager une ressource utile'],[90,'Téléphone','Prendre des nouvelles'],[180,'E-mail','Garder le lien']],non:[[10,'E-mail','Nouvel essai, autre accroche'],[30,'Téléphone','Deuxième essai'],[90,'E-mail','Dernier message, porte ouverte']]},
  'Régulier':{d:'Le rythme par défaut : présent sans être pressant.',oui:[[3,'E-mail','Merci, avec une ressource utile'],[12,'Téléphone','Prendre des nouvelles'],[30,'E-mail','Partager une référence proche'],[60,'Téléphone','Point d’étape : budget, calendrier, élus']],non:[[5,'E-mail','Nouvel essai, autre accroche'],[12,'Téléphone','Deuxième essai, autre jour et autre heure'],[26,'E-mail','Dernier message, porte ouverte']]},
  'Soutenu':{d:'Rester en tête : un projet chaud ou une échéance proche.',oui:[[2,'E-mail','Merci, avec une ressource utile'],[7,'Téléphone','Répondre aux questions'],[14,'E-mail','Partager une référence proche'],[30,'Téléphone','Point d’étape']],non:[[3,'E-mail','Nouvel essai'],[7,'Téléphone','Deuxième essai'],[14,'SMS','Petit message court']]}
};
const ETAPE_TIPS=[
  ['Personne ne lui a encore parlé.','Ouvrir la conversation : un appel ou un mail court.'],
  ['Le premier contact est fait.','Obtenir un vrai échange : un appel ou un rendez-vous.'],
  ['Vous avez échangé.','Lui envoyer quelque chose d’utile : un cas pratique, une référence proche.'],
  ['Une ressource lui a été envoyée.','Faire une proposition quand le besoin est clair.'],
  ['Une proposition est sur la table.','Relancer au bon rythme jusqu’à la décision.'],
  ['C’est un client.','Prendre soin de la relation et penser à la suite.']
];
let EXPH=[];
function exForm(id){
  const c=byId(S.contacts,id);const first=!hasEx(id);const t=today();EXPH=[];
  sheet(`<h2>Échange avec ${esc(cname(c))}</h2><form id="exform" data-id="${id}" novalidate>
    <label class="lb" for="x-date">Date</label><input type="date" id="x-date" value="${t}">
    <label class="lb">Canal</label><div class="seg" data-seg="canal">${MODES.map((x,i)=>`<button type="button" class="${i===0?'on':''}" data-act="segpick" data-k="canal" data-v="${x}">${ic(MODEI[x],16)}${x}</button>`).join('')}</div><input type="hidden" id="f-canal" value="Téléphone">
    <label class="lb">Résultat</label><div class="seg" data-seg="res">${['A répondu','Pas de réponse','Message laissé'].map((x,i)=>`<button type="button" class="${i===0?'on':''}" data-act="segpick" data-k="res" data-v="${x}">${x}</button>`).join('')}</div><input type="hidden" id="f-res" value="A répondu">
    <label class="lb" for="x-txt">Compte-rendu à chaud</label><div class="withmic"><textarea id="x-txt" rows="6" placeholder="Ce qui s’est dit, ce qu’il faut retenir"></textarea>${micBtn('x-txt')}</div>
    <div class="rowflex"><button type="button" class="btn small" data-act="exPhoto">${ic('camera',16)}Photo de notes</button>${CAP.sample?`<button type="button" class="btn small soft" data-act="exFormat">${ic('spark',16)}Mettre en forme (IA)</button>`:''}</div>
    <div class="thumbs" id="x-photos"></div>
    <label class="lb">Ce que j’ai envoyé ou proposé</label><div class="rowflex"><label class="chk"><input type="checkbox" id="x-res-sent"> Une ressource (cas pratique, référence)</label><label class="chk"><input type="checkbox" id="x-prop-sent"> Une proposition</label></div>
    ${S.projets.length?`<label class="lb" for="x-proj">Rattacher à un projet</label><select id="x-proj"><option value="">Aucun</option>${S.projets.map(p=>`<option value="${p.id}"${(p.contacts||[]).includes(id)?' selected':''}>${esc(p.nom)}</option>`).join('')}</select>`:''}
    <label class="chk"><input type="checkbox" id="x-reunion"${first?' checked':''}> À partager à la prochaine réunion</label>
    <fieldset><legend>Et ensuite ?</legend>
      <div class="seg" data-seg="suite"><button type="button" class="on" data-act="segpick" data-k="suite" data-v="seq">Relances au rythme</button><button type="button" data-act="segpick" data-k="suite" data-v="one">Un seul rappel</button><button type="button" data-act="segpick" data-k="suite" data-v="none">Pas de relance</button></div><input type="hidden" id="f-suite" value="seq">
      <div id="x-seq-wrap" class="stack"><div class="seg" data-seg="ryt">${Object.keys(RYTHMES).map(r=>`<button type="button" class="${(c.rythme||'Régulier')===r?'on':''}" data-act="segpick" data-k="ryt" data-v="${r}">${r}</button>`).join('')}</div><input type="hidden" id="f-ryt" value="${esc(c.rythme||'Régulier')}"><div id="x-seq" class="stack"></div></div>
      <div id="x-one" class="stack" hidden><label class="lb" for="x-rdate">Date du rappel</label><input type="date" id="x-rdate" value="${addDays(t,7)}"><label class="lb" for="x-rmode">Comment</label><select id="x-rmode">${MODES.map(x=>`<option>${x}</option>`).join('')}</select></div>
      <div id="x-none" class="stack" hidden><label class="lb" for="x-raison">Pourquoi</label><select id="x-raison"><option>Ce n’est pas urgent</option><option>J’attends de le voir en vrai</option><option>Je ne veux pas lui mettre la pression</option><option>Autre raison</option></select></div>
    </fieldset>
    <div class="rowflex"><button class="btn primary" type="submit">Enregistrer</button><button class="btn" type="button" data-act="close">Annuler</button></div></form>`);
  renderSeq();
}
function renderSeq(){const box=document.getElementById('x-seq');if(!box)return;const res=(document.getElementById('f-res')||{}).value||'A répondu';const k=res==='A répondu'?'oui':'non';const d=(document.getElementById('x-date')||{}).value||today();const ry=(document.getElementById('f-ryt')||{}).value||'Régulier';const SEQ=RYTHMES[ry];
  box.innerHTML=`<p class="small muted">${k==='oui'?'Après un échange : remercier vite, puis espacer les contacts en apportant à chaque fois quelque chose d’utile.':'Sans réponse : quelques essais espacés, sur des canaux différents, puis on laisse la porte ouverte.'} Décoche ce que tu ne veux pas.</p>`+SEQ[k].map(([n,m,t],i)=>`<label class="chk"><input type="checkbox" name="x-seq" value="${i}" checked> <span>${ic(MODEI[m],16)} <strong>${esc(fmt(addDays(d,n)))}</strong> · ${esc(m)}<br><span class="small muted">${esc(t)}</span></span></label>`).join('');box.dataset.k=k}
function saveEx(form){
  const id=form.dataset.id,c=byId(S.contacts,id),g=x=>document.getElementById(x);
  const txt=g('x-txt').value.trim();if(!txt&&!EXPH.length){toast('Ajoute quelques mots ou une photo de notes.');return}
  const d=g('x-date').value||today();const first=!hasEx(id);
  const e={id:uid(),contactId:id,auteur:S.me,date:d,canal:g('f-canal').value,resultat:g('f-res').value,texte:txt,reunion:g('x-reunion').checked,premier:first,photos:EXPH.slice()};
  S.echanges.push(e);const owner=c.attribue||S.me;
  const pj=g('x-proj');if(pj&&pj.value){const p=byId(S.projets,pj.value);if(p&&!(p.contacts||[]).includes(id))p.contacts.push(id)}
  const m=g('f-suite').value;delete c.sansRelance;const SEQ=RYTHMES[g('f-ryt').value]||RYTHMES['Régulier'];c.rythme=g('f-ryt').value;
  if(m==='seq'){S.rappels.forEach(r=>{if(r.contactId===id&&!r.done&&r.auto)r.done=true,r.annule=true});const k=g('x-seq').dataset.k;[...document.querySelectorAll('input[name=x-seq]:checked')].forEach(x=>{const [n,mo,t]=SEQ[k][+x.value];S.rappels.push({id:uid(),contactId:id,date:addDays(d,n),mode:mo,note:t,owner,done:false,auto:true})})}
  else if(m==='one')S.rappels.push({id:uid(),contactId:id,date:g('x-rdate').value||addDays(d,7),mode:g('x-rmode').value,note:'',owner,done:false});
  else c.sansRelance=g('x-raison').value;
  if(!c.attribue)c.attribue=S.me;let et=e.resultat==='A répondu'?2:1;if(g('x-res-sent').checked)et=3;if(g('x-prop-sent').checked)et=4;if((c.etape||0)<et&&c.statut!=='Client')c.etape=et;
  log('echange','contact',id);if(EXPH.length)log('photo','contact',id);closeSheet();commit();
  if(first){toast('Premier contact noté : une fleur de plus dans le jardin.');confetti(50)}else toast('Échange enregistré.');
}
function rappelForm(id){
  sheet(`<h2>Programmer une relance</h2><form id="rform" data-id="${id}" novalidate><label class="lb" for="r-date">Date</label><input type="date" id="r-date" value="${addDays(today(),7)}">
  <label class="lb">Comment</label><div class="seg" data-seg="rmode">${MODES.map((x,i)=>`<button type="button" class="${i===0?'on':''}" data-act="segpick" data-k="rmode" data-v="${x}">${ic(MODEI[x],16)}${x}</button>`).join('')}</div><input type="hidden" id="f-rmode" value="Téléphone">
  <label class="lb" for="r-note">Note</label><input type="text" id="r-note"><div class="rowflex"><button class="btn primary" type="submit">Enregistrer</button><button class="btn" type="button" data-act="close">Annuler</button></div></form>`);
}
function randomPick(){
  const j=jamais();if(!j.length){toast('Tous les prospects ont déjà été contactés.');return}
  const c=j[Math.random()*j.length|0];
  sheet(`<p class="eyebrow">Ton prospect de la semaine ?</p><div class="rowflex" style="flex-wrap:nowrap">${avatar(c,cname(c),'xl',RELC[c.statut])}<div class="grow"><h2>${esc(cname(c))}</h2><p class="muted">${esc([c.fonction,structNames(c)].filter(Boolean).join(' · '))}</p></div></div>
    <div class="rowflex"><button class="btn primary" data-act="take" data-id="${c.id}">Je le prends</button>${j.length>1?'<button class="btn fun" data-act="random">🎲 Un autre</button>':''}<button class="btn ghost" data-act="close">Plus tard</button></div>`);
}
function quickField(id,k,label){
  const c=byId(S.contacts,id);
  sheet(`<h2>${esc(label)}</h2><form id="qform" data-id="${id}" data-k="${k}" novalidate><div class="withmic"><textarea id="q-v" rows="4">${esc(c[k]||'')}</textarea>${micBtn('q-v')}</div><div class="rowflex"><button class="btn primary" type="submit">Enregistrer</button><button class="btn" type="button" data-act="close">Annuler</button></div></form>`);
  setTimeout(()=>{const t=document.getElementById('q-v');if(t)t.focus()},50);
}
function veilleForm(id){const s=byId(S.structures,id);const v=s.veille||{};
  sheet(`<h2>Veille : ${esc(s.nom)}</h2><form id="vform" data-id="${id}" novalidate>
   <label class="lb" for="v-real">Ce qu’elle a déjà fait</label><div class="withmic"><textarea id="v-real" rows="3">${esc(s.realise||'')}</textarea>${micBtn('v-real')}</div>
   <label class="lb" for="v-ann">Ce qu’elle annonce (programme, délibérations, site)</label><div class="withmic"><textarea id="v-ann" rows="3">${esc(v.annonce||'')}</textarea>${micBtn('v-ann')}</div>
   <label class="lb" for="v-bes">Besoins repérés</label><div class="withmic"><textarea id="v-bes" rows="2">${esc(s.besoins||'')}</textarea>${micBtn('v-bes')}</div>
   <label class="lb" for="v-ang">Angles d’approche</label><div class="withmic"><textarea id="v-ang" rows="3">${esc(v.angles||'')}</textarea>${micBtn('v-ang')}</div>
   <div class="rowflex"><button class="btn primary" type="submit">Enregistrer</button><button class="btn" type="button" data-act="close">Annuler</button></div></form>`)}
function moreFilters(){const depts=[...new Set(S.structures.map(s=>s.dept).filter(Boolean))].sort();
  sheet(`<h2>Plus de filtres</h2><label class="lb">Tag</label><div class="chips">${['',...allTags(S.contacts)].map(t=>`<button class="chip ${U.fTag===t?'on':''}" data-act="setF" data-k="fTag" data-v="${esc(t)}">${t?'#'+esc(t):'Tous'}</button>`).join('')}</div>
  <label class="lb">Département</label><div class="chips">${['',...depts].map(t=>`<button class="chip ${U.fDept===t?'on':''}" data-act="setF" data-k="fDept" data-v="${esc(t)}">${t||'Tous'}</button>`).join('')}</div><button class="btn primary" data-act="close">Voir les contacts</button>`)}
function refFilters(){
  const sel=(k,label,opts)=>`<label class="lb" for="rf-${k}">${label}</label><select id="rf-${k}" data-chg="rf" data-k="${k}"><option value="">Tous</option>${opts.map(o=>`<option${U[k]===o?' selected':''}>${esc(o)}</option>`).join('')}</select>`;
  sheet(`<h2>Filtrer les références</h2>${sel('rCat','Domaine',vals('categorie'))}${sel('rTheme','Thème',allTags(S.refs))}${sel('rAct','Type d’acteur',vals('acteur'))}${sel('rLieu','Territoire',vals('lieu'))}${sel('fOutil','Format',allTags(S.refs,'outils'))}${sel('rEch','Taille',vals('echelle'))}<button class="btn primary" data-act="close">Voir les références</button>`)}
function csv(rows){return rows.map(r=>r.map(v=>{v=String(v??'');return /[;"\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v}).join(';')).join('\n')}
function saveFile(name,data,type){try{const url=URL.createObjectURL(new Blob([data],{type}));const a=document.createElement('a');a.href=url;a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(url);a.remove()},1500);return true}catch(e){return false}}
async function exportCsv(L,name){
  const data='﻿'+csv([['Prénom','Nom','E-mail','Téléphone','Fonction','Structure','Département','Relation','Chaleur','Tags'],...L.map(c=>[c.prenom,c.nom,c.email,c.tel1,c.fonction,structNames(c),(c.structures||[]).map(id=>(byId(S.structures,id)||{}).dept).filter(Boolean).join(', '),c.statut,c.chaleur,(c.tags||[]).join(', ')])]);
  if(saveFile(name,data,'text/csv;charset=utf-8')){toast('Fichier prêt : '+L.length+' contacts.');return}
  sheet(`<h2>Export de ${L.length} contacts</h2><p class="small muted">Le téléchargement direct n’est pas disponible ici. Copie ce texte et colle-le dans un tableur ou dans Brevo (import de contacts).</p><textarea rows="10" readonly>${esc(data.slice(1))}</textarea><button class="btn" data-act="close">Fermer</button>`);
}

/* =================== IA (facultative, visible seulement si disponible) =================== */
async function iaScanCard(file){
  const msg=document.getElementById('scanmsg');const photo=await shrink(file,480,.75);FORM.photo=photo;const pv=document.getElementById('f-photoprev');if(pv){pv.src=photo;pv.hidden=false}
  if(!(CAP.sample&&CAP.images)){if(msg)msg.textContent='Photo jointe. Complète les champs à la main.';return}
  if(msg)msg.textContent='Lecture de la carte…';
  try{const big=await shrink(file,1400,.85);
    const t=await askIA('Tu lis une carte de visite professionnelle française. Réponds uniquement avec un objet JSON ayant exactement ces clés : prenom, nom, fonction, structure, email, tel1, tel2, adresse. Mets une chaîne vide pour toute information absente. N’invente rien.',{images:[big],modelTier:'quick'});
    const o=parseJSON(t)||{};const set=(k,v)=>{const el=document.getElementById('f-'+k);if(el&&v)el.value=v};
    ['prenom','nom','fonction','email','tel1','tel2','adresse'].forEach(k=>set(k,o[k]));
    if(o.structure){const ex=S.structures.find(s=>norm(s.nom)===norm(o.structure));if(ex){const cb=document.querySelector(`input[name=m-structures][value="${ex.id}"]`);if(cb)cb.checked=true}else set('newstruct',o.structure)}
    ['prenom','nom','fonction','email','tel1'].forEach(k=>{const el=document.getElementById('f-'+k);if(el&&!el.value&&el.parentElement)el.classList.add('missing'),el.style.borderColor='var(--warm)',el.style.background='#FFF9EC'});
    if(msg)msg.textContent='Carte lue. Vérifie les champs, ceux en jaune sont restés vides.';
  }catch(e){if(msg)msg.textContent='Lecture impossible ici, photo jointe.';iaFail(e)}
}
async function iaTranscribe(dataUrl){
  const t=await askIA('Transcris fidèlement, en français, le texte manuscrit ou imprimé de cette photo de notes de réunion. Garde la structure (listes, titres). Écris [illisible] pour ce que tu ne peux pas lire. N’ajoute rien.',{images:[dataUrl]});
  return t.trim();
}
async function iaFormat(){
  const ta=document.getElementById('x-txt');if(!ta||!ta.value.trim()){toast('Écris ou dicte d’abord le compte-rendu.');return}
  const btn=document.querySelector('[data-act=exFormat]');if(btn){btn.disabled=true;btn.textContent='Mise en forme…'}
  try{const t=await askIA('Voici un compte-rendu dicté à chaud après un échange professionnel (bureau d’études en concertation publique). Remets-le en forme en français, avec ces rubriques : Contexte, Ce qui s’est dit, Besoins repérés, Suite à donner. Corrige la ponctuation et les mots manifestement mal reconnus par la dictée. N’ajoute aucune information absente du texte. Réponds avec le texte seul, sans markdown.\n\nTexte :\n'+ta.value);
    if(t.trim())ta.value=t.trim();toast('Compte-rendu mis en forme. Relis-le avant d’enregistrer.')}catch(e){iaFail(e)}finally{if(btn){btn.disabled=false;btn.textContent='Mettre en forme (IA)'}}
}
async function iaPrepContact(id){
  const c=byId(S.contacts,id);const structs=(c.structures||[]).map(x=>byId(S.structures,x)).filter(Boolean);const {t,depts}=tagsOf(c);
  const data={contact:{fonction:c.fonction,relation:c.statut,chaleur:c.chaleur,entree:c.entree,connu:c.connu,passees:c.passees,avenir:c.avenir,questions:c.questions,suite:c.suite,notes:c.notes,tags:c.tags},
    echanges:exOf(id).filter(canSee).slice(0,5).map(e=>({date:e.date,canal:e.canal,texte:e.texte})),
    structures:structs.map(s=>({nom:s.nom,type:s.type,habitants:s.habitants,profil:s.profil,deja_fait:s.realise,besoins:s.besoins,annonce:(s.veille||{}).annonce,besoins_probables:probableNeeds(s)})),
    references_proches:refsFor(t,depts).map(r=>({titre:r.titre,client:r.client,annee:r.annee}))};
  toast('Préparation en cours…');
  try{const r=await askIA('Tu aides une chargée de concertation publique (bureau d’études Nalisse) à préparer son prochain échange avec un contact. Domaines : aménagement, participation citoyenne, concertation, démarches participatives, démocratie participative. À partir UNIQUEMENT des données ci-dessous, écris en français, sans markdown, quatre rubriques courtes : « Points de douleur probables », « Trois arguments pour lancer la discussion » (en t’appuyant sur les références proches), « Questions à poser », « À vérifier avant l’échange ». Signale ce qui est une hypothèse. N’invente aucun fait.\n\nDonnées :\n'+JSON.stringify(data));
    c.prep=r.trim();commit()}catch(e){iaFail(e)}
}
async function iaVeille(id){const s=byId(S.structures,id);
  const data={nom:s.nom,type:s.type,departement:s.dept,habitants:s.habitants,profil:s.profil,deja_connu:s.realise,besoins_connus:s.besoins};
  toast('Veille web en cours, cela prend environ une minute…');
  try{const r=await Cloud.ia('veille',{structure:data});
    const v=Object.assign({},s.veille);v.date=today();if(r.annonce)v.annonce=r.annonce;if(r.angles)v.angles=r.angles;v.sources=r.sources||[];v.web=true;
    if(r.fait)s.realise=s.realise?s.realise+(s.realise.includes(r.fait)?'':'\n\nVeille web : '+r.fait):r.fait;if(r.besoins&&!s.besoins)s.besoins=r.besoins;
    s.veille=v;log('veille','structure',s.id);commit();toast('Veille terminée : vérifie les informations et les sources.')}catch(e){iaFail(e)}}
async function iaAngles(id){
  const s=byId(S.structures,id);const sims=similar(s).map(x=>({nom:x.o.nom,type:x.o.type,deja_fait:x.o.realise,besoins:x.o.besoins,themes:x.o.tags}));
  const data={structure:{nom:s.nom,type:s.type,departement:s.dept,habitants:s.habitants,profil:s.profil,deja_fait:s.realise,besoins:s.besoins,annonce:(s.veille||{}).annonce,themes:s.tags},structures_proches:sims,besoins_probables:probableNeeds(s),
    references:refsFor([...(s.tags||[]),s.type].map(norm),s.dept?[String(s.dept)]:[]).map(r=>({titre:r.titre,client:r.client}))};
  toast('Recherche d’angles…');
  try{const r=await askIA('Tu aides le bureau d’études Nalisse (concertation publique) à prospecter. À partir UNIQUEMENT des données ci-dessous, propose en français, sans markdown, 3 angles d’approche courts pour ouvrir la discussion avec cette structure, en t’appuyant sur ce que des structures proches ont fait ou demandé, et sur nos références. Une ligne par angle. N’invente aucun fait sur la structure.\n\nDonnées :\n'+JSON.stringify(data));
    s.veille=Object.assign({},s.veille,{angles:r.trim(),date:today()});log('veille','structure',s.id);commit()}catch(e){iaFail(e)}
}

/* =================== Actions =================== */
const A={
  reload(){location.reload()},
  async resetPw(){const e=(document.getElementById('l-email')||{}).value||'';if(!e){AUTH.msg='Saisis d’abord ton e-mail, puis touche « Mot de passe oublié ».';render();return}try{await Cloud.reset(e);AUTH.email=e;AUTH.msg='Un e-mail de réinitialisation vient de partir vers '+e+'.';render()}catch(x){AUTH.email=e;AUTH.msg='Envoi impossible : vérifie l’adresse.';render()}},
  rmMember(d){if(!isAdmin())return;const m=Object.assign({},S.equipe.membres);const x=m[d.v];confirmBox('Retirer '+((x&&x.full)||d.v)+' de l’équipe ? Ses fiches restent, il ne pourra plus se connecter au CRM.','Retirer',async()=>{delete m[d.v];try{await Cloud.setDoc('config/equipe',{membres:m});closeSheet();toast('Membre retiré. Pense à supprimer son compte dans la console Firebase.')}catch(e){toast('Modification refusée.')}})},
  loadDemo(){if(!isAdmin())return;confirmBox('Charger une vingtaine de fiches d’exemple fictives pour toute l’équipe ?','Charger',()=>{const d=window.NALISSE_DEMO(today,addDays);
    ['structures','contacts','echanges','rappels','projets','campagnes','mails'].forEach(k=>d[k].forEach(o=>{o._demo=true;S[k].push(o)}));d.journal.forEach(j=>{j._demo=true;S.journal.push(j)});closeSheet();commit();toast('Exemples chargés.')})},
  tour(){U.tour=0;tourSheet()}, tourNext(){U.tour++;tourSheet()}, tourPrev(){U.tour--;tourSheet()},
  tourEnd(){S.toured[S.me]=true;S.seen[S.me]=APP_VERSION;Store.save();closeSheet()},
  async forceUpdate(){toast('Mise à jour…');try{if(window.caches){const k=await caches.keys();await Promise.all(k.map(x=>caches.delete(x)))}if(navigator.serviceWorker){const r=await navigator.serviceWorker.getRegistrations();await Promise.all(r.map(x=>x.update().catch(()=>{})))}}catch(e){}setTimeout(()=>location.reload(),400)},
  shareB(d,el){S.shareBadges[S.me]=el.checked;Store.save()},
  logout(){U.pres=false;U.stack=[];U.view='accueil';Cloud.signOut()},
  go(d){go(d.view)},
  back(){U.stack.pop();render()},
  open(d){openD(d.type,d.id)},
  pres(){U.pres=!U.pres;A.rClear();go(U.pres?'rdv':'accueil')},
  close(){closeSheet()},
  yes(){const f=YES;YES=null;if(f)f()},
  mic(d,el){Dict.toggle(d.target,el)},
  dictstop(){Dict.stop()},
  random(){randomPick()},
  take(d){const c=byId(S.contacts,d.id);c.attribue=S.me;Store.save();openD('contact',d.id)},
  carnet(d){U.carnet=d.v;render()},
  newContact(d){editContact(null,d.struct)}, editContact(d){editContact(d.id)},
  newStruct(){editStruct()}, editStruct(d){editStruct(d.id)},
  newProjet(d){editProjet(null,d.struct)}, editProjet(d){editProjet(d.id)},
  newRef(){editRef()}, editRef(d){editRef(d.id)},
  newEx(d){exForm(d.id)}, newRappel(d){rappelForm(d.id)},
  formDelete(){if(FORM&&FORM.onDelete)FORM.onDelete()},
  formPhoto(){pickImage(async f=>{FORM.photo=await shrink(f,480,.75);const p=document.getElementById('f-photoprev');if(p){p.src=FORM.photo;p.hidden=false}})},
  scanCard(){pickImage(f=>iaScanCard(f))},
  segpick(d,el){const box=el.parentElement;box.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b===el));const h=document.getElementById('f-'+d.k);if(h)h.value=d.v;
    if(d.k==='suite')['one','none'].forEach(k=>{const x=document.getElementById('x-'+k);if(x)x.hidden=d.v!==k});if(d.k==='res'||d.k==='ryt')renderSeq();if(d.k==='suite'){const w=document.getElementById('x-seq-wrap');if(w)w.hidden=d.v!=='seq'}},
  addTag(d){const el=document.getElementById(d.target);const cur=el.value.split(',').map(x=>x.trim()).filter(Boolean);if(!cur.includes(d.v))cur.push(d.v);el.value=cur.join(', ')},
  won(d){const c=byId(S.contacts,d.id);c.statut='Client';c.etape=5;delete c.pasMaintenant;log('won','contact',c.id);commit();confetti();toast('Bravo ! '+cname(c)+' rejoint les clients. Un arbre pousse dans le jardin.')},
  setRythme(d){const c=byId(S.contacts,d.id);c.rythme=d.v;commit();toast('Rythme '+d.v.toLowerCase()+' : appliqué au prochain échange noté.')},
  parcoursHelp(){sheet(`<h2>Comment marche le parcours</h2><ol class="stack" style="padding-left:20px;margin:0">
   <li><strong>Il avance tout seul.</strong> Quand tu notes un échange, la fiche passe à « Premier contact » ou « Échange ». Coche « ressource » ou « proposition » dans l’échange pour aller plus loin.</li>
   <li><strong>Tu peux corriger.</strong> Touche une étape pour y placer la fiche. « Client » déclenche la petite fête.</li>
   <li><strong>Le rythme règle les relances.</strong> Tranquille, régulier ou soutenu : après chaque échange, l’appli propose les relances à ce rythme, et tu décoches ce que tu ne veux pas.</li>
   <li><strong>Les relances arrivent à l’accueil</strong> dans « Ta semaine », uniquement celles des 7 jours.</li>
   <li><strong>Pause.</strong> « Mettre en pause » garde la fiche au chaud avec un motif, et prévoit des nouvelles dans six mois.</li></ol><button class="btn primary" data-act="close">Compris</button>`)},
  etape(d){const c=byId(S.contacts,d.id);const v=+d.v;if(v===5&&c.statut!=='Client'){A.won(d);return}c.etape=v;log('edit','contact',c.id);commit()},
  pasMaintenant(d){const c=byId(S.contacts,d.id);if(c.pasMaintenant){delete c.pasMaintenant;commit();return}
    sheet(`<h2>Mettre en pause</h2><p class="muted">On met le parcours en pause, sans le perdre de vue.</p><div class="list">${['Pas de budget cette année','Projet reporté','Déjà un prestataire','Pas le bon interlocuteur','Autre raison'].map(r=>`<button class="row" data-act="pmSet" data-id="${c.id}" data-v="${esc(r)}"><span class="rmain"><strong>${esc(r)}</strong></span></button>`).join('')}</div>`)},
  pmSet(d){const c=byId(S.contacts,d.id);c.pasMaintenant=d.v;S.rappels.push({id:uid(),contactId:c.id,date:addDays(today(),180),mode:'E-mail',note:'Reprendre des nouvelles ('+d.v.toLowerCase()+')',owner:c.attribue||S.me,done:false});closeSheet();commit();toast('En pause. Un petit rappel est prévu dans six mois.')},
  rdone(d){const r=byId(S.rappels,d.id);if(r){r.done=true;r.doneBy=S.me}commit();toast('Bien joué.')},
  rlater(d){const r=byId(S.rappels,d.id);if(r)r.date=addDays(today(),7);commit();toast('Reporté d’une semaine.')},
  qfield(d){quickField(d.id,d.k,d.l)},
  tel(d){if(!d.v){toast('Pas de numéro sur la fiche.');return}sheet(`<h2>Appeler</h2><p style="font-size:1.4rem;font-weight:700">${esc(d.v)}</p><div class="rowflex"><a class="btn primary" href="tel:${esc(d.v.replace(/\s/g,''))}">${ic('phone',18)}Lancer l’appel</a><button class="btn" data-act="close">Fermer</button></div>`)},
  mailto(d){if(!d.v){toast('Pas d’e-mail sur la fiche.');return}sheet(`<h2>Écrire</h2><p style="font-weight:700;overflow-wrap:anywhere">${esc(d.v)}</p><div class="rowflex"><a class="btn primary" href="mailto:${esc(d.v)}">${ic('mail',18)}Ouvrir la messagerie</a><button class="btn" data-act="close">Fermer</button></div>`)},
  fRel(d){U.fRel=d.v;render()}, fMine(){U.fMine=!U.fMine;render()}, fCur(){U.fCur=!U.fCur;render()}, fDue(){U.fDue=!U.fDue;render()},
  fType(d){U.fType=d.v;render()}, fFav(){U.fFav=!U.fFav;render()},
  moreFilters(){moreFilters()}, setF(d){U[d.k]=d.v;render();moreFilters()},
  refFilters(){refFilters()}, rExp(d){U.rExp=d.v;render()}, pMetier(d){U.pMetier=d.v;render()},
  rClear(){Object.assign(U,{rExp:'',rCat:'',rTheme:'',rAct:'',rLieu:'',rEch:'',rq:'',fOutil:'',fFav:false})},
  rReset(){A.rClear();render()},
  fExp(d){A.rClear();U.rExp=d.v;U.view='references';U.stack=[];render();scrollTo(0,0)},
  fOutil(d){A.rClear();U.fOutil=d.v;U.view='references';U.stack=[];render();scrollTo(0,0)},
  fav(d){const f=S.favs[S.me]||(S.favs[S.me]=[]);const i=f.indexOf(d.id);i<0?f.push(d.id):f.splice(i,1);commit()},
  partner(d){const c=byId(S.contacts,d.id);sheet(`<div class="rowflex" style="flex-wrap:nowrap">${avatar(c,cname(c),'xl',RELC.Partenaire)}<div class="grow"><h2>${esc(cname(c))}</h2><p class="muted">${esc([c.metier||c.fonction,structNames(c)].filter(Boolean).join(' · '))}</p></div></div>
    <dl class="coords">${[['phone',c.tel1],['mail',c.email]].filter(x=>x[1]).map(([i,v])=>`<div><dt>${ic(i,18)}</dt><dd>${esc(v)}</dd></div>`).join('')||'<p class="muted">Coordonnées à compléter.</p>'}</dl>${c.notes?`<p class="small">${esc(c.notes)}</p>`:''}<button class="btn" data-act="close">Fermer</button>`)},
  shareCard(){if(!myCard()){A.editCarte();return}sheet(cardBlock()+'<button class="btn" data-act="close">Fermer</button>')},
  tlUser(d){U.tlUser=d.v;render()},
  clearReunion(){confirmBox('Vider l’ordre du jour ? Les échanges restent sur les fiches.','Vider',()=>{S.echanges.forEach(e=>{if(e.reunion)e.archive=true});closeSheet();commit()})},
  editCarte(){const u=user(S.me);const k=S.cartes[S.me]||{prenom:u.full.split(' ')[0],nom:u.full.split(' ').slice(1).join(' '),fonction:u.role};openForm('Ma carte de visite',[['prenom','Prénom','text'],['nom','Nom','text'],['fonction','Fonction','text'],['tel','Téléphone','tel'],['email','E-mail','email'],['site','Site internet','text']],k,v=>{S.cartes[S.me]=v})},
  editVeille(d){veilleForm(d.id)}, anglesIA(d){iaAngles(d.id)}, veilleWeb(d){confirmBox('Lancer une veille web sur cette structure ? Environ 0,15 $ de recherche.','Lancer',()=>{closeSheet();iaVeille(d.id)})}, prepContact(d){iaPrepContact(d.id)},
  pstat(d){const p=byId(S.projets,d.id);p.statut=PSTAT[+d.v];log('edit','projet',p.id);commit()},
  pnote(d){sheet(`<h2>Note de projet</h2><form id="pnform" data-id="${d.id}" novalidate><div class="withmic"><textarea id="pn-t" rows="5"></textarea>${micBtn('pn-t')}</div><div class="rowflex"><button class="btn primary" type="submit">Enregistrer</button><button class="btn" type="button" data-act="close">Annuler</button></div></form>`)},
  pphoto(d){pickImage(async f=>{const ph=await shrink(f,1000,.55);const p=byId(S.projets,d.id);p.notes.push({id:uid(),date:today(),auteur:S.me,texte:'',photo:ph});log('note','projet',p.id);commit();
    if(CAP.sample&&CAP.images){sheet(`<h2>Photo ajoutée</h2><p class="muted">Veux-tu transcrire le texte de la photo ?</p><div class="rowflex"><button class="btn primary" data-act="ptrans" data-id="${p.id}">${ic('spark',16)}Transcrire (IA)</button><button class="btn" data-act="close">Non merci</button></div>`)}})},
  async ptrans(d){const p=byId(S.projets,d.id);const n=p.notes[p.notes.length-1];closeSheet();toast('Transcription…');try{n.texte=await iaTranscribe(n.photo);commit()}catch(e){iaFail(e)}},
  exPhoto(){if(EXPH.length>=3){toast('Trois photos maximum par échange.');return}pickImage(async f=>{const ph=await shrink(f,1000,.55);EXPH.push(ph);const box=document.getElementById('x-photos');if(box)box.innerHTML=EXPH.map((p,i)=>`<img src="${p}" alt="Photo ${i+1}">`).join('')+(CAP.sample&&CAP.images?`<button type="button" class="btn small soft" data-act="exTrans">${ic('spark',16)}Transcrire en texte</button>`:'')})},
  async exTrans(d,el){if(!EXPH.length)return;el.disabled=true;el.textContent='Transcription…';try{const t=await iaTranscribe(EXPH[EXPH.length-1]);const ta=document.getElementById('x-txt');ta.value=(ta.value?ta.value+'\n\n':'')+t;toast('Texte ajouté au compte-rendu.')}catch(e){iaFail(e)}el.remove()},
  exFormat(){iaFormat()},
  zoom(d,el){sheet(`<img src="${el.src}" alt="" style="width:100%;border-radius:16px"><button class="btn" data-act="close">Fermer</button>`)},
  exportSeg(){exportCsv(contactList(),'contacts-segment.csv')},
  /* emailing */
  mailNew(){U.mail=newDraft();U.mailStep=1;render()},
  mailOpen(d){const k=byId(S.campagnes,d.id);U.mail=JSON.parse(JSON.stringify(k.draft||newDraft()));if(!U.mail.seg.inc)U.mail.seg=SEGDEF();U.mail.id=k.id;U.mailStep=2;render()},
  mailClose(){U.mail=null;render()},
  mailStep(d){syncMail();U.mailStep=+d.v;render();scrollTo(0,0)},
  crit(d){syncMail();const sg=U.mail.seg,k=d.k,v=d.v;const i=sg.inc[k].indexOf(v),e=sg.exc[k].indexOf(v);
    if(i>=0){sg.inc[k].splice(i,1);sg.exc[k].push(v)}else if(e>=0){sg.exc[k].splice(e,1)}else sg.inc[k].push(v);const y=scrollY;render();scrollTo(0,y)},
  segCur(){syncMail();U.mail.seg.cur=!U.mail.seg.cur;const y=scrollY;render();scrollTo(0,y)},
  segOff(d){const o=U.mail.seg.off||(U.mail.seg.off=[]);const i=o.indexOf(d.id);i<0?o.push(d.id):o.splice(i,1);const y=scrollY;render();scrollTo(0,y)},
  exportMailSeg(){exportCsv(segList(U.mail.seg),'destinataires.csv')},
  addBlk(d){syncMail();const b={img:{t:'img',src:''},title:{t:'title',text:'Un titre',color:'#2A2433'},text:{t:'text',html:'Votre texte'},btn:{t:'btn',label:'En savoir plus',url:'https://nalisse.com',color:'#1F7A72'}}[d.v];U.mail.blocks.push(b);render()},
  blkUp(d){syncMail();const i=+d.v,B=U.mail.blocks;[B[i-1],B[i]]=[B[i],B[i-1]];render()},
  blkDown(d){syncMail();const i=+d.v,B=U.mail.blocks;[B[i+1],B[i]]=[B[i],B[i+1]];render()},
  blkDel(d){syncMail();U.mail.blocks.splice(+d.v,1);render()},
  blkImg(d){pickImage(async f=>{syncMail();U.mail.blocks[+d.v].src=await shrink(f,1200,.72);render()})},
  blkColor(d){const b=U.mail.blocks[+d.v];if(d.k==='sel'){document.execCommand('styleWithCSS',false,true);document.execCommand('foreColor',false,d.c);syncMail();updPrev();return}syncMail();b[d.k]=d.c;render()},
  rteBold(){document.execCommand('bold');syncMail();updPrev()},
  mailSave(){syncMail();const m=U.mail;let k=byId(S.campagnes,m.id);if(!k){k={id:m.id,nom:m.nom,date:today(),statut:'Brouillon',segment:'Segment personnalisé',dest:segList(m.seg).length,ouv:0,clics:0};S.campagnes.push(k)}k.nom=m.nom;k.dest=segList(m.seg).length;k.draft=JSON.parse(JSON.stringify(m));Store.save();toast('Brouillon enregistré.')},
  mailCopy(){syncMail();const h=mailHtml(U.mail,false);const fb=()=>sheet(`<h2>Code du mail</h2><p class="small muted">Sélectionne tout et copie.</p><textarea rows="10" readonly>${esc(h)}</textarea><button class="btn" data-act="close">Fermer</button>`);try{navigator.clipboard.writeText(h).then(()=>toast('Code du mail copié.'),fb)}catch(e){fb()}},
  /* données */
  wipe(){if(!isAdmin())return;confirmBox('Effacer toutes les fiches d’exemple ? Les vraies fiches ne sont pas touchées.','Effacer',()=>{['structures','contacts','echanges','rappels','projets','campagnes','mails'].forEach(k=>{S[k]=S[k].filter(o=>!o._demo)});
    S.journal.filter(j=>j._demo&&j.jid).forEach(j=>Cloud.del('journal',j.jid));S.journal=S.journal.filter(j=>!j._demo);closeSheet();commit();toast('Exemples effacés.')})},
  downloadBackup(){const data=JSON.stringify({date:new Date().toISOString(),contacts:S.contacts,structures:S.structures,echanges:S.echanges,rappels:S.rappels,projets:S.projets,campagnes:S.campagnes},null,1);saveFile('sauvegarde-crm-nalisse-'+today()+'.json',data,'application/json')},
};
function syncMail(){const m=U.mail;if(!m)return;const n=document.getElementById('m-nom');if(n)m.nom=n.value;const fr=document.getElementById('m-from');if(fr){m.from=fr.value;S.sender=fr.value}
  document.querySelectorAll('[data-blk]').forEach(el=>{m.blocks[+el.dataset.blk][el.dataset.k]=el.value});
  document.querySelectorAll('[data-rte]').forEach(el=>{m.blocks[+el.dataset.rte].html=cleanHtml(el.innerHTML)})}
function updPrev(){const p=document.getElementById('mailprev');if(p&&U.mail)p.innerHTML=mailHtml(U.mail,true)}

document.addEventListener('click',e=>{
  if(e.target.id==='sheet'){closeSheet();return}
  const el=e.target.closest('[data-act]');if(!el)return;
  const f=A[el.dataset.act];if(f){if(el.tagName==='A')return;if(el.tagName!=='INPUT')e.preventDefault();f(el.dataset,el)}
});
document.addEventListener('mousedown',e=>{if(e.target.closest('[data-act=blkColor],[data-act=rteBold]'))e.preventDefault()});
document.addEventListener('submit',e=>{
  e.preventDefault();const f=e.target;const g=x=>document.getElementById(x);
  if(f.id==='genform'){const v=collect();if(FORM.onSave(v)===false)return;closeSheet();commit();toast('Enregistré.')}
  else if(f.id==='exform')saveEx(f);
  else if(f.id==='rform'){const c=byId(S.contacts,f.dataset.id);S.rappels.push({id:uid(),contactId:c.id,date:g('r-date').value||addDays(today(),7),mode:g('f-rmode').value,note:g('r-note').value.trim(),owner:c.attribue||S.me,done:false});closeSheet();commit();toast('Relance programmée.')}
  else if(f.id==='qform'){const c=byId(S.contacts,f.dataset.id);c[f.dataset.k]=g('q-v').value.trim();log('edit','contact',c.id);closeSheet();commit()}
  else if(f.id==='vform'){const s=byId(S.structures,f.dataset.id);s.realise=g('v-real').value.trim();s.besoins=g('v-bes').value.trim();s.veille=Object.assign({},s.veille,{annonce:g('v-ann').value.trim(),angles:g('v-ang').value.trim(),date:today()});log('veille','structure',s.id);closeSheet();commit()}
  else if(f.id==='pnform'){const p=byId(S.projets,f.dataset.id);const t=g('pn-t').value.trim();if(!t)return;p.notes.push({id:uid(),date:today(),auteur:S.me,texte:t});log('note','projet',p.id);closeSheet();commit()}
  else if(f.id==='loginform'){const em=g('l-email').value.trim(),pw=g('l-pw').value;AUTH.email=em;if(!em||!pw){AUTH.msg='Saisis ton e-mail et ton mot de passe.';render();return}AUTH.msg='';
    Cloud.signIn(em,pw).catch(x=>{const c=String(x&&x.code);AUTH.msg=c.includes('invalid-credential')||c.includes('wrong-password')||c.includes('user-not-found')?'E-mail ou mot de passe incorrect.':c.includes('too-many')?'Trop d’essais, patiente quelques minutes.':'Connexion impossible : '+c;render()})}
  else if(f.id==='setupform'){const nom=g('s-nom').value.trim();if(!nom){toast('Indique ton prénom.');return}const em=Cloud.email();
    Cloud.setDoc('config/equipe',{membres:{[em]:{id:slug(nom),nom,full:g('s-full').value.trim()||nom,role:g('s-role').value.trim(),admin:true}}}).catch(x=>toast('Création refusée : '+(x&&x.code)))}
  else if(f.id==='memberform'){const em=g('m-email').value.trim().toLowerCase(),nom=g('m-nom').value.trim();if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)||!nom){toast('Indique un e-mail valide et un prénom.');return}
    const m=Object.assign({},S.equipe.membres);if(m[em]){toast('Cette adresse est déjà dans l’équipe.');return}let id=slug(nom);const ids=Object.values(m).map(x=>x.id);let k=2;while(ids.includes(id))id=slug(nom)+'-'+(k++);
    m[em]={id,nom,full:g('m-full').value.trim()||nom,role:g('m-role').value.trim(),admin:g('m-admin').checked};Cloud.setDoc('config/equipe',{membres:m}).then(()=>toast(nom+' ajouté à l’équipe.')).catch(x=>toast('Ajout refusé : '+(x&&x.code)))}
  else if(f.id==='restform'){try{const o=JSON.parse(g('rs').value);if(!o||!Array.isArray(o.contacts))throw 0;const me=S.me;S=o;S.me=me;closeSheet();commit();toast('Sauvegarde restaurée.')}catch(x){toast('Ce texte n’est pas une sauvegarde valide.')}}
});
document.addEventListener('input',e=>{const t=e.target;
  if(t.id==='rq'){U.rq=t.value;const g=document.getElementById('refgrid');if(g)g.innerHTML=refGrid();return}
  if(t.id==='q'){U.q=t.value;const r=document.getElementById('results');if(r)r.innerHTML=resultsHtml();return}
  if(t.id==='x-date')renderSeq();
  if(t.dataset.blk||t.dataset.rte||t.id==='m-nom'){syncMail();updPrev()}
});
document.addEventListener('focusout',e=>{if(RDIRTY&&app.contains(e.target))setTimeout(()=>{if(RDIRTY)scheduleRender()},200)});
document.addEventListener('paste',e=>{const t=e.target.closest&&e.target.closest('[data-rte]');if(!t)return;e.preventDefault();const txt=(e.clipboardData||window.clipboardData).getData('text/plain');document.execCommand('insertText',false,txt)});
document.addEventListener('change',e=>{
  const t=e.target;
  if(t.id==='filepick'){const f=t.files&&t.files[0];if(f&&PICK){const fn=PICK;PICK=null;fn(f)}return}
  if(t.dataset.chg==='rf'){U[t.dataset.k]=t.value;render();refFilters()}
  else if(t.dataset.chg==='segDept'){U.mail.seg.dept=t.value;render()}
  else if(t.dataset.chg==='segTag'){U.mail.seg.tag=t.value;render()}
});
addEventListener('hashchange',()=>{const v=location.hash.slice(1);if(S.me&&v&&v!==U.view&&VIEWS[v])go(v)});
(function start(){const v=location.hash.slice(1);if(v&&VIEWS_CRM.includes(v))U.view=v;render();Dict.init();boot();
  if('serviceWorker' in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(()=>{});
})();
