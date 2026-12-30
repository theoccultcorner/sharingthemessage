import React from "react";
import { Link as RouterLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { Box, Button, Card, CardActionArea, Chip, Container, Stack, Typography } from "@mui/material";
import GroupsRoundedIcon from "@mui/icons-material/GroupsRounded";
import AutoStoriesRoundedIcon from "@mui/icons-material/AutoStoriesRounded";
import ContactPhoneRoundedIcon from "@mui/icons-material/ContactPhoneRounded";
import PsychologyRoundedIcon from "@mui/icons-material/PsychologyRounded";
import ArrowForwardRoundedIcon from "@mui/icons-material/ArrowForwardRounded";
import PlaceRoundedIcon from "@mui/icons-material/PlaceRounded";
import ForumRoundedIcon from "@mui/icons-material/ForumRounded";
import HeadphonesRoundedIcon from "@mui/icons-material/HeadphonesRounded";
import CalendarMonthRoundedIcon from "@mui/icons-material/CalendarMonthRounded";
import { getStmMeetings, centralCoastDay } from "../data/meetingSchedule";

const links = [
  { title: "Daily meditation", detail: "Read today's reflection", path: "/meditation", icon: AutoStoriesRoundedIcon, tone: "secondary.light" },
  { title: "Phone list", detail: "Reach out to the fellowship", path: "/phone-list", icon: ContactPhoneRoundedIcon, tone: "primary.light" },
  { title: "M.A.T.T.", detail: "Guided reflection and optional AI", path: "/sponsor-chat", icon: PsychologyRoundedIcon, tone: "primary.light" },
  { title: "Message board", detail: "Connect with the community", path: "/chatroom", icon: ForumRoundedIcon, tone: "secondary.light" },
  { title: "Audiobooks", detail: "Listen to recovery literature", path: "/audiobooks", icon: HeadphonesRoundedIcon, tone: "primary.light" },
  { title: "Meeting directory", detail: "Explore the Central Coast", path: "/meetings", icon: GroupsRoundedIcon, tone: "secondary.light" },
];

export default function Home() {
  const { screenName, user } = useAuth();
  const firstName = (screenName || user?.displayName || "friend").split(" ")[0];
  const date = new Intl.DateTimeFormat("en-US", { timeZone:"America/Los_Angeles", weekday:"long", month:"long", day:"numeric" }).format(new Date());
  const today = centralCoastDay();
  const meetings = getStmMeetings(today);
  return (
    <Container maxWidth="xl" className="stm-home" sx={{px:{xs:2,sm:3,md:4,lg:5},py:{xs:2,md:4}}}>
      <Box className="stm-hero">
        <Box className="stm-hero-copy">
          <Stack direction="row" spacing={1} alignItems="center" sx={{mb:2}}>
            <CalendarMonthRoundedIcon fontSize="small" sx={{color:"secondary.light"}}/>
            <Typography variant="overline" sx={{fontWeight:700,color:"secondary.light",letterSpacing:".10em"}}>{date}</Typography>
          </Stack>
          <Typography component="h1" sx={{fontSize:{xs:"clamp(2rem, 8.8vw, 3.2rem)",md:"clamp(2.6rem, 3.5vw, 4rem)"},lineHeight:1.08,fontWeight:800,letterSpacing:"-.045em",overflowWrap:"anywhere"}}>Welcome back,<br/>{firstName}.</Typography>
          <Typography sx={{mt:1.5,maxWidth:470,color:"rgba(255,255,255,.80)",fontSize:{xs:"1rem",md:"1.12rem"}}}>One day at a time. Find fellowship, a meeting, or a moment to reflect.</Typography>
          <Stack direction={{xs:"column",sm:"row"}} spacing={1.25} sx={{mt:3,alignItems:{sm:"center"}}}>
            <Button component={RouterLink} to="/meetings" variant="contained" endIcon={<ArrowForwardRoundedIcon/>} sx={{bgcolor:"secondary.light",color:"primary.dark","&:hover":{bgcolor:"#e9bd7f"}}}>Find a meeting</Button>
            <Button component={RouterLink} to="/meditation" variant="outlined" sx={{color:"#fff",borderColor:"rgba(255,255,255,.5)","&:hover":{borderColor:"#fff",bgcolor:"rgba(255,255,255,.08)"}}}>Today's meditation</Button>
          </Stack>
        </Box>
        <Box className="stm-hero-art" aria-hidden="true">
          <div className="stm-orbit orbit-one"/><div className="stm-orbit orbit-two"/><div className="stm-orbit orbit-three"/>
          <div className="stm-orbit-message"><span>JUST FOR</span><strong>Today.</strong><span>SHARING THE MESSAGE</span></div>
        </Box>
      </Box>

      <Box className="stm-dashboard-grid">
        <Card className="stm-meeting-panel">
          <Stack direction="row" alignItems="center" justifyContent="space-between" gap={1} sx={{mb:2.5,flexWrap:"wrap"}}>
            <Box><Typography variant="overline" color="secondary.dark" sx={{fontWeight:800,letterSpacing:".12em"}}>AT OUR HOME GROUP</Typography><Typography component="h2" variant="h5">{today}'s meetings</Typography></Box>
            <Chip label={meetings.length+" listed"} size="small" sx={{bgcolor:"primary.light",color:"primary.dark",fontWeight:700}}/>
          </Stack>
          <Stack spacing={0}>
            {meetings.map((meeting,index)=><Box key={meeting.name+meeting.time+index} className="stm-meeting-row">
              <Box className="stm-time"><Typography sx={{fontWeight:800,fontSize:"1rem",whiteSpace:"nowrap"}}>{meeting.time}</Typography><Typography variant="caption">Pacific time</Typography></Box>
              <Box sx={{minWidth:0}}><Typography fontWeight={750}>{meeting.name}</Typography>{meeting.details&&<Typography variant="body2" color="text.secondary">{meeting.details}</Typography>}</Box>
            </Box>)}
            {!meetings.length&&<Typography color="text.secondary">No STM meetings listed for today. Try the regional schedule.</Typography>}
          </Stack>
          <Box className="stm-address"><PlaceRoundedIcon fontSize="small" color="primary"/><Box><Typography variant="body2" fontWeight={700}>209 W. Main St., Suite D</Typography><Typography variant="caption" color="text.secondary">Santa Maria · Behind the thrift store, upstairs</Typography></Box></Box>
          <Stack direction={{xs:"column",sm:"row"}} spacing={1} sx={{mt:2}}>
            <Button component={RouterLink} to="/meetings" variant="contained" endIcon={<ArrowForwardRoundedIcon/>}>Full schedule</Button>
            <Button component="a" href="https://www.google.com/maps/search/?api=1&query=209+W+Main+St+Suite+D+Santa+Maria+CA" target="_blank" rel="noopener noreferrer" variant="outlined" startIcon={<PlaceRoundedIcon/>}>Directions</Button>
          </Stack>
          <Typography variant="caption" color="text.secondary" sx={{display:"block",mt:1.5}}>From the listed August 20, 2026 schedule. Confirm holiday and special meetings before travelling.</Typography>
        </Card>
        <Card className="stm-reflection">
          <Typography variant="overline" sx={{color:"secondary.light",fontWeight:800,letterSpacing:".13em"}}>NA SERVICE PRAYER</Typography>
          <Typography component="h2" sx={{mt:2,fontSize:{xs:"1.5rem",md:"1.8rem"},fontFamily:"Georgia, serif",lineHeight:1.35,fontWeight:500}}>“God, grant us knowledge that we may serve according to Your Divine precepts.”</Typography>
          <Typography sx={{mt:2,color:"rgba(255,255,255,.78)",lineHeight:1.8}}>Instill in us a sense of Your purpose. Make us servants of Your will and grant us a bond of selflessness that this may truly be Your work, not ours, in order that no addict, anywhere, need die from the horrors of addiction.</Typography>
          <Typography variant="caption" sx={{mt:3,color:"secondary.light",letterSpacing:".12em",display:"block"}}>JUST FOR TODAY</Typography>
        </Card>
      </Box>

      <Stack direction="row" alignItems="baseline" justifyContent="space-between" sx={{mt:4,mb:2,gap:1,flexWrap:"wrap"}}>
        <Typography component="h2" variant="h5">Your recovery space</Typography>
        <Typography variant="body2" color="text.secondary">Tools for every day</Typography>
      </Stack>
      <Box className="stm-quick-grid">
        {links.map(({title,detail,path,icon:Icon,tone})=><Card key={path} className="stm-quick-card"><CardActionArea component={RouterLink} to={path} className="stm-quick-action">
          <Box className="stm-tool-icon" sx={{bgcolor:tone,color:"primary.dark"}}><Icon/></Box>
          <Box sx={{minWidth:0,flex:1}}><Typography variant="h6" component="h3" sx={{fontSize:"1.02rem"}}>{title}</Typography><Typography variant="body2" color="text.secondary">{detail}</Typography></Box>
          <ArrowForwardRoundedIcon sx={{fontSize:19,color:"primary.main",flexShrink:0}}/>
        </CardActionArea></Card>)}
      </Box>
    </Container>
  );
}

