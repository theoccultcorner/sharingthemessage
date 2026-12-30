import React, { useMemo, useState } from "react";
import { Alert, Box, Button, Chip, Container, InputAdornment, Link, Paper, Stack, Tab, Tabs, TextField, Typography } from "@mui/material";
import SearchRoundedIcon from "@mui/icons-material/SearchRounded";
import PlaceRoundedIcon from "@mui/icons-material/PlaceRounded";
import VideocamRoundedIcon from "@mui/icons-material/VideocamRounded";
import AccessTimeRoundedIcon from "@mui/icons-material/AccessTimeRounded";
import TodayRoundedIcon from "@mui/icons-material/TodayRounded";
import PhoneRoundedIcon from "@mui/icons-material/PhoneRounded";
import DownloadRoundedIcon from "@mui/icons-material/DownloadRounded";

import { schedule, days, todayIndex } from "../data/meetingSchedule";

const csvEscape = (value) => `"${String(value || "").replace(/"/g, '""')}"`;

export default function Meetings() {
  const [dayIndex, setDayIndex] = useState(todayIndex());
  const [search, setSearch] = useState("");
  const [format, setFormat] = useState("all");
  const day = days[dayIndex];
  const meetings = useMemo(() => schedule[day].filter((meeting) => {
    const matchesText = `${meeting.name} ${meeting.location} ${meeting.details}`.toLowerCase().includes(search.toLowerCase());
    const matchesFormat = format === "all" || (format === "online" ? meeting.online : !meeting.online);
    return matchesText && matchesFormat;
  }), [day, search, format]);

  const downloadSchedule = () => {
    const rows = [["Day", "Time", "Meeting", "Location", "Details"], ...days.flatMap(d => schedule[d].map(x => [d, x.time, x.name, x.location, x.details]))];
    const blob = new Blob([rows.map(row => row.map(csvEscape).join(",")).join("\n")], { type: "text/csv;charset=utf-8" });
    const link = document.createElement("a"); link.href = URL.createObjectURL(blob); link.download = "central-coast-na-meetings-2026.csv"; link.click(); URL.revokeObjectURL(link.href);
  };

  return (
    <Container maxWidth="lg" sx={{ py: { xs: 3, md: 5 } }}>
      <Stack direction={{ xs: "column", md: "row" }} justifyContent="space-between" alignItems={{ md: "flex-end" }} spacing={2} sx={{ mb: 3 }}>
        <Box><Typography variant="overline" color="secondary.dark" sx={{ fontWeight: 800, letterSpacing: ".12em" }}>CENTRAL COAST AREA</Typography><Typography component="h1" variant="h4">Find a meeting</Typography><Typography color="text.secondary" sx={{ mt: 1 }}>Listed schedule · Updated August 20, 2026</Typography></Box>
        <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap><Button variant="outlined" startIcon={<TodayRoundedIcon />} onClick={() => {setDayIndex(todayIndex());setSearch("");setFormat("all")}}>Today</Button><Button variant="outlined" startIcon={<DownloadRoundedIcon />} onClick={downloadSchedule}>Download</Button></Stack>
      </Stack>

      <Paper elevation={0} sx={{ p: { xs: 1.5, md: 2 }, mb: 2.5, border: "1px solid rgba(21,63,58,.1)" }}>
        <Tabs value={dayIndex} onChange={(_, value) => setDayIndex(value)} variant="scrollable" scrollButtons="auto" aria-label="Meeting days" sx={{ mb: 2 }}>
          {days.map((item, index) => <Tab key={item} aria-label={item+(index===todayIndex()?" Today":"")} label={<><Box component="span" sx={{display:{xs:"inline",sm:"none"}}}>{item.slice(0,3)}</Box><Box component="span" sx={{display:{xs:"none",sm:"inline"}}}>{item}{index===todayIndex()?" · Today":""}</Box></>} sx={{minWidth:{xs:42,sm:90},px:{xs:.6,sm:1.5},fontSize:{xs:".76rem",sm:".875rem"},flexShrink:0}} />)}
        </Tabs>
        <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5}>
          <TextField fullWidth size="small" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search meeting or city" inputProps={{ "aria-label": "Search meeting or city" }} InputProps={{ startAdornment: <InputAdornment position="start"><SearchRoundedIcon /></InputAdornment> }} />
          <Stack direction="row" spacing={1}>
            {["all", "in-person", "online"].map(value => <Chip key={value} label={value === "all" ? "All" : value === "online" ? "Online" : "In person"} clickable color={format === value ? "primary" : "default"} variant={format === value ? "filled" : "outlined"} aria-pressed={format === value} onClick={() => setFormat(value)} sx={{ height: 44 }} />)}
          </Stack>
        </Stack>
      </Paper>

      <Stack direction={{ xs: "column", sm: "row" }} justifyContent="space-between" alignItems={{ sm: "center" }} sx={{ mb: 2 }}>
        <Typography variant="h5">{day}</Typography><Typography role="status" variant="body2" color="text.secondary">{meetings.length} {meetings.length === 1 ? "meeting" : "meetings"}</Typography>
      </Stack>

      {meetings.length ? <Box sx={{ display: "grid", gap: 1.25 }}>
        {meetings.map((meeting, index) => (
          <Paper key={`${meeting.time}-${meeting.name}-${index}`} elevation={0} sx={{ p: { xs: 2, md: 2.5 }, border: "1px solid rgba(21,63,58,.1)", display: "grid", gridTemplateColumns: { xs: "1fr", sm: "112px 1fr auto" }, gap: { xs: 1, sm: 2 }, alignItems: "center", transition: "border-color .2s, transform .2s", "&:hover": { borderColor: "primary.main", transform: "translateY(-1px)" } }}>
            <Stack direction="row" spacing={.75} alignItems="center"><AccessTimeRoundedIcon sx={{ fontSize: 18, color: "secondary.dark" }} /><Typography sx={{ fontWeight: 800, color: "primary.dark" }}>{meeting.time}</Typography></Stack>
            <Box><Typography sx={{ fontWeight: 750 }}>{meeting.name}</Typography><Typography variant="body2" color="text.secondary" sx={{ mt: .35 }}><PlaceRoundedIcon sx={{ fontSize: 16, verticalAlign: "-3px", mr: .45 }} />{meeting.location}</Typography>{meeting.details && <Typography variant="caption" sx={{ display: "block", mt: .5, color: "text.secondary" }}>{meeting.details}</Typography>}</Box>
            <Stack spacing={.75} alignItems={{xs:"flex-start",sm:"flex-end"}}><Chip icon={meeting.online ? <VideocamRoundedIcon /> : <PlaceRoundedIcon />} label={meeting.online ? "Online / hybrid" : "In person"} size="small" variant="outlined" />{!meeting.online && <Button size="small" component="a" href={"https://www.google.com/maps/search/?api=1&query="+encodeURIComponent(meeting.location+", California")} target="_blank" rel="noopener noreferrer">Directions</Button>}</Stack>
          </Paper>
        ))}
      </Box> : <Alert severity="info" action={<Button color="inherit" size="small" onClick={()=>{setSearch("");setFormat("all")}}>Clear filters</Button>}>No meetings match your search.</Alert>}

      <Paper elevation={0} sx={{ mt: 3, p: 2.5, bgcolor: "primary.dark", color: "#fff", display: "flex", gap: 2, alignItems: "center", flexWrap: "wrap" }}>
        <PhoneRoundedIcon /><Box sx={{ flex: 1, minWidth: 220 }}><Typography sx={{ fontWeight: 800 }}>Need help finding a meeting?</Typography><Typography variant="body2" sx={{ color: "rgba(255,255,255,.68)" }}>Central Coast NA bilingual hotline</Typography></Box><Link href="tel:18005497730" color="inherit" underline="none" sx={{ fontSize: "1.08rem", fontWeight: 800 }}>800-549-7730</Link>
      </Paper>
    </Container>
  );
}
