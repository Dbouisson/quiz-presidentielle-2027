{
const DATA = window.LOIS;
const FAM = {
 LFI:{n:"La France insoumise",b:"G",c:"#c8102e"},
 GDR:{n:"Communistes et ultramarins (GDR)",b:"G",c:"#9b1b30"},
 ECO:{n:"Écologistes",b:"G",c:"#3aa655"},
 SOC:{n:"Socialistes",b:"G",c:"#e0487f"},
 LIOT:{n:"LIOT (indépendants)",b:"M",c:"#d9a514"},
 REN:{n:"Renaissance / EPR (macronistes)",b:"M",c:"#f0a400"},
 DEM:{n:"MoDem",b:"M",c:"#ee7b1a"},
 HOR:{n:"Horizons",b:"M",c:"#2e8bc0"},
 LR:{n:"LR / Droite républicaine",b:"D",c:"#1f4fa8"},
 UDR:{n:"UDR (Ciotti)",b:"D",c:"#3a3f7a"},
 RN:{n:"Rassemblement national",b:"D",c:"#16224d"}
};
const ORDER = Object.keys(FAM);
const BLOC = {G:"Gauche",M:"Centre",D:"Droite"};
const POSL = {P:"Pour",C:"Contre",A:"Abstention",N:"Absent"};
const LEGL = {16:"16e législature (2022-2024)",17:"17e législature (depuis 2024)"};
const app = document.getElementById('app');
const esc = s => String(s).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
let S = {phase:'start', mode:'lois', count:10, k:3, ids:[], i:0, votes:{}};
const CANDS = window.CANDS;
const PROPS = CANDS.flatMap(c=>c.props.map((p,j)=>({id:c.id+'-'+j,c:c.id,t:p.t,q:p.q,src:p.src,date:p.date})));
const UPDATED = window.UPDATED;
const REPO = 'https://github.com/Dbouisson/quiz-presidentielle-2027';
const report = (title, body) => `${REPO}/issues/new?title=${encodeURIComponent(title)}&body=${encodeURIComponent(body+'\n\nCe qui est faux :\n\nSource qui le montre (lien) :\n')}`;
const host = u => { try { return new URL(u).hostname.replace(/^www\./,''); } catch(e){ return 'source'; } };
const cand = id => CANDS.find(c=>c.id===id);
const prop = id => PROPS.find(p=>p.id===id);

function shuffle(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
const byId = id => DATA.find(d=>d.id===id);

function render(){
  if(S.phase==='start') renderStart();
  else if(S.mode==='cand') (S.phase==='q'?renderCQ():renderCEnd());
  else if(S.phase==='q') renderQ();
  else renderEnd();
  window.scrollTo({top:0});
}

function bindTabs(){document.getElementById('tab-lois').onclick=()=>{S.mode='lois';renderStart()};document.getElementById('tab-cand').onclick=()=>{S.mode='cand';renderStart()}}
function renderStart(){
  if(S.mode==='cand') return renderCStart();
  const opts=[5,10,15,20,25,30];
  app.innerHTML = `<div class="tabs" role="tablist"><button role="tab" id="tab-lois" aria-selected="${S.mode==='lois'}">Les lois votées</button><button role="tab" id="tab-cand" aria-selected="${S.mode==='cand'}">Les candidats 2027</button></div><div class="grid"><div>
    <h1>Et toi, qu'aurais-tu voté ?</h1>
    <p class="lead">${DATA.length} lois votées à l'Assemblée nationale depuis 2022, tirées au hasard. Tu votes pour ou contre, puis tu découvres comment chaque groupe a réellement voté. À la fin, tu vois de quels groupes tu es le plus proche.</p>
    <p style="margin-top:24px;font-weight:600">Combien de questions ?</p>
    <div class="counts" role="group" aria-label="Nombre de questions">${opts.map(n=>`<button id="n${n}" aria-pressed="${n===S.count}" data-n="${n}">${n}</button>`).join('')}</div>
    <button class="go" id="start">Commencer</button>
    <p class="note" style="color:var(--ink)"><strong>Tu repères une erreur ?</strong> Merci de la signaler : un lien est proposé sous chaque réponse, ou <a href="${REPO}/issues/new">ici</a>. Chaque correction est publique.</p>
    <p class="note">Sélection automatique, sans choix éditorial : parmi les lois votées en scrutin public sur l'ensemble du texte depuis juin 2022 (hors ratifications de traités), le dernier vote de chaque texte, puis les 100 votes qui ont réuni le plus de députés. <a href="methode.html">Voir la méthode</a>.</p>
  </div><div><div class="fig" id="fig"></div>
  <div class="legend"><span style="--c:var(--pour)">Pour</span><span style="--c:var(--contre)">Contre</span><span style="--c:var(--abst)">Abstention</span><span style="--c:var(--abs)">Absent</span></div><p class="note" style="text-align:center;margin:0 auto">Exemple : vote final sur l'aide à mourir, 15 juillet 2026</p></div></div>`;
  drawHemi(document.getElementById('fig'), byId('17:8280'));bindTabs();
  app.querySelectorAll('.counts button').forEach(b=>b.onclick=()=>{S.count=+b.dataset.n;renderStart()});
  document.getElementById('start').onclick=()=>{S={phase:'q',mode:'lois',k:S.k,count:S.count,ids:shuffle(DATA.map(d=>d.id)).slice(0,S.count),i:0,votes:{}};render()};
}

function renderQ(){
  const d = byId(S.ids[S.i]); const v = S.votes[d.id]; const done = v!==undefined;
  const n = S.ids.length;
  const groups = ORDER.filter(f=>d.groups[f]);
  app.innerHTML = `<div class="bar"><span>Question ${S.i+1} / ${n}</span><div class="prog"><i style="width:${(S.i+(done?1:0))/n*100}%"></i></div></div>
  <div class="grid"><div>
    <div class="meta">${d.theme?`<span class="chip t">${esc(d.theme)}</span>`:''}<span class="chip">${esc(d.date)}</span>${d.lec?`<span class="chip">${esc(d.lec)}</span>`:''}<span class="chip">${d.leg}e législature</span></div>
    <h2 style="font-size:clamp(22px,2.6vw,30px)">${esc(d.q)}</h2>
    <p class="srcbar">Intitulé officiel du texte · <a href="${esc(d.dossier||d.scrutin)}" target="_blank" rel="noopener">${d.dossier?'Dossier législatif':'Fiche du scrutin'} (Assemblée nationale)</a></p>
    ${!done ? `<div class="vote"><button class="p" id="vp">${d.censure?'Je censure':'Je vote pour'}</button><button class="c" id="vc">${d.censure?'Je ne censure pas':'Je vote contre'}</button></div><button class="skip" id="vs">Je ne sais pas, passer</button>`
    : `<div class="mine"><span class="res">Ton vote</span><b style="background:${v==='S'?'var(--mute)':v==='P'?'var(--pour)':'var(--contre)'}">${v==='S'?'Passé':POSL[v]}</b></div>
       <p class="res" style="margin-top:14px">Résultat : <strong style="color:var(--ink)">${d.res==='ADOPTÉ'?'Adopté':'Rejeté'}</strong> — ${d.censure?`${d.pour} voix pour la censure, il en fallait 287`:`${d.pour} pour, ${d.contre} contre, ${d.abst} abstentions`}</p>
       <button class="next" id="nx">${S.i+1<n?'Question suivante':'Voir mon résultat'}</button>`}
  </div><div>
    <div class="fig" id="fig">${done?'':'<div class="ph" style="position:absolute;inset:0">Vote d\'abord : l\'hémicycle s\'affichera ensuite.</div>'}</div>
    ${done?`<div class="legend"><span style="--c:var(--pour)">Pour</span><span style="--c:var(--contre)">Contre</span><span style="--c:var(--abst)">Abstention</span><span style="--c:var(--abs)">Absent ou non votant (approx.)</span></div>
    <ul class="gl">${groups.map(f=>{const g=d.groups[f];return `<li style="--fc:${FAM[f].c}"><span class="sw"></span><span>${esc(FAM[f].n)}<em>${g.pos==='N'?'n\'a pas pris part au vote':`${g.p} pour · ${g.c} contre · ${g.a} abst.`}</em></span><span>${(v==='P'||v==='C')&&g.pos===v?'<span class="eq" title="Même position que toi">✓ </span>':''}<span class="pos ${g.pos}">${POSL[g.pos]}</span></span></li>`}).join('')}</ul>
    ${d.censure?'<p class="src">Pour une motion de censure, seuls les votes « pour » sont comptés : les députés qui ne la votent pas sont comptés ici comme « contre ».</p>':''}
    <p class="src">Source des votes : <a href="${esc(d.scrutin)}" target="_blank" rel="noopener">scrutin public n° ${d.n}, Assemblée nationale</a> (relevé aussi sur <a href="https://datan.fr/votes/legislature-${d.leg}/vote_${d.n}" target="_blank" rel="noopener">Datan</a>). Effectifs des groupes approximatifs pour les absents.</p>
    <p class="src"><a href="${report('Erreur – loi scrutin n° '+d.n, 'Question : '+d.q+'\nScrutin : '+d.scrutin)}" target="_blank" rel="noopener">Une erreur sur cette question ? Signale-la</a></p>`:''}
  </div></div>`;
  if(done){drawHemi(document.getElementById('fig'),d);document.getElementById('nx').onclick=()=>{S.i++;if(S.i>=n)S.phase='end';render()}}
  else{const set=x=>{S.votes[d.id]=x;renderQ()};
    document.getElementById('vp').onclick=()=>set('P');document.getElementById('vc').onclick=()=>set('C');document.getElementById('vs').onclick=()=>set('S')}
}


function renderCStart(){
  const opts=[[2,'2'],[3,'3'],[5,'5'],[8,'Toutes (8)']];
  const tot=k=>CANDS.reduce((s,c)=>s+Math.min(k,c.props.length),0);
  app.innerHTML = `<div class="tabs" role="tablist"><button role="tab" id="tab-lois" aria-selected="${S.mode==='lois'}">Les lois votées</button><button role="tab" id="tab-cand" aria-selected="${S.mode==='cand'}">Les candidats 2027</button></div><div class="grid"><div>
    <h1>De quel candidat es-tu le plus proche ?</h1>
    <p class="lead">${PROPS.length} propositions de ${CANDS.length} candidats déclarés à la présidentielle de 2027. Le nom du candidat est caché : tu dis si tu es d'accord, puis on te révèle qui propose quoi.</p>
    <p style="margin-top:24px;font-weight:600">Combien de propositions par candidat ?</p>
    <div class="counts" role="group" aria-label="Propositions par candidat">${opts.map(([k,l])=>`<button id="k${k}" aria-pressed="${k===S.k}" data-k="${k}">${l}</button>`).join('')}</div>
    <p class="note" style="margin-top:10px">Soit ${tot(S.k)} questions. Plus il y en a, plus le résultat est fiable.</p>
    <button class="go" id="start">Commencer</button>
    <p class="note" style="color:var(--ink)"><strong>Tu repères une erreur ?</strong> Merci de la signaler : un lien est proposé sous chaque réponse, ou <a href="${REPO}/issues/new">ici</a>. Chaque correction est publique.</p>
    <p class="note">${CANDS.length} candidats déclarés au ${UPDATED}, ayant publié au moins 8 propositions vérifiables, 8 propositions chacun. Chaque proposition est accompagnée d'un extrait exact de sa source, révélé après ta réponse. <a href="methode.html#candidats">Voir la méthode et les candidats non inclus</a>.</p>
  </div><div class="cbox">${CANDS.map(c=>`<span>${esc(c.name)}</span>`).join('')}</div></div>`;
  bindTabs();
  app.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{S.k=+b.dataset.k;renderCStart()});
  document.getElementById('start').onclick=()=>{
    const ids=CANDS.flatMap(c=>shuffle(c.props.map((p,j)=>c.id+'-'+j)).slice(0,S.k));
    S={phase:'q',mode:'cand',k:S.k,count:S.count,ids:shuffle(ids),i:0,votes:{}};render()};
}
function renderCQ(){
  const p=prop(S.ids[S.i]),c=cand(p.c),v=S.votes[p.id],done=v!==undefined,n=S.ids.length;
  app.innerHTML=`<div class="bar"><span>Proposition ${S.i+1} / ${n}</span><div class="prog"><i style="width:${(S.i+(done?1:0))/n*100}%"></i></div></div>
  <div class="grid"><div>
    <div class="meta"><span class="chip t">Présidentielle 2027</span></div>
    <h2>${esc(p.t)}</h2>
    ${!done?`<div class="vote"><button class="p" id="vp">D'accord</button><button class="c" id="vc">Pas d'accord</button></div><button class="skip" id="vs">Je ne sais pas, passer</button>`
    :`<div class="mine"><span class="res">Ta réponse</span><b style="background:${v==='S'?'var(--mute)':v==='P'?'var(--pour)':'var(--contre)'}">${v==='S'?'Passé':v==='P'?"D'accord":"Pas d'accord"}</b></div>
      <button class="next" id="nx">${S.i+1<n?'Proposition suivante':'Voir mon résultat'}</button>`}
  </div><div>${done?`<div class="reveal"><p class="res">Cette proposition est celle de</p><p class="who">${esc(c.name)}</p><p style="font-weight:600">${esc(c.party)}</p><p class="quote">« ${esc(p.q)} »</p><p class="srcbar">Extrait exact de la source · ${p.date?esc(p.date)+' · ':''}<a href="${esc(p.src)}" target="_blank" rel="noopener">${esc(host(p.src))}</a></p><p class="srcbar"><a href="${report('Erreur – proposition de '+c.name, 'Proposition : '+p.t+'\nSource : '+p.src)}" target="_blank" rel="noopener">Une erreur sur cette proposition ? Signale-la</a></p></div>`
    :`<div class="reveal ph"><p>Le nom du candidat s'affichera après ta réponse.</p></div>`}</div></div>`;
  if(done)document.getElementById('nx').onclick=()=>{S.i++;if(S.i>=n)S.phase='end';render()};
  else{const set=x=>{S.votes[p.id]=x;renderCQ()};document.getElementById('vp').onclick=()=>set('P');document.getElementById('vc').onclick=()=>set('C');document.getElementById('vs').onclick=()=>set('S')}
}
function renderCEnd(){
  const r={};for(const id of S.ids){const v=S.votes[id];if(v!=='P'&&v!=='C')continue;const c=prop(id).c;r[c]=r[c]||{ok:0,n:0};r[c].n++;if(v==='P')r[c].ok++}
  const sc=Object.entries(r).map(([c,x])=>({c,ok:x.ok,n:x.n,pct:Math.round(x.ok/x.n*100)})).sort((a,b)=>b.pct-a.pct||b.n-a.n||cand(a.c).name.localeCompare(cand(b.c).name,'fr'));
  const again=()=>{S={phase:'start',mode:'cand',k:S.k,count:S.count,ids:[],i:0,votes:{}};render()};
  if(!sc.length){app.innerHTML=`<h1>Aucune réponse</h1><p class="lead">Tu as passé toutes les propositions.</p><button class="go" id="again">Recommencer</button>`;document.getElementById('again').onclick=again;return}
  const top=sc[0];
  app.innerHTML=`<h1>Ton résultat</h1>
  <p class="lead">Pour chaque candidat : la part de ses propositions avec lesquelles tu es d'accord. Ça ne dit pas si tu soutiens le reste de son programme, et ce n'est pas une consigne de vote.</p>
  <div class="top"><div><p style="font-weight:600">Le candidat dont tu approuves le plus de propositions</p>
    <div class="big">${top.pct} %</div><p style="font-size:20px;font-weight:600;margin-top:6px">${esc(cand(top.c).name)}</p><p class="src">${esc(cand(top.c).party)} · ${top.ok} sur ${top.n}</p>
    ${top.n<3?'<p class="note">Avec moins de 3 propositions par candidat, le classement reste fragile : refais un tour avec plus de questions.</p>':''}
    <button class="go" id="again">Rejouer</button></div>
  <div><ul class="rank">${sc.map(x=>`<li style="--fc:var(--acc)"><span>${esc(cand(x.c).name)}<em>${esc(cand(x.c).party)} · ${x.ok} sur ${x.n}</em></span><span class="tr"><i style="width:${x.pct}%"></i></span><b>${x.pct} %</b></li>`).join('')}</ul></div></div>
  <details><summary>Revoir mes ${S.ids.length} propositions</summary><ul class="hist">${S.ids.map(id=>{const p=prop(id),v=S.votes[id];return `<li><span>${esc(p.t)} <em style="color:var(--mute);font-style:normal">— ${esc(cand(p.c).name)}</em></span><span class="pos ${v==='S'?'N':v}">${v==='S'?'Passé':v==='P'?"D'accord":"Pas d'accord"}</span></li>`}).join('')}</ul></details>`;
  document.getElementById('again').onclick=again;
}

function scores(){
  const r={};ORDER.forEach(f=>r[f]={pts:0,n:0});
  for(const id of S.ids){const v=S.votes[id];if(v!=='P'&&v!=='C')continue;const d=byId(id);
    for(const f of ORDER){const g=d.groups[f];if(!g||g.pos==='N')continue;r[f].n++;r[f].pts+=g.pos===v?1:g.pos==='A'?0.5:0}}
  return ORDER.filter(f=>r[f].n).map(f=>({f,pct:Math.round(r[f].pts/r[f].n*100),n:r[f].n})).sort((a,b)=>b.pct-a.pct);
}

function renderEnd(){
  const sc=scores(); const answered=S.ids.filter(id=>S.votes[id]==='P'||S.votes[id]==='C');
  if(!sc.length){app.innerHTML=`<h1>Aucune réponse</h1><p class="lead">Tu as passé toutes les questions, il n'y a rien à calculer.</p><button class="go" id="again">Recommencer</button>`;document.getElementById('again').onclick=()=>{S.phase='start';render()};return}
  const b={};['G','M','D'].forEach(k=>{const l=sc.filter(x=>FAM[x.f].b===k);b[k]=l.length?Math.round(l.reduce((s,x)=>s+x.pct,0)/l.length):null});
  const top=sc[0];
  app.innerHTML=`<h1>Ton résultat</h1>
  <p class="lead">Calculé sur les ${answered.length} question${answered.length>1?'s':''} où tu as voté pour ou contre. Même position que le groupe = 1 point, groupe abstenu = ½ point, position opposée = 0.</p>
  <div class="top"><div>
    <p style="font-weight:600">Le groupe le plus proche de tes votes</p>
    <div class="big">${top.pct} %</div>
    <p style="font-size:20px;font-weight:600;margin-top:6px">${esc(FAM[top.f].n)}</p>
    <div class="blocs">${['G','M','D'].map(k=>`<div><b>${b[k]===null?'–':b[k]+' %'}</b><span>${BLOC[k]}</span></div>`).join('')}</div>
    <p class="note">Moyenne des groupes de chaque bloc. Gauche : LFI, communistes, écologistes, socialistes. Centre : LIOT, macronistes, MoDem, Horizons. Droite : LR, UDR, RN.</p>
    <button class="go" id="again">Rejouer</button>
  </div><div>
    <ul class="rank">${sc.map(x=>`<li style="--fc:${FAM[x.f].c}"><span>${esc(FAM[x.f].n)}<em>${BLOC[FAM[x.f].b]} · sur ${x.n} vote${x.n>1?'s':''}</em></span><span class="tr"><i style="width:${x.pct}%"></i></span><b>${x.pct} %</b></li>`).join('')}</ul>
  </div></div>
  <details><summary>Revoir mes ${S.ids.length} questions</summary><ul class="hist">${S.ids.map(id=>{const d=byId(id),v=S.votes[id];return `<li><span>${esc(d.q)}</span><span class="pos ${v==='S'?'N':v}">${v==='S'?'Passé':POSL[v]}</span></li>`}).join('')}</ul></details>`;
  document.getElementById('again').onclick=()=>{S={phase:'start',mode:'lois',k:S.k,count:S.count,ids:[],i:0,votes:{}};render()};
}

function drawHemi(box,d){
  const draw=()=>{
    const W=box.clientWidth,H=box.clientHeight; if(!W)return;
    const groups=ORDER.filter(f=>d.groups[f]);
    const total=groups.reduce((s,f)=>s+d.groups[f].size,0);
    const cx=W/2,cy=H-30,R=Math.min(W/2-8,H-36),r0=R*0.42,rows=Math.max(8,Math.round(Math.sqrt(total/5)));
    const seats=[];const dr=(R-r0)/rows;
    const lens=[];let L=0;for(let k=0;k<rows;k++){const rr=r0+dr*(k+.5);lens.push(rr);L+=rr}
    let made=0;lens.forEach((rr,k)=>{let m=k===rows-1?total-made:Math.round(total*rr/L);made+=m;for(let j=0;j<m;j++){const a=Math.PI*(1-(j+.5)/m);seats.push({a,x:cx+rr*Math.cos(a),y:cy-rr*Math.sin(a)})}});
    seats.sort((p,q)=>q.a-p.a);
    const col=[];groups.forEach(f=>{const g=d.groups[f];const n=g.size;const p=g.p,a=g.a,c=g.c;
      const arr=[...Array(p).fill('var(--pour)'),...Array(a).fill('var(--abst)'),...Array(c).fill('var(--contre)')];
      while(arr.length<n)arr.push('var(--abs)');col.push(...arr.slice(0,n))});
    const rad=Math.max(1.4,Math.min(dr*0.42,(Math.PI*R/(total/rows))*0.42));
    let bounds=[],acc=0;groups.forEach(f=>{acc+=d.groups[f].size;bounds.push(acc)});
    let out=seats.map((s,i)=>`<circle cx="${s.x.toFixed(1)}" cy="${s.y.toFixed(1)}" r="${rad.toFixed(2)}" fill="${col[i]||'var(--abs)'}"/>`).join('');
    // outer arc ticks per group
    let start=0,arcs='';groups.forEach((f,gi)=>{const end=bounds[gi];const a1=Math.PI*(1-start/total),a2=Math.PI*(1-end/total);const ro=R+4;
      arcs+=`<path d="M${cx+ro*Math.cos(a1)} ${cy-ro*Math.sin(a1)} A${ro} ${ro} 0 0 1 ${cx+ro*Math.cos(a2)} ${cy-ro*Math.sin(a2)}" stroke="${FAM[f].c}" stroke-width="4" fill="none"/>`;start=end});
    const t=d.censure?'Censure':(d.res==='ADOPTÉ'?'Adopté':'Rejeté');
    box.innerHTML=`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Hémicycle : vote des députés">${arcs}${out}
      <text x="${cx}" y="${cy-r0*0.42}" text-anchor="middle" font-family="Georgia,serif" font-weight="700" font-size="${Math.max(16,r0*0.34)}" fill="var(--ink)">${d.pour} pour</text>
      ${W<520?"":`<text x="${cx}" y="${cy-r0*0.08}" text-anchor="middle" font-size="14" fill="var(--mute)">${d.censure?'motion rejetée':t.toLowerCase()} · ${d.contre} contre</text>`}
      <text x="${cx-R}" y="${H-6}" font-size="12" fill="var(--mute)">Gauche</text><text x="${cx+R}" y="${H-6}" text-anchor="end" font-size="12" fill="var(--mute)">Droite</text></svg>`;
  };
  if(box._ro)box._ro.disconnect();const ro=new ResizeObserver(draw);ro.observe(box);box._ro=ro;draw();
}

function start(data){if(data&&data.phase)S=data;render()}
start({});
}