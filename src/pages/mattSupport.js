// A scripted support option, not a generative model. Never send these messages to a server.
export const GUIDED_TOPICS = [
  { label: "I'm having cravings", text: "I'm having cravings" },
  { label: "I feel alone", text: "I feel alone" },
  { label: "I want to talk to my sponsor", text: "I want to talk to my sponsor" },
  { label: "Find a meeting", text: "Find a meeting" },
  { label: "I'm having a difficult day", text: "I'm having a difficult day" },
];
export function guidedReply(input) {
  const t = String(input || "").toLowerCase();
  if (/\b(suicid\w*|kill myself|end my life|hurt myself|overdos\w*|can't breathe|cannot breathe|not breathing)\b/.test(t)) return "I'm glad you reached out. If anyone is in immediate danger, call 911 in the U.S. For emotional or substance-use crisis support, call or text 988. If you can, reach a trusted person nearby now. M.A.T.T. cannot assess your safety or respond to emergencies.";
  if (/\b(meeting|meetings)\b/.test(t)) return "A meeting can be a place to connect with people who understand. Open the Find a meeting link below, or ask a fellow member about the next local meeting.";
  if (/\b(craving\w*|urge\w*|relaps\w*|want to use|want to get high)\b/.test(t)) return "This moment can be difficult. Consider moving away from anything connected to using and reaching out to your sponsor or a trusted recovering peer now. Focus on one small, safe action rather than the whole day.";
  if (/\b(sponsor|sponsorship|step work)\b/.test(t)) return "A human sponsor is a fellow member you can build a trusting relationship with. You might reach out and say, 'Could we talk today? I could use some support.' You can also read NA's sponsorship resource below.";
  if (/\b(alone|lonely|isolat\w*)\b/.test(t)) return "Feeling alone can be painful. Consider sending a simple message to a trusted peer or attending a meeting. You don't have to explain everything at once.";
  return "Take a moment to pause. Consider what feels most important right now, and choose one small next step: reach a trusted peer, attend a meeting, or write down what you want to discuss with your sponsor.";
}

