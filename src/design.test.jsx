import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { ThemeProvider } from "@mui/material/styles";
import theme from "./theme";
import Home from "./pages/Home";
import Meetings from "./pages/Meetings";
import Audiobooks from "./pages/Audiobooks";
import { centralCoastDay,getStmMeetings } from "./data/meetingSchedule";
jest.mock("./context/AuthContext",()=>({useAuth:()=>({screenName:"Test Member",user:null})}));
function view(Component){return render(<ThemeProvider theme={theme}><MemoryRouter><Component/></MemoryRouter></ThemeProvider>)}
test("uses California day and the existing per-day home-group schedule",()=>{
  expect(centralCoastDay(new Date("2026-12-30T03:00:00Z"))).toBe("Tuesday");
  expect(getStmMeetings("Tuesday").map(m=>m.time)).toEqual(["12:00 PM","6:30 PM","8:00 PM"]);
  expect(getStmMeetings("Sunday").map(m=>m.time)).toEqual(["9:00 AM","8:00 PM"]);
});
test("dashboard links reach the original recovery routes",()=>{
  view(Home);
  expect(screen.getByRole("heading",{name:/Welcome back, Test/})).toBeInTheDocument();
  expect(screen.getByRole("link",{name:"Find a meeting"})).toHaveAttribute("href","/meetings");
  expect(screen.getByRole("link",{name:/M.A.T.T./})).toHaveAttribute("href","/sponsor-chat");
  expect(screen.getByRole("link",{name:/Phone list/})).toHaveAttribute("href","/phone-list");
});
test("meeting search, day and filter reset work",()=>{
  view(Meetings);
  fireEvent.click(screen.getByRole("tab",{name:/Tuesday/}));
  fireEvent.change(screen.getByRole("textbox",{name:"Search meeting or city"}),{target:{value:"No Nonsense"}});
  expect(screen.getByText("No Nonsense")).toBeInTheDocument();
  expect(screen.getByRole("link",{name:"Directions"})).toBeInTheDocument();
  fireEvent.click(screen.getByText("Online",{selector:".MuiChip-label"}));
  expect(screen.getByText("No meetings match your search.")).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button",{name:"Clear filters"}));
  expect(screen.getByText("No Nonsense")).toBeInTheDocument();
});
test("audiobook player loads only the selected chapter",()=>{
  view(Audiobooks);
  expect(document.querySelectorAll("iframe")).toHaveLength(0);
  fireEvent.click(screen.getByText(/Who Is an Addict/));
  expect(document.querySelectorAll("iframe")).toHaveLength(1);
  fireEvent.click(screen.getByText(/What Is the Narcotics Anonymous Program/));
  expect(document.querySelectorAll("iframe")).toHaveLength(1);
});
