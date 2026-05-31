import { useState, useRef, useEffect } from "react";

// Firebase via window (chargé depuis CDN dans index.html)
function fbRef(path)       { return window._fbRef(path); }
function fbSet(path, val)  { return window._fbRef(path).set(val); }
function fbUpd(path, val)  { return window._fbRef(path).update(val); }
function fbOn(path, cb)    { const r = window._fbRef(path); r.on('value', s => cb(s.val())); return r; }
function fbOff(ref)        { if(ref) ref.off(); }

function genCode() { return Math.random().toString(36).substring(2,6).toUpperCase(); }

const CELEBRITIES = [
  { id:1,  name:"Kylian Mbappé",       cat:"⚽ Sport",     tags:["sportif","homme","français","cheveux courts","sans barbe","jeune","noir"] },
  { id:2,  name:"Zinedine Zidane",     cat:"⚽ Sport",     tags:["sportif","homme","français","chauve","sans barbe","blanc"] },
  { id:3,  name:"Cristiano Ronaldo",   cat:"⚽ Sport",     tags:["sportif","homme","portugais","cheveux courts","sans barbe","blanc"] },
  { id:4,  name:"Novak Djokovic",      cat:"🎾 Sport",    tags:["sportif","homme","serbe","cheveux courts","sans barbe","blanc"] },
  { id:5,  name:"Serena Williams",     cat:"🎾 Sport",    tags:["sportive","femme","américaine","cheveux longs","noir"] },
  { id:6,  name:"Rafael Nadal",        cat:"🎾 Sport",    tags:["sportif","homme","espagnol","cheveux courts","sans barbe","blanc"] },
  { id:7,  name:"LeBron James",        cat:"🏀 Sport",    tags:["sportif","homme","américain","chauve","sans barbe","noir"] },
  { id:8,  name:"Antoine Griezmann",   cat:"⚽ Sport",     tags:["sportif","homme","français","cheveux courts","sans barbe","blanc"] },
  { id:10, name:"Céline Dion",         cat:"🎤 Musique",   tags:["chanteuse","femme","canadienne","cheveux longs","blanc"] },
  { id:11, name:"Aya Nakamura",        cat:"🎤 Musique",   tags:["chanteuse","femme","française","cheveux longs","noir"] },
  { id:12, name:"Stromae",             cat:"🎤 Musique",   tags:["chanteur","homme","belge","cheveux courts","sans barbe","blanc"] },
  { id:13, name:"Beyoncé",             cat:"🎤 Musique",   tags:["chanteuse","femme","américaine","cheveux longs","noir"] },
  { id:14, name:"Rihanna",             cat:"🎤 Musique",   tags:["chanteuse","femme","barbadienne","cheveux courts","noir"] },
  { id:15, name:"Ed Sheeran",          cat:"🎤 Musique",   tags:["chanteur","homme","britannique","cheveux courts","barbe","roux","blanc"] },
  { id:16, name:"Taylor Swift",        cat:"🎤 Musique",   tags:["chanteuse","femme","américaine","cheveux longs","blanc"] },
  { id:17, name:"Dua Lipa",            cat:"🎤 Musique",   tags:["chanteuse","femme","albanaise","cheveux longs","blanc"] },
  { id:18, name:"Billie Eilish",       cat:"🎤 Musique",   tags:["chanteuse","femme","américaine","cheveux longs","blanc","jeune"] },
  { id:19, name:"Angèle",              cat:"🎤 Musique",   tags:["chanteuse","femme","belge","cheveux courts","blanc","jeune"] },
  { id:20, name:"Jul",                 cat:"🎤 Musique",   tags:["chanteur","homme","français","cheveux courts","sans barbe","blanc","jeune"] },
  { id:30, name:"Leonardo DiCaprio",   cat:"🎬 Cinéma",    tags:["acteur","homme","américain","cheveux courts","barbe","blanc"] },
  { id:31, name:"Marion Cotillard",    cat:"🎬 Cinéma",    tags:["actrice","femme","française","cheveux longs","blanc"] },
  { id:32, name:"Meryl Streep",        cat:"🎬 Cinéma",    tags:["actrice","femme","américaine","cheveux longs","blanc"] },
  { id:33, name:"Brad Pitt",           cat:"🎬 Cinéma",    tags:["acteur","homme","américain","cheveux longs","barbe","blanc"] },
  { id:34, name:"Scarlett Johansson",  cat:"🎬 Cinéma",    tags:["actrice","femme","américaine","cheveux longs","blanc"] },
  { id:35, name:"Omar Sy",             cat:"🎬 Cinéma",    tags:["acteur","homme","français","cheveux courts","sans barbe","noir"] },
  { id:40, name:"Emmanuel Macron",     cat:"🏛️ Politique",  tags:["politique","homme","français","cheveux courts","sans barbe","blanc"] },
  { id:41, name:"Donald Trump",        cat:"🏛️ Politique",  tags:["politique","homme","américain","cheveux longs","sans barbe","blanc","vieux"] },
  { id:42, name:"Angela Merkel",       cat:"🏛️ Politique",  tags:["politique","femme","allemande","cheveux courts","blanc"] },
  { id:43, name:"Barack Obama",        cat:"🏛️ Politique",  tags:["politique","homme","américain","chauve","sans barbe","noir"] },
  { id:44, name:"Marine Le Pen",       cat:"🏛️ Politique",  tags:["politique","femme","française","cheveux longs","blanc"] },
  { id:45, name:"Vladimir Poutine",    cat:"🏛️ Politique",  tags:["politique","homme","russe","chauve","sans barbe","blanc","vieux"] },
  { id:46, name:"Volodymyr Zelensky",  cat:"🏛️ Politique",  tags:["politique","homme","ukrainien","cheveux courts","barbe","blanc"] },
  { id:47, name:"Jean-Luc Mélenchon", cat:"🏛️ Politique",  tags:["politique","homme","français","chauve","sans barbe","blanc","vieux"] },
  { id:50, name:"Elon Musk",           cat:"💻 Tech",      tags:["entrepreneur","homme","américain","chauve","sans barbe","blanc"] },
  { id:51, name:"Cyril Hanouna",       cat:"📺 Médias",    tags:["animateur","homme","français","cheveux courts","sans barbe","blanc"] },
  { id:52, name:"Oprah Winfrey",       cat:"📺 Médias",    tags:["animatrice","femme","américaine","cheveux longs","noir"] },
];

