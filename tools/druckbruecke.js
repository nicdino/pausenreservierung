/* CaSa Druck-Brücke und Mondo-Server
   Nimmt Bons vom CaSa Hub an und schickt sie an die Bondrucker.
   Start: node druckbruecke.js   (läuft dann auf http://localhost:9180)
   Unter Windows reicht ein Doppelklick auf druckbruecke-starten.bat
   Für andere Geräte im Netz (z. B. iPad, Handys im Mondo): HOST=0.0.0.0 node druckbruecke.js
   (auf dem Mac Doppelklick auf „Mondo-Server starten.command“)

   Mondo-Server (seit 20.12.2026): Die Brücke liefert auch den CaSa Hub selbst aus (http://<IP>:9180)
   und hält die Daten für alle Geräte im Netz, ganz ohne Internet. Daten liegen in casa-daten.json neben dieser Datei.
   Die App kommt aus ../index.html (wenn das ganze Repo da ist), sonst aus einer Kopie (casa-app/), die bei Internet
   automatisch von GitHub Pages aktualisiert wird.

   Netzwerkdrucker: Bon geht an Port 9100 der Drucker-IP (nur Adressen im eigenen Netz), immer nur ein Bon pro Drucker zur Zeit.
   USB-Drucker: Bon geht roh an den Drucker mit diesem Namen.
     Windows: Drucker in Windows freigeben (Druckereigenschaften, Freigabe), Freigabename eintragen.
     Mac/Linux: Name aus „lpstat -p“.
   GET /scan sucht Drucker im eigenen Netz (Port 9100), GET /printers listet die Drucker an diesem Rechner.
   GET /db/changes?since=N (wartet bis zu 25 s auf Neues), GET /db/doc?p=Pfad, POST /db/doc {p,data} oder {p,del:1} */
const http=require("http"),https=require("https"),net=require("net"),os=require("os"),fs=require("fs"),path=require("path"),cp=require("child_process");
const PORT=+process.env.PORT||9180,HOST=process.env.HOST||"127.0.0.1",PORT2=+process.env.PORT2||0;
const DIR=__dirname,DATA=process.env.DATA||path.join(DIR,"casa-daten.json"),CACHE=path.join(DIR,"casa-app");
const LIVE="https://nicdino.github.io/pausenreservierung/";
const lan=ip=>/^(10\.\d+|192\.168|172\.(1[6-9]|2\d|3[01]))\.\d+\.\d+$/.test(ip);
const WIN=process.platform==="win32";
function send(res,code,obj){res.writeHead(code,{"Content-Type":"application/json; charset=utf-8"});res.end(JSON.stringify(obj))}
const log=(...a)=>console.log(new Date().toLocaleTimeString("de-DE"),...a);

/* Netz absuchen: alle /24-Netze der eigenen Netzwerkkarten, Port 9100 */
function probe(ip,port,ms){return new Promise(r=>{const s=net.connect({host:ip,port});let d=false;const fin=ok=>{if(d)return;d=true;s.destroy();r(ok)};
  s.setTimeout(ms,()=>fin(false));s.on("connect",()=>fin(true));s.on("error",()=>fin(false))})}
async function scan(){const nets=new Set();
  Object.values(os.networkInterfaces()).flat().forEach(i=>{if(i&&i.family==="IPv4"&&!i.internal&&lan(i.address))nets.add(i.address.split(".").slice(0,3).join("."))});
  const ips=[];nets.forEach(n=>{for(let h=1;h<255;h++)ips.push(n+"."+h)});
  const found=[];let k=0;
  await Promise.all(Array.from({length:96},async()=>{while(k<ips.length){const ip=ips[k++];if(await probe(ip,9100,600))found.push(ip)}}));
  return {nets:[...nets],found:found.sort((a,b)=>+a.split(".")[3]-+b.split(".")[3])}}

/* Drucker an diesem Rechner */
function listPrinters(){return new Promise(r=>{
  const cmd=WIN?'powershell -NoProfile -Command "Get-Printer | ForEach-Object { $_.Name + \'|\' + $_.ShareName + \'|\' + $_.Shared }"':"lpstat -p";
  cp.exec(cmd,{timeout:8000},(e,out)=>{if(e)return r([]);
    if(WIN)return r(out.split(/\r?\n/).filter(Boolean).map(l=>{const [name,share,sh]=l.split("|");return {name,share:sh==="True"?share:""}}));
    r(out.split(/\n/).map(l=>/^\S+\s+(\S+)/.exec(l)).filter(Boolean).map(m=>({name:m[1],share:m[1]})))})})}

/* Roh an USB-Drucker */
function printUsb(name,data){return new Promise((ok,bad)=>{
  if(!/^[\w .\-äöüÄÖÜß]{1,80}$/.test(name))return bad(new Error("Ungültiger Druckername"));
  if(WIN){fs.writeFile("\\\\localhost\\"+name,data,e=>e?bad(new Error("USB-Drucker „"+name+"“ nicht gefunden. In Windows freigeben und den Freigabenamen eintragen.")):ok())}
  else{const p=cp.spawn("lp",["-d",name,"-o","raw"]);p.on("error",e=>bad(e));p.on("close",c=>c===0?ok():bad(new Error("lp meldet Fehler")));p.stdin.end(data)}})}

