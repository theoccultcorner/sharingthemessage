import React, { useEffect, useRef, useState } from "react";
import { Link as RouterLink, useLocation, useNavigate } from "react-router-dom";
import { signOut } from "firebase/auth";
import {AppBar, Avatar, Box, Button, Divider, Drawer, IconButton, List, ListItemButton,ListItemIcon,ListItemText,Toolbar,Tooltip,Typography,useMediaQuery,BottomNavigation,BottomNavigationAction,Paper} from "@mui/material";
import DashboardRoundedIcon from "@mui/icons-material/DashboardRounded";
import GroupsRoundedIcon from "@mui/icons-material/GroupsRounded";
import AutoStoriesRoundedIcon from "@mui/icons-material/AutoStoriesRounded";
import ContactPhoneRoundedIcon from "@mui/icons-material/ContactPhoneRounded";
import HeadphonesRoundedIcon from "@mui/icons-material/HeadphonesRounded";
import ForumRoundedIcon from "@mui/icons-material/ForumRounded";
import PsychologyRoundedIcon from "@mui/icons-material/PsychologyRounded";
import DescriptionRoundedIcon from "@mui/icons-material/DescriptionRounded";
import PersonRoundedIcon from "@mui/icons-material/PersonRounded";
import LogoutRoundedIcon from "@mui/icons-material/LogoutRounded";
import MenuRoundedIcon from "@mui/icons-material/MenuRounded";
import MoreHorizRoundedIcon from "@mui/icons-material/MoreHorizRounded";
import { useTheme } from "@mui/material/styles";
import { auth } from "../firebase";
import { useAuth } from "../context/AuthContext";
import naLogo from "../assets/images.gif";