const PRESET_QS = [
  { id:"femme",     text:"Est-ce une femme ?",                   match: c=>c.tags.includes("femme") },
  { id:"sportif",   text:"Est-ce un(e) sportif(ve) ?",           match: c=>c.tags.includes("sportif")||c.tags.includes("sportive") },
  { id:"chanteur",  text:"Est-ce un(e) chanteur/chanteuse ?",    match: c=>c.tags.includes("chanteur")||c.tags.includes("chanteuse") },
  { id:"acteur",    text:"Est-ce un(e) acteur/actrice ?",        match: c=>c.tags.includes("acteur")||c.tags.includes("actrice") },
  { id:"politique", text:"Est-ce un(e) politique ?",             match: c=>c.tags.includes("politique") },
  { id:"français",  text:"Est-ce une personnalité française ?",  match: c=>c.tags.includes("français")||c.tags.includes("française") },
  { id:"américain", text:"Est-ce une personnalité américaine ?", match: c=>c.tags.includes("américain")||c.tags.includes("américaine") },
  { id:"chevlongs", text:"A-t-il/elle les cheveux longs ?",      match: c=>c.tags.includes("cheveux longs") },
  { id:"chauve",    text:"Est-il/elle chauve ?",                 match: c=>c.tags.includes("chauve") },
  { id:"barbe",     text:"A-t-il une barbe ?",                   match: c=>c.tags.includes("barbe") },
  { id:"noir",      text:"Est-il/elle noir(e) ?",                match: c=>c.tags.includes("noir") },
  { id:"vieux",     text:"A-t-il/elle plus de 60 ans ?",         match: c=>c.tags.includes("vieux") },
  { id:"jeune",     text:"A-t-il/elle moins de 30 ans ?",        match: c=>c.tags.includes("jeune") },
  { id:"roux",      text:"Est-il/elle roux/rousse ?",            match: c=>c.tags.includes("roux") },
];

const PC = {
  p1:{ main:"#FF6B6B", bg:"#2d1515", accent:"#ff9a9a", label:"Joueur 1" },
  p2:{ main:"#4ECDC4", bg:"#132d2b", accent:"#7ee8e3", label:"Joueur 2" },
};

const S = `
  @keyframes spin  { to{transform:rotate(360deg)} }
  @keyframes float { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-10px)} }
  @keyframes slide { from{opacity:0;transform:translateY(12px)} to{opacity:1;transform:translateY(0)} }
  @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:.35} }
  @keyframes pop   { 0%{transform:scale(.8);opacity:0} 70%{transform:scale(1.06)} 100%{transform:scale(1);opacity:1} }
`;

function shuffle(arr) { return [...arr].sort(()=>Math.random()-.5); }