const PLOCK={};
function printNet(ip,port,data){const k=ip+":"+port;const run=(PLOCK[k]||Promise.resolve()).then(()=>printNet1(ip,port,data));PLOCK[k]=run.catch(()=>{}).then(()=>new Promise(r=>setTimeout(r,150)));return run}
function printNet1(ip,port,data){return new Promise((ok,bad)=>{let done=false;const fin=e=>{if(done)return;done=true;e?bad(e):ok()};
  const s=net.connect({host:ip,port},()=>s.end(data));
  s.setTimeout(8000,()=>s.destroy(new Error("Drucker antwortet nicht")));
  s.on("error",e=>fin(e));s.on("close",()=>fin())})}


/* ---------- Datenablage für die Geräte im Netz ---------- */
const DB={rev:0,docs:{},waits:[]};
try{const j=JSON.parse(fs.readFileSync(DATA,"utf8"));DB.rev=+j.rev||0;DB.docs=j.docs&&typeof j.docs==="object"?j.docs:{}}catch(e){}
let dbT=null;
function dbSave(){clearTimeout(dbT);dbT=setTimeout(()=>{const tmp=DATA+".tmp";
  try{fs.writeFileSync(tmp,JSON.stringify({rev:DB.rev,docs:DB.docs}));fs.renameSync(tmp,DATA)}catch(e){log("Speichern fehlgeschlagen:",e.message)}},300)}
function dbChanges(since){const out={};Object.keys(DB.docs).forEach(p=>{const d=DB.docs[p];if(d.r>since)out[p]=d.del?null:d.d});return out}
function dbPut(p,data,del){DB.rev++;DB.docs[p]=del?{r:DB.rev,del:1}:{r:DB.rev,d:data};dbSave();
  const w=DB.waits;DB.waits=[];w.forEach(f=>f())}
const okPath=p=>typeof p==="string"&&/^[\w\-]+(\/[\w\-]+)*$/.test(p)&&p.length<200;

/* ---------- App ausliefern ---------- */
const TYPES={".html":"text/html; charset=utf-8",".webmanifest":"application/manifest+json",".png":"image/png",".json":"application/json",".js":"text/javascript; charset=utf-8",".svg":"image/svg+xml",".ico":"image/x-icon"};
const APPFILES=["index.html","manifest.webmanifest","icons/icon-192.png","icons/icon-512.png","icons/icon-maskable-512.png","icons/apple-touch-icon.png"];
function appFile(rel){const repo=path.join(DIR,"..",rel),c=path.join(CACHE,rel);
  if(fs.existsSync(path.join(DIR,"..","index.html"))&&fs.existsSync(repo))return repo;
  return fs.existsSync(c)?c:null}
function getUrl(u){return new Promise((ok,bad)=>{https.get(u,{timeout:15000,headers:{"Cache-Control":"no-cache"}},r=>{if(r.statusCode!==200){r.resume();return bad(new Error("HTTP "+r.statusCode))}
  const ch=[];r.on("data",c=>ch.push(c));r.on("end",()=>ok(Buffer.concat(ch)))}).on("error",bad).on("timeout",function(){this.destroy(new Error("Zeitüberschreitung"))})})}
async function appUpdate(){if(fs.existsSync(path.join(DIR,"..","index.html")))return;
  try{for(const f of APPFILES){const b=await getUrl(LIVE+f+(f==="index.html"?"?t="+Date.now():""));const out=path.join(CACHE,f);fs.mkdirSync(path.dirname(out),{recursive:true});
      const old=fs.existsSync(out)?fs.readFileSync(out):null;if(!old||!old.equals(b)){fs.writeFileSync(out,b);if(f==="index.html")log("Neue Version vom CaSa Hub geladen")}}}
  catch(e){if(!fs.existsSync(path.join(CACHE,"index.html")))log("CaSa Hub konnte nicht geladen werden (kein Internet?). Einmal mit Internet starten.")}}
function sendFile(res,file){const ext=path.extname(file);res.writeHead(200,{"Content-Type":TYPES[ext]||"application/octet-stream","Cache-Control":"no-cache"});fs.createReadStream(file).pipe(res)}
function myIps(){return Object.values(os.networkInterfaces()).flat().filter(i=>i&&i.family==="IPv4"&&!i.internal).map(i=>i.address)}

