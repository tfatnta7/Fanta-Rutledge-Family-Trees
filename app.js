(()=>{
const $=s=>document.querySelector(s), stage=$("#stage"), world=$("#world"), panel=$("#panel");
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const safeImg=u=>/^data:image\/(jpeg|png|webp);base64,/.test(u||"")||/^https:\/\//.test(u||"")?u:"";
let overrides={}, people=new Map(), pos={}, view={x:0,y:0,k:1}, size={w:1,h:1};
let selected=null, lineFilter="", relateFrom=null, canEdit=false, fb=null;

function build(){
  people=new Map(FAMILY.map(p=>[p.id,p]));
  for(const [id,o] of Object.entries(overrides)){
    if(o.deleted) people.delete(id);
    else people.set(id,{parents:[],spouse:"",name:"",line:"B",...people.get(id),...o,id});
  }
}
const parentsOf=id=>(people.get(id)?.parents||[]).filter(x=>people.has(x));
const childrenOf=id=>[...people.values()].filter(p=>(p.parents||[]).includes(id)).map(p=>p.id);
const spousesOf=id=>[...people.values()].filter(p=>p.spouse===id||people.get(id)?.spouse===p.id).map(p=>p.id).filter(x=>x!==id);
const siblingsOf=id=>[...new Set(parentsOf(id).flatMap(childrenOf))].filter(x=>x!==id);
function walk(id,next){const seen=new Set(),q=[id];while(q.length){for(const n of next(q.pop()))if(!seen.has(n)&&n!==id){seen.add(n);q.push(n)}}return seen}
const years=p=>p.born||p.died?`${p.born||"?"} – ${p.died||(parseInt(String(p.born).slice(-4))>1930?"":"?")}`:"";
const initials=n=>n.replace(/^Dr\. /,"").split(/\s+/).map(w=>w[0]).filter(c=>/\p{L}/u.test(c)).slice(0,2).join("");
const avatar=p=>safeImg(p.photo)?`<img class="av" src="${esc(p.photo)}" alt="">`:`<span class="av">${esc(initials(p.name))}</span>`;

// Spouses share one card; dagre ranks the cards so generations line up.
function layout(){
  const unitOf={}, units=[];
  for(const p of people.values()){
    if(unitOf[p.id])continue;
    const members=[p.id,...spousesOf(p.id).filter(s=>!unitOf[s])];
    const u={id:"u"+units.length,members};
    members.forEach(m=>unitOf[m]=u); units.push(u);
  }
  const g=new dagre.graphlib.Graph({multigraph:true});
  g.setGraph({rankdir:"TB",nodesep:28,ranksep:80,marginx:40,marginy:40});
  g.setDefaultEdgeLabel(()=>({}));
  units.forEach(u=>g.setNode(u.id,{width:230,height:58*u.members.length+2}));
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
function render(){
  const {g,units,edges,unitOf}=layout();
  size={w:g.graph().width,h:g.graph().height}; pos={};
  const paths=edges.map(e=>{
    const a=g.node(e.from),b=g.node(e.to),to=units.find(u=>u.id===e.to);
    const x2=b.x, y1=a.y+a.height/2, y2=b.y-b.height/2, my=y2-40;
    return `<path class="edge ${e.un?"un":""}" data-child="${esc(e.child)}" data-par="${esc(e.parents.join(" "))}" d="M${a.x} ${y1} C${a.x} ${my} ${x2} ${my-20} ${x2} ${y2}"/>`;
  }).join("");
  const cards=units.map(u=>{
    const n=g.node(u.id), left=n.x-n.width/2, top=n.y-n.height/2;
    return `<div class="unit" style="left:${left}px;top:${top}px">`+u.members.map((id,i)=>{
      const p=people.get(id); pos[id]={x:n.x,y:top+29+58*i};
      return `<button class="p" data-l="${esc(p.line)}" data-id="${esc(id)}">${avatar(p)}<span><span class="n">${esc(p.name)}</span><br><span class="d">${esc(years(p))}</span></span>${p.flag?'<span class="fl" title="Needs verification">⚠</span>':""}</button>`;
    }).join("")+"</div>";
  }).join("");
  world.innerHTML=`<svg width="${size.w}" height="${size.h}">${paths}</svg>${cards}`;
  $("#names").innerHTML=[...people.values()].map(p=>`<option value="${esc(label(p))}">`).join("");
  paint();
}
const label=p=>p.born?`${p.name} (b. ${p.born})`:p.name;

function paint(){
  let focus=null;
  if(selected&&people.has(selected)){
    focus=new Set([selected,...spousesOf(selected),...walk(selected,parentsOf),...walk(selected,childrenOf)]);
  }
  if(relateFrom&&relateFrom.path)focus=new Set(relateFrom.path);
  const ok=id=>{const p=people.get(id);return p&&(!focus||focus.has(id))&&(!lineFilter||p.line===lineFilter||p.line==="B")};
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
   <h2>${esc(p.name)}</h2><div class="d">${esc(years(p))}</div>
   ${p.flag?`<div class="note">⚠ ${esc(p.flag)}</div>`:""}
   ${fact("Place",p.place)}${fact("Married",p.married)}${fact("Occupation / service",p.job)}${fact("Notes",p.notes)}
   ${chips("Parents",parentsOf(id))}${chips("Spouse",spousesOf(id))}${chips("Siblings",siblingsOf(id))}${chips("Children",childrenOf(id))}
   <h3>Traced</h3><div>${walk(id,parentsOf).size} ancestors · ${walk(id,childrenOf).size} descendants</div>
   <p>${canEdit?'<button data-edit class="on">Edit profile</button>':""}</p>`;
  panel.hidden=false; paint();
}
function relationship(a,b){
  const depth=id=>{const d=new Map([[id,0]]),q=[id];for(let i=0;i<q.length;i++)for(const p of parentsOf(q[i]))if(!d.has(p)){d.set(p,d.get(q[i])+1);q.push(p)}return d};
  const A=depth(a),B=depth(b),common=[...A.keys()].filter(k=>B.has(k)).sort((x,y)=>A.get(x)+B.get(x)-A.get(y)-B.get(y));
  if(spousesOf(a).includes(b))return {text:"spouse",path:[a,b]};
  if(!common.length)return {text:"no shared ancestor on this tree (they may be connected by marriage)",path:[a,b]};
  const c=common[0],x=A.get(c),y=B.get(c),great=n=>n<=0?"":n>3?`${n}x-great-`:"great-".repeat(n);
  let text;
  if(y===0)text=x===1?"child":great(x-2)+"grandchild";
  else if(x===0)text=y===1?"parent":great(y-2)+"grandparent";
  else if(x===1&&y===1)text="sibling";
  else if(x===1)text=great(y-2)+"aunt or uncle";
  else if(y===1)text=great(x-2)+"niece or nephew";
  else{const n=Math.min(x,y)-1,r=Math.abs(x-y);text=`${["","first","second","third","fourth","fifth","sixth"][n]||n+"th"} cousin${r?`, ${r===1?"once":r===2?"twice":r+" times"} removed`:""}`}
  const trail=(from,d)=>{const out=[];let cur=c;while(cur!==from){const next=[...d.keys()].find(k=>parentsOf(k).includes(cur)&&d.get(k)===d.get(cur)-1);if(!next)break;out.push(next);cur=next}return out};
  return {text,path:[c,...trail(a,A),...trail(b,B)]};
}
function choose(id){
  if(relateFrom&&!relateFrom.path&&id!==relateFrom.id){
    const a=relateFrom.id,r=relationship(a,id); relateFrom.path=r.path; selected=null; panel.hidden=true;
    $("#hint").textContent=`${people.get(a).name} is ${people.get(id).name}'s ${r.text}. Select the button again to clear.`; paint(); fit(r.path); return;
  }
  if(relateFrom&&!relateFrom.path)return;
  if(relateFrom)endRelate();
  show(id);
}
function endRelate(){relateFrom=null;$("#relate").classList.remove("on");$("#hint").textContent="Drag to move, scroll or pinch to zoom, and select anyone to trace their line. ⚠ marks details to verify.";paint()}

// Pan and zoom
function apply(){world.style.transform=`translate(${view.x}px,${view.y}px) scale(${view.k})`;stage.style.backgroundPosition=`${view.x}px ${view.y}px`}
function zoom(f,cx=stage.clientWidth/2,cy=stage.clientHeight/2){const k=Math.min(2,Math.max(.08,view.k*f)),r=k/view.k;view={k,x:cx-(cx-view.x)*r,y:cy-(cy-view.y)*r};apply()}
function center(id,k=1){const p=pos[id];if(!p)return;view={k,x:stage.clientWidth/2-p.x*k,y:stage.clientHeight/2-p.y*k};apply()}
function fit(ids){
  const pts=(ids||[]).map(i=>pos[i]).filter(Boolean);
  const x0=pts.length?Math.min(...pts.map(p=>p.x))-150:0,x1=pts.length?Math.max(...pts.map(p=>p.x))+150:size.w;
  const y0=pts.length?Math.min(...pts.map(p=>p.y))-90:0,y1=pts.length?Math.max(...pts.map(p=>p.y))+90:size.h;
  const top=64,h=stage.clientHeight-top-56,k=Math.min(1,stage.clientWidth/(x1-x0),h/(y1-y0));
  view={k,x:(stage.clientWidth-(x0+x1)*k)/2,y:top+(h-(y0+y1)*k)/2};apply();
}
const pointers=new Map();let moved=0;
stage.addEventListener("pointerdown",e=>{if(e.target.closest("aside,#zoom"))return;pointers.set(e.pointerId,e);moved=0});
addEventListener("pointermove",e=>{
  const old=pointers.get(e.pointerId);if(!old)return;
  const other=[...pointers.values()].find(p=>p.pointerId!==e.pointerId);
  moved+=Math.abs(e.clientX-old.clientX)+Math.abs(e.clientY-old.clientY);
  if(other){const r=stage.getBoundingClientRect(),d=p=>Math.hypot(p.clientX-other.clientX,p.clientY-other.clientY);zoom(d(e)/(d(old)||1),(e.clientX+other.clientX)/2-r.left,(e.clientY+other.clientY)/2-r.top)}
  else{view.x+=e.clientX-old.clientX;view.y+=e.clientY-old.clientY;apply();stage.classList.add("drag")}
  pointers.set(e.pointerId,e);
});
["pointerup","pointercancel"].forEach(t=>addEventListener(t,e=>{pointers.delete(e.pointerId);stage.classList.remove("drag")}));
stage.addEventListener("wheel",e=>{if(e.target.closest("aside"))return;e.preventDefault();const r=stage.getBoundingClientRect();zoom(Math.exp(-e.deltaY*.0015),e.clientX-r.left,e.clientY-r.top)},{passive:false});
world.addEventListener("click",e=>{const b=e.target.closest(".p");if(b&&moved<8)choose(b.dataset.id)});
panel.addEventListener("click",e=>{
  const go=e.target.closest("[data-go]");
  if(go){show(go.dataset.go);center(go.dataset.go)}
  else if(e.target.closest("[data-close]")){selected=null;panel.hidden=true;paint()}
  else if(e.target.closest("[data-edit]"))edit(selected);
});
$("#zin").onclick=()=>zoom(1.3);$("#zout").onclick=()=>zoom(1/1.3);$("#fit").onclick=()=>fit();
$("#old").onclick=()=>center("vit",.9);
$("#search").addEventListener("change",e=>{
  const q=e.target.value.trim().toLowerCase();if(!q)return;
  const list=[...people.values()];
  const p=list.find(p=>label(p).toLowerCase()===q)||list.find(p=>p.name.toLowerCase().includes(q));
  if(p){choose(p.id);center(p.id);e.target.value=""}
});
document.querySelectorAll("header [data-line]").forEach(b=>b.onclick=()=>{
  document.querySelectorAll("header [data-line]").forEach(x=>x.classList.toggle("on",x===b));lineFilter=b.dataset.line;paint();
});
$("#relate").onclick=()=>{
  if(relateFrom){endRelate();return}
  if(!selected){$("#hint").textContent="Select one person first, then choose this button.";return}
  relateFrom={id:selected};selected=null;panel.hidden=true;$("#relate").classList.add("on");
  $("#hint").textContent=`Now select someone to compare with ${people.get(relateFrom.id).name}.`;paint();
};
$("#backup").onclick=()=>{
  const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([JSON.stringify([...people.values()],null,2)],{type:"application/json"}));
  a.download="family-tree-backup.json";a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
};

// Editing
const form=$("#form"), dlg=$("#editor"), F=form.elements; let editing=null;
function edit(id){
  editing=id; const p=people.get(id)||{line:"B",parents:[]};
  const opts='<option value="">None</option>'+[...people.values()].filter(x=>x.id!==id).sort((a,b)=>a.name.localeCompare(b.name)).map(x=>`<option value="${esc(x.id)}">${esc(label(x))}</option>`).join("");
  form.reset(); for(const n of ["spouse","p1","p2"])F[n].innerHTML=opts;
  for(const n of ["name","born","died","line","place","married","job","notes","flag"])form.querySelector(`[name="${n}"]`).value=p[n]||(n==="line"?"B":"");
  F.spouse.value=id?spousesOf(id)[0]||"":"";F.p1.value=p.parents?.[0]||"";F.p2.value=p.parents?.[1]||"";F.unverified.checked=!!p.unverified;
  $("#remove").hidden=!id;dlg.showModal();
}
async function shrink(file){
  const img=await createImageBitmap(file),s=Math.min(1,320/Math.max(img.width,img.height)),c=document.createElement("canvas");
  c.width=Math.round(img.width*s);c.height=Math.round(img.height*s);c.getContext("2d").drawImage(img,0,0,c.width,c.height);return c.toDataURL("image/jpeg",.8);
}
async function save(id,data){
  try{await fb.save(id,data);return true}catch(err){alert("Not saved: "+err.message);return false}
}
form.onsubmit=async e=>{
  e.preventDefault();
  const id=editing||"p-"+crypto.randomUUID().slice(0,12), old=people.get(id);
  const data={};for(const n of ["name","born","died","line","place","married","job","notes","flag"])data[n]=form.querySelector(`[name="${n}"]`).value.trim();
  data.parents=[...new Set([F.p1.value,F.p2.value].filter(Boolean))];
  if(data.parents.some(p=>p===id||walk(id,childrenOf).has(p))){alert("A person's descendant can't also be their parent.");return}
  data.spouse=F.spouse.value;data.unverified=F.unverified.checked;
  data.photo=F.nophoto.checked?"":F.file.files[0]?await shrink(F.file.files[0]):old?.photo||"";
  // A marriage is stored on either partner, so clear the other side if it changed.
  for(const other of spousesOf(id))if(other!==data.spouse&&people.get(other).spouse===id)if(!await save(other,{spouse:""}))return;
  if(await save(id,data)){dlg.close();show(id);center(id)}
};
$("#cancel").onclick=()=>dlg.close();
$("#add").onclick=()=>edit(null);
$("#remove").onclick=async()=>{
  if(!confirm(`Remove ${people.get(editing).name} for everyone?`))return;
  if(await save(editing,{deleted:true})){dlg.close();selected=null;panel.hidden=true;paint()}
};

async function connect(){
  const btn=$("#auth");
  if(!window.FIREBASE_CONFIG){btn.onclick=()=>$("#hint").textContent="Editing isn't switched on yet. The site owner needs to finish the steps in SETUP.md.";return}
  const base="https://www.gstatic.com/firebasejs/10.14.1/firebase-";
  const [A,Au,S]=await Promise.all(["app","auth","firestore"].map(m=>import(base+m+".js")));
  const app=A.initializeApp(FIREBASE_CONFIG),auth=Au.getAuth(app),db=S.getFirestore(app);
  fb={save:(id,data)=>S.setDoc(S.doc(db,"people",id),data,{merge:true})};
  S.onSnapshot(S.collection(db,"people"),snap=>{overrides={};snap.forEach(d=>overrides[d.id]=d.data());build();render();if(selected&&!panel.hidden)show(selected)},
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
build();render();
if(innerWidth<700)center("tanner",.7);else fit();
connect().catch(()=>$("#hint").textContent="Editing service couldn't be reached. The tree is still viewable.");
})();
