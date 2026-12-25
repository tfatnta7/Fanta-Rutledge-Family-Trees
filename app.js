(()=>{
const $=s=>document.querySelector(s), stage=$("#stage"), world=$("#world"), panel=$("#panel");
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const safeImg=u=>/^data:image\/(jpeg|png|webp);base64,/.test(u||"")||/^https:\/\//.test(u||"")?u:"";
let overrides={}, people=new Map(), pos={}, view={x:0,y:0,k:1}, size={w:1,h:1};
const TEXT=["name","born","died","line","place","married","job","story","notes","flag"];
let map=null, pins=null;
let migrants=false, selected=null, lineFilter="", spot=null, dockMode="", canEdit=false, fb=null;

function build(){
  people=new Map(FAMILY.map(p=>[p.id,p]));
  for(const [id,o] of Object.entries(overrides)){
    if(o.deleted) people.delete(id);
    else people.set(id,{parents:[],spouse:"",name:"",line:"B",...people.get(id),...o,id});
  }
}
const parentsOf=id=>(people.get(id)?.parents||[]).filter(x=>people.has(x));
const childrenOf=id=>[...people.values()].filter(p=>(p.parents||[]).includes(id)).map(p=>p.id);
const linksOf=p=>[[p?.spouse,p?.spouseStatus],[p?.spouse2,p?.spouse2Status]].filter(l=>l[0]);
const spousesOf=id=>[...new Set([...linksOf(people.get(id)).map(l=>l[0]),...[...people.values()].filter(p=>linksOf(p).some(l=>l[0]===id)).map(p=>p.id)])].filter(x=>x!==id&&people.has(x));
const statusOf=(a,b)=>(linksOf(people.get(a)).find(l=>l[0]===b)||linksOf(people.get(b)).find(l=>l[0]===a)||[])[1]||"";
const siblingsOf=id=>[...new Set(parentsOf(id).flatMap(childrenOf))].filter(x=>x!==id);
function walk(id,next){const seen=new Set(),q=[id];while(q.length){for(const n of next(q.pop()))if(!seen.has(n)&&n!==id){seen.add(n);q.push(n)}}return seen}
// One format everywhere: "1905 – 1990", "b. 1996" for the living, "?" for an unknown year.
const yearOf=d=>+(String(d||"").match(/\d{4}/)||[])[0]||null;
const hasDied=p=>!!p.died||(yearOf(p.born)||9999)<1920;
const oneDate=d=>String(d||"").replace(/^Sept /,"Sep ").replace(/^Deceased$/i,"");
const yr=d=>{const y=yearOf(d);return y?(/^c\./.test(d)?"c. ":"")+y:"?"};
const years=p=>hasDied(p)?`${yr(p.born)} – ${yr(p.died)}`:p.born?`b. ${yr(p.born)}`:"";
const lifeLine=p=>[oneDate(p.born)&&`Born ${oneDate(p.born)}`,oneDate(p.died)&&`Died ${oneDate(p.died)}`].filter(Boolean).join(" · ")||"Dates unknown";
const short=d=>String(d||"").replace(/^[A-Z][a-z]{2} \d{1,2}, /,"");
const initials=n=>n.replace(/^Dr\. /,"").split(/\s+/).map(w=>w[0]).filter(c=>/\p{L}/u.test(c)).slice(0,2).join("");
const avatar=p=>safeImg(p.photo)?`<img class="av" src="${esc(p.photo)}" alt="">`:`<span class="av">${esc(initials(p.name))}</span>`;

// Someone married more than once gets a labelled strip above each spouse, in marriage order.
const STRIP=24, firstName=id=>people.get(id).name.split(" ")[0];
const wed=id=>yearOf(people.get(id).married)||9999;
function strips(u){
  const hub=u.members.find(m=>spousesOf(m).length>1);
  if(!hub)return {};
  const rest=u.members.filter(m=>m!==hub).sort((a,b)=>wed(a)-wed(b)), out={};
  u.members=[hub,...rest];
  rest.forEach((id,i)=>{
    const kids=childrenOf(hub).filter(c=>parentsOf(c).includes(id)).sort((a,b)=>(yearOf(people.get(a).born)||9999)-(yearOf(people.get(b).born)||9999)).map(firstName);
    out[id]=`${["1st","2nd","3rd"][i]||i+1+"th"} marriage${wed(id)<9999?" "+wed(id):""}${kids.length>3?`: ${kids.length} children`:kids.length?`: ${kids.join(", ")}`:""}`;
  });
  return out;
}
// Spouses share one card; dagre ranks the cards so generations line up.
function layout(){
  const unitOf={}, units=[];
  for(const p of people.values()){
    if(unitOf[p.id])continue;
    const members=[p.id,...spousesOf(p.id).filter(s=>!unitOf[s])];
    const u={id:"u"+units.length,members};
    members.forEach(m=>unitOf[m]=u); units.push(u); u.strips=strips(u);
  }
  const g=new dagre.graphlib.Graph({multigraph:true});
  g.setGraph({rankdir:"TB",nodesep:18,ranksep:64,marginx:40,marginy:40});
  g.setDefaultEdgeLabel(()=>({}));
  units.forEach(u=>g.setNode(u.id,{width:230,height:58*u.members.length+STRIP*Object.keys(u.strips).length+2}));
  const edges=[];
  for(const p of people.values()){
    const byUnit=new Map();
    parentsOf(p.id).forEach(q=>byUnit.set(unitOf[q].id,q));
    for(const [from,q] of byUnit){
      const to=unitOf[p.id]; if(from===to.id)continue;
      g.setEdge(from,to.id,{},p.id);
      edges.push({from,to:to.id,child:p.id,parents:parentsOf(p.id).filter(x=>unitOf[x].id===from),un:p.unverified});
    }
  }
  dagre.layout(g);
  return {g,units,edges,unitOf};
}
// Unknown birth years are estimated from relatives, only to decide where a card sits.
function estimateYears(){
  const est=new Map([...people.values()].map(p=>[p.id,yearOf(p.born)]));
  for(let pass=0;pass<12;pass++)for(const p of people.values()){
    if(est.get(p.id))continue;
    const of=ids=>ids.map(i=>est.get(i)).filter(Boolean);
    const sp=of(spousesOf(p.id)),par=of(parentsOf(p.id)),kids=of(childrenOf(p.id)),sib=of(siblingsOf(p.id));
    const y=sp.length?sp[0]:par.length?Math.max(...par)+28:kids.length?Math.min(...kids)-28:sib.length?sib[0]:null;
    if(y)est.set(p.id,Math.min(y,new Date().getFullYear()));
  }
  return est;
}
// Builds a year-to-pixel scale that stretches wherever cards need room, so every card stays on its true year.
let scale=[];
function timeline(g,units,edges){
  const est=estimateYears(),now=new Date().getFullYear();
  const cards=units.map(u=>{const known=u.members.map(m=>est.get(m)).filter(Boolean),n=g.node(u.id);return {u,n,year:known.length?Math.min(...known):now}}).sort((a,b)=>a.year-b.year||a.n.x-b.n.x);
  const first=Math.floor(Math.min(now,...cards.map(c=>c.year))/10)*10,PX=3.4,placed=[];
  scale=[[first,0]];
  for(const c of cards){
    const [ly,lp]=scale[scale.length-1];
    const clear=Math.max(0,...placed.filter(o=>Math.abs(o.n.x-c.n.x)<240).map(o=>o.top+o.n.height+30),...placed.filter(o=>edges.some(e=>e.from===o.u.id&&e.to===c.u.id)).map(o=>o.top+o.n.height+40));
    if(c.year>ly)scale.push([c.year,Math.max(lp+(c.year-ly)*PX,clear)]);
    c.top=Math.max(yAt(c.year),clear);c.n.y=c.top+c.n.height/2;placed.push(c);
  }
  const [ly,lp]=scale[scale.length-1];if(now>ly)scale.push([now,lp+(now-ly)*PX]);
  return Math.max(...cards.map(c=>c.top+c.n.height),yAt(now))+60;
}
// Pulls the cards in from the sides: keeps their left-to-right order, then slides each one
// towards its parents and children wherever there is free room at its height.
function pack(g,units,edges){
  const STEP=244,list=units.map(u=>({id:u.id,n:g.node(u.id)})).sort((a,b)=>a.n.x-b.n.x),x0=list[0]?.n.x||0;
  const beside=(a,b)=>Math.abs(a.n.y-b.n.y)<(a.n.height+b.n.height)/2+14;
  const placed=[];
  for(const c of list){c.near=list.filter(o=>o!==c&&beside(o,c));c.n.x=Math.max(x0+(c.n.x-x0)*.3,...placed.filter(o=>beside(o,c)).map(o=>o.n.x+STEP));placed.push(c)}
  const order=new Map(list.map((c,i)=>[c,i]));
  const kin=new Map(list.map(c=>[c,edges.flatMap(e=>e.from===c.id?[g.node(e.to)]:e.to===c.id?[g.node(e.from)]:[])]));
  for(let pass=0;pass<30;pass++)for(const c of pass%2?list:[...list].reverse()){
    const k=kin.get(c);if(!k.length)continue;
    const want=k.reduce((s,n)=>s+n.x,0)/k.length;
    const lo=Math.max(x0,...c.near.filter(o=>order.get(o)<order.get(c)).map(o=>o.n.x+STEP));
    const hi=Math.min(...c.near.filter(o=>order.get(o)>order.get(c)).map(o=>o.n.x-STEP));
    if(lo<=hi)c.n.x=Math.min(hi,Math.max(lo,want));
  }
  const left=Math.min(...list.map(c=>c.n.x));
  for(const c of list)c.n.x+=145-left;
  return Math.max(...list.map(c=>c.n.x))+145;
}
function yAt(year){
  let i=1;while(i<scale.length-1&&scale[i][0]<year)i++;
  const [a,b]=[scale[i-1],scale[i]||scale[i-1]];
  return b[0]===a[0]?a[1]:a[1]+(b[1]-a[1])*(year-a[0])/(b[0]-a[0]);
}
function drawAxis(){
  const axis=$("#axis");if(!scale.length)return;
  const first=scale[0][0],now=new Date().getFullYear(),at=y=>view.y+yAt(y)*view.k,h=stage.clientHeight;
  let html="",last=-99;
  // When the Fantas crossed the Atlantic.
  // The band covers only the side of the chart where those who migrated sit.
  const side=[...people.values()].filter(p=>p.arrived&&p.line==="F"&&pos[p.id]).map(p=>pos[p.id].x);
  for(const [a,b,t] of [[1865,1870,"⛵ Fantas arrive c. 1865–70"],[1880,1881,"⛵ Antonie arrives 1880"]])
    if(a>=first&&side.length&&(!lineFilter||lineFilter==="F"))html+=`<div class="move" style="top:${at(a)}px;height:${Math.max(3,at(b)-at(a))}px;left:${view.x+(Math.min(...side)-125)*view.k}px;width:${(Math.max(...side)-Math.min(...side)+250)*view.k}px;right:auto"><span>${t}</span></div>`;
  for(let c=Math.floor(first/100)*100;c<=now;c+=100){
    const top=at(Math.max(c,first)),bottom=at(Math.min(c+100,now));
    if(bottom>0&&top<h&&(c/100)%2===0)html+=`<div class="band" style="top:${top}px;height:${bottom-top}px"></div>`;
  }
  for(let y=first;y<now;y+=10){
    const t=at(y);
    if(t-last<34||at(now)-t<22)continue;
    last=t;if(t>-20&&t<h+20)html+=`<div class="tick" style="top:${t}px"><span>${y}</span></div>`;
  }
  axis.innerHTML=html+`<div class="tick today" style="top:${at(now)}px"><span>Today · ${now}</span></div>`;
}
// Each family page holds that family, their partners and everyone descended from them.
const PAGES={F:"fanta",R:"rutledge",BW:"baldwin",S:"swanson"};
const fromHash=()=>Object.keys(PAGES).find(k=>"#"+PAGES[k]===location.hash)||"";
function pageSet(line){
  const core=[...people.values()].filter(p=>p.line===line).map(p=>p.id),set=new Set(core);
  for(const i of core){spousesOf(i).forEach(s=>set.add(s));for(const c of walk(i,childrenOf)){set.add(c);spousesOf(c).forEach(s=>set.add(s))}}
  return set;
}
function render(){
  const all=people;
  if(lineFilter){const set=pageSet(lineFilter);people=new Map([...all].filter(([id])=>set.has(id)))}
  try{draw()}finally{people=all}
  $("#names").innerHTML=[...people.values()].map(p=>`<option value="${esc(label(p))}">`).join("");
}
function setPage(line){
  lineFilter=line;
  document.querySelectorAll("header [data-line]").forEach(x=>x.classList.toggle("on",x.dataset.line===line));
  const hash=line?"#"+PAGES[line]:"";
  if(location.hash!==hash)history.pushState(null,"",hash||location.pathname+location.search);
  const name=line&&PAGES[line][0].toUpperCase()+PAGES[line].slice(1);
  $("#hint").textContent=line?`The ${name} family: relatives, their partners and their descendants. Tap Overview for everyone.`:HINT;
  render();
}
function openPage(line){closeDock();selected=null;spot=null;panel.hidden=true;migrants=false;$("#moves").classList.remove("on");view_("tree");setPage(line);home()}
// The opening view fills the screen at a readable size; drag to see the rest, or press Fit all.
function home(){
  const W=stage.clientWidth,H=stage.clientHeight,top=lineFilter&&innerWidth>=700?70:36;
  const k=Math.min(1.1,Math.max(W/size.w,(H-top)/size.h,innerWidth<700?.55:.5));
  const me=pos[lineFilter?"":"tanner"], mid=me?me.x:size.w/2;
  const x=size.w*k<=W?(W-size.w*k)/2:Math.min(0,Math.max(W-size.w*k,W/2-mid*k));
  const y=size.h*k<=H-top?top+(H-top-size.h*k)/2:lineFilter?top:H-size.h*k;
  view={k,x,y};apply();
}
// Someone who isn't on this family page is shown on the overview.
function reveal(ids){if(lineFilter&&(ids||[]).some(i=>people.has(i)&&!pos[i]))setPage("")}
addEventListener("popstate",()=>{if(docView())view_(docView());else if(fromHash()!==lineFilter||!$("#imm").hidden)openPage(fromHash())});
function draw(){
  const {g,units,edges,unitOf}=layout();
  const height=timeline(g,units,edges);
  size={w:pack(g,units,edges),h:height}; pos={};
  const paths=edges.map(e=>{
    const a=g.node(e.from),b=g.node(e.to),to=units.find(u=>u.id===e.to);
    const x2=b.x, y1=a.y+a.height/2, y2=b.y-b.height/2, my=Math.max(y1,y2-60);
    return `<path class="edge ${e.un?"un":""}" data-child="${esc(e.child)}" data-par="${esc(e.parents.join(" "))}" d="M${a.x} ${y1} V${my} C${a.x} ${my+40} ${x2} ${y2-40} ${x2} ${y2}"/>`;
  }).join("");
  const cards=units.map(u=>{
    const n=g.node(u.id), left=n.x-n.width/2, top=n.y-n.height/2;
    let used=0;
    return `<div class="unit" style="left:${left}px;top:${top}px">`+u.members.map((id,i)=>{
      const p=people.get(id), strip=u.strips[id]; if(strip)used+=STRIP; pos[id]={x:n.x,y:top+29+58*i+used};
      const st=u.members.map(o=>o!==id&&spousesOf(id).includes(o)?statusOf(id,o):"").find(Boolean)||"";
      return `${strip?`<div class="wed" title="${esc(strip)}">${esc(strip)}</div>`:""}<button class="p" data-l="${esc(p.line)}" data-id="${esc(id)}">${avatar(p)}<span><span class="n">${esc(p.name)}</span><br><span class="d">${esc(years(p))}${p.arrived?` <span class="ship" title="Came to America">⛵ ${esc(p.arrived)}</span>`:""}</span>${i&&st?` <span class="tag">${esc(st)}</span>`:""}</span>${p.flag?'<span class="fl" title="Needs verification">⚠</span>':""}</button>`;
    }).join("")+"</div>";
  }).join("");
  world.innerHTML=`<svg width="${size.w}" height="${size.h}">${paths}</svg>${cards}`;
  drawAxis();
  paint();
}
const label=p=>p.born?`${p.name} (b. ${p.born})`:p.name;

function paint(){
  let focus=null;
  if(selected&&people.has(selected)){
    focus=new Set([selected,...spousesOf(selected),...walk(selected,parentsOf),...walk(selected,childrenOf)]);
  }
  if(spot)focus=new Set(spot);
  const ok=id=>{const p=people.get(id);return p&&(!migrants||p.arrived)&&(!focus||focus.has(id))};
  world.querySelectorAll(".p").forEach(el=>{el.classList.toggle("dim",!ok(el.dataset.id));el.classList.toggle("sel",el.dataset.id===selected)});
  world.querySelectorAll(".edge").forEach(el=>{
    const c=el.dataset.child, ps=el.dataset.par.split(" "), on=ok(c)&&ps.some(ok);
    el.classList.toggle("hot",!!focus&&on); el.classList.toggle("dim",!on);
  });
}

const chips=(title,ids)=>ids.length?`<h3>${title}</h3>${ids.map(i=>`<button class="chip" data-go="${esc(i)}">${esc(people.get(i).name)}</button>`).join("")}`:"";
function show(id){
  selected=id; const p=people.get(id); if(!p){panel.hidden=true;paint();return}
  const fact=(t,v)=>v?`<h3>${t}</h3><div>${esc(v)}</div>`:"";
  panel.innerHTML=`<button data-close style="float:right" aria-label="Close">✕</button>
   ${safeImg(p.photo)?`<img class="big" src="${esc(p.photo)}" alt="${esc(p.name)}">`:""}
   <h2>${esc(p.name)}</h2><div class="d">${esc(lifeLine(p))}</div>
   ${p.flag?`<div class="note">⚠ ${esc(p.flag)}</div>`:""}
   ${fact("Place",p.place)}${fact("Married",p.married)}${fact("Occupation / service",p.job)}${fact("Journey to America",p.migration)}${fact("Story",p.story)}${fact("Notes",p.notes)}
   ${(p.sources||[]).length?`<h3>Sources</h3>${p.sources.filter(s=>/^https:\/\//.test(s.u)).map(s=>`<div><a style="color:var(--f)" href="${esc(s.u)}" target="_blank" rel="noopener noreferrer">${esc(s.t)}</a></div>`).join("")}`:""}
   ${chips("Parents",parentsOf(id))}${spousesOf(id).length?`<h3>Spouse / partner</h3>${spousesOf(id).map(i=>`<button class="chip" data-go="${esc(i)}">${esc(people.get(i).name)}${statusOf(id,i)?` · ${esc(statusOf(id,i))}`:""}</button>`).join("")}`:""}${chips("Siblings",siblingsOf(id))}${chips("Children",childrenOf(id))}
   <h3>Traced</h3><div>${walk(id,parentsOf).size} ancestors · ${walk(id,childrenOf).size} descendants</div>
   <div id="album"></div>
   <p>${canEdit?'<button data-edit class="on">Edit profile</button>':""}</p>`;
  panel.hidden=false; paint(); album(id);
}

// Family album: any number of photos per person, visible only to invited relatives.
let shots=[], shotsFor=null, unwatch=null, shotAt=0;
const stopAlbum=()=>{unwatch?.();unwatch=null;shotsFor=null;shots=[]};
function ageAt(p,date){
  const by=yearOf(p.born),py=yearOf(date);if(!by||!py||py<by)return "";
  const a=Date.parse(p.born),b=Date.parse(date),exact=/^[A-Z][a-z]{2} \d/.test(p.born)&&/^[A-Z][a-z]{2} \d/.test(date)&&b>=a;
  const months=exact?Math.floor((b-a)/2629800000):(py-by)*12;
  return exact&&months<24?`${months} month${months===1?"":"s"} old`:`${exact?"":"about "}age ${Math.floor(months/12)}`;
}
const shotLabel=s=>[s.date,ageAt(people.get(s.person)||{},s.date),s.caption].filter(Boolean).join(" · ");
function album(id){
  const box=$("#album");if(!box||!fb?.watch)return;
  if(!canEdit){stopAlbum();box.innerHTML='<h3>Photo album</h3><div class="d">Invited relatives can sign in to see and add photos.</div>';return}
  box.innerHTML=`<h3>Photo album</h3><div id="shots" class="shots"></div>
   <form id="upload"><input type="file" name="files" accept="image/*" multiple required aria-label="Photos to add">
   <input name="date" placeholder="When? e.g. 2025 or Jun 4, 2025" aria-label="When the photos were taken">
   <input name="caption" placeholder="Caption (optional)" maxlength="200" aria-label="Caption"><button class="on">Add to album</button></form>
   <div class="d">Only invited relatives can see the album.</div>`;
  if(shotsFor!==id){
    stopAlbum();shotsFor=id;
    unwatch=fb.watch(id,list=>{shots=list.sort((a,b)=>(yearOf(a.date)||9999)-(yearOf(b.date)||9999)||(Date.parse(a.date)||0)-(Date.parse(b.date)||0)||a.ts-b.ts);drawShots()},
      err=>{const g=$("#shots");if(g)g.textContent=err.code==="permission-denied"?"The album isn't switched on yet. The site owner needs to publish the new Firestore rules.":"Couldn't load photos: "+err.message;const f=$("#upload");if(f)f.hidden=true;shotsFor=null});
  }else drawShots();
}
function drawShots(){
  const g=$("#shots");if(!g||selected!==shotsFor)return;
  g.innerHTML=shots.length?shots.map((s,i)=>`<button type="button" data-shot="${i}" title="${esc(shotLabel(s))}"><img src="${esc(safeImg(s.img))}" alt="${esc(shotLabel(s)||"Photo")}" loading="lazy"><span>${esc(s.date||"")}</span></button>`).join(""):'<div class="d">No photos yet.</div>';
}
function openShot(i){
  if(!shots.length)return;shotAt=(i+shots.length)%shots.length;const s=shots[shotAt];
  $("#shotimg").src=safeImg(s.img);$("#shotimg").alt=shotLabel(s)||"Photo";
  $("#shottext").textContent=[shotLabel(s),`${shotAt+1} of ${shots.length}`,s.by&&`added by ${s.by}`].filter(Boolean).join(" · ");
  if(!$("#viewer").open)$("#viewer").showModal();
}
panel.addEventListener("click",e=>{const b=e.target.closest("[data-shot]");if(b)openShot(+b.dataset.shot)});
panel.addEventListener("submit",async e=>{
  if(e.target.id!=="upload")return;e.preventDefault();
  const f=e.target,btn=f.querySelector("button"),id=selected,files=[...f.elements.files.files],date=f.elements.date.value.trim(),caption=f.elements.caption.value.trim(),failed=[];
  btn.disabled=true;
  for(const [i,file] of files.entries()){
    btn.textContent=`Adding ${i+1} of ${files.length}…`;
    try{
      let img=await shrink(file,1600,.82);
      if(img.length>900000)img=await shrink(file,1100,.75);
      await fb.addPhoto({person:id,img,date,caption});
    }catch(err){failed.push(`${file.name}: ${err.name==="InvalidStateError"?"this file type isn't supported (save it as JPG first)":err.message}`)}
  }
  f.reset();btn.disabled=false;btn.textContent="Add to album";
  if(failed.length)alert("Not added:\n"+failed.join("\n"));
});
$("#shotprev").onclick=()=>openShot(shotAt-1);$("#shotnext").onclick=()=>openShot(shotAt+1);
$("#shotclose").onclick=()=>$("#viewer").close();
$("#viewer").addEventListener("keydown",e=>{if(e.key==="ArrowLeft")openShot(shotAt-1);if(e.key==="ArrowRight")openShot(shotAt+1)});
$("#shotdel").onclick=async()=>{
  const s=shots[shotAt];if(!s||!confirm("Delete this photo from the album for everyone?"))return;
  try{await fb.removePhoto(s.id);$("#viewer").close()}catch(err){alert("Not deleted: "+err.message)}
};
// Used only to word relationships (grandmother rather than grandparent). Anyone not listed gets the neutral word.
const MEN=new Set("ludwig-l richard-l eslie-t walter-s clarence-s carl-s sebre sd-baldwin otto bruce harvey-sandvik roy-sandvik robert-sandvik frantisek-sr matej frank-sr spirek frank1 joseph frank-1863 charley chester frank2 irwin david wayne ronald john-r c-anderson wm-lowe john-f wm-arthur ancil charles-sr charles-jr kip dan keith brad chad tanner austin-r austin-rut matthew anton-j simon-fouts albert-hall claude wm-black raymond millard thomas-1872 roland alvin jack charles-asher benjamin-asher james-asher".split(" "));
const WOMEN=new Set("anna-b selma-l mattie-t naomi-t joyce-t marye-t zina-t eslie-jeanne gertrude-s alice-s edna-s lillian-s rosylen-s merle ethel lois-baldwin sara-l jessie-baldwin louise-baldwin florence-baldwin mina katerina-k marie-t anna-sima marie-1812 katerina anna-s antonie-s catharine christina antonie mary-1877 anna-j mary mary-h barbara-p vera esther gail sarah-a millie sarah-r alma emma sherry amie kaaren kelly kylee taylor annabelle corinne charlene margaret billie connie lessie carolyn pearl clara lillian mary-black ruby bertha lois lugenia sarah-asher elizabeth-asher lillian-j stone-fouts".split(" "));
const word=(id,m,f,n)=>MEN.has(id)?m:WOMEN.has(id)?f:n;
const ordinal=n=>n+(n%100>10&&n%100<14?"th":["th","st","nd","rd"][n%10]||"th");
const great=n=>n<=0?"":n===1?"great-":ordinal(n)+" great-";
// What b is to a, by blood: walks both people up to their nearest shared ancestor.
function blood(a,b){
  const depth=id=>{const d=new Map([[id,0]]),q=[id];for(let i=0;i<q.length;i++)for(const p of parentsOf(q[i]))if(!d.has(p)){d.set(p,d.get(q[i])+1);q.push(p)}return d};
  const A=depth(a),B=depth(b),common=[...A.keys()].filter(k=>B.has(k)).sort((x,y)=>A.get(x)+B.get(x)-A.get(y)-B.get(y));
  if(!common.length)return null;
  const c=common[0],x=A.get(c),y=B.get(c);
  const down=(from,d)=>{const out=[];let cur=c;while(cur!==from){const next=[...d.keys()].find(k=>parentsOf(k).includes(cur)&&d.get(k)===d.get(cur)-1);if(!next)break;out.push(next);cur=next}return out};
  const mine=down(a,A),theirs=down(b,B);
  let half="";
  if(x&&y){const p=parentsOf(mine[0]),q=parentsOf(theirs[0]);if(p.length===2&&q.length===2&&p.filter(i=>q.includes(i)).length===1)half="half-"}
  let text;
  if(x===0)text=y===1?word(b,"son","daughter","child"):great(y-2)+word(b,"grandson","granddaughter","grandchild");
  else if(y===0)text=x===1?word(b,"father","mother","parent"):great(x-2)+word(b,"grandfather","grandmother","grandparent");
  else if(x===1&&y===1)text=half+word(b,"brother","sister","sibling");
  else if(y===1)text=great(x-2)+word(b,"uncle","aunt","aunt or uncle")+(half?" (half)":"");
  else if(x===1)text=great(y-2)+word(b,"nephew","niece","niece or nephew")+(half?" (half)":"");
  else{const n=Math.min(x,y)-1,r=Math.abs(x-y);text=`${half}${["","first","second","third","fourth","fifth","sixth"][n]||ordinal(n)} cousin${r?`, ${r===1?"once":r===2?"twice":r+" times"} removed`:""}`}
  return {text,path:[...[...mine].reverse(),c,...theirs]};
}
// Blood first, then marriage.
function relationship(a,b){
  if(spousesOf(a).includes(b))return {text:(statusOf(a,b)==="divorced"?"former ":"")+word(b,"husband","wife","spouse"),path:[a,b]};
  const r=blood(a,b);if(r)return r;
  for(const s of spousesOf(b)){const v=blood(a,s);if(v)return {text:v.text,via:s,path:[...v.path,b]}}
  for(const s of spousesOf(a)){const v=blood(s,b);if(v)return {text:`${word(s,"husband","wife","spouse")}'s ${v.text}`,path:[a,...v.path]}}
  return null;
}

// The card along the bottom, shared by the relationship finder and the tour.
const dock=$("#dock");
const stored=k=>{try{return localStorage.getItem(k)||""}catch(_){return ""}};
const remember=(k,v)=>{try{localStorage.setItem(k,v)}catch(_){}};
function openDock(mode){
  if(migrants){migrants=false;$("#moves").classList.remove("on")}
  view_("tree");selected=null;panel.hidden=true;dockMode=mode;spot=null;
  dock.hidden=false;stage.classList.add("docked");$("#relate").classList.toggle("on",mode==="relate");$("#tour").classList.toggle("on",mode==="tour");
}
function closeDock(){
  if(!dockMode)return;dockMode="";spot=null;dock.hidden=true;stage.classList.remove("docked");
  $("#relate").classList.remove("on");$("#tour").classList.remove("on");paint();
}
const showPeople=ids=>fit(ids,dock.offsetHeight+24);

let meId="",themId="";
function relateCard(){
  const list=[...people.values()].sort((a,b)=>a.name.localeCompare(b.name));
  const opts=(sel,blank)=>`<option value="">${blank}</option>`+list.map(p=>`<option value="${esc(p.id)}"${p.id===sel?" selected":""}>${esc(label(p))}</option>`).join("");
  dock.innerHTML=`<button data-x class="x" aria-label="Close">✕</button><h3>How are we related?</h3>
   <div class="two"><label>I am<select id="me">${opts(meId,"Choose yourself")}</select></label><label>Compare with<select id="them">${opts(themId,"Choose anyone, or tap a card")}</select></label></div>
   <div id="answer" aria-live="polite"></div>`;
  answer();
}
function answer(){
  const box=$("#answer");
  spot=null;
  if(!meId||!themId){box.innerHTML="";paint();return}
  const a=people.get(meId),b=people.get(themId);
  if(meId===themId){box.innerHTML="<p class='say'>That's you!</p>";spot=[meId];paint();showPeople(spot);return}
  const r=relationship(meId,themId);
  if(!r){box.innerHTML=`<p class="say">No family connection between you and ${esc(b.name)} is shown on this tree.</p>`;spot=[meId,themId];paint();showPeople(spot);return}
  const say=r.via?`${b.name} is the ${word(themId,"husband","wife","spouse")} of your ${r.text}, ${people.get(r.via).name}.`:`${b.name} is your ${r.text}.`;
  const shaky=r.path.some((id,i)=>{const next=r.path[i+1];if(!next)return false;const kid=parentsOf(id).includes(next)?id:parentsOf(next).includes(id)?next:"";return kid&&people.get(kid).unverified});
  box.innerHTML=`<p class="say">${esc(say)}</p><p class="d">${r.path.map(i=>esc(i===meId?"You":people.get(i).name)).join(" → ")}</p>${shaky?'<p class="d">⚠ Part of this line still needs to be confirmed.</p>':""}`;
  spot=r.path;paint();showPeople(spot);
}
dock.addEventListener("change",e=>{
  if(e.target.id==="me"){meId=e.target.value;remember("me",meId)}else if(e.target.id==="them")themId=e.target.value;else return;
  answer();
});

// A short walk through the family for someone seeing the tree for the first time.
const TOUR=[
  {t:"Welcome",ids:[],x:"This is our family in four branches: Fanta (blue), Rutledge (green), Baldwin (orange) and Swanson (pink). Each card sits at the year that person was born."},
  {t:"From Bohemia to Cleveland",ids:["frank1","anna-s","joseph"],x:"Frank Fanta was a master miller in the town of Beroun. About 1865 or 1866, he and Anna took the family to America. By 1870 they were in Cleveland."},
  {t:"Joseph, the teenage immigrant",ids:["joseph","antonie-s","antonie","charley"],x:"Joseph was born in Beroun in 1849 and came to Cleveland as a teenager. He married twice. Charley, his son with his first wife, carries the line down to us."},
  {t:"A soldier in Kentucky",ids:["john-r","sarah-a"],x:"John R. Rutledge served in the Union's 1st Tennessee Infantry. He married Sallie Asher in Garrard County, Kentucky, in 1865. Who his parents were is still a mystery."},
  {t:"Three generations of police officers",ids:["wm-arthur","charles-sr","charles-jr"],x:"William Arthur Rutledge, his son Charles Sr. and grandson Charles Jr. all served as police officers. Charles Jr. was also an Army veteran."},
  {t:"The inventor",ids:["wayne","gail"],x:"Dr. Wayne Fanta is named as an inventor on Procter & Gamble patents for insecticide compounds from the 1970s."},
  {t:"The Baldwin branch",ids:["gail","david","esther","sebre","ethel"],x:"Gail Baldwin was born in Chicago in 1939. Her mother Esther was a Sandvik, and her father David's family goes back to McHenry, Illinois."},
  {t:"The Swanson branch",ids:["sherry","roland","billie","walter-s","gertrude-s","alice-s"],x:"Sherry Swanson was born in Chicago in 1947 to Roland and Billie Jo. Roland's grandmother Alice came to America from Sweden in 1880."},
  {t:"Where the families meet",ids:["keith","kelly","tanner","taylor"],x:"Keith Fanta and Kelly Rutledge brought all four branches together. Tap any card to read more, or try \"How are we related?\"."}
];
let step=0;
function tourCard(){
  const s=TOUR[step],ids=s.ids.filter(i=>people.has(i));
  dock.innerHTML=`<button data-x class="x" aria-label="Close">✕</button><div class="d">${step+1} of ${TOUR.length}</div><h3>${esc(s.t)}</h3><p>${esc(s.x)}</p>
   <button data-step="-1"${step?"":" disabled"}>‹ Back</button> <button data-step="1" class="on">${step<TOUR.length-1?"Next ›":"Done"}</button>`;
  spot=ids.length?ids:null;paint();if(ids.length)showPeople(ids);else fit();
}
dock.addEventListener("click",e=>{
  if(e.target.closest("[data-x]")){closeDock();return}
  const b=e.target.closest("[data-step]");if(!b)return;
  step+=+b.dataset.step;if(step>=TOUR.length){closeDock();fit();return}
  tourCard();
});

// Mysteries a relative might be able to solve.
const QUESTIONS=[
  {ids:["john-r"],q:"Who were John R. Rutledge's parents?",x:"Finding them is the way to learn when the Rutledges came to America."},
  {ids:["frank1","anna-s"],q:"Which ship brought the Fantas to America?",x:"Censuses point to about 1865–66. No ship record has been found yet."},
  {ids:["alice-s"],q:"Where in Sweden did Alice Swanson come from, and who was her husband?",x:"She arrived in 1880. Old letters or a family Bible might say."},
  {ids:["austin-rut"],q:"Is Austin's last name Rutledge or Parker?",x:"He is listed under Jamie Parker."},
  {ids:["charley","irwin","emma","wm-arthur"],q:"Who has old photos?",x:"Pictures of Charley, Irwin, Emma or William Arthur would be a great find."}
];
function questions(){
  closeDock();view_("tree");selected=null;paint();
  panel.innerHTML=`<button data-close style="float:right" aria-label="Close">✕</button><h2>Open questions</h2>
   <p class="d">Do you know an answer, or have an old letter, Bible or photo? Tell Tanner.</p>`+
   QUESTIONS.map((q,i)=>`<div class="q"><strong>${esc(q.q)}</strong><div class="d">${esc(q.x)}</div><button class="chip" data-q="${i}">Show on tree</button></div>`).join("");
  panel.hidden=false;
}
panel.addEventListener("click",e=>{
  const b=e.target.closest("[data-q]");if(!b)return;
  const ids=QUESTIONS[+b.dataset.q].ids.filter(i=>people.has(i));
  panel.hidden=true;openDock("question");const q=QUESTIONS[+b.dataset.q];
  dock.innerHTML=`<button data-x class="x" aria-label="Close">✕</button><h3>${esc(q.q)}</h3><p>${esc(q.x)}</p><button data-back>‹ All questions</button>`;
  spot=ids;paint();showPeople(ids);
});
dock.addEventListener("click",e=>{if(e.target.closest("[data-back]"))questions()});

function choose(id){
  if(dockMode==="relate"){
    if(!meId){meId=id;remember("me",id)}else themId=id;
    relateCard();return;
  }
  closeDock();show(id);
}
const HINT=$("#hint").textContent;
// Pan and zoom
function apply(){drawAxis();world.style.transform=`translate(${view.x}px,${view.y}px) scale(${view.k})`;stage.style.backgroundPosition=`${view.x}px ${view.y}px`}
function zoom(f,cx=stage.clientWidth/2,cy=stage.clientHeight/2){const k=Math.min(2,Math.max(.05,view.k*f)),r=k/view.k;view={k,x:cx-(cx-view.x)*r,y:cy-(cy-view.y)*r};apply()}
function center(id,k=1){reveal([id]);const p=pos[id];if(!p)return;view={k,x:stage.clientWidth/2-p.x*k,y:stage.clientHeight/2-p.y*k};apply()}
function fit(ids,reserve=56){
  reveal(ids);
  const pts=(ids||[]).map(i=>pos[i]).filter(Boolean);
  const x0=pts.length?Math.min(...pts.map(p=>p.x))-150:0,x1=pts.length?Math.max(...pts.map(p=>p.x))+150:size.w;
  const y0=pts.length?Math.min(...pts.map(p=>p.y))-90:0,y1=pts.length?Math.max(...pts.map(p=>p.y))+90:size.h;
  const top=64,h=Math.max(120,stage.clientHeight-top-reserve),k=Math.min(1,stage.clientWidth/(x1-x0),h/(y1-y0));
  view={k,x:(stage.clientWidth-(x0+x1)*k)/2,y:top+(h-(y0+y1)*k)/2};apply();
}
const pointers=new Map();let moved=0;
stage.addEventListener("pointerdown",e=>{if(e.target.closest("aside,#zoom,#map,#dock,#imm"))return;pointers.set(e.pointerId,e);moved=0});
addEventListener("pointermove",e=>{
  const old=pointers.get(e.pointerId);if(!old)return;
  const other=[...pointers.values()].find(p=>p.pointerId!==e.pointerId);
  moved+=Math.abs(e.clientX-old.clientX)+Math.abs(e.clientY-old.clientY);
  if(other){const r=stage.getBoundingClientRect(),d=p=>Math.hypot(p.clientX-other.clientX,p.clientY-other.clientY);zoom(d(e)/(d(old)||1),(e.clientX+other.clientX)/2-r.left,(e.clientY+other.clientY)/2-r.top)}
  else{view.x+=e.clientX-old.clientX;view.y+=e.clientY-old.clientY;apply();stage.classList.add("drag")}
  pointers.set(e.pointerId,e);
});
["pointerup","pointercancel"].forEach(t=>addEventListener(t,e=>{pointers.delete(e.pointerId);stage.classList.remove("drag")}));
stage.addEventListener("wheel",e=>{if(e.target.closest("aside,#map,#dock,#imm"))return;e.preventDefault();const r=stage.getBoundingClientRect();zoom(Math.exp(-e.deltaY*.0015),e.clientX-r.left,e.clientY-r.top)},{passive:false});
world.addEventListener("click",e=>{const b=e.target.closest(".p");if(b&&moved<8)choose(b.dataset.id)});
panel.addEventListener("click",e=>{
  const go=e.target.closest("[data-go]");
  if(go){show(go.dataset.go);center(go.dataset.go)}
  else if(e.target.closest("[data-close]")){selected=null;panel.hidden=true;paint()}
  else if(e.target.closest("[data-edit]"))edit(selected);
});
$("#zin").onclick=()=>zoom(1.3);$("#zout").onclick=()=>zoom(1/1.3);$("#fit").onclick=()=>fit();
$("#old").onclick=()=>center(Object.keys(pos).sort((a,b)=>pos[a].y-pos[b].y)[0],.9);
$("#search").addEventListener("change",e=>{
  const q=e.target.value.trim().toLowerCase();if(!q)return;
  const list=[...people.values()];
  const p=list.find(p=>label(p).toLowerCase()===q)||list.find(p=>p.name.toLowerCase().includes(q));
  if(p){view_("tree");choose(p.id);center(p.id);e.target.value=""}
});
document.querySelectorAll("header [data-line]").forEach(b=>b.onclick=()=>{
  openPage(b.dataset.line);
});
$("#moves").onclick=()=>{
  closeDock();
  migrants=!migrants;selected=null;panel.hidden=true;$("#moves").classList.toggle("on",migrants);view_("tree");
  $("#hint").textContent=migrants?"Highlighted: relatives who came to America. The Fantas came from Bohemia about 1865–70, Alice Swanson from Sweden in 1880 and Selma Lange from Germany in 1885. Select anyone to read their journey.":HINT;
  paint();if(migrants)fit([...people.values()].filter(p=>p.arrived).map(p=>p.id));else fit();
};
$("#relate").onclick=()=>{
  if(dockMode==="relate"){closeDock();return}
  const picked=selected;openDock("relate");
  meId=people.has(meId)?meId:people.has(stored("me"))?stored("me"):"";themId=picked&&picked!==meId?picked:"";
  paint();relateCard();
};
$("#tour").onclick=()=>{if(dockMode==="tour"){closeDock();return}openPage("");openDock("tour");step=0;tourCard()};
$("#ask").onclick=questions;
$("#backup").onclick=()=>{
  const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([JSON.stringify([...people.values()],null,2)],{type:"application/json"}));
  a.download="family-tree-backup.json";a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
};

// Editing
const form=$("#form"), dlg=$("#editor"), F=form.elements; let editing=null;
function edit(id){
  editing=id; const p=people.get(id)||{line:"B",parents:[]};
  const opts='<option value="">None</option>'+[...people.values()].filter(x=>x.id!==id).sort((a,b)=>a.name.localeCompare(b.name)).map(x=>`<option value="${esc(x.id)}">${esc(label(x))}</option>`).join("");
  form.reset(); for(const n of ["spouse","spouse2","p1","p2"])F[n].innerHTML=opts;
  for(const n of TEXT)form.querySelector(`[name="${n}"]`).value=p[n]||(n==="line"?"B":"");
  const sp=id?spousesOf(id):[];
  ["spouse","spouse2"].forEach((n,i)=>{F[n].value=sp[i]||"";F[n+"Status"].value=sp[i]?statusOf(id,sp[i]):""});
  F.p1.value=p.parents?.[0]||"";F.p2.value=p.parents?.[1]||"";F.unverified.checked=!!p.unverified;
  closeCals();$("#remove").hidden=!id;dlg.showModal();
}
// Redrawing on a canvas also drops hidden photo data such as GPS location.
async function shrink(file,max=320,quality=.8){
  const img=await createImageBitmap(file),s=Math.min(1,max/Math.max(img.width,img.height)),c=document.createElement("canvas");
  c.width=Math.round(img.width*s);c.height=Math.round(img.height*s);c.getContext("2d").drawImage(img,0,0,c.width,c.height);return c.toDataURL("image/jpeg",quality);
}
async function save(id,data){
  try{await fb.save(id,data);return true}catch(err){alert("Not saved: "+err.message);return false}
}
form.onsubmit=async e=>{
  e.preventDefault();
  const id=editing||"p-"+crypto.randomUUID().slice(0,12), old=people.get(id);
  const data={};for(const n of TEXT)data[n]=form.querySelector(`[name="${n}"]`).value.trim();
  data.parents=[...new Set([F.p1.value,F.p2.value].filter(Boolean))];
  if(data.parents.some(p=>p===id||walk(id,childrenOf).has(p))){alert("A person's descendant can't also be their parent.");return}
  data.spouse=F.spouse.value;data.spouseStatus=data.spouse?F.spouseStatus.value:"";
  data.spouse2=F.spouse2.value===data.spouse?"":F.spouse2.value;data.spouse2Status=data.spouse2?F.spouse2Status.value:"";
  data.unverified=F.unverified.checked;
  if(data.place&&data.place!==old?.place){const at=await locate(data.place);data.lat=at?at[0]:null;data.lng=at?at[1]:null}
  data.photo=F.nophoto.checked?"":F.file.files[0]?await shrink(F.file.files[0]):old?.photo||"";
  // Both of this person's relationships are now stored here, so clear copies held by partners.
  for(const o of spousesOf(id)){
    const q=people.get(o), patch={};
    if(q.spouse===id)Object.assign(patch,{spouse:"",spouseStatus:""});
    if(q.spouse2===id)Object.assign(patch,{spouse2:"",spouse2Status:""});
    if(Object.keys(patch).length&&!await save(o,patch))return;
  }
  if(await save(id,data)){dlg.close();show(id);center(id)}
};
$("#cancel").onclick=()=>dlg.close();
$("#add").onclick=()=>edit(null);
$("#remove").onclick=async()=>{
  if(!confirm(`Remove ${people.get(editing).name} for everyone?`))return;
  if(await save(editing,{deleted:true})){dlg.close();selected=null;panel.hidden=true;paint()}
};

// Drop-down calendar. The box still accepts a typed year or "c. 1620".
const MONTHS="Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ");
const closeCals=()=>form.querySelectorAll(".cal").forEach(c=>c.hidden=true);
function drawDays(cal){
  const y=+cal.querySelector("input").value,m=+cal.querySelector("select").value,grid=cal.querySelector(".grid");
  if(!(y>=1000&&y<=2100)){grid.innerHTML="";return}
  const first=new Date(y,m,1).getDay(),days=new Date(y,m+1,0).getDate();
  grid.innerHTML=[..."SMTWTFS"].map(d=>`<span>${d}</span>`).join("")+"<span></span>".repeat(first)+Array.from({length:days},(_,i)=>`<button type="button" data-day="${i+1}">${i+1}</button>`).join("");
}
function openCal(name){
  const cal=form.querySelector(`.cal[data-for="${name}"]`);closeCals();
  const v=form.querySelector(`[name="${name}"]`).value,full=v.match(/^([A-Z][a-z]{2}) \d{1,2}, (\d{4})$/),year=(v.match(/\d{4}/)||[])[0]||(name==="died"?new Date().getFullYear():1950);
  cal.innerHTML=`<div class="top"><select aria-label="Month">${MONTHS.map((t,i)=>`<option value="${i}">${t}</option>`).join("")}</select><input type="number" min="1000" max="2100" value="${year}" aria-label="Year"></div><div class="grid"></div>`;
  cal.querySelector("select").value=full?Math.max(0,MONTHS.indexOf(full[1])):0;cal.hidden=false;drawDays(cal);
}
form.addEventListener("click",e=>{
  const day=e.target.closest("[data-day]"),btn=e.target.closest("[data-cal]");
  if(day){const cal=day.closest(".cal");form.querySelector(`[name="${cal.dataset.for}"]`).value=`${MONTHS[+cal.querySelector("select").value]} ${day.dataset.day}, ${cal.querySelector("input").value}`;closeCals()}
  else if(btn){const cal=form.querySelector(`.cal[data-for="${btn.dataset.cal}"]`);cal.hidden?openCal(btn.dataset.cal):closeCals()}
  else if(e.target.name==="born"||e.target.name==="died")openCal(e.target.name);
  else if(!e.target.closest(".cal"))closeCals();
});
form.addEventListener("input",e=>{const cal=e.target.closest(".cal");if(cal)drawDays(cal)});
form.addEventListener("keydown",e=>{if(e.key==="Enter"&&e.target.closest(".cal"))e.preventDefault()});

// Map
const GAZ=[["abilene",32.4487,-99.7331],["ponědraž",49.1161,14.7019],["kolence",49.10,14.77],["tuchoměřice",50.133,14.283],["beroun",49.964,14.072],["unhošť",50.085,14.130],["rokycany",49.743,13.595],["trubín",49.945,13.995],["bay village",41.485,-81.922],["westlake",41.455,-81.918],["cleveland",41.499,-81.694],["cincinnati",39.103,-84.512],["fairfield",39.346,-84.561],["butler co",39.40,-84.561],["garrard co",37.64,-84.54],["czechoslovakia",49.8,15.5],["sweden",59.3,18.07]];
const known=t=>{const q=String(t||"").toLowerCase(),g=GAZ.find(g=>q.includes(g[0]));return g?[g[1],g[2]]:null};
async function locate(place){
  if(known(place))return known(place);
  try{const r=await fetch("https://nominatim.openstreetmap.org/search?format=json&limit=1&q="+encodeURIComponent(place.replace(/^(born|died) in /i,"")));const [hit]=await r.json();return hit?[+hit.lat,+hit.lon]:null}catch(_){return null}
}
// Only people who have died (or were born before 1920) are mapped.
const mappable=p=>p.died||(+(String(p.born).match(/\d{4}/)||[])[0]<1920);
const COL={F:"#2563eb",R:"#047857",BW:"#c2410c",S:"#be185d",B:"#7e22ce"};
// A route drawn as an arch: a curve that bows north of the straight line.
function arch([la1,lo1],[la2,lo2],lift){
  const dx=lo2-lo1,dy=la2-la1,d=Math.hypot(dx,dy)||1;let nx=-dy/d,ny=dx/d;if(ny<0){nx=-nx;ny=-ny}
  const cx=(lo1+lo2)/2+nx*d*lift,cy=(la1+la2)/2+ny*d*lift;
  return Array.from({length:61},(_,i)=>{const t=i/60,u=1-t;return [u*u*la1+2*u*t*cy+t*t*la2,u*u*lo1+2*u*t*cx+t*t*lo2]});
}
const US=[[29,-101],[45,-76]];
function drawMap(){
  if(!map){
    map=L.map("map",{worldCopyJump:true,zoomSnap:.25});L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png",{maxZoom:18,attribution:"&copy; OpenStreetMap contributors"}).addTo(map);pins=L.layerGroup().addTo(map);
    const key=L.control({position:"bottomleft"});
    key.onAdd=()=>{const el=L.DomUtil.create("div","key");el.innerHTML=["F Fanta","R Rutledge","BW Baldwin","S Swanson"].map(t=>{const [l,n]=t.split(" ");return `<span><i style="background:${COL[l]}"></i>${n}</span>`}).join("")+`<div>Dashed: came to America · Solid: moved within the US</div><button data-zoom="all">Everywhere</button> <button data-zoom="us">United States</button>`;
      L.DomEvent.disableClickPropagation(el);el.onclick=e=>{const z=e.target.dataset.zoom;if(z)frame(z==="us"?US:null)};return el};
    key.addTo(map);map.setView([45,-35],3);
  }
  pins.clearLayers();
  for(const [line,from,to,text,sea] of ROUTES){
    const pts=arch(from,to,sea?.22:.3);
    L.polyline(pts,{color:COL[line],weight:sea?3:2.5,opacity:.9,className:sea?"flow":""}).addTo(pins).bindTooltip(text,{sticky:true}).bindPopup(text);
    L.circleMarker(to,{radius:4,color:COL[line],fillOpacity:1,interactive:false}).addTo(pins);
  }
  const spots=new Map(),listed=new Set();
  const add=(at,name,id,what)=>{const k=at.join();if(!spots.has(k))spots.set(k,{at,name,list:[],note:""});if(id){const p=people.get(id);if(p&&mappable(p)){spots.get(k).list.push({p,what});listed.add(id)}}return spots.get(k)};
  for(const [name,lat,lng,who,note] of PLACES){const s=add([lat,lng],name);if(note)s.note=note;who.forEach(([id,what])=>add([lat,lng],name,id,what))}
  // Places that relatives have typed in themselves.
  for(const p of people.values())if(!listed.has(p.id)&&mappable(p)&&p.place&&typeof p.lat==="number")add([p.lat,p.lng],p.place,p.id,p.place);
  for(const {at,name,list,note} of spots.values()){
    if(!list.length&&!note)continue;
    const box=document.createElement("div");box.style.cssText="max-height:220px;overflow:auto";
    const h=document.createElement("strong");h.textContent=name;box.append(h);
    if(note){const n=document.createElement("div");n.textContent=note;box.append(n)}
    for(const {p,what} of list){const b=document.createElement("button");b.textContent=p.name;b.style.cssText="display:block;margin:6px 0 0;padding:3px 9px";b.onclick=()=>{view_("tree");choose(p.id);center(p.id)};const d=document.createElement("small");d.textContent=what;box.append(b,d)}
    const c=COL[list[0]?.p.line]||COL.BW;
    L.circleMarker(at,{radius:6+Math.min(9,list.length*.8),color:c,weight:2,fillColor:c,fillOpacity:.45}).addTo(pins).bindPopup(box).bindTooltip(`${name}${list.length?` · ${list.length}`:""}`);
  }
  frame(mapFocus);mapFocus=null;
}
let mapFocus=null;
function frame(b){setTimeout(()=>{map.invalidateSize();map.fitBounds(b||[[28,-101],[63,17]],{padding:[30,30]})},0)}
function drawStories(){
  $("#imm").innerHTML=`<div class="wrap"><h2>Coming to America</h2><p class="d">What the records show for each family. Anything not found yet is listed as open.</p><div class="stories">`+STORIES.map((s,i)=>`<article data-l="${s.line}">
    <h3>${esc(s.family)} family</h3><div class="route"><b>${esc(s.from)}</b> <span>→</span> <b>${esc(s.to)}</b></div><div class="d">${esc(s.when)}</div>
    ${s.text.map(t=>`<p>${esc(t)}</p>`).join("")}
    <p class="d"><b>How sure:</b> ${esc(s.sure)}<br><b>Still open:</b> ${esc(s.open)}</p>
    <div>${s.who.filter(id=>people.has(id)).map(id=>`<button class="chip" data-person="${id}">${esc(people.get(id).name)}</button>`).join("")}</div>
    ${s.line==="R"?"":`<button class="on" data-route="${i}">See the route on the map</button>`}</article>`).join("")+"</div></div>";
}
function drawFacts(){
  const dated=[...people.values()].map(p=>yearOf(p.born)).filter(Boolean);
  const nums=[[people.size,"relatives on the tree"],[Math.min(...dated),"earliest birth year found"],[new Date().getFullYear()-Math.min(...dated),"years of family history"],[4,"countries of origin found: Bohemia, Sweden, Germany, Norway"]];
  $("#imm").innerHTML=`<div class="wrap"><h2>Fun facts</h2><p class="d">Pulled from the records linked on each profile. Tap a name to find them on the tree.</p>
    <div class="nums">${nums.map(([n,t])=>`<div><b>${n}</b><span>${esc(t)}</span></div>`).join("")}</div><div class="stories">`+FACTS.map(([line,title,text,who])=>`<article data-l="${line}">
    <h3>${esc(title)}</h3><p>${esc(text)}</p>
    <div>${who.filter(id=>people.has(id)).map(id=>`<button class="chip" data-person="${id}">${esc(people.get(id).name)}</button>`).join("")}</div></article>`).join("")+"</div></div>";
}
const DOCS={imm:"#immigration",facts:"#facts"};
const docView=()=>Object.keys(DOCS).find(k=>DOCS[k]===location.hash)||"";
$("#imm").addEventListener("click",e=>{
  const p=e.target.closest("[data-person]"),r=e.target.closest("[data-route]");
  if(p){openPage("");choose(p.dataset.person);center(p.dataset.person)}
  else if(r){const line=STORIES[r.dataset.route].line;mapFocus=ROUTES.filter(x=>x[0]===line&&x[4]).flatMap(x=>arch(x[1],x[2],.22));view_("map")}
});
function view_(v){
  const m=v==="map",doc=v in DOCS,tree=!m&&!doc;
  document.querySelectorAll("header [data-line]").forEach(x=>x.classList.toggle("on",tree&&x.dataset.line===lineFilter));
  if(m&&!window.L){$("#hint").textContent="The map couldn't load. Check your connection and reload.";$("#hint").hidden=false;return}
  $("#map").hidden=!m;$("#imm").hidden=!doc;world.hidden=!tree;$("#axis").hidden=!tree;$("#zoom").hidden=!tree;$("#hint").hidden=!tree;
  $("#vmap").classList.toggle("on",m);$("#vtree").classList.toggle("on",tree);$("#vimm").classList.toggle("on",v==="imm");$("#vfun").classList.toggle("on",v==="facts");
  if(doc){if(location.hash!==DOCS[v])history.pushState(null,"",DOCS[v]);v==="imm"?drawStories():drawFacts();$("#imm").scrollTop=0}
  else if(docView())history.replaceState(null,"",lineFilter?"#"+PAGES[lineFilter]:location.pathname+location.search);
  if(!tree){selected=null;panel.hidden=true;paint()}
  if(m)drawMap();
}
$("#vmap").onclick=()=>{closeDock();view_("map")};$("#vtree").onclick=()=>view_("tree");$("#vimm").onclick=()=>{closeDock();view_("imm")};$("#vfun").onclick=()=>{closeDock();view_("facts")};

async function connect(){
  const btn=$("#auth");
  if(!window.FIREBASE_CONFIG){btn.onclick=()=>$("#hint").textContent="Editing isn't switched on yet. The site owner needs to finish the steps in SETUP.md.";return}
  const base="https://www.gstatic.com/firebasejs/10.14.1/firebase-";
  const [A,Au,S]=await Promise.all(["app","auth","firestore"].map(m=>import(base+m+".js")));
  const app=A.initializeApp(FIREBASE_CONFIG),auth=Au.getAuth(app),db=S.getFirestore(app);
  fb={save:(id,data)=>S.setDoc(S.doc(db,"people",id),data,{merge:true}),
    watch:(person,next,fail)=>S.onSnapshot(S.query(S.collection(db,"photos"),S.where("person","==",person)),snap=>next(snap.docs.map(d=>({...d.data(),id:d.id}))),fail),
    addPhoto:data=>S.addDoc(S.collection(db,"photos"),{...data,by:auth.currentUser.email,ts:Date.now()}),
    removePhoto:id=>S.deleteDoc(S.doc(db,"photos",id))};
  S.onSnapshot(S.collection(db,"people"),snap=>{overrides={};snap.forEach(d=>overrides[d.id]=d.data());build();render();if(map&&!$("#map").hidden)drawMap();if(selected&&!panel.hidden)show(selected)},
    err=>$("#hint").textContent="Couldn't load family edits: "+err.message);
  Au.onAuthStateChanged(auth,async user=>{
    canEdit=false;
    if(user){
      try{canEdit=(await S.getDoc(S.doc(db,"editors",user.email.toLowerCase()))).exists()}catch(_){}
      if(!canEdit)$("#hint").textContent=`${user.email} isn't on the invite list yet. Ask the site owner to add it.`;
    }
    btn.textContent=user?"Sign out":"Sign in to edit";$("#add").hidden=!canEdit;if(selected&&!panel.hidden)show(selected);
  });
  btn.onclick=()=>auth.currentUser?Au.signOut(auth):Au.signInWithPopup(auth,new Au.GoogleAuthProvider()).catch(e=>$("#hint").textContent="Sign-in failed: "+e.message);
}
build();
if(docView()){render();home();view_(docView())}else if(fromHash())openPage(fromHash());else{render();home()}
addEventListener("resize",drawAxis);
connect().catch(()=>$("#hint").textContent="Editing service couldn't be reached. The tree is still viewable.");
})();
