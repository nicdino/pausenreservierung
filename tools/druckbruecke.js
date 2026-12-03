/* CaSa Druck-Brücke
   Nimmt Bons vom CaSa Hub an und schickt sie über das Netzwerk (Port 9100) an die Bondrucker.
   Start: node druckbruecke.js   (läuft dann auf http://localhost:9180)
   Für andere Geräte im Netz (z. B. iPad): HOST=0.0.0.0 node druckbruecke.js
   Druckt nur an Adressen im eigenen Netz (192.168.x.x, 10.x.x.x, 172.16 bis 31.x.x). */
const http=require("http"),net=require("net");
const PORT=+process.env.PORT||9180,HOST=process.env.HOST||"127.0.0.1";
const lan=ip=>/^(10\.\d+|192\.168|172\.(1[6-9]|2\d|3[01]))\.\d+\.\d+$/.test(ip);
function send(res,code,obj){res.writeHead(code,{"Content-Type":"application/json"});res.end(JSON.stringify(obj))}
http.createServer((req,res)=>{
  res.setHeader("Access-Control-Allow-Origin","*");
  res.setHeader("Access-Control-Allow-Headers","Content-Type");
  res.setHeader("Access-Control-Allow-Methods","GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Private-Network","true");
  if(req.method==="OPTIONS"){res.writeHead(204);return res.end()}
  if(req.method==="GET")return send(res,200,{ok:true,name:"CaSa Druck-Brücke"});
  if(req.method!=="POST"||req.url!=="/print")return send(res,404,{ok:false});
  let body="";
  req.on("data",c=>{body+=c;if(body.length>1e6)req.destroy()});
  req.on("end",()=>{
    let j;try{j=JSON.parse(body)}catch(e){return send(res,400,{ok:false,error:"Kein gültiger Auftrag"})}
    const ip=String(j.ip||"").trim(),port=+j.port||9100;
    if(!lan(ip))return send(res,400,{ok:false,error:"Drucker-IP muss im eigenen Netz liegen"});
    const data=Buffer.from(String(j.data||""),"base64");
    let done=false;const fin=(ok,error)=>{if(done)return;done=true;send(res,ok?200:502,ok?{ok:true}:{ok:false,error})};
    const s=net.connect({host:ip,port},()=>s.end(data));
    s.setTimeout(8000,()=>s.destroy(new Error("Drucker antwortet nicht")));
    s.on("error",e=>fin(false,e.message));
    s.on("close",()=>fin(true));
    console.log(new Date().toLocaleTimeString("de-DE"),"Bon an",ip+":"+port,data.length,"Bytes");
  });
}).listen(PORT,HOST,()=>console.log(`CaSa Druck-Brücke läuft auf http://${HOST==="0.0.0.0"?"<IP dieses Geräts>":"localhost"}:${PORT}`));
