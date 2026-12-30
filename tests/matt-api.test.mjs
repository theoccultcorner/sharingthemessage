import assert from "node:assert/strict";import {generateKeyPairSync,sign} from "node:crypto";import handler,{checkToken} from "../api/matt.js";
const {privateKey,publicKey}=generateKeyPairSync("rsa",{modulusLength:2048});const key={...publicKey.export({format:"jwk"}),kid:"test-key"};
const now=Math.floor(Date.now()/1000),project="stm-test",claim={aud:project,iss:"https://securetoken.google.com/"+project,sub:"test-user",exp:now+600,iat:now,auth_time:now};
const encode=o=>Buffer.from(JSON.stringify(o)).toString("base64url");
const token=(body=claim,alg="RS256")=>{const msg=encode({alg,kid:"test-key"})+"."+encode(body);return msg+"."+sign("RSA-SHA256",Buffer.from(msg),privateKey).toString("base64url")};
const fetcher=async()=>({ok:true,json:async()=>({keys:[key]})});
assert.equal(await checkToken(token(),project,fetcher),"test-user");assert.equal(await checkToken(token({...claim,aud:"other"}),project,fetcher),null);assert.equal(await checkToken(token({...claim,exp:now-2}),project,fetcher),null);assert.equal(await checkToken(token(claim,"none"),project,fetcher),null);assert.equal(await checkToken(token().slice(0,-20)+"ZZZZZZZZZZZZZZZZZZZZ",project,fetcher),null);
process.env.FIREBASE_PROJECT_ID=project;process.env.OPENAI_API_KEY="not-a-real-key";
let result={};let res={setHeader:()=>{},status(n){result.status=n;return this},json(data){result.data=data;return this}};
await handler({method:"POST",body:{prompt:"test"},headers:{}},res);assert.equal(result.status,401);
let calls=0;global.fetch=async(u,options)=>{calls++;assert.equal(u,"https://api.openai.com/v1/chat/completions");const body=JSON.parse(options.body);assert.equal(body.store,false);assert.equal(body.messages.at(-1).content,"Synthetic test");return {ok:false,status:429}};
await handler({method:"POST",body:{prompt:"Synthetic test",history:[{role:"system",content:"bad instruction"}]},headers:{authorization:"Bearer "+token()}},res);assert.equal(result.status,429);assert.equal(calls,1);assert.match(result.data.error,/temporarily unavailable/);
console.log("7 server-side checks passed: signed token, wrong project, expired, algorithm, tampered, unauthenticated request, and provider failure");