function handler(req,res){
  res.setHeader("Access-Control-Allow-Origin","*");
  res.setHeader("Access-Control-Allow-Headers","Content-Type");
  res.setHeader("Access-Control-Allow-Methods","GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Private-Network","true");
  if(req.method==="OPTIONS"){res.writeHead(204);return res.end()}
  const url=req.url.split("?")[0];
  if(req.method==="GET"&&url==="/scan"){log("Suche Drucker im Netz …");return scan().then(r=>{log("Gefunden:",r.found.join(", ")||"keine");send(res,200,{ok:true,...r})},e=>send(res,500,{ok:false,error:e.message}))}
  if(req.method==="GET"&&url==="/printers")return listPrinters().then(l=>send(res,200,{ok:true,printers:l}));
  if(req.method==="GET"&&url==="/db/changes"){const since=+(/since=(\d+)/.exec(req.url)||[])[1]||0;
    let tm=null;const reply=()=>{clearTimeout(tm);send(res,200,{ok:true,rev:DB.rev,docs:dbChanges(since)})};
    if(DB.rev>since)return reply();let done=false;const once=()=>{if(done)return;done=true;reply()};tm=setTimeout(()=>{DB.waits=DB.waits.filter(f=>f!==once);once()},25000);
    DB.waits.push(once);req.on("close",()=>{DB.waits=DB.waits.filter(f=>f!==once);clearTimeout(tm)});return}
  if(req.method==="GET"&&url==="/db/doc"){const p=decodeURIComponent((/p=([^&]+)/.exec(req.url)||[])[1]||"");const d=DB.docs[p];
    return send(res,200,{ok:true,exists:!!(d&&!d.del),data:d&&!d.del?d.d:null,rev:DB.rev})}
  const html=/text\/html/.test(req.headers.accept||"");
  if(req.method==="GET"&&(url==="/"&&html||url==="/index.html")){const f=appFile("index.html");if(f)return sendFile(res,f);
    res.writeHead(503,{"Content-Type":"text/html; charset=utf-8"});return res.end("<h1>CaSa Hub ist noch nicht da</h1><p>Den Mondo-Server einmal mit Internet starten, dann lädt er den CaSa Hub herunter.</p>")}
  if(req.method==="GET"&&url!=="/"&&APPFILES.includes(url.slice(1))){const f=appFile(url.slice(1));if(f)return sendFile(res,f);return send(res,404,{ok:false})}
  if(req.method==="GET")return send(res,200,{ok:true,name:"CaSa Druck-Brücke",version:3,db:true,ips:myIps()});
  if(req.method==="POST"&&url==="/db/doc"){let body="";req.on("data",c=>{body+=c;if(body.length>2e7)req.destroy()});
    req.on("end",()=>{let j;try{j=JSON.parse(body)}catch(e){return send(res,400,{ok:false,error:"Kein gültiger Inhalt"})}
      if(!okPath(j.p))return send(res,400,{ok:false,error:"Ungültiger Pfad"});dbPut(j.p,j.data,!!j.del);send(res,200,{ok:true,rev:DB.rev})});return}
  if(req.method!=="POST"||url!=="/print")return send(res,404,{ok:false});
  let body="";
  req.on("data",c=>{body+=c;if(body.length>1e6)req.destroy()});
  req.on("end",async()=>{
    let j;try{j=JSON.parse(body)}catch(e){return send(res,400,{ok:false,error:"Kein gültiger Auftrag"})}
    const data=Buffer.from(String(j.data||""),"base64");
    try{
      if(j.usb){await printUsb(String(j.usb).trim(),data);log("Bon an USB",j.usb,data.length,"Bytes")}
      else{const ip=String(j.ip||"").trim(),port=+j.port||9100;
        if(!lan(ip))return send(res,400,{ok:false,error:"Drucker-IP muss im eigenen Netz liegen"});
        await printNet(ip,port,data);log("Bon an",ip+":"+port,data.length,"Bytes")}
      send(res,200,{ok:true})
    }catch(e){log("Fehler:",e.message);send(res,502,{ok:false,error:e.message})}
  });
}
process.on("uncaughtException",e=>log("Fehler (läuft weiter):",e&&e.message));
const safe=(req,res)=>{try{handler(req,res)}catch(e){log("Fehler:",e.message);try{send(res,500,{ok:false,error:e.message})}catch(x){}}};
http.createServer(safe).listen(PORT,HOST,()=>{
  console.log(`CaSa Druck-Brücke läuft auf http://localhost:${PORT}`);
  if(HOST==="0.0.0.0"){const ips=myIps();console.log("Mondo-Server an. Handys und iPad öffnen im Browser:");ips.forEach(ip=>console.log("   http://"+ip+":"+PORT));if(!ips.length)console.log("   (noch kein Netzwerk, Kabel oder WLAN prüfen)")}
  console.log("Dieses Fenster offen lassen, solange gedruckt wird.")})
  .on("error",e=>{console.log(e.code==="EADDRINUSE"?"Die Druck-Brücke läuft schon (Port "+PORT+" belegt).":"Fehler: "+e.message)});
if(PORT2)http.createServer(safe).listen(PORT2,HOST,()=>{if(PORT2===80)console.log("Kürzer geht auch ohne :"+PORT+", also z. B. http://"+(myIps()[0]||"IP"))}).on("error",()=>{});
appUpdate();setInterval(appUpdate,30*60000);
