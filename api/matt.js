import {createPublicKey,verify} from "node:crypto";
const MAX=4000, WINDOW=60000;
const counts=new Map();
let jwks={keys:[],expires:0};
export async function checkToken(token,project,fetcher=fetch){
  if(typeof token!=="string"||!project||token.length>8192)return null;
  try{
    const parts=token.split(".");if(parts.length!==3)return null;
    const [header,body]=parts.slice(0,2).map(p=>JSON.parse(Buffer.from(p,"base64url").toString()));
    const now=Math.floor(Date.now()/1000);if(header.alg!=="RS256"||typeof header.kid!=="string"||body.aud!==project||body.iss!=="https://securetoken.google.com/"+project||typeof body.sub!=="string"||!body.sub||body.sub.length>128||typeof body.exp!=="number"||body.exp<=now||typeof body.iat!=="number"||body.iat>now+30||typeof body.auth_time!=="number"||body.auth_time>now+30)return null;
    if(Date.now()>jwks.expires||!jwks.keys.some(k=>k.kid===header.kid)){
      const r=await fetcher("https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com",{signal:AbortSignal.timeout(5000)});if(!r.ok)return null;
      const data=await r.json();jwks={keys:Array.isArray(data.keys)?data.keys:[],expires:Date.now()+300000};
    }
    const k=jwks.keys.find(x=>x.kid===header.kid&&x.kty==="RSA");if(!k)return null;
    return verify("RSA-SHA256",Buffer.from(parts[0]+"."+parts[1]),createPublicKey({key:k,format:"jwk"}),Buffer.from(parts[2],"base64url"))?body.sub:null;
  }catch{return null}
}
export default async function handler(req,res){
  res.setHeader("Cache-Control","no-store");
  if(req.method!=="POST")return res.status(405).json({error:"Use POST"});
  const prompt=req.body?.prompt;
  if(typeof prompt!=="string"||!prompt.trim()||prompt.length>MAX)return res.status(400).json({error:"Enter a message under 4,000 characters."});
  const project=process.env.FIREBASE_PROJECT_ID||process.env.REACT_APP_FIREBASE_PROJECT_ID;
  const uid=await checkToken((req.headers.authorization||"").replace(/^Bearer /,""),project);
  if(!uid)return res.status(401).json({error:"Sign in to use live AI."});
  const apiKey=process.env.OPENAI_API_KEY;if(!apiKey)return res.status(503).json({error:"Live AI is unavailable. Use guided support."});
  const now=Date.now();for(const [k,v] of counts){if(v.until<now)counts.delete(k)};const quota=counts.get(uid)||{count:0,until:now+WINDOW};if(quota.count>=6||counts.size>2000)return res.status(429).json({error:"Please pause before sending another message."});quota.count++;counts.set(uid,quota);
  const history=(Array.isArray(req.body?.history)?req.body.history:[]).slice(-6).filter(m=>["user","assistant"].includes(m?.role)&&typeof m.content==="string").map(m=>({role:m.role,content:m.content.slice(0,1200)}));
  try{
    const r=await fetch("https://api.openai.com/v1/chat/completions",{method:"POST",headers:{Authorization:"Bearer "+apiKey,"Content-Type":"application/json"},signal:AbortSignal.timeout(15000),body:JSON.stringify({model:"gpt-4.1-mini",response_format:{type:"json_object"},store:false,messages:[{role:"system",content:"You are M.A.T.T., an AI recovery support tool, not a person, NA sponsor, clinician, or emergency service. Be compassionate and concise; offer one practical, nonmedical next step and encourage human support. Do not claim lived experience, offer diagnosis or instructions about medication, detox or drug use, shame users, promise confidentiality, encourage dependency, or invent NA literature. If immediate danger or potential overdose, encourage emergency services now (911 in the US); for self-harm or emotional crisis encourage 988 in the US and real human support. Never imply you can monitor or intervene. Return JSON with a string reply."},...history,{role:"user",content:prompt}],temperature:.5,max_tokens:220})});
    if(!r.ok)return res.status(r.status===429?429:503).json({error:"Live AI is temporarily unavailable. Use guided support."});
    const data=await r.json(),parsed=JSON.parse(data.choices?.[0]?.message?.content||"{}");if(typeof parsed.reply!=="string"||!parsed.reply.trim())throw Error("empty");
    return res.status(200).json({reply:parsed.reply.slice(0,1800)});
  }catch{return res.status(503).json({error:"Live AI is temporarily unavailable. Use guided support."})}
}