const width=258;
const sections=[
  {label:"YOUR DAY",items:[["Today","/home",DashboardRoundedIcon],["Meetings","/meetings",GroupsRoundedIcon],["Daily meditation","/meditation",AutoStoriesRoundedIcon]]},
  {label:"FELLOWSHIP",items:[["Phone list","/phone-list",ContactPhoneRoundedIcon],["Message board","/chatroom",ForumRoundedIcon],["Members","/members",PersonRoundedIcon]]},
  {label:"RECOVERY & SERVICE",items:[["M.A.T.T. support","/sponsor-chat",PsychologyRoundedIcon],["Audiobooks","/audiobooks",HeadphonesRoundedIcon],["GSR report","/gsr-report",DescriptionRoundedIcon]]}
];
const titles={...Object.fromEntries(sections.flatMap(s=>s.items.map(([label,path])=>[path,label]))),"/profile":"My profile"};
const primary=[...sections[0].items,sections[2].items[0]];
export default function AppShell({children}){
  const theme=useTheme(), desktop=useMediaQuery(theme.breakpoints.up("md")), location=useLocation(), navigate=useNavigate(), {screenName,user}=useAuth();
  const current=location.pathname,[open,setOpen]=useState(false),main=useRef(null);
  useEffect(()=>{setOpen(false);window.scrollTo({top:0,behavior:"auto"});},[current]);
  const nav=<Box component="nav" aria-label="Recovery community sections" sx={{height:"100%",display:"flex",flexDirection:"column",p:2,overflowY:"auto"}}>
    <Button component={RouterLink} to="/home" onClick={()=>setOpen(false)} sx={{color:"#fff",justifyContent:"flex-start",textAlign:"left",gap:1.2,px:.5,py:1}}>
      <Box component="img" src={naLogo} alt="" sx={{width:46,height:46,objectFit:"contain",filter:"grayscale(1) invert(1)"}}/>
      <Box><Typography sx={{fontWeight:800,lineHeight:1.2,fontSize:16}}>Sharing the Message</Typography><Typography variant="caption" sx={{color:"rgba(255,255,255,.73)"}}>Narcotics Anonymous</Typography></Box>
    </Button>
    <Divider sx={{borderColor:"rgba(255,255,255,.15)",my:1.5}}/>
    {sections.map(section=><Box key={section.label} sx={{mb:1.5}}><Typography variant="caption" sx={{px:1.25,fontSize:10,letterSpacing:".12em",fontWeight:800,color:"secondary.light"}}>{section.label}</Typography>
      <List disablePadding sx={{display:"grid",gap:.25,mt:.5}}>
        {section.items.map(([label,path,Icon])=><ListItemButton key={path} component={RouterLink} to={path} onClick={()=>setOpen(false)} aria-current={current===path?"page":undefined} selected={current===path} sx={{px:1.25,borderRadius:2,minHeight:44,color:"rgba(255,255,255,.83)","& .MuiListItemIcon-root":{color:"inherit",minWidth:33},"&.Mui-selected":{color:"#fff",bgcolor:"rgba(255,255,255,.15)",boxShadow:"inset 3px 0 #c98232","&:hover":{bgcolor:"rgba(255,255,255,.20)"}}}}>
          <ListItemIcon><Icon fontSize="small"/></ListItemIcon><ListItemText primary={label} primaryTypographyProps={{fontSize:14,fontWeight:current===path?750:550}}/>
        </ListItemButton>)}
      </List>
    </Box>)}
    <Box sx={{mt:"auto",pt:1}}><Divider sx={{borderColor:"rgba(255,255,255,.15)",mb:1.2}}/>
      <Button component={RouterLink} to="/profile" fullWidth onClick={()=>setOpen(false)} aria-current={current==="/profile"?"page":undefined} sx={{color:"#fff",justifyContent:"flex-start",gap:1.25,textAlign:"left",px:1,minWidth:0}}>
        <Avatar src={user?.photoURL||undefined} sx={{width:38,height:38,bgcolor:"secondary.main",fontSize:15}}>{screenName?.[0]?.toUpperCase()}</Avatar><Box sx={{minWidth:0}}><Typography noWrap fontWeight={750} variant="body2">{screenName||"My profile"}</Typography><Typography variant="caption" sx={{color:"rgba(255,255,255,.7)"}}>View profile</Typography></Box>
      </Button>
    </Box>
  </Box>;
  const drawerSx={border:0,color:"#fff",bgcolor:"primary.dark",backgroundImage:"radial-gradient(circle at 20% 0%, rgba(75,142,126,.32), transparent 40%)"};
  return <Box sx={{minHeight:"100dvh"}}>
    <a className="stm-skip" href="#stm-main" onClick={e=>{e.preventDefault();main.current?.focus()}}>Skip to content</a>
    {desktop?<Drawer variant="permanent" sx={{width,"& .MuiDrawer-paper":{...drawerSx,width}}}>{nav}</Drawer>:<>
      <AppBar position="sticky" elevation={0} sx={{bgcolor:"rgba(243,245,241,.96)",color:"text.primary",backdropFilter:"blur(16px)",borderBottom:"1px solid rgba(21,63,58,.12)"}}>
        <Toolbar disableGutters sx={{px:1.5,gap:1,minHeight:"64px!important"}}>
          <IconButton onClick={()=>setOpen(true)} aria-label="Open all sections"><MenuRoundedIcon/></IconButton>
          <Box component="img" src={naLogo} alt="" sx={{width:35,height:35,objectFit:"contain"}}/>
          <Box sx={{flex:1,minWidth:0}}><Typography variant="caption" noWrap color="text.secondary">Sharing the Message</Typography><Typography sx={{fontWeight:800,lineHeight:1.15}} noWrap>{titles[current]||"Community"}</Typography></Box>
          <Tooltip title="My profile"><IconButton aria-label="My profile" component={RouterLink} to="/profile"><Avatar src={user?.photoURL||undefined} sx={{width:32,height:32,bgcolor:"primary.main",fontSize:14}}>{screenName?.[0]?.toUpperCase()}</Avatar></IconButton></Tooltip>
        </Toolbar>
      </AppBar>
      <Drawer open={open} onClose={()=>setOpen(false)} ModalProps={{keepMounted:true}} sx={{"& .MuiDrawer-paper":{...drawerSx,width:"min(87vw, 310px)"}}}>{nav}<Button onClick={()=>signOut(auth)} startIcon={<LogoutRoundedIcon/>} sx={{color:"#fff",m:2}}>Sign out</Button></Drawer>
    </>}
    <Box component="main" id="stm-main" ref={main} tabIndex={-1} className="stm-shell-main" sx={{ml:desktop?width+"px":0,pb:desktop?4:"calc(88px + env(safe-area-inset-bottom))",minHeight:"100dvh",outline:"none"}}>
      {desktop&&<Box sx={{position:"sticky",top:0,zIndex:10,height:68,px:{md:3,lg:5},display:"flex",alignItems:"center",justifyContent:"space-between",borderBottom:"1px solid rgba(21,63,58,.10)",bgcolor:"rgba(243,245,241,.94)",backdropFilter:"blur(16px)"}}>
        <Typography fontWeight={750} component="div" sx={{fontSize:16}}><Typography component="span" color="text.secondary" variant="body2">Community / </Typography>{titles[current]||"Sharing the Message"}</Typography>
        <Button onClick={()=>signOut(auth)} startIcon={<LogoutRoundedIcon/>} color="primary">Sign out</Button>
      </Box>}
      {children}
    </Box>
    {!desktop&&<Paper elevation={6} component="nav" aria-label="Quick navigation" sx={{position:"fixed",inset:"auto 0 0",zIndex:1100,borderRadius:"18px 18px 0 0",pb:"env(safe-area-inset-bottom)",borderTop:"1px solid rgba(21,63,58,.12)"}}>
      <BottomNavigation showLabels value={primary.some(x=>x[1]===current)?current:"more"} onChange={(_,v)=>v==="more"?setOpen(true):navigate(v)} sx={{height:68,bgcolor:"background.paper","& .MuiBottomNavigationAction-root":{minWidth:0,maxWidth:"none",px:.5,color:"text.secondary"},"& .Mui-selected":{color:"primary.main"},"& .MuiBottomNavigationAction-label":{fontSize:11},"& .Mui-selected .MuiBottomNavigationAction-label":{fontSize:11,fontWeight:800}}}>
        {primary.map(([label,path,Icon])=><BottomNavigationAction key={path} value={path} label={path==="/meditation"?"Read":path==="/sponsor-chat"?"M.A.T.T.":label} icon={<Icon/>} aria-current={current===path?"page":undefined}/>)}
        <BottomNavigationAction value="more" label="More" icon={<MoreHorizRoundedIcon/>} aria-label="More sections"/>
      </BottomNavigation>
    </Paper>}
  </Box>;
}
