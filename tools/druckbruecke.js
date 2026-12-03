/* CaSa Druck-Brücke
   Nimmt Bons vom CaSa Hub an und schickt sie an die Bondrucker.
   Start: node druckbruecke.js   (läuft dann auf http://localhost:9180)
   Unter Windows reicht ein Doppelklick auf druckbruecke-starten.bat
   Für andere Geräte im Netz (z. B. iPad): HOST=0.0.0.0 node druckbruecke.js

   Netzwerkdrucker: Bon geht an Port 9100 der Drucker-IP (nur Adressen im eigenen Netz).
   USB-Drucker: Bon geht roh an den Drucker mit diesem Namen.
     Windows: Drucker in Windows freigeben (Druckereigenschaften, Freigabe), Freigabename eintragen.
     Mac/Linux: Name aus „lpstat -p“.
   GET /scan sucht Drucker im eigenen Netz (Port 9100), GET /printers listet die Drucker an diesem Rechner. */
const http=require("http"),net=require("net"),os=require("os"),fs=require("fs"),path=require("path"),cp=require("child_process");
const PORT=+process.env.PORT||9180,HOST=process.env.HOST||"127.0.0.1";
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

function printNet(ip,port,data){return new Promise((ok,bad)=>{let done=false;const fin=e=>{if(done)return;done=true;e?bad(e):ok()};
  const s=net.connect({host:ip,port},()=>s.end(data));
  s.setTimeout(8000,()=>s.destroy(new Error("Drucker antwortet nicht")));
  s.on("error",e=>fin(e));s.on("close",()=>fin())})}

http.createServer((req,res)=>{
  res.setHeader("Access-Control-Allow-Origin","*");
  res.setHeader("Access-Control-Allow-Headers","Content-Type");
  res.setHeader("Access-Control-Allow-Methods","GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Private-Network","true");
  if(req.method==="OPTIONS"){res.writeHead(204);return res.end()}
  const url=req.url.split("?")[0];
  if(req.method==="GET"&&url==="/scan"){log("Suche Drucker im Netz …");return scan().then(r=>{log("Gefunden:",r.found.join(", ")||"keine");send(res,200,{ok:true,...r})},e=>send(res,500,{ok:false,error:e.message}))}
  if(req.method==="GET"&&url==="/printers")return listPrinters().then(l=>send(res,200,{ok:true,printers:l}));
  if(req.method==="GET")return send(res,200,{ok:true,name:"CaSa Druck-Brücke",version:2});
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
}).listen(PORT,HOST,()=>console.log(`CaSa Druck-Brücke läuft auf http://${HOST==="0.0.0.0"?"<IP dieses Geräts>":"localhost"}:${PORT}\nDieses Fenster offen lassen, solange gedruckt wird.`))
  .on("error",e=>{console.log(e.code==="EADDRINUSE"?"Die Druck-Brücke läuft schon (Port "+PORT+" belegt).":"Fehler: "+e.message)});
