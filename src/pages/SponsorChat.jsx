import React, {useCallback,useEffect,useRef,useState} from "react";
import {Alert,Box,Button,Card,CardContent,Chip,Container,FormControl,InputLabel,MenuItem,Select,Slider,Stack,Switch,FormControlLabel,TextField,Typography} from "@mui/material";
import MicRoundedIcon from "@mui/icons-material/MicRounded";
import StopRoundedIcon from "@mui/icons-material/StopRounded";
import VolumeUpRoundedIcon from "@mui/icons-material/VolumeUpRounded";
import SendRoundedIcon from "@mui/icons-material/SendRounded";
import PsychologyRoundedIcon from "@mui/icons-material/PsychologyRounded";
import {auth} from "../firebase";
import {guidedReply,GUIDED_TOPICS} from "./mattSupport";

const MAX=4000;
export default function SponsorChat(){
  const [mode,setMode]=useState("guided"),[messages,setMessages]=useState([]),[input,setInput]=useState(""),[status,setStatus]=useState("Ready"),[error,setError]=useState(""),[listening,setListening]=useState(false),[speaking,setSpeaking]=useState(false),[readAloud,setReadAloud]=useState(false),[voices,setVoices]=useState([]),[voiceName,setVoiceName]=useState(""),[rate,setRate]=useState(1),[pitch,setPitch]=useState(1);
  const recognition=useRef(null),request=useRef(null),busy=useRef(false),mounted=useRef(true),last=useRef(null);
  const stopVoice=useCallback(()=>{window.speechSynthesis?.cancel();setSpeaking(false)},[]);
  const stopMic=useCallback(()=>{const r=recognition.current;recognition.current=null;if(r){r.onresult=null;r.onend=null;r.onerror=null;try{r.abort()}catch{}}setListening(false)},[]);
  useEffect(()=>{mounted.current=true;const synth=window.speechSynthesis;const load=()=>{const local=(synth?.getVoices()||[]).filter(v=>v.localService&&/^en\b|^en-/i.test(v.lang));setVoices(local);setVoiceName(prev=>local.some(v=>v.name===prev)?prev:(local[0]?.name||""));};load();synth?.addEventListener("voiceschanged",load);const hide=()=>{if(document.hidden){stopMic();stopVoice()}};document.addEventListener("visibilitychange",hide);return()=>{mounted.current=false;request.current?.abort();recognition.current?.abort();synth?.cancel();synth?.removeEventListener("voiceschanged",load);document.removeEventListener("visibilitychange",hide)}},[stopMic,stopVoice]);
  useEffect(()=>{last.current?.scrollIntoView({block:"nearest",behavior:"smooth"})},[messages]);
  const speak=useCallback(text=>{
    const voice=voices.find(v=>v.name===voiceName)||voices[0];
    if(!window.speechSynthesis||!voice||!window.SpeechSynthesisUtterance){setError("No local English voice is available on this browser. You can still read the reply.");return}
    stopMic();stopVoice();const u=new SpeechSynthesisUtterance(text);u.voice=voice;u.lang=voice.lang;u.rate=rate;u.pitch=pitch;u.onstart=()=>mounted.current&&setSpeaking(true);u.onend=()=>mounted.current&&setSpeaking(false);u.onerror=()=>mounted.current&&setSpeaking(false);window.speechSynthesis.speak(u);
  },[voices,voiceName,rate,pitch,stopVoice,stopMic]);
  const send=async(value)=>{
    const text=value.trim();if(!text||busy.current||text.length>MAX)return;
    busy.current=true;stopMic();stopVoice();setError("");setInput("");setStatus("Thinking");const previous=messages;const userMessage={role:"user",text};setMessages([...previous,userMessage]);
    const controller=new AbortController();request.current=controller;const timer=setTimeout(()=>controller.abort(),20000);
    let reply,source="Guided support";
    try{
      if(mode==="ai"){
        // Only send after the member explicitly switches to live AI.
        const token=await auth.currentUser?.getIdToken();if(!token)throw Error("Please sign in again to use live AI.");
        const history=previous.filter(m=>m.source==="Live AI"||m.role==="user").slice(-6).map(m=>({role:m.role==="user"?"user":"assistant",content:m.text.slice(0,1200)}));
        const res=await fetch("/api/matt",{method:"POST",headers:{"Content-Type":"application/json",Authorization:"Bearer "+token},body:JSON.stringify({prompt:text,history}),signal:controller.signal});
        const data=await res.json();if(!res.ok||typeof data.reply!=="string"||!data.reply.trim())throw Error(data.error||"Live AI is temporarily unavailable.");
        if(request.current!==controller||!mounted.current)return;reply=data.reply;source="Live AI";
      }else reply=guidedReply(text);
    }catch(e){if(request.current!==controller||!mounted.current)return;setError("Live AI is unavailable. The following is a scripted offline support suggestion, not an AI reply.");reply=guidedReply(text);source="Guided support";setMode("guided")}
    finally{clearTimeout(timer);if(request.current===controller){request.current=null;busy.current=false;if(mounted.current)setStatus("Ready")}}
    if(!mounted.current)return;
    setMessages(m=>[...m,{role:"assistant",text:reply,source}]);if(readAloud)speak(reply);
  };
  const startMic=()=>{
    if(busy.current||listening)return;setError("");stopVoice();
    const SpeechRecognition=window.SpeechRecognition||window.webkitSpeechRecognition;if(!SpeechRecognition){setError("Speech recognition is not available. You can type instead.");return}
    try{const r=new SpeechRecognition();recognition.current=r;r.lang="en-US";r.continuous=false;r.interimResults=false;
      r.onstart=()=>{setListening(true);setStatus("Listening")};r.onresult=e=>{setInput(String(e.results?.[0]?.[0]?.transcript||"").slice(0,MAX));setStatus("Review your message")};r.onerror=e=>{setError("Microphone unavailable: "+(e.error||"unknown"));setListening(false);setStatus("Ready")};r.onend=()=>{recognition.current=null;setListening(false);if(!busy.current)setStatus("Ready")};r.start()
    }catch{setListening(false);setError("Unable to start listening. Type your message instead.")}
  };
  const clear=()=>{request.current?.abort();request.current=null;busy.current=false;stopMic();stopVoice();setMessages([]);setInput("");setError("");setStatus("Ready");};
  return <Container maxWidth="md" sx={{py:{xs:2,md:5}}}><Stack spacing={2.5}>
    <Box sx={{borderRadius:"22px",p:{xs:2.5,md:3.5},bgcolor:"primary.dark",color:"white",backgroundImage:"radial-gradient(circle at 90% 0%, rgba(81,151,132,.38), transparent 55%)"}}><Stack direction="row" spacing={1} alignItems="center"><PsychologyRoundedIcon color="secondary"/><Typography variant="overline" sx={{fontWeight:800,letterSpacing:".12em"}}>RECOVERY SUPPORT</Typography></Stack><Typography component="h1" variant="h3">M.A.T.T.</Typography><Typography sx={{color:"rgba(255,255,255,.82)"}}>My Anchor Through Turmoil · a place to pause, reflect, and take one next step.</Typography></Box>
    <Alert severity="info">M.A.T.T. is a digital support tool, not a human sponsor, therapist, or emergency service. It can make mistakes and cannot monitor your safety. For an immediate emergency call <a href="tel:911">911</a> in the U.S.; for crisis support call or text <a href="tel:988">988</a>.</Alert>
    <Card><CardContent><Stack spacing={2}>
      <Stack direction="row" flexWrap="wrap" spacing={1} useFlexGap><Chip label={mode==="guided"?"Guided support · on this device":"Live AI · external service"} color="primary"/><Chip label={status} variant="outlined"/></Stack>
      <Typography variant="body2">Guided support uses scripted suggestions in your browser. Messages on this page are kept in memory until cleared or the page closes. No messages are saved to your member profile. Live AI sends your message and recent conversation to the configured AI provider; avoid names, contact information, and other identifying details.</Typography>
      <FormControlLabel control={<Switch checked={mode==="ai"} disabled={status==="Thinking"} onChange={e=>{stopMic();stopVoice();setMessages([]);setError("");setMode(e.target.checked?"ai":"guided")}}/>} label="Use live AI (send messages to OpenAI)"/>
      {error&&<Alert severity="warning">{error}</Alert>}
      <Box role="log" aria-label="Conversation" aria-live="polite" sx={{minHeight:180,maxHeight:{xs:330,md:420},overflowY:"auto",p:1.5,borderRadius:"14px",border:"1px solid rgba(21,63,58,.10)",bgcolor:"background.default"}}>
      {!messages.length&&<Typography color="text.secondary">Choose a topic or type a message. You can always reach out to your human sponsor or a trusted peer.</Typography>}
      {messages.map((m,i)=><Box key={i} sx={{display:"flex",justifyContent:m.role==="user"?"flex-end":"flex-start",mb:1.5}}><Box sx={{maxWidth:"92%",px:1.5,py:1.2,borderRadius:2,bgcolor:m.role==="user"?"primary.main":"background.paper",color:m.role==="user"?"primary.contrastText":"text.primary"}}><Typography variant="caption">{m.role==="user"?"You":m.source}</Typography><Typography sx={{whiteSpace:"pre-wrap",overflowWrap:"anywhere"}}>{m.text}</Typography>{m.role!=="user"&&<Button size="small" disabled={!voices.length} onClick={()=>speak(m.text)}>Read aloud</Button>}</Box></Box>)}<div ref={last}/></Box>
      {mode==="guided"&&<Stack direction="row" flexWrap="wrap" spacing={1} useFlexGap>{GUIDED_TOPICS.map(t=><Chip key={t.label} label={t.label} onClick={()=>send(t.text)} disabled={busy.current}/>)}</Stack>}
      <TextField label="Your message" multiline minRows={2} maxRows={5} value={input} inputProps={{maxLength:MAX}} onChange={e=>setInput(e.target.value)} onKeyDown={e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();send(input)}}} placeholder="What is on your mind?"/>
      <Stack direction={{xs:"column",sm:"row"}} spacing={1}><Button variant="contained" disabled={!input.trim()||status==="Thinking"||listening} onClick={()=>send(input)} endIcon={<SendRoundedIcon/>}>Send</Button><Button variant="outlined" disabled={status==="Thinking"||speaking} startIcon={listening?<StopRoundedIcon/>:<MicRoundedIcon/>} onClick={listening?stopMic:startMic}>{listening?"Stop listening":"Dictate message"}</Button><Button disabled={!messages.length&& !input} onClick={clear}>Clear conversation</Button></Stack>
      <Typography variant="caption" color="text.secondary">Dictation may send audio to your browser's speech provider. Review the transcript before sending. Use typing for a private guided reflection.</Typography>
    </Stack></CardContent></Card>
    <Card><CardContent><Stack spacing={1.5}><Typography variant="h6">Voice settings</Typography><FormControlLabel control={<Switch checked={readAloud} disabled={!voices.length} onChange={e=>{setReadAloud(e.target.checked);if(!e.target.checked)stopVoice()}}/>} label="Automatically read replies aloud"/>
      <FormControl fullWidth><InputLabel id="voice-label">Local voice</InputLabel><Select labelId="voice-label" label="Local voice" value={voiceName} onChange={e=>setVoiceName(e.target.value)} disabled={!voices.length}>{voices.map(v=><MenuItem key={v.name} value={v.name}>{v.name} ({v.lang})</MenuItem>)}</Select></FormControl>
      {!voices.length&&<Typography variant="body2" color="text.secondary">No on-device English voice detected. Text replies still work.</Typography>}
      <Typography variant="body2">Rate {rate.toFixed(2)}</Typography><Slider value={rate} min={.7} max={1.3} step={.05} onChange={(_,v)=>setRate(v)}/><Typography variant="body2">Pitch {pitch.toFixed(2)}</Typography><Slider value={pitch} min={.8} max={1.4} step={.05} onChange={(_,v)=>setPitch(v)}/>
      <Stack direction="row" spacing={1}><Button disabled={!voices.length} startIcon={<VolumeUpRoundedIcon/>} onClick={()=>speak("Hello. I'm M.A.T.T., a digital recovery support tool.")}>Preview voice</Button><Button disabled={!speaking} onClick={stopVoice}>Stop speech</Button></Stack></Stack></CardContent></Card>
    <Card><CardContent><Stack spacing={1}><Typography variant="h6">Connect with people</Typography><Button href="https://na.org/meetingsearch/find-na/" target="_blank" rel="noopener noreferrer">Find an NA meeting</Button><Button href="https://na.org/e-lit/ip-11-sponsorship/" target="_blank" rel="noopener noreferrer">Learn about sponsorship</Button><Button href="https://988lifeline.org/get-help/" target="_blank" rel="noopener noreferrer">988 crisis support (U.S.)</Button></Stack></CardContent></Card>
  </Stack></Container>;
}