// ── Avatar ────────────────────────────────────────────────────────────────────
const AV_CACHE = {};
function Avatar({ celeb, size=80 }) {
  const [svg, setSvg]         = useState(AV_CACHE[celeb?.id]||null);
  const [loading, setLoading] = useState(!AV_CACHE[celeb?.id]&&!!celeb);
  useEffect(()=>{
    if (!celeb||AV_CACHE[celeb.id]) return;
    setLoading(true);
    fetch("https://api.anthropic.com/v1/messages",{
      method:"POST", headers:{"Content-Type":"application/json"},
      body:JSON.stringify({ model:"claude-sonnet-4-20250514", max_tokens:900,
        messages:[{role:"user",content:`Génère UNIQUEMENT du SVG (viewBox="0 0 100 100"): avatar cartoon minimaliste de ${celeb.name} (${celeb.tags.join(", ")}). Flat design coloré, traits distinctifs. UNIQUEMENT LE SVG BRUT sans backticks.`}]})
    }).then(r=>r.json()).then(d=>{
      const raw=d.content?.find(b=>b.type==="text")?.text||"";
      const clean=raw.replace(/```svg|```/g,"").trim();
      AV_CACHE[celeb.id]=clean; setSvg(clean);
    }).catch(()=>setSvg(null)).finally(()=>setLoading(false));
  },[celeb?.id]);
  const bg=celeb?.cat.includes("Sport")?"#E8F5E9":celeb?.cat.includes("Musique")?"#FFF3E0":celeb?.cat.includes("Cinéma")?"#FCE4EC":celeb?.cat.includes("Politique")?"#E3F2FD":"#F3E5F5";
  return (
    <div style={{width:size,height:size,borderRadius:"50%",background:bg,overflow:"hidden",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>
      {loading?<div style={{width:size*.35,height:size*.35,border:`${size*.04}px solid #ddd`,borderTopColor:"#999",borderRadius:"50%",animation:"spin .8s linear infinite"}}/>
        :svg?<div style={{width:"100%",height:"100%"}} dangerouslySetInnerHTML={{__html:svg}}/>
        :<span style={{fontSize:size*.42}}>{celeb?.cat.split(" ")[0]}</span>}
    </div>
  );
}

function MiniCard({ celeb, elim, onToggle }) {
  return (
    <div onClick={onToggle} title={celeb.name} style={{cursor:"pointer",opacity:elim?.22:1,transition:"all .2s",display:"flex",flexDirection:"column",alignItems:"center",gap:3,padding:"6px 4px",borderRadius:10,background:elim?"rgba(255,255,255,.02)":"rgba(255,255,255,.08)",border:`1px solid ${elim?"transparent":"rgba(255,255,255,.15)"}`,transform:elim?"scale(.88)":"scale(1)",position:"relative"}}>
      <Avatar celeb={celeb} size={42}/>
      <span style={{fontSize:8,color:"rgba(255,255,255,.7)",textAlign:"center",lineHeight:1.2,maxWidth:52,overflow:"hidden",display:"-webkit-box",WebkitLineClamp:2,WebkitBoxOrient:"vertical"}}>{celeb.name}</span>
      {elim&&<div style={{position:"absolute",inset:0,display:"flex",alignItems:"center",justifyContent:"center",fontSize:18,borderRadius:10}}>❌</div>}
    </div>
  );
}

function useRoom(code) {
  const [state, setState] = useState(null);
  const refHandle = useRef(null);
  useEffect(()=>{
    if (!code) return;
    refHandle.current = fbOn(`rooms/${code}`, setState);
    return ()=>fbOff(refHandle.current);
  },[code]);
  return state;
}

// ── Lobby ─────────────────────────────────────────────────────────────────────
function Lobby({ onCreate, onJoin }) {
  const [code, setCode] = useState("");
  const [tab,  setTab]  = useState(null);
  return (
    <div style={{minHeight:"100vh",background:"radial-gradient(ellipse at 30% 20%,#1a0533,#0d0d1a 60%,#000)",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",fontFamily:"Georgia,serif",padding:24,textAlign:"center"}}>
      <style>{S}</style>
      <div style={{fontSize:68,animation:"float 3s ease-in-out infinite",marginBottom:14}}>🌟</div>
      <h1 style={{fontSize:48,fontWeight:"bold",margin:"0 0 6px",letterSpacing:-2,background:"linear-gradient(135deg,#fff 30%,#FFD700)",WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent"}}>Qui est-ce ?</h1>
      <p style={{color:"#8899cc",fontSize:14,marginBottom:40,letterSpacing:1}}>Le jeu des célébrités en ligne</p>
      {!tab&&(
        <div style={{display:"flex",flexDirection:"column",gap:12,width:"100%",maxWidth:320}}>
          <button onClick={()=>setTab("create")} style={{background:"linear-gradient(135deg,#FF6B6B,#FF8E53)",color:"white",border:"none",borderRadius:18,padding:"18px",fontSize:17,fontWeight:"bold",cursor:"pointer",boxShadow:"0 10px 36px rgba(255,100,80,.4)"}}>🌐 Créer une partie</button>
          <button onClick={()=>setTab("join")}   style={{background:"linear-gradient(135deg,#4ECDC4,#2196F3)",color:"white",border:"none",borderRadius:18,padding:"18px",fontSize:17,fontWeight:"bold",cursor:"pointer",boxShadow:"0 10px 36px rgba(78,205,196,.35)"}}>🔗 Rejoindre une partie</button>
        </div>
      )}
      {tab==="create"&&(
        <div style={{width:"100%",maxWidth:320,animation:"slide .3s ease"}}>
          <div style={{background:"rgba(255,100,80,.1)",border:"2px solid #FF6B6B",borderRadius:20,padding:"26px 22px",marginBottom:16,lineHeight:1.8}}>
            <div style={{fontSize:36,marginBottom:10}}>🎮</div>
            <div style={{color:"white",fontWeight:"bold",fontSize:16,marginBottom:6}}>Tu crées la salle</div>
            <div style={{color:"rgba(255,255,255,.5)",fontSize:13}}>Un code à 4 lettres sera généré.<br/>Envoie-le à ton ami !</div>
          </div>
          <button onClick={onCreate} style={{width:"100%",background:"linear-gradient(135deg,#FF6B6B,#FF8E53)",color:"white",border:"none",borderRadius:16,padding:"15px",fontSize:17,fontWeight:"bold",cursor:"pointer"}}>Créer →</button>
          <button onClick={()=>setTab(null)} style={{width:"100%",marginTop:8,background:"transparent",color:"#555",border:"none",padding:10,cursor:"pointer",fontSize:14}}>← Retour</button>
        </div>
      )}
      {tab==="join"&&(
        <div style={{width:"100%",maxWidth:320,animation:"slide .3s ease"}}>
          <div style={{color:"rgba(255,255,255,.7)",fontSize:15,marginBottom:12}}>Entre le code de la salle</div>
          <input value={code} onChange={e=>setCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g,"").slice(0,4))} placeholder="Ex : XKQT" maxLength={4}
            style={{width:"100%",boxSizing:"border-box",background:"rgba(78,205,196,.1)",border:"2px solid #4ECDC4",borderRadius:14,padding:"18px",color:"white",fontSize:36,fontWeight:"bold",outline:"none",fontFamily:"Georgia,serif",textAlign:"center",letterSpacing:10,marginBottom:14}}/>
          <button onClick={()=>code.length===4&&onJoin(code)} disabled={code.length<4}
            style={{width:"100%",background:code.length===4?"linear-gradient(135deg,#4ECDC4,#2196F3)":"rgba(255,255,255,.1)",color:code.length===4?"white":"#555",border:"none",borderRadius:16,padding:"15px",fontSize:17,fontWeight:"bold",cursor:code.length===4?"pointer":"not-allowed"}}>
            Rejoindre →
          </button>
          <button onClick={()=>setTab(null)} style={{width:"100%",marginTop:8,background:"transparent",color:"#555",border:"none",padding:10,cursor:"pointer",fontSize:14}}>← Retour</button>
        </div>
      )}
    </div>
  );
}

// ── Waiting Room ──────────────────────────────────────────────────────────────
function WaitingRoom({ code, room, mySlot, onNameSent }) {
  const [name,   setName]   = useState("");
  const [sent,   setSent]   = useState(false);
  const [copied, setCopied] = useState(false);
  const oppSlot = mySlot==="p1"?"p2":"p1";
  const oppName = room?.[oppSlot]?.name;
  function send() { if (!name.trim()) return; onNameSent(name.trim()); setSent(true); }
  function copyCode() { navigator.clipboard?.writeText(code).catch(()=>{}); setCopied(true); setTimeout(()=>setCopied(false),2000); }
  return (
    <div style={{minHeight:"100vh",background:"radial-gradient(ellipse at top,#1a0533,#0d0d1a)",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",fontFamily:"Georgia,serif",padding:24,textAlign:"center"}}>
      <style>{S}</style>
      <div style={{marginBottom:28}}>
        <div style={{color:"rgba(255,255,255,.45)",fontSize:11,letterSpacing:2,textTransform:"uppercase",marginBottom:8}}>Code de la salle</div>
        <div onClick={copyCode} style={{fontSize:56,fontWeight:"bold",letterSpacing:14,color:"gold",textShadow:"0 0 30px rgba(255,200,0,.5)",cursor:"pointer",userSelect:"none"}}>{code}</div>
        <div style={{color:copied?"#4ECDC4":"rgba(255,255,255,.35)",fontSize:13,marginTop:8,transition:"color .3s"}}>{copied?"✅ Copié !":"Tape pour copier — envoie ce code à ton ami !"}</div>
      </div>
      <div style={{width:"100%",maxWidth:340,marginBottom:24}}>
        {["p1","p2"].map(slot=>{
          const n=room?.[slot]?.name;
          return (
            <div key={slot} style={{display:"flex",alignItems:"center",gap:14,background:"rgba(255,255,255,.05)",border:`1px solid ${n?"rgba(78,205,196,.4)":"rgba(255,255,255,.1)"}`,borderRadius:14,padding:"14px 18px",marginBottom:10,transition:"all .3s"}}>
              <div style={{width:36,height:36,borderRadius:"50%",background:PC[slot].main,display:"flex",alignItems:"center",justifyContent:"center",fontSize:n?"20px":"15px",flexShrink:0}}>{n?"✓":slot==="p1"?"1":"2"}</div>
              <div style={{textAlign:"left"}}>
                <div style={{color:"rgba(255,255,255,.4)",fontSize:10,textTransform:"uppercase",letterSpacing:1}}>{PC[slot].label}{slot===mySlot?" (toi)":""}</div>
                <div style={{color:n?"#4ECDC4":"rgba(255,255,255,.25)",fontSize:15,fontWeight:"bold"}}>{n||"En attente…"}</div>
              </div>
              {n&&<div style={{marginLeft:"auto",fontSize:20,animation:"pop .4s ease"}}>✅</div>}
            </div>
          );
        })}
      </div>
      {!sent?(
        <div style={{width:"100%",maxWidth:320}}>
          <div style={{color:"rgba(255,255,255,.6)",fontSize:14,marginBottom:10}}>Ton prénom :</div>
          <div style={{display:"flex",gap:8}}>
            <input value={name} onChange={e=>setName(e.target.value)} onKeyDown={e=>e.key==="Enter"&&send()} placeholder="Ex : Mehdi"
              style={{flex:1,background:"rgba(255,255,255,.08)",border:`2px solid ${PC[mySlot].main}`,borderRadius:12,padding:"13px 16px",color:"white",fontSize:16,outline:"none",fontFamily:"Georgia,serif"}}/>
            <button onClick={send} disabled={!name.trim()} style={{background:PC[mySlot].main,color:"white",border:"none",borderRadius:12,padding:"13px 18px",fontSize:16,cursor:name.trim()?"pointer":"not-allowed",fontWeight:"bold"}}>OK</button>
          </div>
        </div>
      ):!oppName?(
        <div style={{color:"rgba(255,255,255,.4)",fontSize:14,display:"flex",alignItems:"center",gap:8}}>
          <div style={{width:9,height:9,borderRadius:"50%",background:"#4ECDC4",animation:"pulse 1s ease infinite"}}/>
          En attente de l'autre joueur…
        </div>
      ):(
        <div style={{color:"#4ECDC4",fontSize:16,fontWeight:"bold",animation:"pulse 1.2s ease infinite"}}>🎉 Les deux joueurs sont là ! La partie commence…</div>
      )}
    </div>
  );
}

function PickWait({ playerName, color }) {
  return (
    <div style={{minHeight:"100vh",background:`radial-gradient(ellipse at top,${color.bg},#0d0d0d)`,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",fontFamily:"Georgia,serif",padding:24,textAlign:"center"}}>
      <style>{S}</style>
      <div style={{fontSize:52,marginBottom:16,animation:"pulse 1.5s ease infinite"}}>⏳</div>
      <div style={{color:"white",fontSize:20,fontWeight:"bold",marginBottom:8}}>{playerName}</div>
      <div style={{color:"rgba(255,255,255,.5)",fontSize:15}}>L'adversaire choisit sa célébrité…</div>
    </div>
  );
}

function PickCelebs({ playerName, color, onPick }) {
  const [hov, setHov] = useState(null);
  const [celebs] = useState(()=>shuffle(CELEBRITIES));
  return (
    <div style={{minHeight:"100vh",background:`radial-gradient(ellipse at top,${color.bg},#0d0d0d)`,fontFamily:"Georgia,serif",padding:"18px 12px 32px"}}>
      <style>{S}</style>
      <div style={{maxWidth:560,margin:"0 auto"}}>
        <div style={{background:`linear-gradient(135deg,${color.main},${color.accent})`,borderRadius:20,padding:"16px 20px",marginBottom:18,textAlign:"center",boxShadow:`0 10px 40px ${color.main}44`}}>
          <div style={{fontSize:11,color:"rgba(255,255,255,.75)",letterSpacing:2,textTransform:"uppercase",marginBottom:5}}>🤫 Ton adversaire ne voit pas ton écran</div>
          <div style={{fontSize:20,fontWeight:"bold",color:"white"}}>{playerName} — choisis ta célébrité secrète !</div>
        </div>
        <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:10}}>
          {celebs.map(c=>(
            <div key={c.id} onClick={()=>onPick(c)} onMouseEnter={()=>setHov(c.id)} onMouseLeave={()=>setHov(null)}
              style={{background:hov===c.id?`${color.main}33`:"rgba(255,255,255,.06)",border:`2px solid ${hov===c.id?color.main:"rgba(255,255,255,.1)"}`,borderRadius:14,padding:"10px 6px",cursor:"pointer",textAlign:"center",transition:"all .18s",transform:hov===c.id?"translateY(-3px) scale(1.04)":"none"}}>
              <div style={{display:"flex",justifyContent:"center",marginBottom:5}}><Avatar celeb={c} size={50}/></div>
              <div style={{fontSize:10,color:"rgba(255,255,255,.85)",fontWeight:"bold",lineHeight:1.3}}>{c.name}</div>
              <div style={{fontSize:9,color:"rgba(255,255,255,.35)",marginTop:2}}>{c.cat}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function ResultScreen({ winner, room, mySlot, code }) {
  const loserSlot  = winner==="p1"?"p2":"p1";
  const hiddenCeleb= room?.[loserSlot]?.secret;
  const iWon       = winner===mySlot;
  return (
    <div style={{minHeight:"100vh",background:"radial-gradient(ellipse at top,#1a1200,#0d0d0d)",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",fontFamily:"Georgia,serif",padding:24,textAlign:"center"}}>
      <style>{S}</style>
      <div style={{fontSize:iWon?72:52,animation:"float 2s ease-in-out infinite",marginBottom:10}}>{iWon?"🏆":"😢"}</div>
      <h1 style={{fontSize:34,color:iWon?"gold":"#ff6b6b",margin:"10px 0 8px"}}>{iWon?"Tu as gagné !":"Tu as perdu…"}</h1>
      <p style={{color:"#8899cc",fontSize:15,marginBottom:24}}>La célébrité secrète de {room?.[loserSlot]?.name||PC[loserSlot].label} était…</p>
      <div style={{background:"rgba(255,255,255,.07)",border:`3px solid ${iWon?"gold":"#ff6b6b"}`,borderRadius:24,padding:"26px 40px",marginBottom:36,display:"flex",flexDirection:"column",alignItems:"center",gap:12}}>
        <Avatar celeb={hiddenCeleb} size={90}/>
        <div style={{fontSize:22,fontWeight:"bold",color:"white"}}>{hiddenCeleb?.name}</div>
        <div style={{fontSize:13,color:"#8899cc"}}>{hiddenCeleb?.cat}</div>
      </div>
      <button onClick={()=>fbUpd(`rooms/${code}/game`,{winner:null,phase:"question",current:"p1",askedIds:[],eliminated:{p1:[],p2:[]},pendingQ:null,chat:null})}
        style={{background:"linear-gradient(135deg,#FF6B6B,#FF8E53)",color:"white",border:"none",borderRadius:16,padding:"15px 42px",fontSize:17,fontWeight:"bold",cursor:"pointer"}}>
        🔄 Rejouer
      </button>
    </div>
  );
}

function GameBoard({ room, mySlot, myName, oppName, code }) {
  const oppSlot    = mySlot==="p1"?"p2":"p1";
  const game       = room?.game||{};
  const current    = game.current||"p1";
  const phase      = game.phase||"question";
  const askedIds   = game.askedIds||[];
  const eliminated = game.eliminated||{p1:[],p2:[]};
  const mySecret   = room?.[mySlot]?.secret;
  const oppSecret  = room?.[oppSlot]?.secret;
  const chatLog    = game.chat?Object.values(game.chat).sort((a,b)=>a.ts-b.ts):[];
  const pendingQ   = game.pendingQ||null;
  const winner     = game.winner||null;
  const isMyTurn   = current===mySlot;
  const col        = PC[current];
  const myCol      = PC[mySlot];
  const oppCol     = PC[oppSlot];
  const remaining  = CELEBRITIES.filter(c=>!(eliminated[mySlot]||[]).includes(c.id));
  const availableQs= PRESET_QS.filter(q=>!askedIds.includes(q.id));
  const [showBoard, setShowBoard] = useState(true);
  const [guessText, setGuessText] = useState("");
  const [chatInput, setChatInput] = useState("");
  const chatBottom = useRef(null);
  useEffect(()=>{ chatBottom.current?.scrollIntoView({behavior:"smooth"}); },[chatLog.length]);

  if (winner) return <ResultScreen winner={winner} room={room} mySlot={mySlot} code={code}/>;

  async function flipCard(id) {
    const cur=eliminated[mySlot]||[];
    const next=cur.includes(id)?cur.filter(x=>x!==id):[...cur,id];
    await fbUpd(`rooms/${code}/game`,{[`eliminated/${mySlot}`]:next});
  }
  async function askPreset(q) {
    await fbUpd(`rooms/${code}/game`,{pendingQ:{text:q.text,id:q.id,from:mySlot},phase:"pendingAnswer"});
  }
  async function answerPreset(yes) {
    if (!pendingQ) return;
    const asker=pendingQ.from;
    const qMatch=PRESET_QS.find(q=>q.id===pendingQ.id);
    const askerElim=eliminated[asker]||[];
    const oppSecretForAsker=room?.[asker==="p1"?"p2":"p1"]?.secret;
    const toElim=CELEBRITIES.filter(c=>!askerElim.includes(c.id)).filter(c=>c.id!==oppSecretForAsker?.id).filter(c=>yes?!qMatch.match(c):qMatch.match(c)).map(c=>c.id);
    await fbUpd(`rooms/${code}/game`,{[`eliminated/${asker}`]:[...askerElim,...toElim],askedIds:[...askedIds,pendingQ.id],pendingQ:null,phase:"question",current:asker==="p1"?"p2":"p1"});
  }
  async function sendChat() {
    const txt=chatInput.trim(); if(!txt) return;
    setChatInput("");
    const ts=Date.now();
    await fbSet(`rooms/${code}/game/chat/${ts}`,{who:mySlot,text:txt,ts,isAnswer:false});
    await fbUpd(`rooms/${code}/game`,{pendingQ:{text:txt,from:mySlot},phase:"pendingAnswer"});
  }
  async function answerChat(yes) {
    if(!pendingQ) return;
    const ts=Date.now();
    await fbSet(`rooms/${code}/game/chat/${ts}`,{who:mySlot,text:yes?"✅ OUI":"❌ NON",ts,isAnswer:true});
    await fbUpd(`rooms/${code}/game`,{pendingQ:null,phase:"question",current:pendingQ.from==="p1"?"p2":"p1"});
  }
  async function submitGuess() {
    const target=oppSecret?.name?.toLowerCase()||"";
    const g=guessText.toLowerCase().trim();
    const ok=target.includes(g)||g.split(" ").some(w=>w.length>2&&target.includes(w));
    await fbUpd(`rooms/${code}/game`,{winner:ok?mySlot:oppSlot,phase:"result"});
  }

  const bname=who=>who===mySlot?myName:oppName;
  const gameMode = game.mode||"preset";

  return (
    <div style={{minHeight:"100vh",background:`radial-gradient(ellipse at top left,${isMyTurn?myCol.bg:oppCol.bg},#0d0d0d 60%)`,fontFamily:"Georgia,serif",padding:"14px 12px 32px",transition:"background .5s"}}>
      <style>{S}</style>
      <div style={{maxWidth:560,margin:"0 auto"}}>
        <div style={{background:`linear-gradient(135deg,${col.main}cc,${col.accent}88)`,borderRadius:18,padding:"12px 18px",display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:14,boxShadow:`0 8px 28px ${col.main}44`}}>
          <div>
            <div style={{color:"rgba(255,255,255,.6)",fontSize:10,textTransform:"uppercase",letterSpacing:1.5}}>{isMyTurn?"🎯 Ton tour":"⏳ Tour de"}</div>
            <div style={{color:"white",fontWeight:"bold",fontSize:18}}>{isMyTurn?"À toi !":bname(current)}</div>
          </div>
          <div style={{display:"flex",alignItems:"center",gap:8}}>
            <div style={{fontSize:10,color:"rgba(255,255,255,.55)",background:"rgba(0,0,0,.2)",borderRadius:8,padding:"3px 8px"}}>🌐 {code}</div>
            <div style={{textAlign:"right"}}>
              <div style={{color:"rgba(255,255,255,.6)",fontSize:10,textTransform:"uppercase"}}>Restants</div>
              <div style={{color:"white",fontWeight:"bold",fontSize:18}}>{remaining.length}<span style={{fontSize:11,opacity:.55}}> / {CELEBRITIES.length}</span></div>
            </div>
          </div>
        </div>

        {mySecret&&(
          <div style={{background:"rgba(255,255,255,.04)",border:"1px solid rgba(255,255,255,.1)",borderRadius:14,padding:"10px 14px",marginBottom:14,display:"flex",alignItems:"center",gap:12}}>
            <Avatar celeb={mySecret} size={44}/>
            <div>
              <div style={{color:"rgba(255,255,255,.4)",fontSize:10,textTransform:"uppercase",letterSpacing:1}}>Ta célébrité secrète</div>
              <div style={{color:"white",fontWeight:"bold",fontSize:15}}>{mySecret.name}</div>
            </div>
            <div style={{marginLeft:"auto",fontSize:18}}>🤫</div>
          </div>
        )}

        <div style={{background:"rgba(255,255,255,.04)",borderRadius:18,padding:"12px 10px",marginBottom:14,border:"1px solid rgba(255,255,255,.08)"}}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:10}}>
            <span style={{color:"rgba(255,255,255,.45)",fontSize:11,fontWeight:"bold",letterSpacing:1,textTransform:"uppercase"}}>🎯 Ton plateau</span>
            <button onClick={()=>setShowBoard(b=>!b)} style={{background:"rgba(255,255,255,.07)",border:"none",color:"rgba(255,255,255,.45)",borderRadius:8,padding:"4px 10px",cursor:"pointer",fontSize:12}}>{showBoard?"Masquer ▲":"Afficher ▼"}</button>
          </div>
          {showBoard&&(
            <>
              <div style={{display:"grid",gridTemplateColumns:"repeat(6,1fr)",gap:5}}>
                {CELEBRITIES.map(c=><MiniCard key={c.id} celeb={c} elim={(eliminated[mySlot]||[]).includes(c.id)} onToggle={()=>flipCard(c.id)}/>)}
              </div>
              <p style={{color:"rgba(255,255,255,.18)",fontSize:10,textAlign:"center",marginTop:8,marginBottom:0}}>Tape une carte pour l'éliminer / rétablir</p>
            </>
          )}
        </div>

        {gameMode==="preset"&&isMyTurn&&phase==="question"&&(
          <div style={{animation:"slide .3s ease"}}>
            <div style={{color:"rgba(255,255,255,.8)",fontSize:14,fontWeight:"bold",marginBottom:10}}>❓ Pose une question à {oppName} :</div>
            <div style={{display:"flex",flexDirection:"column",gap:7,marginBottom:12}}>
              {availableQs.map(q=>(
                <button key={q.id} onClick={()=>askPreset(q)}
                  style={{background:"rgba(255,255,255,.06)",border:`1px solid ${myCol.main}55`,color:"white",borderRadius:12,padding:"12px 16px",textAlign:"left",cursor:"pointer",fontSize:14,transition:"all .15s"}}
                  onMouseEnter={e=>{e.currentTarget.style.background=`${myCol.main}28`;e.currentTarget.style.borderColor=myCol.main;}}
                  onMouseLeave={e=>{e.currentTarget.style.background="rgba(255,255,255,.06)";e.currentTarget.style.borderColor=`${myCol.main}55`;}}>
                  {q.text}
                </button>
              ))}
            </div>
            <button onClick={()=>fbUpd(`rooms/${code}/game`,{phase:"guess"})} style={{width:"100%",background:"linear-gradient(135deg,#FFD700,#FF8E53)",color:"#1a0a00",border:"none",borderRadius:14,padding:"14px",fontSize:15,fontWeight:"bold",cursor:"pointer"}}>🎯 Je sais ! Deviner maintenant</button>
          </div>
        )}
        {gameMode==="preset"&&isMyTurn&&phase==="pendingAnswer"&&(
          <div style={{textAlign:"center",color:"rgba(255,255,255,.4)",fontSize:14,padding:"22px",background:"rgba(255,255,255,.04)",borderRadius:14,display:"flex",alignItems:"center",justifyContent:"center",gap:10}}>
            <div style={{width:9,height:9,borderRadius:"50%",background:oppCol.main,animation:"pulse 1s ease infinite"}}/>{oppName} réfléchit…
          </div>
        )}
        {gameMode==="preset"&&!isMyTurn&&phase==="pendingAnswer"&&pendingQ?.from===current&&(
          <div style={{background:"rgba(255,255,255,.06)",border:`2px solid ${myCol.main}66`,borderRadius:18,padding:"22px",textAlign:"center",animation:"slide .3s ease"}}>
            <div style={{color:"rgba(255,255,255,.5)",fontSize:11,textTransform:"uppercase",letterSpacing:1,marginBottom:10}}>{bname(current)} te pose cette question</div>
            <div style={{color:"white",fontSize:20,fontWeight:"bold",marginBottom:8,lineHeight:1.4}}>« {pendingQ.text} »</div>
            <div style={{color:myCol.main,fontSize:13,fontWeight:"bold",marginBottom:22}}>Réponds honnêtement !</div>
            <div style={{display:"flex",gap:14,justifyContent:"center"}}>
              <button onClick={()=>answerPreset(true)}  style={{background:"linear-gradient(135deg,#2ECC71,#27AE60)",color:"white",border:"none",borderRadius:16,padding:"14px 30px",fontSize:22,fontWeight:"bold",cursor:"pointer"}}>✅ OUI</button>
              <button onClick={()=>answerPreset(false)} style={{background:"linear-gradient(135deg,#E74C3C,#C0392B)",color:"white",border:"none",borderRadius:16,padding:"14px 30px",fontSize:22,fontWeight:"bold",cursor:"pointer"}}>❌ NON</button>
            </div>
          </div>
        )}
        {gameMode==="preset"&&!isMyTurn&&phase==="question"&&(
          <div style={{textAlign:"center",color:"rgba(255,255,255,.4)",fontSize:14,padding:"22px",background:"rgba(255,255,255,.04)",borderRadius:14,display:"flex",alignItems:"center",justifyContent:"center",gap:10}}>
            <div style={{width:9,height:9,borderRadius:"50%",background:oppCol.main,animation:"pulse 1s ease infinite"}}/>{oppName} choisit sa question…
          </div>
        )}

        {gameMode==="chat"&&(
          <>
            <div style={{background:"rgba(0,0,0,.3)",borderRadius:16,padding:"12px",minHeight:130,maxHeight:260,overflowY:"auto",display:"flex",flexDirection:"column",gap:8,marginBottom:10}}>
              {chatLog.length===0&&<div style={{color:"rgba(255,255,255,.22)",fontSize:13,textAlign:"center",margin:"auto"}}>{isMyTurn?"Pose ta première question !":"En attente de "+oppName+"…"}</div>}
              {chatLog.map((m,i)=>(
                <div key={i} style={{display:"flex",flexDirection:"column",alignItems:m.who===mySlot?"flex-end":"flex-start"}}>
                  <div style={{fontSize:10,color:"rgba(255,255,255,.3)",marginBottom:2,paddingInline:6}}>{bname(m.who)}</div>
                  <div style={{background:m.isAnswer?(m.text.includes("OUI")?"rgba(46,204,113,.2)":"rgba(231,76,60,.2)"):`${m.who===mySlot?myCol.main:oppCol.main}22`,border:`1px solid ${m.isAnswer?(m.text.includes("OUI")?"#2ECC71":"#E74C3C"):(m.who===mySlot?myCol.main:oppCol.main)+"55"}`,color:"white",borderRadius:12,padding:"8px 14px",fontSize:14,maxWidth:"80%",fontWeight:m.isAnswer?"bold":"normal"}}>{m.text}</div>
                </div>
              ))}
              <div ref={chatBottom}/>
            </div>
            {isMyTurn&&phase==="question"&&(
              <>
                <div style={{display:"flex",gap:8,marginBottom:10}}>
                  <input value={chatInput} onChange={e=>setChatInput(e.target.value)} onKeyDown={e=>e.key==="Enter"&&chatInput.trim()&&sendChat()} placeholder="Écris ta question…"
                    style={{flex:1,background:"rgba(255,255,255,.08)",border:`2px solid ${myCol.main}66`,borderRadius:12,padding:"12px 14px",color:"white",fontSize:14,outline:"none",fontFamily:"Georgia,serif"}}/>
                  <button onClick={sendChat} disabled={!chatInput.trim()} style={{background:chatInput.trim()?myCol.main:"rgba(255,255,255,.1)",color:"white",border:"none",borderRadius:12,padding:"12px 16px",cursor:chatInput.trim()?"pointer":"not-allowed",fontSize:18}}>➤</button>
                </div>
                <button onClick={()=>fbUpd(`rooms/${code}/game`,{phase:"guess"})} style={{width:"100%",background:"linear-gradient(135deg,#FFD700,#FF8E53)",color:"#1a0a00",border:"none",borderRadius:14,padding:"13px",fontSize:15,fontWeight:"bold",cursor:"pointer"}}>🎯 Je sais ! Deviner maintenant</button>
              </>
            )}
            {isMyTurn&&phase==="pendingAnswer"&&(
              <div style={{textAlign:"center",color:"rgba(255,255,255,.4)",fontSize:14,padding:"18px",background:"rgba(255,255,255,.04)",borderRadius:12,display:"flex",alignItems:"center",justifyContent:"center",gap:10}}>
                <div style={{width:9,height:9,borderRadius:"50%",background:oppCol.main,animation:"pulse 1s ease infinite"}}/>{oppName} répond…
              </div>
            )}
            {!isMyTurn&&phase==="pendingAnswer"&&pendingQ&&(
              <div style={{background:"rgba(255,255,255,.06)",border:`2px solid ${myCol.main}66`,borderRadius:18,padding:"20px",textAlign:"center",animation:"slide .3s ease"}}>
                <div style={{color:"rgba(255,255,255,.5)",fontSize:11,textTransform:"uppercase",letterSpacing:1,marginBottom:10}}>{bname(current)} te demande</div>
                <div style={{color:"white",fontSize:18,fontWeight:"bold",marginBottom:8}}>« {pendingQ.text} »</div>
                <div style={{display:"flex",gap:12,justifyContent:"center",marginTop:18}}>
                  <button onClick={()=>answerChat(true)}  style={{background:"linear-gradient(135deg,#2ECC71,#27AE60)",color:"white",border:"none",borderRadius:14,padding:"14px 28px",fontSize:20,fontWeight:"bold",cursor:"pointer"}}>✅ OUI</button>
                  <button onClick={()=>answerChat(false)} style={{background:"linear-gradient(135deg,#E74C3C,#C0392B)",color:"white",border:"none",borderRadius:14,padding:"14px 28px",fontSize:20,fontWeight:"bold",cursor:"pointer"}}>❌ NON</button>
                </div>
              </div>
            )}
            {!isMyTurn&&phase==="question"&&(
              <div style={{textAlign:"center",color:"rgba(255,255,255,.4)",fontSize:14,padding:"18px",background:"rgba(255,255,255,.04)",borderRadius:12,display:"flex",alignItems:"center",justifyContent:"center",gap:10}}>
                <div style={{width:9,height:9,borderRadius:"50%",background:oppCol.main,animation:"pulse 1s ease infinite"}}/>{oppName} réfléchit…
              </div>
            )}
          </>
        )}

        {phase==="guess"&&isMyTurn&&(
          <div style={{background:"rgba(255,200,0,.08)",border:"2px solid gold",borderRadius:18,padding:"22px",animation:"slide .3s ease"}}>
            <div style={{color:"gold",fontSize:18,fontWeight:"bold",textAlign:"center",marginBottom:6}}>🎯 Qui est la célébrité de {oppName} ?</div>
            <div style={{color:"rgba(255,255,255,.4)",fontSize:12,textAlign:"center",marginBottom:16}}>⚠️ Si tu te trompes, tu perds !</div>
            <input value={guessText} onChange={e=>setGuessText(e.target.value)} onKeyDown={e=>e.key==="Enter"&&guessText.trim()&&submitGuess()} placeholder="Écris le nom…"
              style={{width:"100%",boxSizing:"border-box",background:"rgba(255,255,255,.08)",border:"2px solid gold",borderRadius:12,padding:"13px 16px",color:"white",fontSize:16,outline:"none",fontFamily:"Georgia,serif",marginBottom:12}}/>
            <div style={{display:"flex",gap:10}}>
              <button onClick={submitGuess} disabled={!guessText.trim()} style={{flex:1,background:guessText.trim()?"gold":"rgba(255,200,0,.2)",color:guessText.trim()?"#1a0a00":"#666",border:"none",borderRadius:12,padding:"13px",fontSize:16,fontWeight:"bold",cursor:guessText.trim()?"pointer":"not-allowed"}}>Valider !</button>
              <button onClick={()=>fbUpd(`rooms/${code}/game`,{phase:"question"})} style={{background:"rgba(255,255,255,.08)",color:"rgba(255,255,255,.6)",border:"none",borderRadius:12,padding:"13px 16px",cursor:"pointer",fontSize:14}}>Annuler</button>
            </div>
          </div>
        )}
        {phase==="guess"&&!isMyTurn&&(
          <div style={{textAlign:"center",color:"rgba(255,255,255,.4)",fontSize:14,padding:"22px",background:"rgba(255,200,0,.05)",borderRadius:14,border:"1px solid rgba(255,200,0,.2)",display:"flex",alignItems:"center",justifyContent:"center",gap:10}}>
            <div style={{width:9,height:9,borderRadius:"50%",background:"gold",animation:"pulse 1s ease infinite"}}/>{oppName} est en train de deviner…
          </div>
        )}
      </div>
    </div>
  );
}

export default function App() {
  const [screen, setScreen] = useState("lobby");
  const [code,   setCode]   = useState(null);
  const [mySlot, setMySlot] = useState(null);
  const [myName, setMyName] = useState(null);
  const room = useRoom(code);

  useEffect(()=>{
    if (!room||!mySlot) return;
    const p1n=room.p1?.name; const p2n=room.p2?.name;
    if (screen==="waiting"&&p1n&&p2n) setTimeout(()=>setScreen(mySlot==="p1"?"pickWait":"pick"),1200);
    if (screen==="pickWait"&&room.p1?.secret) setTimeout(()=>setScreen("pick"),300);
    if ((screen==="pick"||screen==="pickWait")&&room.p1?.secret&&room.p2?.secret) setScreen("game");
  },[room,screen,mySlot]);

  async function onCreate() {
    const c=genCode(); setCode(c); setMySlot("p1");
    await fbSet(`rooms/${c}`,{
      p1:{name:""},p2:{name:""},
      game:{mode:"preset",current:"p1",phase:"question",askedIds:[],eliminated:{p1:[],p2:[]},pendingQ:null,winner:null}
    });
    setScreen("waiting");
  }

  async function onJoin(c) { setCode(c); setMySlot("p2"); setScreen("waiting"); }

  async function onNameSent(name) {
    setMyName(name);
    await fbUpd(`rooms/${code}/${mySlot}`,{name});
  }

  async function onPick(celeb) {
    await fbUpd(`rooms/${code}/${mySlot}`,{secret:celeb});
    setScreen("pickWait");
  }

  if (screen==="lobby")    return <Lobby onCreate={onCreate} onJoin={onJoin}/>;
  if (screen==="waiting")  return <WaitingRoom code={code} room={room} mySlot={mySlot} onNameSent={onNameSent}/>;
  if (screen==="pickWait") return <PickWait playerName={myName||mySlot} color={PC[mySlot]}/>;
  if (screen==="pick")     return <PickCelebs playerName={myName||mySlot} color={PC[mySlot]} onPick={onPick}/>;
  if (screen==="game")     return <GameBoard room={room} mySlot={mySlot} myName={myName||mySlot} oppName={room?.[mySlot==="p1"?"p2":"p1"]?.name||"Adversaire"} code={code}/>;
  return null;
}
